import { describe, expect, it } from "vitest";
import {
  buildContribution,
  initialBuilderRoute,
  type BuilderRoute,
  type BuilderStop,
} from "@/lib/contributor";

const routeDraft: BuilderRoute = {
  ...initialBuilderRoute,
  code: "PRUEBA 01",
  name: "Ruta comunitaria de prueba",
  operatorType: "camioneta",
  fareBs: "12",
  fareUsd: "0,25",
  fareNotes: "Tarifa referencial observada en calle; puede cambiar según la unidad y la hora.",
  scheduleDays: "Lunes a sábado",
  scheduleHours: "5:30 a. m. a 8:00 p. m.",
  scheduleFrequency: "Cada 10 a 20 minutos",
  scheduleNotes: "Horario aproximado aportado por la comunidad; la última unidad puede salir antes.",
  sourceUrl: "https://example.com/fuente-ruta",
};

function stopDraft(
  name: string,
  coords: [number, number],
  travelMinutes: string,
  zoneId = "gato-negro",
): BuilderStop {
  return {
    name,
    zoneId,
    coords,
    exactSpotDescription:
      "Salida oeste del Metro, acera frente a la autopista, antes del puente peatonal y de la reja verde.",
    referenceSign: "CATIA LA MAR / LA GUAIRA",
    landmarkCaption: "Reja verde y puente peatonal frente a la salida oeste del Metro.",
    travelMinutes,
  };
}

describe("constructor de aportes", () => {
  it("genera paradas y ruta válidas con IDs referenciados correctamente", () => {
    const stopsDraft = [
      stopDraft("Salida oeste de Gato Negro", [10.5156721, -66.9393814], "0"),
      stopDraft("Bajada de Catia La Mar", [10.6005, -67.015], "18", "catia-la-mar"),
    ];
    const contribution = buildContribution(routeDraft, stopsDraft);

    expect(contribution.valid).toBe(true);
    expect(contribution.issues).toEqual([]);
    expect(contribution.stops).toHaveLength(2);
    expect(contribution.route.stops.map((stop) => stop.stopId)).toEqual(
      contribution.stops.map((stop) => stop.id),
    );
    expect(contribution.route.dataQuality.status).toBe("comunitario");
    expect(JSON.parse(contribution.stopsJson)).toHaveLength(2);
    expect(JSON.parse(contribution.routeJson).id).toBe(contribution.route.id);
  });

  it("rechaza una primera parada que no inicia en cero minutos", () => {
    const contribution = buildContribution(routeDraft, [
      stopDraft("Salida oeste de Gato Negro", [10.5156721, -66.9393814], "5"),
      stopDraft("Bajada de Catia La Mar", [10.6005, -67.015], "18", "catia-la-mar"),
    ]);

    expect(contribution.valid).toBe(false);
    expect(
      contribution.issues.some(
        (issue) => issue.path === "stops.0.travelMinutes" && issue.message.includes("0 minutos"),
      ),
    ).toBe(true);
  });

  it("acumula errores en español cuando faltan datos de la ruta y de la parada", () => {
    const incompleteRoute: BuilderRoute = {
      ...initialBuilderRoute,
      code: "",
      name: "Ruta",
      fareNotes: "Muy corta",
      scheduleDays: "",
      scheduleHours: "",
      scheduleFrequency: "",
      scheduleNotes: "Muy corta",
    };
    const incompleteStop: BuilderStop = {
      ...stopDraft("", [10.5156721, -66.9393814], "1", ""),
      exactSpotDescription: "Cerca del Metro",
      referenceSign: "",
      landmarkCaption: "",
    };
    const contribution = buildContribution(incompleteRoute, [incompleteStop]);

    expect(contribution.valid).toBe(false);
    expect(contribution.issues.length).toBeGreaterThan(5);
    expect(contribution.issues.some((issue) => issue.path === "route.code")).toBe(true);
    expect(contribution.issues.some((issue) => issue.path === "stops.0.name")).toBe(true);
    expect(contribution.issues.some((issue) => issue.path === "stops.0.zoneId")).toBe(true);
    expect(contribution.issues.every((issue) => issue.message.length > 10)).toBe(true);
  });
});
