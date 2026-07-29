import { PLANETS } from "./data/planets.js";
import { SUN_DATA } from "./data/sun.js";

export const CX = 14;
export const CY = 48;

export const ALL_BODIES = [SUN_DATA, ...PLANETS];
export const BODY_NAMES = ALL_BODIES.map((b) => b.name);

export function getDepthScale(y) {
  const norm = y / 100;
  return 0.55 + norm * 0.9;
}

export function initAngles(planets, orbits) {
  return planets.map((p, i) => {
    const dx = (p.pos.left - CX) / (orbits[i].width / 2);
    const dy = (p.pos.top - CY) / (orbits[i].height / 2);
    return Math.atan2(dy, dx);
  });
}

export function computeOrbitSpeeds(planets) {
  const EARTH_DAYS = 365.25;
  const EXP = 0.35;
  return planets.map((p) => (EARTH_DAYS / p.orbitDays) ** EXP);
}
