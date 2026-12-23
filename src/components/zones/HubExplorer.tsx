"use client";

import {
  ArrowRight,
  BusFront,
  Clock3,
  Footprints,
  MapPinned,
  Route as RouteIcon,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ModeBadge } from "@/components/transit/ModeBadge";
import { getZone } from "@/lib/data";
import { formatDistance, formatMinutes } from "@/lib/geo";
import type { HubDestination, Journey } from "@/lib/router";

export interface HubEntry {
  zoneId: string;
  zoneName: string;
  destinations: HubDestination[];
}

interface HubExplorerProps {
  hubs: HubEntry[];
}

function routeSummary(journey: Journey): string {
  const routes = journey.legs
    .filter((leg) => leg.routeCode)
    .map((leg) => `${leg.routeCode} · ${leg.routeName}`)
    .join(" → ");
  return routes || "Trayecto con caminata";
}

function DestinationCard({
  hubId,
  entry,
  journey,
  kind,
}: {
  hubId: string;
  entry: HubDestination;
  journey: Journey;
  kind: "directo" | "transbordo";
}) {
  return (
    <Link
      href={`/?origen=${encodeURIComponent(hubId)}&destino=${encodeURIComponent(entry.zoneId)}`}
      className="focus-ring group flex h-full flex-col rounded-2xl border border-ink/10 bg-white/80 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf-500/30 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-ink/45">
            {kind === "directo" ? (
              <BusFront aria-hidden="true" className="h-3 w-3" />
            ) : (
              <RouteIcon aria-hidden="true" className="h-3 w-3" />
            )}
            {kind === "directo" ? "Directo" : "1 transbordo"}
          </span>
          <h3 className="mt-2 text-base font-black leading-tight text-ink">{entry.zoneName}</h3>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf-50 text-leaf-700 transition group-hover:bg-leaf-600 group-hover:text-white">
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {journey.legs
          .filter((leg) => leg.mode !== "walk")
          .map((leg, index) => (
            <ModeBadge
              key={`${leg.id}:${index}`}
              mode={leg.mode}
              routeCode={leg.routeCode}
              compact
            />
          ))}
      </div>

      <p className="mt-2.5 line-clamp-2 text-[11px] leading-4 text-ink/55">{routeSummary(journey)}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-[11px] font-bold text-ink/50">
        <span className="inline-flex items-center gap-1">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
          {formatMinutes(journey.totalMinutes)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Footprints aria-hidden="true" className="h-3.5 w-3.5" />
          {formatDistance(journey.walkMeters)}
        </span>
        <span className="ml-auto text-leaf-700">Ver paso a paso</span>
      </div>
    </Link>
  );
}

function DestinationGroup({
  title,
  description,
  hubId,
  entries,
  kind,
}: {
  title: string;
  description: string;
  hubId: string;
  entries: Array<{ entry: HubDestination; journey: Journey }>;
  kind: "directo" | "transbordo";
}) {
  return (
    <section aria-labelledby={`grupo-${kind}`} className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={`grupo-${kind}`} className="text-lg font-black tracking-tight text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-ink/50">{description}</p>
        </div>
        <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-black text-ink/50">
          {entries.length} {entries.length === 1 ? "destino" : "destinos"}
        </span>
      </div>

      {entries.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {entries.map(({ entry, journey }) => (
            <DestinationCard
              key={`${kind}:${entry.zoneId}`}
              hubId={hubId}
              entry={entry}
              journey={journey}
              kind={kind}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-white/55 px-5 py-8 text-center text-sm text-ink/50">
          No hay destinos de este tipo con el filtro actual.
        </div>
      )}
    </section>
  );
}

export function HubExplorer({ hubs }: HubExplorerProps) {
  const [activeHubId, setActiveHubId] = useState(hubs[0]?.zoneId ?? "");
  const [query, setQuery] = useState("");
  const activeHub = hubs.find((hub) => hub.zoneId === activeHubId) ?? hubs[0];
  const normalizedQuery = query.trim().toLocaleLowerCase("es");

  const filtered = useMemo(() => {
    if (!activeHub) return [];
    return activeHub.destinations.filter((entry) => {
      if (!normalizedQuery) return true;
      const zone = getZone(entry.zoneId);
      const haystack = [entry.zoneName, zone?.description ?? "", ...(zone?.aliases ?? [])]
        .join(" ")
        .toLocaleLowerCase("es");
      return haystack.includes(normalizedQuery);
    });
  }, [activeHub, normalizedQuery]);

  const direct = filtered
    .filter((entry): entry is HubDestination & { direct: Journey } => Boolean(entry.direct))
    .map((entry) => ({ entry, journey: entry.direct }))
    .sort((a, b) => a.entry.zoneName.localeCompare(b.entry.zoneName, "es"));
  const transfer = filtered
    .filter(
      (entry): entry is HubDestination & { oneTransfer: Journey } =>
        !entry.direct && Boolean(entry.oneTransfer),
    )
    .map((entry) => ({ entry, journey: entry.oneTransfer }))
    .sort((a, b) => a.entry.zoneName.localeCompare(b.entry.zoneName, "es"));

  if (!activeHub) {
    return (
      <div className="rounded-3xl border border-dashed border-ink/15 bg-white/60 px-6 py-12 text-center">
        <MapPinned aria-hidden="true" className="mx-auto h-8 w-8 text-ink/25" />
        <p className="mt-3 font-black text-ink">Todavía no hay salidas cargadas</p>
        <p className="mt-1 text-sm text-ink/50">La comunidad puede sumar la primera ruta desde este enlace.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="explorador">
      <section className="card-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
              Elige tu punto de partida
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-ink sm:text-2xl">
              ¿Qué sale desde tu zona?
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-ink/55">
              Consulta los destinos alcanzables con una sola camioneta o con un transbordo. Los
              resultados usan solo la red y las paradas cargadas en esta guía.
            </p>
          </div>
          <span className="rounded-full bg-leaf-50 px-3 py-1.5 text-[11px] font-black text-leaf-700 ring-1 ring-leaf-500/15">
            {activeHub.destinations.length} destinos con datos
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Zonas de salida disponibles">
          {hubs.map((hub) => (
            <button
              key={hub.zoneId}
              type="button"
              onClick={() => {
                setActiveHubId(hub.zoneId);
                setQuery("");
              }}
              aria-pressed={activeHub.zoneId === hub.zoneId}
              className={`focus-ring rounded-2xl border px-4 py-2.5 text-sm font-black transition ${
                activeHub.zoneId === hub.zoneId
                  ? "border-ink bg-ink text-white shadow-sm"
                  : "border-ink/10 bg-white/75 text-ink/65 hover:border-leaf-500/30 hover:text-ink"
              }`}
            >
              {hub.zoneName}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative">
            <label htmlFor="filtro-destinos" className="mb-1.5 block text-xs font-black text-ink/60">
              Filtrar destinos
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-ink/35"
            />
            <input
              id="filtro-destinos"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ej. Plaza Venezuela, Capitolio, Catia La Mar…"
              className="focus-ring w-full rounded-2xl border border-ink/10 bg-white py-3 pl-9 pr-10 text-sm font-semibold text-ink shadow-sm placeholder:font-medium placeholder:text-ink/35"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpiar filtro de destinos"
                className="focus-ring absolute right-1.5 top-[31px] grid h-9 w-9 place-items-center rounded-full text-ink/35 hover:bg-paper hover:text-ink"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <div className="self-end rounded-2xl bg-paper px-4 py-3 text-right">
            <p className="text-[10px] font-black uppercase tracking-wide text-ink/40">Mostrando</p>
            <p aria-live="polite" className="text-lg font-black text-ink">
              {direct.length + transfer.length}{" "}
              <span className="text-xs font-bold text-ink/45">destinos</span>
            </p>
          </div>
        </div>
      </section>

      {direct.length + transfer.length > 0 ? (
        <>
          <DestinationGroup
            title="Directo (1 solo vehículo)"
            description="Camioneta, Metro, Metrobús o suburbana sin transbordo, con caminata corta al abordar o al llegar."
            hubId={activeHub.zoneId}
            entries={direct}
            kind="directo"
          />
          <DestinationGroup
            title="Con 1 transbordo"
            description="Solo destinos sin opción directa: dos tramos de transporte y una caminata de hasta 400 metros entre paradas."
            hubId={activeHub.zoneId}
            entries={transfer}
            kind="transbordo"
          />
        </>
      ) : (
        <div className="rounded-3xl border border-dashed border-ink/15 bg-white/60 px-6 py-12 text-center">
          <Search aria-hidden="true" className="mx-auto h-8 w-8 text-ink/25" />
          <p className="mt-3 font-black text-ink">No encontramos ese destino desde {activeHub.zoneName}</p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-ink/50">
            Prueba con una estación cercana, revisa la ortografía o consulta otra zona de salida.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="focus-ring mt-4 rounded-xl bg-ink px-4 py-2 text-xs font-black text-white"
          >
            Ver todos los destinos
          </button>
        </div>
      )}
    </div>
  );
}
