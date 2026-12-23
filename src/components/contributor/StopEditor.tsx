"use client";

import {
  ArrowDown,
  ArrowUp,
  Camera,
  Clock3,
  MapPin,
  Navigation,
  Signpost,
  Trash2,
} from "lucide-react";
import { zones } from "@/lib/data";
import type { BuilderStop } from "@/lib/contributor";

interface StopEditorProps {
  stops: BuilderStop[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  onUpdate: (index: number, patch: Partial<BuilderStop>) => void;
  onRemove: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
}

const inputClass =
  "focus-ring mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/30";
const labelClass = "block text-[11px] font-black uppercase tracking-[0.11em] text-ink/55";

const sortedZones = [...zones].sort((a, b) => a.name.localeCompare(b.name, "es"));

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={labelClass}>
      {children}
    </label>
  );
}

export function StopEditor({
  stops,
  selectedIndex,
  onSelect,
  onUpdate,
  onRemove,
  onMove,
}: StopEditorProps) {
  const safeIndex = selectedIndex ?? (stops.length > 0 ? 0 : null);
  const stop = safeIndex !== null ? stops[safeIndex] : undefined;

  if (!stop || safeIndex === null) {
    return (
      <section className="card-surface p-5" aria-labelledby="editor-paradas">
        <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
          Puntos de abordaje
        </p>
        <h2 id="editor-paradas" className="mt-1 text-xl font-black tracking-tight text-ink">
          Todavía no hay paradas
        </h2>
        <div className="mt-3 rounded-2xl border border-dashed border-ink/20 bg-white/60 px-5 py-8 text-center">
          <MapPin aria-hidden="true" className="mx-auto h-8 w-8 text-ink/20" />
          <p className="mt-2 text-sm font-black text-ink">Haz clic en el mapa para colocar la primera parada.</p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-ink/50">
            Cada clic crea un punto que puedes arrastrar. Después completa la acera, la esquina y el
            letrero que debe buscar la persona.
          </p>
        </div>
      </section>
    );
  }

  const previousMinutes = safeIndex > 0 ? Number(stops[safeIndex - 1]?.travelMinutes.replace(",", ".")) : 0;
  const minimumMinutes =
    safeIndex === 0
      ? 0
      : Number.isFinite(previousMinutes)
        ? Math.max(1, Math.ceil(previousMinutes) + 1)
        : 1;

  return (
    <section className="card-surface p-4 sm:p-5" aria-labelledby="editor-paradas">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
            Puntos de abordaje
          </p>
          <h2 id="editor-paradas" className="mt-1 text-xl font-black tracking-tight text-ink">
            Paradas del recorrido
          </h2>
        </div>
        <span className="rounded-full bg-paper px-3 py-1.5 text-[10px] font-black text-ink/50">
          {stops.length} {stops.length === 1 ? "parada" : "paradas"}
        </span>
      </div>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1" role="list" aria-label="Orden de las paradas">
        {stops.map((item, index) => {
          const active = index === safeIndex;
          return (
            <div
              key={`${item.name}:${index}`}
              role="listitem"
              className={`flex shrink-0 items-center gap-1 rounded-xl border p-1 ${
                active
                  ? "border-leaf-500/40 bg-leaf-50"
                  : "border-ink/10 bg-white/70"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-pressed={active}
                className="focus-ring flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-left"
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-black ${
                    active ? "bg-leaf-600 text-white" : "bg-paper text-ink/55"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="max-w-36 truncate text-[11px] font-black text-ink/70">
                  {item.name || "Sin nombre"}
                </span>
              </button>
              <div className="flex items-center border-l border-ink/10 pl-1">
                <button
                  type="button"
                  onClick={() => onMove(index, -1)}
                  disabled={index === 0}
                  aria-label={`Mover ${item.name || `parada ${index + 1}`} hacia arriba`}
                  className="focus-ring rounded-md p-1 text-ink/40 transition hover:bg-white hover:text-ink disabled:cursor-not-allowed disabled:opacity-25"
                >
                  <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove(index, 1)}
                  disabled={index === stops.length - 1}
                  aria-label={`Mover ${item.name || `parada ${index + 1}`} hacia abajo`}
                  className="focus-ring rounded-md p-1 text-ink/40 transition hover:bg-white hover:text-ink disabled:cursor-not-allowed disabled:opacity-25"
                >
                  <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`Eliminar ${item.name || `parada ${index + 1}`}`}
                  className="focus-ring rounded-md p-1 text-ink/35 transition hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.72fr)]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-paper/75 px-3.5 py-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.13em] text-ink/40">Editando</p>
              <p className="mt-0.5 text-sm font-black text-ink">Parada {safeIndex + 1}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-ink/55 ring-1 ring-ink/10">
              <Navigation aria-hidden="true" className="h-3 w-3 text-leaf-600" />
              {stop.coords[0].toFixed(5)}, {stop.coords[1].toFixed(5)}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="stop-name">Nombre de la parada</FieldLabel>
              <input
                id="stop-name"
                value={stop.name}
                onChange={(event) => onUpdate(safeIndex, { name: event.target.value })}
                className={inputClass}
                placeholder="Ej. Salida oeste del Metro Gato Negro"
                autoComplete="off"
              />
            </div>
            <div>
              <FieldLabel htmlFor="stop-zone">Zona o estación</FieldLabel>
              <select
                id="stop-zone"
                value={stop.zoneId}
                onChange={(event) => onUpdate(safeIndex, { zoneId: event.target.value })}
                className={inputClass}
              >
                <option value="">Selecciona una zona</option>
                {sortedZones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="stop-lat">Latitud</FieldLabel>
              <input
                id="stop-lat"
                type="number"
                step="any"
                inputMode="decimal"
                value={stop.coords[0]}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  onUpdate(safeIndex, { coords: [Number.isFinite(next) ? next : stop.coords[0], stop.coords[1]] });
                }}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel htmlFor="stop-lng">Longitud</FieldLabel>
              <input
                id="stop-lng"
                type="number"
                step="any"
                inputMode="decimal"
                value={stop.coords[1]}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  onUpdate(safeIndex, { coords: [stop.coords[0], Number.isFinite(next) ? next : stop.coords[1]] });
                }}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel htmlFor="stop-minutes">Minutos acumulados</FieldLabel>
              <div className="relative">
                <Clock3 aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
                <input
                  id="stop-minutes"
                  type="number"
                  min={minimumMinutes}
                  step="1"
                  inputMode="numeric"
                  value={safeIndex === 0 ? "0" : stop.travelMinutes}
                  readOnly={safeIndex === 0}
                  onChange={(event) => onUpdate(safeIndex, { travelMinutes: event.target.value })}
                  className={`${inputClass} pl-9 ${safeIndex === 0 ? "bg-paper/70 text-ink/45" : ""}`}
                />
              </div>
              <p className="mt-1 text-[10px] leading-4 text-ink/40">
                {safeIndex === 0
                  ? "La primera parada siempre inicia en 0."
                  : `Debe ser mayor que la parada anterior (mínimo ${minimumMinutes}).`}
              </p>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="stop-description">Instrucción exacta de calle</FieldLabel>
            <textarea
              id="stop-description"
              value={stop.exactSpotDescription}
              onChange={(event) => onUpdate(safeIndex, { exactSpotDescription: event.target.value })}
              className={`${inputClass} min-h-[92px] resize-y`}
              placeholder="Ej. Salida oeste del Metro Gato Negro, acera frente a la autopista, debajo del puente peatonal y antes del letrero de Metrobús."
            />
            <p className="mt-1 text-[10px] text-ink/40">
              {stop.exactSpotDescription.trim().length}/30 caracteres mínimos. Menciona acera, esquina y referencia visible.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-ink/10 bg-ink p-3.5 text-white">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-sun-300">
              <Signpost aria-hidden="true" className="h-3.5 w-3.5" />
              Letrero del parabrisas
            </p>
            <input
              aria-label="Texto exacto del letrero del parabrisas"
              value={stop.referenceSign}
              onChange={(event) => onUpdate(safeIndex, { referenceSign: event.target.value })}
              className="focus-ring mt-2 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-sm font-black uppercase tracking-wide text-white placeholder:text-white/30"
              placeholder="Ej. CATIA LA MAR / LA GUAIRA"
              autoComplete="off"
            />
            <p className="mt-1.5 text-[10px] leading-4 text-white/45">
              Copia el texto tal como aparece, sin corregir la ortografía de la unidad.
            </p>
          </div>

          <div>
            <FieldLabel htmlFor="stop-caption">Referencia visual para la parada</FieldLabel>
            <div className="relative">
              <Camera aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
              <input
                id="stop-caption"
                value={stop.landmarkCaption}
                onChange={(event) => onUpdate(safeIndex, { landmarkCaption: event.target.value })}
                className={`${inputClass} pl-9`}
                placeholder="Ej. Reja verde frente a la salida oeste del Metro"
                autoComplete="off"
              />
            </div>
            <p className="mt-1 text-[10px] leading-4 text-ink/40">
              Si no hay foto, la ficha mostrará un mini mapa con un pin pulsante en la ubicación exacta.
            </p>
          </div>

          <div className="rounded-2xl border border-route-suburbana/20 bg-route-suburbana/5 px-3.5 py-3">
            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-route-suburbana">
              Ajuste sobre el mapa
            </p>
            <p className="mt-1 text-[11px] leading-4 text-ink/55">
              Arrastra el pin <strong className="text-ink">{safeIndex + 1}</strong> para corregir la
              posición. Al mover el punto, la zona se actualiza a la más cercana.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
