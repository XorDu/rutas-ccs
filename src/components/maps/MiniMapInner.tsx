"use client";

import { divIcon } from "leaflet";
import { Circle, MapContainer, Marker, TileLayer } from "react-leaflet";
import type { Coordinate } from "@/lib/schemas";

interface MiniMapInnerProps {
  coords: Coordinate;
  label: string;
}

const pulseIcon = divIcon({
  className: "",
  html: '<span class="map-pulse-pin" aria-hidden="true"></span>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

export function MiniMapInner({ coords, label }: MiniMapInnerProps) {
  return (
    <MapContainer
      center={coords}
      zoom={17}
      scrollWheelZoom={false}
      className="h-full w-full"
      attributionControl={false}
      aria-label={`Mapa de aproximación a ${label}`}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> y &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <Circle
        center={coords}
        radius={22}
        pathOptions={{ color: "#2d7a4f", fillColor: "#2d7a4f", fillOpacity: 0.13, weight: 1 }}
      />
      <Marker position={coords} icon={pulseIcon} alt={`Punto exacto de ${label}`} />
    </MapContainer>
  );
}
