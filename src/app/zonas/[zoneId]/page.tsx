import {
  ArrowLeft,
  ArrowRight,
  BusFront,
  Clock3,
  Footprints,
  MapPinned,
  Route as RouteIcon,
  Signpost,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DataQualityBadge } from "@/components/transit/DataQualityBadge";
import { ModeBadge } from "@/components/transit/ModeBadge";
import { StopReferenceCard } from "@/components/transit/StopReferenceCard";
import { getRoutesForStop, getStopsForZone, getZone, zones } from "@/lib/data";
import { formatDistance, formatMinutes } from "@/lib/geo";
import { zoneKindLabels } from "@/lib/labels";
import { findHubDestinations } from "@/lib/router";
import type { TransitRoute } from "@/lib/schemas";

interface ZonePageProps {
  params: Promise<{ zoneId: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return zones.map((zone) => ({ zoneId: zone.id }));
}

export async function generateMetadata({ params }: ZonePageProps): Promise<Metadata> {
  const { zoneId } = await params;
  const zone = getZone(zoneId);
  if (!zone) {
    return { title: "Zona no encontrada" };
  }
  return {
    title: `Salidas desde ${zone.name}`,
    description: `Paradas, rutas directas y conexiones con transbordo desde ${zone.name}, Caracas.`,
  };
}

export default async function ZonePage({ params }: ZonePageProps) {
  const { zoneId } = await params;
  const zone = getZone(zoneId);
  if (!zone) {
    notFound();
  }

  const destinations = findHubDestinations(zone.id);
  const stops = getStopsForZone(zone.id);
  const routesById = new Map<string, TransitRoute>();
  for (const stop of stops) {
    for (const route of getRoutesForStop(stop.id)) {
      routesById.set(route.id, route);
    }
  }
  const servingRoutes = [...routesById.values()].sort((a, b) => a.code.localeCompare(b.code, "es"));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <Link
        href="/zonas"
        className="focus-ring inline-flex items-center gap-1.5 rounded-xl text-xs font-black text-ink/55 hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
        Volver a las zonas
      </Link>

      <section className="relative mt-3 overflow-hidden rounded-[2rem] border border-ink/10 bg-ink px-5 py-7 text-white shadow-card sm:px-8 sm:py-9">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-leaf-500/20 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-sun-300">
              <MapPinned aria-hidden="true" className="h-4 w-4" />
              {zoneKindLabels[zone.kind]} · Parroquia o referencia de Caracas
            </p>
            <h1 className="mt-2 text-3xl font-black leading-[1.02] tracking-[-0.035em] sm:text-5xl">
              Salidas desde {zone.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">{zone.description}</p>
          </div>
          <div className="flex flex-col items-start gap-2">
            <DataQualityBadge quality={zone.dataQuality} />
            <Link
              href={`/?origen=${encodeURIComponent(zone.id)}&destino=${encodeURIComponent(
                destinations[0]?.zoneId ?? "la-candelaria",
              )}`}
              className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-leaf-600 px-4 py-2.5 text-xs font-black text-white transition hover:bg-leaf-700"
            >
              Planificar desde aquí
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="relative mt-5 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 text-xs leading-5 text-white/60 backdrop-blur">
          <span className="font-black text-sun-300">Cómo acceder: </span>
          {zone.accessNote}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <section aria-labelledby="destinos-zona" className="card-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
                Desde esta zona
              </p>
              <h2 id="destinos-zona" className="mt-1 text-xl font-black tracking-tight text-ink">
                Destinos con cobertura
              </h2>
            </div>
            <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-black text-ink/50">
              {destinations.length} destinos
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {destinations.length > 0 ? (
              destinations.map((entry) => {
                const journey = entry.direct ?? entry.oneTransfer;
                if (!journey) return null;
                return (
                  <Link
                    key={entry.zoneId}
                    href={`/?origen=${encodeURIComponent(zone.id)}&destino=${encodeURIComponent(entry.zoneId)}`}
                    className="focus-ring group flex items-start justify-between gap-3 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3.5 transition hover:border-leaf-500/30 hover:bg-white"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-black text-ink">{entry.zoneName}</h3>
                        <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-black text-ink/45">
                          {entry.direct ? "Directo" : "1 transbordo"}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-ink/45">
                        <span className="inline-flex items-center gap-1">
                          <Clock3 aria-hidden="true" className="h-3 w-3" />
                          {formatMinutes(journey.totalMinutes)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Footprints aria-hidden="true" className="h-3 w-3" />
                          {formatDistance(journey.walkMeters)}
                        </span>
                        {entry.direct && entry.oneTransfer ? (
                          <span>También hay opción con transbordo</span>
                        ) : null}
                      </p>
                    </div>
                    <ArrowRight
                      aria-hidden="true"
                      className="mt-1 h-4 w-4 shrink-0 text-ink/25 transition group-hover:translate-x-0.5 group-hover:text-leaf-700"
                    />
                  </Link>
                );
              })
            ) : (
              <p className="rounded-2xl border border-dashed border-ink/15 bg-white/55 px-4 py-8 text-center text-sm text-ink/50">
                Todavía no hay destinos calculables desde esta zona. Puedes contribuir una ruta.
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="lineas-zona" className="card-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
                Transporte disponible
              </p>
              <h2 id="lineas-zona" className="mt-1 text-xl font-black tracking-tight text-ink">
                Líneas que tocan esta zona
              </h2>
            </div>
            <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-black text-ink/50">
              {servingRoutes.length} líneas
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {servingRoutes.length > 0 ? (
              servingRoutes.map((route) => (
                <article key={route.id} className="rounded-2xl border border-ink/10 bg-white/70 px-4 py-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ModeBadge mode={route.operatorType} routeCode={route.code} compact />
                        <DataQualityBadge quality={route.dataQuality} />
                      </div>
                      <h3 className="mt-1.5 text-sm font-black leading-tight text-ink">{route.name}</h3>
                    </div>
                    <BusFront aria-hidden="true" className="h-4 w-4 text-ink/25" />
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] leading-4 text-ink/50">
                    <Clock3 aria-hidden="true" className="h-3 w-3 shrink-0" />
                    {route.schedule.approximateHours} · {route.schedule.frequency}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] leading-4 text-ink/50">
                    <RouteIcon aria-hidden="true" className="h-3 w-3 shrink-0" />
                    {route.stops.length} paradas declaradas
                  </p>
                </article>
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-ink/15 bg-white/55 px-4 py-8 text-center text-sm text-ink/50">
                No hay líneas declaradas para las paradas de esta zona.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="mt-8" aria-labelledby="paradas-zona">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-ink/40">
              <Signpost aria-hidden="true" className="h-3.5 w-3.5" />
              Paradas de calle
            </p>
            <h2 id="paradas-zona" className="mt-1 text-2xl font-black tracking-tight text-ink">
              Dónde esperar en {zone.name}
            </h2>
            <p className="mt-1 text-sm text-ink/55">
              Revisa la acera, el letrero y la referencia antes de salir.
            </p>
          </div>
          <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-black text-ink/50">
            {stops.length} {stops.length === 1 ? "parada" : "paradas"}
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {stops.map((stop) => (
            <StopReferenceCard key={stop.id} stop={stop} title={`Parada · ${zone.name}`} />
          ))}
        </div>
      </section>
    </div>
  );
}
