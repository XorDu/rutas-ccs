import type { ZoneKind } from "./schemas";

export const zoneKindLabels: Record<ZoneKind, string> = {
  barrio: "Barrio",
  urbanizacion: "Urbanización",
  municipio: "Municipio",
  estacion_metro: "Estación de Metro",
  punto_de_interes: "Punto de interés",
};

export const operatorLabels = {
  camioneta: "Camioneta",
  metrobus: "Metrobús",
  metro: "Metro",
  suburbana: "Suburbana",
} as const;
