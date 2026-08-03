import { samplePoints, buildSegments, buildPath } from "../data/laneMath.js";

const START_Y = 114;
const END_Y = 16;

// Posición lateral de cada "hebra" en un trenzado real de 3 cuerdas.
// Cada fila es una permutación de {izquierda, centro, derecha}; al rotar
// las posiciones entre hebras, las tres rutas se cruzan entre sí.
const BRAID = {
  a: [0, 1, 2, 2, 1, 0, 0],
  b: [1, 0, 0, 1, 2, 2, 1],
  c: [2, 2, 1, 0, 0, 1, 2],
};

// Solo se cierra hacia la ciudadela en el último tramo, para que las paradas
// de las tres hebras queden separadas el mayor tiempo posible.
function smoothstep(a, b, t) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

function slotX(seq, t) {
  const k = Math.min(6, Math.max(0, t * 6));
  const i = Math.floor(k);
  const f = k - i;
  const a = seq[Math.min(i, 6)];
  const b = seq[Math.min(i + 1, 6)];
  const s = a * (1 - f) + b * f;
  return 14 * (s - 1);
}

function braidPath(seq) {
  const points = samplePoints((t) => {
    const width = (1 - 0.85 * smoothstep(0.88, 1, t)) * (1 + 0.4 * Math.sin(Math.PI * t));
    const x = 50 + slotX(seq, t) * width;
    return { x, y: START_Y - (START_Y - END_Y) * t };
  }, 0, 1, 48);
  return { path: buildPath(points), segments: buildSegments(points) };
}

export const reinoCiudadela = {
  id: "reino-ciudadela",
  name: "Reino de la Ciudadela",
  emoji: "🏰",
  tagline: "Senderos trenzados hacia la ciudadela",
  routeDesc: "3 rutas que se entrelazan como cuerdas camino a las murallas",
  nNodes: 8,
  maxLives: 3,
  start: { x: 50, y: 116 },
  end: { x: 50, y: 17 },
  frontierY: 66,
  adjacent: {
    ingles: ["mate"],
    mate: ["ingles", "cosmos"],
    cosmos: ["mate"],
  },
  portals: [],
  laneParticles: [
    [30, 95],
    [45, 78],
    [60, 58],
    [55, 35],
  ],
  theme: {
    bg: "linear-gradient(180deg, #1e1b4b 0%, #312e81 55%, #0f172a 100%)",
    bgGlow:
      "radial-gradient(circle at 50% 10%, rgba(251,191,36,0.10), transparent 40%), radial-gradient(circle at 50% 92%, rgba(251,146,60,0.12), transparent 42%)",
    decorPreset: "kingdom",
    decorExtra: [
      { x: 14, y: 96, emoji: "🌲", size: 4 },
      { x: 87, y: 98, emoji: "🌲", size: 4 },
      { x: 18, y: 50, emoji: "🌳", size: 3.4 },
      { x: 84, y: 56, emoji: "🌳", size: 3.4 },
      { x: 30, y: 106, emoji: "🔥", size: 3 },
      { x: 76, y: 104, emoji: "⚔️", size: 3 },
      { x: 88, y: 30, emoji: "🚩", size: 3.2 },
    ],
    start: {
      emoji: "🏕️",
      title: "CAMPAMENTO",
      subtitle: "INICIO",
      color: "#34d399",
      glow: "rgba(52,211,153,.35)",
    },
    end: {
      emoji: "🏰",
      title: "CIUDADELA",
      subtitle: "META",
      color: "#fbbf24",
      glow: "rgba(251,191,36,.35)",
    },
  },
  lanes: [
    {
      id: "ingles",
      pool: "ingles",
      category: "Inglés",
      short: "Inglés",
      emoji: "🇬🇧",
      color: "#fb7185",
      glow: "rgba(251,113,133,0.55)",
      ...braidPath(BRAID.a),
    },
    {
      id: "mate",
      pool: "mate",
      category: "Matemáticas",
      short: "Mate",
      emoji: "🧮",
      color: "#38bdf8",
      glow: "rgba(56,189,248,0.55)",
      ...braidPath(BRAID.b),
    },
    {
      id: "cosmos",
      pool: "cosmos",
      category: "Cosmos",
      short: "Cosmos",
      emoji: "🚀",
      color: "#a78bfa",
      glow: "rgba(167,139,250,0.55)",
      ...braidPath(BRAID.c),
    },
  ],
};
