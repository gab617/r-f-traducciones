import { SOLAR_BODIES } from "./planets.js";

const MIN_AU = SOLAR_BODIES[0].semiMajorAU;
const MAX_AU = SOLAR_BODIES[SOLAR_BODIES.length - 1].semiMajorAU;
const MIN_WIDTH = 18;
const MAX_WIDTH = 84;

export const ORBITS = SOLAR_BODIES.map((body) => {
  const progress =
    Math.log(body.semiMajorAU / MIN_AU) / Math.log(MAX_AU / MIN_AU);
  const width = MIN_WIDTH + progress * (MAX_WIDTH - MIN_WIDTH);

  return {
    bodyId: body.id,
    width,
    height: width * 0.74,
  };
});
