// Shared orbital-speed helper used by the 3D scene. The period is real (JPL),
// the exponent compresses the range so inner and outer bodies stay readable.
export function computeOrbitSpeeds(planets) {
  const EARTH_DAYS = 365.25;
  const EXP = 0.35;
  return planets.map((p) => (EARTH_DAYS / p.orbitDays) ** EXP);
}
