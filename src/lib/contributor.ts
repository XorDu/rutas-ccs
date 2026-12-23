import { routes, stops, zones } from "./data";
import type { ZodIssue } from "zod";
import {
  routeSchema,
  stopsFileSchema,
  type Coordinate,
  type OperatorType,
  type Stop,
  type TransitRoute,
} from "./schemas";

export interface BuilderStop {
  name: string;
  zoneId: string;
  coords: Coordinate;
  exactSpotDescription: string;
  referenceSign: string;
  landmarkCaption: string;
  travelMinutes: string;
}

export interface BuilderRoute {
  code: string;
  name: string;
  operatorType: OperatorType;
  bidirectional: boolean;
  fareBs: string;
  fareUsd: string;
  fareNotes: string;
  scheduleDays: string;
  scheduleHours: string;
  scheduleFrequency: string;
  scheduleNotes: string;
  sourceUrl: string;
}

export interface ContributionIssue {
  path: string;
  message: string;
  stopIndex?: number;
}

export interface ContributionBuild {
  route: TransitRoute;
  stops: Stop[];
  stopsJson: string;
  routeJson: string;
  issues: ContributionIssue[];
  valid: boolean;
}

const communityNote = "Dato aportado por la comunidad; pendiente de verificación en calle.";
const zoneIds = new Set(zones.map((zone) => zone.id));
const existingStopIds = new Set(stops.map((stop) => stop.id));
const existingRouteIds = new Set(routes.map((route) => route.id));

export const emptyBuilderStop = (coords: Coordinate): BuilderStop => ({
  name: "",
  zoneId: "",
  coords,
  exactSpotDescription: "",
  referenceSign: "",
  landmarkCaption: "",
  travelMinutes: "",
});

export const initialBuilderRoute: BuilderRoute = {
  code: "",
  name: "",
  operatorType: "camioneta",
  bidirectional: true,
  fareBs: "",
  fareUsd: "",
  fareNotes: "",
  scheduleDays: "",
  scheduleHours: "",
  scheduleFrequency: "",
  scheduleNotes: "",
  sourceUrl: "",
};

export function slugifyTechnicalId(value: string, fallback: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 52);

  return slug || fallback;
}

export function generatedStopId(stop: BuilderStop, index: number): string {
  const slug = slugifyTechnicalId(stop.name, `parada-${index + 1}`);
  return `comunidad-${slug}-${String(index + 1).padStart(2, "0")}`;
}

export function generatedRouteId(route: BuilderRoute): string {
  const slug = slugifyTechnicalId(route.code || route.name, "ruta-comunitaria");
  return `comunidad-${slug}`;
}

function optionalNumber(value: string): number | undefined {
  const normalized = value.trim().replace(",", ".");
  if (!normalized) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function buildStopCandidates(builderStops: BuilderStop[]): Stop[] {
  return builderStops.map((stop, index) => ({
      id: generatedStopId(stop, index),
      name: stop.name.trim(),
      zoneId: stop.zoneId,
      coords: stop.coords,
      exactSpotDescription: stop.exactSpotDescription.trim(),
      referenceSign: stop.referenceSign.trim().toLocaleUpperCase("es"),
      landmarkImage: {
        source: "community",
        caption: stop.landmarkCaption.trim(),
      },
      dataQuality: {
        status: "comunitario",
        note: communityNote,
      },
    }));
}

function buildRouteCandidate(
  builderRoute: BuilderRoute,
  candidateStops: Stop[],
  builderStops: BuilderStop[],
): TransitRoute {
  const sourceUrl = builderRoute.sourceUrl.trim();
  const fareBs = optionalNumber(builderRoute.fareBs);
  const fareUsd = optionalNumber(builderRoute.fareUsd);

  return {
    id: generatedRouteId(builderRoute),
    code: builderRoute.code.trim().toLocaleUpperCase("es"),
    name: builderRoute.name.trim(),
    operatorType: builderRoute.operatorType,
    bidirectional: builderRoute.bidirectional,
    fareReference: {
      ...(fareBs !== undefined ? { bs: fareBs } : {}),
      ...(fareUsd !== undefined ? { usd: fareUsd } : {}),
      notes: builderRoute.fareNotes.trim(),
    },
    schedule: {
      days: builderRoute.scheduleDays.trim(),
      approximateHours: builderRoute.scheduleHours.trim(),
      frequency: builderRoute.scheduleFrequency.trim(),
      notes: builderRoute.scheduleNotes.trim(),
    },
    stops: candidateStops.map((stop, index) => ({
      stopId: stop.id,
      travelMinutes: optionalNumber(builderStops[index]?.travelMinutes ?? "") ?? 0,
    })),
    coordinates: candidateStops.map((stop) => stop.coords),
    dataQuality: {
      status: "comunitario",
      ...(sourceUrl && isHttpUrl(sourceUrl) ? { sourceUrl } : {}),
      note: communityNote,
    },
  };
}

function routeIssue(path: string, message: string): ContributionIssue {
  return { path, message };
}

function stopIssue(index: number, field: string, message: string): ContributionIssue {
  return { path: `stops.${index}.${field}`, message, stopIndex: index };
}

function validateDraft(builderRoute: BuilderRoute, builderStops: BuilderStop[]): ContributionIssue[] {
  const issues: ContributionIssue[] = [];

  if (!builderRoute.code.trim()) {
    issues.push(routeIssue("route.code", "Escribe el código visible de la ruta o unidad."));
  }
  if (builderRoute.name.trim().length < 3) {
    issues.push(routeIssue("route.name", "El nombre de la ruta debe tener al menos 3 caracteres."));
  }
  if (builderRoute.fareNotes.trim().length < 20) {
    issues.push(
      routeIssue(
        "route.fareReference.notes",
        "Aclara que la tarifa es referencial y puede cambiar; usa al menos 20 caracteres.",
      ),
    );
  }
  if (builderRoute.scheduleDays.trim().length < 5) {
    issues.push(routeIssue("route.schedule.days", "Indica los días de operación con al menos 5 caracteres."));
  }
  if (builderRoute.scheduleHours.trim().length < 5) {
    issues.push(routeIssue("route.schedule.approximateHours", "Indica un horario aproximado."));
  }
  if (builderRoute.scheduleFrequency.trim().length < 5) {
    issues.push(routeIssue("route.schedule.frequency", "Indica una frecuencia aproximada."));
  }
  if (builderRoute.scheduleNotes.trim().length < 20) {
    issues.push(
      routeIssue(
        "route.schedule.notes",
        "Agrega una nota de horario de al menos 20 caracteres y aclara que puede variar.",
      ),
    );
  }
  if (builderRoute.sourceUrl.trim() && !isHttpUrl(builderRoute.sourceUrl.trim())) {
    issues.push(routeIssue("route.dataQuality.sourceUrl", "La fuente debe ser un enlace http o https válido."));
  }

  for (const [field, value] of [
    ["route.fareReference.bs", builderRoute.fareBs],
    ["route.fareReference.usd", builderRoute.fareUsd],
  ] as const) {
    const parsed = optionalNumber(value);
    if (value.trim() && (parsed === undefined || parsed < 0)) {
      issues.push(routeIssue(field, "La tarifa debe ser un número mayor o igual a cero."));
    }
  }

  if (builderStops.length < 2) {
    issues.push(routeIssue("route.stops", "Agrega al menos dos paradas para formar un recorrido."));
  }

  let previousMinutes = -1;
  builderStops.forEach((stop, index) => {
    if (stop.name.trim().length < 2) {
      issues.push(stopIssue(index, "name", `La parada ${index + 1} necesita un nombre.`));
    }
    if (!zoneIds.has(stop.zoneId)) {
      issues.push(stopIssue(index, "zoneId", `Selecciona la zona de la parada ${index + 1}.`));
    }
    if (!Number.isFinite(stop.coords[0]) || !Number.isFinite(stop.coords[1])) {
      issues.push(stopIssue(index, "coords", `La parada ${index + 1} necesita coordenadas válidas.`));
    }
    if (stop.exactSpotDescription.trim().length < 30) {
      issues.push(
        stopIssue(
          index,
          "exactSpotDescription",
          `Describe acera, esquina y punto exacto de la parada ${index + 1}; usa al menos 30 caracteres.`,
        ),
      );
    }
    if (stop.referenceSign.trim().length < 3) {
      issues.push(
        stopIssue(
          index,
          "referenceSign",
          `Escribe el letrero del parabrisas que debe buscar la persona en la parada ${index + 1}.`,
        ),
      );
    }
    if (stop.landmarkCaption.trim().length < 8) {
      issues.push(
        stopIssue(
          index,
          "landmarkImage.caption",
          `Agrega una referencia visual breve para la parada ${index + 1}.`,
        ),
      );
    }

    const minutes = optionalNumber(stop.travelMinutes);
    if (minutes === undefined || !Number.isInteger(minutes) || minutes < 0) {
      issues.push(
        stopIssue(
          index,
          "travelMinutes",
          `Indica los minutos acumulados de la parada ${index + 1} con un número entero.`,
        ),
      );
    } else if (index === 0 && minutes !== 0) {
      issues.push(stopIssue(index, "travelMinutes", "La primera parada debe iniciar en 0 minutos."));
    } else if (index > 0 && minutes <= previousMinutes) {
      issues.push(
        stopIssue(
          index,
          "travelMinutes",
          `Los minutos de la parada ${index + 1} deben ser mayores que los de la parada anterior.`,
        ),
      );
    }
    if (minutes !== undefined) previousMinutes = minutes;
  });

  const candidateStops = buildStopCandidates(builderStops);
  const candidateRoute = buildRouteCandidate(builderRoute, candidateStops, builderStops);
  const stopIds = candidateStops.map((stop) => stop.id);

  if (existingRouteIds.has(candidateRoute.id)) {
    issues.push(routeIssue("route.id", "Ya existe una ruta con ese identificador. Cambia el nombre o el código."));
  }
  if (candidateStops.some((stop) => existingStopIds.has(stop.id))) {
    issues.push(routeIssue("stops", "Una parada generada ya existe en el archivo principal. Cambia su nombre."));
  }
  if (new Set(stopIds).size !== stopIds.length) {
    issues.push(routeIssue("route.stops", "Hay paradas repetidas. Asigna nombres distintos a cada punto."));
  }

  return issues;
}

function spanishZodMessage(issue: ZodIssue): string {
  const path = issue.path.join(".") || "dato";
  if (issue.code === "too_small") {
    return `${path}: el valor debe tener al menos ${String(issue.minimum)} elemento(s) o carácter(es).`;
  }
  if (issue.code === "too_big") {
    return `${path}: el valor supera el máximo permitido (${String(issue.maximum)}).`;
  }
  if (issue.code === "invalid_type") {
    return `${path}: falta un valor obligatorio o el tipo no es válido.`;
  }
  if (issue.code === "invalid_string" || issue.code === "invalid_enum_value") {
    return `${path}: revisa el formato o el valor permitido.`;
  }
  return `${path}: este dato no cumple el esquema. Revísalo antes de exportar.`;
}

export function buildContribution(
  builderRoute: BuilderRoute,
  builderStops: BuilderStop[],
): ContributionBuild {
  const manualIssues = validateDraft(builderRoute, builderStops);
  const candidateStops = buildStopCandidates(builderStops);
  const candidateRoute = buildRouteCandidate(builderRoute, candidateStops, builderStops);
  const stopResult = stopsFileSchema.safeParse(candidateStops);
  const routeResult = routeSchema.safeParse(candidateRoute);
  const schemaIssues: ContributionIssue[] = [];

  if (!stopResult.success) {
    schemaIssues.push(
      ...stopResult.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: spanishZodMessage(issue),
      })),
    );
  }
  if (!routeResult.success) {
    schemaIssues.push(
      ...routeResult.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: spanishZodMessage(issue),
      })),
    );
  }

  const issues = [...manualIssues, ...schemaIssues].filter(
    (issue, index, list) => list.findIndex((item) => item.path === issue.path && item.message === issue.message) === index,
  );
  const parsedStops = stopResult.success ? stopResult.data : candidateStops;
  const parsedRoute = routeResult.success ? routeResult.data : candidateRoute;

  return {
    route: parsedRoute,
    stops: parsedStops,
    stopsJson: JSON.stringify(parsedStops, null, 2),
    routeJson: JSON.stringify(parsedRoute, null, 2),
    issues,
    valid: issues.length === 0 && stopResult.success && routeResult.success,
  };
}

export function previewStop(stop: BuilderStop, index: number): Stop {
  return {
    id: generatedStopId(stop, index),
    name: stop.name.trim() || `Parada ${index + 1}`,
    zoneId: stop.zoneId || zones[0]?.id || "los-jardines",
    coords: stop.coords,
    exactSpotDescription:
      stop.exactSpotDescription.trim() ||
      "Completa aquí la acera, la esquina y el punto exacto donde debe esperar la persona.",
    referenceSign: stop.referenceSign.trim().toLocaleUpperCase("es") || "LETRERO POR CONFIRMAR",
    landmarkImage: {
      source: "community",
      caption:
        stop.landmarkCaption.trim() ||
        "Referencia visual pendiente de aportar por la comunidad.",
    },
    dataQuality: {
      status: "comunitario",
      note: communityNote,
    },
  };
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function copyText(content: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(content);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = content;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}
