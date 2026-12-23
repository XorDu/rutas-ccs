import {
  ArrowRight,
  BusFront,
  GitPullRequest,
  Handshake,
  MapPinned,
  Signpost,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JourneyPlanner } from "@/components/planner/JourneyPlanner";
import { getZone, routes, stops, zones } from "@/lib/data";

export const metadata: Metadata = {
  title: "Cómo llegar en Caracas y La Guaira",
  description:
    "Planifica viajes en camioneta, buseta, Metrobús y Metro con paradas exactas, referencias de calle y alternativas puerta a puerta.",
};

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const requestedOrigin = firstValue(params.origen);
  const requestedDestination = firstValue(params.destino);
  const initialOriginId = requestedOrigin && getZone(requestedOrigin) ? requestedOrigin : "los-jardines";
  const initialDestinationId =
    requestedDestination && getZone(requestedDestination) ? requestedDestination : "la-candelaria";
  const stats = [
    [zones.length, "zonas y estaciones"],
    [stops.length, "paradas de calle"],
    [routes.length, "líneas iniciales"],
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-ink text-white shadow-card">
        <div className="absolute inset-0 subtle-grid opacity-30" aria-hidden="true" />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-leaf-500/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-sun-500/15 blur-3xl" aria-hidden="true" />

        <div className="relative grid gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] lg:items-end lg:px-10 lg:py-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-sun-300 backdrop-blur">
              <Handshake aria-hidden="true" className="h-3.5 w-3.5" />
              Guía abierta · Caracas y La Guaira
            </span>
            <h1 className="mt-4 max-w-3xl text-balance text-4xl font-black leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              La parada correcta,
              <span className="text-sun-300"> sin dar vueltas.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
              Compara camionetas, busetas, Metrobús y Metro con indicaciones de calle pensadas para
              gente real: qué letrero buscar, en qué acera esperar y dónde bajarte.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="#planificador"
                className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-leaf-600 px-4 py-3 text-sm font-black text-white transition hover:bg-leaf-700"
              >
                Planificar mi viaje
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/zonas"
                className="focus-ring inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-black text-white transition hover:bg-white/15"
              >
                <MapPinned aria-hidden="true" className="h-4 w-4" />
                Ver salidas por zona
              </Link>
            </div>

            <dl className="mt-7 grid max-w-2xl grid-cols-3 gap-2.5 text-center sm:gap-3">
              {stats.map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.07] px-2 py-3 backdrop-blur">
                  <dt className="text-xl font-black text-sun-300 sm:text-2xl">{value}</dt>
                  <dd className="mt-0.5 text-[10px] font-bold leading-3 text-white/55 sm:text-[11px]">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside className="rounded-3xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm sm:p-5">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.15em] text-sun-300">
              <Signpost aria-hidden="true" className="h-4 w-4" />
              Antes de subir, revisa tres cosas
            </p>
            <ol className="mt-4 space-y-3">
              {[
                ["1", "El letrero del parabrisas", "El destino debe decir exactamente hacia dónde va la unidad."],
                ["2", "La acera y la esquina", "Dos paradas pueden estar separadas por pocos metros y no ser la misma."],
                ["3", "El aviso del conductor", "Si hay duda, pregunta antes de pagar. El recorrido puede cambiar."],
              ].map(([number, title, copy]) => (
                <li key={number} className="flex gap-3 rounded-2xl bg-ink/25 px-3.5 py-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun-300 text-xs font-black text-ink">
                    {number}
                  </span>
                  <div>
                    <p className="text-sm font-black text-white">{title}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-white/55">{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3 text-[11px] leading-4 text-white/50">
              <BusFront aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sun-300" />
              RutasCCS es una referencia comunitaria, no una aplicación oficial del sistema de transporte.
            </p>
          </aside>
        </div>
      </section>

      <div className="mt-6 sm:mt-8">
        <JourneyPlanner
          key={`${initialOriginId}:${initialDestinationId}`}
          initialOriginId={initialOriginId}
          initialDestinationId={initialDestinationId}
        />
      </div>

      <section className="mt-8 grid gap-3 md:grid-cols-3" aria-label="Cómo funciona RutasCCS">
        {[
          {
            icon: Signpost,
            title: "Referencias de calle",
            copy: "Cada parada explica la acera, la esquina y el letrero que debes buscar. Menos adivinar, más avanzar.",
            href: "/?origen=gato-negro&destino=catia-la-mar",
            link: "Ver ejemplo en Gato Negro",
          },
          {
            icon: MapPinned,
            title: "Salidas desde tu zona",
            copy: "Explora qué destinos tienen conexión directa o con un solo transbordo desde Las Mayas y Los Jardines.",
            href: "/zonas",
            link: "Explorar zonas",
          },
          {
            icon: GitPullRequest,
            title: "Datos que se corrigen en comunidad",
            copy: "¿Cambió una parada o una tarifa? Prepara una propuesta validada y envíala como Pull Request.",
            href: "/contribuir",
            link: "Contribuir una ruta",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="card-surface flex flex-col p-5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-leaf-50 text-leaf-700">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-3 text-base font-black text-ink">{item.title}</h2>
              <p className="mt-1 flex-1 text-xs leading-5 text-ink/55">{item.copy}</p>
              <Link
                href={item.href}
                className="focus-ring mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg text-xs font-black text-leaf-700 hover:text-leaf-900"
              >
                {item.link}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </article>
          );
        })}
      </section>
    </div>
  );
}
