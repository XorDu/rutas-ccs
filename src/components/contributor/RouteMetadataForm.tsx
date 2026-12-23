"use client";

import { BusFront, Clock3, Coins, Link2, Route as RouteIcon } from "lucide-react";
import type { BuilderRoute } from "@/lib/contributor";
import { operatorLabels } from "@/lib/labels";

interface RouteMetadataFormProps {
  value: BuilderRoute;
  onChange: (next: BuilderRoute) => void;
}

const inputClass =
  "focus-ring mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/30";
const labelClass = "block text-[11px] font-black uppercase tracking-[0.11em] text-ink/55";

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-[10px] leading-4 text-ink/40">{hint}</p> : null}
    </div>
  );
}

export function RouteMetadataForm({ value, onChange }: RouteMetadataFormProps) {
  function update<K extends keyof BuilderRoute>(field: K, next: BuilderRoute[K]) {
    onChange({ ...value, [field]: next });
  }

  return (
    <section className="card-surface p-4 sm:p-5" aria-labelledby="datos-linea">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.15em] text-leaf-700">
            <RouteIcon aria-hidden="true" className="h-3.5 w-3.5" />
            Datos de la línea
          </p>
          <h2 id="datos-linea" className="mt-1 text-xl font-black tracking-tight text-ink">
            Identifica la unidad y su recorrido
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-ink/50">
            Usa el nombre que la gente reconoce en la calle. El código puede ser el número de la
            ruta, el letrero principal o una referencia comunitaria.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-sun-600">
          <Coins aria-hidden="true" className="h-3.5 w-3.5" />
          Tarifas referenciales
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field id="route-code" label="Código visible">
          <input
            id="route-code"
            value={value.code}
            onChange={(event) => update("code", event.target.value)}
            className={inputClass}
            placeholder="Ej. 531, L3 o CATIA LA MAR"
            autoComplete="off"
          />
        </Field>
        <Field id="route-name" label="Nombre de la ruta">
          <input
            id="route-name"
            value={value.name}
            onChange={(event) => update("name", event.target.value)}
            className={inputClass}
            placeholder="Ej. Gato Negro ↔ Catia La Mar"
            autoComplete="off"
          />
        </Field>
        <Field id="route-operator" label="Tipo de servicio">
          <select
            id="route-operator"
            value={value.operatorType}
            onChange={(event) => update("operatorType", event.target.value as BuilderRoute["operatorType"])}
            className={inputClass}
          >
            {Object.entries(operatorLabels).map(([operator, label]) => (
              <option key={operator} value={operator}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="route-direction" label="Sentido del recorrido">
          <label
            htmlFor="route-direction"
            className="mt-1.5 flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink"
          >
            <input
              id="route-direction"
              type="checkbox"
              checked={value.bidirectional}
              onChange={(event) => update("bidirectional", event.target.checked)}
              className="h-4 w-4 rounded border-ink/30 accent-leaf-600"
            />
            También opera en sentido contrario
          </label>
        </Field>

        <Field id="fare-bs" label="Tarifa en bolívares" hint="Déjala vacía si no tienes una referencia reciente.">
          <input
            id="fare-bs"
            inputMode="decimal"
            value={value.fareBs}
            onChange={(event) => update("fareBs", event.target.value)}
            className={inputClass}
            placeholder="Ej. 15"
            autoComplete="off"
          />
        </Field>
        <Field id="fare-usd" label="Tarifa aproximada en dólares" hint="Se muestra como estimación, nunca como precio fijo.">
          <input
            id="fare-usd"
            inputMode="decimal"
            value={value.fareUsd}
            onChange={(event) => update("fareUsd", event.target.value)}
            className={inputClass}
            placeholder="Ej. 0,25"
            autoComplete="off"
          />
        </Field>
        <Field id="source-url" label="Fuente o publicación">
          <div className="relative">
            <Link2 aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/30" />
            <input
              id="source-url"
              type="url"
              value={value.sourceUrl}
              onChange={(event) => update("sourceUrl", event.target.value)}
              className={`${inputClass} pl-9`}
              placeholder="https://…"
              autoComplete="off"
            />
          </div>
        </Field>
        <div className="rounded-2xl border border-ink/10 bg-paper/75 px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-ink/45">
            <BusFront aria-hidden="true" className="h-3.5 w-3.5" />
            Calidad del aporte
          </p>
          <p className="mt-1 text-[11px] leading-4 text-ink/55">
            Toda ruta nueva se guarda como <strong className="text-ink">comunitaria</strong> hasta que
            otra persona verifique la parada, la tarifa y el recorrido en calle.
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Field
          id="fare-notes"
          label="Nota sobre la tarifa"
          hint="Aclara la fecha, la moneda y que el monto puede cambiar sin aviso."
        >
          <textarea
            id="fare-notes"
            value={value.fareNotes}
            onChange={(event) => update("fareNotes", event.target.value)}
            className={`${inputClass} min-h-[76px] resize-y`}
            placeholder="Ej. Tarifa referencial observada en enero de 2026; puede variar según la unidad y el punto de abordaje."
          />
        </Field>
        <Field
          id="schedule-notes"
          label="Nota sobre el horario"
          hint="No presentes un horario estimado como si fuera oficial."
        >
          <textarea
            id="schedule-notes"
            value={value.scheduleNotes}
            onChange={(event) => update("scheduleNotes", event.target.value)}
            className={`${inputClass} min-h-[76px] resize-y`}
            placeholder="Ej. Horario aproximado de lunes a sábado; la última unidad puede salir antes si hay poca demanda."
          />
        </Field>
      </div>

      <div className="mt-3 rounded-2xl border border-ink/10 bg-white/60 p-3.5">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-ink/45">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
          Operación aproximada
        </p>
        <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
          <Field id="schedule-days" label="Días">
            <input
              id="schedule-days"
              value={value.scheduleDays}
              onChange={(event) => update("scheduleDays", event.target.value)}
              className={inputClass}
              placeholder="Ej. Lunes a sábado"
              autoComplete="off"
            />
          </Field>
          <Field id="schedule-hours" label="Horas aproximadas">
            <input
              id="schedule-hours"
              value={value.scheduleHours}
              onChange={(event) => update("scheduleHours", event.target.value)}
              className={inputClass}
              placeholder="Ej. 5:30 a. m. a 8:00 p. m."
              autoComplete="off"
            />
          </Field>
          <Field id="schedule-frequency" label="Frecuencia">
            <input
              id="schedule-frequency"
              value={value.scheduleFrequency}
              onChange={(event) => update("scheduleFrequency", event.target.value)}
              className={inputClass}
              placeholder="Ej. Cada 10 a 20 minutos"
              autoComplete="off"
            />
          </Field>
        </div>
      </div>
    </section>
  );
}
