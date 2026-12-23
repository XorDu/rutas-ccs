import { ArrowRight, MapPinned, Search, Signpost } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HubExplorer, type HubEntry } from "@/components/zones/HubExplorer";
import { getZone, zones } from "@/lib/data";
import { zoneKindLabels } from "@/lib/labels";
import { findHubDestinations } from "@/lib/router";

export const metadata: Metadata = {
  title: "Salidas desde mi zona",
  description:
    "Consulta los destinos directos y con un transbordo desde Las Mayas, Los Jardines y otras zonas de Caracas.",
};

const featuredHubIds = ["las-mayas", "los-jardines"];

export default function ZonesPage() {
  const hubs: HubEntry[] = featuredHubIds.flatMap((zoneId) => {
    const zone = getZone(zoneId);
    if (!zone) return [];
    return [
      {
        zoneId: zone.id,
        zoneName: zone.name,
        destinations: findHubDestinations(zone.id),
      },
    ];
  });

  const sortedZones = [...zones].sort((a, b) => a.name.localeCompare(b.name, "es"));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-white/80 px-5 py-8 shadow-card sm:px-8 sm:py-10 lg:px-10">
        <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-sun-300/20 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-leaf-700">
            <MapPinned aria-hidden="true" className="h-4 w-4" />
            Explorador de salidas
          </p>
          <h1 className="mt-2 text-balance text-3xl font-black leading-[1.02] tracking-[-0.035em] text-ink sm:text-5xl">
            Mira todo lo que sale desde tu zona.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/60 sm:text-base sm:leading-7">
            Empieza por Las Mayas o Los Jardines y descubre a dónde puedes llegar sin adivinar. Cada
            tarjeta abre el recorrido completo con sus paradas, letreros y caminatas de transbordo.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-bold text-ink/60">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-50 px-3 py-1.5 text-leaf-700">
              <Search aria-hidden="true" className="h-3.5 w-3.5" />
              Filtro instantáneo
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1.5 text-sun-600">
              <Signpost aria-hidden="true" className="h-3.5 w-3.5" />
              Referencias de calle
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-ink/55">
              Datos referenciales
            </span>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <HubExplorer hubs={hubs} />
      </div>

      <section className="mt-10" aria-labelledby="directorio-zonas">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.15em] text-ink/40">Directorio</p>
            <h2 id="directorio-zonas" className="mt-1 text-2xl font-black tracking-tight text-ink">
              Todas las zonas cargadas
            </h2>
            <p className="mt-1 text-sm text-ink/55">
              Abre la ficha de una zona para ver sus paradas y conexiones desde allí.
            </p>
          </div>
          <span className="rounded-full bg-paper px-3 py-1.5 text-[11px] font-black text-ink/50">
            {sortedZones.length} zonas
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sortedZones.map((zone) => (
            <Link
              key={zone.id}
              href={`/zonas/${zone.id}`}
              className="focus-ring group flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white/65 px-4 py-3 transition hover:border-leaf-500/30 hover:bg-white"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-ink">{zone.name}</p>
                <p className="mt-0.5 truncate text-[11px] text-ink/45">
                  {zoneKindLabels[zone.kind]} · {zone.aliases[0]}
                </p>
              </div>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-ink/25 transition group-hover:translate-x-0.5 group-hover:text-leaf-700"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
