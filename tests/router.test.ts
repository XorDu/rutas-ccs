import { describe, expect, it } from "vitest";
import { zones } from "@/lib/data";
import { describeJourneyModes, findHubDestinations, findJourneys, sortJourneys } from "@/lib/router";

function routeIds(journey: (typeof findJourneys extends (...args: never[]) => infer R ? R : never)[number]): string[] {
  return journey.legs.flatMap((leg) => (leg.routeId ? [leg.routeId] : []));
}

describe("motor de rutas", () => {
  it("encuentra la camioneta directa y la combinación de Metro para Los Jardines → CC La Candelaria", () => {
    const journeys = findJourneys("los-jardines", "la-candelaria");
    expect(journeys.length).toBeGreaterThan(0);

    const directCamioneta = journeys.find(
      (journey) =>
        journey.transitLegs === 1 && routeIds(journey).includes("camioneta-los-jardines-centro"),
    );
    expect(directCamioneta).toBeDefined();
    expect(directCamioneta?.isCamionetaOnly).toBe(true);
    expect(directCamioneta?.walkMeters).toBeGreaterThan(0);

    const metroOption = journeys.find(
      (journey) =>
        journey.transitLegs === 2 &&
        routeIds(journey).includes("metro-l3") &&
        routeIds(journey).includes("metro-l1"),
    );
    expect(metroOption).toBeDefined();
    expect(metroOption?.operators).toContain("metro");
  });

  it("encuentra las tres alternativas reales de Gato Negro o Capitolio hacia Catia La Mar", () => {
    const fromGatoNegro = findJourneys("gato-negro", "catia-la-mar");
    expect(fromGatoNegro.some((journey) => routeIds(journey).includes("metrobus-531"))).toBe(true);
    expect(
      fromGatoNegro.some((journey) => routeIds(journey).includes("suburbana-gato-negro-catia")),
    ).toBe(true);
    expect(
      fromGatoNegro.some(
        (journey) =>
          routeIds(journey).includes("metro-l1") &&
          routeIds(journey).includes("suburbana-capitolio-catia"),
      ),
    ).toBe(true);

    const fromCapitolio = findJourneys("capitolio", "catia-la-mar");
    expect(
      fromCapitolio.some((journey) => routeIds(journey).includes("suburbana-capitolio-catia")),
    ).toBe(true);
  });

  it("conecta los corredores de Las Mayas y Los Jardines con el centro y el litoral", () => {
    const lasMayasAlCentro = findJourneys("las-mayas", "la-candelaria");
    expect(
      lasMayasAlCentro.some((journey) =>
        routeIds(journey).includes("camioneta-las-mayas-candelaria"),
      ),
    ).toBe(true);

    const losJardinesACatia = findJourneys("los-jardines", "catia-la-mar");
    expect(
      losJardinesACatia.some((journey) => {
        const ids = routeIds(journey);
        return (
          ids.includes("camioneta-los-jardines-capitolio") &&
          ids.includes("suburbana-capitolio-catia")
        );
      }),
    ).toBe(true);
  });

  it("ordena y filtra alternativas en español", () => {
    const journeys = findJourneys("los-jardines", "la-candelaria");
    const direct = sortJourneys(journeys, "directa")[0];
    expect(direct?.transitLegs).toBe(1);

    const economical = sortJourneys(journeys, "economica");
    expect(economical.length).toBeGreaterThan(0);
    expect((economical[0]?.estimatedUsd ?? Infinity) <= (economical[1]?.estimatedUsd ?? Infinity)).toBe(
      true,
    );

    const onlyCamioneta = sortJourneys(journeys, "solo-camioneta");
    expect(onlyCamioneta.length).toBeGreaterThan(0);
    expect(onlyCamioneta.every((journey) => journey.isCamionetaOnly)).toBe(true);
  });

  it("explora salidas desde Las Mayas y Los Jardines", () => {
    const fromLasMayas = findHubDestinations("las-mayas");
    expect(fromLasMayas.some((entry) => entry.direct?.isCamionetaOnly)).toBe(true);
    expect(fromLasMayas.some((entry) => entry.oneTransfer)).toBe(true);

    const fromLosJardines = findHubDestinations("los-jardines");
    expect(fromLosJardines.length).toBeGreaterThan(0);
  });

  it("conecta todas las zonas actuales desde Las Mayas y Los Jardines con máximo un transbordo", () => {
    for (const hubId of ["las-mayas", "los-jardines"]) {
      const destinations = findHubDestinations(hubId);
      const byZoneId = new Map(destinations.map((entry) => [entry.zoneId, entry]));
      const missingZones = zones
        .filter((zone) => zone.id !== hubId && !byZoneId.has(zone.id))
        .map((zone) => `${zone.name} (${zone.id})`);

      expect(
        missingZones,
        `Zonas sin conexión directa o con un transbordo desde ${hubId}: ${missingZones.join(", ")}`,
      ).toEqual([]);

      for (const zone of zones) {
        if (zone.id === hubId) {
          continue;
        }

        const destination = byZoneId.get(zone.id);
        expect(destination, `Falta ${zone.name} desde ${hubId}`).toBeDefined();
        expect(
          Boolean(destination?.direct || destination?.oneTransfer),
          `${zone.name} debe alcanzarse con una o dos unidades desde ${hubId}`,
        ).toBe(true);
      }
    }
  });

  it("describe los modos con textos en español", () => {
    const journeys = findJourneys("gato-negro", "catia-la-mar");
    const modes = journeys.flatMap(describeJourneyModes);
    expect(modes.some((mode) => mode.startsWith("Metrobús"))).toBe(true);
    expect(modes.some((mode) => mode.startsWith("Metro"))).toBe(true);
  });
});
