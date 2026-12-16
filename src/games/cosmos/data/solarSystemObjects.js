import { SOLAR_BODIES } from "./planets.js";
import { SATELLITES } from "./satellites.js";
import { SUN_DATA } from "./sun.js";
import {
  ASTEROID_BELT,
  HALLEYS_COMET,
  METEOROID_STAGES,
  NEAR_EARTH_ASTEROIDS,
  SOLAR_SYSTEM_REGIONS,
} from "./smallBodies.js";

export const SOLAR_SYSTEM_INFO_OBJECTS = [
  SUN_DATA,
  ...SOLAR_BODIES,
  ...SATELLITES,
  ...SOLAR_SYSTEM_REGIONS.map((region) => ({
    ...region,
    distSol: region.conceptual
      ? "Envoltura esférica lejana · no a escala"
      : `${region.innerAU}–${region.outerAU} AU`,
  })),
  ASTEROID_BELT,
  NEAR_EARTH_ASTEROIDS,
  HALLEYS_COMET,
  ...METEOROID_STAGES,
];

export const SOLAR_SYSTEM_INFO_BY_ID = new Map(
  SOLAR_SYSTEM_INFO_OBJECTS.map((body) => [body.id || body.name, body])
);

const ORDERED_ORBITING_BODIES = [...SOLAR_BODIES, HALLEYS_COMET].sort(
  (first, second) => first.semiMajorAU - second.semiMajorAU
);

export const NAVIGABLE_ASTROS = [
  SUN_DATA,
  ...ORDERED_ORBITING_BODIES.flatMap((body) => [
    body,
    ...SATELLITES.filter((moon) => moon.parentName === body.name),
  ]),
];
