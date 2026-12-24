import type { Metadata, Viewport } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { PwaRegister } from "@/components/site/PwaRegister";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, "");
const basePath =
  rawBasePath && rawBasePath !== "/"
    ? rawBasePath.startsWith("/")
      ? rawBasePath
      : `/${rawBasePath}`
    : "";

export const metadata: Metadata = {
  title: {
    default: "RutasCCS · Cómo llegar en Caracas y La Guaira",
    template: "%s · RutasCCS",
  },
  description:
    "Guía abierta de camionetas, busetas, Metrobús y Metro para moverte por Caracas y La Guaira. Rutas claras, paradas exactas y referencias de calle.",
  applicationName: "RutasCCS",
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: "RutasCCS",
    statusBarStyle: "default",
  },
  category: "travel",
  keywords: [
    "transporte público Caracas",
    "camionetas Caracas",
    "Metrobús Caracas",
    "Metro de Caracas",
    "Catia La Mar",
    "La Guaira",
  ],
  authors: [{ name: "Comunidad RutasCCS" }],
  openGraph: {
    title: "RutasCCS · Guía abierta de transporte",
    description:
      "Cómo llegar en camioneta, buseta, Metrobús o Metro por Caracas y La Guaira.",
    locale: "es_VE",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2d7a4f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-VE">
      <body>
        <a
          href="#contenido"
          className="focus-ring sr-only z-50 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar al contenido principal
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
        <SiteFooter />
        <PwaRegister />
      </body>
    </html>
  );
}
