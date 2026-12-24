"use client";

import {
  ArrowLeftRight,
  ArrowRight,
  BusFront,
  Footprints,
  Info,
  MapPin,
  Route as RouteIcon,
  Search,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TransitMap } from "@/components/maps/TransitMap";
import { JourneyDetails } from "@/components/planner/JourneyDetails";
import { ZoneCombobox } from "@/components/planner/ZoneCombobox";
import { ModeBadge } from "@/components/transit/ModeBadge";
import { getZone } from "@/lib/data";
import { formatDistance, formatMinutes } from "@/lib/geo";
import {
  findJourneys,
  sortJourneys,
  type Journey,
  type JourneySort,
} from "@/lib/router";

interface JourneyPlannerProps {
  initialOriginId?: string;
  initialDestinationId?: string;
}

const sortOptions: Array<{ value: JourneySort; label: string }> = [
  { value: "directa", label: "Más directa" },
  { value: "economica", label: "Más económica" },
  { value: "solo-camioneta", label: "Solo camioneta" },
];

const quickScenarios = [
  {
    label: "Los Jardines → CC La Candelaria",
    origin: "los-jardines",
    destination: "la-candelaria",
  },
  {
    label: "Gato Negro → Catia La Mar",
    origin: "gato-negro",
    destination: "catia-la-mar",
  },
  {
    label: "Capitolio → Catia La Mar",
    origin: "capitolio",
    destination: "catia-la-mar",
  },
  {
    label: "Las Mayas → Plaza Venezuela",
    origin: "las-mayas",
    destination: "plaza-venezuela",
  },
];

const catiaOptions = [
  {
    title: "Metrobús 531",
    originId: "gato-negro",
    routeId: "metrobus-531",
    mode: "metrobus" as const,
    eyebrow: "Opción formal",
    description:
      "Sale frente al Metro Gato Negro, por la salida oeste. Búscalo cerca del letrero del Metrobús antes de bajar a la autopista.",
  },
  {
    title: "Suburbana en Gato Negro",
    originId: "gato-negro",
    routeId: "suburbana-gato-negro-catia",
    mode: "suburbana" as const,
    eyebrow: "Unos metros más abajo",
    description:
      "Las busetas cargan en la salida oeste y siguen unos metros por la autopista. Revisa el letrero del parabrisas y confirma que va a Catia La Mar.",
  },
  {
    title: "Capitolio / El Silencio",
    originId: "capitolio",
    routeId: "suburbana-capitolio-catia",
    mode: "suburbana" as const,
    eyebrow: "Desde el centro",
    description:
      "Unidades suburbanas salen cerca de Capitolio y El Silencio. La parada exacta cambia: pregunta por la unidad que esté cargando hacia el litoral.",
  },
];

function routeNames(journey: Journey): string {
  return journey.legs
    .filter((leg) => leg.routeCode)
    .map((leg) => leg.routeCode)
    .join(" · ");
}

function JourneyCard({
  journey,
  selected,
  onSelect,
}: {
  journey: Journey;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`focus-ring w-full rounded-2xl border p-3.5 text-left transition ${
        selected
          ? "border-leaf-500/50 bg-leaf-50/75 shadow-sm"
          : "border-ink/10 bg-white/70 hover:border-ink/20 hover:bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {journey.legs.map((leg, index) => (
              <span key={`${leg.id}:${index}`} className="inline-flex items-center gap-1">
                <ModeBadge
                  mode={leg.mode}
                  routeCode={leg.routeCode}
                  compact
                  className={leg.mode === "walk" ? "opacity-75" : ""}
                />
                {index < journey.legs.length - 1 ? (
                  <ArrowRight aria-hidden="true" className="h-3 w-3 text-ink/25" />
                ) : null}
              </span>
            ))}
          </div>
          <p className="mt-2 truncate text-[11px] font-semibold text-ink/45">
            {routeNames(journey) || "Trayecto a pie"}
          </p>
        </div>
        <span className="shrink-0 rounded-xl bg-ink px-2.5 py-1.5 text-xs font-black text-white">
          {formatMinutes(journey.totalMinutes)}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-ink/55">
        <span className="inline-flex items-center gap-1">
          <RouteIcon aria-hidden="true" className="h-3.5 w-3.5" />
          {journey.transitLegs === 1
            ? "Directo"
            : `${Math.max(0, journey.transitLegs - 1)} transbordo${journey.transitLegs > 2 ? "s" : ""}`}
        </span>
        <span className="inline-flex items-center gap-1">
          <Footprints aria-hidden="true" className="h-3.5 w-3.5" />
          {formatDistance(journey.walkMeters)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Wallet aria-hidden="true" className="h-3.5 w-3.5" />
          {journey.estimatedUsd !== undefined
            ? `≈ US$ ${journey.estimatedUsd.toFixed(2).replace(".", ",")}`
            : "Tarifa por confirmar"}
        </span>
      </div>
    </button>
  );
}

export function JourneyPlanner({
  initialOriginId = "los-jardines",
  initialDestinationId = "la-candelaria",
}: JourneyPlannerProps) {
  const searchParams = useSearchParams();
  const [originId, setOriginId] = useState(initialOriginId);
  const [destinationId, setDestinationId] = useState(initialDestinationId);
  const [sort, setSort] = useState<JourneySort>("directa");
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null);
  const [preferredRouteId, setPreferredRouteId] = useState<string | null>(null);

  const requestedOrigin = searchParams.get("origen");
  const requestedDestination = searchParams.get("destino");

  useEffect(() => {
    const validOrigin = requestedOrigin && getZone(requestedOrigin) ? requestedOrigin : null;
    const validDestination =
      requestedDestination && getZone(requestedDestination) ? requestedDestination : null;
    if (validOrigin) {
      setOriginId(validOrigin);
      setSelectedSignature(null);
      setPreferredRouteId(null);
    }
    if (validDestination) {
      setDestinationId(validDestination);
      setSelectedSignature(null);
      setPreferredRouteId(null);
    }
  }, [requestedOrigin, requestedDestination]);

  const origin = getZone(originId);
  const destination = getZone(destinationId);
  const journeys = useMemo(
    () => findJourneys(originId, destinationId),
    [originId, destinationId],
  );
  const sortedJourneys = useMemo(() => sortJourneys(journeys, sort), [journeys, sort]);

  const selectedJourney =
    sortedJourneys.find((journey) => journey.signature === selectedSignature) ??
    sortedJourneys.find((journey) =>
      preferredRouteId ? journey.legs.some((leg) => leg.routeId === preferredRouteId) : false,
    ) ??
    sortedJourneys[0] ??
    null;

  function clearSelection() {
    setSelectedSignature(null);
    setPreferredRouteId(null);
  }

  function loadScenario(nextOrigin: string, nextDestination: string, routeId?: string) {
    setOriginId(nextOrigin);
    setDestinationId(nextDestination);
    setSort("directa");
    setSelectedSignature(null);
    setPreferredRouteId(routeId ?? null);
  }

  function swapZones() {
    setOriginId(destinationId);
    setDestinationId(originId);
    clearSelection();
  }

  return (
    <div className="space-y-5" id="planificador">
      <section className="card-surface relative overflow-visible p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
              <Search aria-hidden="true" className="h-3.5 w-3.5" />
              Planifica tu salida
            </p>
            <h2 className="mt-1 text-xl font-black tracking-tight text-ink sm:text-2xl">
              ¿Cómo llegas hoy?
            </h2>
          </div>
          <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-bold text-ink/55">
            Camioneta · Metrobús · Metro
          </span>
        </div>

        <form
          className="mt-4"
          onSubmit={(event) => {
            event.preventDefault();
            document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <ZoneCombobox
              label="¿Desde dónde sales?"
              value={originId}
              onChange={(zoneId) => {
                setOriginId(zoneId);
                clearSelection();
              }}
              placeholder="Ej. Los Jardines, Las Mayas…"
              excludeZoneId={destinationId}
            />
            <button
              type="button"
              onClick={swapZones}
              aria-label="Intercambiar origen y destino"
              className="focus-ring mx-auto grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-paper text-ink/65 transition hover:-rotate-180 hover:bg-white hover:text-ink"
            >
              <ArrowLeftRight aria-hidden="true" className="h-4 w-4" />
            </button>
            <ZoneCombobox
              label="¿A dónde vas?"
              value={destinationId}
              onChange={(zoneId) => {
                setDestinationId(zoneId);
                clearSelection();
              }}
              placeholder="Ej. Catia La Mar, Capitolio…"
              excludeZoneId={originId}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {quickScenarios.map((scenario) => (
                <button
                  key={scenario.label}
                  type="button"
                  onClick={() => loadScenario(scenario.origin, scenario.destination)}
                  className="focus-ring rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-[11px] font-bold text-ink/60 transition hover:border-leaf-500/30 hover:text-leaf-700"
                >
                  {scenario.label}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-leaf-600 px-4 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-leaf-700"
            >
              Ver opciones
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-route-suburbana/20 bg-route-suburbana/5 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-route-suburbana">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              Caso real: Caracas → Catia La Mar
            </p>
            <h2 className="mt-1 text-lg font-black tracking-tight text-ink sm:text-xl">
              Las tres salidas que debes comparar
            </h2>
            <p className="mt-1 text-xs leading-5 text-ink/60">
              No todas cargan en la misma acera. Elige una tarjeta para ver el paso a paso con la
              referencia exacta de la parada.
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-route-suburbana ring-1 ring-route-suburbana/15">
            3 alternativas
          </span>
        </div>
        <div className="mt-3 grid gap-2.5 md:grid-cols-3">
          {catiaOptions.map((option, index) => (
            <button
              key={option.routeId}
              type="button"
              onClick={() => loadScenario(option.originId, "catia-la-mar", option.routeId)}
              className="focus-ring group rounded-2xl border border-white bg-white/80 p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <ModeBadge mode={option.mode} compact />
                <span className="grid h-6 w-6 place-items-center rounded-full bg-paper text-[10px] font-black text-ink/50">
                  {index + 1}
                </span>
              </div>
              <p className="mt-2.5 text-[10px] font-black uppercase tracking-wide text-route-suburbana">
                {option.eyebrow}
              </p>
              <h3 className="mt-0.5 text-sm font-black text-ink">{option.title}</h3>
              <p className="mt-1 text-[11px] leading-4 text-ink/55">{option.description}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-black text-leaf-700">
                Abrir recorrido
                <ArrowRight aria-hidden="true" className="h-3 w-3 transition group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <div id="resultados" className="grid scroll-mt-24 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="min-w-0" aria-labelledby="alternativas-titulo">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.15em] text-ink/40">
                De {origin?.name ?? "tu zona"} a {destination?.name ?? "tu destino"}
              </p>
              <h2 id="alternativas-titulo" className="mt-1 text-xl font-black tracking-tight text-ink">
                Alternativas de viaje
              </h2>
              <p aria-live="polite" className="mt-1 text-xs text-ink/50">
                {sortedJourneys.length}{" "}
                {sortedJourneys.length === 1 ? "opción encontrada" : "opciones encontradas"} con los
                datos disponibles.
              </p>
            </div>
          </div>

          <div className="no-scrollbar mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-ink/10 bg-white/60 p-1" role="group" aria-label="Ordenar alternativas">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setSort(option.value);
                  setSelectedSignature(null);
                }}
                aria-pressed={sort === option.value}
                className={`focus-ring shrink-0 rounded-xl px-3 py-2 text-xs font-black transition ${
                  sort === option.value
                    ? "bg-ink text-white shadow-sm"
                    : "text-ink/55 hover:bg-white hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 px-1 text-[10px] text-ink/40">
            “Solo camioneta” incluye camionetas y suburbanas; excluye Metro y Metrobús.
          </p>

          <div className="mt-3 space-y-2.5">
            {sortedJourneys.length > 0 ? (
              sortedJourneys.slice(0, 12).map((journey) => (
                <JourneyCard
                  key={journey.signature}
                  journey={journey}
                  selected={selectedJourney?.signature === journey.signature}
                  onSelect={() => {
                    setSelectedSignature(journey.signature);
                    setPreferredRouteId(null);
                  }}
                />
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-ink/15 bg-white/60 px-5 py-8 text-center">
                <MapPin aria-hidden="true" className="mx-auto h-7 w-7 text-ink/25" />
                <p className="mt-2 text-sm font-black text-ink">
                  {originId === destinationId
                    ? "Elige dos zonas distintas"
                    : sort === "solo-camioneta"
                      ? "No hay una camioneta directa para este cruce"
                      : "Todavía no tenemos una ruta para este cruce"}
                </p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink/50">
                  Prueba con una estación de Metro cercana, cambia el orden o revisa las salidas de tu
                  zona. La red crece con cada parada verificada.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (sort !== "directa") setSort("directa");
                    else loadScenario("los-jardines", "la-candelaria");
                  }}
                  className="focus-ring mt-3 rounded-xl bg-ink px-3.5 py-2 text-xs font-black text-white"
                >
                  {sort !== "directa" ? "Quitar filtro" : "Ver el ejemplo guiado"}
                </button>
              </div>
            )}
          </div>
        </section>

        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <TransitMap journey={selectedJourney} className="h-[380px] sm:h-[470px]" />
          <div className="mt-2.5 flex items-start gap-2 px-1 text-[11px] leading-4 text-ink/45">
            <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>
              Toca una línea del mapa para ver el tramo. Las líneas punteadas son caminatas; los pinos
              con flecha indican dónde subir y bajar.
            </p>
          </div>
        </aside>
      </div>

      {selectedJourney && origin && destination ? (
        <JourneyDetails
          journey={selectedJourney}
          originName={origin.name}
          destinationName={destination.name}
        />
      ) : null}

      {originId === destinationId ? (
        <p className="rounded-2xl border border-sun-500/25 bg-sun-100/50 px-4 py-3 text-xs text-ink/65">
          El origen y el destino son la misma zona. Elige otra parada para calcular un trayecto.
        </p>
      ) : null}

      <p className="flex items-start gap-2 rounded-2xl border border-ink/10 bg-white/45 px-4 py-3 text-xs leading-5 text-ink/50">
        <BusFront aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Esta guía no reemplaza el aviso del conductor. Si una unidad no tiene el letrero correcto o
          cambia de recorrido, no la abordes: pregunta primero y comparte la corrección con la comunidad.
        </span>
      </p>
    </div>
  );
}
