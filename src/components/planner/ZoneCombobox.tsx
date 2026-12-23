"use client";

import { ChevronDown, MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { findZonesByText, getZone } from "@/lib/data";
import { zoneKindLabels } from "@/lib/labels";

interface ZoneComboboxProps {
  label: string;
  value: string;
  onChange: (zoneId: string) => void;
  placeholder: string;
  excludeZoneId?: string;
}

export function ZoneCombobox({
  label,
  value,
  onChange,
  placeholder,
  excludeZoneId,
}: ZoneComboboxProps) {
  const listId = useId();
  const selectedZone = getZone(value);
  const [query, setQuery] = useState(selectedZone?.name ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const zone = getZone(value);
    if (zone) {
      setQuery(zone.name);
    }
  }, [value]);

  const suggestions = findZonesByText(query)
    .filter((zone) => zone.id !== excludeZoneId)
    .slice(0, 8);

  function chooseZone(zoneId: string) {
    const zone = getZone(zoneId);
    onChange(zoneId);
    setQuery(zone?.name ?? "");
    setOpen(false);
  }

  return (
    <div className="relative">
      <label htmlFor={`${listId}-input`} className="mb-1.5 block text-xs font-black text-ink/70">
        {label}
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
        />
        <input
          id={`${listId}-input`}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
            }
            if (event.key === "Enter" && open && suggestions[0]) {
              event.preventDefault();
              chooseZone(suggestions[0].id);
            }
          }}
          className="focus-ring w-full rounded-2xl border border-ink/10 bg-white py-3 pl-9 pr-10 text-sm font-bold text-ink shadow-sm placeholder:font-medium placeholder:text-ink/35"
        />
        {query ? (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setQuery("");
              setOpen(true);
            }}
            className="focus-ring absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink/35 hover:bg-paper hover:text-ink/70"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        ) : (
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35"
          />
        )}
      </div>

      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label={`Sugerencias para ${label.toLocaleLowerCase("es")}`}
          className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl"
        >
          {suggestions.length > 0 ? (
            suggestions.map((zone) => (
              <button
                key={zone.id}
                type="button"
                role="option"
                aria-selected={zone.id === value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => chooseZone(zone.id)}
                className={`focus-ring flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                  zone.id === value ? "bg-leaf-50" : "hover:bg-paper"
                }`}
              >
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-paper text-leaf-700">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black text-ink">{zone.name}</span>
                  <span className="block text-[11px] text-ink/45">
                    {zoneKindLabels[zone.kind]} · {zone.aliases.slice(0, 2).join(" · ")}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <div className="px-3 py-5 text-center text-sm text-ink/55">
              No encontramos esa zona. Prueba con el nombre de una estación o de un centro comercial.
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
