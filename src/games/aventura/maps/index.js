import { reinoCiudadela } from "./reino-ciudadela.js";
import { archipielago } from "./archipielago.js";
import { volcan } from "./volcan.js";

export const MAPS = [reinoCiudadela, archipielago, volcan];

export function getMap(id) {
  return MAPS.find((m) => m.id === id) || MAPS[0];
}
