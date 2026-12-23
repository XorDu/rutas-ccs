"use client";

import { divIcon } from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, ZoomControl, useMapEvents } from "react-leaflet";
import type { Coordinate } from "@/lib/schemas";

export interface ContributorMapPoint {
  id: string;
  name: string;
  coords: Coordinate;
}

interface ContributorMapInnerProps {
  points: ContributorMapPoint[];
  selectedIndex: number | null;
  onAddStop: (coords: Coordinate) => void;
  onMoveStop: (index: number, coords: Coordinate) => void;
  onSelectStop: (index: number) => void;
}

function contributorIcon(index: number, selected: boolean) {
  return divIcon({
    className: "",
    html: `<span class="map-contributor-pin${selected ? " is-selected" : ""}">${index + 1}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function MapClickHandler({ onAddStop }: { onAddStop: (coords: Coordinate) => void }) {
  useMapEvents({
    click(event) {
      onAddStop([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

export function ContributorMapInner({
  points,
  selectedIndex,
  onAddStop,
  onMoveStop,
  onSelectStop,
}: ContributorMapInnerProps) {
  return (
    <MapContainer
      center={[10.496, -66.89]}
      zoom={12}
      scrollWheelZoom
      zoomControl={false}
      className="h-full w-full"
      aria-label="Mapa para agregar y ajustar las paradas de una ruta"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> y &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <ZoomControl position="bottomright" />
      <MapClickHandler onAddStop={onAddStop} />

      {points.length > 1 ? (
        <Polyline
          positions={points.map((point) => point.coords)}
          pathOptions={{ color: "#17211b", weight: 4, opacity: 0.55, dashArray: "7 8" }}
        />
      ) : null}

      {points.map((point, index) => (
        <Marker
          key={`${point.id}:${index}`}
          position={point.coords}
          icon={contributorIcon(index, selectedIndex === index)}
          draggable
          bubblingMouseEvents={false}
          alt={`Parada ${index + 1}: ${point.name || "sin nombre"}`}
          eventHandlers={{
            click: () => onSelectStop(index),
            dragend: (event) => {
              const latlng = event.target.getLatLng();
              onMoveStop(index, [latlng.lat, latlng.lng]);
              onSelectStop(index);
            },
          }}
        >
          <Tooltip direction="top" offset={[0, -18]} opacity={1}>
            <strong>Parada {index + 1}</strong>
            <br />
            {point.name || "Toca para completar sus datos"}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
