"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clipboard,
  Download,
  FileJson,
  GitPullRequest,
  Info,
  MapPin,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ContributorMap } from "@/components/maps/ContributorMap";
import { StopReferenceCard } from "@/components/transit/StopReferenceCard";
import { RouteMetadataForm } from "@/components/contributor/RouteMetadataForm";
import { StopEditor } from "@/components/contributor/StopEditor";
import { zones } from "@/lib/data";
import { distanceMeters } from "@/lib/geo";
import {
  buildContribution,
  copyText,
  downloadTextFile,
  emptyBuilderStop,
  generatedRouteId,
  initialBuilderRoute,
  previewStop,
  type BuilderRoute,
  type BuilderStop,
} from "@/lib/contributor";
import type { Coordinate } from "@/lib/schemas";

type OutputTab = "stops" | "route";
type CopyState = "idle" | "copied" | "error";

function nearestZoneId(coords: Coordinate): string {
  let nearestId = zones[0]?.id ?? "";
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const zone of zones) {
    const distance = distanceMeters(coords, zone.coords);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestId = zone.id;
    }
  }

  return nearestId;
}

function numericMinutes(value: string): number | null {
  const parsed = Number(value.trim().replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeCumulativeMinutes(builderStops: BuilderStop[]): BuilderStop[] {
  let previous = -1;

  return builderStops.map((stop, index) => {
    const parsed = numericMinutes(stop.travelMinutes);
    let minutes = index === 0 ? 0 : parsed === null ? previous + 5 : Math.max(0, Math.ceil(parsed));

    if (index > 0 && minutes <= previous) {
      minutes = previous + 5;
    }

    previous = minutes;
    return { ...stop, travelMinutes: String(minutes) };
  });
}

export function ContributorBuilder() {
  const [route, setRoute] = useState<BuilderRoute>(initialBuilderRoute);
  const [builderStops, setBuilderStops] = useState<BuilderStop[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [outputTab, setOutputTab] = useState<OutputTab>("stops");
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const contribution = useMemo(
    () => buildContribution(route, builderStops),
    [route, builderStops],
  );
  const safeSelectedIndex =
    selectedIndex !== null && selectedIndex < builderStops.length
      ? selectedIndex
      : builderStops.length > 0
        ? 0
        : null;
  const selectedStop = safeSelectedIndex !== null ? builderStops[safeSelectedIndex] : undefined;
  const preview = safeSelectedIndex !== null && selectedStop
    ? previewStop(selectedStop, safeSelectedIndex)
    : null;
  const mapPoints = builderStops.map((stop, index) => ({
    id: `stop-${index}`,
    name: stop.name,
    coords: stop.coords,
  }));
  const activeJson = outputTab === "stops" ? contribution.stopsJson : contribution.routeJson;
  const activeFilename =
    outputTab === "stops"
      ? "rutasccs-paradas-propuestas.json"
      : `${generatedRouteId(route)}.json`;
  const pendingStops = new Set(
    contribution.issues.flatMap((issue) => (issue.stopIndex === undefined ? [] : [issue.stopIndex])),
  ).size;
  const routeId = generatedRouteId(route);

  function updateRoute(next: BuilderRoute) {
    setRoute(next);
    setCopyState("idle");
  }

  function addStop(coords: Coordinate) {
    const lastStop = builderStops[builderStops.length - 1];
    const lastMinutes = lastStop ? numericMinutes(lastStop.travelMinutes) : null;
    const nextMinutes =
      builderStops.length === 0
        ? "0"
        : String(lastMinutes === null ? builderStops.length * 8 : Math.ceil(lastMinutes) + 8);
    const newStop: BuilderStop = {
      ...emptyBuilderStop(coords),
      zoneId: nearestZoneId(coords),
      travelMinutes: nextMinutes,
    };

    setBuilderStops((current) => [...current, newStop]);
    setSelectedIndex(builderStops.length);
    setCopyState("idle");
  }

  function updateStop(index: number, patch: Partial<BuilderStop>) {
    setBuilderStops((current) =>
      current.map((stop, stopIndex) => {
        if (stopIndex !== index) return stop;
        const next = { ...stop, ...patch };
        return patch.coords ? { ...next, zoneId: nearestZoneId(patch.coords) } : next;
      }),
    );
    setCopyState("idle");
  }

  function moveMapStop(index: number, coords: Coordinate) {
    updateStop(index, { coords });
    setSelectedIndex(index);
  }

  function removeStop(index: number) {
    const next = normalizeCumulativeMinutes(
      builderStops.filter((_, stopIndex) => stopIndex !== index),
    );
    setBuilderStops(next);
    setSelectedIndex(next.length > 0 ? Math.min(index, next.length - 1) : null);
    setCopyState("idle");
  }

  function moveStop(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= builderStops.length) return;

    const next = [...builderStops];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBuilderStops(normalizeCumulativeMinutes(next));
    setSelectedIndex(target);
    setCopyState("idle");
  }

  function resetDraft() {
    const confirmed = window.confirm(
      "¿Quieres borrar los datos de esta ruta y todas sus paradas? Esta acción no se puede deshacer.",
    );
    if (!confirmed) return;

    setRoute(initialBuilderRoute);
    setBuilderStops([]);
    setSelectedIndex(null);
    setCopyState("idle");
    setOutputTab("stops");
  }

  async function copyActiveJson() {
    try {
      await copyText(activeJson);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div className="space-y-5">
      <section
        className={`rounded-3xl border p-4 sm:p-5 ${
          contribution.valid
            ? "border-leaf-500/25 bg-leaf-50/65"
            : builderStops.length === 0
              ? "border-ink/10 bg-white/65"
              : "border-sun-500/30 bg-sun-100/45"
        }`}
        aria-live="polite"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 gap-3">
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                contribution.valid
                  ? "bg-leaf-600 text-white"
                  : builderStops.length === 0
                    ? "bg-ink/8 text-ink/50"
                    : "bg-sun-500 text-ink"
              }`}
            >
              {contribution.valid ? (
                <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
              ) : builderStops.length === 0 ? (
                <MapPin aria-hidden="true" className="h-5 w-5" />
              ) : (
                <AlertTriangle aria-hidden="true" className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-ink/40">
                Estado del borrador
              </p>
              <h2 className="mt-0.5 text-base font-black text-ink sm:text-lg">
                {contribution.valid
                  ? "La estructura está lista para tu Pull Request"
                  : builderStops.length === 0
                    ? "Empieza trazando la primera parada"
                    : `Faltan ${contribution.issues.length} ${contribution.issues.length === 1 ? "detalle" : "detalles"} por resolver`}
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-ink/55">
                {contribution.valid
                  ? "Revisa el JSON, confirma los datos en calle y sigue la lista de envío que aparece al final."
                  : "Puedes completar los campos en cualquier orden. Los errores se actualizan mientras escribes y el mapa sigue disponible."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-ink/10 bg-white/70 px-3 py-2 text-right">
              <p className="text-[9px] font-black uppercase tracking-wide text-ink/35">ID técnico</p>
              <p className="mt-0.5 max-w-52 truncate font-mono text-[10px] font-bold text-ink/65">{routeId}</p>
            </div>
            <div className="rounded-xl border border-ink/10 bg-white/70 px-3 py-2 text-center">
              <p className="text-[9px] font-black uppercase tracking-wide text-ink/35">Paradas</p>
              <p className="mt-0.5 text-sm font-black text-ink">{builderStops.length}</p>
            </div>
            {pendingStops > 0 ? (
              <div className="rounded-xl border border-sun-500/20 bg-white/70 px-3 py-2 text-center">
                <p className="text-[9px] font-black uppercase tracking-wide text-ink/35">Por revisar</p>
                <p className="mt-0.5 text-sm font-black text-sun-600">{pendingStops}</p>
              </div>
            ) : null}
            <button
              type="button"
              onClick={resetDraft}
              className="focus-ring inline-flex items-center gap-1.5 rounded-xl border border-ink/10 bg-white/70 px-3 py-2.5 text-[11px] font-black text-ink/55 transition hover:bg-white hover:text-ink"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              Limpiar borrador
            </button>
          </div>
        </div>
      </section>

      <RouteMetadataForm value={route} onChange={updateRoute} />

      <section className="card-surface p-4 sm:p-5" aria-labelledby="mapa-contribucion">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-route-suburbana">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
              Trazado colaborativo
            </p>
            <h2 id="mapa-contribucion" className="mt-1 text-xl font-black tracking-tight text-ink">
              Marca dónde se sube y dónde se baja
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-ink/50">
              Haz clic en la acera exacta. Arrastra un pin para corregirlo y toca su número para editar
              la ficha. La línea punteada es solo una vista preliminar, no la polilínea final de la vía.
            </p>
          </div>
          <span className="rounded-full bg-route-suburbana/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-route-suburbana">
            OpenStreetMap · CARTO
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)]">
          <div>
            <div className="h-[420px] overflow-hidden rounded-3xl border border-ink/10 bg-leaf-50 sm:h-[500px]">
              <ContributorMap
                points={mapPoints}
                selectedIndex={safeSelectedIndex}
                onAddStop={addStop}
                onMoveStop={moveMapStop}
                onSelectStop={setSelectedIndex}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] font-semibold text-ink/40">
              <span>Haz clic para agregar una parada · arrastra para ajustar</span>
              <span>{builderStops.length} {builderStops.length === 1 ? "punto marcado" : "puntos marcados"}</span>
            </div>
          </div>

          <aside className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[10px] font-black uppercase tracking-[0.13em] text-ink/40">
                Vista previa de la ficha
              </p>
              {safeSelectedIndex !== null ? (
                <span className="rounded-full bg-paper px-2.5 py-1 text-[10px] font-black text-ink/50">
                  Parada {safeSelectedIndex + 1}
                </span>
              ) : null}
            </div>
            {preview ? (
              <StopReferenceCard stop={preview} title="Así se verá esta parada" compact />
            ) : (
              <div className="grid min-h-[320px] place-items-center rounded-3xl border border-dashed border-ink/15 bg-white/55 px-6 text-center">
                <div>
                  <MapPin aria-hidden="true" className="mx-auto h-8 w-8 text-ink/20" />
                  <p className="mt-2 text-sm font-black text-ink">Tu primera ficha aparecerá aquí</p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink/50">
                    Al agregar un punto, verás el letrero, la referencia de calle y el mini mapa que
                    usará la persona para reconocer la parada.
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <StopEditor
        stops={builderStops}
        selectedIndex={safeSelectedIndex}
        onSelect={setSelectedIndex}
        onUpdate={updateStop}
        onRemove={removeStop}
        onMove={moveStop}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(330px,0.88fr)]">
        <section className="card-surface min-w-0 overflow-hidden" aria-labelledby="json-generado">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 px-4 py-4 sm:px-5">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
                <FileJson aria-hidden="true" className="h-3.5 w-3.5" />
                Bloques para el aporte
              </p>
              <h2 id="json-generado" className="mt-1 text-xl font-black tracking-tight text-ink">
                JSON generado y validado
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-5 text-ink/50">
                Copia cada bloque en su archivo. Las paradas van en <code className="rounded bg-paper px-1 py-0.5 text-[10px]">stops.json</code> y
                la línea en <code className="rounded bg-paper px-1 py-0.5 text-[10px]">routes.json</code>.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wide ${
                contribution.valid
                  ? "bg-leaf-50 text-leaf-700"
                  : "bg-sun-100 text-sun-600"
              }`}
            >
              {contribution.valid ? (
                <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {contribution.valid ? "Esquema válido" : "Borrador con pendientes"}
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1 rounded-xl border border-ink/10 bg-white/70 p-1" role="tablist" aria-label="Bloque JSON a revisar">
                <button
                  type="button"
                  role="tab"
                  aria-selected={outputTab === "stops"}
                  onClick={() => {
                    setOutputTab("stops");
                    setCopyState("idle");
                  }}
                  className={`focus-ring rounded-lg px-3 py-1.5 text-[11px] font-black transition ${
                    outputTab === "stops"
                      ? "bg-ink text-white shadow-sm"
                      : "text-ink/55 hover:bg-white hover:text-ink"
                  }`}
                >
                  Paradas ({builderStops.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={outputTab === "route"}
                  onClick={() => {
                    setOutputTab("route");
                    setCopyState("idle");
                  }}
                  className={`focus-ring rounded-lg px-3 py-1.5 text-[11px] font-black transition ${
                    outputTab === "route"
                      ? "bg-ink text-white shadow-sm"
                      : "text-ink/55 hover:bg-white hover:text-ink"
                  }`}
                >
                  Ruta
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={copyActiveJson}
                  disabled={!contribution.valid}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-xl bg-leaf-600 px-3 py-2 text-[11px] font-black text-white transition hover:bg-leaf-700 disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-ink/35"
                >
                  <Clipboard aria-hidden="true" className="h-3.5 w-3.5" />
                  {copyState === "copied" ? "Copiado" : copyState === "error" ? "No se pudo copiar" : "Copiar bloque"}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(activeFilename, activeJson)}
                  disabled={!contribution.valid}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-xl border border-ink/10 bg-white px-3 py-2 text-[11px] font-black text-ink/65 transition hover:border-leaf-500/30 hover:text-leaf-700 disabled:cursor-not-allowed disabled:border-ink/5 disabled:text-ink/25"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  Descargar
                </button>
              </div>
            </div>

            {!contribution.valid ? (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-sun-100/70 px-3 py-2.5 text-[11px] leading-4 text-ink/60">
                <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sun-600" />
                Los botones se activan cuando desaparezcan los pendientes. Así evitas enviar un JSON que
                rompa los archivos de datos.
              </p>
            ) : null}

            <pre
              aria-label={`Vista previa del JSON de ${outputTab === "stops" ? "paradas" : "ruta"}`}
              className="mt-3 max-h-[430px] overflow-auto rounded-2xl border border-ink/15 bg-ink p-3.5 font-mono text-[10px] leading-5 text-leaf-100 sm:text-[11px]"
            >
              <code>{activeJson}</code>
            </pre>
          </div>
        </section>

        <section className="card-surface p-4 sm:p-5" aria-labelledby="revision-aporte">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-route-metro">
                <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                Revisión del esquema
              </p>
              <h2 id="revision-aporte" className="mt-1 text-xl font-black tracking-tight text-ink">
                Lo que falta antes de enviar
              </h2>
            </div>
            <span className="rounded-full bg-paper px-2.5 py-1 text-[10px] font-black text-ink/45">
              {contribution.issues.length}
            </span>
          </div>

          {contribution.issues.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-leaf-500/20 bg-leaf-50/70 px-4 py-6 text-center">
              <CheckCircle2 aria-hidden="true" className="mx-auto h-8 w-8 text-leaf-600" />
              <p className="mt-2 text-sm font-black text-leaf-700">No quedan errores de estructura</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink/55">
                Aún debes comprobar en calle los nombres, horarios y tarifas. La validación técnica no
                confirma que los datos sean correctos.
              </p>
            </div>
          ) : (
            <ul className="mt-3 max-h-[430px] space-y-2 overflow-auto pr-1" aria-label="Pendientes del borrador">
              {contribution.issues.map((issue, index) => (
                <li
                  key={`${issue.path}:${issue.message}:${index}`}
                  className="rounded-xl border border-sun-500/20 bg-sun-100/35 px-3 py-2.5"
                >
                  <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wide text-sun-600">
                    <AlertTriangle aria-hidden="true" className="h-3 w-3" />
                    {issue.stopIndex === undefined ? "Datos de la ruta" : `Parada ${issue.stopIndex + 1}`}
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-ink/65">{issue.message}</p>
                  <code className="mt-1 block truncate text-[9px] text-ink/35">{issue.path}</code>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section id="checklist" className="scroll-mt-24 overflow-hidden rounded-3xl border border-ink/10 bg-ink text-white shadow-card">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.82fr)] lg:p-8">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.15em] text-sun-300">
              <GitPullRequest aria-hidden="true" className="h-4 w-4" />
              Checklist para el Pull Request
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              De este borrador a una ruta publicada
            </h2>
            <ol className="mt-4 space-y-3">
              {[
                "Descarga el bloque de paradas y agrégalo a src/data/stops.json sin borrar las entradas existentes.",
                "Descarga el bloque de la ruta y agrégalo a src/data/routes.json. Conserva las comas y los corchetes del arreglo.",
                "Verifica en calle la acera, el letrero, la tarifa y el horario. Si algo no coincide, corrígelo antes de enviar.",
                "Ejecuta las validaciones y adjunta en el Pull Request la fuente y la fecha de verificación.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun-300 text-xs font-black text-ink">
                    {index + 1}
                  </span>
                  <p className="text-[12px] leading-5 text-white/65">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-white/15 bg-black/20 p-4">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-white/40">Comandos de verificación</p>
            <pre className="mt-2 overflow-x-auto rounded-2xl border border-white/10 bg-black/35 p-3.5 font-mono text-[11px] leading-6 text-leaf-100">
              <code>{`npm install
npm test
npm run typecheck
npm run build`}</code>
            </pre>
            <div className="mt-3 rounded-2xl bg-route-suburbana/20 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wide text-sun-300">
                <Info aria-hidden="true" className="h-3.5 w-3.5" />
                Antes de abrir el PR
              </p>
              <p className="mt-1 text-[11px] leading-4 text-white/60">
                No marques el dato como verificado sin una fuente. Toda ruta nueva permanece como
                comunitaria hasta que otra persona pueda confirmarla.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
