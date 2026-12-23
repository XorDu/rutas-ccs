import { BadgeCheck, CircleDot, UsersRound } from "lucide-react";
import type { DataQuality } from "@/lib/schemas";

const qualityMeta: Record<DataQuality["status"], { label: string; className: string }> = {
  verificado: {
    label: "Verificado",
    className: "bg-leaf-50 text-leaf-700 ring-leaf-500/20",
  },
  referencial: {
    label: "Referencial",
    className: "bg-sun-100 text-sun-600 ring-sun-500/25",
  },
  comunitario: {
    label: "Comunitario",
    className: "bg-route-suburbana/10 text-route-suburbana ring-route-suburbana/20",
  },
};

export function DataQualityBadge({ quality }: { quality: DataQuality }) {
  const meta = qualityMeta[quality.status];
  const Icon =
    quality.status === "verificado"
      ? BadgeCheck
      : quality.status === "comunitario"
        ? UsersRound
        : CircleDot;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ring-inset ${meta.className}`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}
