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
      orbitRadiusScale: 1,
      orbitDirection: 1,
    },
  },
  {
    id: "model_ladybug",
    label: "Mariquita 3D",
    defaultData: {},
  },
  {
    id: "model_ant_trail",
    label: "Camino de hormigas 3D",
    defaultData: {
      antCount: TREE_ANT_TRAIL_CONFIG.defaultCount,
      antScale: TREE_ANT_TRAIL_CONFIG.defaultScale,
      antSpeed: TREE_ANT_TRAIL_CONFIG.defaultSpeed,
    },
  },
  {
    id: "achievement",
    label: "Entregar logro al perfil",
    defaultData: {},
  },
];

export function getTreeHotspotTaskData(taskId) {
  const task = TREE_HOTSPOT_TASKS.find((item) => item.id === taskId);
  return task ? { ...task.defaultData, indicator: "none" } : {};
}
