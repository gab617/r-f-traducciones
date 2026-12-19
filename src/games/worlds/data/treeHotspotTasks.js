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
    defaultData: { scale: 1, flightSpeed: 1 },
  },
  {
    id: "achievement",
    label: "Entregar logro al perfil",
    defaultData: {},
  },
];

export function getTreeHotspotTaskData(taskId) {
  const task = TREE_HOTSPOT_TASKS.find((item) => item.id === taskId);
  return task ? { ...task.defaultData } : {};
}
