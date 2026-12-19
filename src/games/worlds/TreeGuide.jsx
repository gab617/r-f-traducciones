/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PanoramaCanvas } from "./components/PanoramaCanvas";
import { TREE_COUNT, TREE_REGIONS } from "./data/treeGuide";
import {
  awardTreeHotspotAchievement,
  createTreeAchievement,
  fetchTreeAchievementCatalog,
} from "../../features/achievements/services/achievementService";
import {
  createTreeHotspot,
  deleteTreeHotspot,
  deleteTreeHotspotRoute,
  fetchTreeHotspots,
  fetchTreeHotspotRoutes,
  saveTreeHotspotRoute,
  updateTreeHotspotAction,
  updateTreeHotspotPosition,
  watchTreeHotspotEditorAccess,
} from "./services/treeHotspotService";
import {
  getTreeHotspotTaskData,
  TREE_HOTSPOT_TASKS,
} from "./data/treeHotspotTasks";

const INITIAL_REGION = TREE_REGIONS[0];
const INITIAL_TREE = INITIAL_REGION.trees[0];
const DEFAULT_ROUTE_DURATION_MS = 850;
const MIN_ROUTE_DURATION_MS = 300;
const MAX_ROUTE_DURATION_MS = 2500;
const ROUTE_DURATION_STEP_MS = 50;
const DEFAULT_RAVEN_SCALE = 1;
const MIN_RAVEN_SCALE = 0.1;
const MAX_RAVEN_SCALE = 2.5;
const RAVEN_SCALE_STEP = 0.1;
const DEFAULT_RAVEN_FLIGHT_SPEED = 1;
const MIN_RAVEN_FLIGHT_SPEED = 0.25;
const MAX_RAVEN_FLIGHT_SPEED = 2.5;
const RAVEN_FLIGHT_SPEED_STEP = 0.05;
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
  region.trees.map((tree) => ({ regionId: region.id, treeId: tree.id }))
);

function getTreePosition(regionId, treeId) {
  return ALL_TREES.findIndex(
    (item) => item.regionId === regionId && item.treeId === treeId
  );
}

function getRouteSpeedLabel(durationMs) {
  const speed =
    durationMs <= 700 ? "Rápida" : durationMs >= 1400 ? "Lenta" : "Normal";
  return `${speed} · ${(durationMs / 1000).toFixed(2)} s`;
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
  const [ravenScalePreview, setRavenScalePreview] = useState({});
  const [ravenFlightSpeedPreview, setRavenFlightSpeedPreview] = useState({});
  const [pointsLoading, setPointsLoading] = useState(false);
  const [pointsError, setPointsError] = useState("");
  const [isWritingPoint, setIsWritingPoint] = useState(false);
  const [isCreatingAchievement, setIsCreatingAchievement] = useState(false);
  const [canEditPoints, setCanEditPoints] = useState(false);
  const [captureEnabled, setCaptureEnabled] = useState(false);
  const [spectatorMode, setSpectatorMode] = useState(false);
  const [pointsPanelCollapsed, setPointsPanelCollapsed] = useState(false);
  const [newPointTask, setNewPointTask] = useState("zoom");
  const [treeAchievementCatalog, setTreeAchievementCatalog] = useState([]);
  const [treeAchievementCatalogLoading, setTreeAchievementCatalogLoading] =
    useState(true);
  const [newAchievementTitle, setNewAchievementTitle] = useState("");
  const [newAchievementIcon, setNewAchievementIcon] = useState("🌳");
  const [isAchievementIconPickerOpen, setIsAchievementIconPickerOpen] =
    useState(false);
  const [achievementPrompt, setAchievementPrompt] = useState(null);
  const isWritingPointRef = useRef(false);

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
  const editorPoints =
    savedPointList.treeId === activeTree.id ? savedPointList.points : [];
  const editorRoutes =
    savedRouteList.treeId === activeTree.id ? savedRouteList.routes : [];
  const routesByStartId = new Map(
    editorRoutes.map((route) => [route.from_hotspot_id, route])
  );

  useEffect(() => {
    setExpandedRegionId(activeRegion.id);
  }, [activeRegion.id]);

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
      }
    });
  }, []);

  useEffect(() => {
    let isCurrent = true;
    fetchTreeAchievementCatalog()
      .then((catalog) => {
        if (isCurrent) setTreeAchievementCatalog(catalog);
      })
      .catch((error) => {
        if (isCurrent) {
          setPointsError(`No se pudo cargar el catálogo de logros: ${error.message}`);
        }
      })
      .finally(() => {
        if (isCurrent) setTreeAchievementCatalogLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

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

  const saveHotspotPosition = async (pointId, position) => {
    if (!canEditPoints || isWritingPointRef.current) return false;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      const updatedPoint = await updateTreeHotspotPosition(
        pointId,
        position.u,
        position.v
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (point) => point.id === pointId ? updatedPoint : point
        ),
      }));
      return true;
    } catch (error) {
      setPointsError(`No se pudo mover el punto: ${error.message}`);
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
      const updatedPoint = await updateTreeHotspotAction(
        pointId,
        actionType,
        getTreeHotspotTaskData(actionType)
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map((point) =>
          point.id === pointId ? updatedPoint : point
        ),
      }));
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

  const changePointAchievement = async (point, achievementCode) => {
    if (!canEditPoints || isWritingPointRef.current) return;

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
        "achievement",
        actionData
      );
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : []).map(
          (savedPoint) => savedPoint.id === point.id ? updatedPoint : savedPoint
        ),
      }));
    } catch (error) {
      setPointsError(`No se pudo asignar el logro al punto: ${error.message}`);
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

  const requestAchievement = (hotspot) => {
    if (treeAchievementCatalogLoading) return;
    const achievementCode = hotspot.action_data?.achievement_code;
    const achievement = treeAchievementCatalog.find(
      (item) => item.code === achievementCode
    ) ?? null;
    setAchievementPrompt({
      hotspot,
      achievement,
      status: achievement ? "confirm" : "unavailable",
      error: "",
    });
  };

  const closeAchievementPrompt = () => setAchievementPrompt(null);

  const acceptAchievement = async () => {
    const hotspot = achievementPrompt?.hotspot;
    if (!hotspot || achievementPrompt.status === "saving") return;

    setAchievementPrompt((current) => ({ ...current, status: "saving", error: "" }));
    try {
      const result = await awardTreeHotspotAchievement(hotspot.id);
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
    durationMs = DEFAULT_ROUTE_DURATION_MS
  ) => {
    if (!canEditPoints || pointsLoading || isWritingPointRef.current) return;

    const existingRoute = routesByStartId.get(fromHotspotId);
    if (!toHotspotId && !existingRoute) return;
    if (
      existingRoute?.to_hotspot_id === toHotspotId
      && Number(existingRoute.duration_ms) === Number(durationMs)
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
    void changePointRoute(pointId, route.to_hotspot_id, durationMs);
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

    const hasConnectedRoutes = editorRoutes.some(
      (route) =>
        route.from_hotspot_id === point.id || route.to_hotspot_id === point.id
    );
    const confirmation = hasConnectedRoutes
      ? "¿Eliminar este punto? También se eliminarán sus recorridos conectados."
      : "¿Eliminar este punto de interacción?";
    if (!window.confirm(confirmation)) return;

    isWritingPointRef.current = true;
    setIsWritingPoint(true);
    setPointsError("");
    try {
      await deleteTreeHotspot(point.id);
      setSavedPointList((current) => ({
        treeId: activeTree.id,
        points: (current.treeId === activeTree.id ? current.points : [])
          .filter((item) => item.id !== point.id),
      }));
      setSavedRouteList((current) => ({
        treeId: activeTree.id,
        routes: (current.treeId === activeTree.id ? current.routes : [])
          .filter(
            (route) =>
              route.from_hotspot_id !== point.id
              && route.to_hotspot_id !== point.id
          ),
      }));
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

      <div className="grid gap-2 lg:grid-cols-[minmax(17rem,0.3fr)_minmax(0,1fr)] lg:gap-4">
        <aside className="order-1 min-w-0 lg:order-1">
          <section
            aria-label="Explorar árboles por región"
            className="rounded-2xl border border-white/10 bg-slate-950/45 p-2.5 text-white sm:p-3"
          >
            <header className="mb-2 flex items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-100/85">
                Explorar por región
              </h2>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white/55">
                {String(currentPosition + 1).padStart(2, "0")} / {TREE_COUNT}
              </span>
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
                            aria-label={`Ir a ${tree.name}, número ${tree.imageNumber} de ${TREE_COUNT}`}
                            className={`flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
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

        <article className="order-2 min-w-0 space-y-4 lg:order-2">
          {canEditPoints && (
            <section
              className="space-y-1 rounded-xl border border-emerald-200/20 bg-slate-950/60 p-2 text-[10px] text-white/75"
              aria-label="Herramientas para puntos de interacción"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-emerald-100">
                  {spectatorMode
                    ? "Modo espectador · marcadores ocultos"
                    : `${captureEnabled ? "Marcando puntos" : "Editor de puntos"} · ${editorPoints.length}`}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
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
                    className={`rounded-md border px-2 py-1 text-[9px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 ${
                      spectatorMode
                        ? "border-emerald-200/30 bg-emerald-200/10 text-emerald-100"
                        : "border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {spectatorMode ? "Volver al editor" : "Modo espectador"}
                  </button>
                  {!spectatorMode && (
                    <button
                      type="button"
                      aria-expanded={!pointsPanelCollapsed}
                      aria-controls="tree-hotspot-editor-content"
                      aria-label={
                        pointsPanelCollapsed
                          ? "Mostrar herramientas y puntos marcados"
                          : "Minimizar herramientas y puntos marcados"
                      }
                      onClick={() =>
                        setPointsPanelCollapsed((collapsed) => !collapsed)
                      }
                      className="rounded-md border border-white/15 px-2 py-1 text-[9px] font-semibold text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
                    >
                      {pointsPanelCollapsed ? "Mostrar" : "Minimizar"}
                    </button>
                  )}
                </div>
              </div>
              <div
                id="tree-hotspot-editor-content"
                hidden={pointsPanelCollapsed || spectatorMode}
                className="space-y-1"
              >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={captureEnabled}
                    onChange={(event) => setCaptureEnabled(event.target.checked)}
                    disabled={pointsLoading || isWritingPoint}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-5 w-9 rounded-full bg-white/15 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:bg-emerald-300/50 peer-checked:after:translate-x-4 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-emerald-200"
                  />
                  <span className="font-semibold text-emerald-100">
                    Marcar puntos
                  </span>
                </label>

                <label className="flex items-center gap-1.5">
                  <span className="text-white/50">Tarea nueva</span>
                  <select
                    value={newPointTask}
                    onChange={(event) => setNewPointTask(event.target.value)}
                    className="rounded-md border border-white/10 bg-slate-900 px-2 py-1 text-[10px] text-white"
                  >
                    {TREE_HOTSPOT_TASKS.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.label}
                      </option>
                    ))}
                  </select>
                </label>

                <p className="text-white/55">
                  {pointsLoading
                    ? "Cargando puntos…"
                    : isWritingPoint
                      ? "Guardando cambio…"
                      : captureEnabled
                        ? "Tocá para guardar · usá +/− para acercar · arrastrá para mirar"
                        : `${editorPoints.length} puntos guardados`}
                </p>
              </div>
              <details className="rounded-lg border border-emerald-200/10 bg-white/[0.03]">
                <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 font-semibold text-emerald-100 hover:bg-white/[0.04]">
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
              {editorPoints.length > 0 && (
                <details className="rounded-lg border border-white/10 bg-white/[0.02]">
                  <summary className="cursor-pointer px-2 py-1 text-white/55 hover:text-white/80">
                    Ayuda para editar puntos y recorridos
                  </summary>
                  <div className="space-y-1 border-t border-white/10 px-2 py-1.5 text-white/55">
                    <p>Mantené presionado un punto marcado y arrastralo para reubicarlo.</p>
                    {editorPoints.length > 1 && (
                      <p>
                        Para el cuervo, conectá cada parada con la siguiente; la última vuelve al origen.
                        Los demás modelos viajan una vez y, sin modelo, se desplaza la cámara.
                      </p>
                    )}
                  </div>
                </details>
              )}
              {editorPoints.length > 0 && (
                <ol
                  className="max-h-[32svh] space-y-1 overflow-y-auto overscroll-contain pr-1 sm:max-h-64"
                  aria-label="Puntos, tareas y recorridos"
                >
                  {editorPoints.map((point, index) => {
                    const route = routesByStartId.get(point.id);
                    const taskLabel =
                      TREE_HOTSPOT_TASKS.find(
                        (task) => task.id === point.action_type
                      )?.label ?? "Sin tarea";
                    const hasInteractiveAction =
                      point.action_type === "look"
                      || point.action_type === "zoom"
                      || point.action_type === "achievement"
                      || Boolean(route);
                    return (
                      <li
                        key={point.id}
                        className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]"
                      >
                        <details name="tree-hotspot-point">
                          <summary className="flex min-h-10 cursor-pointer items-center gap-2 px-2.5 py-2 text-left transition hover:bg-white/[0.05]">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-200/10 font-mono text-[10px] font-bold text-emerald-100">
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
                          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 bg-black/10 p-2">
                        <span className="font-mono text-[9px] text-white/45">
                          U {Number(point.u).toFixed(4)} · V{" "}
                          {Number(point.v).toFixed(4)}
                        </span>
                        <select
                          aria-label={`Tarea del punto ${index + 1}`}
                          value={point.action_type ?? "unassigned"}
                          onChange={(event) =>
                            changePointTask(point.id, event.target.value)
                          }
                          disabled={isWritingPoint}
                          className="max-w-36 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                        >
                          {TREE_HOTSPOT_TASKS.map((task) => (
                            <option key={task.id} value={task.id}>
                              {task.label}
                            </option>
                          ))}
                        </select>
                        {hasInteractiveAction && (
                          <label className="flex items-center gap-1">
                              <span className="text-white/50">Estilo</span>
                            <select
                              aria-label={`Señal del punto ${index + 1}`}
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
                              className="max-w-24 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                            >
                              <option value="pulse">Estrella pulsante</option>
                              <option value="icon">Estrella fija</option>
                              <option value="ring">Anillo pulsante</option>
                              <option value="dot">Punto luminoso</option>
                              <option value="none">Invisible</option>
                            </select>
                          </label>
                        )}
                        {point.action_type === "model_raven" && (
                          <>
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
                          </>
                        )}
                        <label className="flex items-center gap-1">
                          <span className="text-white/50">Logro</span>
                          <select
                            aria-label={`Logro que entrega el punto ${index + 1}`}
                            value={
                              point.action_type === "achievement"
                                ? point.action_data?.achievement_code ?? ""
                                : ""
                            }
                            onChange={(event) => {
                              const achievementCode = event.target.value;
                              if (achievementCode) {
                                void changePointAchievement(point, achievementCode);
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
                        </label>
                        <label>
                          <span className="sr-only">
                            Destino del recorrido desde el punto {index + 1}
                          </span>
                          <select
                            aria-label={`Destino del recorrido desde el punto ${index + 1}`}
                            value={route?.to_hotspot_id ?? ""}
                            onChange={(event) =>
                              changePointRoute(
                                point.id,
                                event.target.value,
                                route?.duration_ms ?? DEFAULT_ROUTE_DURATION_MS
                              )
                            }
                            disabled={pointsLoading || isWritingPoint}
                            className="max-w-40 rounded border border-white/10 bg-slate-900 px-1 py-0.5 text-[9px] text-white"
                          >
                            <option value="">Sin recorrido</option>
                            {editorPoints
                              .filter((destination) => destination.id !== point.id)
                              .map((destination) => {
                                const destinationIndex = editorPoints.findIndex(
                                  (item) => item.id === destination.id
                                );
                                return (
                                  <option
                                    key={destination.id}
                                    value={destination.id}
                                  >
                                    Ir al punto {String(destinationIndex + 1).padStart(2, "0")}
                                  </option>
                                );
                              })}
                          </select>
                        </label>
                        {route && (
                          <>
                            <label className="flex items-center gap-1">
                              <span className="sr-only">
                                Velocidad del recorrido desde el punto {index + 1}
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
                                className="h-3 w-20 cursor-pointer accent-emerald-300"
                              />
                              <output
                                aria-live="polite"
                                className="min-w-16 text-[9px] text-white/65"
                              >
                                {getRouteSpeedLabel(
                                  routeDurationPreview[route.id]
                                    ?? route.duration_ms
                                    ?? DEFAULT_ROUTE_DURATION_MS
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
                        <button
                          type="button"
                          onClick={() => removePoint(point)}
                          disabled={pointsLoading || isWritingPoint}
                          aria-label={`Eliminar punto ${index + 1}`}
                          title="Eliminar punto"
                          className="rounded border border-red-200/20 px-1.5 py-0.5 text-[9px] font-semibold text-red-200/80 transition hover:bg-red-300/10 hover:text-red-100 disabled:opacity-40"
                        >
                          Eliminar
                        </button>
                          </div>
                        </details>
                      </li>
                    );
                  })}
                </ol>
              )}
              </div>
            </section>
          )}
          <div ref={panoramaRef} className="scroll-mt-3">
            <PanoramaCanvas
              key={activeTree.id}
              panorama={activeTree.panorama}
              colorPanorama={activeTree.colorPanorama}
              title={activeTree.name}
              hotspots={activeTree.hotspots}
              language={language}
              pointEditor={captureEnabled && !spectatorMode}
              showEditorMarkers={canEditPoints && !spectatorMode}
              databaseHotspots={editorPoints}
              databaseRoutes={editorRoutes}
              onCapturePoint={saveCoordinatePoint}
              onAchievementRequest={requestAchievement}
              onMovePoint={saveHotspotPosition}
              achievementPrompt={achievementPrompt}
              onAcceptAchievement={acceptAchievement}
              onCloseAchievement={closeAchievementPrompt}
            />
          </div>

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

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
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
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
