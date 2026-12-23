import {
  ArrowDown,
  CalendarClock,
  Clock3,
  Footprints,
  Route as RouteIcon,
  Wallet,
} from "lucide-react";
import { getRoute, getStop } from "@/lib/data";
import { formatDistance, formatMinutes } from "@/lib/geo";
import type { Journey } from "@/lib/router";
import { DataQualityBadge } from "@/components/transit/DataQualityBadge";
import { ModeBadge, modeMeta } from "@/components/transit/ModeBadge";
import { StopReferenceCard } from "@/components/transit/StopReferenceCard";

interface JourneyDetailsProps {
  journey: Journey;
  originName: string;
  destinationName: string;
}

function formatUsd(value: number): string {
  return `US$ ${value.toFixed(2).replace(".", ",")}`;
}

export function JourneyDetails({ journey, originName, destinationName }: JourneyDetailsProps) {
  return (
    <section aria-labelledby="detalle-viaje" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-ink/10 bg-ink px-5 py-4 text-white sm:px-6">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.16em] text-sun-300">
            Paso a paso
          </p>
          <h2 id="detalle-viaje" className="mt-1 text-xl font-black tracking-tight sm:text-2xl">
            {originName} <span className="text-white/40">→</span> {destinationName}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-bold text-white/75">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
            {formatMinutes(journey.totalMinutes)} aprox.
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <RouteIcon aria-hidden="true" className="h-3.5 w-3.5" />
            {journey.transitLegs} {journey.transitLegs === 1 ? "tramo" : "tramos"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <Footprints aria-hidden="true" className="h-3.5 w-3.5" />
            {formatDistance(journey.walkMeters)} a pie
          </span>
          {journey.estimatedUsd !== undefined ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
              <Wallet aria-hidden="true" className="h-3.5 w-3.5" />
              ≈ {formatUsd(journey.estimatedUsd)}
            </span>
          ) : null}
        </div>
      </div>

      <ol className="space-y-3" aria-label="Indicaciones del viaje">
        {journey.legs.map((leg, index) => {
          if (leg.mode === "walk") {
            return (
              <li key={`${leg.id}:${index}`} className="relative pl-10">
                <span className="absolute left-0 top-1 grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-white text-route-walk shadow-sm">
                  <Footprints aria-hidden="true" className="h-4 w-4" />
                </span>
                <div className="rounded-2xl border border-dashed border-ink/15 bg-white/65 px-4 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-black text-ink">
                      Camina {formatMinutes(leg.minutes)} ({formatDistance(leg.walkMeters ?? 0)})
                    </p>
                    <span className="rounded-full bg-route-walk/10 px-2.5 py-1 text-[11px] font-bold text-route-walk">
                      Paso {index + 1}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs leading-5 text-ink/60">
                    <ArrowDown aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    Desde {leg.fromName} hasta {leg.toName}. Usa las aceras y cruza por las esquinas.
                  </p>
                </div>
              </li>
            );
          }

          const route = leg.routeId ? getRoute(leg.routeId) : undefined;
          const boardStopId = leg.stopIds?.[0];
          const boardStop = boardStopId ? getStop(boardStopId) : undefined;
          if (!route || !boardStop) {
            return null;
          }

          return (
            <li key={`${leg.id}:${index}`} className="relative pl-10">
              <span
                className="absolute left-0 top-1 grid h-8 w-8 place-items-center rounded-full border-2 border-white text-xs font-black text-white shadow-sm"
                style={{ backgroundColor: modeMeta[leg.mode].color }}
              >
                {index + 1}
              </span>
              <div className="space-y-3 rounded-2xl border border-ink/10 bg-white/80 p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-ink/40">
                      Paso {index + 1} · aborda y verifica el letrero
                    </p>
                    <h3 className="mt-1 text-base font-black leading-tight text-ink">{leg.routeName}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <ModeBadge mode={leg.mode} routeCode={leg.routeCode} />
                      <DataQualityBadge quality={route.dataQuality} />
                      <span className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-bold text-ink/60">
                        {leg.direction === "vuelta" ? "Sentido de vuelta" : "Sentido de ida"}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-paper px-3 py-2 text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-ink/40">Tiempo</p>
                    <p className="text-sm font-black text-ink">
                      {formatMinutes(leg.rideMinutes ?? leg.minutes)}
                    </p>
                    <p className="text-[10px] text-ink/45">
                      + {leg.waitMinutes ?? 0} min de espera
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <div className="rounded-2xl bg-paper/80 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wide text-leaf-700">
                      <CalendarClock aria-hidden="true" className="h-3.5 w-3.5" />
                      Horario referencial
                    </p>
                    <p className="mt-1 text-sm font-bold text-ink">{route.schedule.days}</p>
                    <p className="text-xs leading-5 text-ink/60">
                      {route.schedule.approximateHours} · {route.schedule.frequency}
                    </p>
                    <p className="mt-1 text-[11px] leading-4 text-ink/45">{route.schedule.notes}</p>
                  </div>
                  <div className="rounded-2xl bg-paper/80 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wide text-sun-600">
                      <Wallet aria-hidden="true" className="h-3.5 w-3.5" />
                      Tarifa de referencia
                    </p>
                    <p className="mt-1 text-sm font-bold text-ink">
                      {route.fareReference.usd !== undefined
                        ? formatUsd(route.fareReference.usd)
                        : route.fareReference.bs !== undefined
                          ? `Bs. ${route.fareReference.bs}`
                          : "Por confirmar"}
                    </p>
                    <p className="text-[11px] leading-4 text-ink/45">{route.fareReference.notes}</p>
                  </div>
                </div>

                <StopReferenceCard stop={boardStop} title={`Sube aquí · paso ${index + 1}`} />

                <div className="flex items-start gap-2 rounded-2xl border border-sun-500/25 bg-sun-100/55 px-3.5 py-3 text-xs leading-5 text-ink/70">
                  <ArrowDown aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-sun-600" />
                  <p>
                    Baja en <strong className="text-ink">{leg.toName}</strong> después de aproximadamente{' '}
                    {formatMinutes(leg.rideMinutes ?? leg.minutes)} de recorrido. Pide al conductor que te
                    avise si no conoces la parada.
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="rounded-2xl border border-ink/10 bg-white/55 px-4 py-3 text-xs leading-5 text-ink/55">
        Los tiempos, tarifas y puntos de abordaje son referenciales. Las camionetas informales pueden
        cambiar de acera, acortar el recorrido o dejar de cargar sin aviso. Confirma en la calle antes de
        pagar.
      </p>
    </section>
  );
}
