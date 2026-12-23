import rawRoutes from "@/data/routes.json";
import rawStops from "@/data/stops.json";
import rawZones from "@/data/zones.json";
import { distanceMeters } from "./geo";
import {
  routesFileSchema,
  stopsFileSchema,
  zonesFileSchema,
  type Stop,
  type TransitRoute,
  type Zone,
} from "./schemas";

function formatIssues(label: string, error: { issues: Array<{ path: Array<string | number>; message: string }> }) {
  const details = error.issues
    .map((issue) => `${issue.path.join(".") || "(raíz)"}: ${issue.message}`)
    .join("; ");
  return `${label}: ${details}`;
}

function parseData() {
  const zonesResult = zonesFileSchema.safeParse(rawZones);
  if (!zonesResult.success) {
    throw new Error(formatIssues("Las zonas no cumplen el esquema", zonesResult.error));
  }

  const stopsResult = stopsFileSchema.safeParse(rawStops);
  if (!stopsResult.success) {
    throw new Error(formatIssues("Las paradas no cumplen el esquema", stopsResult.error));
  }

  const routesResult = routesFileSchema.safeParse(rawRoutes);
  if (!routesResult.success) {
    throw new Error(formatIssues("Las rutas no cumplen el esquema", routesResult.error));
  }

  const zones = zonesResult.data;
  const stops = stopsResult.data;
  const routes = routesResult.data;
  const zoneIds = new Set(zones.map((zone) => zone.id));
  const stopIds = new Set(stops.map((stop) => stop.id));
  const routeIds = new Set<string>();

  for (const stop of stops) {
    if (!zoneIds.has(stop.zoneId)) {
      throw new Error(`La parada "${stop.id}" apunta a la zona inexistente "${stop.zoneId}".`);
    }
  }

  for (const route of routes) {
    if (routeIds.has(route.id)) {
      throw new Error(`La ruta "${route.id}" está duplicada.`);
    }
    routeIds.add(route.id);

    const seenStops = new Set<string>();
    for (const [index, routeStop] of route.stops.entries()) {
      if (!stopIds.has(routeStop.stopId)) {
        throw new Error(`La ruta "${route.id}" apunta a la parada inexistente "${routeStop.stopId}".`);
      }
      if (seenStops.has(routeStop.stopId)) {
        throw new Error(`La ruta "${route.id}" repite la parada "${routeStop.stopId}".`);
      }
      if (index === 0 && routeStop.travelMinutes !== 0) {
        throw new Error(`La ruta "${route.id}" debe iniciar con 0 minutos de recorrido.`);
      }
      seenStops.add(routeStop.stopId);
    }
  }

  return { zones, stops, routes };
}

const parsed = parseData();

export const zones: Zone[] = parsed.zones;
export const stops: Stop[] = parsed.stops;
export const routes: TransitRoute[] = parsed.routes;

const zonesById = new Map(zones.map((zone) => [zone.id, zone]));
const stopsById = new Map(stops.map((stop) => [stop.id, stop]));
const routesById = new Map(routes.map((route) => [route.id, route]));
const stopsByZone = new Map<string, Stop[]>();
const routesByStop = new Map<string, TransitRoute[]>();

for (const stop of stops) {
  const list = stopsByZone.get(stop.zoneId) ?? [];
  list.push(stop);
  stopsByZone.set(stop.zoneId, list);
}

for (const route of routes) {
  for (const routeStop of route.stops) {
    const list = routesByStop.get(routeStop.stopId) ?? [];
    if (!list.some((candidate) => candidate.id === route.id)) {
      list.push(route);
    }
    routesByStop.set(routeStop.stopId, list);
  }
}

export function getZone(zoneId: string): Zone | undefined {
  return zonesById.get(zoneId);
}

export function requireZone(zoneId: string): Zone {
  const zone = getZone(zoneId);
  if (!zone) {
    throw new Error(`No existe la zona "${zoneId}".`);
  }
  return zone;
}

export function getStop(stopId: string): Stop | undefined {
  return stopsById.get(stopId);
}

export function requireStop(stopId: string): Stop {
  const stop = getStop(stopId);
  if (!stop) {
    throw new Error(`No existe la parada "${stopId}".`);
  }
  return stop;
}

export function getRoute(routeId: string): TransitRoute | undefined {
  return routesById.get(routeId);
}

export function getStopsForZone(zoneId: string): Stop[] {
  return stopsByZone.get(zoneId) ?? [];
}

export function getRoutesForStop(stopId: string): TransitRoute[] {
  return routesByStop.get(stopId) ?? [];
}

export function getStopsNearZone(zone: Zone, radiusMeters: number): Array<{ stop: Stop; distanceMeters: number }> {
  return stops
    .map((stop) => ({ stop, distanceMeters: distanceMeters(zone.coords, stop.coords) }))
    .filter((candidate) => candidate.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

export function findZonesByText(query: string): Zone[] {
  const needle = query.trim().toLocaleLowerCase("es");
  if (!needle) {
    return zones;
  }

  return zones
    .map((zone) => {
      const haystack = [zone.name, ...zone.aliases, zone.description]
        .join(" ")
        .toLocaleLowerCase("es");
      const direct = zone.name.toLocaleLowerCase("es") === needle ? 3 : 0;
      const alias = zone.aliases.some((value) => value.toLocaleLowerCase("es") === needle) ? 2 : 0;
      const partial = haystack.includes(needle) ? 1 : 0;
      return { zone, score: direct + alias + partial };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.zone.name.localeCompare(b.zone.name, "es"))
    .map((entry) => entry.zone);
}
