import { z } from "zod";

export const coordinateSchema = z.tuple([
  z.number().min(-90).max(90),
  z.number().min(-180).max(180),
]);

export const dataQualitySchema = z.object({
  status: z.enum(["verificado", "referencial", "comunitario"]),
  sourceUrl: z.string().url().optional(),
  checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().min(12),
});

export const zoneKindSchema = z.enum([
  "barrio",
  "urbanizacion",
  "municipio",
  "estacion_metro",
  "punto_de_interes",
]);

export const zoneSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  kind: zoneKindSchema,
  coords: coordinateSchema,
  aliases: z.array(z.string().min(2)).min(1),
  description: z.string().min(20),
  accessNote: z.string().min(20),
  dataQuality: dataQualitySchema,
});

export const landmarkImageSchema = z.object({
  url: z.string().url().or(z.literal("")).optional(),
  source: z.enum(["mapillary", "wikimedia", "community"]).optional(),
  caption: z.string().min(8),
});

export const stopSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  zoneId: z.string().min(2),
  coords: coordinateSchema,
  exactSpotDescription: z.string().min(30),
  referenceSign: z.string().min(3),
  landmarkImage: landmarkImageSchema,
  dataQuality: dataQualitySchema,
});

export const operatorTypeSchema = z.enum([
  "camioneta",
  "metrobus",
  "metro",
  "suburbana",
]);

export const fareReferenceSchema = z.object({
  bs: z.number().nonnegative().optional(),
  usd: z.number().nonnegative().optional(),
  notes: z.string().min(20),
});

export const scheduleSchema = z.object({
  days: z.string().min(5),
  approximateHours: z.string().min(5),
  frequency: z.string().min(5),
  notes: z.string().min(20),
});

export const routeStopSchema = z.object({
  stopId: z.string().min(2),
  travelMinutes: z.number().int().nonnegative(),
});

export const routeSchema = z.object({
  id: z.string().min(2),
  code: z.string().min(1),
  name: z.string().min(3),
  operatorType: operatorTypeSchema,
  bidirectional: z.boolean(),
  fareReference: fareReferenceSchema,
  schedule: scheduleSchema,
  stops: z.array(routeStopSchema).min(2),
  coordinates: z.array(coordinateSchema).min(2),
  dataQuality: dataQualitySchema,
});

export const zonesFileSchema = z.array(zoneSchema).min(1);
export const stopsFileSchema = z.array(stopSchema).min(1);
export const routesFileSchema = z.array(routeSchema).min(1);

export type Coordinate = z.infer<typeof coordinateSchema>;
export type DataQuality = z.infer<typeof dataQualitySchema>;
export type Zone = z.infer<typeof zoneSchema>;
export type ZoneKind = z.infer<typeof zoneKindSchema>;
export type LandmarkImage = z.infer<typeof landmarkImageSchema>;
export type Stop = z.infer<typeof stopSchema>;
export type OperatorType = z.infer<typeof operatorTypeSchema>;
export type FareReference = z.infer<typeof fareReferenceSchema>;
export type Schedule = z.infer<typeof scheduleSchema>;
export type RouteStop = z.infer<typeof routeStopSchema>;
export type TransitRoute = z.infer<typeof routeSchema>;
