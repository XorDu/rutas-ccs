import { GitPullRequest, MapPinned, ShieldCheck, Signpost } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContributorBuilder } from "@/components/contributor/ContributorBuilder";

export const metadata: Metadata = {
  title: "Contribuir una ruta",
  description:
    "Construye y valida una ruta de camioneta, buseta, Metrobús o Metro para proponerla a RutasCCS mediante un Pull Request.",
};

const reviewSteps = [
  {
    icon: MapPinned,
    title: "Traza en el mapa",
    copy: "Haz clic sobre la acera exacta de cada parada. Luego arrastra los pines para ajustar el punto.",
  },
  {
    icon: Signpost,
    title: "Describe la calle",
    copy: "Indica la salida del Metro, la esquina, el lado de la autopista y el letrero del parabrisas.",
  },
  {
    icon: ShieldCheck,
    title: "Valida antes de enviar",
    copy: "El formulario revisa campos y esquemas Zod. Copia el JSON solo cuando no queden pendientes.",
  },
];

export default function ContributePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-ink/10 bg-ink text-white shadow-card">
        <div className="absolute inset-0 subtle-grid opacity-25" aria-hidden="true" />
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-route-suburbana/25 blur-3xl" aria-hidden="true" />
        <div className="relative grid gap-7 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:items-end lg:px-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-sun-300">
              <GitPullRequest aria-hidden="true" className="h-3.5 w-3.5" />
              Constructor para la comunidad
            </span>
            <h1 className="mt-4 max-w-3xl text-balance text-4xl font-black leading-[0.98] tracking-[-0.04em] sm:text-5xl">
              Una parada bien descrita
              <span className="text-sun-300"> cambia el viaje de alguien.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
              Arma una ruta nueva, revisa el punto exacto de abordaje y genera bloques JSON listos
              para sumar a RutasCCS. No necesitas una cuenta especial: puedes preparar todo desde
              esta página y enviarlo como Pull Request.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href="#constructor"
                className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-leaf-600 px-4 py-3 text-sm font-black text-white transition hover:bg-leaf-700"
              >
                Empezar una ruta
                <GitPullRequest aria-hidden="true" className="h-4 w-4" />
              </a>
              <Link
                href="/contribuir#checklist"
                className="focus-ring inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-black text-white transition hover:bg-white/15"
              >
                Ver pasos del Pull Request
              </Link>
            </div>
          </div>

          <aside className="rounded-3xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm sm:p-5">
            <p className="text-[11px] font-black uppercase tracking-[0.15em] text-sun-300">
              Lo que revisará la comunidad
            </p>
            <ul className="mt-3 space-y-2.5 text-[12px] leading-5 text-white/65">
              <li>Que la parada exista y esté del lado correcto de la vía.</li>
              <li>Que el letrero coincida con el destino real de la unidad.</li>
              <li>Que la tarifa y el horario se presenten como referencias.</li>
              <li>Que haya una fuente o una fecha de verificación en calle.</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="mt-5 grid gap-3 md:grid-cols-3" aria-label="Cómo preparar una contribución">
        {reviewSteps.map((step, index) => {
          const Icon = step.icon;
          return (
            <article key={step.title} className="card-surface p-4">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-leaf-50 text-leaf-700">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.13em] text-ink/35">
                  Paso {index + 1}
                </span>
              </div>
              <h2 className="mt-2.5 text-sm font-black text-ink">{step.title}</h2>
              <p className="mt-1 text-xs leading-5 text-ink/55">{step.copy}</p>
            </article>
          );
        })}
      </section>

      <div id="constructor" className="mt-6 scroll-mt-24">
        <ContributorBuilder />
      </div>
    </div>
  );
}
