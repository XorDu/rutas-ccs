"use client";

import { divIcon, latLngBounds } from "leaflet";
import { Fragment, useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import { ModeDot, modeMeta } from "@/components/transit/ModeBadge";
import type { Journey, JourneyLeg, JourneyMode } from "@/lib/router";
import type { Coordinate } from "@/lib/schemas";

type TileStyle = "claro" | "oscuro" | "detalle";

interface TransitMapInnerProps {
  journey: Journey | null;
  className?: string;
}

const tileStyles: Record<
  TileStyle,
  { label: string; url: string; attribution: string; dark?: boolean }
> = {
  claro: {
    label: "Claro",
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> y &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  oscuro: {
    label: "Oscuro",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> y &copy; <a href="https://carto.com/attributions">CARTO</a>',
    dark: true,
  },
  detalle: {
    label: "Detalle",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
};

function makePointIcon(label: string, variant: "start" | "end" | "board" | "alight") {
  return divIcon({
    className: "",
    html: `<span class="map-${variant}-pin">${label}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function FitJourney({ positions }: { positions: Coordinate[] }) {
  const map = useMap();
  const signature = useMemo(
    () => positions.map((position) => position.join(",")).join("|"),
    [positions],
  );

  useEffect(() => {
    if (positions.length === 0) {
      map.setView([10.496, -66.89], 11, { animate: false });
      return;
    }

    if (positions.length === 1) {
      map.setView(positions[0], 16, { animate: false });
      return;
    }

    map.fitBounds(latLngBounds(positions), {
      padding: [36, 36],
      maxZoom: 15,
      animate: false,
    });
  }, [map, positions, signature]);

  return null;
}

function legLabel(leg: JourneyLeg, index: number): string {
  if (leg.mode === "walk") {
    return `Caminata ${index + 1}`;
  }
  return `${modeMeta[leg.mode].label} ${leg.routeCode ?? ""}`.trim();
}

export function TransitMapInner({ journey, className = "h-[430px]" }: TransitMapInnerProps) {
  const [tileStyle, setTileStyle] = useState<TileStyle>("claro");
  const tile = tileStyles[tileStyle];
  const positions = useMemo(
    () => journey?.legs.flatMap((leg) => leg.coordinates) ?? [],
    [journey],
  );
  const start = journey?.legs[0]?.fromCoords;
  const end = journey?.legs.at(-1)?.toCoords;
  const activeModes = useMemo(() => {
    const modes = journey?.legs.map((leg) => leg.mode) ?? [];
    return modes.filter((mode, index) => modes.indexOf(mode) === index) as JourneyMode[];
  }, [journey]);

  return (
    <div className={`relative overflow-hidden rounded-3xl border border-ink/10 bg-white ${className}`}>
      <MapContainer
        center={[10.496, -66.89]}
        zoom={11}
        scrollWheelZoom={false}
        zoomControl={false}
        className="h-full w-full"
        aria-label="Mapa del recorrido seleccionado"
      >
        <TileLayer key={tileStyle} url={tile.url} attribution={tile.attribution} />
        <ZoomControl position="bottomright" />
        <FitJourney positions={positions} />

        {journey?.legs.map((leg, index) => {
          const meta = modeMeta[leg.mode];
          return (
            <Polyline
              key={`halo:${leg.id}:${index}`}
              positions={leg.coordinates}
              pathOptions={{ color: "#ffffff", weight: leg.mode === "walk" ? 7 : 10, opacity: 0.9 }}
            />
          );
        })}

        {journey?.legs.map((leg, index) => {
          const meta = modeMeta[leg.mode];
          return (
            <Polyline
              key={`line:${leg.id}:${index}`}
              positions={leg.coordinates}
              pathOptions={{
                color: meta.color,
                weight: leg.mode === "walk" ? 3.5 : 6,
                opacity: 0.96,
                dashArray: leg.mode === "walk" ? "4 9" : undefined,
                lineCap: leg.mode === "walk" ? "round" : "butt",
              }}
            >
              <Popup>
                <strong>{legLabel(leg, index)}</strong>
                <br />
                {leg.fromName} → {leg.toName}
              </Popup>
            </Polyline>
          );
        })}

        {start ? (
          <Marker position={start} icon={makePointIcon("A", "start")} alt="Punto de salida">
            <Popup>
              <strong>Salida</strong>
              <br />
              {journey?.legs[0]?.fromName}
            </Popup>
          </Marker>
        ) : null}

        {end ? (
          <Marker position={end} icon={makePointIcon("B", "end")} alt="Punto de llegada">
            <Popup>
              <strong>Llegada</strong>
              <br />
              {journey?.legs.at(-1)?.toName}
            </Popup>
          </Marker>
        ) : null}

        {journey?.legs.map((leg, index) => {
          if (leg.mode === "walk") {
            return null;
          }
          return (
            <Fragment key={`stops:${leg.id}:${index}`}>
              <Marker
                position={leg.fromCoords}
                icon={makePointIcon("↑", "board")}
                alt={`Sube en ${leg.fromName}`}
              >
                <Popup>
                  <strong>Sube aquí</strong>
                  <br />
                  {leg.fromName}
                  <br />
                  {leg.routeName}
                </Popup>
              </Marker>
              <Marker
                position={leg.toCoords}
                icon={makePointIcon("↓", "alight")}
                alt={`Baja en ${leg.toName}`}
              >
                <Popup>
                  <strong>Baja aquí</strong>
                  <br />
                  {leg.toName}
                </Popup>
              </Marker>
            </Fragment>
          );
        })}
      </MapContainer>

      <div className="absolute right-3 top-3 z-[500] flex rounded-xl border border-ink/10 bg-white/95 p-1 shadow-lg backdrop-blur">
        {(Object.keys(tileStyles) as TileStyle[]).map((style) => (
          <button
            key={style}
            type="button"
            onClick={() => setTileStyle(style)}
            aria-pressed={tileStyle === style}
            className={`focus-ring rounded-lg px-2.5 py-1.5 text-[10px] font-black transition ${
              tileStyle === style ? "bg-ink text-white" : "text-ink/60 hover:bg-paper hover:text-ink"
            }`}
          >
            {tileStyles[style].label}
          </button>
        ))}
      </div>

      {activeModes.length > 0 ? (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[500] flex max-w-[75%] flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-ink/10 bg-white/[0.92] px-3 py-2 shadow-md backdrop-blur">
          {activeModes.map((mode) => (
            <span key={mode} className="flex items-center gap-1.5 text-[10px] font-bold text-ink/70">
              <ModeDot mode={mode} />
              {modeMeta[mode].label}
            </span>
          ))}
        </div>
      ) : null}

      {tile.dark ? (
        <span className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
          Capa nocturna
        </span>
      ) : null}
    </div>
  );
}
