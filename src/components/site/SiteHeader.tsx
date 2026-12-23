"use client";

import { BusFront, GitPullRequest, MapPinned, Route } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/", label: "Cómo llegar", icon: Route, exact: true },
  { href: "/zonas", label: "Salidas por zona", icon: MapPinned, exact: false },
  { href: "/contribuir", label: "Contribuir", icon: GitPullRequest, exact: false },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="focus-ring flex min-w-0 items-center gap-2.5 rounded-2xl">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-leaf-600 text-white shadow-sm">
            <BusFront aria-hidden="true" className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-[17px] font-black leading-none tracking-tight">RutasCCS</span>
            <span className="mt-0.5 block truncate text-[11px] font-medium text-ink/55">
              Caracas y La Guaira
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="flex items-center gap-1 rounded-2xl bg-white/70 p-1 ring-1 ring-ink/10">
          {navigation.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`focus-ring flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition sm:px-3 ${
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "text-ink/65 hover:bg-white hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="hidden md:inline">{item.label}</span>
                <span className="sr-only md:hidden">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
