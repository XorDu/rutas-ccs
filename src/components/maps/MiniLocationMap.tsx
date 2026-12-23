"use client";

import dynamic from "next/dynamic";
import type { Coordinate } from "@/lib/schemas";

const MiniMap = dynamic(
  () => import("./MiniMapInner").then((module) => module.MiniMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-36 place-items-center bg-leaf-50 text-center text-xs font-semibold text-leaf-700">
        Preparando el mapa de aproximación…
      </div>
    ),
  },
);

interface MiniLocationMapProps {
  coords: Coordinate;
  label: string;
  className?: string;
}

export function MiniLocationMap({ coords, label, className = "h-40" }: MiniLocationMapProps) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-ink/10 ${className}`}>
      <MiniMap coords={coords} label={label} />
      <span className="pointer-events-none absolute bottom-2 left-2 z-[500] rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-ink/70 shadow-sm backdrop-blur">
        Punto exacto referencial
      </span>
    </div>
  );
}
