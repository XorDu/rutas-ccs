import { HeartHandshake, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-ink/10 bg-white/50">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.16em] text-leaf-700">
            <HeartHandshake aria-hidden="true" className="h-4 w-4" />
            Proyecto abierto y comunitario
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/65">
            RutasCCS no es una aplicación oficial. Horarios, tarifas, paradas y recorridos son
            referencias para orientarte: confirma siempre con el conductor, el personal de la
            estación o una persona de la zona.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-start lg:flex-col lg:items-end">
          <p className="flex items-center gap-2 font-semibold text-ink/70">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-leaf-600" />
            Datos con fuente y fecha cuando se conocen
          </p>
          <Link href="/contribuir" className="focus-ring w-fit rounded-xl font-bold text-leaf-700 underline decoration-sun-500 decoration-2 underline-offset-4">
            Ayúdanos a verificar una parada
          </Link>
        </div>
      </div>
    </footer>
  );
}
