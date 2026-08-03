import { samplePoints, buildSegments, buildPath } from "../data/laneMath.js";

const START_Y = 114;
const END_Y = 17;

// Solo se cierra hacia el galeón en el último tramo, para que las paradas
// de las tres olas queden separadas el mayor tiempo posible.
function smoothstep(a, b, t) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

// Línea de deriva de cada camino (el "cauce" por el que oscila la ola).
// Las tres olas oscilan EN FASE para que nunca se crucen entre sí; solo
// convergen al galeón en el último tramo.
const DRIFT = {
  left: (t) => 38 + 12 * smoothstep(0.85, 1, t),
  center: () => 50,
  right: (t) => 62 - 12 * smoothstep(0.85, 1, t),
};

function wavePath(drift, amp, phase) {
  const points = samplePoints((t) => {
    // Envoltura: la ola nace y muere en el muelle y en el galeón.
    const env = Math.sin(Math.PI * t);
    const x = drift(t) + amp * Math.sin(4 * Math.PI * t + phase) * env;
    return { x, y: START_Y - (START_Y - END_Y) * t };
  }, 0, 1, 48);
  return { path: buildPath(points), segments: buildSegments(points) };
}

export const archipielago = {
  id: "archipielago",
  name: "Archipiélago",
  emoji: "🏝️",
  tagline: "Meandros que serpentean entre las olas",
  routeDesc: "Senderos ondulantes que mecen de isla en isla hasta el galeón",
  nNodes: 8,
  maxLives: 3,
  start: { x: 50, y: 114 },
  end: { x: 50, y: 17 },
  frontierY: 66,
  adjacent: {
    "isla-verde": ["isla-arena"],
    "isla-arena": ["isla-verde", "isla-coral"],
    "isla-coral": ["isla-arena"],
  },
  portals: [],
  laneParticles: [
    [22, 75],
    [38, 60],
    [62, 60],
    [78, 75],
  ],
  theme: {
    bg: "linear-gradient(180deg, #082f49 0%, #164e63 55%, #064e3b 100%)",
    bgGlow:
      "radial-gradient(circle at 50% 10%, rgba(45,212,191,0.10), transparent 40%), radial-gradient(circle at 50% 92%, rgba(52,211,153,0.12), transparent 42%)",
    decorPreset: "island",
    decorExtra: [
      { x: 15, y: 40, emoji: "🌴", size: 4 },
      { x: 86, y: 48, emoji: "🌴", size: 4 },
      { x: 20, y: 88, emoji: "🐚", size: 2.4 },
      { x: 82, y: 82, emoji: "🐚", size: 2.4 },
      { x: 88, y: 110, emoji: "🐠", size: 2.6 },
      { x: 10, y: 105, emoji: "🦀", size: 2.4 },
    ],
    start: {
      emoji: "🚤",
      title: "MUELLE",
      subtitle: "SALIDA",
      color: "#34d399",
      glow: "rgba(52,211,153,.35)",
    },
    end: {
      emoji: "⚓",
      title: "GALEÓN",
      subtitle: "META",
      color: "#fbbf24",
      glow: "rgba(251,191,36,.35)",
    },
  },
  lanes: [
    {
      id: "isla-verde",
      pool: "ingles",
      category: "Inglés",
      short: "Inglés",
      emoji: "🇬🇧",
      color: "#fb7185",
      glow: "rgba(251,113,133,0.55)",
      ...wavePath(DRIFT.left, 8, 0),
    },
    {
      id: "isla-arena",
      pool: "mate",
      category: "Matemáticas",
      short: "Mate",
      emoji: "🧮",
      color: "#38bdf8",
      glow: "rgba(56,189,248,0.55)",
      ...wavePath(DRIFT.center, 6, 0),
    },
    {
      id: "isla-coral",
      pool: "cosmos",
      category: "Cosmos",
      short: "Cosmos",
      emoji: "🚀",
      color: "#a78bfa",
      glow: "rgba(167,139,250,0.55)",
      ...wavePath(DRIFT.right, 8, 0),
    },
  ],
};
