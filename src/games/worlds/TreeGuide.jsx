/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./TreeGuide.css";
import { PanoramaCanvas } from "./components/PanoramaCanvas";
import { TreeAchievementGlossary } from "./components/TreeAchievementGlossary";
import { TreePointExplorationEditor } from "./components/TreePointExplorationEditor";
import { TREE_COUNT, TREE_REGIONS } from "./data/treeGuide";
import {
  awardTreeHotspotAchievement,
  createTreeAchievement,
  fetchTreeAchievementCatalog,
  watchTreeAchievementProgress,
} from "../../features/achievements/services/achievementService";
import {
  createTreeHotspot as createTreeHotspotService,
  deleteTreeHotspot as deleteTreeHotspotService,
  deleteTreeHotspotRoute as deleteTreeHotspotRouteService,
  fetchTreeHotspots,
  fetchTreeHotspotRoutes,
  fetchTreeHotspotActionProfiles,
  restoreTreeHotspot as restoreTreeHotspotService,
  saveTreeHotspotRoute as saveTreeHotspotRouteService,
  saveTreeHotspotActionProfile,
  updateTreeHotspotAction as updateTreeHotspotActionService,
  updateTreeHotspotPosition as updateTreeHotspotPositionService,
  watchTreeHotspotEditorAccess,
} from "./services/treeHotspotService";
import {
  getTreeHotspotAnimationDelayMs,
  getTreeHotspotAnimationStart,
  getTreeHotspotActionProfileData,
  getTreeHotspotTaskData,
  getTreeHotspotTriggerIds,
  isAnimatedTreeModelTask,
  isTreeHotspotActionProfileSupported,
  TREE_ANT_TRAIL_CONFIG,
  TREE_HOTSPOT_INDICATOR_OPTIONS,
  TREE_HOTSPOT_INDICATOR_STATES,
  TREE_HOTSPOT_TASKS,
  TREE_MODEL_ANIMATION_CONFIG,
  TREE_MODEL_ANIMATION_START_OPTIONS,
  TREE_ROUTE_DURATION_CONFIG,
  TREE_RAVEN_FLIGHT_PATTERNS,
  TREE_RAVEN_ORBIT_RADIUS_CONFIG,
  getTreeRavenFlightPattern,
} from "./data/treeHotspotTasks";

const INITIAL_REGION = TREE_REGIONS[0];
const INITIAL_TREE = INITIAL_REGION.trees[0];
const COLOR_VIDEO_TREE_COUNT = TREE_REGIONS.reduce(
  (count, region) =>
    count + region.trees.filter((tree) => tree.hasColorVideo).length,
  0
);
const TREE_HOTSPOT_TASK_COLOR_CLASSES = {
  unassigned: "border-slate-300/35 bg-slate-300/10 text-slate-100",
  initial_view: "border-sky-300/40 bg-sky-300/10 text-sky-100",
  look: "border-cyan-300/40 bg-cyan-300/10 text-cyan-100",
  zoom: "border-violet-300/40 bg-violet-300/10 text-violet-100",
  model_leaf: "border-lime-300/40 bg-lime-300/10 text-lime-100",
  model_flower: "border-pink-300/40 bg-pink-300/10 text-pink-100",
  model_trunk: "border-amber-300/40 bg-amber-300/10 text-amber-100",
  model_raven: "border-fuchsia-300/40 bg-fuchsia-300/10 text-fuchsia-100",
  model_ladybug: "border-rose-300/40 bg-rose-300/10 text-rose-100",
  model_ant_trail: "border-orange-300/40 bg-orange-300/10 text-orange-100",
  achievement: "border-yellow-300/40 bg-yellow-300/10 text-yellow-100",
  other: "border-indigo-300/40 bg-indigo-300/10 text-indigo-100",
};
const DEFAULT_ROUTE_DURATION_MS = TREE_ROUTE_DURATION_CONFIG.defaultMs;
const MIN_ROUTE_DURATION_MS = TREE_ROUTE_DURATION_CONFIG.minMs;
const MAX_ROUTE_DURATION_MS = TREE_ROUTE_DURATION_CONFIG.maxMs;
const ROUTE_DURATION_STEP_MS = TREE_ROUTE_DURATION_CONFIG.stepMs;
const DEFAULT_ROUTE_CURVATURE = 1;
const MIN_ROUTE_CURVATURE = 0;
const MAX_ROUTE_CURVATURE = 2;
const ROUTE_CURVATURE_STEP = 0.05;
const MAX_POINT_HISTORY_ENTRIES = 50;
const DEFAULT_RAVEN_SCALE = 1;
const MIN_RAVEN_SCALE = 0.1;
const MAX_RAVEN_SCALE = 2.5;
const RAVEN_SCALE_STEP = 0.1;
const DEFAULT_RAVEN_FLIGHT_SPEED = 1;
const MIN_RAVEN_FLIGHT_SPEED = 0.25;
const MAX_RAVEN_FLIGHT_SPEED = 2.5;
const RAVEN_FLIGHT_SPEED_STEP = 0.05;
const DEFAULT_RAVEN_ORBIT_RADIUS =
  TREE_RAVEN_ORBIT_RADIUS_CONFIG.defaultScale;
const MIN_RAVEN_ORBIT_RADIUS = TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale;
const MAX_RAVEN_ORBIT_RADIUS = TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale;
const RAVEN_ORBIT_RADIUS_STEP = TREE_RAVEN_ORBIT_RADIUS_CONFIG.stepScale;
const DEFAULT_BULK_RAVEN_SPEED_RANGE = Object.freeze({
  min: MIN_RAVEN_FLIGHT_SPEED,
  max: 0.8,
});
const DEFAULT_BULK_RAVEN_FAST_SPEED_RANGE = Object.freeze({
  min: 1,
  max: 2,
});
const DEFAULT_BULK_RAVEN_SCALE_VARIATION = 0.2;
const MAX_BULK_RAVEN_SCALE_VARIATION = 1;
const DEFAULT_BULK_RAVEN_ORBIT_RADIUS_VARIATION = 0.2;
const MAX_BULK_RAVEN_ORBIT_RADIUS_VARIATION = 1;
const DEFAULT_LADYBUG_SCALE = 1;
const MIN_LADYBUG_SCALE = 0.02;
const MAX_LADYBUG_SCALE = 2.5;
const LADYBUG_SCALE_STEP = 0.02;
const DEFAULT_TAP_TARGET_SCALE = 1;
const MIN_TAP_TARGET_SCALE = 0.25;
const MAX_TAP_TARGET_SCALE = 2.5;
const TAP_TARGET_SCALE_STEP = 0.05;
const DEFAULT_MODEL_SCALE = 1;
const MIN_MODEL_SCALE = 0.1;
const MAX_MODEL_SCALE = 2.5;
const MODEL_SCALE_STEP = 0.05;
const MIN_RAVEN_HEAD_YAW_DEG = -90;
const MAX_RAVEN_HEAD_YAW_DEG = 90;
const RAVEN_HEAD_YAW_STEP_DEG = 5;
const MODEL_ROTATION_CONTROLS = [
  {
    axis: "Z",
    key: "rotationDeg",
    min: 0,
    max: 360,
    step: 5,
    title: "Rotación sobre el eje Z",
  },
  {
    axis: "X",
    key: "rotationXDeg",
    min: -180,
    max: 180,
    step: 5,
    title: "Inclinación sobre el eje X",
  },
  {
    axis: "Y",
    key: "rotationYDeg",
    min: -180,
    max: 180,
    step: 5,
    title: "Inclinación sobre el eje Y",
  },
];
const POINT_LONGITUDE_MIN_DEG = 0;
const POINT_LONGITUDE_MAX_DEG = 360;
const POINT_LONGITUDE_STEP_DEG = 0.5;

function getPointLongitudeDegrees(u) {
  const numericU = Number(u);
  if (!Number.isFinite(numericU)) return POINT_LONGITUDE_MIN_DEG;
  const clampedU = Math.min(1, Math.max(0, numericU));
  const degrees = clampedU * POINT_LONGITUDE_MAX_DEG;
  return (
    Math.round(degrees / POINT_LONGITUDE_STEP_DEG) * POINT_LONGITUDE_STEP_DEG
  );
}

function getRavenFlightTimeline(startPoint, routesByStartId, points) {
  const pointsById = new Map(points.map((point) => [point.id, point]));
  const visitedPointIds = new Set([startPoint.id]);
  const segments = [];
  let currentPoint = startPoint;
  let lastDurationMs = DEFAULT_ROUTE_DURATION_MS;
  let closesAtOrigin = false;
  let activatesDestinationOnArrival = false;

  for (let index = 0; index < points.length; index += 1) {
    const route = routesByStartId.get(currentPoint.id);
    const destination = route
      ? pointsById.get(route.to_hotspot_id)
      : null;
    if (!destination) break;

    const configuredDuration = Number(route.duration_ms);
    lastDurationMs = Math.min(
      MAX_ROUTE_DURATION_MS,
      Math.max(
        MIN_ROUTE_DURATION_MS,
        Number.isFinite(configuredDuration)
          ? configuredDuration
          : DEFAULT_ROUTE_DURATION_MS
      )
    );
    segments.push({
      from: currentPoint,
      to: destination,
      durationMs: lastDurationMs,
      isReturn: destination.id === startPoint.id,
      activatesDestinationOnArrival:
        route.activate_destination_on_arrival === true,
    });
    if (route.activate_destination_on_arrival === true) {
      activatesDestinationOnArrival = true;
      break;
    }
    if (destination.id === startPoint.id) {
      closesAtOrigin = true;
      break;
    }
    const isVisited = visitedPointIds.has(destination.id);
    currentPoint = destination;
    if (isVisited) break;

    visitedPointIds.add(destination.id);
  }

  if (
    segments.length > 0
    && !closesAtOrigin
    && !activatesDestinationOnArrival
  ) {
    segments.push({
      from: currentPoint,
      to: startPoint,
      durationMs: lastDurationMs,
      isReturn: true,
    });
  }

  return segments;
}

const TREE_ACHIEVEMENT_ICONS = [
  "🌳", "🌲", "🌴", "🪾", "🌱", "🌿",
  "🪴", "☘️", "🍀", "🍃", "🍂", "🍁",
  "🌾", "🪵", "🪺", "🌰", "🍄", "🌸",
  "🌼", "🌻", "🌷", "💐", "🍎", "🍐",
  "🍊", "🍋", "🍌", "🍇", "🥥", "🥑",
  "🐒", "🐵", "🙈", "🙉", "🙊", "🦍",
  "🦧", "🐿️", "🐦", "🦜", "🦉", "🦋",
  "🐝", "🐛", "🐞", "🐜", "🐌", "🐸",
  "🦎", "🐍", "🐢", "🏅", "⭐", "🧭",
  "🌍",
];
const ALL_TREES = TREE_REGIONS.flatMap((region) =>
  region.trees.map((tree) => ({
    regionId: region.id,
    treeId: tree.id,
    treeName: tree.name,
  }))
);

function getTreePosition(regionId, treeId) {
  return ALL_TREES.findIndex(
    (item) => item.regionId === regionId && item.treeId === treeId
  );
}

function getRouteSpeedLabel(durationMs) {
  const speed =
    durationMs <= 700
      ? "Rápida"
      : durationMs >= 6000
        ? "Súper lenta"
        : durationMs >= 3000
          ? "Muy lenta"
          : durationMs >= 1400
            ? "Lenta"
            : "Normal";
  return `${speed} · ${(durationMs / 1000).toFixed(2)} s`;
}

function getRouteCurvatureLabel(curvature) {
  const value = Number(curvature ?? DEFAULT_ROUTE_CURVATURE);
  const shape = value < 0.5
    ? "Plana"
    : value > 1.5
      ? "Pronunciada"
      : "Suave";
  return `${shape} · ${value.toFixed(2)}×`;
}

function getModelMeasureConfig(actionType) {
  if (actionType === "model_ant_trail") {
    return {
      property: "antScale",
      min: TREE_ANT_TRAIL_CONFIG.minScale,
      max: TREE_ANT_TRAIL_CONFIG.maxScale,
      step: TREE_ANT_TRAIL_CONFIG.scaleStep,
    };
  }
  if (actionType === "model_ladybug") {
    return {
      property: "scale",
      min: MIN_LADYBUG_SCALE,
      max: MAX_LADYBUG_SCALE,
      step: LADYBUG_SCALE_STEP,
    };
  }
  if (actionType?.startsWith("model_")) {
    return {
      property: "scale",
      min: MIN_MODEL_SCALE,
      max: MAX_MODEL_SCALE,
      step: MODEL_SCALE_STEP,
    };
  }
  return null;
}

function getActionDataForTaskChange(point, actionType) {
  const actionData = getTreeHotspotTaskData(actionType);
  const currentData = point?.action_data ?? {};

  if (currentData.indicator) {
    actionData.indicator = currentData.indicator;
  } else if (currentData.showIndicator === false) {
    actionData.indicator = "none";
  }
  if (currentData.indicatorState) {
    actionData.indicatorState = currentData.indicatorState;
  }
  if (currentData.tapTargetScale !== undefined) {
    actionData.tapTargetScale = currentData.tapTargetScale;
  }
  if (currentData.explorationFact) {
    actionData.explorationFact = currentData.explorationFact;
  }
  if (currentData.achievementFact) {
    actionData.achievementFact = currentData.achievementFact;
  }
  if (currentData.animationStart) {
    actionData.animationStart = currentData.animationStart;
  }
  if (currentData.animationDelayMs !== undefined) {
    actionData.animationDelayMs = currentData.animationDelayMs;
  }
  if (Array.isArray(currentData.triggerHotspotIds)) {
    actionData.triggerHotspotIds = currentData.triggerHotspotIds;
  }
  if (
    actionType.startsWith("model_")
    && point?.action_type?.startsWith("model_")
    && currentData.achievement_code
  ) {
    actionData.achievement_code = currentData.achievement_code;
  }
  return actionData;
}

function getSteppedValuesInRange(min, max, config) {
  const boundedMin = Math.min(
    config.max,
    Math.max(config.min, Number(min))
  );
  const boundedMax = Math.min(
    config.max,
    Math.max(config.min, Number(max))
  );
  const lower = Math.min(boundedMin, boundedMax);
  const upper = Math.max(boundedMin, boundedMax);
  const firstStep = Math.ceil((lower - config.min) / config.step);
  const lastStep = Math.floor((upper - config.min) / config.step);
  if (firstStep > lastStep) return [Number(lower.toFixed(2))];
  return Array.from(
    { length: lastStep - firstStep + 1 },
    (_, index) =>
      Number((config.min + (firstStep + index) * config.step).toFixed(2))
  );
}

function getRandomizedValues(values, count) {
  if (values.length === 0 || count <= 0) return [];
  const result = [];
  while (result.length < count) {
    const shuffled = [...values];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [
        shuffled[swapIndex],
        shuffled[index],
      ];
    }
    result.push(...shuffled.slice(0, count - result.length));
  }
  return result;
}

const GENERIC_SCALE_MODEL_TYPES = new Set([
  "model_leaf",
  "model_flower",
  "model_trunk",
]);

function getModelElementName(actionType) {
  if (actionType === "model_leaf") return "la hoja";
  if (actionType === "model_flower") return "la flor";
  if (actionType === "model_trunk") return "el tronco";
  return "el elemento";
}

export function TreeGuide() {
  const { treeId } = useParams();
  const navigate = useNavigate();
  const panoramaRef = useRef(null);
  const panoramaScrollAlignmentRef = useRef("selector");
  const initialExpandedRegionId =
    TREE_REGIONS.find((region) =>
      region.trees.some((tree) => tree.id === treeId)
    )?.id ?? INITIAL_REGION.id;
  const [language, setLanguage] = useState("es");
  const [expandedRegionId, setExpandedRegionId] = useState(
    initialExpandedRegionId
  );
  const [savedPointList, setSavedPointList] = useState({
    treeId: null,
    points: [],
  });
  const [savedRouteList, setSavedRouteList] = useState({
    treeId: null,
    routes: [],
  });
  const [routeDurationPreview, setRouteDurationPreview] = useState({});
  const [routeCurvaturePreview, setRouteCurvaturePreview] = useState({});
  const [antCountPreview, setAntCountPreview] = useState({});
  const [antScalePreview, setAntScalePreview] = useState({});
  const [antSpeedPreview, setAntSpeedPreview] = useState({});
  const [selectedMeasurePointIds, setSelectedMeasurePointIds] = useState([]);
  const [bulkMeasureScale, setBulkMeasureScale] = useState(DEFAULT_MODEL_SCALE);
  const [bulkMeasurePreviewScale, setBulkMeasurePreviewScale] = useState(null);
  const [bulkRavenScaleVariation, setBulkRavenScaleVariation] = useState(
    DEFAULT_BULK_RAVEN_SCALE_VARIATION
  );
  const [bulkRavenOrbitRadiusBase, setBulkRavenOrbitRadiusBase] = useState(
    DEFAULT_RAVEN_ORBIT_RADIUS
  );
  const [bulkRavenOrbitRadiusVariation, setBulkRavenOrbitRadiusVariation] =
    useState(DEFAULT_BULK_RAVEN_ORBIT_RADIUS_VARIATION);
  const [bulkRavenSpeedRange, setBulkRavenSpeedRange] = useState(
    DEFAULT_BULK_RAVEN_SPEED_RANGE
  );
  const [bulkRavenFastSpeedRange, setBulkRavenFastSpeedRange] = useState(
    DEFAULT_BULK_RAVEN_FAST_SPEED_RANGE
  );
  const [bulkRavenFlightPattern, setBulkRavenFlightPattern] = useState("orbit");
  const [moveSelectedPointsTogether, setMoveSelectedPointsTogether] =
    useState(false);
  const [ravenScalePreview, setRavenScalePreview] = useState({});
  const [ravenFlightSpeedPreview, setRavenFlightSpeedPreview] = useState({});
  const [ravenOrbitRadiusPreview, setRavenOrbitRadiusPreview] = useState({});
  const [tapTargetScalePreview, setTapTargetScalePreview] = useState({});
  const [ladybugScalePreview, setLadybugScalePreview] = useState({});
  const [modelScalePreview, setModelScalePreview] = useState({});
  const [modelRotationPreview, setModelRotationPreview] = useState({});
  const [animationDelayPreview, setAnimationDelayPreview] = useState({});
  const [pointPositionPreview, setPointPositionPreview] = useState({});
  const [pointsLoading, setPointsLoading] = useState(false);
  const [pointsError, setPointsError] = useState("");
  const [isWritingPoint, setIsWritingPoint] = useState(false);
  const [isCreatingAchievement, setIsCreatingAchievement] = useState(false);
  const [canEditPoints, setCanEditPoints] = useState(false);
  const [captureEnabled, setCaptureEnabled] = useState(false);
  const [spectatorMode, setSpectatorMode] = useState(false);
  const [hideEditorMarkers, setHideEditorMarkers] = useState(false);
  const [touchTargetView, setTouchTargetView] = useState(false);
  const [showHotspotSignals, setShowHotspotSignals] = useState(true);
  const [pointsPanelCollapsed, setPointsPanelCollapsed] = useState(false);
  const [treeNavigationCollapsed, setTreeNavigationCollapsed] = useState(false);
  const [newPointTask, setNewPointTask] = useState("zoom");
  const [pointSearch, setPointSearch] = useState("");
  const [pointTaskFilter, setPointTaskFilter] = useState("all");
  const [focusPointRequest, setFocusPointRequest] = useState(null);
  const [ravenRoutePreviewRequest, setRavenRoutePreviewRequest] =
    useState(null);
  const [selectedPointId, setSelectedPointId] = useState(null);
  const [selectedPointFocusRequest, setSelectedPointFocusRequest] = useState(0);
  const [pendingAchievementNavigation, setPendingAchievementNavigation] =
    useState(null);
  const [achievementNavigationMessage, setAchievementNavigationMessage] =
    useState("");
  const pointDetailsRefs = useRef(new Map());
  const [isDesktopPointEditor, setIsDesktopPointEditor] = useState(
    () =>
      typeof window !== "undefined"
      && window.matchMedia("(min-width: 1280px)").matches
  );
  const [pointHistory, setPointHistory] = useState({
    undoCount: 0,
    redoCount: 0,
    undoLabel: "",
    redoLabel: "",
    announcement: "",
  });
  const pointHistoryRef = useRef({ treeId: null, undo: [], redo: [] });
  const isExecutingPointHistoryRef = useRef(false);
  const focusPointRequestIdRef = useRef(0);
  const ravenRoutePreviewRequestIdRef = useRef(0);
  const [treeAchievementCatalog, setTreeAchievementCatalog] = useState([]);
  const [treeAchievementCatalogLoading, setTreeAchievementCatalogLoading] =
    useState(true);
  const [treeAchievementCatalogError, setTreeAchievementCatalogError] =
    useState("");
  const treeAchievementCatalogRequestRef = useRef(0);
  const [isAchievementGlossaryOpen, setIsAchievementGlossaryOpen] =
    useState(false);
  const [unlockedTreeAchievementCodes, setUnlockedTreeAchievementCodes] =
    useState(() => new Set());
  const [achievementProgressLoading, setAchievementProgressLoading] =
    useState(true);
  const [pendingAchievementHotspot, setPendingAchievementHotspot] =
    useState(null);
  const [treeActionProfiles, setTreeActionProfiles] = useState([]);
  const [actionProfileNameDrafts, setActionProfileNameDrafts] = useState({});
  const [selectedActionProfileIds, setSelectedActionProfileIds] = useState({});
  const [actionProfilesLoading, setActionProfilesLoading] = useState(false);
  const [actionProfilesError, setActionProfilesError] = useState("");
  const [newAchievementTitle, setNewAchievementTitle] = useState("");
  const [newAchievementIcon, setNewAchievementIcon] = useState("🌳");
  const [isAchievementIconPickerOpen, setIsAchievementIconPickerOpen] =
    useState(false);
  const [achievementPrompt, setAchievementPrompt] = useState(null);
  const isWritingPointRef = useRef(false);

  const refreshTreeAchievementCatalog = useCallback(async () => {
    const request = ++treeAchievementCatalogRequestRef.current;
    setTreeAchievementCatalogLoading(true);
    setTreeAchievementCatalogError("");
    try {
      const catalog = await fetchTreeAchievementCatalog();
      if (request === treeAchievementCatalogRequestRef.current) {
        setTreeAchievementCatalog(catalog);
      }
    } catch (error) {
      if (request === treeAchievementCatalogRequestRef.current) {
        setTreeAchievementCatalogError(
          `No se pudo cargar el catálogo de logros: ${error.message}`
        );
      }
    } finally {
      if (request === treeAchievementCatalogRequestRef.current) {
        setTreeAchievementCatalogLoading(false);
      }
    }
  }, []);

  const requestedTree = treeId
    ? ALL_TREES.find((item) => item.treeId === treeId)
    : { regionId: INITIAL_REGION.id, treeId: INITIAL_TREE.id };
  const hasRequestedTree = Boolean(requestedTree);
  const activeRegion =
    TREE_REGIONS.find((region) => region.id === requestedTree?.regionId)
    ?? INITIAL_REGION;
  const activeTree =
    activeRegion.trees.find((tree) => tree.id === requestedTree?.treeId)
    ?? INITIAL_TREE;
  useEffect(() => {
    setRavenRoutePreviewRequest(null);
  }, [activeTree.id]);
  const savedEditorPoints =
    savedPointList.treeId === activeTree.id ? savedPointList.points : [];
  const firstSelectedMeasurePoint = savedEditorPoints.find((point) =>
    selectedMeasurePointIds.includes(point.id)
  );
  const selectedMeasureType = firstSelectedMeasurePoint
    ? firstSelectedMeasurePoint.action_type ?? "unassigned"
    : null;
  const selectedMeasureConfig = getModelMeasureConfig(selectedMeasureType);
  const hasPointPreview = [
    tapTargetScalePreview,
    ravenScalePreview,
    ladybugScalePreview,
    modelScalePreview,
    modelRotationPreview,
    animationDelayPreview,
    pointPositionPreview,
  ].some((preview) => Object.keys(preview).length > 0)
    || bulkMeasurePreviewScale !== null;
  const editorPoints = hasPointPreview
    ? savedEditorPoints.map((point) => {
      const basePreview = {
        tapTargetScale: tapTargetScalePreview[point.id],
        scale: ravenScalePreview[point.id]
          ?? ladybugScalePreview[point.id]
          ?? modelScalePreview[point.id],
      };
      const previewData = Object.fromEntries(
        Object.entries(basePreview).filter(([, value]) => value !== undefined)
      );
      Object.assign(previewData, modelRotationPreview[point.id] ?? {});
      if (animationDelayPreview[point.id] !== undefined) {
        previewData.animationDelayMs = animationDelayPreview[point.id];
      }
      if (
        bulkMeasurePreviewScale !== null
        && selectedMeasureConfig
        && selectedMeasurePointIds.includes(point.id)
        && point.action_type === selectedMeasureType
      ) {
        previewData[selectedMeasureConfig.property] = bulkMeasurePreviewScale;
      }
      const previewU = pointPositionPreview[point.id];
      const hasPreviewData = Object.keys(previewData).length > 0;
      if (!hasPreviewData && previewU === undefined) return point;
      return {
        ...point,
        ...(previewU !== undefined ? { u: previewU } : {}),
        ...(hasPreviewData
          ? { action_data: { ...(point.action_data ?? {}), ...previewData } }
          : {}),
      };
    })
    : savedEditorPoints;
  const editorRoutes =
    savedRouteList.treeId === activeTree.id ? savedRouteList.routes : [];
  const selectedMeasurePoints = editorPoints.filter(
    (point) =>
      (point.action_type ?? "unassigned") === selectedMeasureType
      && selectedMeasurePointIds.includes(point.id)
  );
  const routesByStartId = new Map(
    editorRoutes.map((route) => [route.from_hotspot_id, route])
  );
  const normalizedPointSearch = pointSearch.trim().toLocaleLowerCase("es");
  const filteredEditorPointEntries = editorPoints
    .map((point, index) => ({ point, index }))
    .filter(({ point, index }) => {
      if (
        pointTaskFilter !== "all"
        && (point.action_type ?? "unassigned") !== pointTaskFilter
      ) {
        return false;
      }
      if (!normalizedPointSearch) return true;

      const taskLabel = TREE_HOTSPOT_TASKS.find(
        (task) => task.id === point.action_type
      )?.label ?? "Sin tarea";
      const savedPoint = savedEditorPoints[index];
      const searchableText = [
        index + 1,
        taskLabel,
        point.action_type,
        point.label,
        Number(savedPoint?.u ?? point.u).toFixed(4),
        Number(savedPoint?.v ?? point.v).toFixed(4),
      ].join(" ").toLocaleLowerCase("es");
      return searchableText.includes(normalizedPointSearch);
    });
  const groupedEditorPointEntries = TREE_HOTSPOT_TASKS
    .map((task) => ({
      task,
      entries: filteredEditorPointEntries.filter(
        ({ point }) => (point.action_type ?? "unassigned") === task.id
      ),
    }))
    .filter((group) => group.entries.length > 0);
  const knownEditorTaskIds = new Set(
    TREE_HOTSPOT_TASKS.map((task) => task.id)
  );
  const unrecognizedTaskEntries = filteredEditorPointEntries.filter(
    ({ point }) =>
      !knownEditorTaskIds.has(point.action_type ?? "unassigned")
  );
  if (unrecognizedTaskEntries.length > 0) {
    groupedEditorPointEntries.push({
      task: { id: "other", label: "Otras tareas" },
      entries: unrecognizedTaskEntries,
    });
  }
  const animatedEditorPointEntries = editorPoints
    .map((point, index) => ({ point, index }))
    .filter(({ point }) => isAnimatedTreeModelTask(point.action_type));

  const updatePointHistoryCounts = (announcement) => {
    setPointHistory((current) => ({
      undoCount: pointHistoryRef.current.undo.length,
      redoCount: pointHistoryRef.current.redo.length,
      undoLabel:
        pointHistoryRef.current.undo[
          pointHistoryRef.current.undo.length - 1
        ]?.label ?? "",
      redoLabel:
        pointHistoryRef.current.redo[
          pointHistoryRef.current.redo.length - 1
        ]?.label ?? "",
      announcement: announcement ?? current.announcement,
    }));
  };

  const invalidatePointRedoHistory = () => {
    if (
      isExecutingPointHistoryRef.current
      || pointHistoryRef.current.redo.length === 0
    ) {
      return;
    }
    pointHistoryRef.current.redo = [];
    updatePointHistoryCounts();
  };

  const createTreeHotspot = async (...args) => {
    const point = await createTreeHotspotService(...args);
    invalidatePointRedoHistory();
    return point;
  };
  const deleteTreeHotspot = async (...args) => {
    const result = await deleteTreeHotspotService(...args);
    invalidatePointRedoHistory();
    return result;
  };
  const deleteTreeHotspotRoute = async (...args) => {
    const result = await deleteTreeHotspotRouteService(...args);
    invalidatePointRedoHistory();
    return result;
  };
  const restoreTreeHotspot = async (...args) => {
    const point = await restoreTreeHotspotService(...args);
    invalidatePointRedoHistory();
    return point;
  };
  const saveTreeHotspotRoute = async (...args) => {
    const route = await saveTreeHotspotRouteService(...args);
    invalidatePointRedoHistory();
    return route;
  };
  const updateTreeHotspotAction = async (...args) => {
    const point = await updateTreeHotspotActionService(...args);
    invalidatePointRedoHistory();
    return point;
  };
  const updateTreeHotspotPosition = async (...args) => {
    const point = await updateTreeHotspotPositionService(...args);
    invalidatePointRedoHistory();
    return point;
  };

  const recordPointHistory = (entry, treeId = activeTree.id) => {
    if (pointHistoryRef.current.treeId !== treeId) return;
    pointHistoryRef.current.undo.push(entry);
    if (pointHistoryRef.current.undo.length > MAX_POINT_HISTORY_ENTRIES) {
      pointHistoryRef.current.undo.shift();
    }
    pointHistoryRef.current.redo = [];
    updatePointHistoryCounts(
      `${entry.label} registrado. Podés deshacerlo.`
    );
  };

  const runPointHistory = async (direction) => {
    if (
      !canEditPoints
      || pointsLoading
      || isWritingPointRef.current
      || pointHistoryRef.current.treeId !== activeTree.id
    ) {
      return;
    }

    const sourceStack = pointHistoryRef.current[direction];
    const targetStack =
      pointHistoryRef.current[direction === "undo" ? "redo" : "undo"];
    const entry = sourceStack[sourceStack.length - 1];
    if (!entry) return;

    isWritingPointRef.current = true;
    isExecutingPointHistoryRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      await entry[direction]();
      sourceStack.pop();
      targetStack.push(entry);
      updatePointHistoryCounts(
        `${direction === "undo" ? "Se deshizo" : "Se rehizo"} ${entry.label.toLocaleLowerCase("es")}.`
      );
    } catch (error) {
      setPointsError(
        `No se pudo ${direction === "undo" ? "deshacer" : "rehacer"} ${entry.label.toLocaleLowerCase("es")}: ${error.message}`
      );
    } finally {
      isExecutingPointHistoryRef.current = false;
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  useEffect(() => {
    setExpandedRegionId(activeRegion.id);
  }, [activeRegion.id]);

  useEffect(() => {
    setSelectedMeasurePointIds([]);
    setMoveSelectedPointsTogether(false);
    setBulkMeasureScale(DEFAULT_MODEL_SCALE);
    setBulkMeasurePreviewScale(null);
    setPointPositionPreview({});
    setModelScalePreview({});
    setPointSearch("");
    setPointTaskFilter("all");
    setFocusPointRequest(null);
    setSelectedPointId(null);
    pointHistoryRef.current = {
      treeId: activeTree.id,
      undo: [],
      redo: [],
    };
    setPointHistory({
      undoCount: 0,
      redoCount: 0,
      undoLabel: "",
      redoLabel: "",
      announcement: "",
    });
  }, [activeTree.id]);

  useEffect(() => {
    const scrollAlignment = panoramaScrollAlignmentRef.current;
    panoramaScrollAlignmentRef.current = "selector";
    if (!window.matchMedia("(max-width: 1023px)").matches) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      if (scrollAlignment === "center") {
        panoramaRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }

      const sceneTop = panoramaRef.current?.getBoundingClientRect().top;
      if (sceneTop === undefined) return;

      const targetTop = Math.max(
        0,
        window.scrollY + sceneTop - window.innerHeight * 0.42
      );
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [activeTree.id]);

  useEffect(() => {
    return watchTreeHotspotEditorAccess((canEdit) => {
      setCanEditPoints(canEdit);
      if (!canEdit) {
        setCaptureEnabled(false);
        setSpectatorMode(false);
        setTouchTargetView(false);
        setShowHotspotSignals(true);
        pointHistoryRef.current.undo = [];
        pointHistoryRef.current.redo = [];
        setPointHistory({
          undoCount: 0,
          redoCount: 0,
          undoLabel: "",
          redoLabel: "",
          announcement: "",
        });
      }
    });
  }, []);

  useEffect(() => {
    void refreshTreeAchievementCatalog();
  }, [refreshTreeAchievementCatalog]);

  useEffect(() => watchTreeAchievementProgress(
    (codes) => {
      setUnlockedTreeAchievementCodes(new Set(codes));
      setAchievementProgressLoading(false);
    },
    (error) => {
      setAchievementProgressLoading(false);
      setPointsError(`No se pudo consultar tu progreso de logros: ${error.message}`);
    },
    () => setAchievementProgressLoading(true)
  ), []);

  useEffect(() => {
    let isCurrent = true;
    if (!canEditPoints) {
      setTreeActionProfiles([]);
      setActionProfilesLoading(false);
      setActionProfilesError("");
      return () => {
        isCurrent = false;
      };
    }

    setActionProfilesLoading(true);
    setActionProfilesError("");
    fetchTreeHotspotActionProfiles()
      .then((profiles) => {
        if (isCurrent) setTreeActionProfiles(profiles);
      })
      .catch((error) => {
        if (isCurrent) {
          setActionProfilesError(
            `No se pudieron cargar los perfiles de modelo: ${error.message}`
          );
        }
      })
      .finally(() => {
        if (isCurrent) setActionProfilesLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [canEditPoints]);

  useEffect(() => {
    let isCurrent = true;
    if (!hasRequestedTree) {
      setSavedPointList({ treeId: null, points: [] });
      setSavedRouteList({ treeId: null, routes: [] });
      setPointsLoading(false);
      setPointsError("");
      return () => {
        isCurrent = false;
      };
    }

    setPointsLoading(true);
    setPointsError("");
    Promise.all([
      fetchTreeHotspots(activeTree.id, activeTree.imageNumber),
      fetchTreeHotspotRoutes(activeTree.id, activeTree.imageNumber),
    ])
      .then(([points, routes]) => {
        if (isCurrent) {
          setSavedPointList({ treeId: activeTree.id, points });
          setSavedRouteList({ treeId: activeTree.id, routes });
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setPointsError(`No se pudieron cargar los puntos: ${error.message}`);
        }
      })
      .finally(() => {
        if (isCurrent) setPointsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [activeTree.id, activeTree.imageNumber, hasRequestedTree]);

  const currentPosition = getTreePosition(activeRegion.id, activeTree.id);
  const achievementGlossaryEntries = treeAchievementCatalog.map((achievement) => ({
    ...achievement,
    source_tree_name:
      ALL_TREES.find((tree) => tree.treeId === achievement.source_tree_id)
        ?.treeName ?? null,
  }));
  const earnedTreeAchievementCount = treeAchievementCatalog.filter(
    ({ code }) => unlockedTreeAchievementCodes.has(code)
  ).length;
  const buildTreePath = (nextTreeId) =>
    `/play/trees/${nextTreeId}${window.location.search}`;

  const navigateToTree = (nextTreeId) => {
    navigate(buildTreePath(nextTreeId));
  };

  const selectRegion = (region) => {
    if (expandedRegionId === region.id) {
      setExpandedRegionId(null);
      return;
    }

    setExpandedRegionId(region.id);
    if (activeRegion.id !== region.id) {
      navigateToTree(region.trees[0].id);
    }
  };

  const selectTree = (nextTreeId) => {
    panoramaScrollAlignmentRef.current = "center";
    if (nextTreeId === activeTree.id) {
      if (window.matchMedia("(max-width: 1023px)").matches) {
        requestAnimationFrame(() => {
          panoramaRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        });
      }
      return;
    }

    navigateToTree(nextTreeId);
  };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1280px)");
    const updateDesktopPointEditor = () => setIsDesktopPointEditor(query.matches);
    updateDesktopPointEditor();
    query.addEventListener("change", updateDesktopPointEditor);
    return () => query.removeEventListener("change", updateDesktopPointEditor);
  }, []);

  useEffect(() => {
    if (!selectedPointId) return;
    const details = pointDetailsRefs.current.get(selectedPointId);
    if (!details) return;
    details.scrollIntoView({
      block: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, [selectedPointId, selectedPointFocusRequest]);

  const focusPointInScene = useCallback((point) => {
    setFocusPointRequest({
      treeId: activeTree.id,
      pointId: point.id,
      requestId: ++focusPointRequestIdRef.current,
    });
    panoramaRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });
  }, [activeTree.id]);

  const openAchievementGlossary = () => {
    setIsAchievementGlossaryOpen(true);
    setAchievementNavigationMessage("");
    void refreshTreeAchievementCatalog();
  };

  const selectAchievementReference = (achievement) => {
    const targetTree = ALL_TREES.find(
      (tree) => tree.treeId === achievement.source_tree_id
    );
    if (!targetTree || !achievement.source_hotspot_id) return;

    setIsAchievementGlossaryOpen(false);
    setAchievementNavigationMessage("");
    setPendingAchievementNavigation({
      treeId: targetTree.treeId,
      regionId: targetTree.regionId,
      pointId: achievement.source_hotspot_id,
    });
    setExpandedRegionId(targetTree.regionId);
    if (targetTree.treeId !== activeTree.id) {
      panoramaScrollAlignmentRef.current = "center";
      navigateToTree(targetTree.treeId);
    }
  };

  useEffect(() => {
    if (
      !pendingAchievementNavigation
      || pendingAchievementNavigation.treeId !== activeTree.id
      || savedPointList.treeId !== activeTree.id
    ) {
      return;
    }

    const point = savedPointList.points.find(
      (item) => item.id === pendingAchievementNavigation.pointId
    );
    setPendingAchievementNavigation(null);
    if (!point) {
      setAchievementNavigationMessage(
        "El punto asociado ya no está disponible. Actualizá el catálogo e intentá de nuevo."
      );
      return;
    }

    focusPointInScene(point);
    if (canEditPoints && !spectatorMode) {
      setSelectedPointId(point.id);
      setSelectedPointFocusRequest((current) => current + 1);
      setPointsPanelCollapsed(false);
    }
  }, [
    pendingAchievementNavigation,
    activeTree.id,
    savedPointList,
    focusPointInScene,
    canEditPoints,
    spectatorMode,
  ]);

  const selectPointFromScene = (pointOrId) => {
    const pointId = typeof pointOrId === "string" ? pointOrId : pointOrId?.id;
    if (!pointId || !editorPoints.some((point) => point.id === pointId)) return;
    setPointsPanelCollapsed(false);
    if (!filteredEditorPointEntries.some(({ point }) => point.id === pointId)) {
      setPointSearch("");
      setPointTaskFilter("all");
    }
    setSelectedPointId(pointId);
    setSelectedPointFocusRequest((current) => current + 1);
  };

  const saveCoordinatePoint = async ({ u, v }) => {
    if (!canEditPoints || !captureEnabled || pointsLoading || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const nextOrder = editorPoints.reduce(
        (largestOrder, point) =>
          Math.max(largestOrder, Number(point.display_order) || 0),
        -1
      ) + 1;
      const point = await createTreeHotspot({
        treeId: activeTree.id,
        imageNumber: activeTree.imageNumber,
        u,
        v,
        displayOrder: nextOrder,
        actionType: newPointTask,
        actionData: getTreeHotspotTaskData(newPointTask),
      });
      if (newPointTask === "initial_view") {
        await clearOtherInitialViewTasks(point.id);
      }
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: [
          ...(current.treeId === activeTree.id ? current.points : []),
          point,
        ],
      }));
    } catch (error) {
      const isPermissionError =
        error.code === "42501"
        || /row-level security|permission denied/i.test(error.message ?? "");
      setPointsError(
        isPermissionError
          ? "Tu cuenta no está autorizada para guardar puntos. Agregala a tree_hotspot_editors en Supabase."
          : `No se pudo guardar el punto: ${error.message}`
      );
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const saveHotspotPosition = async (
    pointId,
    position,
    groupPositions = null
  ) => {
    if (!canEditPoints || isWritingPointRef.current) return false;
    const requestedPositions =
      Array.isArray(groupPositions) && groupPositions.length > 1
        ? groupPositions
        : [{ id: pointId, u: position.u, v: position.v }];
    const previousById = new Map(
      savedEditorPoints
        .filter((point) =>
          requestedPositions.some((target) => target.id === point.id)
        )
        .map((point) => [
          point.id,
          { u: Number(point.u), v: Number(point.v) },
        ])
    );
    if (
      !previousById.has(pointId)
      || previousById.size !== requestedPositions.length
    ) {
      return false;
    }

    const treeId = activeTree.id;
    const nextPositions = requestedPositions.map((target) => ({
      id: target.id,
      u: Number(target.u.toFixed(6)),
      v: Number(target.v.toFixed(6)),
    }));
    const previousPositions = nextPositions.map((target) => ({
      id: target.id,
      ...previousById.get(target.id),
    }));
    const changedNextPositions = nextPositions.filter((target) => {
      const previous = previousById.get(target.id);
      return previous.u !== target.u || previous.v !== target.v;
    });
    if (changedNextPositions.length === 0) return true;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const persistPositions = async (targetPositions, rollbackPositions) => {
        const rollbackById = new Map(
          rollbackPositions.map((target) => [target.id, target])
        );
        const updatedPoints = [];
        try {
          for (const target of targetPositions) {
            updatedPoints.push(
              await updateTreeHotspotPosition(
                target.id,
                target.u,
                target.v
              )
            );
          }
        } catch (error) {
          const rollbackErrors = [];
          for (const updatedPoint of updatedPoints.reverse()) {
            const rollbackPosition = rollbackById.get(updatedPoint.id);
            if (!rollbackPosition) continue;
            try {
              await updateTreeHotspotPosition(
                updatedPoint.id,
                rollbackPosition.u,
                rollbackPosition.v
              );
            } catch (rollbackError) {
              rollbackErrors.push(rollbackError.message);
            }
          }
          if (rollbackErrors.length > 0) {
            throw new Error(
              `${error.message}. No se pudieron revertir todos los puntos: ${rollbackErrors.join("; ")}`
            );
          }
          throw error;
        }

        const updatedById = new Map(
          updatedPoints.map((updatedPoint) => [
            updatedPoint.id,
            updatedPoint,
          ])
        );
        setSavedPointList((current) =>
          current.treeId !== treeId
            ? current
            : {
              treeId,
              points: current.points.map((point) =>
                updatedById.get(point.id) ?? point
              ),
            }
        );
      };

      await persistPositions(changedNextPositions, previousPositions);
      if (changedNextPositions.length > 0) {
        recordPointHistory({
          label: changedNextPositions.length > 1
            ? `Movimiento de grupo (${changedNextPositions.length} puntos)`
            : "Movimiento de punto",
          undo: () => persistPositions(previousPositions, nextPositions),
          redo: () => persistPositions(nextPositions, previousPositions),
        }, treeId);
      }
      return true;
    } catch (error) {
      setPointsError(
        changedNextPositions.length > 1
          ? `No se pudo mover el grupo: ${error.message}`
          : `No se pudo mover el punto: ${error.message}`
      );
      return false;
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changePointTask = async (pointId, actionType) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      if (actionType === "initial_view") {
        await clearOtherInitialViewTasks(pointId);
      }
      const currentPoint = editorPoints.find((point) => point.id === pointId);
      const actionData = getActionDataForTaskChange(currentPoint, actionType);
      const updatedPoint = await updateTreeHotspotAction(
        pointId,
        actionType,
        actionData
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map((point) =>
          point.id === pointId ? updatedPoint : point
        ),
      }));
      if (currentPoint?.action_type !== actionType) {
        setSelectedMeasurePointIds((current) =>
          current.filter((selectedId) => selectedId !== pointId)
        );
        setBulkMeasurePreviewScale(null);
      }
    } catch (error) {
      const isPermissionError =
        error.code === "42501"
        || /row-level security|permission denied/i.test(error.message ?? "");
      setPointsError(
        isPermissionError
          ? "Tu cuenta no está autorizada para asignar tareas a estos puntos."
          : `No se pudo actualizar la tarea: ${error.message}`
      );
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const toggleMeasurePoint = (point, selected) => {
    const config = getModelMeasureConfig(point.action_type);
    setBulkMeasurePreviewScale(null);

    if (selected) {
      if (!selectedMeasurePointIds.length && config) {
        const configuredScale = Number(
          point.action_data?.[config.property] ?? DEFAULT_MODEL_SCALE
        );
        setBulkMeasureScale(
          Math.min(config.max, Math.max(config.min, configuredScale))
        );
      }
      if (!selectedMeasurePointIds.length && point.action_type === "model_raven") {
        const configuredRadius = Number(
          point.action_data?.orbitRadiusScale
            ?? TREE_RAVEN_ORBIT_RADIUS_CONFIG.defaultScale
        );
        setBulkRavenOrbitRadiusBase(
          Math.min(
            TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale,
            Math.max(
              TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale,
              configuredRadius
            )
          )
        );
      }
      setSelectedMeasurePointIds((current) =>
        current.includes(point.id) ? current : [...current, point.id]
      );
      return;
    }

    setSelectedMeasurePointIds((current) =>
      current.filter((pointId) => pointId !== point.id)
    );
    if (selectedMeasurePointIds.length <= 2) {
      setMoveSelectedPointsTogether(false);
    }
  };

  const applyMeasureToSelectedPoints = async (
    targetScale = bulkMeasureScale
  ) => {
    const pointsToUpdate = selectedMeasureConfig
      ? savedEditorPoints.filter(
        (point) =>
          point.action_type === selectedMeasureType
          && selectedMeasurePointIds.includes(point.id)
          && Number(
            point.action_data?.[selectedMeasureConfig.property]
              ?? DEFAULT_MODEL_SCALE
          ) !== Number(targetScale)
      )
      : [];
    if (
      !canEditPoints
      || isWritingPointRef.current
      || pointsToUpdate.length === 0
    ) {
      setBulkMeasurePreviewScale(null);
      return;
    }

    setBulkMeasureScale(Number(targetScale));
    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    let updatedCount = 0;
    try {
      for (const point of pointsToUpdate) {
        const updatedPoint = await updateTreeHotspotAction(
          point.id,
          point.action_type,
          {
            ...(point.action_data ?? {}),
            [selectedMeasureConfig.property]: Number(targetScale),
          }
        );
        updatedCount += 1;
        setSavedPointList((current) => ({
          treeId: activeTree.id,
          points: (current.treeId === activeTree.id ? current.points : []).map(
            (savedPoint) =>
              savedPoint.id === point.id ? updatedPoint : savedPoint
          ),
        }));
      }
    } catch (error) {
      setPointsError(
        updatedCount
          ? `Se actualizó el tamaño de ${updatedCount} de ${pointsToUpdate.length} puntos. Falló el siguiente: ${error.message}`
          : `No se pudo aplicar el tamaño: ${error.message}`
      );
    } finally {
      setBulkMeasurePreviewScale(null);
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const applyTaskToSelectedPoints = async (actionType) => {
    const pointsToUpdate = savedEditorPoints.filter(
      (point) =>
        (point.action_type ?? "unassigned") === selectedMeasureType
        && selectedMeasurePointIds.includes(point.id)
    );
    if (
      !canEditPoints
      || isWritingPointRef.current
      || pointsToUpdate.length === 0
      || pointsToUpdate.every((point) => point.action_type === actionType)
      || (actionType === "initial_view" && pointsToUpdate.length > 1)
    ) {
      return;
    }

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      if (actionType === "initial_view") {
        await clearOtherInitialViewTasks(pointsToUpdate[0].id);
      }

      const results = await Promise.allSettled(
        pointsToUpdate.map((point) =>
          updateTreeHotspotAction(
            point.id,
            actionType,
            getActionDataForTaskChange(point, actionType)
          )
        )
      );
      const updatedPoints = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);
      if (updatedPoints.length > 0) {
        const measureConfig = getModelMeasureConfig(actionType);
        if (measureConfig) {
          const configuredScale = Number(
            updatedPoints[0].action_data?.[measureConfig.property]
              ?? DEFAULT_MODEL_SCALE
          );
          setBulkMeasureScale(
            Math.min(
              measureConfig.max,
              Math.max(measureConfig.min, configuredScale)
            )
          );
        }
        if (actionType === "model_raven") {
          setBulkRavenOrbitRadiusBase(
            Number(
              updatedPoints[0].action_data?.orbitRadiusScale
                ?? TREE_RAVEN_ORBIT_RADIUS_CONFIG.defaultScale
            )
          );
        }
        const updatedIds = new Set(updatedPoints.map((point) => point.id));
        setSavedPointList((current) => ({
          treeId: activeTree.id,
          points: (current.treeId === activeTree.id ? current.points : []).map(
            (point) => updatedIds.has(point.id)
              ? updatedPoints.find((updatedPoint) => updatedPoint.id === point.id)
              : point
          ),
        }));
      }

      const failures = results.filter((result) => result.status === "rejected");
      if (failures.length > 0) {
        setSelectedMeasurePointIds(
          updatedPoints.map((point) => point.id)
        );
        const firstError = failures[0].reason?.message ?? "Error desconocido";
        setPointsError(
          `Se cambió la tarea de ${updatedPoints.length} de ${pointsToUpdate.length} puntos. Falló el siguiente: ${firstError}`
        );
      }
    } catch (error) {
      setPointsError(`No se pudieron preparar los cambios por lote: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const applyRavenFlightPatternToSelected = async () => {
    const pointsToUpdate = savedEditorPoints.filter(
      (point) =>
        point.action_type === "model_raven"
        && selectedMeasurePointIds.includes(point.id)
    );
    if (
      !canEditPoints
      || isWritingPointRef.current
      || pointsToUpdate.length === 0
    ) {
      return;
    }

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const results = await Promise.allSettled(
        pointsToUpdate.map((point) =>
          updateTreeHotspotAction(point.id, point.action_type, {
            ...(point.action_data ?? {}),
            flightPattern: bulkRavenFlightPattern,
          })
        )
      );
      const updatedPoints = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);
      if (updatedPoints.length > 0) {
        const updatedById = new Map(
          updatedPoints.map((point) => [point.id, point])
        );
        setSavedPointList((current) => ({
          treeId: activeTree.id,
          points: (current.treeId === activeTree.id ? current.points : []).map(
            (point) => updatedById.get(point.id) ?? point
          ),
        }));
      }

      const failures = results.filter((result) => result.status === "rejected");
      if (failures.length > 0) {
        const firstError = failures[0].reason?.message ?? "Error desconocido";
        setPointsError(
          `Se asignó el patrón a ${updatedPoints.length} de ${pointsToUpdate.length} cuervos. Falló el siguiente: ${firstError}`
        );
      }
    } catch (error) {
      setPointsError(`No se pudo asignar el patrón de vuelo: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const randomizeSelectedRavens = async (
    speedRange = bulkRavenSpeedRange
  ) => {
    const pointsToUpdate = savedEditorPoints.filter(
      (point) =>
        point.action_type === "model_raven"
        && point.action_type === selectedMeasureType
        && selectedMeasurePointIds.includes(point.id)
    );
    if (
      !canEditPoints
      || isWritingPointRef.current
      || pointsToUpdate.length === 0
    ) {
      return;
    }

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    const scaleConfig = {
      min: MIN_RAVEN_SCALE,
      max: MAX_RAVEN_SCALE,
      step: RAVEN_SCALE_STEP,
    };
    const speedConfig = {
      min: MIN_RAVEN_FLIGHT_SPEED,
      max: MAX_RAVEN_FLIGHT_SPEED,
      step: RAVEN_FLIGHT_SPEED_STEP,
    };
    const radiusConfig = {
      min: TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale,
      max: TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale,
      step: TREE_RAVEN_ORBIT_RADIUS_CONFIG.stepScale,
    };
    const scaleMin = Math.max(
      MIN_RAVEN_SCALE,
      bulkMeasureScale - bulkRavenScaleVariation
    );
    const scaleMax = Math.min(
      MAX_RAVEN_SCALE,
      bulkMeasureScale + bulkRavenScaleVariation
    );
    const randomizedScales = getRandomizedValues(
      getSteppedValuesInRange(scaleMin, scaleMax, scaleConfig),
      pointsToUpdate.length
    );
    const randomizedSpeeds = getRandomizedValues(
      getSteppedValuesInRange(
        speedRange.min,
        speedRange.max,
        speedConfig
      ),
      pointsToUpdate.length
    );
    const randomizedOrbitRadii = getRandomizedValues(
      getSteppedValuesInRange(
        Math.max(
          radiusConfig.min,
          bulkRavenOrbitRadiusBase - bulkRavenOrbitRadiusVariation
        ),
        Math.min(
          radiusConfig.max,
          bulkRavenOrbitRadiusBase + bulkRavenOrbitRadiusVariation
        ),
        radiusConfig
      ),
      pointsToUpdate.length
    );
    const randomizedDirections = getRandomizedValues(
      [-1, 1],
      pointsToUpdate.length
    );
    const randomizedPatterns = getRandomizedValues(
      TREE_RAVEN_FLIGHT_PATTERNS
        .filter((pattern) => pattern.id !== "route")
        .map((pattern) => pattern.id),
      pointsToUpdate.length
    );

    try {
      const results = await Promise.allSettled(
        pointsToUpdate.map((point, index) =>
          updateTreeHotspotAction(point.id, point.action_type, {
            ...(point.action_data ?? {}),
            scale: randomizedScales[index],
            orbitRadiusScale: randomizedOrbitRadii[index],
            flightSpeed: randomizedSpeeds[index],
            orbitDirection: randomizedDirections[index],
            flightPattern: randomizedPatterns[index],
          })
        )
      );
      const updatedPoints = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);
      if (updatedPoints.length > 0) {
        const updatedById = new Map(
          updatedPoints.map((point) => [point.id, point])
        );
        setSavedPointList((current) => ({
          treeId: activeTree.id,
          points: (current.treeId === activeTree.id ? current.points : []).map(
            (point) => updatedById.get(point.id) ?? point
          ),
        }));
      }

      const failures = results.filter((result) => result.status === "rejected");
      if (failures.length > 0) {
        const firstError = failures[0].reason?.message ?? "Error desconocido";
        setPointsError(
          `Se sortearon ${updatedPoints.length} de ${pointsToUpdate.length} cuervos. Falló el siguiente: ${firstError}`
        );
      }
    } catch (error) {
      setPointsError(`No se pudo sortear la variedad de los cuervos: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changePointAchievement = async (point, achievementCode) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    const keepsModel = point.action_type.startsWith("model_");
    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const actionData = { ...(point.action_data ?? {}) };
      if (achievementCode) {
        actionData.achievement_code = achievementCode;
      } else {
        delete actionData.achievement_code;
      }
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        keepsModel ? point.action_type : "achievement",
        actionData
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo vincular el logro al punto: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const addTreeAchievement = async () => {
    if (!canEditPoints || isCreatingAchievement) return;
    const title = newAchievementTitle.trim();
    const icon = newAchievementIcon.trim();
    if (!title || !icon) {
      setPointsError("Cada logro del catálogo necesita un título y un ícono.");
      return;
    }

    setIsCreatingAchievement(true);
    setPointsError("");
    try {
      const achievement = await createTreeAchievement({ title, icon });
      setTreeAchievementCatalog((current) =>
        [...current, achievement].sort((a, b) =>
          a.title.localeCompare(b.title, "es")
        )
      );
      setNewAchievementTitle("");
      setNewAchievementIcon("🌳");
      setIsAchievementIconPickerOpen(false);
    } catch (error) {
      setPointsError(`No se pudo crear el logro: ${error.message}`);
    } finally {
      setIsCreatingAchievement(false);
    }
  };

  const displayAchievementPrompt = useCallback((hotspot) => {
    const achievementCode = hotspot.action_data?.achievement_code;
    const alreadyUnlocked =
      achievementCode && unlockedTreeAchievementCodes.has(achievementCode);
    const achievement = treeAchievementCatalog.find(
      (item) => item.code === achievementCode
    ) ?? null;
    setAchievementPrompt({
      hotspot,
      achievement,
      status: achievement
        ? alreadyUnlocked ? "already" : "confirm"
        : "unavailable",
      error: "",
    });
  }, [treeAchievementCatalog, unlockedTreeAchievementCodes]);

  const requestAchievement = (hotspot) => {
    if (treeAchievementCatalogLoading || achievementProgressLoading) {
      setPendingAchievementHotspot(hotspot);
      return;
    }
    displayAchievementPrompt(hotspot);
  };

  useEffect(() => {
    if (
      !pendingAchievementHotspot
      || treeAchievementCatalogLoading
      || achievementProgressLoading
    ) {
      return;
    }

    const hotspot = pendingAchievementHotspot;
    setPendingAchievementHotspot(null);
    displayAchievementPrompt(hotspot);
  }, [
    pendingAchievementHotspot,
    treeAchievementCatalogLoading,
    achievementProgressLoading,
    displayAchievementPrompt,
  ]);

  const closeAchievementPrompt = () => setAchievementPrompt(null);

  const acceptAchievement = async () => {
    const hotspot = achievementPrompt?.hotspot;
    if (!hotspot || achievementPrompt.status === "saving") return;

    setAchievementPrompt((current) => ({ ...current, status: "saving", error: "" }));
    try {
      const result = await awardTreeHotspotAchievement(hotspot.id);
      if (result.achievementCode) {
        setUnlockedTreeAchievementCodes((current) => {
          const next = new Set(current);
          next.add(result.achievementCode);
          return next;
        });
      }
      setAchievementPrompt((current) => ({
        ...current,
        status: result.alreadyUnlocked ? "already" : "awarded",
      }));
    } catch (error) {
      const message = /authentication required/i.test(error.message ?? "")
        ? "Iniciá sesión con Google para guardar logros en tu perfil."
        : `No se pudo guardar el logro: ${error.message}`;
      setAchievementPrompt((current) => ({
        ...current,
        status: "error",
        error: message,
      }));
    }
  };

  const changeRavenScale = async (point, scale) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          scale,
        }
      );
      if (selectedMeasurePointIds.includes(point.id)) {
        setBulkMeasureScale(
          Math.min(MAX_RAVEN_SCALE, Math.max(MIN_RAVEN_SCALE, Number(scale)))
        );
      }
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el tamaño del cuervo: ${error.message}`);
    } finally {
      setRavenScalePreview((current) => {
        const next = { ...current };
        delete next[point.id];
        return next;
      });
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeRavenFlightSpeed = async (point, flightSpeed) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          flightSpeed,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar la velocidad del cuervo: ${error.message}`);
    } finally {
      setRavenFlightSpeedPreview((current) => {
        const next = { ...current };
        delete next[point.id];
        return next;
      });
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeRavenOrbitRadius = async (point, orbitRadiusScale) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          orbitRadiusScale,
        }
      );
      if (selectedMeasurePointIds.includes(point.id)) {
        setBulkRavenOrbitRadiusBase(
          Math.min(
            TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale,
            Math.max(
              TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale,
              Number(orbitRadiusScale)
            )
          )
        );
      }
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el radio de giro del cuervo: ${error.message}`);
    } finally {
      setRavenOrbitRadiusPreview((current) => {
        const next = { ...current };
        delete next[point.id];
        return next;
      });
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeRavenOrbitDirection = async (point, orbitDirection) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          orbitDirection,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el sentido de órbita del cuervo: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeRavenFlightPattern = async (point, flightPattern) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          flightPattern,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(
        `No se pudo guardar el patrón de vuelo del cuervo: ${error.message}`
      );
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeAntTrailSetting = async (
    point,
    setting,
    value,
    setPreview,
    label
  ) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          [setting]: value,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar ${label} de las hormigas: ${error.message}`);
    } finally {
      setPreview((current) => {
        const next = { ...current };
        delete next[point.id];
        return next;
      });
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeAntTrailCount = (point, antCount) =>
    changeAntTrailSetting(
      point,
      "antCount",
      antCount,
      setAntCountPreview,
      "la cantidad"
    );

  const changeAntTrailScale = (point, antScale) =>
    changeAntTrailSetting(
      point,
      "antScale",
      antScale,
      setAntScalePreview,
      "el tamaño"
    );

  const changeAntTrailSpeed = (point, antSpeed) =>
    changeAntTrailSetting(
      point,
      "antSpeed",
      antSpeed,
      setAntSpeedPreview,
      "la velocidad"
    );

  const setModelRotationPreviewValue = (pointId, key, value) => {
    setModelRotationPreview((current) => ({
      ...current,
      [pointId]: { ...(current[pointId] ?? {}), [key]: value },
    }));
  };

  const clearModelRotationPreviewValue = (pointId, key) => {
    setModelRotationPreview((current) => {
      const pointPreview = current[pointId];
      if (!pointPreview) return current;
      const nextPointPreview = { ...pointPreview };
      delete nextPointPreview[key];
      if (Object.keys(nextPointPreview).length === 0) {
        const next = { ...current };
        delete next[pointId];
        return next;
      }
      return { ...current, [pointId]: nextPointPreview };
    });
  };

  const clearAnimationDelayPreview = (pointId) => {
    setAnimationDelayPreview((current) => {
      const next = { ...current };
      delete next[pointId];
      return next;
    });
  };

  const setPointLongitudePreview = (pointId, longitudeDeg) => {
    const boundedDegrees = Math.min(
      POINT_LONGITUDE_MAX_DEG,
      Math.max(POINT_LONGITUDE_MIN_DEG, Number(longitudeDeg) || 0)
    );
    const u = Number(
      (boundedDegrees / POINT_LONGITUDE_MAX_DEG).toFixed(6)
    );
    setPointPositionPreview((current) => ({ ...current, [pointId]: u }));
  };

  const clearPointPositionPreview = (pointId) => {
    setPointPositionPreview((current) => {
      if (current[pointId] === undefined) return current;
      const next = { ...current };
      delete next[pointId];
      return next;
    });
  };

  const changePointLongitude = async (point, longitudeDeg) => {
    if (!canEditPoints || isWritingPointRef.current) return;
    const savedPoint = savedEditorPoints.find((item) => item.id === point.id);
    if (!savedPoint) {
      clearPointPositionPreview(point.id);
      return;
    }
    const boundedDegrees = Math.min(
      POINT_LONGITUDE_MAX_DEG,
      Math.max(POINT_LONGITUDE_MIN_DEG, Number(longitudeDeg) || 0)
    );
    const currentLongitudeDeg = getPointLongitudeDegrees(savedPoint.u);
    if (Math.abs(currentLongitudeDeg - boundedDegrees) < 0.0001) {
      clearPointPositionPreview(point.id);
      return;
    }
    const nextU = Number(
      (boundedDegrees / POINT_LONGITUDE_MAX_DEG).toFixed(6)
    );
    try {
      await saveHotspotPosition(point.id, {
        u: nextU,
        v: Number(savedPoint.v),
      });
    } finally {
      clearPointPositionPreview(point.id);
    }
  };

  const changeModelRotation = async (point, rotationKey, rotationDeg) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          [rotationKey]: rotationDeg,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar la orientación del modelo: ${error.message}`);
    } finally {
      clearModelRotationPreviewValue(point.id, rotationKey);
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changePointAnimationStart = async (point, animationStart) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          animationStart,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el inicio de la animación: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changePointAnimationDelay = async (point, animationDelayMs) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          animationDelayMs,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el retraso de la animación: ${error.message}`);
    } finally {
      clearAnimationDelayPreview(point.id);
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const togglePointAnimationTrigger = async (point, targetId, enabled) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    const currentIds = getTreeHotspotTriggerIds(point.action_data);
    const nextIds = enabled
      ? Array.from(new Set([...currentIds, targetId]))
      : currentIds.filter((id) => id !== targetId);
    const nextActionData = { ...(point.action_data ?? {}) };
    if (nextIds.length > 0) {
      nextActionData.triggerHotspotIds = nextIds;
    } else {
      delete nextActionData.triggerHotspotIds;
    }

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        nextActionData
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(
        `No se pudo guardar qué animaciones inicia este punto: ${error.message}`
      );
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const clearModelActionPreviews = (pointId) => {
    const previewSetters = [
      setRavenScalePreview,
      setRavenFlightSpeedPreview,
      setRavenOrbitRadiusPreview,
      setAntCountPreview,
      setAntScalePreview,
      setAntSpeedPreview,
      setLadybugScalePreview,
      setModelScalePreview,
      setModelRotationPreview,
      setAnimationDelayPreview,
    ];
    previewSetters.forEach((setPreview) => {
      setPreview((current) => {
        if (current[pointId] === undefined) return current;
        const next = { ...current };
        delete next[pointId];
        return next;
      });
    });
  };

  const saveModelActionProfile = async (point) => {
    if (!canEditPoints || isWritingPointRef.current) return;
    const name = (actionProfileNameDrafts[point.id] ?? "").trim();
    const actionData = getTreeHotspotActionProfileData(
      point.action_type,
      point.action_data
    );
    if (!name || !actionData) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setActionProfilesError("");
    try {
      const profile = await saveTreeHotspotActionProfile({
        actionType: point.action_type,
        name,
        actionData,
      });
      setTreeActionProfiles((current) => [
        profile,
        ...current.filter(
          (item) =>
            item.id !== profile.id
            && !(
              item.action_type === profile.action_type
              && item.name === profile.name
            )
        ),
      ]);
      setSelectedActionProfileIds((current) => ({
        ...current,
        [point.id]: profile.id,
      }));
      setActionProfileNameDrafts((current) => ({
        ...current,
        [point.id]: "",
      }));
    } catch (error) {
      setActionProfilesError(
        `No se pudo guardar el perfil: ${error.message}`
      );
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const applyModelActionProfile = async (point) => {
    if (!canEditPoints || isWritingPointRef.current) return;
    const profile = treeActionProfiles.find(
      (item) =>
        item.id === selectedActionProfileIds[point.id]
        && item.action_type === point.action_type
    );
    if (!profile) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setActionProfilesError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          ...(profile.action_data ?? {}),
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) =>
            savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
      clearModelActionPreviews(point.id);
    } catch (error) {
      setActionProfilesError(
        `No se pudo aplicar el perfil: ${error.message}`
      );
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const clearModelScalePreview = (pointId) => {
    setModelScalePreview((current) => {
      if (current[pointId] === undefined) return current;
      const next = { ...current };
      delete next[pointId];
      return next;
    });
  };

  const changeModelScale = async (point, scale) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          scale,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el tamaño del elemento: ${error.message}`);
    } finally {
      clearModelScalePreview(point.id);
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeLadybugScale = async (point, scale) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          scale,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el tamaño de la mariquita: ${error.message}`);
    } finally {
      setLadybugScalePreview((current) => {
        const next = { ...current };
        delete next[point.id];
        return next;
      });
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changeTapTargetScale = async (point, tapTargetScale) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          tapTargetScale,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el área táctil del punto: ${error.message}`);
    } finally {
      setTapTargetScalePreview((current) => {
        const next = { ...current };
        delete next[point.id];
        return next;
      });
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const savePointExplorationFact = async (point, draft) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    const achievementEs = draft.achievementEs.trim();
    const achievementEn = draft.achievementEn.trim();
    const explorationTitle = draft.explorationTitle.trim();
    const explorationEs = draft.explorationEs.trim();
    const explorationEn = draft.explorationEn.trim();
    const actionData = { ...(point.action_data ?? {}) };
    if (achievementEs || achievementEn) {
      actionData.achievementFact = {
        es: achievementEs,
        en: achievementEn,
      };
    } else {
      delete actionData.achievementFact;
    }
    if (explorationEs || explorationEn) {
      actionData.explorationFact = {
        title: explorationTitle,
        es: explorationEs,
        en: explorationEn,
      };
    } else {
      delete actionData.explorationFact;
    }

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotActionService(
        point.id,
        point.action_type,
        actionData
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) =>
            savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudieron guardar los textos: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changePointIndicator = async (point, indicator) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          indicator,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) =>
            savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el indicador del punto: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const changePointIndicatorState = async (point, indicatorState) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        point.action_type,
        {
          ...(point.action_data ?? {}),
          indicatorState,
        }
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) =>
            savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo guardar el estado visual del punto: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const clearOtherInitialViewTasks = async (pointId) => {
    const previousInitialViews = editorPoints.filter(
      (point) =>
        point.id !== pointId && point.action_type === "initial_view"
    );

    for (const point of previousInitialViews) {
      const updatedPoint = await updateTreeHotspotAction(
        point.id,
        "unassigned",
        getTreeHotspotTaskData("unassigned")
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) =>
            savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    }
  };

  const changePointRoute = async (
    fromHotspotId,
    toHotspotId,
    durationMs = DEFAULT_ROUTE_DURATION_MS,
    curvature = DEFAULT_ROUTE_CURVATURE,
    activateDestinationOnArrival = false,
    loopSequence = false
  ) => {
    if (!canEditPoints || pointsLoading || isWritingPointRef.current) return;

    const existingRoute = routesByStartId.get(fromHotspotId);
    if (!toHotspotId && !existingRoute) return;
    if (
      existingRoute?.to_hotspot_id === toHotspotId
      && Number(existingRoute.duration_ms) === Number(durationMs)
      && Number(existingRoute.curvature ?? DEFAULT_ROUTE_CURVATURE)
        === Number(curvature)
      && (existingRoute.activate_destination_on_arrival === true)
        === (activateDestinationOnArrival === true)
      && (existingRoute.loop_sequence === true) === (loopSequence === true)
    ) {
      return;
    }

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      if (!toHotspotId) {
        await deleteTreeHotspotRoute(existingRoute.id);
        setSavedRouteList((current) => ({
          treeId: activeTree.id,
          routes: (current.treeId === activeTree.id ? current.routes : [])
            .filter((route) => route.id !== existingRoute.id),
        }));
      } else {
        const route = await saveTreeHotspotRoute({
          treeId: activeTree.id,
          imageNumber: activeTree.imageNumber,
          fromHotspotId,
          toHotspotId,
          durationMs: Number(durationMs),
          curvature: Number(curvature),
          activateDestinationOnArrival,
          loopSequence,
        });
        setSavedRouteList((current) => ({
          treeId: activeTree.id,
          routes: [
            ...(current.treeId === activeTree.id ? current.routes : [])
              .filter((item) => item.from_hotspot_id !== fromHotspotId),
            route,
          ],
        }));
      }
    } catch (error) {
      setPointsError(`No se pudo guardar el recorrido: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const commitRouteSpeed = (pointId, route, durationMs) => {
    setRouteDurationPreview((current) => {
      const next = { ...current };
      delete next[route.id];
      return next;
    });
    void changePointRoute(
      pointId,
      route.to_hotspot_id,
      durationMs,
      Number(route.curvature ?? DEFAULT_ROUTE_CURVATURE),
      route.activate_destination_on_arrival === true,
      route.loop_sequence === true
    );
  };

  const commitRouteCurvature = (pointId, route, curvature) => {
    setRouteCurvaturePreview((current) => {
      const next = { ...current };
      delete next[route.id];
      return next;
    });
    void changePointRoute(
      pointId,
      route.to_hotspot_id,
      Number(route.duration_ms ?? DEFAULT_ROUTE_DURATION_MS),
      curvature,
      route.activate_destination_on_arrival === true,
      route.loop_sequence === true
    );
  };

  const removePointRoute = async (route) => {
    if (!canEditPoints || isWritingPointRef.current) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      await deleteTreeHotspotRoute(route.id);
      setSavedRouteList((current) => ({
        treeId: activeTree.id,
        routes: (current.treeId === activeTree.id ? current.routes : [])
          .filter((item) => item.id !== route.id),
      }));
    } catch (error) {
      setPointsError(`No se pudo eliminar el recorrido: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const removePoint = async (point) => {
    if (!canEditPoints || pointsLoading || isWritingPointRef.current) return;

    const treeId = activeTree.id;
    const pointSnapshot = {
      ...point,
      action_data: { ...(point.action_data ?? {}) },
    };
    const connectedRoutes = editorRoutes.filter(
      (route) =>
        route.from_hotspot_id === point.id
        || route.to_hotspot_id === point.id
    );
    const deleteSnapshot = async () => {
      await deleteTreeHotspot(pointSnapshot.id);
      setBulkMeasurePreviewScale(null);
      setSelectedMeasurePointIds((current) =>
        current.filter((selectedId) => selectedId !== pointSnapshot.id)
      );
      setSelectedPointId((current) =>
        current === pointSnapshot.id ? null : current
      );
      setSavedPointList((current) =>
        current.treeId !== treeId
          ? current
          : {
            treeId,
            points: current.points.filter(
              (item) => item.id !== pointSnapshot.id
            ),
          }
      );
      setSavedRouteList((current) =>
        current.treeId !== treeId
          ? current
          : {
            treeId,
            routes: current.routes.filter(
              (route) =>
                route.from_hotspot_id !== pointSnapshot.id
                && route.to_hotspot_id !== pointSnapshot.id
            ),
          }
      );
    };
    const restoreSnapshot = async () => {
      const restoredPoint = await restoreTreeHotspot(pointSnapshot);
      const restoredRoutes = [];
      try {
        for (const route of connectedRoutes) {
          restoredRoutes.push(await saveTreeHotspotRoute({
            treeId: route.tree_id,
            imageNumber: route.image_number,
            fromHotspotId: route.from_hotspot_id,
            toHotspotId: route.to_hotspot_id,
            durationMs: route.duration_ms,
            curvature: route.curvature,
            activateDestinationOnArrival:
              route.activate_destination_on_arrival === true,
            loopSequence: route.loop_sequence === true,
          }));
        }
      } catch (error) {
        try {
          await deleteTreeHotspot(pointSnapshot.id);
        } catch (rollbackError) {
          throw new Error(
            `${error.message}. Tampoco se pudo revertir la restauración incompleta: ${rollbackError.message}`
          );
        }
        throw error;
      }

      setSavedPointList((current) => {
        if (current.treeId !== treeId) return current;
        const points = [
          ...current.points.filter((item) => item.id !== restoredPoint.id),
          restoredPoint,
        ];
        return {
          treeId,
          points: points.sort(
            (left, right) =>
              Number(left.display_order) - Number(right.display_order)
              || String(left.created_at).localeCompare(String(right.created_at))
          ),
        };
      });
      setSavedRouteList((current) => {
        if (current.treeId !== treeId) return current;
        return {
          treeId,
          routes: [
            ...current.routes.filter(
              (existingRoute) => !restoredRoutes.some(
                (restoredRoute) =>
                  restoredRoute.from_hotspot_id
                  === existingRoute.from_hotspot_id
              )
            ),
            ...restoredRoutes,
          ],
        };
      });
    };

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      await deleteSnapshot();
      recordPointHistory({
        label: "Eliminación de punto",
        undo: restoreSnapshot,
        redo: deleteSnapshot,
      }, treeId);
    } catch (error) {
      setPointsError(`No se pudo eliminar el punto: ${error.message}`);
    } finally {
      isWritingPointRef.current = false;
      setIsWritingPoint(false);
    }
  };

  const moveTree = (direction) => {
    const nextPosition =
      (currentPosition + direction + ALL_TREES.length) % ALL_TREES.length;
    panoramaScrollAlignmentRef.current = "center";
    navigateToTree(ALL_TREES[nextPosition].treeId);
  };

  if (!requestedTree) {
    return (
      <main className="mx-auto flex min-h-[60svh] flex-col items-center justify-center px-4 text-center text-white">
        <h1 className="text-2xl font-bold">No encontramos ese árbol</h1>
        <p className="mt-2 text-sm text-white/65">
          Revisá el enlace o volvé al catálogo.
        </p>
        <Link className="mt-4 text-emerald-200 underline" to="/play/trees">
          Ver todos los árboles
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-screen-2xl flex-col gap-2 px-3 pb-24 pt-3 sm:gap-4 sm:px-5 sm:pt-4">
      <h1 className="sr-only sm:hidden">Árboles del mundo</h1>
      <header className="hidden text-white sm:block">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200/70">
          Guía interactiva · 360°
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Árboles del mundo</h1>
            <p className="mt-1 text-sm text-white/65">
              Elegí una región y recorré sus especies.
            </p>
          </div>
          <p className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">
            Parada {currentPosition + 1} de {TREE_COUNT}
          </p>
        </div>
      </header>

      <div
        className={`grid min-w-0 gap-2 lg:gap-3 ${
          treeNavigationCollapsed
            ? ""
            : "lg:grid-cols-[minmax(15rem,0.28fr)_minmax(0,1fr)]"
        }`}
      >
        <aside
          id="tree-region-menu"
          hidden={treeNavigationCollapsed}
          className="order-1 min-w-0 lg:order-1"
        >
          <section
            aria-label="Explorar árboles por región"
            className="tree-region-menu rounded-2xl border border-white/10 bg-slate-950/45 p-2 text-white"
          >
            <header className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-100/85">
                Explorar por región
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-expanded={!treeNavigationCollapsed}
                  aria-controls="tree-region-menu"
                  aria-label="Plegar menú de árboles"
                  title="Plegar menú de árboles"
                  onClick={() => setTreeNavigationCollapsed(true)}
                  className="grid min-h-10 min-w-10 place-items-center rounded-lg border border-white/10 text-base text-white/65 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
                >
                  ‹
                </button>
                {COLOR_VIDEO_TREE_COUNT > 0 && (
                  <span
                    title="Los árboles marcados tienen video de color"
                    className="rounded-full border border-cyan-200/30 bg-cyan-200/10 px-2 py-1 text-[10px] text-cyan-100"
                  >
                    ▶ {COLOR_VIDEO_TREE_COUNT} con video
                  </span>
                )}
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/55">
                  {String(currentPosition + 1).padStart(2, "0")} / {TREE_COUNT}
                </span>
              </div>
            </header>

            <div className="max-h-[42svh] space-y-1 overflow-y-auto overscroll-contain pr-1 lg:max-h-[72svh]">
              {TREE_REGIONS.map((region) => {
                const isExpanded = expandedRegionId === region.id;
                const containsActiveTree = region.id === activeRegion.id;

                return (
                  <section
                    key={region.id}
                    className={`overflow-hidden rounded-xl border transition-colors ${
                      containsActiveTree
                        ? "border-emerald-200/25 bg-emerald-300/[0.04]"
                        : "border-white/[0.07] bg-white/[0.02]"
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        onClick={() => selectRegion(region)}
                        aria-expanded={isExpanded}
                        aria-controls={`region-trees-${region.id}`}
                        aria-label={`${
                          isExpanded ? "Contraer" : "Expandir"
                        } ${region.title}`}
                        className={`flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left transition hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
                          containsActiveTree ? "text-emerald-50" : "text-white/80"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-4 shrink-0 text-center text-sm text-emerald-200/75"
                        >
                          {isExpanded ? "−" : "+"}
                        </span>
                        <span className="min-w-0 flex-1 text-xs font-semibold leading-snug sm:text-sm">
                          {region.title}
                        </span>
                        <span className="shrink-0 rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[9px] text-white/50">
                          {region.trees.length}
                        </span>
                      </button>
                    </h3>

                    <nav
                      id={`region-trees-${region.id}`}
                      aria-label={`Árboles de ${region.title}`}
                      hidden={!isExpanded}
                      className="grid gap-1 border-t border-white/[0.07] p-1.5"
                    >
                      {region.trees.map((tree) => {
                        const isActiveTree = tree.id === activeTree.id;
                        return (
                          <button
                            key={tree.id}
                            type="button"
                            onClick={() => selectTree(tree.id)}
                            aria-current={isActiveTree ? "page" : undefined}
                            aria-label={`Ir a ${tree.name}, número ${tree.imageNumber} de ${TREE_COUNT}${tree.hasColorVideo ? ", con video de color" : ""}`}
                            className={`flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
                              tree.hasColorVideo
                                ? "ring-1 ring-inset ring-cyan-200/35"
                                : ""
                            } ${
                              isActiveTree
                                ? "bg-emerald-200/15 text-emerald-50"
                                : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            <span className="w-7 shrink-0 font-mono text-[10px] font-bold text-emerald-200/70">
                              {String(tree.imageNumber).padStart(2, "0")}
                            </span>
                            <span className="min-w-0 flex-1 whitespace-normal text-xs leading-snug sm:text-sm">
                              {tree.name}
                            </span>
                            {tree.hasColorVideo && (
                              <span
                                aria-hidden="true"
                                title="Video de color disponible"
                                className="shrink-0 rounded-full border border-cyan-200/40 bg-cyan-200/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-cyan-100"
                              >
                                VC
                              </span>
                            )}
                            {isActiveTree && (
                              <span className="shrink-0 text-[9px] font-semibold uppercase tracking-wide text-emerald-200/75">
                                Actual
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </nav>
                  </section>
                );
              })}
            </div>
          </section>
        </aside>

        <article className="order-2 min-w-0 space-y-3 lg:order-2">
          {treeNavigationCollapsed && (
            <div className="tree-workspace-hud flex min-h-11 items-center gap-2 rounded-2xl border border-emerald-100/15 bg-slate-950/70 px-2 py-1.5 text-white shadow-lg shadow-slate-950/20 backdrop-blur-xl">
              <button
                type="button"
                aria-expanded={false}
                aria-controls="tree-region-menu"
                onClick={() => setTreeNavigationCollapsed(false)}
                className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-emerald-100/20 bg-emerald-100/[0.07] px-3 text-xs font-semibold text-emerald-50 transition hover:bg-emerald-100/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
              >
                <span aria-hidden="true">☰</span>
                Mostrar árboles
              </button>
              <span className="min-w-0 truncate text-xs text-white/65">
                {activeTree.name}
              </span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              role="status"
              aria-live="polite"
              className="min-h-4 text-xs text-amber-100/75"
            >
              {achievementNavigationMessage}
            </p>
            <button
              type="button"
              onClick={openAchievementGlossary}
              className="min-h-10 rounded-lg border border-amber-200/25 bg-amber-200/[0.06] px-3 text-xs font-semibold text-amber-100 transition hover:bg-amber-200/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-100"
            >
              Glosario de logros
              <span className="ml-2 text-[10px] text-amber-50/55">
                {earnedTreeAchievementCount}/
                {treeAchievementCatalog.length}
              </span>
            </button>
          </div>
          <div
            className={`grid gap-4 ${
              canEditPoints
                ? "xl:grid-cols-[minmax(26rem,32rem)_minmax(0,1fr)] xl:items-start"
                : ""
            }`}
          >
          {canEditPoints && (
            <section
              className="tree-point-editor min-w-0 space-y-2 rounded-2xl border border-emerald-200/20 bg-slate-950/80 p-2 text-xs text-white/80 shadow-lg shadow-slate-950/20 xl:sticky xl:top-3 xl:max-h-[calc(100svh-1.5rem)] xl:overflow-y-auto xl:overscroll-contain"
              aria-labelledby="tree-point-editor-title"
            >
              <header className="flex flex-col gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2
                    id="tree-point-editor-title"
                    className="text-sm font-bold text-emerald-100"
                  >
                    Herramientas de puntos
                  </h2>
                  <p className="mt-1 text-xs text-white/65">
                    {spectatorMode
                      ? "Modo espectador · marcadores ocultos"
                      : `${captureEnabled ? "Marcando puntos" : "Editor de puntos"} · ${editorPoints.length} puntos`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!spectatorMode && (
                    <>
                      <button
                        type="button"
                        onClick={() => void runPointHistory("undo")}
                        disabled={
                          pointsLoading
                          || isWritingPoint
                          || pointHistory.undoCount === 0
                        }
                        aria-label={
                          pointHistory.undoLabel
                            ? `Deshacer ${pointHistory.undoLabel.toLocaleLowerCase("es")}`
                            : "Deshacer último movimiento o eliminación"
                        }
                        title={
                          pointHistory.undoLabel
                            ? `Deshacer ${pointHistory.undoLabel.toLocaleLowerCase("es")}`
                            : "Deshacer último movimiento o eliminación"
                        }
                        className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        ↶ Deshacer
                      </button>
                      <button
                        type="button"
                        onClick={() => void runPointHistory("redo")}
                        disabled={
                          pointsLoading
                          || isWritingPoint
                          || pointHistory.redoCount === 0
                        }
                        aria-label={
                          pointHistory.redoLabel
                            ? `Rehacer ${pointHistory.redoLabel.toLocaleLowerCase("es")}`
                            : "Rehacer último movimiento o eliminación"
                        }
                        title={
                          pointHistory.redoLabel
                            ? `Rehacer ${pointHistory.redoLabel.toLocaleLowerCase("es")}`
                            : "Rehacer último movimiento o eliminación"
                        }
                        className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        ↷ Rehacer
                      </button>
                      <span className="sr-only" role="status" aria-live="polite">
                        {pointHistory.announcement}
                      </span>
                    </>
                  )}
                  {!spectatorMode && (
                    <button
                      type="button"
                      aria-expanded={!pointsPanelCollapsed}
                      aria-controls="tree-hotspot-editor-content"
                      aria-label={
                        pointsPanelCollapsed
                          ? "Mostrar herramientas y lista de puntos"
                          : "Minimizar herramientas y lista de puntos"
                      }
                      onClick={() =>
                        setPointsPanelCollapsed((collapsed) => !collapsed)
                      }
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
                    >
                      {pointsPanelCollapsed ? "Mostrar" : "Minimizar"}
                    </button>
                  )}
                </div>
              </header>
              <div
                id="tree-hotspot-editor-content"
                hidden={pointsPanelCollapsed || spectatorMode}
                className="space-y-4"
              >
              <div className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <label className="grid gap-1.5">
                  <span className="font-semibold text-white/75">Tarea de los puntos nuevos</span>
                  <select
                    aria-label="Tarea que se asignará a los próximos puntos"
                    value={newPointTask}
                    onChange={(event) => setNewPointTask(event.target.value)}
                    disabled={pointsLoading || isWritingPoint}
                    className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white"
                  >
                    {TREE_HOTSPOT_TASKS.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.label}
                      </option>
                    ))}
                  </select>
                </label>

                <p role="status" aria-live="polite" className="text-xs leading-relaxed text-white/65">
                  {pointsLoading
                      ? "Cargando puntos…"
                    : isWritingPoint
                      ? "Guardando cambio…"
                      : `${editorPoints.length} puntos guardados`}
                </p>
              </div>
              <details className="rounded-xl border border-emerald-200/15 bg-white/[0.03]">
                <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 font-semibold text-emerald-100 hover:bg-white/[0.04]">
                  <span>Administrar logros</span>
                  <span className="text-[9px] font-normal text-white/45">
                    {treeAchievementCatalogLoading
                      ? "Cargando…"
                      : `${treeAchievementCatalog.length} disponibles`}
                  </span>
                </summary>
                <div
                  className="flex flex-wrap items-end gap-1.5 border-t border-white/10 p-1.5"
                  aria-label="Catálogo de logros de árboles"
                >
                <span className="mr-1 self-center font-semibold text-emerald-100">
                  Nuevo logro
                </span>
                <label className="flex items-center gap-1">
                  <span className="sr-only">Título del nuevo logro</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={newAchievementTitle}
                    onChange={(event) => setNewAchievementTitle(event.target.value)}
                    disabled={isCreatingAchievement}
                    placeholder="Título"
                    className="w-36 rounded border border-white/10 bg-slate-900 px-1.5 py-1 text-[10px] text-white"
                  />
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setIsAchievementIconPickerOpen((isOpen) => !isOpen)
                    }
                    disabled={isCreatingAchievement}
                    aria-label={`Elegir ícono del logro; seleccionado ${newAchievementIcon}`}
                    aria-expanded={isAchievementIconPickerOpen}
                    aria-controls="tree-achievement-icon-picker"
                    title="Elegir ícono"
                    className="grid h-7 w-9 place-items-center rounded border border-white/10 bg-slate-900 text-base hover:border-emerald-200/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:opacity-40"
                  >
                    {newAchievementIcon}
                  </button>
                  {isAchievementIconPickerOpen && (
                    <div
                      id="tree-achievement-icon-picker"
                      role="group"
                      aria-label="Íconos disponibles para el logro"
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setIsAchievementIconPickerOpen(false);
                        }
                      }}
                      className="absolute right-0 top-full z-30 mt-1 grid max-h-[60vh] w-52 max-w-[calc(100vw-1rem)] grid-cols-5 gap-1 overflow-y-auto rounded-xl border border-white/15 bg-slate-950 p-2 shadow-xl"
                    >
                      {TREE_ACHIEVEMENT_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => {
                            setNewAchievementIcon(icon);
                            setIsAchievementIconPickerOpen(false);
                          }}
                          aria-label={`Elegir ${icon}`}
                          aria-pressed={newAchievementIcon === icon}
                          className={`grid h-9 w-9 place-items-center rounded-lg border text-lg transition ${
                            newAchievementIcon === icon
                              ? "border-emerald-200/50 bg-emerald-200/15"
                              : "border-transparent hover:border-white/15 hover:bg-white/10"
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={addTreeAchievement}
                  disabled={
                    isCreatingAchievement
                    || !newAchievementTitle.trim()
                    || !newAchievementIcon.trim()
                  }
                  className="rounded border border-emerald-200/20 px-2 py-1 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-300/10 disabled:opacity-40"
                >
                  {isCreatingAchievement ? "Creando…" : "Crear"}
                </button>
                <span className="text-white/45">
                  {treeAchievementCatalogLoading
                    ? "Cargando catálogo…"
                    : `${treeAchievementCatalog.length} logros disponibles`}
                </span>
                </div>
              </details>
              {pointsError && (
                <p role="alert" className="text-red-200">
                  {pointsError}
                </p>
              )}
              {selectedMeasurePoints.length === 0 && (
                <div
                  role="note"
                  className="sticky top-0 z-20 rounded-xl border border-emerald-200/20 bg-slate-950/95 p-3 shadow-lg shadow-slate-950/40"
                >
                  <p className="text-xs font-semibold text-emerald-100">
                    Edición por lote
                  </p>
                  <p className="mt-1 text-xs text-white/65">
                    Marcá las casillas a la izquierda de uno o más puntos del mismo tipo.
                    Al seleccionar cuervos aparecen los controles para variar su grupo.
                  </p>
                </div>
              )}
              {selectedMeasurePoints.length > 0 && (
                <div
                  role="group"
                  aria-label="Edición por lote de puntos seleccionados"
                  className="sticky top-0 z-20 flex flex-col gap-3 rounded-xl border border-emerald-200/20 bg-slate-950/95 p-3 shadow-lg shadow-slate-950/40"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-100">
                      {selectedMeasurePoints.length} marcados · mismo tipo
                    </span>
                    <label className="flex items-center gap-1">
                      <span className="text-xs text-white/75">Cambiar tarea</span>
                      <select
                        aria-label="Cambiar la tarea de todos los puntos seleccionados"
                        value={selectedMeasureType ?? "unassigned"}
                        onChange={(event) =>
                          void applyTaskToSelectedPoints(event.target.value)
                        }
                        disabled={!canEditPoints || isWritingPoint}
                        className="max-w-48 rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs text-white disabled:opacity-50"
                      >
                        {TREE_HOTSPOT_TASKS.map((task) => (
                          <option
                            key={task.id}
                            value={task.id}
                            disabled={
                              task.id === "initial_view"
                              && selectedMeasurePoints.length > 1
                            }
                          >
                            {task.label}
                            {task.id === "initial_view"
                            && selectedMeasurePoints.length > 1
                              ? " · solo uno"
                              : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    {selectedMeasureConfig && (
                      <label className="flex items-center gap-1">
                        <span className="text-xs text-white/75">
                          {selectedMeasureType === "model_raven"
                            ? "Tamaño base"
                            : "Tamaño común"}
                        </span>
                        <input
                          type="range"
                          aria-label="Tamaño común para los puntos seleccionados"
                          aria-valuetext={`${bulkMeasureScale.toFixed(2)} veces el tamaño base`}
                          min={selectedMeasureConfig.min}
                          max={selectedMeasureConfig.max}
                          step={selectedMeasureConfig.step}
                          value={bulkMeasureScale}
                          onChange={(event) => {
                            const nextScale = Number(event.target.value);
                            setBulkMeasureScale(nextScale);
                            setBulkMeasurePreviewScale(nextScale);
                          }}
                          onPointerUp={(event) =>
                            void applyMeasureToSelectedPoints(
                              Number(event.currentTarget.value)
                            )
                          }
                          onKeyUp={(event) =>
                            void applyMeasureToSelectedPoints(
                              Number(event.currentTarget.value)
                            )
                          }
                          onPointerCancel={() => {
                            setBulkMeasurePreviewScale(null);
                            const firstSelectedPoint = savedEditorPoints.find(
                              (point) =>
                                selectedMeasurePointIds.includes(point.id)
                                && point.action_type === selectedMeasureType
                            );
                            if (firstSelectedPoint) {
                              setBulkMeasureScale(Number(
                                firstSelectedPoint.action_data?.[
                                  selectedMeasureConfig.property
                                ] ?? DEFAULT_MODEL_SCALE
                              ));
                            }
                          }}
                          disabled={isWritingPoint}
                          className="h-5 w-28 cursor-pointer accent-emerald-300"
                        />
                        <output className="min-w-10 text-xs tabular-nums text-white/80">
                          {bulkMeasureScale.toFixed(2)}×
                        </output>
                      </label>
                    )}
                    {selectedMeasurePoints.length > 1 && (
                      <label
                        title="Al arrastrar un punto seleccionado en la escena, los demás mantienen su separación y se mueven con él."
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-2 py-1 text-xs text-white/75"
                      >
                        <input
                          type="checkbox"
                          checked={moveSelectedPointsTogether}
                          onChange={(event) =>
                            setMoveSelectedPointsTogether(event.target.checked)
                          }
                          disabled={isWritingPoint}
                          className="h-4 w-4 accent-emerald-300"
                        />
                        Mover los seleccionados como grupo
                      </label>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMeasurePointIds([]);
                        setBulkMeasurePreviewScale(null);
                        setMoveSelectedPointsTogether(false);
                      }}
                      disabled={isWritingPoint}
                      className="rounded-lg px-3 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-40"
                    >
                      Limpiar selección
                    </button>
                  </div>
                  {selectedMeasureType === "model_raven" && (
                    <div className="flex flex-wrap items-end gap-3 border-t border-white/10 pt-3">
                      <span className="pb-1 text-xs font-semibold text-white/80">
                        Variedad aleatoria por cuervo
                      </span>
                      <fieldset className="flex flex-wrap items-center gap-2">
                        <legend className="sr-only">
                          Asignar el mismo patrón a los cuervos seleccionados
                        </legend>
                        <span className="text-xs text-white/65">
                          Patrón en reposo
                        </span>
                        <select
                          aria-label="Patrón de vuelo en reposo para los cuervos seleccionados"
                          value={bulkRavenFlightPattern}
                          onChange={(event) =>
                            setBulkRavenFlightPattern(event.target.value)
                          }
                          disabled={isWritingPoint}
                          className="max-w-40 rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs text-white"
                        >
                          {TREE_RAVEN_FLIGHT_PATTERNS
                            .filter((pattern) => pattern.id !== "route")
                            .map((pattern) => (
                              <option key={pattern.id} value={pattern.id}>
                                {pattern.label}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => void applyRavenFlightPatternToSelected()}
                          disabled={
                            !canEditPoints
                            || isWritingPoint
                            || selectedMeasurePoints.length === 0
                          }
                          className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 disabled:opacity-40"
                        >
                          Aplicar patrón
                        </button>
                      </fieldset>
                      <fieldset className="flex flex-wrap items-center gap-2">
                        <legend className="sr-only">
                          Variación aleatoria respecto del tamaño base
                        </legend>
                        <span className="text-xs text-white/65">Tamaño ±</span>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          <input
                            type="number"
                            aria-label="Variación de tamaño respecto del tamaño base"
                            min={0}
                            max={MAX_BULK_RAVEN_SCALE_VARIATION}
                            step={RAVEN_SCALE_STEP}
                            value={bulkRavenScaleVariation}
                            onChange={(event) => {
                              const value = Math.min(
                                MAX_BULK_RAVEN_SCALE_VARIATION,
                                Math.max(0, Number(event.target.value))
                              );
                              setBulkRavenScaleVariation(value);
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                          ×
                        </label>
                      </fieldset>
                      <fieldset className="flex flex-wrap items-center gap-2">
                        <legend className="sr-only">
                          Radio base y variación aleatoria de órbita
                        </legend>
                        <span className="text-xs text-white/65">Radio base</span>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          <input
                            type="number"
                            aria-label="Radio base de órbita para el sorteo"
                            min={TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale}
                            max={TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale}
                            step={TREE_RAVEN_ORBIT_RADIUS_CONFIG.stepScale}
                            value={bulkRavenOrbitRadiusBase}
                            onChange={(event) => {
                              const value = Math.min(
                                TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale,
                                Math.max(
                                  TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale,
                                  Number(event.target.value)
                                )
                              );
                              setBulkRavenOrbitRadiusBase(value);
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                          ×
                        </label>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          Radio ±
                          <input
                            type="number"
                            aria-label="Variación de radio de órbita"
                            min={0}
                            max={MAX_BULK_RAVEN_ORBIT_RADIUS_VARIATION}
                            step={TREE_RAVEN_ORBIT_RADIUS_CONFIG.stepScale}
                            value={bulkRavenOrbitRadiusVariation}
                            onChange={(event) => {
                              const value = Math.min(
                                MAX_BULK_RAVEN_ORBIT_RADIUS_VARIATION,
                                Math.max(0, Number(event.target.value))
                              );
                              setBulkRavenOrbitRadiusVariation(value);
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                          ×
                        </label>
                      </fieldset>
                      <fieldset className="flex flex-wrap items-center gap-2">
                        <legend className="sr-only">
                          Rango de velocidades lentas aleatorias
                        </legend>
                        <span className="text-xs text-white/65">Velocidad lenta</span>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          mín.
                          <input
                            type="number"
                            aria-label="Velocidad mínima aleatoria del cuervo"
                            min={MIN_RAVEN_FLIGHT_SPEED}
                            max={MAX_RAVEN_FLIGHT_SPEED}
                            step={RAVEN_FLIGHT_SPEED_STEP}
                            value={bulkRavenSpeedRange.min}
                            onChange={(event) => {
                              const value = Math.min(
                                MAX_RAVEN_FLIGHT_SPEED,
                                Math.max(
                                  MIN_RAVEN_FLIGHT_SPEED,
                                  Number(event.target.value)
                                )
                              );
                              setBulkRavenSpeedRange((current) => ({
                                min: Math.min(value, current.max),
                                max: current.max,
                              }));
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          máx.
                          <input
                            type="number"
                            aria-label="Velocidad máxima aleatoria del cuervo"
                            min={MIN_RAVEN_FLIGHT_SPEED}
                            max={MAX_RAVEN_FLIGHT_SPEED}
                            step={RAVEN_FLIGHT_SPEED_STEP}
                            value={bulkRavenSpeedRange.max}
                            onChange={(event) => {
                              const value = Math.min(
                                MAX_RAVEN_FLIGHT_SPEED,
                                Math.max(
                                  MIN_RAVEN_FLIGHT_SPEED,
                                  Number(event.target.value)
                                )
                              );
                              setBulkRavenSpeedRange((current) => ({
                                min: current.min,
                                max: Math.max(value, current.min),
                              }));
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                        </label>
                      </fieldset>
                      <fieldset className="flex flex-wrap items-center gap-2">
                        <legend className="sr-only">
                          Rango de velocidades rápidas aleatorias
                        </legend>
                        <span className="text-xs text-white/65">
                          Velocidad rápida
                        </span>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          mín.
                          <input
                            type="number"
                            aria-label="Velocidad rápida mínima aleatoria del cuervo"
                            min={MIN_RAVEN_FLIGHT_SPEED}
                            max={MAX_RAVEN_FLIGHT_SPEED}
                            step={RAVEN_FLIGHT_SPEED_STEP}
                            value={bulkRavenFastSpeedRange.min}
                            onChange={(event) => {
                              const value = Math.min(
                                MAX_RAVEN_FLIGHT_SPEED,
                                Math.max(
                                  MIN_RAVEN_FLIGHT_SPEED,
                                  Number(event.target.value)
                                )
                              );
                              setBulkRavenFastSpeedRange((current) => ({
                                min: Math.min(value, current.max),
                                max: current.max,
                              }));
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-xs text-white/70">
                          máx.
                          <input
                            type="number"
                            aria-label="Velocidad rápida máxima aleatoria del cuervo"
                            min={MIN_RAVEN_FLIGHT_SPEED}
                            max={MAX_RAVEN_FLIGHT_SPEED}
                            step={RAVEN_FLIGHT_SPEED_STEP}
                            value={bulkRavenFastSpeedRange.max}
                            onChange={(event) => {
                              const value = Math.min(
                                MAX_RAVEN_FLIGHT_SPEED,
                                Math.max(
                                  MIN_RAVEN_FLIGHT_SPEED,
                                  Number(event.target.value)
                                )
                              );
                              setBulkRavenFastSpeedRange((current) => ({
                                min: current.min,
                                max: Math.max(value, current.min),
                              }));
                            }}
                            disabled={isWritingPoint}
                            className="w-16 rounded border border-white/10 bg-slate-900 px-1 py-1 text-xs text-white"
                          />
                        </label>
                      </fieldset>
                      <button
                        type="button"
                        onClick={() =>
                          void randomizeSelectedRavens(bulkRavenSpeedRange)
                        }
                        title={`Sortea tamaño, radio, sentido y patrón; usa velocidades de ${bulkRavenSpeedRange.min.toFixed(2)}× a ${bulkRavenSpeedRange.max.toFixed(2)}×.`}
                        disabled={
                          !canEditPoints
                          || isWritingPoint
                          || selectedMeasurePoints.length === 0
                        }
                        className="rounded-lg border border-emerald-200/25 bg-emerald-200/10 px-3 py-2 text-xs font-semibold text-emerald-50 hover:bg-emerald-200/20 disabled:opacity-40"
                      >
                        Sortear variedad lenta
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void randomizeSelectedRavens(
                            bulkRavenFastSpeedRange
                          )
                        }
                        title={`Sortea tamaño, radio, sentido y patrón; usa velocidades de ${bulkRavenFastSpeedRange.min.toFixed(2)}× a ${bulkRavenFastSpeedRange.max.toFixed(2)}×.`}
                        disabled={
                          !canEditPoints
                          || isWritingPoint
                          || selectedMeasurePoints.length === 0
                        }
                        className="rounded-lg border border-sky-200/25 bg-sky-200/10 px-3 py-2 text-xs font-semibold text-sky-50 hover:bg-sky-200/20 disabled:opacity-40"
                      >
                        Sortear variedad rápida
                      </button>
                      <span className="text-[11px] text-white/55">
                        El sorteo incluye radio y patrón aleatorio. El patrón rige en reposo; las rutas existentes se conservan.
                      </span>
                    </div>
                  )}
                  <span
                    role="status"
                    aria-live="polite"
                    className="text-xs text-white/65"
                  >
                    {isWritingPoint
                      ? "Guardando cambios de los puntos marcados…"
                      : "Los cambios por lote se guardan automáticamente."}
                  </span>
                </div>
              )}
              {editorPoints.length > 0 && (
                <details className="rounded-xl border border-white/10 bg-white/[0.02]">
                  <summary className="cursor-pointer rounded-xl px-3 py-2 text-xs text-white/70 hover:bg-white/[0.04] hover:text-white/90">
                    Ayuda para editar puntos y recorridos
                  </summary>
                  <div className="space-y-2 border-t border-white/10 px-3 py-3 text-xs leading-relaxed text-white/70">
                    <p>Mantené presionado un punto marcado y arrastralo para reubicarlo.</p>
                    <p>
                      El slider Giro de cada punto lo mueve alrededor del panorama de 0 a 360 grados sin cambiar su altura.
                    </p>
                    <p>
                      Buscá por número, tarea o coordenadas; el botón de enfoque lleva la vista al punto elegido.
                    </p>
                    <p>
                      En pantalla grande, el editor queda a la izquierda de la escena; tocá un punto en la escena
                      para abrir su configuración.
                    </p>
                    <p>
                      Deshacer y rehacer conserva los movimientos y eliminaciones recientes mientras esta sesión siga abierta.
                    </p>
                    <p>
                      Marcá las casillas de varios puntos del mismo tipo para cambiarles la tarea
                      juntos. En cuervos, podés aplicarles el mismo patrón en reposo o sortear
                      variedad lenta o rápida; los rangos de velocidad se ajustan por separado.
                    </p>
                    {editorPoints.length > 1 && (
                      <p>
                        Para el cuervo, conectá cada parada con la siguiente; la última vuelve al origen.
                        Los demás modelos viajan una vez y, sin modelo, se desplaza la cámara.
                      </p>
                    )}
                    {editorPoints.length > 1 && (
                      <p>
                        Para un camino de hormigas, asigná esa tarea al punto inicial y conectá las paradas en orden.
                        Cada tramo tiene su propia velocidad; si no cerrás el recorrido, las hormigas vuelven al origen
                        usando la velocidad del último tramo. Ajustá Curva de 0 (más recto) a 2 (más pronunciado);
                        1 mantiene el suavizado normal. La cantidad, el tamaño y la velocidad general se ajustan
                        en el punto inicial; la velocidad general arranca a la mitad de la velocidad base.
                        Cada hormiga recibe una posición y escala aleatorias para evitar una fila uniforme.
                      </p>
                    )}
                  </div>
                </details>
              )}
              {editorPoints.length > 0 && (
                <>
                <div
                  role="search"
                  aria-label="Buscar y filtrar puntos"
                  className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.5fr)] xl:grid-cols-1"
                >
                  <label className="grid gap-1.5">
                    <span className="font-semibold text-white/75">Buscar puntos</span>
                    <input
                      type="search"
                      value={pointSearch}
                      onChange={(event) => setPointSearch(event.target.value)}
                      placeholder="Número, tarea o coordenadas"
                      aria-label="Buscar puntos por número, tarea o coordenadas"
                      className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-white/40"
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="font-semibold text-white/75">Filtrar por tarea</span>
                    <select
                      value={pointTaskFilter}
                      onChange={(event) => setPointTaskFilter(event.target.value)}
                      aria-label="Filtrar puntos por tarea"
                      className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white"
                    >
                      <option value="all">Todas las tareas</option>
                      {TREE_HOTSPOT_TASKS.map((task) => (
                        <option key={task.id} value={task.id}>
                          {task.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p
                    className="text-xs text-white/65 sm:col-span-2 xl:col-span-1"
                    role="status"
                    aria-live="polite"
                  >
                    {filteredEditorPointEntries.length} de {editorPoints.length} puntos
                  </p>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h3 id="tree-hotspot-list-title" className="text-sm font-bold text-white/90">
                    Puntos de este árbol
                  </h3>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs tabular-nums text-white/70">
                    {filteredEditorPointEntries.length} / {editorPoints.length}
                  </span>
                </div>
                {groupedEditorPointEntries.length > 0 ? (
                  <div
                    role="group"
                    className="space-y-5"
                    aria-label="Puntos agrupados por tarea asignada"
                  >
                    {groupedEditorPointEntries.map(({ task, entries }) => {
                      const groupHeadingId =
                        `tree-hotspot-group-${task.id}-title`;
                      const taskColorClasses =
                        TREE_HOTSPOT_TASK_COLOR_CLASSES[task.id]
                        ?? TREE_HOTSPOT_TASK_COLOR_CLASSES.other;
                      return (
                        <section
                          key={task.id}
                          aria-labelledby={groupHeadingId}
                          className="space-y-2"
                        >
                          <header className={`flex items-center justify-between gap-3 border-b pb-2 ${taskColorClasses}`}>
                            <h4
                              id={groupHeadingId}
                              className="text-sm font-bold"
                            >
                              {task.label}
                            </h4>
                            <span className={`rounded-full border px-2.5 py-1 text-xs tabular-nums ${taskColorClasses}`}>
                              {entries.length}{" "}
                              {entries.length === 1 ? "punto" : "puntos"}
                            </span>
                          </header>
                          <ol
                            className="tree-point-editor__point-list"
                            aria-labelledby={groupHeadingId}
                          >
                          {entries.map(({ point, index }) => {
                    const route = routesByStartId.get(point.id);
                    const hasConnectedRoutes = editorRoutes.some(
                      (item) =>
                        item.from_hotspot_id === point.id
                        || item.to_hotspot_id === point.id
                    );
                    const normalizedTaskId =
                      point.action_type ?? "unassigned";
                    const taskLabel =
                      TREE_HOTSPOT_TASKS.find(
                        (task) => task.id === normalizedTaskId
                      )?.label ?? "Otras tareas";
                    const taskColorClasses =
                      TREE_HOTSPOT_TASK_COLOR_CLASSES[normalizedTaskId]
                      ?? TREE_HOTSPOT_TASK_COLOR_CLASSES.other;
                    const isModelPoint = point.action_type.startsWith("model_");
                    const isAnimatedModelPoint = isAnimatedTreeModelTask(
                      point.action_type
                    );
                    const animationStart = getTreeHotspotAnimationStart(
                      point.action_data
                    );
                    const ravenFlightPattern =
                      point.action_type === "model_raven"
                        ? getTreeRavenFlightPattern(point.action_data)
                        : "orbit";
                    const ravenFlightTimeline =
                      point.action_type === "model_raven"
                        ? getRavenFlightTimeline(
                          point,
                          routesByStartId,
                          editorPoints
                        )
                        : [];
                    const ravenFlightDurationMs = ravenFlightTimeline.reduce(
                      (duration, segment) => duration + segment.durationMs,
                      0
                    );
                    const hasActiveRavenRoutePreview =
                      ravenRoutePreviewRequest?.treeId === activeTree.id;
                    const isFollowingThisRaven =
                      hasActiveRavenRoutePreview
                      && ravenRoutePreviewRequest.pointId === point.id;
                    const isStoppingRavenRoutePreview =
                      isFollowingThisRaven
                      && ravenRoutePreviewRequest.action === "stop";
                    const isAnotherRavenRoutePreviewActive =
                      hasActiveRavenRoutePreview
                      && !isFollowingThisRaven;
                    const animationDelayValue = Number(
                      animationDelayPreview[point.id]
                        ?? getTreeHotspotAnimationDelayMs(point.action_data)
                    );
                    const selectedTriggerIds = getTreeHotspotTriggerIds(
                      point.action_data
                    );
                    const animationTriggerTargets = animatedEditorPointEntries
                      .filter(({ point: targetPoint }) => targetPoint.id !== point.id);
                    const animationTriggerSourcesCount = editorPoints.filter(
                      (candidate) =>
                        candidate.id !== point.id
                        && getTreeHotspotTriggerIds(candidate.action_data).includes(point.id)
                    ).length;
                    const hasInteractiveAction =
                      point.action_type === "look"
                      || point.action_type === "zoom"
                      || point.action_type === "achievement"
                      || (isModelPoint && Boolean(point.action_data?.achievement_code))
                      || (isAnimatedModelPoint && animationStart === "activate")
                      || selectedTriggerIds.length > 0
                      || Boolean(route);
                    const pointLongitudeDeg = getPointLongitudeDegrees(point.u);
                    const genericScaleConfig = GENERIC_SCALE_MODEL_TYPES.has(
                      point.action_type
                    )
                      ? getModelMeasureConfig(point.action_type)
                      : null;
                    const genericScaleValue = Number(
                      modelScalePreview[point.id]
                        ?? point.action_data?.scale
                        ?? DEFAULT_MODEL_SCALE
                    );
                    const elementName = getModelElementName(point.action_type);
                    return (
                      <li
                        key={point.id}
                        className="flex min-w-0 items-start gap-2 rounded-xl border border-white/10 bg-white/[0.035] p-2 transition-colors hover:border-white/15"
                      >
                        <label className="mt-1 grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-white/10">
                          <input
                            type="checkbox"
                            aria-label={`Seleccionar ${taskLabel.toLowerCase()} ${index + 1} para edición por lote`}
                            checked={selectedMeasurePointIds.includes(point.id)}
                            disabled={
                              isWritingPoint
                              || Boolean(
                                selectedMeasureType
                                && selectedMeasureType
                                  !== (point.action_type ?? "unassigned")
                              )
                            }
                            onChange={(event) =>
                              toggleMeasurePoint(point, event.target.checked)
                            }
                            className="h-4 w-4 accent-emerald-300"
                          />
                        </label>
                        <details
                          ref={(node) => {
                            if (node) pointDetailsRefs.current.set(point.id, node);
                            else pointDetailsRefs.current.delete(point.id);
                          }}
                          open={selectedPointId === point.id}
                          className="min-w-0 flex-1"
                        >
                          <summary
                            onClick={(event) => {
                              event.preventDefault();
                              setSelectedPointId((current) =>
                                current === point.id ? null : point.id
                              );
                            }}
                            className="flex min-h-12 cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/[0.05]"
                          >
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold ${taskColorClasses}`}>
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-xs font-semibold text-white/85">
                              {taskLabel}
                            </span>
                            <span className="shrink-0 text-[9px] text-white/45">
                              U {Number(point.u).toFixed(2)} · V{" "}
                              {Number(point.v).toFixed(2)}
                            </span>
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              className="h-4 w-4 shrink-0 text-white/45"
                            >
                              <path d="m5 7.5 5 5 5-5" />
                            </svg>
                          </summary>
                          <div className="tree-point-editor__point-settings grid grid-cols-1 gap-2 border-t border-white/10 bg-black/10 p-3">
                        <span className="font-mono text-[9px] text-white/45">
                          U {Number(point.u).toFixed(4)} · V{" "}
                          {Number(point.v).toFixed(4)}
                        </span>
                        <label
                          className="flex items-center gap-1"
                          title="Gira la ubicación del punto alrededor del panorama de 0 a 360 grados"
                        >
                          <span aria-hidden="true" className="text-[9px] text-white/50">
                            Giro
                          </span>
                          <span className="sr-only">
                            Giro de la ubicación del punto {index + 1} alrededor del panorama
                          </span>
                          <input
                            type="range"
                            aria-label={`Giro de la ubicación del punto ${index + 1} alrededor del panorama`}
                            aria-valuetext={`${pointLongitudeDeg} grados`}
                            min={POINT_LONGITUDE_MIN_DEG}
                            max={POINT_LONGITUDE_MAX_DEG}
                            step={POINT_LONGITUDE_STEP_DEG}
                            value={pointLongitudeDeg}
                            onChange={(event) =>
                              setPointLongitudePreview(
                                point.id,
                                Number(event.target.value)
                              )
                            }
                            onPointerUp={(event) =>
                              void changePointLongitude(
                                point,
                                Number(event.currentTarget.value)
                              )
                            }
                            onKeyUp={(event) =>
                              void changePointLongitude(
                                point,
                                Number(event.currentTarget.value)
                              )
                            }
                            onPointerCancel={() =>
                              clearPointPositionPreview(point.id)
                            }
                            disabled={isWritingPoint}
                            className="h-3 w-16 cursor-pointer accent-emerald-300"
                          />
                          <output className="min-w-10 text-[9px] text-white/65">
                            {Number(pointLongitudeDeg.toFixed(1))}°
                          </output>
                        </label>
                        <select
                          aria-label={`Tarea del punto ${index + 1}`}
                          value={point.action_type ?? "unassigned"}
                          onChange={(event) => {
                            const nextActionType = event.target.value;
                            const isInSelectedGroup =
                              selectedMeasurePointIds.includes(point.id)
                              && selectedMeasurePoints.length > 1
                              && (point.action_type ?? "unassigned")
                                === selectedMeasureType;
                            if (isInSelectedGroup) {
                              void applyTaskToSelectedPoints(nextActionType);
                            } else {
                              void changePointTask(point.id, nextActionType);
                            }
                          }}
                          disabled={isWritingPoint}
                          className="max-w-36 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                        >
                          {TREE_HOTSPOT_TASKS.map((task) => (
                            <option key={task.id} value={task.id}>
                              {task.label}
                            </option>
                          ))}
                        </select>
                        <TreePointExplorationEditor
                          point={point}
                          disabled={isWritingPoint}
                          onSave={savePointExplorationFact}
                        />
                        <label
                          className="flex items-center gap-1"
                          title="Ajustá el tamaño del área táctil y su silueta de vista previa"
                        >
                          <span aria-hidden="true" className="text-[9px] text-white/50">
                            Toque
                          </span>
                          <span className="sr-only">
                            Tamaño del área táctil del punto {index + 1}
                          </span>
                          <input
                            type="range"
                            aria-label={`Tamaño del área táctil del punto ${index + 1}`}
                            aria-valuetext={`${Number(
                              tapTargetScalePreview[point.id]
                                ?? point.action_data?.tapTargetScale
                                ?? DEFAULT_TAP_TARGET_SCALE
                            ).toFixed(2)} veces el tamaño base`}
                            min={MIN_TAP_TARGET_SCALE}
                            max={MAX_TAP_TARGET_SCALE}
                            step={TAP_TARGET_SCALE_STEP}
                            value={
                              tapTargetScalePreview[point.id]
                                ?? point.action_data?.tapTargetScale
                                ?? DEFAULT_TAP_TARGET_SCALE
                            }
                            onChange={(event) =>
                              setTapTargetScalePreview((current) => ({
                                ...current,
                                [point.id]: Number(event.target.value),
                              }))
                            }
                            onPointerUp={(event) =>
                              void changeTapTargetScale(
                                point,
                                Number(event.currentTarget.value)
                              )
                            }
                            onKeyUp={(event) =>
                              void changeTapTargetScale(
                                point,
                                Number(event.currentTarget.value)
                              )
                            }
                            onPointerCancel={() =>
                              setTapTargetScalePreview((current) => {
                                const next = { ...current };
                                delete next[point.id];
                                return next;
                              })
                            }
                            disabled={isWritingPoint}
                            className="h-3 w-16 cursor-pointer accent-emerald-300"
                          />
                          <output className="min-w-10 text-[9px] text-white/65">
                            {Number(
                              tapTargetScalePreview[point.id]
                                ?? point.action_data?.tapTargetScale
                                ?? DEFAULT_TAP_TARGET_SCALE
                            ).toFixed(2)}×
                          </output>
                        </label>
                        {hasInteractiveAction && (
                          <>
                            <label className="flex items-center gap-1">
                              <span className="text-white/50">Señal</span>
                              <select
                                aria-label={`Señal visual del punto ${index + 1}`}
                                value={
                                  point.action_data?.indicator
                                  ?? (point.action_data?.showIndicator === false
                                    ? "none"
                                    : "pulse")
                                }
                                onChange={(event) =>
                                  changePointIndicator(
                                    point,
                                    event.target.value
                                  )
                                }
                                disabled={isWritingPoint}
                                className="max-w-36 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                              >
                                {TREE_HOTSPOT_INDICATOR_OPTIONS.map((option) => (
                                  <option key={option.id} value={option.id}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label
                              className="flex items-center gap-1"
                              title="Es una etiqueta visual, no modifica el progreso de la guía."
                            >
                              <span className="text-white/50">Estado</span>
                              <select
                                aria-label={`Estado visual del punto ${index + 1}`}
                                value={point.action_data?.indicatorState ?? "base"}
                                onChange={(event) =>
                                  void changePointIndicatorState(
                                    point,
                                    event.target.value
                                  )
                                }
                                disabled={isWritingPoint}
                                className="max-w-40 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                              >
                                {TREE_HOTSPOT_INDICATOR_STATES.map((state) => (
                                  <option key={state.id} value={state.id}>
                                    {state.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {point.action_type === "model_raven" && (
                          <>
                            <label className="flex items-center gap-1">
                              <span className="text-[9px] text-white/50">
                                Reposo
                              </span>
                              <select
                                aria-label={`Patrón de vuelo en reposo del cuervo en el punto ${index + 1}`}
                                value={ravenFlightPattern}
                                onChange={(event) =>
                                  void changeRavenFlightPattern(
                                    point,
                                    event.target.value
                                  )
                                }
                                disabled={isWritingPoint}
                                className="max-w-40 rounded border border-white/10 bg-slate-900 px-1 py-1 text-[9px] text-white"
                              >
                                {TREE_RAVEN_FLIGHT_PATTERNS.map((pattern) => (
                                  <option key={pattern.id} value={pattern.id}>
                                    {pattern.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="flex items-center gap-1">
                              <span aria-hidden="true" className="text-[9px] text-white/50">
                                Tamaño
                              </span>
                              <span className="sr-only">
                                Tamaño del cuervo en el punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Tamaño del cuervo en el punto ${index + 1}`}
                                min={MIN_RAVEN_SCALE}
                                max={MAX_RAVEN_SCALE}
                                step={RAVEN_SCALE_STEP}
                                value={
                                  ravenScalePreview[point.id]
                                    ?? point.action_data?.scale
                                    ?? DEFAULT_RAVEN_SCALE
                                }
                                onChange={(event) =>
                                  setRavenScalePreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changeRavenScale(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changeRavenScale(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setRavenScalePreview((current) => {
                                    const next = { ...current };
                                    delete next[point.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-8 text-[9px] text-white/65"
                              >
                                {Number(
                                  ravenScalePreview[point.id]
                                    ?? point.action_data?.scale
                                    ?? DEFAULT_RAVEN_SCALE
                                ).toFixed(1)}×
                              </output>
                            </label>
                            <label className="flex items-center gap-1">
                              <span aria-hidden="true" className="text-[9px] text-white/50">
                                Radio
                              </span>
                              <span className="sr-only">
                                Radio de giro del cuervo alrededor del punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Radio de giro del cuervo alrededor del punto ${index + 1}`}
                                aria-valuetext={`${Number(
                                  ravenOrbitRadiusPreview[point.id]
                                    ?? point.action_data?.orbitRadiusScale
                                    ?? DEFAULT_RAVEN_ORBIT_RADIUS
                                ).toFixed(2)}× radio base`}
                                min={MIN_RAVEN_ORBIT_RADIUS}
                                max={MAX_RAVEN_ORBIT_RADIUS}
                                step={RAVEN_ORBIT_RADIUS_STEP}
                                value={
                                  ravenOrbitRadiusPreview[point.id]
                                    ?? point.action_data?.orbitRadiusScale
                                    ?? DEFAULT_RAVEN_ORBIT_RADIUS
                                }
                                onChange={(event) =>
                                  setRavenOrbitRadiusPreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changeRavenOrbitRadius(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changeRavenOrbitRadius(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setRavenOrbitRadiusPreview((current) => {
                                    const next = { ...current };
                                    delete next[point.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-8 text-[9px] text-white/65"
                              >
                                {Number(
                                  ravenOrbitRadiusPreview[point.id]
                                    ?? point.action_data?.orbitRadiusScale
                                    ?? DEFAULT_RAVEN_ORBIT_RADIUS
                                ).toFixed(2)}×
                              </output>
                            </label>
                            <label className="flex items-center gap-1">
                              <span className="text-[9px] text-white/50">
                                Órbita
                              </span>
                              <select
                                aria-label={`Sentido de órbita del cuervo en el punto ${index + 1}`}
                                value={String(point.action_data?.orbitDirection ?? 1)}
                                onChange={(event) =>
                                  void changeRavenOrbitDirection(
                                    point,
                                    Number(event.target.value)
                                  )
                                }
                                disabled={isWritingPoint}
                                className="max-w-28 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                              >
                                <option value="1">Antihorario</option>
                                <option value="-1">Horario</option>
                              </select>
                            </label>
                            <label className="flex items-center gap-1">
                              <span aria-hidden="true" className="text-[9px] text-white/50">
                                Vuelo
                              </span>
                              <span className="sr-only">
                                Velocidad circular del cuervo en el punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Velocidad circular del cuervo en el punto ${index + 1}`}
                                aria-valuetext={`${Number(
                                  ravenFlightSpeedPreview[point.id]
                                    ?? point.action_data?.flightSpeed
                                    ?? DEFAULT_RAVEN_FLIGHT_SPEED
                                ).toFixed(2)}× velocidad base`}
                                min={MIN_RAVEN_FLIGHT_SPEED}
                                max={MAX_RAVEN_FLIGHT_SPEED}
                                step={RAVEN_FLIGHT_SPEED_STEP}
                                value={
                                  ravenFlightSpeedPreview[point.id]
                                    ?? point.action_data?.flightSpeed
                                    ?? DEFAULT_RAVEN_FLIGHT_SPEED
                                }
                                onChange={(event) =>
                                  setRavenFlightSpeedPreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changeRavenFlightSpeed(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changeRavenFlightSpeed(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setRavenFlightSpeedPreview((current) => {
                                    const next = { ...current };
                                    delete next[point.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-10 text-[9px] text-white/65"
                              >
                                {Number(
                                  ravenFlightSpeedPreview[point.id]
                                    ?? point.action_data?.flightSpeed
                                    ?? DEFAULT_RAVEN_FLIGHT_SPEED
                                ).toFixed(2)}×
                              </output>
                            </label>
                            <p className="tree-point-editor__wide-field w-full text-[9px] leading-relaxed text-white/45">
                              {
                                TREE_RAVEN_FLIGHT_PATTERNS.find(
                                  (pattern) => pattern.id === ravenFlightPattern
                                )?.description
                              }
                              {" "}Los puntos enlazados definen las posiciones y la duración de cada tramo.
                            </p>
                            {ravenFlightTimeline.length > 0 && (
                              <div className="tree-point-editor__wide-field flex w-full flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  aria-label={
                                    isFollowingThisRaven
                                      ? `Salir del seguimiento del cuervo en el punto ${index + 1}`
                                      : `Seguir al cuervo durante la secuencia desde el punto ${index + 1}`
                                  }
                                  onClick={() => {
                                    const nextRequestId =
                                      ++ravenRoutePreviewRequestIdRef.current;
                                    if (isFollowingThisRaven) {
                                      setRavenRoutePreviewRequest({
                                        ...ravenRoutePreviewRequest,
                                        action: "stop",
                                        requestId: nextRequestId,
                                      });
                                      return;
                                    }
                                    setRavenRoutePreviewRequest({
                                      treeId: activeTree.id,
                                      pointId: point.id,
                                      previewId: nextRequestId,
                                      action: "start",
                                      requestId: nextRequestId,
                                    });
                                  }}
                                  disabled={
                                    isStoppingRavenRoutePreview
                                    || isAnotherRavenRoutePreviewActive
                                  }
                                  className="min-h-9 rounded-lg border border-fuchsia-200/20 bg-fuchsia-200/[0.07] px-2.5 py-1.5 text-[10px] font-semibold text-fuchsia-50/90 transition hover:bg-fuchsia-200/[0.14] focus-visible:outline focus-visible:outline-2 focus-visible:outline-fuchsia-200 disabled:cursor-wait disabled:opacity-55"
                                >
                                  <span aria-hidden="true" className="mr-1.5">
                                    {isFollowingThisRaven ? "■" : "▶"}
                                  </span>
                                  {isStoppingRavenRoutePreview
                                    ? "Volviendo a la vista"
                                    : isFollowingThisRaven
                                      ? "Salir del seguimiento"
                                      : "Seguir al cuervo"}
                                </button>
                                <span className="text-[9px] text-white/45">
                                  {isFollowingThisRaven
                                    ? "Al salir, se detiene la vista previa y vuelve a la cámara anterior."
                                    : "La cámara acompaña al cuervo y vuelve al terminar."}
                                </span>
                              </div>
                            )}
                            <details className="tree-point-editor__wide-field w-full rounded-lg border border-fuchsia-200/10 bg-black/10">
                              <summary className="cursor-pointer px-2 py-1.5 text-[9px] font-semibold text-fuchsia-100/80 hover:bg-white/[0.03]">
                                {ravenFlightTimeline.length > 0
                                  ? `Ver secuencia · ${ravenFlightTimeline.length} tramos · ${(ravenFlightDurationMs / 1000).toFixed(2)} s`
                                  : "Configurar secuencia por posiciones"}
                              </summary>
                              {ravenFlightTimeline.length > 0 ? (
                                <ol
                                  aria-label={`Tiempos y posiciones de vuelo del punto ${index + 1}`}
                                  className="grid gap-1 border-t border-white/10 px-2 py-1.5"
                                >
                                  {(() => {
                                    let elapsedMs = 0;
                                    return ravenFlightTimeline.map(
                                      (segment, segmentIndex) => {
                                        const startMs = elapsedMs;
                                        elapsedMs += segment.durationMs;
                                        const fromIndex =
                                          editorPoints.findIndex(
                                            (item) => item.id === segment.from.id
                                          ) + 1;
                                        const toIndex =
                                          editorPoints.findIndex(
                                            (item) => item.id === segment.to.id
                                          ) + 1;
                                        return (
                                          <li
                                            key={`${segment.from.id}-${segment.to.id}-${segmentIndex}`}
                                            className="font-mono text-[9px] leading-relaxed text-white/60"
                                          >
                                            <span className="text-fuchsia-100/75">
                                              {(startMs / 1000).toFixed(2)}–
                                              {(elapsedMs / 1000).toFixed(2)} s
                                            </span>
                                            {" · "}
                                            P{String(fromIndex).padStart(2, "0")}
                                            {" "}
                                            ({Number(segment.from.u).toFixed(3)},
                                            {Number(segment.from.v).toFixed(3)})
                                            {" → "}
                                            P{String(toIndex).padStart(2, "0")}
                                            {" "}
                                            ({Number(segment.to.u).toFixed(3)},
                                            {Number(segment.to.v).toFixed(3)})
                                            {segment.activatesDestinationOnArrival
                                              ? " · activa al llegar"
                                              : segment.isReturn
                                                ? " · regreso"
                                                : ""}
                                          </li>
                                        );
                                      }
                                    );
                                  })()}
                                </ol>
                              ) : (
                                <p className="border-t border-white/10 px-2 py-1.5 text-[9px] leading-relaxed text-white/45">
                                  Enlazá este punto con otros usando “Siguiente
                                  paso”. Cada punto aporta U/V en el panorama y
                                  cada tramo guarda su tiempo y curvatura.
                                </p>
                              )}
                            </details>
                          </>
                        )}
                        {point.action_type === "model_ant_trail" && (
                          <>
                            <label className="flex items-center gap-1">
                              <span aria-hidden="true" className="text-[9px] text-white/50">
                                Cantidad
                              </span>
                              <span className="sr-only">
                                Cantidad de hormigas del camino en el punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Cantidad de hormigas del camino en el punto ${index + 1}`}
                                aria-valuetext={`${
                                  antCountPreview[point.id]
                                    ?? point.action_data?.antCount
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultCount
                                } hormigas`}
                                min={TREE_ANT_TRAIL_CONFIG.minCount}
                                max={TREE_ANT_TRAIL_CONFIG.maxCount}
                                step={TREE_ANT_TRAIL_CONFIG.countStep}
                                value={
                                  antCountPreview[point.id]
                                    ?? point.action_data?.antCount
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultCount
                                }
                                onChange={(event) =>
                                  setAntCountPreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changeAntTrailCount(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changeAntTrailCount(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setAntCountPreview((current) => {
                                    const next = { ...current };
                                    delete next[point.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-14 text-[9px] text-white/65"
                              >
                                {antCountPreview[point.id]
                                  ?? point.action_data?.antCount
                                  ?? TREE_ANT_TRAIL_CONFIG.defaultCount} hormigas
                              </output>
                            </label>
                            <label className="flex items-center gap-1">
                              <span aria-hidden="true" className="text-[9px] text-white/50">
                                Tamaño
                              </span>
                              <span className="sr-only">
                                Tamaño de las hormigas del camino en el punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Tamaño de las hormigas del camino en el punto ${index + 1}`}
                                aria-valuetext={`${Number(
                                  antScalePreview[point.id]
                                    ?? point.action_data?.antScale
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultScale
                                ).toFixed(2)} veces el tamaño base`}
                                min={TREE_ANT_TRAIL_CONFIG.minScale}
                                max={TREE_ANT_TRAIL_CONFIG.maxScale}
                                step={TREE_ANT_TRAIL_CONFIG.scaleStep}
                                value={
                                  antScalePreview[point.id]
                                    ?? point.action_data?.antScale
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultScale
                                }
                                onChange={(event) =>
                                  setAntScalePreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changeAntTrailScale(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changeAntTrailScale(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setAntScalePreview((current) => {
                                    const next = { ...current };
                                    delete next[point.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-8 text-[9px] text-white/65"
                              >
                                {Number(
                                  antScalePreview[point.id]
                                    ?? point.action_data?.antScale
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultScale
                                ).toFixed(2)}×
                              </output>
                            </label>
                            <label className="flex items-center gap-1">
                              <span aria-hidden="true" className="text-[9px] text-white/50">
                                Velocidad
                              </span>
                              <span className="sr-only">
                                Velocidad de las hormigas del camino en el punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Velocidad de las hormigas del camino en el punto ${index + 1}`}
                                aria-valuetext={`${Number(
                                  antSpeedPreview[point.id]
                                    ?? point.action_data?.antSpeed
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultSpeed
                                ).toFixed(2)} veces la velocidad base`}
                                min={TREE_ANT_TRAIL_CONFIG.minSpeed}
                                max={TREE_ANT_TRAIL_CONFIG.maxSpeed}
                                step={TREE_ANT_TRAIL_CONFIG.speedStep}
                                value={
                                  antSpeedPreview[point.id]
                                    ?? point.action_data?.antSpeed
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultSpeed
                                }
                                onChange={(event) =>
                                  setAntSpeedPreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changeAntTrailSpeed(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changeAntTrailSpeed(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setAntSpeedPreview((current) => {
                                    const next = { ...current };
                                    delete next[point.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-8 text-[9px] text-white/65"
                              >
                                {Number(
                                  antSpeedPreview[point.id]
                                    ?? point.action_data?.antSpeed
                                    ?? TREE_ANT_TRAIL_CONFIG.defaultSpeed
                                ).toFixed(2)}×
                              </output>
                            </label>
                          </>
                        )}
                        {point.action_type === "model_ladybug" && (
                          <label className="flex items-center gap-1">
                            <span aria-hidden="true" className="text-[9px] text-white/50">
                              Tamaño
                            </span>
                            <span className="sr-only">
                              Tamaño de la mariquita en el punto {index + 1}
                            </span>
                            <input
                              type="range"
                              aria-label={`Tamaño de la mariquita en el punto ${index + 1}`}
                              aria-valuetext={`${Number(
                                ladybugScalePreview[point.id]
                                  ?? point.action_data?.scale
                                  ?? DEFAULT_LADYBUG_SCALE
                              ).toFixed(2)} veces el tamaño base`}
                              min={MIN_LADYBUG_SCALE}
                              max={MAX_LADYBUG_SCALE}
                              step={LADYBUG_SCALE_STEP}
                              value={
                                ladybugScalePreview[point.id]
                                  ?? point.action_data?.scale
                                  ?? DEFAULT_LADYBUG_SCALE
                              }
                              onChange={(event) =>
                                setLadybugScalePreview((current) => ({
                                  ...current,
                                  [point.id]: Number(event.target.value),
                                }))
                              }
                              onPointerUp={(event) =>
                                void changeLadybugScale(
                                  point,
                                  Number(event.currentTarget.value)
                                )
                              }
                              onKeyUp={(event) =>
                                void changeLadybugScale(
                                  point,
                                  Number(event.currentTarget.value)
                                )
                              }
                              onPointerCancel={() =>
                                setLadybugScalePreview((current) => {
                                  const next = { ...current };
                                  delete next[point.id];
                                  return next;
                                })
                              }
                              disabled={isWritingPoint}
                              className="h-3 w-16 cursor-pointer accent-emerald-300"
                            />
                            <output className="min-w-10 text-[9px] text-white/65">
                              {Number(
                                ladybugScalePreview[point.id]
                                  ?? point.action_data?.scale
                                  ?? DEFAULT_LADYBUG_SCALE
                              ).toFixed(2)}×
                            </output>
                          </label>
                        )}
                        {genericScaleConfig && (
                          <label className="flex items-center gap-1">
                            <span aria-hidden="true" className="text-[9px] text-white/50">
                              Tamaño
                            </span>
                            <span className="sr-only">
                              Tamaño de {elementName} en el punto {index + 1}
                            </span>
                            <input
                              type="range"
                              aria-label={`Tamaño de ${elementName} en el punto ${index + 1}`}
                              aria-valuetext={`${genericScaleValue.toFixed(2)} veces el tamaño base`}
                              min={genericScaleConfig.min}
                              max={genericScaleConfig.max}
                              step={genericScaleConfig.step}
                              value={genericScaleValue}
                              onChange={(event) =>
                                setModelScalePreview((current) => ({
                                  ...current,
                                  [point.id]: Number(event.target.value),
                                }))
                              }
                              onPointerUp={(event) =>
                                void changeModelScale(
                                  point,
                                  Number(event.currentTarget.value)
                                )
                              }
                              onKeyUp={(event) =>
                                void changeModelScale(
                                  point,
                                  Number(event.currentTarget.value)
                                )
                              }
                              onPointerCancel={() =>
                                clearModelScalePreview(point.id)
                              }
                              disabled={isWritingPoint}
                              className="h-3 w-16 cursor-pointer accent-emerald-300"
                            />
                            <output
                              aria-live="polite"
                              className="min-w-8 text-[9px] text-white/65"
                            >
                              {genericScaleValue.toFixed(2)}×
                            </output>
                          </label>
                        )}
                        {isModelPoint && (
                          <>
                            {MODEL_ROTATION_CONTROLS.map(
                              ({ axis, key, min, max, step, title }) => {
                                const previewValue =
                                  modelRotationPreview[point.id]?.[key];
                                const rotationValue = Number(
                                  previewValue
                                    ?? point.action_data?.[key]
                                    ?? 0
                                );
                                return (
                                  <label
                                    key={key}
                                    className="flex items-center gap-1"
                                    title={title}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="text-[9px] text-white/50"
                                    >
                                      {axis}
                                    </span>
                                    <span className="sr-only">
                                      {title} de {taskLabel.toLowerCase()} en el punto {index + 1}
                                    </span>
                                    <input
                                      type="range"
                                      aria-label={`${title} de ${taskLabel.toLowerCase()} en el punto ${index + 1}`}
                                      aria-valuetext={`${rotationValue} grados`}
                                      min={min}
                                      max={max}
                                      step={step}
                                      value={rotationValue}
                                      onChange={(event) =>
                                        setModelRotationPreviewValue(
                                          point.id,
                                          key,
                                          Number(event.target.value)
                                        )
                                      }
                                      onPointerUp={(event) =>
                                        void changeModelRotation(
                                          point,
                                          key,
                                          Number(event.currentTarget.value)
                                        )
                                      }
                                      onKeyUp={(event) =>
                                        void changeModelRotation(
                                          point,
                                          key,
                                          Number(event.currentTarget.value)
                                        )
                                      }
                                      onPointerCancel={() =>
                                        clearModelRotationPreviewValue(point.id, key)
                                      }
                                      disabled={isWritingPoint}
                                      className="h-3 w-16 cursor-pointer accent-emerald-300"
                                    />
                                    <output className="min-w-8 text-[9px] text-white/65">
                                      {rotationValue}°
                                    </output>
                                  </label>
                                );
                              }
                            )}
                            {point.action_type === "model_raven" && (() => {
                              const previewYaw =
                                modelRotationPreview[point.id]?.headYawDeg;
                              const configuredYaw = Number(
                                previewYaw
                                  ?? point.action_data?.headYawDeg
                                  ?? 0
                              );
                              const headYawDeg = Math.min(
                                MAX_RAVEN_HEAD_YAW_DEG,
                                Math.max(
                                  MIN_RAVEN_HEAD_YAW_DEG,
                                  Number.isFinite(configuredYaw)
                                    ? configuredYaw
                                    : 0
                                )
                              );
                              return (
                                <label
                                  className="flex items-center gap-1"
                                  title="Ajusta cuánto gira la cabeza y el pico respecto al cuerpo"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="text-[9px] text-white/50"
                                  >
                                    Mirada
                                  </span>
                                  <span className="sr-only">
                                    Giro de cabeza y pico del cuervo en el punto {index + 1}
                                  </span>
                                  <input
                                    type="range"
                                    aria-label={`Giro de cabeza y pico del cuervo en el punto ${index + 1}`}
                                    aria-valuetext={`${headYawDeg} grados`}
                                    min={MIN_RAVEN_HEAD_YAW_DEG}
                                    max={MAX_RAVEN_HEAD_YAW_DEG}
                                    step={RAVEN_HEAD_YAW_STEP_DEG}
                                    value={headYawDeg}
                                    onChange={(event) =>
                                      setModelRotationPreviewValue(
                                        point.id,
                                        "headYawDeg",
                                        Number(event.target.value)
                                      )
                                    }
                                    onPointerUp={(event) =>
                                      void changeModelRotation(
                                        point,
                                        "headYawDeg",
                                        Number(event.currentTarget.value)
                                      )
                                    }
                                    onKeyUp={(event) =>
                                      void changeModelRotation(
                                        point,
                                        "headYawDeg",
                                        Number(event.currentTarget.value)
                                      )
                                    }
                                    onPointerCancel={() =>
                                      clearModelRotationPreviewValue(
                                        point.id,
                                        "headYawDeg"
                                      )
                                    }
                                    disabled={isWritingPoint}
                                    className="h-3 w-16 cursor-pointer accent-emerald-300"
                                  />
                                  <output className="min-w-8 text-[9px] text-white/65">
                                    {headYawDeg}°
                                  </output>
                                </label>
                              );
                            })()}
                          </>
                        )}
                        {isAnimatedModelPoint && (
                          <>
                            <label className="flex items-center gap-1">
                              <span className="text-[9px] text-white/50">
                                Inicio
                              </span>
                              <select
                                aria-label={`Inicio de la animación en el punto ${index + 1}`}
                                value={animationStart}
                                onChange={(event) =>
                                  void changePointAnimationStart(
                                    point,
                                    event.target.value
                                  )
                                }
                                disabled={isWritingPoint}
                                className="max-w-36 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                              >
                                {TREE_MODEL_ANIMATION_START_OPTIONS.map((option) => (
                                  <option key={option.id} value={option.id}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label
                              className="flex items-center gap-1"
                              title="Tiempo de espera antes de que arranque la animación"
                            >
                              <span
                                aria-hidden="true"
                                className="text-[9px] text-white/50"
                              >
                                Retraso
                              </span>
                              <span className="sr-only">
                                Retraso de inicio de la animación en el punto {index + 1}
                              </span>
                              <input
                                type="range"
                                aria-label={`Retraso de inicio de la animación en el punto ${index + 1}`}
                                aria-valuetext={`${(animationDelayValue / 1000).toFixed(1)} segundos`}
                                min={TREE_MODEL_ANIMATION_CONFIG.minDelayMs}
                                max={TREE_MODEL_ANIMATION_CONFIG.maxDelayMs}
                                step={TREE_MODEL_ANIMATION_CONFIG.delayStepMs}
                                value={animationDelayValue}
                                onChange={(event) =>
                                  setAnimationDelayPreview((current) => ({
                                    ...current,
                                    [point.id]: Number(event.target.value),
                                  }))
                                }
                                onPointerUp={(event) =>
                                  void changePointAnimationDelay(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  void changePointAnimationDelay(
                                    point,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  clearAnimationDelayPreview(point.id)
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output className="min-w-10 text-[9px] text-white/65">
                                {(animationDelayValue / 1000).toFixed(1)} s
                              </output>
                            </label>
                            {animationStart === "manual"
                              && animationTriggerSourcesCount === 0 && (
                                <span
                                  className="text-[9px] text-amber-100/70"
                                  title="En otro punto, abrí 'Al activarse inicia animación' y marcá este punto."
                                >
                                  Se inicia desde otro punto
                                </span>
                              )}
                          </>
                        )}
                        {animationTriggerTargets.length > 0 && (
                          <details className="rounded-lg border border-white/10 bg-white/[0.02] px-2 py-1 text-[9px] text-white/70">
                            <summary className="cursor-pointer select-none py-1">
                              Al activarse inicia animación ({selectedTriggerIds.length})
                            </summary>
                            <div className="flex flex-col gap-1 pb-1">
                              {animationTriggerTargets.map(
                                ({ point: targetPoint, index: targetIndex }) => {
                                  const targetTaskLabel =
                                    TREE_HOTSPOT_TASKS.find(
                                      (task) => task.id === targetPoint.action_type
                                    )?.label ?? "Modelo 3D";
                                  const isChecked = selectedTriggerIds.includes(
                                    targetPoint.id
                                  );
                                  return (
                                    <label
                                      key={targetPoint.id}
                                      className="flex cursor-pointer items-center gap-1.5"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={(event) =>
                                          void togglePointAnimationTrigger(
                                            point,
                                            targetPoint.id,
                                            event.target.checked
                                          )
                                        }
                                        disabled={isWritingPoint}
                                        className="h-3.5 w-3.5 accent-emerald-300"
                                      />
                                      <span>
                                        Punto {String(targetIndex + 1).padStart(2, "0")} · {targetTaskLabel}
                                      </span>
                                    </label>
                                  );
                                }
                              )}
                            </div>
                          </details>
                        )}
                        {isTreeHotspotActionProfileSupported(
                          point.action_type
                        ) && (
                          <details className="w-full rounded-lg border border-emerald-200/15 bg-emerald-200/[0.03] px-2 py-1 text-[9px] text-white/75">
                            <summary className="cursor-pointer select-none py-1 font-semibold text-emerald-100">
                              Perfiles reutilizables (
                              {
                                treeActionProfiles.filter(
                                  (profile) =>
                                    profile.action_type === point.action_type
                                ).length
                              }
                              )
                            </summary>
                            <div className="grid gap-2 pb-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                              <label className="grid min-w-0 gap-1">
                                <span className="text-white/60">
                                  Aplicar perfil guardado
                                </span>
                                <select
                                  aria-label={`Perfil de acción para el punto ${index + 1}`}
                                  value={
                                    selectedActionProfileIds[point.id] ?? ""
                                  }
                                  onChange={(event) =>
                                    setSelectedActionProfileIds((current) => ({
                                      ...current,
                                      [point.id]: event.target.value,
                                    }))
                                  }
                                  disabled={
                                    isWritingPoint || actionProfilesLoading
                                  }
                                  className="min-h-9 w-full rounded border border-white/10 bg-slate-900 px-2 text-[10px] text-white"
                                >
                                  <option value="">
                                    {actionProfilesLoading
                                      ? "Cargando perfiles…"
                                      : "Elegí un perfil"}
                                  </option>
                                  {treeActionProfiles
                                    .filter(
                                      (profile) =>
                                        profile.action_type
                                        === point.action_type
                                    )
                                    .map((profile) => (
                                      <option
                                        key={profile.id}
                                        value={profile.id}
                                      >
                                        {profile.name}
                                      </option>
                                    ))}
                                </select>
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  void applyModelActionProfile(point)
                                }
                                disabled={
                                  isWritingPoint
                                  || !treeActionProfiles.some(
                                    (profile) =>
                                      profile.id
                                        === selectedActionProfileIds[point.id]
                                      && profile.action_type
                                        === point.action_type
                                  )
                                }
                                className="min-h-9 self-end rounded border border-emerald-200/25 px-3 font-semibold text-emerald-100 hover:bg-emerald-200/10 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Aplicar
                              </button>
                              <label className="grid min-w-0 gap-1 sm:col-span-2">
                                <span className="text-white/60">
                                  Guardar el estado actual como perfil
                                </span>
                                <span className="flex min-w-0 flex-col gap-1 sm:flex-row">
                                  <input
                                    type="text"
                                    maxLength={60}
                                    value={
                                      actionProfileNameDrafts[point.id] ?? ""
                                    }
                                    onChange={(event) =>
                                      setActionProfileNameDrafts((current) => ({
                                        ...current,
                                        [point.id]: event.target.value,
                                      }))
                                    }
                                    aria-label={`Nombre del perfil para el punto ${index + 1}`}
                                    placeholder="Ej.: Cuervo planeando lento"
                                    disabled={isWritingPoint}
                                    className="min-h-9 min-w-0 flex-1 rounded border border-white/10 bg-slate-900 px-2 text-[10px] text-white placeholder:text-white/35"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void saveModelActionProfile(point)
                                    }
                                    disabled={
                                      isWritingPoint
                                      || !actionProfileNameDrafts[
                                        point.id
                                      ]?.trim()
                                    }
                                    className="min-h-9 rounded border border-emerald-200/25 px-3 font-semibold text-emerald-100 hover:bg-emerald-200/10 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    Guardar perfil
                                  </button>
                                </span>
                              </label>
                              <p className="text-[9px] leading-relaxed text-white/45 sm:col-span-2">
                                Incluye tamaño, orientación y ajustes del modelo.
                                No copia disparadores ni recorridos. Aplicar copia
                                los valores al punto; no lo deja vinculado.
                              </p>
                              {actionProfilesError && (
                                <p
                                  role="alert"
                                  className="text-[9px] text-red-200 sm:col-span-2"
                                >
                                  {actionProfilesError}
                                </p>
                              )}
                            </div>
                          </details>
                        )}
                        <label className="flex items-center gap-1">
                          <span
                            className="text-white/50"
                            title={
                              isModelPoint
                                ? "Al tocar el modelo, se ofrece el logro para aceptar o rechazar."
                                : undefined
                            }
                          >
                            {isModelPoint ? "Vincular logro" : "Logro"}
                          </span>
                          <select
                            aria-label={`Logro ${
                              isModelPoint ? "vinculado al modelo" : "que entrega"
                            } del punto ${index + 1}`}
                            value={
                              point.action_type === "achievement" || isModelPoint
                                ? point.action_data?.achievement_code ?? ""
                                : ""
                            }
                            onChange={(event) => {
                              const achievementCode = event.target.value;
                              if (achievementCode) {
                                void changePointAchievement(point, achievementCode);
                              } else if (
                                isModelPoint
                                && point.action_data?.achievement_code
                              ) {
                                void changePointAchievement(point, "");
                              } else if (point.action_type === "achievement") {
                                void changePointTask(point.id, "unassigned");
                              }
                            }}
                            disabled={isWritingPoint || treeAchievementCatalogLoading}
                            className="max-w-48 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                          >
                            <option value="">Sin logro</option>
                            {treeAchievementCatalog.map((achievement) => (
                              <option key={achievement.code} value={achievement.code}>
                                {achievement.icon} {achievement.title}
                              </option>
                            ))}
                          </select>
                          {isModelPoint && point.action_data?.achievement_code && (
                            <span
                              className="text-[9px] text-amber-100/60"
                              title="El visitante debe aceptar el logro en el aviso."
                            >
                              Al tocar
                            </span>
                          )}
                        </label>
                          <label className="tree-point-editor__route-destination">
                          <span className="sr-only">
                            Siguiente paso después del punto {index + 1}
                          </span>
                          <select
                            aria-label={`Siguiente paso después del punto ${index + 1}`}
                            title="Define a qué punto avanza la secuencia desde este paso"
                            value={route?.to_hotspot_id ?? ""}
                            onChange={(event) =>
                              changePointRoute(
                                point.id,
                                event.target.value,
                                route?.duration_ms ?? DEFAULT_ROUTE_DURATION_MS,
                                route?.curvature ?? DEFAULT_ROUTE_CURVATURE,
                                route?.activate_destination_on_arrival === true,
                                route?.loop_sequence === true
                              )
                            }
                            disabled={pointsLoading || isWritingPoint}
                            className="max-w-40 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                          >
                            <option value="">Fin de secuencia</option>
                            {editorPoints
                              .filter((destination) => destination.id !== point.id)
                              .map((destination) => {
                                const destinationIndex = editorPoints.findIndex(
                                  (item) => item.id === destination.id
                                );
                                const destinationTask =
                                  TREE_HOTSPOT_TASKS.find(
                                    (task) => task.id === destination.action_type
                                  )?.label;
                                return (
                                  <option
                                    key={destination.id}
                                    value={destination.id}
                                  >
                                    Paso {String(destinationIndex + 1).padStart(2, "0")}
                                    {destinationTask ? ` · ${destinationTask}` : ""}
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                        {route && (
                          <>
                            <label className="tree-point-editor__wide-field flex cursor-pointer items-center gap-2 text-[10px] text-white/75">
                              <input
                                type="checkbox"
                                checked={
                                  route.activate_destination_on_arrival === true
                                }
                                onChange={(event) =>
                                  changePointRoute(
                                    point.id,
                                    route.to_hotspot_id,
                                    Number(
                                      route.duration_ms
                                      ?? DEFAULT_ROUTE_DURATION_MS
                                    ),
                                    Number(
                                      route.curvature
                                      ?? DEFAULT_ROUTE_CURVATURE
                                    ),
                                    event.target.checked,
                                    route.loop_sequence === true
                                  )
                                }
                                disabled={isWritingPoint}
                                className="h-4 w-4 shrink-0 accent-emerald-300"
                              />
                              <span>
                                Al llegar, activar el punto destino como al hacer clic
                              </span>
                            </label>
                            <label
                              className="tree-point-editor__wide-field flex cursor-pointer items-center gap-2 text-[10px] text-white/75"
                              title="Configurá este tramo desde el último punto hasta el primero. Al llegar y volver el modelo a su origen, el punto destino se activa como si hicieras clic, aunque la otra casilla esté apagada."
                            >
                              <input
                                type="checkbox"
                                checked={route.loop_sequence === true}
                                onChange={(event) =>
                                  changePointRoute(
                                    point.id,
                                    route.to_hotspot_id,
                                    Number(
                                      route.duration_ms
                                      ?? DEFAULT_ROUTE_DURATION_MS
                                    ),
                                    Number(
                                      route.curvature
                                      ?? DEFAULT_ROUTE_CURVATURE
                                    ),
                                    route.activate_destination_on_arrival
                                      === true,
                                    event.target.checked
                                  )
                                }
                                disabled={isWritingPoint}
                                className="h-4 w-4 shrink-0 accent-emerald-300"
                              />
                              <span>
                                Repetir desde el destino (simular clic)
                              </span>
                            </label>
                          </>
                        )}
                        {point.action_type === "model_raven" && !route && (
                          <p className="tree-point-editor__wide-field w-full text-[9px] text-white/45">
                            Elegí un destino para que aparezcan los controles de
                            velocidad y curvatura del tramo.
                          </p>
                        )}
                        {route && (
                          <>
                            <label className="flex items-center gap-1">
                              <span
                                className="text-[9px] text-white/50"
                                title="Menos tiempo hace que el cuervo vuele más rápido"
                              >
                                Velocidad
                              </span>
                              <input
                                type="range"
                                aria-label={`Velocidad del recorrido desde el punto ${index + 1}`}
                                aria-valuetext={getRouteSpeedLabel(
                                  routeDurationPreview[route.id]
                                    ?? route.duration_ms
                                    ?? DEFAULT_ROUTE_DURATION_MS
                                )}
                                min={MIN_ROUTE_DURATION_MS}
                                max={MAX_ROUTE_DURATION_MS}
                                step={ROUTE_DURATION_STEP_MS}
                                value={
                                  routeDurationPreview[route.id]
                                    ?? route.duration_ms
                                    ?? DEFAULT_ROUTE_DURATION_MS
                                }
                                onChange={(event) => {
                                  setRouteDurationPreview((current) => ({
                                    ...current,
                                    [route.id]: Number(event.target.value),
                                  }));
                                }}
                                onPointerUp={(event) =>
                                  commitRouteSpeed(
                                    point.id,
                                    route,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  commitRouteSpeed(
                                    point.id,
                                    route,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setRouteDurationPreview((current) => {
                                    const next = { ...current };
                                    delete next[route.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-24 cursor-pointer accent-emerald-300 sm:w-28"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-20 text-[9px] font-semibold text-white/75"
                              >
                                {getRouteSpeedLabel(
                                  routeDurationPreview[route.id]
                                    ?? route.duration_ms
                                    ?? DEFAULT_ROUTE_DURATION_MS
                                )}
                              </output>
                            </label>
                            <label className="flex items-center gap-1">
                              <span className="sr-only">
                                Curvatura del tramo desde el punto {index + 1}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-[9px] text-white/50"
                                title="0 = más recto · 1 = suavizado normal · 2 = más curvo"
                              >
                                Curva
                              </span>
                              <input
                                type="range"
                                aria-label={`Curvatura del tramo desde el punto ${index + 1}`}
                                aria-valuetext={getRouteCurvatureLabel(
                                  routeCurvaturePreview[route.id]
                                    ?? route.curvature
                                    ?? DEFAULT_ROUTE_CURVATURE
                                )}
                                min={MIN_ROUTE_CURVATURE}
                                max={MAX_ROUTE_CURVATURE}
                                step={ROUTE_CURVATURE_STEP}
                                value={
                                  routeCurvaturePreview[route.id]
                                    ?? route.curvature
                                    ?? DEFAULT_ROUTE_CURVATURE
                                }
                                onChange={(event) => {
                                  setRouteCurvaturePreview((current) => ({
                                    ...current,
                                    [route.id]: Number(event.target.value),
                                  }));
                                }}
                                onPointerUp={(event) =>
                                  commitRouteCurvature(
                                    point.id,
                                    route,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onKeyUp={(event) =>
                                  commitRouteCurvature(
                                    point.id,
                                    route,
                                    Number(event.currentTarget.value)
                                  )
                                }
                                onPointerCancel={() =>
                                  setRouteCurvaturePreview((current) => {
                                    const next = { ...current };
                                    delete next[route.id];
                                    return next;
                                  })
                                }
                                disabled={isWritingPoint}
                                className="h-3 w-16 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-16 text-[9px] text-white/65"
                              >
                                {getRouteCurvatureLabel(
                                  routeCurvaturePreview[route.id]
                                    ?? route.curvature
                                    ?? DEFAULT_ROUTE_CURVATURE
                                )}
                              </output>
                            </label>
                            <button
                              type="button"
                              onClick={() => removePointRoute(route)}
                              disabled={isWritingPoint}
                              aria-label={`Eliminar recorrido desde el punto ${index + 1}`}
                              title="Eliminar recorrido"
                              className="flex h-5 w-5 items-center justify-center rounded-full border border-red-200/20 text-xs text-red-200/80 transition hover:bg-red-300/10 hover:text-red-100 disabled:opacity-40"
                            >
                              ×
                            </button>
                          </>
                        )}
                          </div>
                        </details>
                        <button
                          type="button"
                          onClick={() => focusPointInScene(point)}
                          disabled={pointsLoading}
                          aria-label={`Enfocar punto ${index + 1} en la escena`}
                          title="Enfocar en la escena"
                          className="grid h-10 w-10 shrink-0 place-items-center self-start rounded-lg border border-emerald-200/20 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:opacity-40"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="h-5 w-5"
                          >
                            <circle cx="12" cy="12" r="7.5" />
                            <circle cx="12" cy="12" r="2" />
                            <path d="M12 2v3M22 12h-3M12 22v-3M2 12h3" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => removePoint(point)}
                          disabled={pointsLoading || isWritingPoint}
                          aria-label={`Eliminar punto ${index + 1}${
                            hasConnectedRoutes ? " y sus recorridos conectados" : ""
                          }`}
                          title={
                            hasConnectedRoutes
                              ? "Elimina el punto y sus recorridos conectados"
                              : "Eliminar punto"
                          }
                          className="shrink-0 self-start rounded border border-red-200/20 px-1.5 py-1.5 text-[9px] font-semibold text-red-200/80 transition hover:bg-red-300/10 hover:text-red-100 disabled:opacity-40"
                        >
                          Eliminar
                        </button>
                      </li>
                    );
                          })}
                          </ol>
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-sm text-white/75">
                      No hay puntos que coincidan con la búsqueda y el filtro.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPointSearch("");
                        setPointTaskFilter("all");
                      }}
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}
                </>
              )}
              </div>
            </section>
          )}
          <div className="min-w-0 space-y-4">
          {canEditPoints && (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm shadow-lg sm:px-4 ${
                captureEnabled
                  ? "border-emerald-200/40 bg-emerald-950/85 text-emerald-50"
                  : "border-white/15 bg-slate-950/85 text-white/85"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                {!spectatorMode && (
                  <>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={captureEnabled}
                        onChange={(event) =>
                          setCaptureEnabled(event.target.checked)
                        }
                        disabled={pointsLoading || isWritingPoint}
                        aria-describedby="tree-point-capture-status"
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className="relative h-6 w-11 rounded-full bg-white/20 transition-colors after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:bg-emerald-300/60 peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-emerald-200"
                      />
                      <span className="font-semibold">Marcar puntos</span>
                    </label>
                    <button
                      type="button"
                      aria-pressed={touchTargetView}
                      aria-label={
                        touchTargetView
                          ? "Ocultar siluetas de las áreas táctiles"
                          : "Mostrar siluetas de las áreas táctiles"
                      }
                      title="Vista de toque: muestra el contorno de cada área táctil"
                      onClick={() =>
                        setTouchTargetView((visible) => !visible)
                      }
                      className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
                        touchTargetView
                          ? "border-cyan-200/45 bg-cyan-200/10 text-cyan-50"
                          : "border-white/15 text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span aria-hidden="true" className="mr-1.5">◉</span>
                      Vista de toque
                    </button>
                    <button
                      type="button"
                      aria-pressed={hideEditorMarkers}
                      aria-label={
                        hideEditorMarkers
                          ? "Mostrar los números y marcas de los puntos"
                          : "Ocultar los números y las marcas de los puntos para ver la escena como en modo espectador"
                      }
                      title="Oculta los números y las marcas del editor para ver la escena como en modo espectador"
                      onClick={() =>
                        setHideEditorMarkers((hidden) => !hidden)
                      }
                      className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
                        hideEditorMarkers
                          ? "border-emerald-200/40 bg-emerald-200/10 text-emerald-100"
                          : "border-white/15 text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {hideEditorMarkers ? "Mostrar números" : "Ocultar números"}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-pressed={spectatorMode}
                  aria-label={
                    spectatorMode
                      ? "Salir del modo espectador"
                      : "Activar modo espectador y ocultar los puntos"
                  }
                  onClick={() => {
                    if (!spectatorMode) setCaptureEnabled(false);
                    setSpectatorMode((current) => !current);
                  }}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
                    spectatorMode
                      ? "border-emerald-200/30 bg-emerald-200/10 text-emerald-100"
                      : "border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {spectatorMode ? "Volver al editor" : "Modo espectador"}
                </button>
              </div>
              {!spectatorMode && (
                <p
                  id="tree-point-capture-status"
                  role="status"
                  aria-live="polite"
                  className="text-xs text-white/75"
                >
                  {pointsLoading
                    ? "Cargando puntos…"
                    : isWritingPoint
                      ? "Guardando cambio…"
                      : captureEnabled
                        ? "Activo: tocá la escena para agregar un punto."
                        : "Desactivado"}
                </p>
              )}
            </div>
          )}
          <div ref={panoramaRef} className="min-w-0 scroll-mt-3">
            <PanoramaCanvas
              key={activeTree.id}
              panorama={activeTree.panorama}
              alternatePanorama={activeTree.videoPanorama}
              colorPanorama={activeTree.colorPanorama}
              fallbackColorPanorama={activeTree.colorPanoramaFallback}
              title={activeTree.name}
              hotspots={activeTree.hotspots}
              language={language}
              pointEditor={captureEnabled && !spectatorMode}
              showEditorMarkers={canEditPoints && !spectatorMode}
              hideEditorMarkers={hideEditorMarkers}
              showTouchTargetSilhouettes={touchTargetView}
              showHotspotSignals={showHotspotSignals}
              onToggleHotspotSignals={() =>
                setShowHotspotSignals((visible) => !visible)
              }
              databaseHotspots={editorPoints}
              databaseRoutes={editorRoutes}
              ravenRoutePreviewRequest={
                ravenRoutePreviewRequest?.treeId === activeTree.id
                  ? ravenRoutePreviewRequest
                  : null
              }
              onRavenRoutePreviewComplete={(previewId) =>
                setRavenRoutePreviewRequest((current) =>
                  current?.previewId === previewId ? null : current
                )
              }
              selectedDatabaseHotspotId={selectedPointId}
              selectedDatabaseHotspotIds={selectedMeasurePointIds}
              moveSelectedPointsTogether={
                moveSelectedPointsTogether
                && selectedMeasurePointIds.length > 1
              }
              onSelectDatabaseHotspot={selectPointFromScene}
              selectPointOnSceneTap={isDesktopPointEditor}
              onCapturePoint={saveCoordinatePoint}
              onAchievementRequest={requestAchievement}
              onMovePoint={saveHotspotPosition}
              focusPointRequest={
                focusPointRequest?.treeId === activeTree.id
                  ? focusPointRequest
                  : null
              }
              achievementPrompt={achievementPrompt}
              onAcceptAchievement={acceptAchievement}
              onCloseAchievement={closeAchievementPrompt}
            />
          </div>
          {isAchievementGlossaryOpen && (
            <TreeAchievementGlossary
              achievements={achievementGlossaryEntries}
              unlockedCodes={unlockedTreeAchievementCodes}
              loading={treeAchievementCatalogLoading}
              error={treeAchievementCatalogError}
              onClose={() => setIsAchievementGlossaryOpen(false)}
              onSelectPoint={selectAchievementReference}
            />
          )}

          <nav
            aria-label="Navegación entre árboles"
            className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/45 px-3 py-2 text-white"
          >
            <button
              type="button"
              onClick={() => moveTree(-1)}
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/75 transition hover:bg-white/10"
            >
              ← Anterior
            </button>
            <span className="text-xs text-white/40">
              {currentPosition + 1} / {TREE_COUNT}
            </span>
            <button
              type="button"
              onClick={() => moveTree(1)}
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/75 transition hover:bg-white/10"
            >
              Siguiente →
            </button>
          </nav>

          <section className="rounded-2xl border border-white/10 bg-slate-950/45 p-4 text-white sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/70">
                  {activeRegion.title}
                </p>
                <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                  {language === "es" ? activeTree.name : activeTree.nameEn}
                </h2>
                <p className="mt-1 text-sm italic text-white/55">
                  {activeTree.scientificName}
                </p>
              </div>

              <div
                className="flex shrink-0 rounded-full border border-white/10 bg-black/20 p-1"
                role="group"
                aria-label="Idioma de la descripción"
              >
                {["es", "en"].map((locale) => (
                  <button
                    key={locale}
                    type="button"
                    onClick={() => setLanguage(locale)}
                    aria-pressed={language === locale}
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase transition ${
                      language === locale
                        ? "bg-white/15 text-white"
                        : "text-white/45 hover:text-white/80"
                    }`}
                  >
                    {locale}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-white/75">
              {activeTree.description[language]}
            </p>
          </section>
          </div>
          </div>
        </article>
      </div>
    </main>
  );
}
