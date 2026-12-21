import * as THREE from "three";

const RAVEN_FLIGHT_PATTERNS = new Set([
  "orbit",
  "figure8",
  "glide",
  "route",
]);

/**
 * Crea geometrías compartidas del cuervo (Corvus corax) registradas una sola vez.
 */
function createRavenSharedAssets(trackGeometry, trackMaterial, options = {}) {
  const {
    color = 0x0b0e14,
    fog = true,
    side = THREE.DoubleSide
  } = options;

  const material = trackMaterial(
    new THREE.MeshBasicMaterial({
      color,
      fog,
      side
    })
  );

  const torsoGeo = trackGeometry(new THREE.SphereGeometry(1, 8, 6));
  torsoGeo.scale(0.28, 0.068, 0.062);

  const headGeo = trackGeometry(new THREE.SphereGeometry(1, 7, 5));
  headGeo.scale(0.085, 0.055, 0.05);

  const beakGeo = trackGeometry(new THREE.ConeGeometry(0.024, 0.13, 5));
  beakGeo.rotateZ(-Math.PI / 2);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, -0.032);
  tailShape.lineTo(-0.24, -0.075);
  tailShape.lineTo(-0.34, 0);
  tailShape.lineTo(-0.24, 0.075);
  tailShape.lineTo(0, 0.032);
  tailShape.closePath();
  const tailGeo = trackGeometry(new THREE.ShapeGeometry(tailShape));
  tailGeo.rotateX(Math.PI / 2);

  const makeWingGeos = (side) => {
    const innerShape = new THREE.Shape();
    innerShape.moveTo(0.11, 0);
    innerShape.lineTo(-0.14, 0);
    innerShape.lineTo(-0.16, side * 0.34);
    innerShape.lineTo(0.06, side * 0.34);
    innerShape.closePath();
    const innerGeo = trackGeometry(new THREE.ShapeGeometry(innerShape));
    innerGeo.rotateX(Math.PI / 2);

    const outerShape = new THREE.Shape();
    outerShape.moveTo(0.08, 0);
    outerShape.lineTo(-0.12, 0);
    outerShape.lineTo(-0.18, side * 0.22);
    outerShape.lineTo(-0.12, side * 0.31);
    outerShape.lineTo(-0.05, side * 0.26);
    outerShape.lineTo(-0.07, side * 0.38);
    outerShape.lineTo(0.0, side * 0.33);
    outerShape.lineTo(-0.01, side * 0.43);
    outerShape.lineTo(0.05, side * 0.36);
    outerShape.lineTo(0.08, side * 0.25);
    outerShape.closePath();
    const outerGeo = trackGeometry(new THREE.ShapeGeometry(outerShape));
    outerGeo.rotateX(Math.PI / 2);

    return { innerGeo, outerGeo };
  };

  return {
    material,
    torsoGeo,
    headGeo,
    beakGeo,
    tailGeo,
    leftWingGeo: makeWingGeos(1),
    rightWingGeo: makeWingGeos(-1)
  };
}

/**
 * Cuervo individual optimizado (reutiliza assets si se le pasan).
 */
export function createRaven3D(trackGeometry, trackMaterial, options = {}) {
  const {
    flapSpeed = 5.4,
    phaseOffset = 0,
    scale = 1,
    orbitRadius = 0,
    orbitRadiusX = orbitRadius,
    orbitRadiusY = orbitRadius,
    orbitRadiusScale = 1,
    orbitDirection = 1,
    orbitSpeed = 0,
    flightPattern = "orbit",
    headYawDeg = 0,
    spinTurnsPerOrbit = 0,
    sharedAssets = null,
    color = 0x0b0e14,
    fog = true
  } = options;

  const assets =
    sharedAssets ?? createRavenSharedAssets(trackGeometry, trackMaterial, { color, fog });

  const group = new THREE.Group();
  const bird = new THREE.Group();
  group.add(bird);
  let isTraveling = false;
  let currentOrbitSpeed = orbitSpeed;
  let currentOrbitRadiusScale = orbitRadiusScale;
  let currentOrbitDirection = orbitDirection < 0 ? -1 : 1;
  let currentFlightPattern = RAVEN_FLIGHT_PATTERNS.has(flightPattern)
    ? flightPattern
    : "orbit";
  let lastOrbitTime = null;
  let currentOrbitAngle = 0;
  let currentScale = scale;
  let currentHeadYawDeg = THREE.MathUtils.clamp(
    Number(headYawDeg) || 0,
    -90,
    90
  );
  let hasTravelDirection = false;
  let lastBodyHeading = null;
  let turnStretch = 0;
  const travelDirection = new THREE.Vector3();
  let lastBodyPitch = null;

  const torso = new THREE.Mesh(assets.torsoGeo, assets.material);
  const headPivot = new THREE.Group();
  headPivot.position.set(0.22, 0.025, 0);
  const head = new THREE.Mesh(assets.headGeo, assets.material);
  head.position.set(0.02, 0, 0);

  const beak = new THREE.Mesh(assets.beakGeo, assets.material);
  beak.position.set(0.13, -0.007, 0);
  headPivot.add(head, beak);

  const tail = new THREE.Mesh(assets.tailGeo, assets.material);
  tail.position.set(-0.2, 0.005, 0);

  // Partes estáticas relativas al cuerpo: evitamos recalcular matrices cada frame si no cambian
  torso.matrixAutoUpdate = false;
  torso.updateMatrix();
  head.matrixAutoUpdate = false;
  head.updateMatrix();
  beak.matrixAutoUpdate = false;
  beak.updateMatrix();
  tail.matrixAutoUpdate = false;
  tail.updateMatrix();

  bird.add(torso, headPivot, tail);
  headPivot.rotation.y = THREE.MathUtils.degToRad(currentHeadYawDeg);

  const buildWing = (side, wingGeo) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(0.06, 0.025, side * 0.035);

    const innerMesh = new THREE.Mesh(wingGeo.innerGeo, assets.material);
    innerMesh.matrixAutoUpdate = false;
    innerMesh.updateMatrix();
    shoulderPivot.add(innerMesh);

    const tipPivot = new THREE.Group();
    tipPivot.position.set(-0.02, 0, side * 0.33);
    shoulderPivot.add(tipPivot);

    const outerMesh = new THREE.Mesh(wingGeo.outerGeo, assets.material);
    outerMesh.matrixAutoUpdate = false;
    outerMesh.updateMatrix();
    tipPivot.add(outerMesh);

    return { shoulderPivot, tipPivot };
  };

  const leftWing = buildWing(1, assets.leftWingGeo);
  const rightWing = buildWing(-1, assets.rightWingGeo);
  bird.add(leftWing.shoulderPivot, rightWing.shoulderPivot);

  bird.scale.setScalar(scale);

  // Desactivar frustum culling en el grupo raíz si lo movés lejos con bounding spheres imprecisas
  group.traverse((obj) => {
    obj.frustumCulled = false;
  });

  group.userData.animateFlight = (seconds, quality = 1) => {
    const t = seconds + phaseOffset;
    if (lastOrbitTime === null) {
      currentOrbitAngle = t * currentOrbitSpeed * currentOrbitDirection;
    } else {
      currentOrbitAngle +=
        (seconds - lastOrbitTime)
        * currentOrbitSpeed
        * currentOrbitDirection;
    }
    lastOrbitTime = seconds;
    const orbitAngle = currentOrbitAngle;
    const radiusX = orbitRadiusX * currentOrbitRadiusScale;
    const radiusY = orbitRadiusY * currentOrbitRadiusScale;
    let orbitX = 0;
    let orbitY = 0;
    let tangentX = 0;
    let tangentY = 0;

    if (!isTraveling && currentFlightPattern === "figure8") {
      orbitX = Math.sin(orbitAngle) * radiusX;
      orbitY = Math.sin(orbitAngle * 2) * radiusY * 0.42;
      tangentX = Math.cos(orbitAngle) * radiusX;
      tangentY = Math.cos(orbitAngle * 2) * radiusY * 0.84;
    } else if (!isTraveling && currentFlightPattern === "glide") {
      orbitX = Math.cos(orbitAngle) * radiusX * 1.35;
      orbitY = Math.sin(orbitAngle) * radiusY * 0.24;
      tangentX = -Math.sin(orbitAngle) * radiusX * 1.35;
      tangentY = Math.cos(orbitAngle) * radiusY * 0.24;
    } else if (
      !isTraveling
      && currentFlightPattern !== "route"
    ) {
      orbitX = Math.cos(orbitAngle) * radiusX;
      orbitY = Math.sin(orbitAngle) * radiusY;
      tangentX = -Math.sin(orbitAngle) * radiusX;
      tangentY = Math.cos(orbitAngle) * radiusY;
    }

    tangentX *= currentOrbitDirection;
    tangentY *= currentOrbitDirection;
    const heading = isTraveling && hasTravelDirection
      ? Math.atan2(travelDirection.y, travelDirection.x)
      : currentFlightPattern === "route"
        ? 0
        : Math.atan2(tangentY, tangentX);
    const isGliding = currentFlightPattern === "glide";
    const cycle = Math.sin(t * (isGliding ? 0.38 : 0.65));
    const flapStrength = isGliding
      ? THREE.MathUtils.smoothstep(cycle, 0.25, 0.9) * 0.45
      : THREE.MathUtils.smoothstep(cycle, -0.35, 0.45);

    bird.rotation.x = isTraveling || currentFlightPattern === "route"
      ? 0
      : orbitAngle * spinTurnsPerOrbit;
    const bodyPitch = isTraveling && hasTravelDirection
      ? -Math.atan2(
        travelDirection.z,
        Math.hypot(travelDirection.x, travelDirection.y)
      )
      : 0;
    bird.rotation.y = bodyPitch;

    const w = t * flapSpeed * (isGliding ? 0.68 : 1);
    const shoulderAngle = Math.sin(w) * (0.42 * flapStrength + 0.04);
    const glideLift = (1 - flapStrength) * 0.14;

    leftWing.shoulderPivot.rotation.x = -(shoulderAngle + glideLift);
    rightWing.shoulderPivot.rotation.x = shoulderAngle + glideLift;

    if (quality > 0.5) {
      const tipAngle = Math.sin(w - 0.85) * (0.36 * flapStrength) + 0.08;
      leftWing.tipPivot.rotation.x = -tipAngle;
      rightWing.tipPivot.rotation.x = tipAngle;
      bird.position.set(
        orbitX,
        orbitY - Math.sin(w + 0.35) * 0.045 * flapStrength,
        0
      );
      bird.rotation.z = heading + Math.cos(w) * 0.04 * flapStrength;
    } else {
      leftWing.tipPivot.rotation.x = 0.08;
      rightWing.tipPivot.rotation.x = -0.08;
      bird.position.set(orbitX, orbitY, 0);
      bird.rotation.z = heading;
    }

    if (lastBodyHeading !== null) {
      const headingDelta = Math.atan2(
        Math.sin(heading - lastBodyHeading),
        Math.cos(heading - lastBodyHeading)
      );
      const pitchDelta = bodyPitch - (lastBodyPitch ?? bodyPitch);
      const targetStretch = THREE.MathUtils.clamp(
        Math.hypot(headingDelta, pitchDelta) * 8,
        0,
        1
      );
      turnStretch += (targetStretch - turnStretch) * 0.24;
    }
    lastBodyHeading = heading;
    lastBodyPitch = bodyPitch;
    bird.scale.set(
      currentScale * (1 + turnStretch * 0.07),
      currentScale * (1 - turnStretch * 0.035),
      currentScale
    );
  };
  group.userData.setTraveling = (traveling) => {
    isTraveling = traveling;
    if (!traveling) {
      hasTravelDirection = false;
      lastBodyHeading = null;
      lastBodyPitch = null;
    }
  };
  group.userData.setTravelDirection = (direction) => {
    if (!direction?.isVector3 || direction.lengthSq() < 1e-8) return;
    travelDirection.copy(direction).normalize();
    hasTravelDirection = true;
  };
  group.userData.setScale = (nextScale) => {
    if (!Number.isFinite(nextScale) || nextScale <= 0) return;
    currentScale = nextScale;
    bird.scale.setScalar(currentScale);
  };
  group.userData.setHeadYaw = (nextYawDeg) => {
    if (!Number.isFinite(nextYawDeg)) return;
    currentHeadYawDeg = THREE.MathUtils.clamp(nextYawDeg, -90, 90);
    headPivot.rotation.y = THREE.MathUtils.degToRad(currentHeadYawDeg);
  };
  group.userData.setOrbitSpeed = (nextOrbitSpeed) => {
    if (Number.isFinite(nextOrbitSpeed) && nextOrbitSpeed >= 0) {
      currentOrbitSpeed = nextOrbitSpeed;
    }
  };
  group.userData.setOrbitRadiusScale = (nextScale) => {
    if (Number.isFinite(nextScale) && nextScale >= 0) {
      currentOrbitRadiusScale = nextScale;
    }
  };
  group.userData.setOrbitDirection = (nextDirection) => {
    if (nextDirection === 1 || nextDirection === -1) {
      currentOrbitDirection = nextDirection;
    }
  };
  group.userData.setFlightPattern = (nextPattern) => {
    if (RAVEN_FLIGHT_PATTERNS.has(nextPattern)) {
      currentFlightPattern = nextPattern;
    }
  };
  group.userData.setOrbitClock = (seconds) => {
    if (Number.isFinite(seconds)) {
      lastOrbitTime = seconds;
    }
  };

  return group;
}

/**
 * Bandada de cuervos con:
 * - Assets compartidos (1 material para toda la bandada)
 * - Banking calculado por derivada real de yaw (sin inversión aleatoria)
 * - LOD / throttle opcional para mobile y vistas 360
 */
export function createDistantRavenFlock3D(
  trackGeometry,
  trackMaterial,
  count = 6,
  options = {}
) {
  const {
    radiusX = 16,
    radiusZ = 12,
    altitude = 9,
    baseScale = 0.9,
    speed = 0.18,
    color = 0x0b0e14,
    fog = true,
    maxBank = 0.38,
    updateInterval = 0 // ej. 1/30 en mobile si querés capar CPU
  } = options;

  const sharedAssets = createRavenSharedAssets(trackGeometry, trackMaterial, {
    color,
    fog
  });

  const flock = new THREE.Group();
  const birds = [];

  for (let i = 0; i < count; i++) {
    const birdScale = baseScale * (0.72 + Math.random() * 0.52);
    const raven = createRaven3D(trackGeometry, trackMaterial, {
      flapSpeed: 4.8 + Math.random() * 1.4,
      phaseOffset: Math.random() * 20,
      scale: birdScale,
      sharedAssets
    });

    const data = {
      raven,
      speed: speed * (0.82 + Math.random() * 0.36),
      offset: Math.random() * Math.PI * 2,
      rx: radiusX * (0.78 + Math.random() * 0.44),
      rz: radiusZ * (0.78 + Math.random() * 0.44),
      freqX: 1 + (i % 2) * 0.35,
      freqZ: 1.25 + (i % 3) * 0.22,
      altOffset: (Math.random() - 0.5) * 2.8,
      prevYaw: null
    };

    flock.add(raven);
    birds.push(data);
  }

  let accum = 0;
  let lastSeconds = 0;

  const evalPath = (b, t, out) => {
    out.x = Math.sin(t * b.freqX + b.offset) * b.rx;
    out.y = altitude + b.altOffset + Math.sin(t * 1.9 + b.offset) * 0.9;
    out.z = Math.cos(t * b.freqZ + b.offset) * b.rz;
  };

  const p0 = { x: 0, y: 0, z: 0 };
  const p1 = { x: 0, y: 0, z: 0 };

  flock.userData.animateFlock = (seconds, cameraPosition = null) => {
    const dtFrame = Math.max(0, seconds - lastSeconds);
    lastSeconds = seconds;

    if (updateInterval > 0) {
      accum += dtFrame;
      if (accum < updateInterval) return;
      accum %= updateInterval;
    }

    const eps = 0.08;
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const t = seconds * b.speed;

      evalPath(b, t, p0);
      evalPath(b, t + eps, p1);

      b.raven.position.set(p0.x, p0.y, p0.z);

      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const dz = p1.z - p0.z;

      const yaw = Math.atan2(-dz, dx);
      const horizDist = Math.hypot(dx, dz) || 1e-5;
      const pitch = THREE.MathUtils.clamp(Math.atan2(dy, horizDist), -0.35, 0.35);

      // Banking proporcional a la velocidad angular real (delta yaw)
      let bank = 0;
      if (b.prevYaw !== null) {
        let deltaYaw = yaw - b.prevYaw;
        while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
        while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
        bank = THREE.MathUtils.clamp(deltaYaw * 8.5, -maxBank, maxBank);
      }
      b.prevYaw = yaw;

      b.raven.rotation.y = yaw;
      b.raven.rotation.z = pitch;
      b.raven.rotation.x = bank;

      // LOD simple por distancia a cámara (útil en 360 mobile/desktop)
      let quality = 1;
      if (cameraPosition) {
        const distSq = b.raven.position.distanceToSquared(cameraPosition);
        if (distSq > 900) quality = 0.25; // > 30m: planeo/aleteo base sin puntas
      }

      b.raven.userData.animateFlight(seconds, quality);
    }
  };

  return flock;
}
