import { PLANETS } from "./data/planets.js";
import { SUN_DATA } from "./data/sun.js";

export const CX = 50;
export const CY = 50;

export const ALL_BODIES = [SUN_DATA, ...PLANETS];
export const BODY_NAMES = ALL_BODIES.map((b) => b.name);

export function getDepthScale(y) {
  const norm = y / 100;
  return 0.55 + norm * 0.9;
}

export function initAngles(planets) {
  const initialAngles = [-2.7, -0.75, 2.4, -1.2, 0.65, 2.95, -0.3, 1.9, -0.7];
  return planets.map((_, i) => initialAngles[i] ?? (i * Math.PI) / 4);
}

export function computeOrbitSpeeds(planets) {
  const EARTH_DAYS = 365.25;
  const EXP = 0.35;
  return planets.map((p) => (EARTH_DAYS / p.orbitDays) ** EXP);
}
