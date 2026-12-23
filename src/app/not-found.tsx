import { Compass, Home, MapPinned } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-3xl place-items-center px-4 py-16 text-center">
      <div className="card-surface w-full px-6 py-10 sm:px-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-leaf-50 text-leaf-700">
          <Compass aria-hidden="true" className="h-7 w-7" />
        </span>
        <p className="mt-4 text-[11px] font-black uppercase tracking-[0.16em] text-sun-600">Error 404</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-ink">No encontramos esta parada</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/55">
          La página puede haber cambiado de nombre o la zona todavía no está cargada. Vuelve al
          planificador o revisa el directorio de zonas.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-2 rounded-2xl bg-leaf-600 px-4 py-2.5 text-sm font-black text-white hover:bg-leaf-700"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            Ir al inicio
          </Link>
          <Link
            href="/zonas"
            className="focus-ring inline-flex items-center gap-2 rounded-2xl border border-ink/10 bg-white px-4 py-2.5 text-sm font-black text-ink/70 hover:text-ink"
          >
            <MapPinned aria-hidden="true" className="h-4 w-4" />
            Ver zonas
          </Link>
        </div>
      </div>
    </div>
  );
}
