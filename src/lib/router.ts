import {
  getRoute,
  getRoutesForStop,
  getStop,
  getStopsNearZone,
  routes,
  zones,
} from "./data";
import { distanceMeters, walkingMinutes } from "./geo";
import type { Coordinate, OperatorType, Stop, TransitRoute } from "./schemas";

export const TRANSFER_WALK_METERS = 400;
export const ORIGIN_ACCESS_METERS = 1_200;
export const DESTINATION_ACCESS_METERS = 1_200;

const FIRST_WAIT_MINUTES = 4;
const TRANSFER_WAIT_MINUTES = 6;
const MAX_TRANSIT_LEGS = 3;
const MAX_TOTAL_LEGS = 8;
const MAX_WALK_LEGS = 4;
const MAX_TOTAL_MINUTES = 300;
const MAX_RESULTS = 180;

export type JourneyMode = OperatorType | "walk";
export type JourneySort = "directa" | "economica" | "solo-camioneta";
export type RouteDirectionLabel = "ida" | "vuelta";

export interface JourneyLeg {
  id: string;
  mode: JourneyMode;
  fromName: string;
  toName: string;
  fromCoords: Coordinate;
  toCoords: Coordinate;
  coordinates: Coordinate[];
  minutes: number;
  rideMinutes?: number;
  waitMinutes?: number;
  walkMeters?: number;
  routeId?: string;
  routeCode?: string;
  routeName?: string;
  direction?: RouteDirectionLabel;
  stopIds?: string[];
  fareUsd?: number;
}

export interface Journey {
  id: string;
  signature: string;
  legs: JourneyLeg[];
  transitLegs: number;
  totalMinutes: number;
  walkMinutes: number;
  waitMinutes: number;
  walkMeters: number;
  estimatedUsd?: number;
  operators: OperatorType[];
  isCamionetaOnly: boolean;
}

export interface JourneyOptions {
  maxTransitLegs?: number;
  originAccessMeters?: number;
  destinationAccessMeters?: number;
}

interface DirectionStop {
  stopId: string;
  elapsedMinutes: number;
  stop: Stop;
}

interface RouteDirection {
  key: string;
  label: RouteDirectionLabel;
  route: TransitRoute;
  stops: DirectionStop[];
}

interface RideOption {
  direction: RouteDirection;
  boardIndex: number;
  alightIndex: number;
  boardStop: Stop;
  alightStop: Stop;
  rideMinutes: number;
  stopIds: string[];
}

interface WalkOption {
  toStop: Stop;
  meters: number;
  minutes: number;
}

function requireStop(stopId: string): Stop {
  const stop = getStop(stopId);
  if (!stop) {
    throw new Error(`La ruta hace referencia a una parada inexistente: ${stopId}`);
  }
  return stop;
}

function buildDirections(): RouteDirection[] {
  return routes.flatMap((route) => {
    const forwardStops: DirectionStop[] = route.stops.map((routeStop) => ({
      stopId: routeStop.stopId,
      elapsedMinutes: routeStop.travelMinutes,
      stop: requireStop(routeStop.stopId),
    }));
    const totalMinutes = forwardStops.at(-1)?.elapsedMinutes ?? 0;
    const result: RouteDirection[] = [
      {
        key: `${route.id}:ida`,
        label: "ida",
        route,
        stops: forwardStops,
      },
    ];

    if (route.bidirectional) {
      result.push({
        key: `${route.id}:vuelta`,
        label: "vuelta",
        route,
        stops: [...forwardStops]
          .reverse()
          .map((item) => ({
            ...item,
            elapsedMinutes: totalMinutes - item.elapsedMinutes,
          })),
      });
    }

    return result;
  });
}

const directions = buildDirections();
const rideOptionsByStop = new Map<string, RideOption[]>();

for (const direction of directions) {
  for (let boardIndex = 0; boardIndex < direction.stops.length; boardIndex += 1) {
    const board = direction.stops[boardIndex];
    for (let alightIndex = boardIndex + 1; alightIndex < direction.stops.length; alightIndex += 1) {
      const alight = direction.stops[alightIndex];
      const option: RideOption = {
        direction,
        boardIndex,
        alightIndex,
        boardStop: board.stop,
        alightStop: alight.stop,
        rideMinutes: Math.max(1, alight.elapsedMinutes - board.elapsedMinutes),
        stopIds: direction.stops
          .slice(boardIndex, alightIndex + 1)
          .map((item) => item.stopId),
      };
      const list = rideOptionsByStop.get(board.stopId) ?? [];
      list.push(option);
      rideOptionsByStop.set(board.stopId, list);
    }
  }
}

const walkingOptionsByStop = new Map<string, WalkOption[]>();

for (const fromStop of directions.flatMap((direction) => direction.stops.map((item) => item.stop))) {
  if (walkingOptionsByStop.has(fromStop.id)) {
    continue;
  }

  const options: WalkOption[] = [];
  for (const route of routes) {
    for (const routeStop of route.stops) {
      const toStop = requireStop(routeStop.stopId);
      if (toStop.id === fromStop.id) {
        continue;
      }
      const meters = distanceMeters(fromStop.coords, toStop.coords);
      if (meters <= TRANSFER_WALK_METERS) {
        if (!options.some((option) => option.toStop.id === toStop.id)) {
          options.push({
            toStop,
            meters,
            minutes: walkingMinutes(meters),
          });
        }
      }
    }
  }

  options.sort((a, b) => a.meters - b.meters);
  walkingOptionsByStop.set(fromStop.id, options);
}

function hasUnusedRouteNear(stopId: string, usedRoutes: Set<string>): boolean {
  const directRoutes = getRoutesForStop(stopId);
  if (directRoutes.some((route) => !usedRoutes.has(route.id))) {
    return true;
  }

  const walkingOptions = walkingOptionsByStop.get(stopId) ?? [];
  return walkingOptions.some((option) =>
    getRoutesForStop(option.toStop.id).some((route) => !usedRoutes.has(route.id)),
  );
}

function makeWalkLeg(
  fromName: string,
  toName: string,
  fromCoords: Coordinate,
  toCoords: Coordinate,
  meters: number,
  suffix: string,
): JourneyLeg {
  return {
    id: `walk:${suffix}`,
    mode: "walk",
    fromName,
    toName,
    fromCoords,
    toCoords,
    coordinates: [fromCoords, toCoords],
    minutes: walkingMinutes(meters),
    walkMeters: meters,
  };
}

function nearestCoordinateIndex(coordinates: Coordinate[], target: Coordinate): number {
  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  coordinates.forEach((coordinate, index) => {
    const currentDistance = distanceMeters(coordinate, target);
    if (currentDistance < nearestDistance) {
      nearestDistance = currentDistance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

function rideCoordinates(option: RideOption): Coordinate[] {
  const { route, label, stops } = option.direction;
  const rawCoordinates = route.coordinates;
  const boardCoordinate = stops[option.boardIndex]?.stop.coords ?? option.boardStop.coords;
  const alightCoordinate = stops[option.alightIndex]?.stop.coords ?? option.alightStop.coords;
  const boardIndex = nearestCoordinateIndex(rawCoordinates, boardCoordinate);
  const alightIndex = nearestCoordinateIndex(rawCoordinates, alightCoordinate);
  const startIndex = Math.min(boardIndex, alightIndex);
  const endIndex = Math.max(boardIndex, alightIndex);
  const segment = rawCoordinates.slice(startIndex, endIndex + 1);

  if (label === "vuelta") {
    segment.reverse();
  }

  const middle = segment.length > 2 ? segment.slice(1, -1) : [];
  return [option.boardStop.coords, ...middle, option.alightStop.coords];
}

function makeRideLeg(option: RideOption, isFirstTransit: boolean): JourneyLeg {
  const waitMinutes = isFirstTransit ? FIRST_WAIT_MINUTES : TRANSFER_WAIT_MINUTES;
  return {
    id: `ride:${option.direction.key}:${option.boardStop.id}:${option.alightStop.id}`,
    mode: option.direction.route.operatorType,
    fromName: option.boardStop.name,
    toName: option.alightStop.name,
    fromCoords: option.boardStop.coords,
    toCoords: option.alightStop.coords,
    coordinates: rideCoordinates(option),
    minutes: option.rideMinutes + waitMinutes,
    rideMinutes: option.rideMinutes,
    waitMinutes,
    routeId: option.direction.route.id,
    routeCode: option.direction.route.code,
    routeName: option.direction.route.name,
    direction: option.direction.label,
    stopIds: option.stopIds,
    fareUsd: option.direction.route.fareReference.usd,
  };
}

function journeySignature(legs: JourneyLeg[]): string {
  return legs
    .map((leg) =>
      leg.mode === "walk"
        ? `walk:${leg.fromCoords.join(",")}:${leg.toCoords.join(",")}`
        : `ride:${leg.routeId}:${leg.direction}:${leg.stopIds?.[0]}:${leg.stopIds?.at(-1)}`,
    )
    .join("|");
}

function summarizeJourney(legs: JourneyLeg[], signature: string): Journey {
  const transitLegs = legs.filter((leg) => leg.mode !== "walk");
  const operators = transitLegs
    .map((leg) => leg.mode as OperatorType)
    .filter((mode, index, values) => values.indexOf(mode) === index);
  const fareValues = transitLegs.map((leg) => leg.fareUsd);
  const hasFullFare = fareValues.length > 0 && fareValues.every((value) => value !== undefined);

  return {
    id: signature,
    signature,
    legs,
    transitLegs: transitLegs.length,
    totalMinutes: legs.reduce((total, leg) => total + leg.minutes, 0),
    walkMinutes: legs
      .filter((leg) => leg.mode === "walk")
      .reduce((total, leg) => total + leg.minutes, 0),
    waitMinutes: legs.reduce((total, leg) => total + (leg.waitMinutes ?? 0), 0),
    walkMeters: legs.reduce((total, leg) => total + (leg.walkMeters ?? 0), 0),
    estimatedUsd: hasFullFare
      ? fareValues.reduce<number>((total, value) => total + (value ?? 0), 0)
      : undefined,
    operators,
    isCamionetaOnly:
      transitLegs.length > 0 &&
      transitLegs.every((leg) => leg.mode === "camioneta" || leg.mode === "suburbana"),
  };
}

export function findJourneys(
  originZoneId: string,
  destinationZoneId: string,
  options: JourneyOptions = {},
): Journey[] {
  const origin = zones.find((zone) => zone.id === originZoneId);
  const destination = zones.find((zone) => zone.id === destinationZoneId);
  if (!origin || !destination) {
    return [];
  }

  if (origin.id === destination.id) {
    return [];
  }

  const destinationZone = destination;
  const originAccess = options.originAccessMeters ?? ORIGIN_ACCESS_METERS;
  const destinationAccess = options.destinationAccessMeters ?? DESTINATION_ACCESS_METERS;
  const maxTransitLegs = options.maxTransitLegs ?? MAX_TRANSIT_LEGS;
  const results = new Map<string, Journey>();
  const startCandidates = getStopsNearZone(origin, originAccess);

  function addDestinationWalk(
    currentStop: Stop,
    legs: JourneyLeg[],
    totalMinutes: number,
  ): void {
    const remainingMeters = distanceMeters(currentStop.coords, destinationZone.coords);
    if (remainingMeters > destinationAccess) {
      return;
    }

    const finalLeg =
      remainingMeters >= 10
        ? makeWalkLeg(
            currentStop.name,
            destinationZone.name,
            currentStop.coords,
            destinationZone.coords,
            remainingMeters,
            `destino:${currentStop.id}`,
          )
        : undefined;
    const finalLegs = finalLeg ? [...legs, finalLeg] : legs;
    const finalMinutes = totalMinutes + (finalLeg?.minutes ?? 0);
    if (finalLegs.length === 0 || finalMinutes > MAX_TOTAL_MINUTES) {
      return;
    }

    const transitSequence =
      finalLegs
        .filter((leg) => leg.mode !== "walk")
        .map((leg) => leg.routeId)
        .filter((routeId): routeId is string => Boolean(routeId))
        .join(">") || "caminata";
    const signature = journeySignature(finalLegs);
    const summary = summarizeJourney(finalLegs, signature);
    const current = results.get(transitSequence);
    const isBetter =
      !current ||
      summary.totalMinutes < current.totalMinutes ||
      (summary.totalMinutes === current.totalMinutes &&
        summary.walkMinutes < current.walkMinutes) ||
      (summary.totalMinutes === current.totalMinutes &&
        summary.walkMinutes === current.walkMinutes &&
        summary.walkMeters < current.walkMeters) ||
      (summary.totalMinutes === current.totalMinutes &&
        summary.walkMinutes === current.walkMinutes &&
        summary.walkMeters === current.walkMeters &&
        summary.legs.length < current.legs.length);

    if (isBetter) {
      results.set(transitSequence, summary);
    }
  }

  function visit(
    currentStop: Stop,
    legs: JourneyLeg[],
    visitedStops: Set<string>,
    usedRoutes: Set<string>,
    transitLegs: number,
    totalMinutes: number,
    walkLegs: number,
  ): void {
    if (totalMinutes > MAX_TOTAL_MINUTES || legs.length >= MAX_TOTAL_LEGS) {
      return;
    }

    const remainingMeters = distanceMeters(currentStop.coords, destinationZone.coords);
    if (remainingMeters <= destinationAccess) {
      addDestinationWalk(currentStop, legs, totalMinutes);
      return;
    }

    if (transitLegs >= maxTransitLegs) {
      return;
    }

    const rideOptions = rideOptionsByStop.get(currentStop.id) ?? [];
    for (const option of rideOptions) {
      if (usedRoutes.has(option.direction.route.id)) {
        continue;
      }
      if (visitedStops.has(option.alightStop.id)) {
        continue;
      }

      const destinationDistance = distanceMeters(option.alightStop.coords, destinationZone.coords);
      if (
        destinationDistance > destinationAccess &&
        !hasUnusedRouteNear(option.alightStop.id, usedRoutes)
      ) {
        continue;
      }

      const nextUsedRoutes = new Set(usedRoutes);
      nextUsedRoutes.add(option.direction.route.id);
      const nextVisited = new Set(visitedStops);
      for (const stopId of option.stopIds) {
        nextVisited.add(stopId);
      }
      const leg = makeRideLeg(option, transitLegs === 0);
      if (totalMinutes + leg.minutes > MAX_TOTAL_MINUTES) {
        continue;
      }
      visit(
        option.alightStop,
        [...legs, leg],
        nextVisited,
        nextUsedRoutes,
        transitLegs + 1,
        totalMinutes + leg.minutes,
        walkLegs,
      );
    }

    if (walkLegs >= MAX_WALK_LEGS) {
      return;
    }

    const walkOptions = walkingOptionsByStop.get(currentStop.id) ?? [];
    for (const option of walkOptions) {
      if (visitedStops.has(option.toStop.id)) {
        continue;
      }

      const nextVisited = new Set(visitedStops);
      nextVisited.add(option.toStop.id);
      const leg = makeWalkLeg(
        currentStop.name,
        option.toStop.name,
        currentStop.coords,
        option.toStop.coords,
        option.meters,
        `transbordo:${currentStop.id}:${option.toStop.id}`,
      );
      visit(
        option.toStop,
        [...legs, leg],
        nextVisited,
        usedRoutes,
        transitLegs,
        totalMinutes + leg.minutes,
        walkLegs + 1,
      );
    }
  }

  for (const candidate of startCandidates) {
    if (results.size >= MAX_RESULTS) {
      break;
    }

    const accessLeg =
      candidate.distanceMeters >= 10
        ? makeWalkLeg(
            origin.name,
            candidate.stop.name,
            origin.coords,
            candidate.stop.coords,
            candidate.distanceMeters,
            `origen:${candidate.stop.id}`,
          )
        : undefined;
    visit(
      candidate.stop,
      accessLeg ? [accessLeg] : [],
      new Set([candidate.stop.id]),
      new Set(),
      0,
      accessLeg?.minutes ?? 0,
      0,
    );
  }

  return sortJourneys([...results.values()], "directa").slice(0, 30);
}

export function sortJourneys(journeys: Journey[], sort: JourneySort): Journey[] {
  const byDirectness = (a: Journey, b: Journey): number =>
    a.transitLegs - b.transitLegs ||
    a.totalMinutes - b.totalMinutes ||
    a.walkMinutes - b.walkMinutes ||
    a.walkMeters - b.walkMeters;

  if (sort === "solo-camioneta") {
    return journeys.filter((journey) => journey.isCamionetaOnly).sort(byDirectness);
  }

  if (sort === "economica") {
    return [...journeys].sort(
      (a, b) =>
        (a.estimatedUsd ?? Number.POSITIVE_INFINITY) -
          (b.estimatedUsd ?? Number.POSITIVE_INFINITY) ||
        byDirectness(a, b),
    );
  }

  return [...journeys].sort(byDirectness);
}

export interface HubDestination {
  zoneId: string;
  zoneName: string;
  direct: Journey | null;
  oneTransfer: Journey | null;
}

export function findHubDestinations(originZoneId: string): HubDestination[] {
  return zones
    .filter((zone) => zone.id !== originZoneId)
    .map((zone) => {
      const journeys = findJourneys(originZoneId, zone.id, { maxTransitLegs: 2 });
      return {
        zoneId: zone.id,
        zoneName: zone.name,
        direct: journeys.find((journey) => journey.transitLegs === 1) ?? null,
        oneTransfer: journeys.find((journey) => journey.transitLegs === 2) ?? null,
      };
    })
    .filter((entry) => entry.direct || entry.oneTransfer);
}

export function describeJourneyModes(journey: Journey): string[] {
  return journey.legs
    .filter((leg) => leg.mode !== "walk")
    .map((leg) => {
      if (leg.mode === "metro") return `Metro ${leg.routeCode ?? ""}`.trim();
      if (leg.mode === "metrobus") return `Metrobús ${leg.routeCode ?? ""}`.trim();
      if (leg.mode === "suburbana") return `Suburbana ${leg.routeCode ?? ""}`.trim();
      return `Camioneta ${leg.routeCode ?? ""}`.trim();
    });
}

export function getRouteById(routeId: string): TransitRoute | undefined {
  return getRoute(routeId);
}
