import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
] as const;
const BBOX = "10.38,-67.15,10.62,-66.75";
const OUTPUT_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/data/osm-imported.json",
);

const QUERY = `[out:json][timeout:180];
(
  nwr["highway"="bus_stop"](${BBOX});
  nwr["route"="bus"](${BBOX});
);
out center tags;`;

interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat?: number;
    lon?: number;
  };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: unknown[];
}

interface ImportedElement {
  osmType: "node" | "way" | "relation";
  osmId: number;
  kind: "parada" | "ruta";
  name: string;
  ref: string | null;
  coords: [number, number] | null;
  tags: Record<string, string>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOverpassElement(value: unknown): value is OverpassElement {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.type === "node" || value.type === "way" || value.type === "relation") &&
    typeof value.id === "number"
  );
}

function sortedTags(tags: Record<string, string> | undefined): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tags ?? {})
      .filter(([, value]) => value.trim() !== "")
      .sort(([left], [right]) => left.localeCompare(right, "es")),
  );
}

function normalizeElement(element: OverpassElement): ImportedElement | null {
  const tags = sortedTags(element.tags);
  const kind = tags.highway === "bus_stop" ? "parada" : tags.route === "bus" ? "ruta" : null;
  if (!kind) {
    return null;
  }

  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  const coords: [number, number] | null =
    typeof lat === "number" && typeof lon === "number" ? [lat, lon] : null;
  const fallbackName = `${kind === "parada" ? "Parada" : "Ruta"} OSM ${element.type}/${element.id}`;

  return {
    osmType: element.type,
    osmId: element.id,
    kind,
    name: tags.name?.trim() || tags.official_name?.trim() || fallbackName,
    ref: tags.ref?.trim() || null,
    coords,
    tags,
  };
}

function compareElements(left: ImportedElement, right: ImportedElement): number {
  return (
    left.kind.localeCompare(right.kind, "es") ||
    left.osmType.localeCompare(right.osmType, "es") ||
    left.osmId - right.osmId
  );
}

async function requestOverpass(endpoint: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 190_000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": "RutasCCS/0.1 (importador comunitario de transporte)",
      },
      body: new URLSearchParams({ data: QUERY }).toString(),
      signal: controller.signal,
    });

    const responseBody = await response.text();

    if (!response.ok) {
      throw new Error(
        `Overpass respondió con estado ${response.status}. Intenta de nuevo más tarde o usa otro espejo del servicio.`,
      );
    }

    try {
      return JSON.parse(responseBody) as unknown;
    } catch {
      const detail = responseBody.replace(/\s+/g, " ").trim().slice(0, 240);
      throw new Error(`Overpass devolvió una respuesta que no es JSON: ${detail || "sin detalle"}`);
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("La consulta a Overpass agotó el tiempo de espera. Vuelve a ejecutar npm run sync:osm.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchOverpassData(): Promise<{ payload: unknown; endpoint: string }> {
  const errors: string[] = [];

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const payload = await requestOverpass(endpoint);
      return { payload, endpoint };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error desconocido.";
      errors.push(`${new URL(endpoint).host}: ${message}`);
    }
  }

  throw new Error(`Ningún espejo público de Overpass respondió. ${errors.join(" | ")}`);
}

async function main(): Promise<void> {
  console.log("Consultando paradas y rutas de autobús en Caracas y La Guaira…");
  const { payload, endpoint } = await fetchOverpassData();

  if (!isRecord(payload) || !Array.isArray(payload.elements)) {
    throw new Error("Overpass devolvió una respuesta inesperada sin la lista de elementos.");
  }

  const elements = (payload as OverpassResponse).elements
    ?.filter(isOverpassElement)
    .map(normalizeElement)
    .filter((element): element is ImportedElement => element !== null)
    .sort(compareElements) ?? [];
  const uniqueElements = [...new Map(elements.map((element) => [`${element.osmType}/${element.osmId}`, element])).values()];
  const stops = uniqueElements.filter((element) => element.kind === "parada").length;
  const routes = uniqueElements.filter((element) => element.kind === "ruta").length;

  const output = {
    metadata: {
      generatedAt: new Date().toISOString(),
      source: "OpenStreetMap mediante Overpass API",
      sourceUrl: endpoint,
      license: "Datos de OpenStreetMap, disponibles bajo ODbL",
      bbox: BBOX,
      query: QUERY,
      warning:
        "Archivo de staging sin revisar. Los datos crudos de OpenStreetMap no deben fusionarse con routes.json o stops.json sin verificar la parada, el sentido y la calidad del dato en campo.",
    },
    counts: {
      total: uniqueElements.length,
      paradas: stops,
      rutas: routes,
    },
    elements: uniqueElements,
  };

  await writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Listo: ${stops} paradas y ${routes} rutas guardadas en src/data/osm-imported.json.`);
  console.log("Revisa el archivo antes de proponer cualquier fusión en un Pull Request.");
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Ocurrió un error desconocido.";
  console.error(`No se pudo sincronizar OpenStreetMap: ${message}`);
  process.exitCode = 1;
});
