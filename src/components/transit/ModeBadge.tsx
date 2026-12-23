import { Bus, BusFront, Footprints, TrainFront, type LucideIcon } from "lucide-react";
import type { JourneyMode } from "@/lib/router";

export const modeMeta: Record<
  JourneyMode,
  { label: string; color: string; icon: LucideIcon; badgeClass: string }
> = {
  metro: {
    label: "Metro",
    color: "#dc3b32",
    icon: TrainFront,
    badgeClass: "bg-route-metro/10 text-route-metro ring-route-metro/20",
  },
  metrobus: {
    label: "Metrobús",
    color: "#e8801a",
    icon: BusFront,
    badgeClass: "bg-route-metrobus/10 text-route-metrobus ring-route-metrobus/20",
  },
  camioneta: {
    label: "Camioneta",
    color: "#2f8a57",
    icon: BusFront,
    badgeClass: "bg-route-camioneta/10 text-route-camioneta ring-route-camioneta/20",
  },
  suburbana: {
    label: "Suburbana",
    color: "#2673b8",
    icon: Bus,
    badgeClass: "bg-route-suburbana/10 text-route-suburbana ring-route-suburbana/20",
  },
  walk: {
    label: "Caminata",
    color: "#6f7b74",
    icon: Footprints,
    badgeClass: "bg-route-walk/10 text-route-walk ring-route-walk/20",
  },
};

interface ModeBadgeProps {
  mode: JourneyMode;
  routeCode?: string;
  compact?: boolean;
  className?: string;
}

export function ModeBadge({ mode, routeCode, compact = false, className = "" }: ModeBadgeProps) {
  const meta = modeMeta[mode];
  const Icon = meta.icon;
  const text = routeCode ? `${meta.label} ${routeCode}` : meta.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ring-inset ${meta.badgeClass} ${
        compact ? "px-2 py-0.5" : ""
      } ${className}`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span className="whitespace-nowrap">{text}</span>
    </span>
  );
}

export function ModeDot({ mode }: { mode: JourneyMode }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white"
      style={{ backgroundColor: modeMeta[mode].color }}
    />
  );
}
