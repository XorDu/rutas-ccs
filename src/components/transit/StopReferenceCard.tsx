"use client";

import { useState } from "react";
import { Camera, MapPin, Navigation, Signpost } from "lucide-react";
import { MiniLocationMap } from "@/components/maps/MiniLocationMap";
import { DataQualityBadge } from "@/components/transit/DataQualityBadge";
import type { Stop } from "@/lib/schemas";

interface StopReferenceCardProps {
  stop: Stop;
  title?: string;
  compact?: boolean;
}

export function StopReferenceCard({ stop, title = "Sube aquí", compact = false }: StopReferenceCardProps) {
  const imageUrl = stop.landmarkImage.url ?? "";
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showPhoto = imageUrl !== "" && failedImageUrl !== imageUrl;

  return (
    <article className="overflow-hidden rounded-2xl border border-ink/10 bg-paper/70">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 bg-white/75 px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-leaf-600 text-white">
            <MapPin aria-hidden="true" className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-leaf-700">{title}</p>
            <h4 className="truncate text-sm font-black text-ink">{stop.name}</h4>
          </div>
        </div>
        <DataQualityBadge quality={stop.dataQuality} />
      </div>

      <div className={`grid gap-3 p-3.5 ${compact ? "" : "sm:grid-cols-[minmax(0,1fr)_220px]"}`}>
        <div className="space-y-3">
          <div className="rounded-2xl border border-ink/10 bg-ink px-3.5 py-3 text-white">
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-sun-300">
              <Signpost aria-hidden="true" className="h-3.5 w-3.5" />
              Letrero que debes buscar
            </p>
            <p className="mt-1.5 text-[15px] font-black leading-tight tracking-wide">{stop.referenceSign}</p>
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-ink/45">
              <Navigation aria-hidden="true" className="h-3.5 w-3.5" />
              Referencia de calle
            </p>
            <p className="mt-1 text-sm leading-6 text-ink/75">{stop.exactSpotDescription}</p>
          </div>
        </div>

        <div>
          {showPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={stop.landmarkImage.caption}
              className="h-40 w-full rounded-2xl border border-ink/10 object-cover"
              onError={() => setFailedImageUrl(imageUrl)}
            />
          ) : (
            <MiniLocationMap coords={stop.coords} label={stop.name} className="h-40" />
          )}
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-ink/55">
            <Camera aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {stop.landmarkImage.caption}
              {!showPhoto ? " El mapa pulsa en la ubicación referencial de la parada." : ""}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}
