import { SOLAR_BODIES } from "./data/planets.js";
import { SUN_DATA } from "./data/sun.js";

export const CX = 50;
export const CY = 50;

export const ALL_BODIES = [SUN_DATA, ...SOLAR_BODIES];
export const BODY_NAMES = ALL_BODIES.map((b) => b.name);

export function getDepthScale(y) {
  const norm = y / 100;
  return 0.55 + norm * 0.9;
}

export function initAngles(planets) {
  return planets.map((planet, index) => {
    const seed = planet.semiMajorAU || index + 1;
    return ((seed * 2.399963229728653) % (Math.PI * 2)) - Math.PI;
  });
}

export function computeOrbitSpeeds(planets) {
  const EARTH_DAYS = 365.25;
  const EXP = 0.35;
  return planets.map((p) => (EARTH_DAYS / p.orbitDays) ** EXP);
}
