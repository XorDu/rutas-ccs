"use client";

import dynamic from "next/dynamic";
import type { Journey } from "@/lib/router";

const DynamicTransitMap = dynamic(
  () => import("./TransitMapInner").then((module) => module.TransitMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-[360px] place-items-center rounded-3xl border border-ink/10 bg-leaf-50 text-center">
        <div>
          <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-leaf-200 border-t-leaf-600" />
          <p className="mt-3 text-sm font-bold text-leaf-700">Cargando el mapa del recorrido…</p>
        </div>
      </div>
    ),
  },
);

interface TransitMapProps {
  journey: Journey | null;
  className?: string;
}

export function TransitMap({ journey, className = "h-[430px]" }: TransitMapProps) {
  return <DynamicTransitMap journey={journey} className={className} />;
}
