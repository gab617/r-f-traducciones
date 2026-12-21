import * as THREE from "three";
import {
  TREE_ANT_TRAIL_CONFIG,
  TREE_ROUTE_DURATION_CONFIG,
} from "../data/treeHotspotTasks";

const ANT_TRAIL_HALF_WIDTH = 0.3;
const ANT_PATH_RADIUS_OFFSET = 0.62;
const ANT_BODY_SCALE = 0.62;

function createAnt(antGeometry, legGeometry, antMaterial) {
  const ant = new THREE.Group();
  const body = new THREE.Group();
  const abdomen = new THREE.Mesh(antGeometry, antMaterial);
  abdomen.position.x = -0.045;
  abdomen.scale.set(0.038, 0.023, 0.02);

  const thorax = new THREE.Mesh(antGeometry, antMaterial);
  thorax.position.x = 0.005;
  thorax.scale.set(0.022, 0.018, 0.018);

  const head = new THREE.Mesh(antGeometry, antMaterial);
  head.position.x = 0.045;
  head.scale.set(0.023, 0.02, 0.019);
  body.add(abdomen, thorax, head);
  ant.add(body);

  const legs = new THREE.LineSegments(legGeometry, antMaterial);
  ant.add(legs);

  return { root: ant, body };
}

/**
 * Animated ant procession following the directed hotspot route segments.
 * Each configured route duration controls the pace on that segment.
 */
export function createAntTrail3D(
  trackGeometry,
  trackMaterial,
  hotspotRadius = 8.7
) {
  const group = new THREE.Group();
  const antGeometry = trackGeometry(new THREE.SphereGeometry(1, 7, 5));
  const antMaterial = trackMaterial(
    new THREE.MeshBasicMaterial({ color: 0x352217 })
  );
  const legPoints = [
    new THREE.Vector3(-0.02, 0, 0),
    new THREE.Vector3(-0.045, 0.035, 0),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.01, 0.038, 0),
    new THREE.Vector3(0.02, 0, 0),
    new THREE.Vector3(0.035, 0.034, 0),
    new THREE.Vector3(-0.02, 0, 0),
    new THREE.Vector3(-0.045, -0.035, 0),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.01, -0.038, 0),
    new THREE.Vector3(0.02, 0, 0),
    new THREE.Vector3(0.035, -0.034, 0),
  ];
  const antLegGeometry = trackGeometry(
    new THREE.BufferGeometry().setFromPoints(legPoints)
  );
  const ants = [];
  let antCount = TREE_ANT_TRAIL_CONFIG.defaultCount;
  let antScale = TREE_ANT_TRAIL_CONFIG.defaultScale;
  let antSpeed = TREE_ANT_TRAIL_CONFIG.defaultSpeed;

  const updateAntScale = () => {
    ants.forEach((ant) => {
      ant.root.scale.setScalar(ANT_BODY_SCALE * antScale * ant.sizeVariation);
    });
  };

  const rebuildAnts = (count) => {
    ants.forEach((ant) => group.remove(ant.root));
    ants.length = 0;
    antCount = count;

    for (let index = 0; index < antCount; index += 1) {
      const ant = createAnt(antGeometry, antLegGeometry, antMaterial);
      ant.routeOffset = Math.random();
      ant.lateralOffset =
        (Math.random() * 2 - 1) * ANT_TRAIL_HALF_WIDTH;
      ant.sizeVariation = 0.75 + Math.random() * 0.5;
      ant.phase = Math.random() * Math.PI * 2;
      group.add(ant.root);
      ants.push(ant);
    }

    updateAntScale();
  };

  rebuildAnts(antCount);

  let pathSegments = [];
  let totalDuration = 0;
  let pathStartedAt = 0;
  const position = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const side = new THREE.Vector3();
  const axisX = new THREE.Vector3();
  const axisY = new THREE.Vector3();
  const axisZ = new THREE.Vector3();
  const derivative = new THREE.Vector3();
  const orientation = new THREE.Matrix4();

  group.userData.setAntCount = (nextCount) => {
    const parsedCount = Number(nextCount);
    const boundedCount = THREE.MathUtils.clamp(
      Number.isFinite(parsedCount)
        ? Math.round(parsedCount)
        : TREE_ANT_TRAIL_CONFIG.defaultCount,
      TREE_ANT_TRAIL_CONFIG.minCount,
      TREE_ANT_TRAIL_CONFIG.maxCount
    );
    if (boundedCount !== antCount) rebuildAnts(boundedCount);
  };

  group.userData.setAntScale = (nextScale) => {
    const parsedScale = Number(nextScale);
    const boundedScale = THREE.MathUtils.clamp(
      Number.isFinite(parsedScale)
        ? parsedScale
        : TREE_ANT_TRAIL_CONFIG.defaultScale,
      TREE_ANT_TRAIL_CONFIG.minScale,
      TREE_ANT_TRAIL_CONFIG.maxScale
    );
    if (boundedScale === antScale) return;
    antScale = boundedScale;
    updateAntScale();
  };

  group.userData.resetAnimationClock = (timeMs = performance.now()) => {
    pathStartedAt = timeMs;
  };

  group.userData.hasPath = () => pathSegments.length > 0;

  group.userData.setAntSpeed = (nextSpeed) => {
    const parsedSpeed = Number(nextSpeed);
    antSpeed = THREE.MathUtils.clamp(
      Number.isFinite(parsedSpeed)
        ? parsedSpeed
        : TREE_ANT_TRAIL_CONFIG.defaultSpeed,
      TREE_ANT_TRAIL_CONFIG.minSpeed,
      TREE_ANT_TRAIL_CONFIG.maxSpeed
    );
  };

  group.userData.setPath = (segments) => {
    const normalizedSegments = segments
      .filter((segment) => segment.start && segment.end)
      .map((segment) => ({
        start: segment.start.clone().normalize(),
        end: segment.end.clone().normalize(),
        durationMs: THREE.MathUtils.clamp(
          Number(segment.durationMs) || TREE_ROUTE_DURATION_CONFIG.defaultMs,
          TREE_ROUTE_DURATION_CONFIG.minMs,
          TREE_ROUTE_DURATION_CONFIG.maxMs
        ),
        curvature: THREE.MathUtils.clamp(
          Number.isFinite(Number(segment.curvature))
            ? Number(segment.curvature)
            : 1,
          0,
          2
        ),
      }));
    pathSegments = normalizedSegments.map((segment, index) => {
      const previous =
        normalizedSegments[
          (index - 1 + normalizedSegments.length) % normalizedSegments.length
        ].start;
      const next =
        normalizedSegments[(index + 1) % normalizedSegments.length].end;
      const firstControl = segment.start.clone().add(
        segment.end.clone()
          .sub(previous)
          .multiplyScalar(segment.curvature / 6)
      );
      const secondControl = segment.end.clone().sub(
        next.clone()
          .sub(segment.start)
          .multiplyScalar(segment.curvature / 6)
      );
      return {
        ...segment,
        firstControl,
        secondControl,
      };
    });
    totalDuration = pathSegments.reduce(
      (total, segment) => total + segment.durationMs,
      0
    );
    pathStartedAt = performance.now();
    group.visible = pathSegments.length > 0;
  };

  group.userData.animateFlight = (seconds) => {
    if (pathSegments.length === 0 || totalDuration <= 0) return;
    const elapsed = Math.max(0, seconds * 1000 - pathStartedAt);
    const effectiveTotalDuration = totalDuration / antSpeed;

    ants.forEach((ant) => {
      let segmentTime =
        (elapsed + effectiveTotalDuration * ant.routeOffset)
        % effectiveTotalDuration;
      let segment = pathSegments[pathSegments.length - 1];
      for (const candidate of pathSegments) {
        const effectiveDuration = candidate.durationMs / antSpeed;
        if (segmentTime <= effectiveDuration) {
          segment = candidate;
          break;
        }
        segmentTime -= effectiveDuration;
      }

      const progress = THREE.MathUtils.clamp(
        segmentTime / (segment.durationMs / antSpeed),
        0,
        1
      );
      const inverse = 1 - progress;
      position
        .copy(segment.start)
        .multiplyScalar(inverse ** 3)
        .addScaledVector(
          segment.firstControl,
          3 * inverse ** 2 * progress
        )
        .addScaledVector(
          segment.secondControl,
          3 * inverse * progress ** 2
        )
        .addScaledVector(segment.end, progress ** 3);
      if (position.lengthSq() < 1e-8) position.copy(segment.start);
      position.normalize();

      tangent
        .copy(segment.firstControl)
        .sub(segment.start)
        .multiplyScalar(3 * inverse ** 2);
      derivative
        .copy(segment.secondControl)
        .sub(segment.firstControl)
        .multiplyScalar(6 * inverse * progress);
      tangent.add(derivative);
      derivative
        .copy(segment.end)
        .sub(segment.secondControl)
        .multiplyScalar(3 * progress ** 2);
      tangent.add(derivative);

      normal.copy(position).negate();
      tangent.addScaledVector(normal, -tangent.dot(normal));
      if (tangent.lengthSq() < 1e-8) {
        tangent.copy(segment.end)
          .addScaledVector(normal, -segment.end.dot(normal));
        if (tangent.lengthSq() < 1e-8) {
          tangent.set(1, 0, 0).addScaledVector(normal, -normal.x);
          if (tangent.lengthSq() < 1e-8) {
            tangent.set(0, 1, 0).addScaledVector(normal, -normal.y);
          }
        }
      }
      tangent.normalize();
      side.crossVectors(normal, tangent).normalize();
      const trailRadius = hotspotRadius - ANT_PATH_RADIUS_OFFSET;
      ant.root.position
        .copy(position)
        .multiplyScalar(trailRadius)
        .addScaledVector(side, ant.lateralOffset)
        .setLength(trailRadius);

      normal.copy(ant.root.position).normalize().negate();
      tangent.addScaledVector(normal, -tangent.dot(normal)).normalize();
      side.crossVectors(normal, tangent).normalize();
      axisX.copy(tangent);
      axisY.copy(side);
      axisZ.copy(normal);

      orientation.makeBasis(axisX, axisY, axisZ);
      ant.root.quaternion.setFromRotationMatrix(orientation);
      ant.body.rotation.z =
        Math.sin(seconds * 22 + ant.phase) * 0.045;
    });
  };

  return group;
}
