export const TREE_ANT_TRAIL_CONFIG = Object.freeze({
  defaultCount: 72,
  minCount: 24,
  maxCount: 120,
  countStep: 8,
  defaultScale: 1,
  minScale: 0.25,
  maxScale: 2.5,
  scaleStep: 0.05,
  defaultSpeed: 0.5,
  minSpeed: 0.1,
  maxSpeed: 2.5,
  speedStep: 0.05,
});

export const TREE_ROUTE_DURATION_CONFIG = Object.freeze({
  defaultMs: 850,
  minMs: 300,
  maxMs: 10000,
  stepMs: 50,
});

export const TREE_RAVEN_ORBIT_RADIUS_CONFIG = Object.freeze({
  defaultScale: 1,
  minScale: 0.1,
  maxScale: 2.5,
  stepScale: 0.05,
});

export const TREE_MODEL_ANIMATION_CONFIG = Object.freeze({
  defaultStart: "load",
  minDelayMs: 0,
  maxDelayMs: 10000,
  delayStepMs: 100,
});

export const TREE_MODEL_ANIMATION_START_OPTIONS = Object.freeze([
  { id: "load", label: "Al cargar" },
  { id: "activate", label: "Al activar el punto" },
  { id: "manual", label: "Manual (desde otro punto)" },
]);

export const TREE_RAVEN_FLIGHT_PATTERNS = Object.freeze([
  {
    id: "orbit",
    label: "Órbita elíptica",
    description: "Vuelta continua alrededor del punto mientras espera.",
  },
  {
    id: "figure8",
    label: "Ocho aéreo",
    description: "Cruza dos lóbulos como un ocho mientras espera.",
  },
  {
    id: "glide",
    label: "Planeo amplio",
    description: "Recorrido horizontal amplio mientras espera.",
  },
  {
    id: "route",
    label: "Secuencia enlazada",
    description: "Espera en el punto y vuela por los destinos enlazados.",
  },
]);

export function getTreeRavenFlightPattern(actionData) {
  const value = actionData?.flightPattern;
  return TREE_RAVEN_FLIGHT_PATTERNS.some((pattern) => pattern.id === value)
    ? value
    : "orbit";
}

export const TREE_HOTSPOT_INDICATOR_STATES = Object.freeze([
  { id: "base", label: "Base · menta", color: 0x6ee7b7 },
  { id: "info", label: "Información · celeste", color: 0x7dd3fc },
  { id: "discovery", label: "Descubrimiento · violeta", color: 0xc4b5fd },
  { id: "important", label: "Importante · ámbar", color: 0xfbbf24 },
  { id: "complete", label: "Completado · verde", color: 0x86efac },
]);

export const TREE_HOTSPOT_INDICATOR_OPTIONS = Object.freeze([
  { id: "glow", label: "Punto luminoso" },
  { id: "pulse", label: "Estrella pulsante" },
  { id: "icon", label: "Estrella fija" },
  { id: "ring", label: "Anillo pulsante" },
  { id: "dot", label: "Punto simple" },
  { id: "none", label: "Invisible" },
]);

const ANIMATED_MODEL_TASK_IDS = new Set([
  "model_raven",
  "model_ladybug",
  "model_ant_trail",
]);

export function isAnimatedTreeModelTask(taskId) {
  return ANIMATED_MODEL_TASK_IDS.has(taskId);
}

export function getTreeHotspotAnimationStart(actionData) {
  const value = actionData?.animationStart;
  return TREE_MODEL_ANIMATION_START_OPTIONS.some((option) => option.id === value)
    ? value
    : TREE_MODEL_ANIMATION_CONFIG.defaultStart;
}

export function getTreeHotspotAnimationDelayMs(actionData) {
  const value = Number(actionData?.animationDelayMs);
  if (!Number.isFinite(value)) return 0;
  return Math.min(
    TREE_MODEL_ANIMATION_CONFIG.maxDelayMs,
    Math.max(TREE_MODEL_ANIMATION_CONFIG.minDelayMs, Math.round(value))
  );
}

export function getTreeHotspotTriggerIds(actionData) {
  const value = actionData?.triggerHotspotIds;
  return Array.isArray(value)
    ? value.filter((id) => typeof id === "string" && id.length > 0)
    : [];
}

export const TREE_HOTSPOT_TASKS = [
  {
    id: "unassigned",
    label: "Sin tarea",
    defaultData: {},
  },
  {
    id: "initial_view",
    label: "Vista inicial del panorama",
    defaultData: {},
  },
  {
    id: "look",
    label: "Dirigir la vista",
    defaultData: { durationMs: 650, indicator: "pulse" },
  },
  {
    id: "zoom",
    label: "Zoom telescopio",
    defaultData: {
      magnification: 2,
      durationMs: 480,
      indicator: "pulse",
    },
  },
  {
    id: "model_leaf",
    label: "Mostrar hoja 3D",
    defaultData: {},
  },
  {
    id: "model_flower",
    label: "Mostrar flor 3D",
    defaultData: {},
  },
  {
    id: "model_trunk",
    label: "Mostrar corte de tronco 3D",
    defaultData: {},
  },
  {
    id: "model_raven",
    label: "Cuervo volador 3D",
    defaultData: {
      scale: 1,
      flightSpeed: 1,
      orbitRadiusScale: TREE_RAVEN_ORBIT_RADIUS_CONFIG.defaultScale,
      orbitDirection: 1,
      flightPattern: "orbit",
      headYawDeg: 0,
      animationStart: TREE_MODEL_ANIMATION_CONFIG.defaultStart,
      animationDelayMs: 0,
      triggerHotspotIds: [],
    },
  },
  {
    id: "model_ladybug",
    label: "Mariquita 3D",
    defaultData: {
      animationStart: TREE_MODEL_ANIMATION_CONFIG.defaultStart,
      animationDelayMs: 0,
      triggerHotspotIds: [],
    },
  },
  {
    id: "model_ant_trail",
    label: "Camino de hormigas 3D",
    defaultData: {
      antCount: TREE_ANT_TRAIL_CONFIG.defaultCount,
      antScale: TREE_ANT_TRAIL_CONFIG.defaultScale,
      antSpeed: TREE_ANT_TRAIL_CONFIG.defaultSpeed,
      animationStart: TREE_MODEL_ANIMATION_CONFIG.defaultStart,
      animationDelayMs: 0,
      triggerHotspotIds: [],
    },
  },
  {
    id: "achievement",
    label: "Entregar logro al perfil",
    defaultData: {},
  },
];

export const TREE_HOTSPOT_EXPLORATION_TITLE_MAX_LENGTH = 60;
export const TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH = 220;

export function getTreeHotspotAchievementFact(actionData) {
  const fact = actionData?.achievementFact;
  if (!fact || typeof fact !== "object") return null;

  const es = typeof fact.es === "string" ? fact.es.trim() : "";
  const en = typeof fact.en === "string" ? fact.en.trim() : "";
  if (!es && !en) return null;

  return { es, en };
}

export function getTreeHotspotExplorationFact(actionData) {
  const fact = actionData?.explorationFact;
  if (!fact || typeof fact !== "object") return null;

  const es = typeof fact.es === "string" ? fact.es.trim() : "";
  const en = typeof fact.en === "string" ? fact.en.trim() : "";
  if (!es && !en) return null;

  return {
    title: typeof fact.title === "string" ? fact.title.trim() : "",
    es,
    en,
  };
}

export function getTreeHotspotTaskData(taskId) {
  const task = TREE_HOTSPOT_TASKS.find((item) => item.id === taskId);
  if (!task) return {};
  const data = {
    ...task.defaultData,
    indicator: "none",
    indicatorState: "base",
  };
  if (Array.isArray(data.triggerHotspotIds)) {
    data.triggerHotspotIds = [...data.triggerHotspotIds];
  }
  return data;
}

const MODEL_ROTATION_PROFILE_FIELDS = [
  "rotationDeg",
  "rotationXDeg",
  "rotationYDeg",
];
const MODEL_ACTION_PROFILE_FIELDS = Object.freeze({
  model_leaf: ["scale", ...MODEL_ROTATION_PROFILE_FIELDS],
  model_flower: ["scale", ...MODEL_ROTATION_PROFILE_FIELDS],
  model_trunk: ["scale", ...MODEL_ROTATION_PROFILE_FIELDS],
  model_raven: [
    "scale",
    "flightSpeed",
    "orbitRadiusScale",
    "orbitDirection",
    "flightPattern",
    "headYawDeg",
    "animationStart",
    "animationDelayMs",
    ...MODEL_ROTATION_PROFILE_FIELDS,
  ],
  model_ladybug: [
    "scale",
    "animationStart",
    "animationDelayMs",
    ...MODEL_ROTATION_PROFILE_FIELDS,
  ],
  model_ant_trail: [
    "antCount",
    "antScale",
    "antSpeed",
    "animationStart",
    "animationDelayMs",
    ...MODEL_ROTATION_PROFILE_FIELDS,
  ],
});

const MODEL_ACTION_PROFILE_DEFAULTS = Object.freeze({
  model_leaf: { scale: 1 },
  model_flower: { scale: 1 },
  model_trunk: { scale: 1 },
  model_raven: {
    scale: 1,
    flightSpeed: 1,
    orbitRadiusScale: TREE_RAVEN_ORBIT_RADIUS_CONFIG.defaultScale,
    orbitDirection: 1,
    flightPattern: "orbit",
    headYawDeg: 0,
    animationStart: TREE_MODEL_ANIMATION_CONFIG.defaultStart,
    animationDelayMs: 0,
  },
  model_ladybug: {
    scale: 1,
    animationStart: TREE_MODEL_ANIMATION_CONFIG.defaultStart,
    animationDelayMs: 0,
  },
  model_ant_trail: {
    antCount: TREE_ANT_TRAIL_CONFIG.defaultCount,
    antScale: TREE_ANT_TRAIL_CONFIG.defaultScale,
    antSpeed: TREE_ANT_TRAIL_CONFIG.defaultSpeed,
    animationStart: TREE_MODEL_ANIMATION_CONFIG.defaultStart,
    animationDelayMs: 0,
  },
});

export function isTreeHotspotActionProfileSupported(actionType) {
  return Object.prototype.hasOwnProperty.call(
    MODEL_ACTION_PROFILE_FIELDS,
    actionType
  );
}

export function getTreeHotspotActionProfileData(actionType, actionData = {}) {
  const fields = MODEL_ACTION_PROFILE_FIELDS[actionType];
  if (!fields) return null;

  const defaults = MODEL_ACTION_PROFILE_DEFAULTS[actionType];
  const values = {
    ...defaults,
    ...Object.fromEntries(
      MODEL_ROTATION_PROFILE_FIELDS.map((field) => [field, 0])
    ),
    ...actionData,
  };
  return Object.fromEntries(fields.map((field) => [field, values[field]]));
}
