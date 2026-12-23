import { describe, expect, it } from "vitest";
import { routes, stops, zones } from "@/lib/data";

describe("datos de RutasCCS", () => {
  it("carga zonas, paradas y rutas con referencias válidas", () => {
    expect(zones.length).toBeGreaterThanOrEqual(20);
    expect(stops.length).toBeGreaterThanOrEqual(30);
    expect(routes.length).toBeGreaterThanOrEqual(10);

    const zoneIds = new Set(zones.map((zone) => zone.id));
    const stopIds = new Set(stops.map((stop) => stop.id));

    for (const stop of stops) {
      expect(zoneIds.has(stop.zoneId)).toBe(true);
    }

    for (const route of routes) {
      expect(route.stops[0]?.travelMinutes).toBe(0);
      const seen = new Set<string>();
      for (const routeStop of route.stops) {
        expect(stopIds.has(routeStop.stopId)).toBe(true);
        expect(seen.has(routeStop.stopId)).toBe(false);
        seen.add(routeStop.stopId);
      }
    }
  });

  it("cubre las zonas clave de los escenarios obligatorios", () => {
    const names = new Set(zones.map((zone) => zone.name));
    for (const name of [
      "Los Jardines",
      "Las Mayas",
      "El Valle",
      "Coche",
      "Plaza Venezuela",
      "Chacaíto",
      "CC La Candelaria",
      "Capitolio",
      "El Silencio",
      "Gato Negro",
      "Catia La Mar",
      "Catia La Mar - Playa Verde",
      "Catia La Mar - Av. Atlántida",
      "Catia La Mar - La Soublette",
      "La Guaira",
    ]) {
      expect(names.has(name)).toBe(true);
    }

    const gatoNegro = zones.find((zone) => zone.id === "gato-negro");
    expect(gatoNegro?.coords).toEqual([10.5156721, -66.9393814]);
  });

  it("incluye las tres salidas obligatorias de Gato Negro y el centro hacia Catia La Mar", () => {
    const routeIds = new Set(routes.map((route) => route.id));
    expect(routeIds.has("metrobus-531")).toBe(true);
    expect(routeIds.has("suburbana-gato-negro-catia")).toBe(true);
    expect(routeIds.has("suburbana-capitolio-catia")).toBe(true);
    expect(routeIds.has("camioneta-las-mayas-candelaria")).toBe(true);
    expect(routeIds.has("camioneta-los-jardines-capitolio")).toBe(true);
  });

  it("conserva el orden del corredor costero y las referencias de Catia La Mar", () => {
    const expectedOrder = [
      "catia-la-mar-playa-verde-parada",
      "catia-la-mar-plaza-mayor",
      "catia-la-mar-av-atlantida-parada",
      "catia-la-mar-la-soublette-parada",
      "catia-la-mar-terminal-zorra",
    ];

    for (const routeId of ["metrobus-531", "suburbana-gato-negro-catia"]) {
      const route = routes.find((candidate) => candidate.id === routeId);
      expect(route?.stops.map((stop) => stop.stopId)).toEqual([
        routeId === "metrobus-531"
          ? "gato-negro-metrobus-531"
          : "gato-negro-parada-suburbana",
        ...expectedOrder,
      ]);
    }
  });
});
