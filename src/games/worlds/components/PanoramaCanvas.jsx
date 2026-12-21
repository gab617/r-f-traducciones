/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createAntTrail3D } from "./AntTrail3D";
import { createLadybug3D } from "./Ladybug3D";
import { createRaven3D } from "./Raven3D";
import { TreeAchievementPrompt } from "./TreeAchievementPrompt";
import { TreeExplorationInfo } from "./TreeExplorationInfo";
import {
  getTreeHotspotAnimationDelayMs,
  getTreeHotspotAnimationStart,
  getTreeRavenFlightPattern,
  getTreeHotspotExplorationFact,
  getTreeHotspotTriggerIds,
  TREE_ANT_TRAIL_CONFIG,
  TREE_HOTSPOT_INDICATOR_STATES,
  TREE_RAVEN_ORBIT_RADIUS_CONFIG,
  TREE_ROUTE_DURATION_CONFIG,
} from "../data/treeHotspotTasks";

const VERTICAL_LIMIT = Math.PI / 2 - 0.08;
const DRAG_SENSITIVITY = 0.004;
const TAP_DRAG_THRESHOLD = 9;
const HOTSPOT_RADIUS = 8.7;
const INITIAL_DOWNWARD_PITCH = -0.78;
const INITIAL_VIEW_TRANSITION_MS = 3200;
const EMPTY_HOTSPOTS = [];
const NOOP = () => {};
const ZOOM_LEVELS = [1.5, 2, 3, 4, 5, 6, 8, 10];
const POINT_EDITOR_ZOOM_LEVELS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
const MIN_ZOOM_FOV = 5;
const DEFAULT_TAP_TARGET_SCALE = 1;
// Keep the navigation badge hidden until scene sequences are assigned.
const SHOW_SEQUENCE_NAVIGATION = false;
const MIN_TAP_TARGET_SCALE = 0.25;
const MAX_TAP_TARGET_SCALE = 2.5;
const HOTSPOT_MODEL_EFFECTS = {
  model_leaf: "leaf",
  model_flower: "bloom",
  model_trunk: "trunk",
  model_raven: "raven",
  model_ladybug: "ladybug",
  model_ant_trail: "ant_trail",
};
const ANIMATED_EFFECT_TYPES = new Set(["raven", "ladybug", "ant_trail"]);
const DEFAULT_RAVEN_ORBIT_SPEED = 0.8;
const MIN_ROUTE_DURATION_MS = TREE_ROUTE_DURATION_CONFIG.minMs;
const MAX_ROUTE_DURATION_MS = TREE_ROUTE_DURATION_CONFIG.maxMs;
const MAX_CAMERA_TRANSITION_DURATION_MS = 2500;

function isAnimatedHotspot(hotspot) {
  return ANIMATED_EFFECT_TYPES.has(
    HOTSPOT_MODEL_EFFECTS[hotspot?.action_type]
  );
}

function hasAnimationTriggerIds(hotspot) {
  return getTreeHotspotTriggerIds(hotspot?.action_data).length > 0;
}

function needsTapToStartAnimation(hotspot) {
  return (
    isAnimatedHotspot(hotspot)
    && getTreeHotspotAnimationStart(hotspot?.action_data) === "activate"
  );
}

function isHotspotInteractive(hotspot, hasRoute) {
  return (
    hotspot.action_type === "look"
    || hotspot.action_type === "zoom"
    || hasAssignedHotspotAchievement(hotspot)
    || Boolean(getTreeHotspotExplorationFact(hotspot.action_data))
    || hasRoute
    || needsTapToStartAnimation(hotspot)
    || hasAnimationTriggerIds(hotspot)
  );
}

function isHotspotActionable(hotspot, showEditorMarkers, hasRoute) {
  return showEditorMarkers || isHotspotInteractive(hotspot, hasRoute);
}

function getMagnifiedFov(baseFov, magnification) {
  const halfAngle = (baseFov * Math.PI) / 360;
  return (2 * Math.atan(Math.tan(halfAngle) / magnification) * 180) / Math.PI;
}

function getMagnificationFromFov(baseFov, currentFov) {
  return Math.tan((baseFov * Math.PI) / 360)
    / Math.tan((currentFov * Math.PI) / 360);
}

function getTapTargetScale(actionData) {
  const configuredScale = Number(actionData?.tapTargetScale);
  return THREE.MathUtils.clamp(
    Number.isFinite(configuredScale)
      ? configuredScale
      : DEFAULT_TAP_TARGET_SCALE,
    MIN_TAP_TARGET_SCALE,
    MAX_TAP_TARGET_SCALE
  );
}

function getHotspotLabel(hotspot, language) {
  if (typeof hotspot.label === "string") return hotspot.label;
  return hotspot.label[language] ?? hotspot.label.es;
}

function hasAssignedHotspotAchievement(hotspot) {
  return hotspot.action_type === "achievement"
    || (
      hotspot.action_type.startsWith("model_")
      && Boolean(hotspot.action_data?.achievement_code)
    );
}

function getPanoramaPosition({ u, v }) {
  const phi = u * Math.PI * 2;
  const theta = v * Math.PI;
  return new THREE.Vector3(
    -Math.cos(phi) * Math.sin(theta),
    Math.cos(theta),
    Math.sin(phi) * Math.sin(theta)
  );
}

function drawHotspotNumber(canvas, number) {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.beginPath();
  context.arc(64, 64, 57, 0, Math.PI * 2);
  context.fillStyle = "rgba(2, 6, 23, 0.94)";
  context.fill();
  context.lineWidth = 6;
  context.strokeStyle = "#a7f3d0";
  context.stroke();
  context.font = "700 43px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#ffffff";
  context.fillText(String(number).padStart(2, "0"), 64, 65);
}

function createPopObject(
  effect,
  trackGeometry,
  trackMaterial,
  scale = 1,
  flightSpeed = 1,
  orbitRadiusScale = 1,
  orbitDirection = 1,
  flightPattern = "orbit",
  headYawDeg = 0
) {
  if (effect === "raven") {
    return createRaven3D(trackGeometry, trackMaterial, {
      orbitRadiusX: 1.5,
      orbitRadiusY: 1.9,
      orbitRadiusScale,
      orbitDirection,
      orbitSpeed: DEFAULT_RAVEN_ORBIT_SPEED * flightSpeed,
      flightPattern,
      headYawDeg,
      spinTurnsPerOrbit: 1,
      scale,
    });
  }
  if (effect === "ant_trail") {
    return createAntTrail3D(trackGeometry, trackMaterial, HOTSPOT_RADIUS);
  }
  if (effect === "ladybug") {
    return createLadybug3D(trackGeometry, trackMaterial);
  }

  const group = new THREE.Group();
  const addMesh = (
    geometry,
    color,
    position,
    scale,
    rotation = [0, 0, 0],
    parent = group
  ) => {
    const material = trackMaterial(
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    const mesh = new THREE.Mesh(trackGeometry(geometry), material);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rotation);
    parent.add(mesh);
    return mesh;
  };

  if (effect === "trunk") {
    addMesh(
      new THREE.CylinderGeometry(0.22, 0.28, 0.48, 12),
      0x9a6b45,
      [0, 0, 0.12],
      [1, 1, 1],
      [Math.PI / 2, 0, 0]
    );
    addMesh(
      new THREE.CircleGeometry(0.23, 16),
      0xf0d4a3,
      [0, 0, 0.38],
      [1, 1, 1]
    );
    addMesh(
      new THREE.TorusGeometry(0.14, 0.018, 6, 18),
      0x7f5335,
      [0, 0, 0.4],
      [1, 1, 1]
    );
  } else if (effect === "leaf") {
    const leafPositions = [
      [-0.16, -0.02, 0.02],
      [0.12, -0.04, 0.04],
      [0, 0.15, 0.06],
    ];
    leafPositions.forEach((position, index) => {
      addMesh(
        new THREE.SphereGeometry(1, 10, 7),
        index === 1 ? 0x9acb74 : 0x6fa45b,
        position,
        [0.1, 0.28, 0.045],
        [0, 0, (index - 1) * 0.7]
      );
    });
  } else {
    const petalCount = 5;
    for (let index = 0; index < petalCount; index += 1) {
      const angle = (index / petalCount) * Math.PI * 2;
      addMesh(
        new THREE.SphereGeometry(1, 10, 7),
        0xfff1d2,
        [Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0.04],
        [0.1, 0.2, 0.07],
        [0, 0, angle + Math.PI / 2]
      );
    }
    addMesh(
      new THREE.SphereGeometry(1, 12, 8),
      0xf5c84c,
      [0, 0, 0.12],
      [0.11, 0.11, 0.11]
    );
  }

  return group;
}

function getModelRotationRadians(actionData, key, min, max) {
  const configuredDegrees = Number(actionData?.[key]);
  const degrees = THREE.MathUtils.clamp(
    Number.isFinite(configuredDegrees) ? configuredDegrees : 0,
    min,
    max
  );
  return THREE.MathUtils.degToRad(degrees);
}

function applyModelRotation(effect, actionData) {
  effect.rotation.set(
    getModelRotationRadians(actionData, "rotationXDeg", -180, 180),
    getModelRotationRadians(actionData, "rotationYDeg", -180, 180),
    getModelRotationRadians(actionData, "rotationDeg", 0, 360)
  );
}

export function PanoramaCanvas({
  panorama,
  alternatePanorama = null,
  colorPanorama = null,
  fallbackColorPanorama = null,
  title,
  hotspots = EMPTY_HOTSPOTS,
  language = "es",
  pointEditor = false,
  showEditorMarkers = false,
  hideEditorMarkers = false,
  showTouchTargetSilhouettes = false,
  showHotspotSignals = true,
  onToggleHotspotSignals = NOOP,
  databaseHotspots = EMPTY_HOTSPOTS,
  databaseRoutes = EMPTY_HOTSPOTS,
  ravenRoutePreviewRequest = null,
  onRavenRoutePreviewComplete = NOOP,
  selectedDatabaseHotspotId = null,
  selectedDatabaseHotspotIds = EMPTY_HOTSPOTS,
  moveSelectedPointsTogether = false,
  focusPointRequest = null,
  onCapturePoint = NOOP,
  onAchievementRequest = NOOP,
  onMovePoint = NOOP,
  onSelectDatabaseHotspot = NOOP,
  selectPointOnSceneTap = false,
  achievementPrompt = null,
  onAcceptAchievement = NOOP,
  onCloseAchievement = NOOP,
}) {
  const viewportRef = useRef(null);
  const mountRef = useRef(null);
  const hotspotActionRef = useRef(() => {});
  const focusPointActionRef = useRef(NOOP);
  const ravenRoutePreviewActionRef = useRef(NOOP);
  const ravenRoutePreviewCompleteActionRef = useRef(
    onRavenRoutePreviewComplete
  );
  const lastFocusedPointRequestRef = useRef(null);
  const lastRavenRoutePreviewRequestRef = useRef(null);
  const capturePointActionRef = useRef(onCapturePoint);
  const achievementRequestActionRef = useRef(onAchievementRequest);
  const movePointActionRef = useRef(onMovePoint);
  const selectDatabaseHotspotActionRef = useRef(onSelectDatabaseHotspot);
  const selectPointOnSceneTapRef = useRef(selectPointOnSceneTap);
  const startPanoramaPlaybackActionRef = useRef(NOOP);
  const loadColorPanoramaActionRef = useRef(NOOP);
  const restoreZoomActionRef = useRef(NOOP);
  const zoomLevelActionRef = useRef(NOOP);
  const zoomAtCurrentViewActionRef = useRef(NOOP);
  const revealColorActionRef = useRef(NOOP);
  const sequenceNavigationActionRef = useRef(NOOP);
  const databaseHotspotsRef = useRef(databaseHotspots);
  const databaseRoutesRef = useRef(databaseRoutes);
  const sequenceHistoryRef = useRef([]);
  const selectedDatabaseHotspotIdRef = useRef(selectedDatabaseHotspotId);
  const selectedDatabaseHotspotIdsRef = useRef(selectedDatabaseHotspotIds);
  const moveSelectedPointsTogetherRef = useRef(moveSelectedPointsTogether);
  const syncDatabaseHotspotsActionRef = useRef(NOOP);
  const syncDatabaseRoutesActionRef = useRef(NOOP);
  const pointEditorRef = useRef(pointEditor);
  const showEditorMarkersRef = useRef(showEditorMarkers);
  const hideEditorMarkersRef = useRef(hideEditorMarkers);
  const showTouchTargetSilhouettesRef = useRef(showTouchTargetSilhouettes);
  const showHotspotSignalsRef = useRef(showHotspotSignals);
  const syncEditorMarkersActionRef = useRef(NOOP);
  const rendererElementRef = useRef(null);
  capturePointActionRef.current = onCapturePoint;
  ravenRoutePreviewCompleteActionRef.current = onRavenRoutePreviewComplete;
  achievementRequestActionRef.current = onAchievementRequest;
  movePointActionRef.current = onMovePoint;
  selectDatabaseHotspotActionRef.current = onSelectDatabaseHotspot;
  selectPointOnSceneTapRef.current = selectPointOnSceneTap;
  databaseHotspotsRef.current = databaseHotspots;
  databaseRoutesRef.current = databaseRoutes;
  selectedDatabaseHotspotIdRef.current = selectedDatabaseHotspotId;
  selectedDatabaseHotspotIdsRef.current = selectedDatabaseHotspotIds;
  moveSelectedPointsTogetherRef.current = moveSelectedPointsTogether;
  pointEditorRef.current = pointEditor;
  showEditorMarkersRef.current = showEditorMarkers;
  hideEditorMarkersRef.current = hideEditorMarkers;
  showTouchTargetSilhouettesRef.current = showTouchTargetSilhouettes;
  showHotspotSignalsRef.current = showHotspotSignals;
  const [loadState, setLoadState] = useState("loading");
  const [isVideoPlaybackBlocked, setIsVideoPlaybackBlocked] = useState(false);
  const [isColorPanoramaLoading, setIsColorPanoramaLoading] = useState(false);
  const [isAlternatePanoramaActive, setIsAlternatePanoramaActive] =
    useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [activeExplorationFact, setActiveExplorationFact] = useState(null);
  const [areSceneControlsExpanded, setAreSceneControlsExpanded] =
    useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(2);
  const [hasColorPanorama, setHasColorPanorama] = useState(false);
  const [isColorRevealed, setIsColorRevealed] = useState(false);
  const [sequenceHistory, setSequenceHistory] = useState([]);
  const sequenceStartPoint = databaseHotspots.find(
    (hotspot) => hotspot.action_type === "initial_view"
  );
  const sequenceStartPointId = sequenceStartPoint?.id ?? null;
  const hasSequenceStart = Boolean(sequenceStartPoint);
  const currentSequencePointId =
    sequenceHistory[sequenceHistory.length - 1] ?? sequenceStartPoint?.id;
  const nextSequenceRoute = databaseRoutes.find(
    (route) => route.from_hotspot_id === currentSequencePointId
  );
  const canAdvanceSequence = Boolean(
    nextSequenceRoute
    && databaseHotspots.some(
      (hotspot) => hotspot.id === nextSequenceRoute.to_hotspot_id
    )
  );
  const updateSequenceHistory = (nextHistory) => {
    sequenceHistoryRef.current = nextHistory;
    setSequenceHistory(nextHistory);
  };
  const activePanorama =
    isAlternatePanoramaActive && alternatePanorama
      ? alternatePanorama
      : panorama;
  const activeHotspot = hotspots.find((hotspot) => hotspot.id === activeHotspotId);
  const pointEditorZoomLevel = isZoomed ? zoomLevel : 1;
  const pointEditorZoomIndex = Math.max(
    0,
    POINT_EDITOR_ZOOM_LEVELS.indexOf(pointEditorZoomLevel)
  );
  const isVideoPanorama = /\.(mp4|webm|ogv)(?:[?#].*)?$/i.test(activePanorama);
  const useColorImageForImageBase =
    Boolean(alternatePanorama)
    && !isAlternatePanoramaActive
    && Boolean(fallbackColorPanorama);
  const activeColorPanorama =
    useColorImageForImageBase ? fallbackColorPanorama : colorPanorama;
  const isColorVideoPanorama =
    /\.(mp4|webm|ogv)(?:[?#].*)?$/i.test(activeColorPanorama ?? "");

  useEffect(() => {
    const currentHistory = sequenceHistoryRef.current;
    if (!sequenceStartPointId) {
      if (currentHistory.length) {
        sequenceHistoryRef.current = [];
        setSequenceHistory([]);
      }
      return;
    }

    if (
      currentHistory.length === 0
      || currentHistory[0] !== sequenceStartPointId
    ) {
      const nextHistory = [sequenceStartPointId];
      sequenceHistoryRef.current = nextHistory;
      setSequenceHistory(nextHistory);
    }
  }, [sequenceStartPointId]);

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === viewportRef.current);
    };

    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreenState);
    };
  }, []);

  const toggleFullscreen = async () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    setFullscreenError("");
    try {
      if (document.fullscreenElement === viewport) {
        await document.exitFullscreen();
      } else {
        await viewport.requestFullscreen();
      }
    } catch {
      setFullscreenError("No se pudo cambiar el modo de pantalla completa.");
    }
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    setLoadState("loading");
    setActiveHotspotId(null);
    setIsZoomed(false);
    setZoomLevel(2);
    setHasColorPanorama(false);
    setIsColorRevealed(false);
    setIsColorPanoramaLoading(false);
    setIsVideoPlaybackBlocked(false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    const initialCameraFov = camera.fov;
    camera.rotation.order = "YXZ";
    camera.rotation.y = -Math.PI / 2;
    camera.rotation.x = INITIAL_DOWNWARD_PITCH;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      setLoadState("webgl-error");
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.domElement.className = "world-panorama-canvas";
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", title);
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.cursor = pointEditorRef.current
      ? "crosshair"
      : "grab";
    rendererElementRef.current = renderer.domElement;
    mount.appendChild(renderer.domElement);

    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    const trackGeometry = (geometry) => {
      geometries.add(geometry);
      return geometry;
    };
    const trackMaterial = (material) => {
      materials.add(material);
      return material;
    };
    const trackTexture = (texture) => {
      textures.add(texture);
      return texture;
    };

    const sphereGeometry = trackGeometry(
      new THREE.SphereGeometry(10, 48, 32)
    );
    const sphereMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    const panoramaSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(panoramaSphere);
    let colorPanoramaSphere = null;
    let colorPanoramaMaterial = null;
    let hasColorPanoramaTexture = false;
    let isColorPanoramaLoading = false;
    let pendingColorRevealTarget = null;
    let colorRevealProgress = 0;
    let colorRevealTarget = null;
    let isZoomLayerActive = false;
    if (
      activeColorPanorama
      && (!isVideoPanorama || isColorVideoPanorama)
    ) {
      colorPanoramaMaterial = trackMaterial(
        new THREE.ShaderMaterial({
          uniforms: {
            colorMap: { value: null },
            viewportSize: { value: new THREE.Vector2(1, 1) },
            lensRadius: { value: 1 },
            featherSize: { value: 1 },
            revealProgress: { value: 0 },
            zoomReveal: { value: 0 },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D colorMap;
            uniform vec2 viewportSize;
            uniform float lensRadius;
            uniform float featherSize;
            uniform float revealProgress;
            uniform float zoomReveal;
            varying vec2 vUv;
            void main() {
              float distanceFromCenter = distance(
                gl_FragCoord.xy,
                viewportSize * 0.5
              );
              float lensAlpha = zoomReveal * (
                1.0 - smoothstep(
                  lensRadius - featherSize,
                  lensRadius + featherSize,
                  distanceFromCenter
                )
              );
              float alpha = max(lensAlpha, revealProgress);
              if (alpha <= 0.0) discard;
              vec3 color = sRGBTransferEOTF(
                texture2D(colorMap, vUv)
              ).rgb;
              float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
              color = mix(vec3(luminance), color, 1.8);
              color = (color - 0.5) * 1.12 + 0.53;
              gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }
          `,
          side: THREE.BackSide,
          transparent: true,
          depthWrite: false,
        })
      );
      colorPanoramaSphere = new THREE.Mesh(
        trackGeometry(new THREE.SphereGeometry(10.02, 48, 32)),
        colorPanoramaMaterial
      );
      colorPanoramaSphere.visible = false;
      scene.add(colorPanoramaSphere);
    }

    let disposed = false;
    let isPanoramaReady = false;
    let isVisible = true;
    let frameId = null;
    let videoFrameId = null;
    let videoElement = null;
    let colorVideoElement = null;
    let popFrameId = null;
    let modelAnimationFrameId = null;
    let cameraFrameId = null;
    let isDragging = false;
    let hasDragged = false;
    const activePointers = new Map();
    let pinchState = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let rotationStartX = 0;
    let rotationStartY = 0;
    let draggedDatabaseHotspot = null;
    let dragOriginalPosition = null;
    let dragOriginalGroupPositions = null;
    let dragLatestPosition = null;
    let currentHotspotId = null;
    let currentInitialViewId = null;
    let pendingInitialView = null;
    const activeRavenEffects = new Set();
    const activeIndicatorObjects = new Set();
    const movingModelEffects = new Map();
    const movementDirection = new THREE.Vector3();
    const cameraFollowDirection = new THREE.Vector3();
    const movementUp = new THREE.Vector3();
    const movementLateral = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const localForward = new THREE.Vector3(1, 0, 0);
    const movementOrientation = new THREE.Matrix4();
    let savedCameraView = null;
    let activeZoomHotspotId = null;
    const setZoomPanoramaLayer = (zoomed) => {
      isZoomLayerActive = zoomed;
      if (zoomed && isColorVideoPanorama && !hasColorPanoramaTexture) {
        loadColorPanoramaActionRef.current();
      }
      if (colorPanoramaMaterial) {
        colorPanoramaMaterial.uniforms.zoomReveal.value = zoomed ? 1 : 0;
      }
      if (colorPanoramaSphere) {
        colorPanoramaSphere.visible =
          hasColorPanoramaTexture
          && (
            zoomed
            || colorRevealProgress > 0
            || colorRevealTarget === 1
          );
      }
      if (
        !zoomed
        && colorRevealProgress === 0
        && colorRevealTarget !== 1
      ) {
        colorVideoElement?.pause();
      }
      databaseHotspotObjects.forEach(syncDatabaseHotspotIndicator);
      scheduleRender();
    };

    const hotspotTargets = [];
    const hotspotObjects = new Map();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const scheduleRender = () => {
      if (disposed || !isVisible || frameId !== null) return;
      frameId = requestAnimationFrame(() => {
        frameId = null;
        if (!disposed && isVisible) renderer.render(scene, camera);
      });
    };
    const arePanoramaVideosPlaying = () =>
      Boolean(
        (videoElement && !videoElement.paused)
        || (colorVideoElement && !colorVideoElement.paused)
      );
    const renderVideoFrame = () => {
      videoFrameId = null;
      if (
        disposed
        || !isVisible
        || !arePanoramaVideosPlaying()
      ) {
        return;
      }
      renderer.render(scene, camera);
      videoFrameId = requestAnimationFrame(renderVideoFrame);
    };
    const startVideoRenderLoop = () => {
      if (
        videoFrameId === null
        && isVisible
        && arePanoramaVideosPlaying()
      ) {
        videoFrameId = requestAnimationFrame(renderVideoFrame);
      }
    };
    const startVideoPlayback = () => {
      if (disposed || !isVisible) return;
      const videosToPlay = [videoElement, colorVideoElement].filter(
        (video) => {
          if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
            return false;
          }
          if (video === colorVideoElement) {
            return (
              isZoomLayerActive
              || colorRevealTarget === 1
              || colorRevealProgress > 0
            );
          }
          return true;
        }
      );
      if (!videosToPlay.length) return;
      if (
        colorVideoElement
        && videosToPlay.includes(colorVideoElement)
        && videoElement
        && videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
      ) {
        try {
          colorVideoElement.currentTime = videoElement.currentTime;
        } catch {
          // Keep the color clip playable if its current frame cannot be aligned.
        }
      }
      void Promise.all(videosToPlay.map((video) => video.play()))
        .then(() => {
          setIsVideoPlaybackBlocked(false);
          startVideoRenderLoop();
        })
        .catch(() => {
          setIsVideoPlaybackBlocked(true);
          scheduleRender();
          startVideoRenderLoop();
        });
    };
    startPanoramaPlaybackActionRef.current = startVideoPlayback;

    let colorRevealStartedAt = 0;
    let colorRevealStartProgress = 0;
    const startColorRevealTransition = (target) => {
      if (!hasColorPanoramaTexture || !colorPanoramaMaterial) return;
      colorRevealTarget = target;
      colorRevealStartProgress = colorRevealProgress;
      colorRevealStartedAt = performance.now();
      colorPanoramaSphere.visible = true;
      if (target === 1) startVideoPlayback();
      if (modelAnimationFrameId === null && isVisible) {
        modelAnimationFrameId = requestAnimationFrame(animateModelEffects);
      }
    };

    revealColorActionRef.current = () => {
      const currentTarget = colorRevealTarget
        ?? (colorRevealProgress >= 0.5 ? 1 : 0);
      const nextTarget = currentTarget === 1 ? 0 : 1;
      if (isColorVideoPanorama && !hasColorPanoramaTexture) {
        pendingColorRevealTarget = nextTarget;
        loadColorPanoramaActionRef.current();
        return;
      }
      setIsColorRevealed(nextTarget === 1);
      startColorRevealTransition(nextTarget);
    };

    const stopRavenFlight = (effectObject) => {
      if (effectObject) {
        activeRavenEffects.delete(effectObject);
      } else {
        activeRavenEffects.clear();
      }

      if (
        activeRavenEffects.size === 0
        && movingModelEffects.size === 0
        && activeIndicatorObjects.size === 0
        && colorRevealTarget === null
        && modelAnimationFrameId !== null
      ) {
        cancelAnimationFrame(modelAnimationFrameId);
        modelAnimationFrameId = null;
      }
    };

    const animateModelEffects = (now) => {
      if (
        disposed
        || !isVisible
        || (
          activeRavenEffects.size === 0
          && movingModelEffects.size === 0
          && activeIndicatorObjects.size === 0
          && colorRevealTarget === null
        )
      ) {
        modelAnimationFrameId = null;
        return;
      }

      movingModelEffects.forEach((movement, effectObject) => {
        if (movement.pausedAt !== null) return;

        const elapsed = now - movement.startedAt;
        const progress = Math.min(elapsed / movement.duration, 1);
        const eased = 1 - (1 - progress) ** 3;
        const inverse = 1 - eased;
        effectObject.position.set(
          inverse * inverse * movement.start.x
            + 2 * inverse * eased * movement.control.x
            + eased * eased * movement.end.x,
          inverse * inverse * movement.start.y
            + 2 * inverse * eased * movement.control.y
            + eased * eased * movement.end.y,
          inverse * inverse * movement.start.z
            + 2 * inverse * eased * movement.control.z
            + eased * eased * movement.end.z
        );
        if (movement.ravenRoute) {
          // Keep the raven upright along the route tangent; interpolating marker
          // quaternions can roll it upside down on return legs.
          movementDirection
            .copy(movement.startTangent)
            .multiplyScalar(1 - eased)
            .addScaledVector(movement.endTangent, eased)
            .normalize();
          movementUp.copy(worldUp);
          if (Math.abs(movementDirection.dot(worldUp)) > 0.98) {
            movementUp.set(0, 0, 1);
          }
          movementLateral
            .crossVectors(movementDirection, movementUp)
            .normalize();
          movementUp
            .crossVectors(movementLateral, movementDirection)
            .normalize();
          movementOrientation.makeBasis(
            movementDirection,
            movementUp,
            movementLateral
          );
          effectObject.quaternion.setFromRotationMatrix(movementOrientation);
          effectObject.userData.setTravelDirection?.(localForward);
        } else {
          effectObject.quaternion
            .copy(movement.startQuaternion)
            .slerp(movement.endQuaternion, eased);
        }
        if (movement.previewState?.followElement) {
          cameraFollowDirection.copy(effectObject.position).normalize();
          camera.rotation.x = Math.asin(
            THREE.MathUtils.clamp(cameraFollowDirection.y, -1, 1)
          );
          const targetYaw = Math.atan2(
            -cameraFollowDirection.x,
            -cameraFollowDirection.z
          );
          const yawDelta = Math.atan2(
            Math.sin(targetYaw - camera.rotation.y),
            Math.cos(targetYaw - camera.rotation.y)
          );
          camera.rotation.y += yawDelta;
        }

        if (progress >= 1) {
          if (movement.ravenRoute) {
            advanceRavenRoute(effectObject, movement);
          } else if (
            movement.activateDestinationOnArrival
            || movement.loopSequenceOnArrival
          ) {
            finishMovementAtDestination(effectObject, movement);
          } else {
            movingModelEffects.delete(effectObject);
            effectObject.userData.setTraveling?.(false);
          }
        }
      });

      activeRavenEffects.forEach((effectObject) => {
        const animateFlight = effectObject.userData.animateFlight;
        if (animateFlight) {
          animateFlight(now / 1000);
        } else {
          activeRavenEffects.delete(effectObject);
        }
      });
      activeIndicatorObjects.forEach((hotspotObject) => {
        const pulse = 0.5 + 0.5 * Math.sin(now / 260);
        const scale = 0.9 + pulse * 0.28;
        if (hotspotObject.indicatorStyle === "glow") {
          hotspotObject.signalGlow.scale.setScalar(0.9 + pulse * 0.7);
          hotspotObject.signalGlow.material.opacity = 0.08 + pulse * 0.18;
        } else {
          hotspotObject.signalPulse.scale.setScalar(scale);
          hotspotObject.signalRing.scale.setScalar(scale);
          hotspotObject.signalPulseMaterial.opacity = 0.35 + pulse * 0.65;
        }
      });
      if (colorRevealTarget !== null) {
        const amount = Math.min((now - colorRevealStartedAt) / 2400, 1);
        const eased = amount * amount * (3 - 2 * amount);
        colorRevealProgress =
          colorRevealStartProgress
          + (colorRevealTarget - colorRevealStartProgress) * eased;
        colorPanoramaMaterial.uniforms.revealProgress.value =
          colorRevealProgress;
        if (amount >= 1) {
          colorRevealProgress = colorRevealTarget;
          colorPanoramaMaterial.uniforms.revealProgress.value =
            colorRevealTarget;
          colorRevealTarget = null;
          if (colorRevealProgress === 0 && !isZoomLayerActive) {
            colorPanoramaSphere.visible = false;
            colorVideoElement?.pause();
          }
        }
      }
      renderer.render(scene, camera);
      modelAnimationFrameId =
        activeRavenEffects.size > 0
        || movingModelEffects.size > 0
        || activeIndicatorObjects.size > 0
        || colorRevealTarget !== null
          ? requestAnimationFrame(animateModelEffects)
          : null;
    };

    const startRavenFlight = (effectObject) => {
      activeRavenEffects.add(effectObject);
      if (modelAnimationFrameId === null && isVisible) {
        modelAnimationFrameId = requestAnimationFrame(animateModelEffects);
      }
    };

    const stopModelMovement = (effectObject) => {
      if (effectObject) {
        movingModelEffects.delete(effectObject);
        effectObject.userData.setTraveling?.(false);
      } else {
        movingModelEffects.forEach((_, movingEffect) => {
          movingEffect.userData.setTraveling?.(false);
        });
        movingModelEffects.clear();
      }

      if (
        activeRavenEffects.size === 0
        && movingModelEffects.size === 0
        && activeIndicatorObjects.size === 0
        && colorRevealTarget === null
        && modelAnimationFrameId !== null
      ) {
        cancelAnimationFrame(modelAnimationFrameId);
        modelAnimationFrameId = null;
      }
    };

    const finishModelMovement = (effectObject, movement) => {
      movingModelEffects.delete(effectObject);
      effectObject.userData.setTraveling?.(false);
      if (!movement.previewState) return;

      const { parent, position, quaternion, visible } = movement.previewState;
      if (parent) parent.add(effectObject);
      effectObject.position.copy(position);
      effectObject.quaternion.copy(quaternion);
      effectObject.visible = visible;
      if (movement.previewState.cameraView) {
        animateCameraTo(
          movement.previewState.cameraView,
          480,
          false,
          () =>
            ravenRoutePreviewCompleteActionRef.current(
              movement.previewState.previewId
            )
        );
      } else {
        ravenRoutePreviewCompleteActionRef.current(
          movement.previewState.previewId
        );
      }
    };

    const databaseHotspotObjects = new Map();
    const databaseHotspotTargets = [];
    const databaseRoutesByStartId = new Map();
    const areEditorMarkersVisible = () =>
      showEditorMarkersRef.current && !hideEditorMarkersRef.current;
    const databaseRingGeometry = trackGeometry(
      new THREE.TorusGeometry(0.18, 0.035, 6, 20)
    );
    const databaseRingMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xfb7185 })
    );
    const databaseTouchOutlineGeometry = trackGeometry(
      new THREE.TorusGeometry(0.52, 0.025, 6, 40)
    );
    const databaseTouchFillGeometry = trackGeometry(
      new THREE.CircleGeometry(0.52, 40)
    );
    const databaseTouchOutlineMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const databaseTouchFillMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.12,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const indicatorPulseMaterials = Object.fromEntries(
      TREE_HOTSPOT_INDICATOR_STATES.map(({ id, color }) => [
        id,
        trackMaterial(
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
          })
        ),
      ])
    );
    const indicatorSolidMaterials = Object.fromEntries(
      TREE_HOTSPOT_INDICATOR_STATES.map(({ id, color }) => [
        id,
        trackMaterial(
          new THREE.MeshBasicMaterial({
            color,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        ),
      ])
    );
    const indicatorGlowMaterials = Object.fromEntries(
      TREE_HOTSPOT_INDICATOR_STATES.map(({ id, color }) => [
        id,
        trackMaterial(
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.18,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        ),
      ])
    );
    const indicatorSparkleShape = new THREE.Shape();
    indicatorSparkleShape
      .moveTo(0, 0.3)
      .lineTo(0.07, 0.07)
      .lineTo(0.3, 0)
      .lineTo(0.07, -0.07)
      .lineTo(0, -0.3)
      .lineTo(-0.07, -0.07)
      .lineTo(-0.3, 0)
      .lineTo(-0.07, 0.07)
      .closePath();
    const indicatorSparkleGeometry = trackGeometry(
      new THREE.ShapeGeometry(indicatorSparkleShape)
    );
    const indicatorRingGeometry = trackGeometry(
      new THREE.TorusGeometry(0.23, 0.035, 6, 24)
    );
    const indicatorDotGeometry = trackGeometry(
      new THREE.CircleGeometry(0.12, 16)
    );
    const databaseCenterGeometry = trackGeometry(
      new THREE.SphereGeometry(0.075, 10, 8)
    );
    const databaseCenterMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    const databaseHitGeometry = trackGeometry(
      new THREE.SphereGeometry(0.55, 10, 8)
    );
    const databaseHitMaterial = trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        colorWrite: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );

    const clearHotspotAnimationTimer = (hotspotObject) => {
      if (!hotspotObject || hotspotObject.animationStartTimer === null) return;
      clearTimeout(hotspotObject.animationStartTimer);
      hotspotObject.animationStartTimer = null;
    };

    const startHotspotAnimationNow = (hotspotObject) => {
      clearHotspotAnimationTimer(hotspotObject);
      const effect = hotspotObject?.effect;
      if (!effect || !effect.userData.animateFlight) return;
      if (hotspotObject.effectType === "ant_trail") {
        effect.userData.resetAnimationClock?.(performance.now());
      } else if (hotspotObject.effectType === "raven") {
        effect.userData.setOrbitClock?.(performance.now() / 1000);
      }
      startRavenFlight(effect);
      scheduleRender();
    };

    const scheduleHotspotAnimationStart = (hotspotObject, delayMs) => {
      clearHotspotAnimationTimer(hotspotObject);
      if (!hotspotObject?.effect?.userData.animateFlight) return;
      if (!hotspotObject.effect.visible) return;
      if (delayMs <= 0) {
        startHotspotAnimationNow(hotspotObject);
        return;
      }
      hotspotObject.animationStartTimer = setTimeout(() => {
        hotspotObject.animationStartTimer = null;
        if (disposed) return;
        startHotspotAnimationNow(hotspotObject);
      }, delayMs);
    };

    const applyHotspotAnimationPolicy = (
      hotspotObject,
      { force = false } = {}
    ) => {
      const effect = hotspotObject.effect;
      if (!effect || !effect.userData.animateFlight) {
        clearHotspotAnimationTimer(hotspotObject);
        if (
          hotspotObject.animationEffect
          && hotspotObject.animationEffect !== effect
        ) {
          stopRavenFlight(hotspotObject.animationEffect);
        }
        hotspotObject.animationEffect = null;
        hotspotObject.animationPolicyKey = null;
        return;
      }

      const mode = getTreeHotspotAnimationStart(
        hotspotObject.hotspot?.action_data
      );
      const delayMs = getTreeHotspotAnimationDelayMs(
        hotspotObject.hotspot?.action_data
      );
      const policyKey = `${hotspotObject.effectType}|${mode}|${delayMs}`;
      if (
        !force
        && hotspotObject.animationEffect === effect
        && hotspotObject.animationPolicyKey === policyKey
      ) {
        return;
      }

      clearHotspotAnimationTimer(hotspotObject);
      stopRavenFlight(effect);
      hotspotObject.animationEffect = effect;
      hotspotObject.animationPolicyKey = policyKey;

      const hasRenderableEffect =
        hotspotObject.effectType !== "ant_trail"
        || Boolean(effect.userData.hasPath?.());
      if (!effect.visible || !hasRenderableEffect) {
        scheduleRender();
        return;
      }

      if (hotspotObject.effectType === "ant_trail") {
        effect.userData.resetAnimationClock?.(performance.now());
      }
      // Deja el modelo en su pose inicial aunque la animación esté pausada.
      effect.userData.animateFlight(performance.now() / 1000, 0);

      if (mode === "load") {
        scheduleHotspotAnimationStart(hotspotObject, delayMs);
      }
      scheduleRender();
    };

    const restartHotspotAnimation = (hotspotObject) => {
      const effect = hotspotObject?.effect;
      if (!effect || !effect.userData.animateFlight) return;
      const delayMs = getTreeHotspotAnimationDelayMs(
        hotspotObject.hotspot?.action_data
      );
      clearHotspotAnimationTimer(hotspotObject);
      stopRavenFlight(effect);
      if (!effect.visible) return;
      if (hotspotObject.effectType === "ant_trail") {
        effect.userData.resetAnimationClock?.(performance.now());
        effect.userData.animateFlight(performance.now() / 1000, 0);
      }
      scheduleHotspotAnimationStart(hotspotObject, delayMs);
    };

    const activateHotspotAnimations = (hotspot) => {
      const sourceObject = databaseHotspotObjects.get(hotspot.id);
      if (sourceObject && needsTapToStartAnimation(hotspot)) {
        restartHotspotAnimation(sourceObject);
      }
      getTreeHotspotTriggerIds(hotspot.action_data).forEach((targetId) => {
        if (targetId === hotspot.id) return;
        const targetObject = databaseHotspotObjects.get(targetId);
        if (targetObject) restartHotspotAnimation(targetObject);
      });
    };

    const syncDatabaseHotspotIndicator = (hotspotObject) => {
      const { hotspot } = hotspotObject;
      const isInteractive = isHotspotInteractive(
        hotspot,
        databaseRoutesByStartId.has(hotspot.id)
      );
      const configuredIndicator = hotspot.action_data?.indicator
        ?? (hotspot.action_data?.showIndicator === false ? "none" : "pulse");
      const indicator = [
        "glow",
        "pulse",
        "icon",
        "ring",
        "dot",
        "none",
      ].includes(configuredIndicator)
        ? configuredIndicator
        : "pulse";
      const configuredState = hotspot.action_data?.indicatorState;
      const indicatorState = TREE_HOTSPOT_INDICATOR_STATES.some(
        (state) => state.id === configuredState
      )
        ? configuredState
        : "base";
      const hiddenDuringZoom =
        isZoomLayerActive && activeZoomHotspotId === hotspot.id;
      const showIndicator =
        showHotspotSignalsRef.current
        && isInteractive
        && indicator !== "none"
        && !hiddenDuringZoom;

      const pulseMaterial = indicatorPulseMaterials[indicatorState];
      const solidMaterial = indicatorSolidMaterials[indicatorState];
      const glowMaterial = indicatorGlowMaterials[indicatorState];
      hotspotObject.indicatorStyle = indicator;
      hotspotObject.signalPulse.material = pulseMaterial;
      hotspotObject.signalRing.material = pulseMaterial;
      hotspotObject.sparkleIcon.material = solidMaterial;
      hotspotObject.signalDot.material = solidMaterial;
      hotspotObject.signalGlow.material = glowMaterial;
      hotspotObject.signalPulseMaterial = pulseMaterial;
      const markersVisible = areEditorMarkersVisible();
      const touchTargetVisible =
        showTouchTargetSilhouettesRef.current
        && showEditorMarkersRef.current;
      hotspotObject.signalGroup.position.y = markersVisible ? 0.56 : 0;
      hotspotObject.signalGroup.visible = showIndicator;
      hotspotObject.signalPulse.visible =
        showIndicator && indicator === "pulse";
      hotspotObject.sparkleIcon.visible =
        showIndicator && indicator === "icon";
      hotspotObject.signalRing.visible =
        showIndicator && indicator === "ring";
      hotspotObject.signalDot.visible =
        showIndicator && (indicator === "dot" || indicator === "glow");
      hotspotObject.signalGlow.visible =
        showIndicator && indicator === "glow";
      hotspotObject.center.visible = markersVisible;
      hotspotObject.ring.visible =
        markersVisible && !hotspotObject.effectType;
      hotspotObject.numberLabel.visible = markersVisible;
      hotspotObject.touchTargetFill.visible = touchTargetVisible;
      hotspotObject.touchTargetOutline.visible = touchTargetVisible;
      const isSelected =
        markersVisible
        && selectedDatabaseHotspotIdRef.current === hotspot.id;
      hotspotObject.numberLabel.scale.setScalar(isSelected ? 0.68 : 0.52);
      hotspotObject.ring.scale.setScalar(isSelected ? 1.35 : 1);
      hotspotObject.center.scale.setScalar(isSelected ? 1.35 : 1);

      if (
        showIndicator
        && ["pulse", "ring", "glow"].includes(indicator)
      ) {
        activeIndicatorObjects.add(hotspotObject);
        if (modelAnimationFrameId === null && isVisible) {
          modelAnimationFrameId = requestAnimationFrame(animateModelEffects);
        }
      } else {
        activeIndicatorObjects.delete(hotspotObject);
        hotspotObject.signalPulse.scale.setScalar(1);
        hotspotObject.signalRing.scale.setScalar(1);
        pulseMaterial.opacity = 0.9;
        hotspotObject.signalGlow.scale.setScalar(1);
        glowMaterial.opacity = 0.18;
      }
    };

    const syncDatabaseHotspotEffect = (hotspotObject) => {
      const effectType = HOTSPOT_MODEL_EFFECTS[
        hotspotObject.hotspot.action_type
      ];
      const configuredRavenScale = Number(
        hotspotObject.hotspot.action_data?.scale
      );
      const ravenScale = THREE.MathUtils.clamp(
        Number.isFinite(configuredRavenScale) ? configuredRavenScale : 1,
        0.1,
        2.5
      );
      const configuredFlightSpeed = Number(
        hotspotObject.hotspot.action_data?.flightSpeed
      );
      const ravenFlightSpeed = THREE.MathUtils.clamp(
        Number.isFinite(configuredFlightSpeed) ? configuredFlightSpeed : 1,
        0.25,
        2.5
      );
      const configuredOrbitRadiusScale = Number(
        hotspotObject.hotspot.action_data?.orbitRadiusScale
      );
      const ravenOrbitRadiusScale = THREE.MathUtils.clamp(
        Number.isFinite(configuredOrbitRadiusScale)
          ? configuredOrbitRadiusScale
          : TREE_RAVEN_ORBIT_RADIUS_CONFIG.defaultScale,
        TREE_RAVEN_ORBIT_RADIUS_CONFIG.minScale,
        TREE_RAVEN_ORBIT_RADIUS_CONFIG.maxScale
      );
      const configuredOrbitDirection = Number(
        hotspotObject.hotspot.action_data?.orbitDirection
      );
      const ravenOrbitDirection = configuredOrbitDirection === -1 ? -1 : 1;
      const ravenFlightPattern = getTreeRavenFlightPattern(
        hotspotObject.hotspot.action_data
      );
      const configuredHeadYaw = Number(
        hotspotObject.hotspot.action_data?.headYawDeg
      );
      const ravenHeadYawDeg = THREE.MathUtils.clamp(
        Number.isFinite(configuredHeadYaw) ? configuredHeadYaw : 0,
        -90,
        90
      );
      const configuredLadybugScale = Number(
        hotspotObject.hotspot.action_data?.scale
      );
      const ladybugScale = THREE.MathUtils.clamp(
        Number.isFinite(configuredLadybugScale) ? configuredLadybugScale : 1,
        0.02,
        2.5
      );
      const configuredModelScale = Number(
        hotspotObject.hotspot.action_data?.scale
      );
      const modelScale = THREE.MathUtils.clamp(
        Number.isFinite(configuredModelScale) ? configuredModelScale : 1,
        0.1,
        2.5
      );
      const configuredAntCount = Number(
        hotspotObject.hotspot.action_data?.antCount
      );
      const antCount = THREE.MathUtils.clamp(
        Number.isFinite(configuredAntCount)
          ? Math.round(configuredAntCount)
          : TREE_ANT_TRAIL_CONFIG.defaultCount,
        TREE_ANT_TRAIL_CONFIG.minCount,
        TREE_ANT_TRAIL_CONFIG.maxCount
      );
      const configuredAntScale = Number(
        hotspotObject.hotspot.action_data?.antScale
      );
      const antScale = THREE.MathUtils.clamp(
        Number.isFinite(configuredAntScale)
          ? configuredAntScale
          : TREE_ANT_TRAIL_CONFIG.defaultScale,
        TREE_ANT_TRAIL_CONFIG.minScale,
        TREE_ANT_TRAIL_CONFIG.maxScale
      );
      const configuredAntSpeed = Number(
        hotspotObject.hotspot.action_data?.antSpeed
      );
      const antSpeed = THREE.MathUtils.clamp(
        Number.isFinite(configuredAntSpeed)
          ? configuredAntSpeed
          : TREE_ANT_TRAIL_CONFIG.defaultSpeed,
        TREE_ANT_TRAIL_CONFIG.minSpeed,
        TREE_ANT_TRAIL_CONFIG.maxSpeed
      );
      if (hotspotObject.effectType === effectType) {
        hotspotObject.ring.visible = !effectType;
        hotspotObject.numberLabel.visible = areEditorMarkersVisible();
        if (hotspotObject.effect) {
          hotspotObject.effect.visible = effectType !== "ant_trail"
            || Boolean(hotspotObject.effect.userData.hasPath?.());
          applyModelRotation(
            hotspotObject.effect,
            hotspotObject.hotspot.action_data
          );
        }
        syncDatabaseHotspotIndicator(hotspotObject);
        if (effectType === "raven" && hotspotObject.effect) {
          hotspotObject.effect.userData.setScale?.(ravenScale);
          hotspotObject.effect.userData.setOrbitSpeed?.(
            DEFAULT_RAVEN_ORBIT_SPEED * ravenFlightSpeed
          );
          hotspotObject.effect.userData.setOrbitRadiusScale?.(
            ravenOrbitRadiusScale
          );
          hotspotObject.effect.userData.setOrbitDirection?.(
            ravenOrbitDirection
          );
          hotspotObject.effect.userData.setFlightPattern?.(
            ravenFlightPattern
          );
          hotspotObject.effect.userData.setHeadYaw?.(ravenHeadYawDeg);
        } else if (effectType === "ladybug" && hotspotObject.effect) {
          hotspotObject.effect.scale.setScalar(ladybugScale);
        } else if (effectType === "ant_trail" && hotspotObject.effect) {
          hotspotObject.effect.userData.setAntCount?.(antCount);
          hotspotObject.effect.userData.setAntScale?.(antScale);
          hotspotObject.effect.userData.setAntSpeed?.(antSpeed);
        } else if (
          ["leaf", "bloom", "trunk"].includes(effectType)
          && hotspotObject.effect
        ) {
          hotspotObject.effect.scale.setScalar(modelScale);
        }
        applyHotspotAnimationPolicy(hotspotObject);
        return;
      }

      if (hotspotObject.effect) {
        stopRavenFlight(hotspotObject.effect);
        stopModelMovement(hotspotObject.effect);
        hotspotObject.effect.removeFromParent();
        hotspotObject.effect = null;
        hotspotObject.antTrailPathKey = null;
      }

      hotspotObject.effectType = effectType;
      hotspotObject.ring.visible = !effectType;
      hotspotObject.numberLabel.visible = areEditorMarkersVisible();
      if (!effectType) {
        clearHotspotAnimationTimer(hotspotObject);
        hotspotObject.animationEffect = null;
        hotspotObject.animationPolicyKey = null;
        syncDatabaseHotspotIndicator(hotspotObject);
        return;
      }

      const effect = createPopObject(
        effectType,
        trackGeometry,
        trackMaterial,
        ravenScale,
        ravenFlightSpeed,
        ravenOrbitRadiusScale,
        ravenOrbitDirection,
        ravenFlightPattern,
        ravenHeadYawDeg
      );
      if (effectType !== "ant_trail") effect.position.z = 0.65;
      if (effectType === "ladybug") {
        effect.scale.setScalar(ladybugScale);
      }
      if (["leaf", "bloom", "trunk"].includes(effectType)) {
        effect.scale.setScalar(modelScale);
      }
      if (effectType === "ant_trail") {
        effect.userData.setAntCount?.(antCount);
        effect.userData.setAntScale?.(antScale);
        effect.userData.setAntSpeed?.(antSpeed);
      }
      effect.visible = true;
      if (effectType === "ant_trail") {
        scene.add(effect);
      } else {
        hotspotObject.marker.add(effect);
      }
      hotspotObject.effect = effect;
      applyModelRotation(effect, hotspotObject.hotspot.action_data);
      syncDatabaseHotspotIndicator(hotspotObject);
      applyHotspotAnimationPolicy(hotspotObject);
    };

    const setDatabaseHotspotPosition = (hotspotId, position) => {
      const hotspotObject = databaseHotspotObjects.get(hotspotId);
      if (!hotspotObject) return;

      const direction = getPanoramaPosition(position).normalize();
      hotspotObject.marker.position
        .copy(direction)
        .multiplyScalar(HOTSPOT_RADIUS);
      hotspotObject.marker.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        direction.clone().negate()
      );
      hotspotObject.hotspot = {
        ...hotspotObject.hotspot,
        u: position.u,
        v: position.v,
      };
      scheduleRender();
    };

    const getGroupPositionsAtAnchor = (anchorPosition) => {
      if (
        !dragOriginalPosition
        || !Array.isArray(dragOriginalGroupPositions)
        || dragOriginalGroupPositions.length < 2
      ) {
        return null;
      }

      let deltaU = anchorPosition.u - dragOriginalPosition.u;
      if (deltaU > 0.5) deltaU -= 1;
      if (deltaU < -0.5) deltaU += 1;
      const deltaV = anchorPosition.v - dragOriginalPosition.v;
      return dragOriginalGroupPositions.map(({ id, u, v }) => ({
        id,
        u: Number((((u + deltaU) % 1) + 1).toFixed(6)) % 1,
        v: Number(THREE.MathUtils.clamp(v + deltaV, 0, 1).toFixed(6)),
      }));
    };

    const syncDatabaseAntTrailPaths = () => {
      databaseHotspotObjects.forEach((originObject, originId) => {
        const trail = originObject.effect;
        if (
          originObject.effectType !== "ant_trail"
          || !trail?.userData.setPath
        ) {
          return;
        }

        const originPosition = getPanoramaPosition({
          u: Number(originObject.hotspot.u),
          v: Number(originObject.hotspot.v),
        }).normalize();
        const visitedIds = new Set([originId]);
        const segments = [];
        let currentObject = originObject;
        let currentId = originId;
        let lastDuration = 850;
        let lastCurvature = 1;
        let pathClosed = false;

        for (let index = 0; index <= databaseHotspotObjects.size; index += 1) {
          const route = databaseRoutesByStartId.get(currentId);
          const nextObject = route
            ? databaseHotspotObjects.get(route.to_hotspot_id)
            : null;
          if (!nextObject) break;

          const nextId = nextObject.hotspot.id;
          if (visitedIds.has(nextId) && nextId !== originId) break;

          lastDuration = Number(route.duration_ms) || lastDuration;
          const configuredCurvature = Number(route.curvature);
          lastCurvature = Number.isFinite(configuredCurvature)
            ? configuredCurvature
            : 1;
          segments.push({
            start: getPanoramaPosition({
              u: Number(currentObject.hotspot.u),
              v: Number(currentObject.hotspot.v),
            }).normalize(),
            end: getPanoramaPosition({
              u: Number(nextObject.hotspot.u),
              v: Number(nextObject.hotspot.v),
            }).normalize(),
            durationMs: lastDuration,
            curvature: lastCurvature,
          });

          if (visitedIds.has(nextId)) {
            pathClosed = true;
            break;
          }
          visitedIds.add(nextId);
          currentObject = nextObject;
          currentId = nextId;
        }

        if (!pathClosed && segments.length > 0) {
          segments.push({
            start: getPanoramaPosition({
              u: Number(currentObject.hotspot.u),
              v: Number(currentObject.hotspot.v),
            }).normalize(),
            end: originPosition,
            durationMs: lastDuration,
            curvature: lastCurvature,
          });
        }

        const pathKey = JSON.stringify(segments);
        if (originObject.antTrailPathKey === pathKey) {
          const hasPath = segments.length > 0;
          if (trail.visible !== hasPath) {
            trail.visible = hasPath;
            scheduleRender();
          }
          return;
        }
        originObject.antTrailPathKey = pathKey;
        trail.userData.setPath(segments);
        applyHotspotAnimationPolicy(originObject, { force: true });
      });
    };

    const syncDatabaseHotspots = (records) => {
      const currentIds = new Set();
      const initialViewHotspot = records.find(
        (hotspot) => hotspot.action_type === "initial_view"
      );
      const initialViewId = initialViewHotspot?.id ?? null;

      if (initialViewId !== currentInitialViewId) {
        currentInitialViewId = initialViewId;
        if (initialViewHotspot) {
          const direction = getPanoramaPosition({
            u: Number(initialViewHotspot.u),
            v: Number(initialViewHotspot.v),
          }).normalize();
          pendingInitialView = {
            pitch: THREE.MathUtils.clamp(
              Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1)),
              -VERTICAL_LIMIT,
              VERTICAL_LIMIT
            ),
            yaw: Math.atan2(-direction.x, -direction.z),
            fov: camera.fov,
          };
          if (isPanoramaReady && isVisible) startPendingInitialView();
        } else {
          pendingInitialView = null;
        }
      }

      records.forEach((hotspot, index) => {
        if (!hotspot.id) return;
        currentIds.add(hotspot.id);
        const existing = databaseHotspotObjects.get(hotspot.id);
        if (existing) {
          existing.hotspot = hotspot;
          existing.hitTarget.scale.setScalar(
            getTapTargetScale(hotspot.action_data)
          );
          existing.touchTargetFill.scale.copy(existing.hitTarget.scale);
          existing.touchTargetOutline.scale.copy(existing.hitTarget.scale);
          setDatabaseHotspotPosition(hotspot.id, {
            u: Number(hotspot.u),
            v: Number(hotspot.v),
          });
          syncDatabaseHotspotEffect(existing);
          syncDatabaseHotspotIndicator(existing);
          if (existing.displayNumber !== index + 1) {
            existing.displayNumber = index + 1;
            drawHotspotNumber(existing.numberCanvas, existing.displayNumber);
            existing.numberTexture.needsUpdate = true;
          }
          const targetIndex = databaseHotspotTargets.indexOf(existing.hitTarget);
          const isActionable = isHotspotActionable(
            hotspot,
            showEditorMarkersRef.current,
            databaseRoutesByStartId.has(hotspot.id)
          );
          if (isActionable && targetIndex === -1) {
            databaseHotspotTargets.push(existing.hitTarget);
          } else if (!isActionable && targetIndex !== -1) {
            databaseHotspotTargets.splice(targetIndex, 1);
          }
          return;
        }

        const direction = getPanoramaPosition({
          u: Number(hotspot.u),
          v: Number(hotspot.v),
        }).normalize();
        const marker = new THREE.Group();
        marker.position.copy(direction).multiplyScalar(HOTSPOT_RADIUS);
        marker.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          direction.clone().negate()
        );

        const ring = new THREE.Mesh(databaseRingGeometry, databaseRingMaterial);
        ring.position.z = 0.08;
        marker.add(ring);

        const center = new THREE.Mesh(
          databaseCenterGeometry,
          databaseCenterMaterial
        );
        center.position.z = 0.09;
        marker.add(center);
        const hitTarget = new THREE.Mesh(
          databaseHitGeometry,
          databaseHitMaterial
        );
        const tapTargetScale = getTapTargetScale(hotspot.action_data);
        hitTarget.scale.setScalar(tapTargetScale);
        hitTarget.userData.databaseHotspotId = hotspot.id;
        marker.add(hitTarget);

        const touchTargetFill = new THREE.Mesh(
          databaseTouchFillGeometry,
          databaseTouchFillMaterial
        );
        touchTargetFill.position.z = 0.1;
        touchTargetFill.scale.setScalar(tapTargetScale);
        touchTargetFill.renderOrder = 4;
        touchTargetFill.visible = false;
        marker.add(touchTargetFill);

        const touchTargetOutline = new THREE.Mesh(
          databaseTouchOutlineGeometry,
          databaseTouchOutlineMaterial
        );
        touchTargetOutline.position.z = 0.11;
        touchTargetOutline.scale.setScalar(tapTargetScale);
        touchTargetOutline.renderOrder = 5;
        touchTargetOutline.visible = false;
        marker.add(touchTargetOutline);

        const numberCanvas = document.createElement("canvas");
        numberCanvas.width = 128;
        numberCanvas.height = 128;
        drawHotspotNumber(numberCanvas, index + 1);
        const numberTexture = trackTexture(
          new THREE.CanvasTexture(numberCanvas)
        );
        numberTexture.colorSpace = THREE.SRGBColorSpace;
        const numberMaterial = trackMaterial(
          new THREE.SpriteMaterial({
            map: numberTexture,
            depthWrite: false,
          })
        );
        const numberLabel = new THREE.Sprite(numberMaterial);
        numberLabel.position.z = 0.2;
        numberLabel.scale.set(0.52, 0.52, 1);
        marker.add(numberLabel);

        const signalGroup = new THREE.Group();
        signalGroup.position.z = 0.14;
        const signalPulse = new THREE.Mesh(
          indicatorSparkleGeometry,
          indicatorPulseMaterials.base
        );
        signalPulse.renderOrder = 2;
        signalGroup.add(signalPulse);
        const sparkleIcon = new THREE.Mesh(
          indicatorSparkleGeometry,
          indicatorSolidMaterials.base
        );
        sparkleIcon.position.z = 0.08;
        sparkleIcon.scale.setScalar(1.3);
        sparkleIcon.renderOrder = 3;
        signalGroup.add(sparkleIcon);
        const signalRing = new THREE.Mesh(
          indicatorRingGeometry,
          indicatorPulseMaterials.base
        );
        signalRing.renderOrder = 2;
        signalGroup.add(signalRing);
        const signalGlow = new THREE.Mesh(
          indicatorRingGeometry,
          indicatorGlowMaterials.base
        );
        signalGlow.position.z = -0.015;
        signalGlow.renderOrder = 1;
        signalGroup.add(signalGlow);
        const signalDot = new THREE.Mesh(
          indicatorDotGeometry,
          indicatorSolidMaterials.base
        );
        signalDot.renderOrder = 2;
        signalGroup.add(signalDot);
        marker.add(signalGroup);

        scene.add(marker);
        const hotspotObject = {
          marker,
          ring,
          center,
          hitTarget,
          touchTargetFill,
          touchTargetOutline,
          hotspot,
          displayNumber: index + 1,
          numberCanvas,
          numberTexture,
          numberMaterial,
          numberLabel,
          signalGroup,
          signalPulse,
          sparkleIcon,
          signalRing,
          signalGlow,
          signalDot,
          signalPulseMaterial: indicatorPulseMaterials.base,
          indicatorStyle: "pulse",
          effect: null,
          effectType: null,
          animationStartTimer: null,
          animationEffect: null,
          animationPolicyKey: null,
          antTrailPathKey: null,
        };
        syncDatabaseHotspotEffect(hotspotObject);
        syncDatabaseHotspotIndicator(hotspotObject);
        databaseHotspotObjects.set(hotspot.id, hotspotObject);
        if (
          isHotspotActionable(
            hotspot,
            showEditorMarkersRef.current,
            databaseRoutesByStartId.has(hotspot.id)
          )
        ) {
          databaseHotspotTargets.push(hitTarget);
        }
      });

      databaseHotspotObjects.forEach((hotspotObject, hotspotId) => {
        if (currentIds.has(hotspotId)) return;
        clearHotspotAnimationTimer(hotspotObject);
        activeIndicatorObjects.delete(hotspotObject);
        if (hotspotObject.effect) {
          stopRavenFlight(hotspotObject.effect);
          stopModelMovement(hotspotObject.effect);
          hotspotObject.effect.removeFromParent();
        }
        scene.remove(hotspotObject.marker);
        hotspotObject.numberTexture.dispose();
        hotspotObject.numberMaterial.dispose();
        textures.delete(hotspotObject.numberTexture);
        materials.delete(hotspotObject.numberMaterial);
        const targetIndex = databaseHotspotTargets.indexOf(
          hotspotObject.hitTarget
        );
        if (targetIndex !== -1) databaseHotspotTargets.splice(targetIndex, 1);
        databaseHotspotObjects.delete(hotspotId);
      });

      syncDatabaseAntTrailPaths();
      scheduleRender();
    };
    syncDatabaseHotspotsActionRef.current = syncDatabaseHotspots;

    const syncDatabaseRoutes = (routes) => {
      databaseRoutesByStartId.clear();
      routes.forEach((route) => {
        databaseRoutesByStartId.set(route.from_hotspot_id, route);
      });
      syncDatabaseHotspots(databaseHotspotsRef.current);
    };
    syncDatabaseRoutesActionRef.current = syncDatabaseRoutes;
    syncDatabaseRoutes(databaseRoutesRef.current);

    const renderPop = (effectObject) => {
      if (popFrameId !== null) cancelAnimationFrame(popFrameId);
      effectObject.visible = true;
      effectObject.scale.setScalar(0.08);
      const startedAt = performance.now();
      const duration = 420;

      const animate = (now) => {
        if (disposed || !isVisible) {
          popFrameId = null;
          return;
        }

        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - (1 - progress) ** 3;
        effectObject.scale.setScalar(0.08 + eased * 0.92);
        effectObject.rotation.z = (1 - eased) * -0.18;
        renderer.render(scene, camera);

        if (progress < 1) {
          popFrameId = requestAnimationFrame(animate);
        } else {
          popFrameId = null;
          effectObject.rotation.z = 0;
        }
      };

      popFrameId = requestAnimationFrame(animate);
    };

    const readCameraView = () => ({
      pitch: camera.rotation.x,
      yaw: camera.rotation.y,
      fov: camera.fov,
    });

    const animateCameraTo = (
      targetView,
      duration = 480,
      slowStart = false,
      onComplete = NOOP
    ) => {
      if (cameraFrameId !== null) cancelAnimationFrame(cameraFrameId);

      const startView = readCameraView();
      let yawDelta = targetView.yaw - startView.yaw;
      if (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
      if (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
      const startedAt = performance.now();

      const animate = (now) => {
        if (disposed) {
          cameraFrameId = null;
          return;
        }

        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = slowStart
          ? progress * progress * (3 - 2 * progress)
          : 1 - (1 - progress) ** 3;
        camera.rotation.x =
          startView.pitch + (targetView.pitch - startView.pitch) * eased;
        camera.rotation.y = startView.yaw + yawDelta * eased;
        camera.fov = startView.fov + (targetView.fov - startView.fov) * eased;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);

        if (progress < 1) {
          cameraFrameId = requestAnimationFrame(animate);
        } else {
          cameraFrameId = null;
          onComplete();
          scheduleRender();
        }
      };

      cameraFrameId = requestAnimationFrame(animate);
    };

    const activateDestinationHotspot = (
      destinationObject,
      arrivalActivationChain
    ) => {
      const destinationId = destinationObject?.hotspot.id;
      if (!destinationId || arrivalActivationChain.has(destinationId)) return;
      activateDatabaseHotspot(
        destinationObject.hotspot,
        new Set([...arrivalActivationChain, destinationId])
      );
    };

    const finishMovementAtDestination = (effectObject, movement) => {
      const destinationObject = databaseHotspotObjects.get(
        movement.destinationId
      );
      const arrivalActivationChain =
        movement.arrivalActivationChain ?? new Set([movement.originId]);
      const shouldActivateDestination =
        !movement.previewState
        && destinationObject
        && (
          movement.loopSequenceOnArrival
          || !arrivalActivationChain.has(destinationObject.hotspot.id)
        );

      finishModelMovement(effectObject, movement);
      if (!movement.previewState && movement.sourceState) {
        const { parent, position, quaternion, visible } =
          movement.sourceState;
        if (parent) parent.add(effectObject);
        effectObject.position.copy(position);
        effectObject.quaternion.copy(quaternion);
        effectObject.visible = visible;
      }
      if (shouldActivateDestination) {
        if (movement.loopSequenceOnArrival) {
          activateDatabaseHotspot(destinationObject.hotspot);
        } else {
          activateDestinationHotspot(
            destinationObject,
            arrivalActivationChain
          );
        }
      }
    };

    const startPendingInitialView = () => {
      if (!pendingInitialView || !isPanoramaReady || !isVisible) return;
      const targetView = pendingInitialView;
      animateCameraTo(
        targetView,
        INITIAL_VIEW_TRANSITION_MS,
        true,
        () => {
          if (pendingInitialView === targetView) pendingInitialView = null;
        }
      );
    };

    const startModelLeg = (
      effect,
      destinationHotspotObject,
      durationMs,
      movement,
      route = null
    ) => {
      if (!effect || !destinationHotspotObject?.marker) return false;
      scene.updateMatrixWorld(true);
      effect.updateWorldMatrix(true, false);

      const start = effect.getWorldPosition(new THREE.Vector3());
      const startQuaternion = effect.getWorldQuaternion(
        new THREE.Quaternion()
      );
      const end = destinationHotspotObject.marker.localToWorld(
        new THREE.Vector3(0, 0, 0.65)
      );
      const endQuaternion = destinationHotspotObject.marker.getWorldQuaternion(
        new THREE.Quaternion()
      );

      if (effect.parent !== scene) scene.attach(effect);

      const control = start.clone().lerp(end, 0.5);
      control.y += Math.max(
        0.35,
        Math.min(1.6, start.distanceTo(end) * 0.12)
      );
      const configuredDuration = Number(durationMs);
      const duration = THREE.MathUtils.clamp(
        Number.isFinite(configuredDuration)
          ? configuredDuration
          : TREE_ROUTE_DURATION_CONFIG.defaultMs,
        MIN_ROUTE_DURATION_MS,
        MAX_ROUTE_DURATION_MS
      );

      effect.visible = true;
      effect.userData.setTraveling?.(true);
      Object.assign(movement, {
        start,
        control,
        end,
        startTangent: control.clone().sub(start),
        endTangent: end.clone().sub(control),
        startQuaternion,
        endQuaternion,
        startedAt: performance.now(),
        pausedAt: isVisible ? null : performance.now(),
        duration,
        destinationId: destinationHotspotObject.hotspot.id,
        activateDestinationOnArrival:
          route?.activate_destination_on_arrival === true,
        loopSequenceOnArrival: route?.loop_sequence === true,
      });
      movingModelEffects.set(effect, movement);

      if (modelAnimationFrameId === null && isVisible) {
        modelAnimationFrameId = requestAnimationFrame(animateModelEffects);
      }
      return true;
    };

    const advanceRavenRoute = (effect, movement) => {
      const { originId, destinationId, visitedPointIds } = movement;
      if (
        movement.activateDestinationOnArrival
        || movement.loopSequenceOnArrival
      ) {
        finishMovementAtDestination(effect, movement);
        return;
      }
      if (destinationId === originId) {
        finishModelMovement(effect, movement);
        return;
      }

      const origin = databaseHotspotObjects.get(originId);
      const nextRoute = databaseRoutesByStartId.get(destinationId);
      const nextPointId = nextRoute?.to_hotspot_id;

      if (nextPointId === originId && origin) {
        startModelLeg(
          effect,
          origin,
          Number(nextRoute.duration_ms) || movement.returnDuration,
          movement,
          nextRoute
        );
        return;
      }

      const nextPoint = nextPointId
        ? databaseHotspotObjects.get(nextPointId)
        : null;
      if (nextPoint && !visitedPointIds.has(nextPointId)) {
        visitedPointIds.add(nextPointId);
        movement.returnDuration =
          Number(nextRoute.duration_ms) || movement.returnDuration;
        startModelLeg(
          effect,
          nextPoint,
          Number(nextRoute.duration_ms),
          movement,
          nextRoute
        );
        return;
      }

      if (origin) {
        startModelLeg(effect, origin, movement.returnDuration, movement);
        return;
      }

      finishModelMovement(effect, movement);
    };

    const moveModelToDestination = (
      sourceHotspotObject,
      destinationHotspotObject,
      durationMs,
      options = {}
    ) => {
      const effect = sourceHotspotObject?.effect;
      if (!effect || !destinationHotspotObject?.marker) return false;

      stopModelMovement(effect);
      const previewState = options.preview
        ? {
          parent: effect.parent,
          position: effect.position.clone(),
          quaternion: effect.quaternion.clone(),
          visible: effect.visible,
          previewId: options.previewId,
          followElement: options.followElement === true,
          cameraView: options.followElement ? readCameraView() : null,
        }
        : null;
      if (options.followElement && cameraFrameId !== null) {
        cancelAnimationFrame(cameraFrameId);
        cameraFrameId = null;
      }
      const configuredDuration = Number(durationMs);
      const initialDuration = THREE.MathUtils.clamp(
        Number.isFinite(configuredDuration)
          ? configuredDuration
          : TREE_ROUTE_DURATION_CONFIG.defaultMs,
        MIN_ROUTE_DURATION_MS,
        MAX_ROUTE_DURATION_MS
      );
      const isRaven = sourceHotspotObject.effectType === "raven";
      const movement = {
        ravenRoute: isRaven,
        originId: sourceHotspotObject.hotspot.id,
        destinationId: null,
        visitedPointIds: new Set([
          sourceHotspotObject.hotspot.id,
          destinationHotspotObject.hotspot.id,
        ]),
        returnDuration: initialDuration,
        previewState,
        sourceState: {
          parent: effect.parent,
          position: effect.position.clone(),
          quaternion: effect.quaternion.clone(),
          visible: effect.visible,
        },
        arrivalActivationChain: new Set(
          options.arrivalActivationChain ?? [sourceHotspotObject.hotspot.id]
        ),
      };

      return startModelLeg(
        effect,
        destinationHotspotObject,
        initialDuration,
        movement,
        options.route
      );
    };

    ravenRoutePreviewActionRef.current = (request) => {
      if (request.action === "stop") {
        let stopped = false;
        for (const [effectObject, movement] of movingModelEffects) {
          if (movement.previewState?.previewId !== request.previewId) continue;
          finishModelMovement(effectObject, movement);
          stopped = true;
          break;
        }
        if (!stopped) {
          ravenRoutePreviewCompleteActionRef.current(request.previewId);
        }
        return stopped;
      }

      const { pointId, previewId } = request;
      const sourceHotspotObject = databaseHotspotObjects.get(pointId);
      const route = databaseRoutesByStartId.get(pointId);
      const destinationHotspotObject = route
        ? databaseHotspotObjects.get(route.to_hotspot_id)
        : null;
      if (
        sourceHotspotObject?.effectType !== "raven"
        || !sourceHotspotObject.effect
        || !destinationHotspotObject
      ) {
        ravenRoutePreviewCompleteActionRef.current(previewId);
        return false;
      }

      const started = moveModelToDestination(
        sourceHotspotObject,
        destinationHotspotObject,
        Number(route.duration_ms),
        {
          preview: true,
          followElement: true,
          previewId,
          route,
          arrivalActivationChain: new Set([pointId]),
        }
      );
      if (!started) {
        ravenRoutePreviewCompleteActionRef.current(previewId);
      }
      return started;
    };

    const restoreZoom = () => {
      if (!savedCameraView) return;
      const originalView = savedCameraView;
      savedCameraView = null;
      activeZoomHotspotId = null;
      setIsZoomed(false);
      setZoomLevel(2);
      setZoomPanoramaLayer(false);
      animateCameraTo(originalView);
    };
    restoreZoomActionRef.current = restoreZoom;

    const directViewToHotspot = (
      hotspot,
      durationOverride,
      fovOverride
    ) => {
      const direction = getPanoramaPosition({
        u: Number(hotspot.u),
        v: Number(hotspot.v),
      }).normalize();
      const targetFov =
        fovOverride ?? savedCameraView?.fov ?? camera.fov;
      savedCameraView = null;
      activeZoomHotspotId = null;
      setIsZoomed(false);
      setZoomLevel(2);
      setZoomPanoramaLayer(false);
      const duration = Number(
        durationOverride ?? hotspot.action_data?.durationMs
      );

      animateCameraTo(
        {
          pitch: Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1)),
          yaw: Math.atan2(-direction.x, -direction.z),
          fov: targetFov,
        },
        THREE.MathUtils.clamp(
          Number.isFinite(duration) ? duration : 650,
          160,
          durationOverride === undefined
            ? MAX_CAMERA_TRANSITION_DURATION_MS
            : MAX_ROUTE_DURATION_MS
        )
      );
    };
    focusPointActionRef.current = directViewToHotspot;
    sequenceNavigationActionRef.current = (action) => {
      const points = databaseHotspotsRef.current;
      const startPoint = points.find(
        (hotspot) => hotspot.action_type === "initial_view"
      );
      if (!startPoint) return;

      const history = sequenceHistoryRef.current;
      if (action === "reset") {
        updateSequenceHistory([startPoint.id]);
        directViewToHotspot(startPoint, undefined, initialCameraFov);
        return;
      }

      if (action === "previous") {
        if (history.length < 2) return;
        const nextHistory = history.slice(0, -1);
        const destinationId = nextHistory[nextHistory.length - 1];
        const destination = points.find(
          (hotspot) => hotspot.id === destinationId
        );
        if (!destination) {
          updateSequenceHistory([startPoint.id]);
          directViewToHotspot(startPoint);
          return;
        }
        const route = databaseRoutesRef.current.find(
          (item) => item.from_hotspot_id === destinationId
        );
        updateSequenceHistory(nextHistory);
        directViewToHotspot(destination, route?.duration_ms);
        return;
      }

      if (action !== "next") return;
      const currentPointId =
        history[history.length - 1] ?? startPoint.id;
      const route = databaseRoutesRef.current.find(
        (item) => item.from_hotspot_id === currentPointId
      );
      if (!route) return;

      const destination = points.find(
        (hotspot) => hotspot.id === route.to_hotspot_id
      );
      if (!destination) return;

      updateSequenceHistory(
        [...(history.length ? history : [startPoint.id]), destination.id]
          .slice(-100)
      );
      directViewToHotspot(destination, route.duration_ms);
    };

    const focusHotspotAtMagnification = (
      hotspot,
      magnification,
      durationOverride,
      onComplete = NOOP
    ) => {
      const direction = getPanoramaPosition({
        u: Number(hotspot.u),
        v: Number(hotspot.v),
      }).normalize();
      if (!savedCameraView) savedCameraView = readCameraView();

      activeZoomHotspotId = hotspot.id;
      setIsZoomed(true);
      setZoomLevel(magnification);
      setZoomPanoramaLayer(true);
      const duration = Number(
        durationOverride ?? hotspot.action_data?.durationMs
      );
      animateCameraTo(
        {
          pitch: Math.asin(THREE.MathUtils.clamp(direction.y, -1, 1)),
          yaw: Math.atan2(-direction.x, -direction.z),
          fov: THREE.MathUtils.clamp(
            getMagnifiedFov(savedCameraView.fov, magnification),
            MIN_ZOOM_FOV,
            savedCameraView.fov
          ),
        },
        THREE.MathUtils.clamp(
          Number.isFinite(duration) ? duration : 480,
          160,
          durationOverride === undefined
            ? MAX_CAMERA_TRANSITION_DURATION_MS
            : MAX_ROUTE_DURATION_MS
        ),
        false,
        onComplete
      );
    };

    const zoomAtCurrentView = (magnification = 2) => {
      if (
        !Number.isFinite(magnification)
        || magnification < 1
        || magnification > 10
      ) {
        return;
      }
      const currentView = readCameraView();
      if (!savedCameraView) savedCameraView = currentView;

      activeZoomHotspotId = null;
      setIsZoomed(true);
      setZoomLevel(magnification);
      setZoomPanoramaLayer(true);
      animateCameraTo(
        {
          ...currentView,
          fov: THREE.MathUtils.clamp(
            getMagnifiedFov(savedCameraView.fov, magnification),
            MIN_ZOOM_FOV,
            savedCameraView.fov
          ),
        }
      );
    };
    zoomAtCurrentViewActionRef.current = zoomAtCurrentView;

    const applyGestureZoom = (magnification, baseView) => {
      const boundedMagnification = THREE.MathUtils.clamp(
        magnification,
        1,
        10
      );
      const originalView = baseView ?? savedCameraView ?? readCameraView();
      if (!savedCameraView) savedCameraView = originalView;

      camera.fov = THREE.MathUtils.clamp(
        getMagnifiedFov(originalView.fov, boundedMagnification),
        MIN_ZOOM_FOV,
        originalView.fov
      );
      camera.updateProjectionMatrix();

      if (boundedMagnification <= 1.005) {
        camera.fov = originalView.fov;
        camera.updateProjectionMatrix();
        savedCameraView = null;
        activeZoomHotspotId = null;
        setIsZoomed(false);
        setZoomLevel(2);
        setZoomPanoramaLayer(false);
      } else {
        setIsZoomed(true);
        setZoomPanoramaLayer(true);
        const nearestZoomLevel = ZOOM_LEVELS.reduce((nearest, level) =>
          Math.abs(level - boundedMagnification) < Math.abs(nearest - boundedMagnification)
            ? level
            : nearest
        , ZOOM_LEVELS[0]);
        setZoomLevel(nearestZoomLevel);
      }

      scheduleRender();
      return boundedMagnification;
    };

    const zoomToHotspot = (hotspot) => {
      if (activeZoomHotspotId === hotspot.id) {
        restoreZoom();
        return;
      }

      const configuredMagnification = Number(
        hotspot.action_data?.magnification
      );
      const magnification = ZOOM_LEVELS.includes(configuredMagnification)
        ? configuredMagnification
        : 2;
      focusHotspotAtMagnification(hotspot, magnification);
    };

    zoomLevelActionRef.current = (magnification) => {
      if (!ZOOM_LEVELS.includes(magnification)) return;
      const hotspot =
        databaseHotspotObjects.get(activeZoomHotspotId)?.hotspot
        ?? hotspots.find((item) => item.id === activeZoomHotspotId);
      if (hotspot) {
        focusHotspotAtMagnification(hotspot, magnification);
      } else {
        zoomAtCurrentView(magnification);
      }
    };

    const activateDatabaseHotspot = (
      hotspot,
      arrivalActivationChain = new Set([hotspot.id])
    ) => {
      activateHotspotAnimations(hotspot);

      if (hasAssignedHotspotAchievement(hotspot)) {
        achievementRequestActionRef.current(hotspot);
        return;
      }
      const explorationFact = getTreeHotspotExplorationFact(
        hotspot.action_data
      );
      if (explorationFact) setActiveExplorationFact(explorationFact);

      const route = databaseRoutesByStartId.get(hotspot.id);
      const sourceHotspotObject = databaseHotspotObjects.get(hotspot.id);
      const destinationHotspotObject = route
        ? databaseHotspotObjects.get(route.to_hotspot_id)
        : null;
      if (route && destinationHotspotObject) {
        if (
          sourceHotspotObject?.effect
          && sourceHotspotObject.effectType !== "ant_trail"
        ) {
          moveModelToDestination(
            sourceHotspotObject,
            destinationHotspotObject,
            Number(route.duration_ms),
            {
              route,
              arrivalActivationChain,
            }
          );
        } else {
          focusHotspotAtMagnification(
            destinationHotspotObject.hotspot,
            2,
            Number(route.duration_ms),
            () => {
              if (route.loop_sequence === true) {
                activateDatabaseHotspot(destinationHotspotObject.hotspot);
              } else if (route.activate_destination_on_arrival === true) {
                activateDestinationHotspot(
                  destinationHotspotObject,
                  arrivalActivationChain
                );
              }
            }
          );
        }
        return;
      }
      if (route) return;

      if (hotspot.action_type === "look") {
        directViewToHotspot(hotspot);
        return;
      }
      if (hotspot.action_type === "zoom") zoomToHotspot(hotspot);
    };

    const activateHotspot = (hotspotId) => {
      if (currentHotspotId === hotspotId) {
        const current = hotspotObjects.get(currentHotspotId);
        if (current) current.effect.visible = false;
        currentHotspotId = null;
        setActiveHotspotId(null);
        if (popFrameId !== null) {
          cancelAnimationFrame(popFrameId);
          popFrameId = null;
        }
        scheduleRender();
        return;
      }

      const previous = hotspotObjects.get(currentHotspotId);
      if (previous) previous.effect.visible = false;
      currentHotspotId = hotspotId;
      const selected = hotspotObjects.get(hotspotId);
      if (!selected) return;

      setActiveHotspotId(hotspotId);
      renderPop(selected.effect);
    };
    hotspotActionRef.current = activateHotspot;

    hotspots.forEach((hotspot) => {
      const direction = getPanoramaPosition(hotspot.position).normalize();
      const marker = new THREE.Group();
      marker.position.copy(direction).multiplyScalar(HOTSPOT_RADIUS);
      marker.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        direction.clone().negate()
      );

      const ringMaterial = trackMaterial(
        new THREE.MeshBasicMaterial({ color: 0x6ee7b7 })
      );
      const ring = new THREE.Mesh(
        trackGeometry(new THREE.TorusGeometry(0.19, 0.035, 6, 20)),
        ringMaterial
      );
      ring.position.z = 0.08;
      ring.visible = areEditorMarkersVisible();
      marker.add(ring);

      const center = new THREE.Mesh(
        trackGeometry(new THREE.SphereGeometry(0.075, 10, 8)),
        trackMaterial(new THREE.MeshBasicMaterial({ color: 0xfde68a }))
      );
      center.position.z = 0.09;
      center.visible = areEditorMarkersVisible();
      marker.add(center);

      const hitTarget = new THREE.Mesh(
        trackGeometry(new THREE.SphereGeometry(0.55, 10, 8)),
        trackMaterial(
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            colorWrite: false,
            depthWrite: false,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        )
      );
      hitTarget.userData.hotspotId = hotspot.id;
      marker.add(hitTarget);

      const effect = createPopObject(hotspot.effect, trackGeometry, trackMaterial);
      effect.position.z = 0.65;
      effect.visible = false;
      marker.add(effect);
      scene.add(marker);

      hotspotTargets.push(hitTarget);
      hotspotObjects.set(hotspot.id, {
        marker,
        ring,
        center,
        ringMaterial,
        effect,
      });
    });
    syncEditorMarkersActionRef.current = () => {
      const markersVisible = areEditorMarkersVisible();
      hotspotObjects.forEach(({ ring, center }) => {
        ring.visible = markersVisible;
        center.visible = markersVisible;
      });
      scheduleRender();
    };

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (colorPanoramaMaterial) {
        const pixelRatio = renderer.domElement.width / width;
        const rootFontSize =
          Number.parseFloat(
            getComputedStyle(document.documentElement).fontSize
          ) || 16;
        const lensDiameter = Math.min(
          window.innerWidth * 0.76,
          window.innerHeight * 0.76,
          rootFontSize * 34
        );
        colorPanoramaMaterial.uniforms.viewportSize.value.set(
          renderer.domElement.width,
          renderer.domElement.height
        );
        colorPanoramaMaterial.uniforms.lensRadius.value =
          (lensDiameter / 2) * pixelRatio;
        colorPanoramaMaterial.uniforms.featherSize.value = 2 * pixelRatio;
      }
      scheduleRender();
    };

    const setRayFromPointer = (event) => {
      const bounds = renderer.domElement.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return false;

      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointer, camera);
      return true;
    };

    const getHotspotAtPointer = (event) => {
      if (hotspotTargets.length === 0 || !setRayFromPointer(event)) return null;
      const intersection = raycaster.intersectObjects(hotspotTargets, false)[0];
      return intersection?.object.userData.hotspotId ?? null;
    };

    const getDatabaseHotspotAtPointer = (event) => {
      if (
        databaseHotspotTargets.length === 0
        || !setRayFromPointer(event)
      ) {
        return null;
      }
      const intersection = raycaster.intersectObjects(
        databaseHotspotTargets,
        false
      )[0];
      const hotspotId = intersection?.object.userData.databaseHotspotId;
      return hotspotId
        ? databaseHotspotObjects.get(hotspotId)?.hotspot ?? null
        : null;
    };

    const getPanoramaPointAtPointer = (event) => {
      if (!isPanoramaReady || !setRayFromPointer(event)) return null;
      const intersection = raycaster.intersectObject(panoramaSphere, false)[0];
      if (!intersection?.uv) return null;

      return {
        u: THREE.MathUtils.clamp(intersection.uv.x, 0, 1),
        v: THREE.MathUtils.clamp(1 - intersection.uv.y, 0, 1),
      };
    };

    const getPinchDistance = () => {
      const [first, second] = [...activePointers.values()].slice(0, 2);
      if (!first || !second) return 0;
      return Math.hypot(second.x - first.x, second.y - first.y);
    };

    const releaseTrackedPointers = () => {
      activePointers.forEach((_, pointerId) => {
        if (renderer.domElement.hasPointerCapture(pointerId)) {
          renderer.domElement.releasePointerCapture(pointerId);
        }
      });
      activePointers.clear();
    };

    const startPinchZoom = () => {
      if (cameraFrameId !== null) {
        cancelAnimationFrame(cameraFrameId);
        cameraFrameId = null;
      }
      if (dragOriginalGroupPositions) {
        dragOriginalGroupPositions.forEach((groupPosition) =>
          setDatabaseHotspotPosition(groupPosition.id, groupPosition)
        );
      } else if (draggedDatabaseHotspot && dragOriginalPosition) {
        setDatabaseHotspotPosition(
          draggedDatabaseHotspot.id,
          dragOriginalPosition
        );
      }
      draggedDatabaseHotspot = null;
      dragOriginalPosition = null;
      dragOriginalGroupPositions = null;
      dragLatestPosition = null;
      isDragging = false;
      hasDragged = true;

      const baseView = savedCameraView ?? readCameraView();
      if (!savedCameraView) savedCameraView = baseView;
      const initialDistance = Math.max(getPinchDistance(), 1);
      const initialMagnification = THREE.MathUtils.clamp(
        getMagnificationFromFov(baseView.fov, camera.fov),
        1,
        10
      );
      pinchState = {
        baseView,
        initialDistance,
        initialMagnification,
        magnification: initialMagnification,
      };
    };

    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (activePointers.size >= 2) return;

      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      renderer.domElement.setPointerCapture(event.pointerId);

      if (activePointers.size === 2) {
        startPinchZoom();
        renderer.domElement.style.cursor = "zoom-in";
        return;
      }

      if (cameraFrameId !== null) {
        cancelAnimationFrame(cameraFrameId);
        cameraFrameId = null;
      }
      draggedDatabaseHotspot = showEditorMarkersRef.current
        ? getDatabaseHotspotAtPointer(event)
        : null;
      dragOriginalPosition = draggedDatabaseHotspot
        ? {
          u: Number(draggedDatabaseHotspot.u),
          v: Number(draggedDatabaseHotspot.v),
        }
        : null;
      dragOriginalGroupPositions = null;
      const selectedHotspotIds = selectedDatabaseHotspotIdsRef.current;
      if (
        draggedDatabaseHotspot
        && moveSelectedPointsTogetherRef.current
        && selectedHotspotIds.includes(draggedDatabaseHotspot.id)
      ) {
        const groupPositions = selectedHotspotIds
          .map((hotspotId) => {
            const hotspotObject = databaseHotspotObjects.get(hotspotId);
            if (!hotspotObject) return null;
            return {
              id: hotspotId,
              u: Number(hotspotObject.hotspot.u),
              v: Number(hotspotObject.hotspot.v),
            };
          })
          .filter(Boolean);
        if (groupPositions.length > 1) {
          dragOriginalGroupPositions = groupPositions;
        }
      }
      dragLatestPosition = null;
      isDragging = true;
      hasDragged = false;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      rotationStartX = camera.rotation.x;
      rotationStartY = camera.rotation.y;
      renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerMove = (event) => {
      if (activePointers.has(event.pointerId)) {
        activePointers.set(event.pointerId, {
          x: event.clientX,
          y: event.clientY,
        });
      }

      if (pinchState && activePointers.size >= 2) {
        const distance = getPinchDistance();
        if (distance > 0) {
          const magnification = THREE.MathUtils.clamp(
            pinchState.initialMagnification
              * distance
              / pinchState.initialDistance,
            1,
            10
          );
          pinchState.magnification = applyGestureZoom(
            magnification,
            pinchState.baseView
          );
        }
        return;
      }

      if (!isDragging) {
        const databaseHotspot = getDatabaseHotspotAtPointer(event);
        const hotspot = databaseHotspot || getHotspotAtPointer(event);
        renderer.domElement.style.cursor = databaseHotspot
          && showEditorMarkersRef.current
          ? "grab"
          : pointEditorRef.current
            ? "crosshair"
            : hotspot
              ? "pointer"
              : "grab";
        return;
      }

      const deltaX = event.clientX - pointerStartX;
      const deltaY = event.clientY - pointerStartY;
      if (!hasDragged && Math.hypot(deltaX, deltaY) > TAP_DRAG_THRESHOLD) {
        hasDragged = true;
      }
      if (!hasDragged) return;

      if (draggedDatabaseHotspot) {
        const position = getPanoramaPointAtPointer(event);
        if (position) {
          dragLatestPosition = position;
          const groupPositions = getGroupPositionsAtAnchor(position);
          if (groupPositions) {
            groupPositions.forEach((groupPosition) =>
              setDatabaseHotspotPosition(groupPosition.id, groupPosition)
            );
          } else {
            setDatabaseHotspotPosition(draggedDatabaseHotspot.id, position);
          }
        }
        return;
      }

      camera.rotation.y = rotationStartY + deltaX * DRAG_SENSITIVITY;
      camera.rotation.x = THREE.MathUtils.clamp(
        rotationStartX + deltaY * DRAG_SENSITIVITY,
        -VERTICAL_LIMIT,
        VERTICAL_LIMIT
      );
      scheduleRender();
    };

    const endPointer = (event, allowTap) => {
      if (
        isDragging
        && !hasDragged
        && Math.hypot(
          event.clientX - pointerStartX,
          event.clientY - pointerStartY
        ) > TAP_DRAG_THRESHOLD
      ) {
        hasDragged = true;
      }

      if (draggedDatabaseHotspot) {
        if (allowTap && hasDragged) {
          const finalPosition = getPanoramaPointAtPointer(event) ?? dragLatestPosition;
          if (finalPosition) {
            const hotspotId = draggedDatabaseHotspot.id;
            const originalPosition = dragOriginalPosition;
            const originalGroupPositions = dragOriginalGroupPositions;
            const finalGroupPositions =
              getGroupPositionsAtAnchor(finalPosition);
            if (finalGroupPositions) {
              finalGroupPositions.forEach((groupPosition) =>
                setDatabaseHotspotPosition(groupPosition.id, groupPosition)
              );
            } else {
              setDatabaseHotspotPosition(hotspotId, finalPosition);
            }
            const restoreDraggedPositions = () => {
              if (originalGroupPositions) {
                originalGroupPositions.forEach((groupPosition) =>
                  setDatabaseHotspotPosition(
                    groupPosition.id,
                    groupPosition
                  )
                );
              } else if (originalPosition) {
                setDatabaseHotspotPosition(hotspotId, originalPosition);
              }
            };
            Promise.resolve(
              movePointActionRef.current(
                hotspotId,
                finalPosition,
                finalGroupPositions
              )
            ).then((saved) => {
              if (saved === false) restoreDraggedPositions();
            }).catch(() => {
              restoreDraggedPositions();
            });
          }
        } else if (dragOriginalPosition) {
          if (dragOriginalGroupPositions) {
            dragOriginalGroupPositions.forEach((groupPosition) =>
              setDatabaseHotspotPosition(groupPosition.id, groupPosition)
            );
          } else {
            setDatabaseHotspotPosition(
              draggedDatabaseHotspot.id,
              dragOriginalPosition
            );
          }
          if (allowTap && !hasDragged) {
            if (selectPointOnSceneTapRef.current) {
              selectDatabaseHotspotActionRef.current(draggedDatabaseHotspot);
            } else if (!pointEditorRef.current) {
              activateDatabaseHotspot(draggedDatabaseHotspot);
            }
          }
        }
      } else if (allowTap && isDragging && !hasDragged) {
        if (pointEditorRef.current) {
          const point = getPanoramaPointAtPointer(event);
          if (point) capturePointActionRef.current(point);
        } else {
          const databaseHotspot = getDatabaseHotspotAtPointer(event);
          if (databaseHotspot) {
            activateDatabaseHotspot(databaseHotspot);
          } else {
            const hotspotId = getHotspotAtPointer(event);
            if (hotspotId) activateHotspot(hotspotId);
          }
        }
      }

      isDragging = false;
      draggedDatabaseHotspot = null;
      dragOriginalPosition = null;
      dragOriginalGroupPositions = null;
      dragLatestPosition = null;
      renderer.domElement.style.cursor = pointEditorRef.current
        ? "crosshair"
        : "grab";
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    };

    const endPinch = () => {
      const finalMagnification = pinchState?.magnification ?? 1;
      pinchState = null;
      isDragging = false;
      hasDragged = false;
      draggedDatabaseHotspot = null;
      dragOriginalPosition = null;
      dragLatestPosition = null;
      releaseTrackedPointers();
      if (finalMagnification <= 1.005) {
        savedCameraView = null;
        activeZoomHotspotId = null;
      }
      renderer.domElement.style.cursor = pointEditorRef.current
        ? "crosshair"
        : "grab";
      scheduleRender();
    };

    const onPointerUp = (event) => {
      if (!activePointers.has(event.pointerId)) return;
      if (pinchState) {
        endPinch();
        return;
      }
      activePointers.delete(event.pointerId);
      endPointer(event, true);
    };

    const onPointerCancel = (event) => {
      if (!activePointers.has(event.pointerId)) return;
      if (pinchState) {
        endPinch();
        return;
      }
      activePointers.delete(event.pointerId);
      endPointer(event, false);
    };

    const onWheel = (event) => {
      event.preventDefault();
      if (pinchState || activePointers.size >= 2) return;
      if (cameraFrameId !== null) {
        cancelAnimationFrame(cameraFrameId);
        cameraFrameId = null;
      }

      const baseView = savedCameraView ?? readCameraView();
      const currentMagnification = THREE.MathUtils.clamp(
        getMagnificationFromFov(baseView.fov, camera.fov),
        1,
        10
      );
      const normalizedDelta = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? event.deltaY * 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? event.deltaY * window.innerHeight
          : event.deltaY;
      const nextMagnification =
        currentMagnification * Math.exp(-normalizedDelta * 0.001);
      applyGestureZoom(nextMagnification, baseView);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerCancel);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        if (videoElement || colorVideoElement) startVideoPlayback();
        startPendingInitialView();
        scheduleRender();
        if (colorRevealTarget !== null) {
          colorRevealStartProgress = colorRevealProgress;
          colorRevealStartedAt = performance.now();
        }
        const resumedAt = performance.now();
        movingModelEffects.forEach((movement) => {
          if (movement.pausedAt !== null) {
            movement.startedAt += resumedAt - movement.pausedAt;
            movement.pausedAt = null;
          }
        });
        if (
          (
            activeRavenEffects.size > 0
            || movingModelEffects.size > 0
            || activeIndicatorObjects.size > 0
            || colorRevealTarget !== null
          )
          && modelAnimationFrameId === null
        ) {
          modelAnimationFrameId = requestAnimationFrame(animateModelEffects);
        }
      } else {
        if (videoFrameId !== null) cancelAnimationFrame(videoFrameId);
        videoFrameId = null;
        videoElement?.pause();
        colorVideoElement?.pause();
        if (frameId !== null) cancelAnimationFrame(frameId);
        if (popFrameId !== null) cancelAnimationFrame(popFrameId);
        if (modelAnimationFrameId !== null) {
          cancelAnimationFrame(modelAnimationFrameId);
        }
        if (cameraFrameId !== null) cancelAnimationFrame(cameraFrameId);
        frameId = null;
        popFrameId = null;
        modelAnimationFrameId = null;
        cameraFrameId = null;
        const pausedAt = performance.now();
        movingModelEffects.forEach((movement) => {
          if (movement.pausedAt === null) movement.pausedAt = pausedAt;
        });
        if (currentHotspotId) {
          const currentEffect = hotspotObjects.get(currentHotspotId)?.effect;
          if (currentEffect) {
            currentEffect.scale.setScalar(1);
            currentEffect.rotation.z = 0;
          }
        }
      }
    });
    visibilityObserver.observe(mount);

    const manager = new THREE.LoadingManager();
    manager.onLoad = () => {
      if (!disposed) setLoadState("ready");
    };
    manager.onError = () => {
      if (!disposed) setLoadState("panorama-error");
    };

    let texture;
    if (isVideoPanorama) {
      videoElement = document.createElement("video");
      videoElement.src = activePanorama;
      videoElement.loop = true;
      videoElement.muted = true;
      videoElement.playsInline = true;
      videoElement.preload = "auto";
      texture = new THREE.VideoTexture(videoElement);
      texture.colorSpace = THREE.SRGBColorSpace;
      sphereMaterial.map = texture;
      sphereMaterial.needsUpdate = true;
      videoElement.addEventListener(
        "loadeddata",
        () => {
          if (disposed) return;
          isPanoramaReady = true;
          setLoadState("ready");
          startPendingInitialView();
          startVideoPlayback();
          scheduleRender();
        },
        { once: true }
      );
      videoElement.addEventListener(
        "error",
        () => {
          if (!disposed) setLoadState("panorama-error");
        },
        { once: true }
      );
      videoElement.load();
    } else {
      texture = new THREE.TextureLoader(manager).load(
        activePanorama,
        (loadedTexture) => {
          if (disposed) {
            loadedTexture.dispose();
            return;
          }
          loadedTexture.colorSpace = THREE.SRGBColorSpace;
          sphereMaterial.map = loadedTexture;
          sphereMaterial.needsUpdate = true;
          isPanoramaReady = true;
          startPendingInitialView();
          scheduleRender();
        },
        undefined,
        () => {
          if (!disposed) setLoadState("panorama-error");
        }
      );
    }
    let colorTexture = null;
    const colorLoadController = new AbortController();
    const loadColorPanoramaImage = (source) => {
      if (
        disposed
        || !source
        || !colorPanoramaMaterial
        || hasColorPanoramaTexture
      ) {
        return;
      }

      void fetch(source, {
        method: "HEAD",
        signal: colorLoadController.signal,
      })
        .then((response) => {
          const contentType = response.headers.get("content-type") ?? "";
          if (!response.ok || !contentType.startsWith("image/") || disposed) {
            return;
          }
          colorTexture = new THREE.TextureLoader().load(
            source,
            (loadedTexture) => {
              if (disposed) {
                loadedTexture.dispose();
                return;
              }
              loadedTexture.colorSpace = THREE.SRGBColorSpace;
              colorPanoramaMaterial.uniforms.colorMap.value = loadedTexture;
              hasColorPanoramaTexture = true;
              isColorPanoramaLoading = false;
              setIsColorPanoramaLoading(false);
              setHasColorPanorama(true);
              colorPanoramaSphere.visible =
                isZoomLayerActive
                || colorRevealProgress > 0
                || colorRevealTarget === 1;
              if (pendingColorRevealTarget !== null) {
                const target = pendingColorRevealTarget;
                pendingColorRevealTarget = null;
                setIsColorRevealed(target === 1);
                startColorRevealTransition(target);
              }
              scheduleRender();
            }
          );
        })
        .catch(() => {
          if (!disposed) {
            isColorPanoramaLoading = false;
            setIsColorPanoramaLoading(false);
          }
        });
    };
    const loadColorPanoramaVideo = () => {
      if (
        disposed
        || !activeColorPanorama
        || !colorPanoramaMaterial
        || !isColorVideoPanorama
        || hasColorPanoramaTexture
        || isColorPanoramaLoading
      ) {
        return;
      }

      isColorPanoramaLoading = true;
      setIsColorPanoramaLoading(true);
      colorVideoElement = document.createElement("video");
      colorVideoElement.src = activeColorPanorama;
      colorVideoElement.loop = true;
      colorVideoElement.muted = true;
      colorVideoElement.playsInline = true;
      colorVideoElement.preload = "auto";
      const requestedColorVideo = colorVideoElement;
      colorTexture = new THREE.VideoTexture(requestedColorVideo);
      colorTexture.colorSpace = THREE.SRGBColorSpace;
      requestedColorVideo.addEventListener(
        "loadeddata",
        () => {
          if (disposed) return;
          colorPanoramaMaterial.uniforms.colorMap.value = colorTexture;
          hasColorPanoramaTexture = true;
          isColorPanoramaLoading = false;
          setIsColorPanoramaLoading(false);
          setHasColorPanorama(true);
          colorPanoramaSphere.visible =
            isZoomLayerActive
            || colorRevealProgress > 0
            || colorRevealTarget === 1;
          if (pendingColorRevealTarget !== null) {
            const target = pendingColorRevealTarget;
            pendingColorRevealTarget = null;
            setIsColorRevealed(target === 1);
            startColorRevealTransition(target);
          }
          startVideoPlayback();
          scheduleRender();
        },
        { once: true }
      );
      requestedColorVideo.addEventListener(
        "error",
        () => {
          if (disposed) return;
          setHasColorPanorama(false);
          requestedColorVideo.pause();
          requestedColorVideo.removeAttribute("src");
          requestedColorVideo.load();
          colorVideoElement = null;
          colorTexture?.dispose();
          colorTexture = null;
          if (fallbackColorPanorama) {
            loadColorPanoramaImage(fallbackColorPanorama);
            return;
          }
          isColorPanoramaLoading = false;
          setIsColorPanoramaLoading(false);
        },
        { once: true }
      );
      requestedColorVideo.load();
    };
    loadColorPanoramaActionRef.current = loadColorPanoramaVideo;

    if (
      activeColorPanorama
      && colorPanoramaMaterial
      && !isColorVideoPanorama
    ) {
      loadColorPanoramaImage(activeColorPanorama);
    }

    return () => {
      disposed = true;
      colorLoadController.abort();
      hotspotActionRef.current = () => {};
      focusPointActionRef.current = NOOP;
      sequenceNavigationActionRef.current = NOOP;
      achievementRequestActionRef.current = NOOP;
      movePointActionRef.current = NOOP;
      selectDatabaseHotspotActionRef.current = NOOP;
      selectPointOnSceneTapRef.current = false;
      startPanoramaPlaybackActionRef.current = NOOP;
      loadColorPanoramaActionRef.current = NOOP;
      restoreZoomActionRef.current = NOOP;
      zoomLevelActionRef.current = NOOP;
      zoomAtCurrentViewActionRef.current = NOOP;
      revealColorActionRef.current = NOOP;
        syncDatabaseHotspotsActionRef.current = NOOP;
        syncDatabaseRoutesActionRef.current = NOOP;
        syncEditorMarkersActionRef.current = NOOP;
      if (frameId !== null) cancelAnimationFrame(frameId);
      if (popFrameId !== null) cancelAnimationFrame(popFrameId);
      if (modelAnimationFrameId !== null) {
        cancelAnimationFrame(modelAnimationFrameId);
      }
      if (cameraFrameId !== null) cancelAnimationFrame(cameraFrameId);
      if (videoFrameId !== null) cancelAnimationFrame(videoFrameId);
      if (videoElement) {
        videoElement.pause();
        videoElement.removeAttribute("src");
        videoElement.load();
      }
      if (colorVideoElement) {
        colorVideoElement.pause();
        colorVideoElement.removeAttribute("src");
        colorVideoElement.load();
      }
      movingModelEffects.forEach((_, effectObject) => {
        effectObject.userData.setTraveling?.(false);
      });
      movingModelEffects.clear();
      databaseHotspotObjects.forEach(clearHotspotAnimationTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerCancel);
      renderer.domElement.removeEventListener("wheel", onWheel);

      texture.dispose();
      colorTexture?.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      if (rendererElementRef.current === renderer.domElement) {
        rendererElementRef.current = null;
      }
    };
  }, [
    activeColorPanorama,
    activePanorama,
    fallbackColorPanorama,
    hotspots,
    isColorVideoPanorama,
    isVideoPanorama,
    title,
  ]);

  useEffect(() => {
    syncDatabaseHotspotsActionRef.current(databaseHotspots);
  }, [databaseHotspots]);

  useEffect(() => {
    syncDatabaseRoutesActionRef.current(databaseRoutes);
  }, [databaseRoutes]);

  useEffect(() => {
    if (
      !focusPointRequest
      || loadState !== "ready"
      || focusPointRequest.requestId === lastFocusedPointRequestRef.current
    ) {
      return;
    }
    const point = databaseHotspots.find(
      (hotspot) => hotspot.id === focusPointRequest.pointId
    );
    if (point) {
      lastFocusedPointRequestRef.current = focusPointRequest.requestId;
      focusPointActionRef.current(point);
    }
  }, [databaseHotspots, focusPointRequest, loadState]);

  useEffect(() => {
    if (
      !ravenRoutePreviewRequest
      || loadState !== "ready"
      || ravenRoutePreviewRequest.requestId
        === lastRavenRoutePreviewRequestRef.current
    ) {
      return;
    }

    lastRavenRoutePreviewRequestRef.current =
      ravenRoutePreviewRequest.requestId;
    ravenRoutePreviewActionRef.current(ravenRoutePreviewRequest);
  }, [loadState, ravenRoutePreviewRequest]);

  useEffect(() => {
    if (rendererElementRef.current) {
      rendererElementRef.current.style.cursor = pointEditor
        ? "crosshair"
        : "grab";
    }
    syncDatabaseHotspotsActionRef.current(databaseHotspotsRef.current);
    syncEditorMarkersActionRef.current();
  }, [
    hideEditorMarkers,
    pointEditor,
    selectedDatabaseHotspotId,
    showEditorMarkers,
    showHotspotSignals,
    showTouchTargetSilhouettes,
  ]);

  const closeHotspot = () => hotspotActionRef.current(activeHotspotId);

  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <section
        ref={viewportRef}
        className={`relative aspect-[3/4] max-h-[60svh] min-h-[18rem] flex-1 overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl sm:aspect-auto sm:max-h-none sm:min-h-[74svh] lg:min-h-[78svh] ${
          isFullscreen ? "h-[100svh] min-h-0 max-h-none w-screen max-w-none rounded-none border-0" : ""
        }`}
        aria-label={`Visor panorámico: ${title}`}
      >
        <div ref={mountRef} className="absolute inset-0" />

        {loadState === "ready" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 grid place-items-center"
            style={{
              background: isZoomed
                ? "radial-gradient(circle at center, transparent 0 min(38vw, 38vh, 17rem), rgba(2, 6, 23, 0.72) calc(min(38vw, 38vh, 17rem) + 4px) 100%)"
                : "transparent",
            }}
          >
            <div
              className={`relative aspect-square rounded-full transition-all duration-500 ease-out ${
                isZoomed
                  ? "scale-100 opacity-100"
                  : "scale-[0.94] opacity-0"
              }`}
              style={{
                width: "min(76vw, 76vh, 34rem)",
                height: "min(76vw, 76vh, 34rem)",
              }}
            >
              <div className="absolute -inset-1 rounded-full border border-emerald-100/45 shadow-[0_0_0_1px_rgba(15,23,42,0.8),0_0_26px_rgba(94,234,212,0.28)]" />
              <div className="absolute inset-0 rounded-full border-[5px] border-white/30 bg-gradient-to-br from-cyan-100/10 via-transparent to-emerald-100/10 shadow-[inset_0_0_24px_rgba(255,255,255,0.12),inset_0_0_2px_2px_rgba(15,23,42,0.32)]" />
              <div className="absolute inset-[7px] rounded-full border border-cyan-50/35" />
              <div className="absolute inset-[12px] rounded-full border border-white/10" />
              <div className="absolute inset-[9px] rounded-full bg-[radial-gradient(ellipse_at_32%_20%,rgba(255,255,255,0.16),transparent_28%),linear-gradient(135deg,rgba(236,254,255,0.07),transparent_42%,rgba(45,212,191,0.06))] mix-blend-screen" />
              <div className="absolute left-[15%] top-[14%] h-[16%] w-[39%] rotate-[-38deg] rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[2px]" />
              <div className="absolute right-[20%] top-[17%] h-2 w-2 rounded-full bg-white/60 shadow-[0_0_12px_rgba(255,255,255,0.85)]" />
              <div className="absolute left-1/2 top-[3%] h-3 w-px -translate-x-1/2 bg-cyan-50/55" />
              <div className="absolute bottom-[3%] left-1/2 h-3 w-px -translate-x-1/2 bg-cyan-50/35" />
              <div className="absolute left-[3%] top-1/2 h-px w-3 -translate-y-1/2 bg-cyan-50/35" />
              <div className="absolute right-[3%] top-1/2 h-px w-3 -translate-y-1/2 bg-cyan-50/35" />
            </div>
          </div>
        )}

        {loadState === "ready" && (
          <div
            className="absolute right-2 bottom-2 z-[60] flex flex-col items-end gap-1 sm:bottom-auto sm:right-3 sm:top-16 sm:block"
          >
            <div
              id="panorama-scene-controls"
              className={`${
                areSceneControlsExpanded ? "grid" : "hidden"
              } grid-cols-[max-content_max-content] items-start gap-1 overflow-y-auto sm:flex sm:flex-col sm:gap-2`}
              style={{ maxHeight: "calc(100% - 5rem)" }}
            >
            <button
              type="button"
              onClick={() => {
                if (isZoomed) {
                  restoreZoomActionRef.current();
                } else {
                  zoomAtCurrentViewActionRef.current(zoomLevel);
                }
              }}
              aria-label={
                isZoomed
                  ? "Cerrar lupa y restaurar vista"
                  : "Abrir lupa hacia donde apunta la vista"
              }
              title={isZoomed ? "Cerrar lupa" : "Abrir lupa"}
              className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/25 shadow-lg backdrop-blur transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 sm:h-11 sm:w-11 ${
                isZoomed
                  ? "bg-emerald-200/35 text-emerald-50 hover:bg-emerald-200/50"
                  : "bg-slate-950/75 text-white/85 hover:bg-slate-900/90 hover:text-white"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5 sm:h-6 sm:w-6"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
                {isZoomed
                  ? <path d="M7.5 10.8h6.6" />
                  : <path d="M10.8 7.5v6.6M7.5 10.8h6.6" />}
              </svg>
            </button>
            {(hotspots.length > 0 || databaseHotspots.length > 0) && (
              <button
                type="button"
                onClick={onToggleHotspotSignals}
                aria-pressed={showHotspotSignals}
                aria-label="Visibilidad de las señales de los puntos"
                title={
                  showHotspotSignals
                    ? "Ocultar señales de los puntos"
                    : "Mostrar señales de los puntos"
                }
                className={`flex h-10 w-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-white/25 px-0 text-xs font-semibold shadow-lg backdrop-blur transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 sm:min-h-11 sm:w-auto sm:min-w-0 sm:px-3 ${
                  showHotspotSignals
                    ? "bg-slate-950/75 text-white/85 hover:bg-slate-900/90 hover:text-white"
                    : "bg-amber-200/30 text-amber-50 hover:bg-amber-200/45"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5 sm:h-6 sm:w-6"
                >
                  <path d="M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                  <circle cx="12" cy="12" r="2.7" />
                  {!showHotspotSignals && <path d="m4 4 16 16" />}
                </svg>
                <span className="hidden sm:inline">Señales</span>
              </button>
            )}
            {(hasColorPanorama || isColorVideoPanorama) && (
              <button
                type="button"
                onClick={() => revealColorActionRef.current()}
                aria-pressed={isColorRevealed}
                disabled={isColorPanoramaLoading}
                aria-label={
                  isColorPanoramaLoading
                    ? "Cargando video de color"
                    : isColorRevealed
                    ? "Volver el ambiente a blanco y negro"
                    : "Revelar el ambiente a color"
                }
                title={
                  isColorPanoramaLoading
                    ? "Cargando video de color"
                    : isColorRevealed
                    ? "Volver a blanco y negro"
                    : "Revelar colores"
                }
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-white/25 shadow-lg backdrop-blur transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:cursor-wait disabled:opacity-60 sm:h-11 sm:w-11 ${
                  isColorRevealed
                    ? "bg-emerald-200/35 text-emerald-50 hover:bg-emerald-200/50"
                    : "bg-slate-950/75 text-white/85 hover:bg-slate-900/90 hover:text-white"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5 sm:h-6 sm:w-6"
                >
                  <path d="M12 3a9 9 0 1 0 0 18h1.1a2 2 0 0 0 1.7-3.1 1.6 1.6 0 0 1 1.3-2.5H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z" />
                  <circle cx="7.5" cy="10" r="1" fill="currentColor" />
                  <circle cx="10.5" cy="7" r="1" fill="currentColor" />
                  <circle cx="15" cy="7.5" r="1" fill="currentColor" />
                  <circle cx="17" cy="11" r="1" fill="currentColor" />
                </svg>
                {isColorPanoramaLoading && (
                  <span className="sr-only" role="status" aria-live="polite">
                    Cargando el video de color…
                  </span>
                )}
              </button>
            )}
            {SHOW_SEQUENCE_NAVIGATION
              && hasSequenceStart
              && databaseRoutes.length > 0 && (
              <div
                role="group"
                aria-label={
                  language === "es"
                    ? "Navegar la secuencia de puntos"
                    : "Navigate the point sequence"
                }
                className="col-span-2 order-5 flex items-center justify-center gap-0.5 rounded-full border border-white/20 bg-slate-950/80 p-0.5 text-white shadow-lg backdrop-blur sm:order-none sm:col-span-1 sm:gap-1 sm:p-1"
              >
                <button
                  type="button"
                  onClick={() => sequenceNavigationActionRef.current("reset")}
                  disabled={loadState !== "ready"}
                  aria-label={
                    language === "es"
                      ? "Reiniciar secuencia desde la vista inicial"
                      : "Restart sequence from the initial view"
                  }
                  title={language === "es" ? "Reiniciar secuencia" : "Restart sequence"}
                  className="grid h-7 w-7 place-items-center rounded-full text-sm transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:opacity-40 sm:h-8 sm:w-8"
                >
                  ↺
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sequenceNavigationActionRef.current("previous")
                  }
                  disabled={loadState !== "ready" || sequenceHistory.length < 2}
                  aria-label={
                    language === "es"
                      ? "Ir al punto anterior de la secuencia"
                      : "Go to the previous point in the sequence"
                  }
                  title={language === "es" ? "Punto anterior" : "Previous point"}
                  className="grid h-7 w-7 place-items-center rounded-full text-sm transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:opacity-40 sm:h-8 sm:w-8"
                >
                  ←
                </button>
                <span
                  aria-live="polite"
                  className="min-w-6 px-1 text-center text-[9px] font-semibold tabular-nums text-white/75 sm:min-w-12"
                >
                  <span className="sm:hidden">
                    {Math.max(1, sequenceHistory.length)}
                  </span>
                  <span className="hidden sm:inline">
                    {language === "es" ? "Paso" : "Step"}{" "}
                    {Math.max(1, sequenceHistory.length)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => sequenceNavigationActionRef.current("next")}
                  disabled={loadState !== "ready" || !canAdvanceSequence}
                  aria-label={
                    language === "es"
                      ? "Ir al siguiente punto de la secuencia"
                      : "Go to the next point in the sequence"
                  }
                  title={language === "es" ? "Siguiente punto" : "Next point"}
                  className="grid h-7 w-7 place-items-center rounded-full text-sm transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:opacity-40 sm:h-8 sm:w-8"
                >
                  →
                </button>
              </div>
            )}
            {alternatePanorama && (
              <button
                type="button"
                onClick={() =>
                  setIsAlternatePanoramaActive((current) => !current)
                }
                aria-pressed={isAlternatePanoramaActive}
                aria-label={
                  isAlternatePanoramaActive
                    ? "Ver imagen en blanco y negro"
                    : "Ver video en blanco y negro"
                }
                title={
                  isAlternatePanoramaActive
                    ? "Cambiar a imagen"
                    : "Cambiar a video"
                }
                className="order-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-950/75 p-2 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:bg-slate-900/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 sm:order-none sm:h-auto sm:min-h-11 sm:w-auto sm:rounded-full sm:px-3 sm:py-2"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  className="h-5 w-5 sm:hidden"
                >
                  {isAlternatePanoramaActive ? (
                    <>
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <circle cx="8.5" cy="9" r="1.5" />
                      <path d="m4 17 5-5 3 3 2-2 6 5" />
                    </>
                  ) : (
                    <>
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m10 9 5 3-5 3z" fill="currentColor" />
                    </>
                  )}
                </svg>
                <span className="hidden sm:inline">
                  {isAlternatePanoramaActive
                    ? language === "es" ? "Imagen B/N" : "B&W image"
                    : language === "es" ? "Video B/N" : "B&W video"}
                </span>
              </button>
            )}
          </div>
            <button
              type="button"
              onClick={() =>
                setAreSceneControlsExpanded((expanded) => !expanded)
              }
              aria-expanded={areSceneControlsExpanded}
              aria-controls="panorama-scene-controls"
              aria-label={
                areSceneControlsExpanded
                  ? language === "es"
                    ? "Ocultar controles de escena"
                    : "Hide scene controls"
                  : language === "es"
                    ? "Mostrar controles de escena"
                    : "Show scene controls"
              }
              title={
                areSceneControlsExpanded
                  ? language === "es"
                    ? "Ocultar controles"
                    : "Hide controls"
                  : language === "es"
                    ? "Mostrar controles"
                    : "Show controls"
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-950/75 text-white/85 shadow-lg backdrop-blur transition hover:bg-slate-900/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 sm:hidden"
            >
              {areSceneControlsExpanded ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                  <circle cx="8" cy="6" r="1.5" fill="currentColor" />
                  <circle cx="15" cy="12" r="1.5" fill="currentColor" />
                  <circle cx="10" cy="18" r="1.5" fill="currentColor" />
                </svg>
              )}
            </button>
          </div>
        )}

        {loadState === "ready" && showEditorMarkers && (
          <div
            role="group"
            aria-label="Zoom para colocar puntos"
            className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-xl border border-white/20 bg-slate-950/75 p-1 text-white shadow-lg backdrop-blur"
          >
            <button
              type="button"
              onClick={() => {
                const nextLevel =
                  POINT_EDITOR_ZOOM_LEVELS[pointEditorZoomIndex - 1];
                if (nextLevel === 1) {
                  restoreZoomActionRef.current();
                } else if (nextLevel) {
                  zoomAtCurrentViewActionRef.current(nextLevel);
                }
              }}
              aria-label="Alejar para colocar puntos"
              title="Alejar"
              disabled={pointEditorZoomIndex === 0}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-xl font-semibold transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              −
            </button>
            <output
              aria-live="polite"
              className="min-w-10 text-center text-xs font-semibold tabular-nums"
            >
              {pointEditorZoomLevel}×
            </output>
            <button
              type="button"
              onClick={() => {
                const nextLevel =
                  POINT_EDITOR_ZOOM_LEVELS[pointEditorZoomIndex + 1];
                if (nextLevel) zoomAtCurrentViewActionRef.current(nextLevel);
              }}
              aria-label="Acercar para colocar puntos"
              title="Acercar"
              disabled={
                pointEditorZoomIndex === POINT_EDITOR_ZOOM_LEVELS.length - 1
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-xl font-semibold transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>
        )}

      {loadState === "loading" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/55 text-sm font-medium text-white"
          role="status"
          aria-live="polite"
        >
          <span className="rounded-full border border-white/15 bg-black/35 px-4 py-2 backdrop-blur">
            Cargando panorama…
          </span>
        </div>
      )}

      {(loadState === "panorama-error" || loadState === "webgl-error") && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-slate-950 px-6 text-center text-sm text-white/80"
          role="alert"
        >
          <div>
            <p>
              {loadState === "webgl-error"
                ? "Este navegador no pudo iniciar WebGL."
                : "Panorama pendiente. Colocá el archivo en:"}
            </p>
            {loadState === "panorama-error" && (
              <code className="mt-2 block break-all text-xs text-emerald-200/80">
                public{activePanorama}
              </code>
            )}
          </div>
        </div>
      )}

      {loadState === "ready" && isVideoPlaybackBlocked && (
        <button
          type="button"
          onClick={() => startPanoramaPlaybackActionRef.current()}
          className="absolute left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/20 bg-slate-950/85 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
          style={{
            bottom: "calc(var(--global-bottom-nav-clearance, 5rem) + min(2rem, 5svh))",
          }}
        >
          {language === "es" ? "Reproducir video 360" : "Play 360 video"}
        </button>
      )}

      {loadState === "ready" && hotspots.length > 0 && !pointEditor && (
        <>
          <nav
            aria-label="Puntos interactivos"
            className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-12rem)] flex-wrap gap-1.5"
          >
            {hotspots.map((hotspot, index) => (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => hotspotActionRef.current(hotspot.id)}
                aria-pressed={hotspot.id === activeHotspotId}
                className={`rounded-full border px-2.5 py-1.5 text-xs font-semibold shadow backdrop-blur transition ${
                  hotspot.id === activeHotspotId
                    ? "border-amber-200/60 bg-amber-300/25 text-amber-50"
                    : "border-emerald-100/30 bg-slate-950/65 text-white hover:bg-slate-900/90"
                }`}
              >
                <span className="mr-1 text-emerald-200">{index + 1}</span>
                {getHotspotLabel(hotspot, language)}
              </button>
            ))}
          </nav>

          {!activeHotspot && (
            <p
              className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-center text-xs text-white/90 backdrop-blur"
              style={{
                bottom: "calc(var(--global-bottom-nav-clearance, 5rem) + min(2rem, 5svh))",
              }}
            >
              {language === "es"
                ? "Tocá un punto · pellizcá o usá la rueda para zoom"
                : "Tap a point · pinch or scroll to zoom"}
            </p>
          )}
        </>
      )}

      {activeHotspot && loadState === "ready" && (
        <aside
          className="absolute left-3 right-3 z-10 rounded-2xl border border-white/15 bg-slate-950/85 p-4 text-white shadow-2xl backdrop-blur-md sm:left-5 sm:max-w-md"
          style={{
            bottom: "calc(var(--global-bottom-nav-clearance, 5rem) + min(2rem, 5svh))",
          }}
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/80">
                Descubrimiento 3D
              </p>
              <h3 className="mt-1 text-base font-bold">
                {getHotspotLabel(activeHotspot, language)}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeHotspot}
              aria-label="Cerrar detalle"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-lg text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-white/75">
            {activeHotspot.fact[language]}
          </p>
        </aside>
      )}

      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label={isFullscreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
        title={isFullscreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
        className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/55 p-2 text-white shadow-lg backdrop-blur transition hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          {isFullscreen ? (
            <path d="M8 3v5H3m13-5v5h5M3 16h5v5m13-5h-5v5" />
          ) : (
            <path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m6 0h4a2 2 0 0 0 2-2v-4" />
          )}
        </svg>
      </button>

      {fullscreenError && (
        <p
          className="absolute right-3 top-16 z-20 max-w-64 rounded-lg border border-red-200/20 bg-black/75 px-3 py-2 text-xs text-white"
          role="status"
        >
          {fullscreenError}
        </p>
      )}

      <TreeAchievementPrompt
        achievement={achievementPrompt?.achievement}
        achievementFact={achievementPrompt?.hotspot?.action_data?.achievementFact}
        explorationFact={getTreeHotspotExplorationFact(
          achievementPrompt?.hotspot?.action_data
        )}
        language={language}
        status={achievementPrompt?.status}
        error={achievementPrompt?.error}
        portalTarget={isFullscreen ? viewportRef.current : document.body}
        isFullscreen={isFullscreen}
        onAccept={onAcceptAchievement}
        onReject={onCloseAchievement}
        onClose={onCloseAchievement}
      />
      <TreeExplorationInfo
        fact={activeExplorationFact}
        language={language}
        portalTarget={isFullscreen ? viewportRef.current : document.body}
        isFullscreen={isFullscreen}
        onClose={() => setActiveExplorationFact(null)}
      />
      </section>
      {isZoomed && loadState === "ready" && (
        <div
          role="group"
          aria-label="Niveles de aumento del catalejo"
          className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-white/10 bg-slate-950/65 p-1.5 text-white sm:gap-2 sm:rounded-xl sm:p-2"
        >
          <div className="flex flex-wrap items-center gap-0.5 sm:gap-1">
            <span className="px-0.5 text-[9px] font-semibold uppercase tracking-wide text-white/60 sm:px-1 sm:text-[10px]">
              Aumento
            </span>
            {ZOOM_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={zoomLevel === level}
                aria-label={`Ampliación ${level}×`}
                onClick={() => zoomLevelActionRef.current(level)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 sm:px-2.5 sm:py-1.5 sm:text-xs ${
                  zoomLevel === level
                    ? "bg-emerald-200/25 text-emerald-100"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                x{level}
              </button>
            ))}
          </div>
          {isZoomed && (
            <button
              type="button"
              onClick={() => restoreZoomActionRef.current()}
              className="whitespace-nowrap rounded-lg border border-white/20 bg-black/45 px-2 py-1 text-xs font-semibold text-white/85 shadow transition hover:bg-black/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 sm:rounded-xl sm:px-3 sm:py-2 sm:text-sm"
            >
              <span className="sm:hidden">Restaurar</span>
              <span className="hidden sm:inline">Restaurar vista</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
