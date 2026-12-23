"use client";

import dynamic from "next/dynamic";
import type { ContributorMapPoint } from "./ContributorMapInner";
import type { Coordinate } from "@/lib/schemas";

const DynamicContributorMap = dynamic(
  () => import("./ContributorMapInner").then((module) => module.ContributorMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-[360px] place-items-center rounded-3xl border border-ink/10 bg-leaf-50 text-center">
        <div>
          <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-leaf-200 border-t-leaf-600" />
          <p className="mt-3 text-sm font-bold text-leaf-700">Abriendo el mapa para trazar la ruta…</p>
        </div>
      </div>
    ),
  },
);

interface ContributorMapProps {
  points: ContributorMapPoint[];
  selectedIndex: number | null;
  onAddStop: (coords: Coordinate) => void;
  onMoveStop: (index: number, coords: Coordinate) => void;
  onSelectStop: (index: number) => void;
}

export function ContributorMap(props: ContributorMapProps) {
  return <DynamicContributorMap {...props} />;
}
