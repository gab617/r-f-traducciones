/* eslint-disable react/prop-types -- This JavaScript app does not define PropTypes for local view components. */
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Controls } from "./components/Controls.jsx";
import { SOLAR_BODIES } from "./data/planets.js";
import { SATELLITES } from "./data/satellites.js";
import { SUN_DATA } from "./data/sun.js";
import {
  ASTEROID_BELT,
  HALLEYS_COMET,
  METEOROID_STAGES,
  NEAR_EARTH_ASTEROIDS,
  SOLAR_SYSTEM_REGIONS,
} from "./data/smallBodies.js";
import { SOLAR_SYSTEM_INFO_BY_ID } from "./data/solarSystemObjects.js";
import { computeOrbitSpeeds } from "./constants.js";

const ASTEROID_COUNT_DESKTOP = 1400;
const KUIPER_COUNT_DESKTOP = 520;
const NEAR_EARTH_COUNT_DESKTOP = 90;
const OORT_COUNT_DESKTOP = 720;
const SUNLIGHT = 0xffc477;
const ORBIT_COLOR = 0x9db2d0;
const ORBITAL_SPEEDS = computeOrbitSpeeds(SOLAR_BODIES);
const TAIL_FORWARD = new THREE.Vector3(1, 0, 0);

// Visual inclinations: real planetary tilts are 0–7°, which reads as a flat
// disk from the elevated camera. Keep their relative ordering, exaggerate the
// range and give each orbit a different ascending node so the planes separate.
// This is illustrative, not an ephemeris (the fichas show the real values).
const ORBIT_TILTS = new Map(
  SOLAR_BODIES.map((body, index) => [
    body.id || body.name,
    {
      inclination: THREE.MathUtils.degToRad(
        3 + Math.min(15, (body.inclinationDeg || 0) * 2)
      ),
      ascendingNode: THREE.MathUtils.degToRad((index * 137.508) % 360),
    },
  ])
);
// Halley keeps its real 162° retrograde plane so its drawn orbit and mesh
// continue to match.
const HALLEY_TILT = {
  inclination: THREE.MathUtils.degToRad(HALLEYS_COMET.inclinationDeg),
  ascendingNode: 0,
};

function getOrbitTilt(body) {
  if (body.id === HALLEYS_COMET.id || body.name === HALLEYS_COMET.name) {
    return HALLEY_TILT;
  }
  return (
    ORBIT_TILTS.get(body.id || body.name) || {
      inclination: THREE.MathUtils.degToRad(body.inclinationDeg || 0),
      ascendingNode: 0,
    }
  );
}

function applyOrbitTilt(x, z, tilt, target = new THREE.Vector3()) {
  const inclinedY = z * Math.sin(tilt.inclination);
  const inclinedZ = z * Math.cos(tilt.inclination);
  const cosNode = Math.cos(tilt.ascendingNode);
  const sinNode = Math.sin(tilt.ascendingNode);
  return target.set(
    x * cosNode - inclinedZ * sinNode,
    inclinedY,
    x * sinNode + inclinedZ * cosNode
  );
}

const LAYER_OPTIONS = [
  { id: "dwarfs", label: "Enanos" },
  { id: "moons", label: "Lunas" },
  { id: "orbits", label: "Órbitas" },
  { id: "asteroids", label: "Asteroides" },
  { id: "kuiper", label: "Kuiper" },
  { id: "oort", label: "Oort" },
  { id: "halley", label: "Halley" },
  { id: "nearEarth", label: "Cercanos a la Tierra" },
  { id: "meteorStages", label: "Meteoroides" },
];

const INITIAL_LAYERS = {
  dwarfs: true,
  moons: true,
  orbits: true,
  asteroids: true,
  kuiper: true,
  oort: false,
  halley: true,
  nearEarth: false,
  meteorStages: false,
};

function mapAUToScene(au) {
  // Distances are logarithmically compressed so inner and outer objects fit
  // together in a phone-sized viewport. The interface labels this explicitly.
  return 0.85 + 3.1 * Math.log1p(Math.max(0, au));
}

function solveEccentricAnomaly(meanAnomaly, eccentricity) {
  let eccentricAnomaly = meanAnomaly;
  for (let iteration = 0; iteration < 5; iteration += 1) {
    const error =
      eccentricAnomaly -
      eccentricity * Math.sin(eccentricAnomaly) -
      meanAnomaly;
    const derivative = 1 - eccentricity * Math.cos(eccentricAnomaly);
    eccentricAnomaly -= error / derivative;
  }
  return eccentricAnomaly;
}

function getOrbitalPosition(body, meanAnomaly, target = new THREE.Vector3()) {
  const eccentricity = body.eccentricity || 0;
  const eccentricAnomaly = solveEccentricAnomaly(meanAnomaly, eccentricity);
  const x = body.semiMajorAU * (Math.cos(eccentricAnomaly) - eccentricity);
  const z =
    body.semiMajorAU *
    Math.sqrt(1 - eccentricity * eccentricity) *
    Math.sin(eccentricAnomaly);
  const radiusAU = Math.sqrt(x * x + z * z);
  const angle = Math.atan2(z, x);
  const radius = mapAUToScene(radiusAU);

  return applyOrbitTilt(
    radius * Math.cos(angle),
    radius * Math.sin(angle),
    getOrbitTilt(body),
    target
  );
}

function createOrbitLine(body, material, segments = 144) {
  const points = [];
  const semiMajorAU = body.semiMajorAU;
  const eccentricity = body.eccentricity || 0;
  const semiLatusRectum = semiMajorAU * (1 - eccentricity * eccentricity);
  const tilt = getOrbitTilt(body);

  for (let index = 0; index < segments; index += 1) {
    const anomaly = (index / segments) * Math.PI * 2;
    const radiusAU =
      semiLatusRectum / (1 + eccentricity * Math.cos(anomaly));
    const radius = mapAUToScene(radiusAU);
    points.push(
      applyOrbitTilt(
        radius * Math.cos(anomaly),
        radius * Math.sin(anomaly),
        tilt
      )
    );
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineLoop(geometry, material);
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,244,198,0.95)");
  gradient.addColorStop(0.13, "rgba(255,192,87,0.7)");
  gradient.addColorStop(0.42, "rgba(255,125,35,0.2)");
  gradient.addColorStop(1, "rgba(255,96,18,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createInstancedRockField({
  count,
  innerAU,
  outerAU,
  colorHex,
  thickness,
  random,
  compositionProfile,
  colorPalettes,
  resonanceGaps = [],
}) {
  const geometry = new THREE.IcosahedronGeometry(0.095, 0);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.08,
    emissive: 0x120c0a,
    emissiveIntensity: 0.16,
    vertexColors: true,
  });
  const field = new THREE.InstancedMesh(geometry, material, count);
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const baseColor = new THREE.Color(colorHex || 0x9b806f);
  const instanceColor = new THREE.Color();

  const sampleAU = () => {
    let au = innerAU;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      au = innerAU + random() * (outerAU - innerAU);
      const depletion = resonanceGaps.reduce((strongest, gap) => {
        const distance = (au - gap.semiMajorAU) / gap.visualWidthAU;
        const gapStrength = gap.depletion * Math.exp(-0.5 * distance * distance);
        return Math.max(strongest, gapStrength);
      }, 0);
      if (random() > depletion) return au;
    }
    return au;
  };

  const asteroidColor = (au) => {
    if (!compositionProfile || !colorPalettes) {
      return instanceColor
        .copy(baseColor)
        .multiplyScalar(0.58 + random() * 0.72);
    }

    const middleAU = compositionProfile.transitionMiddleAU;
    const firstBlend =
      au < middleAU
        ? THREE.MathUtils.smoothstep(
            au,
            compositionProfile.transitionStartAU,
            middleAU
          )
        : 1;
    const secondBlend =
      au < middleAU
        ? 0
        : THREE.MathUtils.smoothstep(
            au,
            middleAU,
            compositionProfile.transitionEndAU
          );
    const fromWeights =
      au < middleAU
        ? compositionProfile.innerWeights
        : compositionProfile.middleWeights;
    const toWeights =
      au < middleAU
        ? compositionProfile.middleWeights
        : compositionProfile.outerWeights;
    const blend = au < middleAU ? firstBlend : secondBlend;
    const weights = ["carbonaceous", "silicate", "metallic"].reduce(
      (result, type) => {
        result[type] = THREE.MathUtils.lerp(
          fromWeights[type],
          toWeights[type],
          blend
        );
        return result;
      },
      {}
    );
    const roll = random();
    const type =
      roll < weights.carbonaceous
        ? "carbonaceous"
        : roll < weights.carbonaceous + weights.silicate
          ? "silicate"
          : "metallic";
    const palette = colorPalettes[type];
    const shade = palette[Math.floor(random() * palette.length)];

    return instanceColor
      .setHex(shade)
      .multiplyScalar(0.95 + random() * 0.6);
  };

  for (let index = 0; index < count; index += 1) {
    const au = sampleAU();
    const angle = random() * Math.PI * 2;
    const radius = mapAUToScene(au);
    position.set(
      Math.cos(angle) * radius,
      (random() - 0.5) * thickness,
      Math.sin(angle) * radius
    );
    quaternion.setFromEuler(
      new THREE.Euler(random() * Math.PI, random() * Math.PI, random() * Math.PI)
    );
    const size = 0.34 + Math.pow(random(), 1.8) * 1.3;
    scale.set(
      size,
      size * (0.42 + random() * 0.78),
      size * (0.5 + random() * 0.65)
    );
    matrix.compose(position, quaternion, scale);
    field.setMatrixAt(index, matrix);
    field.setColorAt(index, asteroidColor(au));
  }

  field.instanceMatrix.needsUpdate = true;
  if (field.instanceColor) field.instanceColor.needsUpdate = true;
  field.computeBoundingSphere();
  return field;
}

const SURFACE_STYLES = {
  "sun-granulation": { base: [0xffc442, 0xf36b1c], pattern: "sun" },
  "mercury-craters": { base: [0xaaa49d, 0x585452], pattern: "craters" },
  "venus-clouds": { base: [0xf3cb80, 0xa9642f], pattern: "cloud-bands" },
  "earth-oceans": { base: [0x0b3975, 0x087d9a], pattern: "earth" },
  "earth-clouds": { base: [0xffffff, 0xffffff], pattern: "clouds" },
  "mars-canyons": { base: [0xd87545, 0x792f26], pattern: "mars" },
  "jupiter-bands": { base: [0xe8c08a, 0x8d4932], pattern: "jupiter" },
  "saturn-bands": { base: [0xe8d4a9, 0xa8855f], pattern: "saturn" },
  "uranus-haze": { base: [0x93d9df, 0x4b9cab], pattern: "uranus" },
  "neptune-storm": { base: [0x3979dd, 0x123879], pattern: "neptune" },
  "pluto-ice": { base: [0xb7aaa0, 0x514b4c], pattern: "pluto" },
  "ceres-salts": { base: [0x777a79, 0x393d3f], pattern: "ceres" },
  "haumea-ice": { base: [0xd8e3df, 0x788b91], pattern: "icy-bands" },
  "makemake-red": { base: [0xa64c37, 0x552d2c], pattern: "mars" },
  "eris-ice": { base: [0xd0d3d5, 0x777d82], pattern: "craters" },
  "lunar-craters": { base: [0xb6b8bb, 0x535960], pattern: "craters" },
  "dark-irregular": { base: [0x776b62, 0x302d30], pattern: "craters" },
  "io-volcanic": { base: [0xf4c548, 0xb64c26], pattern: "io" },
  "europa-ice": { base: [0xd6c6a9, 0x726655], pattern: "cracks" },
  "ganymede-grooves": { base: [0x9c978e, 0x4c4a4b], pattern: "grooves" },
  "callisto-craters": { base: [0x77716b, 0x302e32], pattern: "craters" },
  "titan-haze": { base: [0xc98d46, 0x75452c], pattern: "haze" },
  "enceladus-ice": { base: [0xf2f5ee, 0x98b8c2], pattern: "ice-cracks" },
  "icy-craters": { base: [0xc5c6c1, 0x6e7478], pattern: "craters" },
  "iapetus-two-tone": { base: [0xc9c5b9, 0x302e30], pattern: "two-tone" },
  "dark-ice-craters": { base: [0x777a7b, 0x353639], pattern: "craters" },
  "miranda-ridges": { base: [0xbcc9c8, 0x697f83], pattern: "ridges" },
  "triton-ice": { base: [0xe2e1d8, 0x829298], pattern: "ice-cracks" },
  "charon-ice": { base: [0xa9a59e, 0x535253], pattern: "pluto" },
};

function createSurfaceTexture(styleName, isMobile) {
  const style = SURFACE_STYLES[styleName] || SURFACE_STYLES["icy-craters"];
  const width = isMobile ? 256 : 384;
  const height = width / 2;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  let seed = Array.from(styleName).reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    17
  );
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const toRgba = (hex, alpha) =>
    `rgba(${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255},${alpha})`;
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, `#${style.base[0].toString(16).padStart(6, "0")}`);
  background.addColorStop(1, `#${style.base[1].toString(16).padStart(6, "0")}`);
  if (style.pattern === "clouds") {
    context.clearRect(0, 0, width, height);
  } else {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
  }

  const drawBands = (colors, count, opacity = 0.3, turbulence = 5) => {
    const bandHeight = height / count;
    for (let band = 0; band < count; band += 1) {
      const centerY = band * bandHeight + bandHeight * (0.25 + random() * 0.5);
      const amplitude = bandHeight * (0.08 + random() * 0.14);
      context.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const y =
          centerY +
          Math.sin((x / width) * Math.PI * turbulence + band) * amplitude;
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      for (let x = width; x >= 0; x -= 24) {
        const y =
          centerY +
          bandHeight * (0.18 + random() * 0.08) +
          Math.sin((x / width) * Math.PI * turbulence + band + 0.8) *
            amplitude *
            0.7;
        context.lineTo(x, y);
      }
      context.closePath();
      context.fillStyle = toRgba(colors[band % colors.length], opacity * (0.55 + random() * 0.55));
      context.fill();
    }
  };

  const drawCrater = (x, y, radius, alpha = 0.4) => {
    const crater = context.createRadialGradient(
      x - radius * 0.25,
      y - radius * 0.3,
      radius * 0.08,
      x,
      y,
      radius
    );
    crater.addColorStop(0, toRgba(style.base[1], alpha * 0.72));
    crater.addColorStop(0.68, toRgba(style.base[1], alpha * 0.42));
    crater.addColorStop(0.84, toRgba(0xffffff, alpha * 0.34));
    crater.addColorStop(1, toRgba(style.base[0], alpha * 0.12));
    context.fillStyle = crater;
    context.beginPath();
    context.ellipse(x, y, radius, radius * (0.55 + random() * 0.35), 0, 0, Math.PI * 2);
    context.fill();
  };

  const drawPolygon = (points, color, alpha = 1) => {
    context.beginPath();
    points.forEach(([u, v], index) => {
      const x = u * width;
      const y = v * height;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fillStyle = toRgba(color, alpha);
    context.fill();
  };

  if (style.pattern === "earth") {
    const land = [
      [[0.04, 0.22], [0.12, 0.17], [0.18, 0.2], [0.2, 0.27], [0.16, 0.34], [0.19, 0.42], [0.13, 0.49], [0.1, 0.4], [0.06, 0.34]],
      [[0.2, 0.48], [0.26, 0.47], [0.3, 0.54], [0.29, 0.64], [0.26, 0.75], [0.23, 0.84], [0.2, 0.74], [0.22, 0.64], [0.18, 0.56]],
      [[0.42, 0.25], [0.48, 0.22], [0.51, 0.29], [0.48, 0.35], [0.44, 0.33]],
      [[0.48, 0.28], [0.57, 0.22], [0.68, 0.24], [0.76, 0.28], [0.82, 0.34], [0.75, 0.39], [0.68, 0.37], [0.63, 0.44], [0.58, 0.39], [0.52, 0.43], [0.48, 0.36]],
      [[0.5, 0.45], [0.56, 0.45], [0.59, 0.52], [0.56, 0.61], [0.53, 0.69], [0.49, 0.63], [0.47, 0.54]],
      [[0.78, 0.59], [0.84, 0.57], [0.89, 0.63], [0.87, 0.7], [0.82, 0.72], [0.78, 0.66]],
    ];
    land.forEach((shape, index) =>
      drawPolygon(shape, [0x3f8153, 0x6a8b4b, 0x9b8b59][index % 3], 0.9)
    );
    context.fillStyle = toRgba(0xf4f5ef, 0.82);
    context.beginPath();
    context.ellipse(width * 0.5, 2, width * 0.25, 7, 0, 0, Math.PI * 2);
    context.ellipse(width * 0.5, height - 2, width * 0.3, 8, 0, 0, Math.PI * 2);
    context.fill();
    for (let index = 0; index < 38; index += 1) {
      const x = random() * width;
      const y = random() * height;
      context.strokeStyle = toRgba(0xf4f5ef, 0.18 + random() * 0.2);
      context.lineWidth = 2 + random() * 5;
      context.beginPath();
      context.moveTo(x - 30, y);
      context.bezierCurveTo(x - 10, y - 10, x + 12, y + 10, x + 32, y - 2);
      context.stroke();
    }
  } else if (style.pattern === "earth-clouds" || style.pattern === "clouds") {
    for (let index = 0; index < 46; index += 1) {
      const x = random() * width;
      const y = random() * height;
      context.strokeStyle = toRgba(0xffffff, 0.13 + random() * 0.28);
      context.lineWidth = 2 + random() * 6;
      context.beginPath();
      context.moveTo(x - 40, y);
      context.bezierCurveTo(x - 15, y - 12, x + 15, y + 12, x + 42, y - 3);
      context.stroke();
    }
  } else if (["jupiter", "saturn", "uranus", "neptune", "venus-clouds", "haze"].includes(style.pattern)) {
    const bands = {
      jupiter: [0xe8c690, 0x9f6244, 0xd7ae7a, 0x704638, 0xf0d8a9, 0x985a43],
      saturn: [0xe4d2ad, 0xbca17c, 0xeee0bf, 0x9c8061, 0xd5c29b],
      uranus: [0xb9e8e4, 0x64b7c1, 0x9bd9dc, 0x4c9eac],
      neptune: [0x6097e5, 0x2252a0, 0x477dd0, 0x183f85, 0x75a5eb],
      "venus-clouds": [0xf4d79a, 0xe9bd70, 0xf7e5b7, 0xb77b43, 0xecd092],
      haze: [0xe6a75e, 0xb77840, 0xd79a51, 0x8c5638],
    };
    const bandCount = style.pattern === "jupiter" ? 22 : 14;
    drawBands(bands[style.pattern], bandCount, style.pattern === "uranus" ? 0.25 : 0.38, 6);
    if (style.pattern === "jupiter") {
      context.fillStyle = toRgba(0xc75838, 0.92);
      context.beginPath();
      context.ellipse(width * 0.72, height * 0.59, width * 0.085, height * 0.075, -0.08, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = toRgba(0xf2ae7b, 0.42);
      context.beginPath();
      context.ellipse(width * 0.72, height * 0.59, width * 0.052, height * 0.042, -0.08, 0, Math.PI * 2);
      context.fill();
    }
    if (style.pattern === "neptune") {
      context.fillStyle = toRgba(0x102956, 0.62);
      context.beginPath();
      context.ellipse(width * 0.63, height * 0.56, width * 0.055, height * 0.11, -0.18, 0, Math.PI * 2);
      context.fill();
    }
  } else if (style.pattern === "icy-bands") {
    drawBands([0xf0f1e9, 0xa6c4c6, 0xd8e5df, 0x849ca4], 13, 0.34, 3);
  } else if (style.pattern === "craters" || style.pattern === "dark-craters") {
    const count = isMobile ? 42 : 74;
    for (let index = 0; index < count; index += 1) {
      drawCrater(random() * width, random() * height, 2 + random() * 13, 0.2 + random() * 0.34);
    }
  } else if (style.pattern === "mars") {
    const count = isMobile ? 28 : 52;
    drawBands([0xc85f3c, 0x9b3d2c, 0xdf8050, 0x75372f], 8, 0.16, 4);
    for (let index = 0; index < count; index += 1) {
      drawCrater(random() * width, random() * height, 2 + random() * 9, 0.16 + random() * 0.26);
    }
    context.fillStyle = toRgba(0xf1dfc4, 0.82);
    context.beginPath();
    context.ellipse(width * 0.5, 4, width * 0.28, 8, 0, 0, Math.PI * 2);
    context.ellipse(width * 0.5, height - 4, width * 0.24, 7, 0, 0, Math.PI * 2);
    context.fill();
  } else if (style.pattern === "pluto") {
    for (let index = 0; index < 48; index += 1) {
      drawCrater(random() * width, random() * height, 2 + random() * 9, 0.12 + random() * 0.24);
    }
    context.fillStyle = toRgba(0xf1e8d9, 0.88);
    context.beginPath();
    context.moveTo(width * 0.37, height * 0.45);
    context.bezierCurveTo(width * 0.31, height * 0.31, width * 0.44, height * 0.3, width * 0.5, height * 0.41);
    context.bezierCurveTo(width * 0.58, height * 0.29, width * 0.72, height * 0.35, width * 0.67, height * 0.48);
    context.bezierCurveTo(width * 0.62, height * 0.59, width * 0.53, height * 0.66, width * 0.48, height * 0.7);
    context.bezierCurveTo(width * 0.43, height * 0.64, width * 0.38, height * 0.56, width * 0.37, height * 0.45);
    context.fill();
  } else if (style.pattern === "ceres") {
    for (let index = 0; index < 62; index += 1) {
      drawCrater(random() * width, random() * height, 2 + random() * 10, 0.2 + random() * 0.24);
    }
    [[0.34, 0.46], [0.68, 0.62], [0.54, 0.31]].forEach(([x, y], index) => {
      context.fillStyle = toRgba(0xf7f2dc, 0.8 - index * 0.12);
      context.beginPath();
      context.ellipse(x * width, y * height, 3 + index, 2 + index * 0.6, 0, 0, Math.PI * 2);
      context.fill();
    });
  } else if (style.pattern === "io") {
    drawBands([0xf5d751, 0xb74427, 0xe8a63e, 0xf1e2a2], 12, 0.34, 8);
    for (let index = 0; index < 22; index += 1) {
      context.fillStyle = toRgba(index % 2 ? 0x9f3928 : 0xefe6c0, 0.48);
      context.beginPath();
      context.ellipse(random() * width, random() * height, 3 + random() * 15, 2 + random() * 8, random(), 0, Math.PI * 2);
      context.fill();
    }
  } else if (style.pattern === "cracks" || style.pattern === "ice-cracks" || style.pattern === "ridges") {
    for (let index = 0; index < 50; index += 1) {
      const x = random() * width;
      const y = random() * height;
      context.strokeStyle = toRgba(style.base[0], 0.25 + random() * 0.4);
      context.lineWidth = 1 + random() * 3;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + (random() - 0.5) * 55, y + (random() - 0.5) * 36);
      context.lineTo(x + (random() - 0.5) * 80, y + (random() - 0.5) * 55);
      context.stroke();
    }
    if (style.pattern !== "ridges") {
      for (let index = 0; index < 24; index += 1) {
        drawCrater(random() * width, random() * height, 2 + random() * 7, 0.12 + random() * 0.2);
      }
    }
  } else if (style.pattern === "grooves") {
    drawBands([0xc1b8a8, 0x77736f, 0xb8b0a1, 0x625e5e], 18, 0.31, 2);
    for (let index = 0; index < 30; index += 1) {
      drawCrater(random() * width, random() * height, 2 + random() * 8, 0.12 + random() * 0.2);
    }
  } else if (style.pattern === "two-tone") {
    context.fillStyle = toRgba(0x171719, 0.85);
    context.fillRect(width * 0.5, 0, width * 0.5, height);
    for (let index = 0; index < 30; index += 1) {
      drawCrater(random() * width, random() * height, 2 + random() * 8, 0.14 + random() * 0.2);
    }
  } else if (style.pattern === "sun") {
    for (let index = 0; index < 260; index += 1) {
      context.fillStyle = toRgba(index % 3 ? 0xffe189 : 0xd74319, 0.06 + random() * 0.16);
      context.beginPath();
      context.arc(random() * width, random() * height, 1 + random() * 4, 0, Math.PI * 2);
      context.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 1;
  return texture;
}

function createAsteroidBeltStructure(belt) {
  const structure = new THREE.Group();

  belt.compositionZones.forEach((zone) => {
    const band = new THREE.Mesh(
      new THREE.RingGeometry(
        mapAUToScene(zone.innerAU),
        mapAUToScene(zone.outerAU),
        96
      ),
      new THREE.MeshBasicMaterial({
        color: zone.tintHex,
        transparent: true,
        opacity: zone.opacity || 0.06,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    band.rotation.x = -Math.PI / 2;
    structure.add(band);
  });

  belt.kirkwoodGaps.forEach((gap) => {
    const halfWidth = gap.visualWidthAU / 2;
    const gapBand = new THREE.Mesh(
      new THREE.RingGeometry(
        mapAUToScene(gap.semiMajorAU - halfWidth),
        mapAUToScene(gap.semiMajorAU + halfWidth),
        96
      ),
      new THREE.MeshBasicMaterial({
        color: 0x060912,
        transparent: true,
        opacity: 0.54,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    gapBand.rotation.x = -Math.PI / 2;
    structure.add(gapBand);
  });

  return structure;
}

function makeStarField(count, colorHex, size, random, radiusMin, radiusMax) {
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const vertical = random() * 2 - 1;
    const radial = radiusMin + random() * (radiusMax - radiusMin);
    const spread = Math.sqrt(1 - vertical * vertical);
    positions[index * 3] = radial * spread * Math.cos(angle);
    positions[index * 3 + 1] = radial * vertical;
    positions[index * 3 + 2] = radial * spread * Math.sin(angle);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: colorHex,
      size,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
}

function makeMoonOrbitLine(radius, material) {
  const points = [];
  for (let index = 0; index < 64; index += 1) {
    const angle = (index / 64) * Math.PI * 2;
    points.push(
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
    );
  }
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    material
  );
}

function drawHalleyOrbit(cometGroup) {
  const points = [];
  const p =
    HALLEYS_COMET.semiMajorAU *
    (1 - HALLEYS_COMET.eccentricity * HALLEYS_COMET.eccentricity);

  for (let index = 0; index < 220; index += 1) {
    const anomaly = (index / 220) * Math.PI * 2;
    const radiusAU =
      p / (1 + HALLEYS_COMET.eccentricity * Math.cos(anomaly));
    const radius = mapAUToScene(radiusAU);
    points.push(
      applyOrbitTilt(
        radius * Math.cos(anomaly),
        radius * Math.sin(anomaly),
        HALLEY_TILT
      )
    );
  }

  const orbitMaterial = new THREE.LineBasicMaterial({
    color: 0x91cfff,
    transparent: true,
    opacity: 0.55,
  });
  cometGroup.add(
    new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      orbitMaterial
    )
  );
}

export function SolarSystem3D({
  animating = true,
  speedMultiplier = 0.6,
  fullscreen = false,
  isMobile = false,
  modalOpen = false,
  focusRequest = null,
  onToggleAnim = () => {},
  onSpeedChange = () => {},
  onToggleFullscreen = () => {},
  onFocusBody = () => {},
  onSelectBody = () => {},
}) {
  const mountRef = useRef(null);
  const layerBarRef = useRef(null);
  const sceneApiRef = useRef(null);
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const layersRef = useRef(layers);
  const animationStateRef = useRef({ animating, speedMultiplier, modalOpen });
  const focusedBodyRef = useRef(null);
  const focusedObjectRef = useRef(null);
  const onFocusBodyRef = useRef(onFocusBody);
  const onSelectBodyRef = useRef(onSelectBody);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [controlsOpacity, setControlsOpacity] = useState(0.82);
  const [showLegend, setShowLegend] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [focusedBodyId, setFocusedBodyId] = useState(null);

  animationStateRef.current = { animating, speedMultiplier, modalOpen };
  layersRef.current = layers;
  onFocusBodyRef.current = onFocusBody;
  onSelectBodyRef.current = onSelectBody;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "low-power",
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return undefined;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#030816");
    const surfaceTextures = new Map();
    const getSurfaceTexture = (style) => {
      if (!style) return null;
      if (!surfaceTextures.has(style)) {
        surfaceTextures.set(style, createSurfaceTexture(style, isMobile));
      }
      return surfaceTextures.get(style);
    };

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
    const cameraInitialPosition = new THREE.Vector3();

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5)
    );
    renderer.domElement.className = "block h-full w-full touch-none";
    renderer.domElement.setAttribute(
      "aria-label",
      "Sistema Solar interactivo en 3D. Arrastrá para orbitar y pellizcá o usá la rueda para acercar."
    );
    mount.appendChild(renderer.domElement);

    const sceneGroups = {
      planets: new THREE.Group(),
      dwarfs: new THREE.Group(),
      moons: new THREE.Group(),
      orbits: new THREE.Group(),
      asteroids: new THREE.Group(),
      kuiper: new THREE.Group(),
      oort: new THREE.Group(),
      halley: new THREE.Group(),
      nearEarth: new THREE.Group(),
    };
    Object.values(sceneGroups).forEach((group) => scene.add(group));
    const orbitGroups = {
      planets: new THREE.Group(),
      dwarfs: new THREE.Group(),
      halley: new THREE.Group(),
    };
    Object.values(orbitGroups).forEach((group) => sceneGroups.orbits.add(group));

    scene.add(new THREE.AmbientLight(0x9ca3af, 1.8));
    const sunlight = new THREE.PointLight(SUNLIGHT, 68, 58, 1.7);
    scene.add(sunlight);

    const selectableMeshes = [];
    const selectableObjectById = new Map();
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, isMobile ? 18 : 24, isMobile ? 12 : 18),
      new THREE.MeshBasicMaterial({
        map: getSurfaceTexture(SUN_DATA.surfaceStyle),
        color: 0xffffff,
      })
    );
    sun.userData.infoId = "sol";
    selectableMeshes.push(sun);
    selectableObjectById.set("sol", sun);
    scene.add(sun);

    const sunGlowTexture = makeGlowTexture();
    const sunGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunGlowTexture,
        color: 0xffb84d,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunGlow.scale.set(6.6, 6.6, 1);
    scene.add(sunGlow);

    const outerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0xff8a24,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      })
    );
    scene.add(outerGlow);

    const eclipticPlane = new THREE.Mesh(
      new THREE.CircleGeometry(mapAUToScene(80), 96),
      new THREE.MeshBasicMaterial({
        color: 0x7596c1,
        transparent: true,
        opacity: 0.025,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    eclipticPlane.rotation.x = -Math.PI / 2;
    scene.add(eclipticPlane);

    const random = (() => {
      let seed = 924713;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    })();

    scene.add(
      makeStarField(isMobile ? 260 : 520, 0x8fb1df, 0.045, random, 28, 62)
    );
    scene.add(
      makeStarField(isMobile ? 75 : 145, 0xe9f3ff, 0.09, random, 22, 56)
    );

    const orbitMaterial = new THREE.LineBasicMaterial({
      color: ORBIT_COLOR,
      transparent: true,
      opacity: 0.29,
      depthWrite: false,
    });
    const moonOrbitMaterial = new THREE.LineBasicMaterial({
      color: 0xc3d2e7,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });

    const bodyStates = [];
    const bodyGroupsByName = new Map();
    const cometPosition = new THREE.Vector3();
    const cometDirection = new THREE.Vector3();
    const moonQuaternion = new THREE.Quaternion();
    SOLAR_BODIES.forEach((body, index) => {
      const isDwarf = body.category === "dwarfPlanet";
      const bodyLayer = isDwarf ? sceneGroups.dwarfs : sceneGroups.planets;
      const group = new THREE.Group();
      orbitGroups[isDwarf ? "dwarfs" : "planets"].add(
        createOrbitLine(body, orbitMaterial, isMobile ? 96 : 144)
      );
      bodyLayer.add(group);

      const radius = body.visualRadius || 0.25;
      const geometry = body.elongated
        ? new THREE.SphereGeometry(radius, 18, 12)
        : new THREE.SphereGeometry(
            radius,
            isMobile ? 16 : 22,
            isMobile ? 10 : 16
          );
      const material = new THREE.MeshStandardMaterial({
        color: body.surfaceStyle ? 0xffffff : body.colorHex || 0xabb7c4,
        map: getSurfaceTexture(body.surfaceStyle),
        roughness: 0.85,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(geometry, material);
      if (body.elongated) mesh.scale.set(1.35, 0.74, 0.86);
      mesh.userData.infoId = body.id || body.name;
      group.add(mesh);
      selectableMeshes.push(mesh);
      selectableObjectById.set(body.id || body.name, mesh);

      let cloudMesh;
      if (body.name === "Tierra") {
        cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(radius * 1.012, isMobile ? 16 : 22, isMobile ? 10 : 16),
          new THREE.MeshBasicMaterial({
            map: getSurfaceTexture("earth-clouds"),
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
          })
        );
        group.add(cloudMesh);
        group.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(radius * 1.045, 16, 12),
            new THREE.MeshBasicMaterial({
              color: 0x68bfff,
              transparent: true,
              opacity: 0.095,
              side: THREE.BackSide,
              depthWrite: false,
            })
          )
        );
      }

      (body.rings || []).forEach((ringData) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(
            radius * ringData.inner,
            radius * ringData.outer,
            isMobile ? 48 : 72
          ),
          new THREE.MeshBasicMaterial({
            color: ringData.colorHex,
            transparent: true,
            opacity: ringData.opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.rotation.z = THREE.MathUtils.degToRad(body.axialTiltDeg || 0);
        group.add(ring);
      });

      const meanAnomaly = ((index * 2.399963229728653) % (Math.PI * 2)) - Math.PI;
      const bodyState = {
        body,
        group,
        mesh,
        cloudMesh,
        position: new THREE.Vector3(),
        meanAnomaly,
        speed: ORBITAL_SPEEDS[index] * 0.23,
      };
      bodyStates.push(bodyState);
      bodyGroupsByName.set(body.name, bodyState);
    });

    const moonStates = [];
    const moonOrbitLines = [];
    const moonSystemExtentById = new Map();
    const focusWorldPosition = new THREE.Vector3();
    const focusDelta = new THREE.Vector3();
    // Unit sphere: each instance is scaled to its moon's own tap target so a
    // small moon never steals taps aimed at its planet.
    const moonHitGeometry = new THREE.SphereGeometry(1, 8, 6);
    const moonHitMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      colorWrite: false,
      depthWrite: false,
    });
    const moonHitMesh = new THREE.InstancedMesh(
      moonHitGeometry,
      moonHitMaterial,
      SATELLITES.length
    );
    moonHitMesh.userData.infoIds = SATELLITES.map((moon) => moon.id);
    moonHitMesh.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, 0, 0),
      64
    );
    selectableMeshes.push(moonHitMesh);
    sceneGroups.moons.add(moonHitMesh);

    const moonMatrix = new THREE.Matrix4();
    const moonPosition = new THREE.Vector3();
    const moonScale = new THREE.Vector3(1, 1, 1);
    const moonBaseOrbitById = new Map();
    const parentMoonOrbitRange = new Map();
    SATELLITES.forEach((moon) => {
      const parentState = bodyGroupsByName.get(moon.parentName);
      if (!parentState) return;

      const parentDiameter = parentState.body.diameterKm || 10000;
      const parentVisualRadius = parentState.body.visualRadius || 0.25;
      const baseOrbit =
        parentVisualRadius +
        0.22 +
        THREE.MathUtils.clamp(
          Math.log10(Math.max(moon.parentDistanceKm / parentDiameter, 1)) * 0.18,
          0,
          0.62
        );
      moonBaseOrbitById.set(moon.id, baseOrbit);

      const range = parentMoonOrbitRange.get(moon.parentName);
      if (!range) {
        parentMoonOrbitRange.set(moon.parentName, {
          min: baseOrbit,
          max: baseOrbit,
        });
      } else {
        range.min = Math.min(range.min, baseOrbit);
        range.max = Math.max(range.max, baseOrbit);
      }
    });

    SATELLITES.forEach((moon, index) => {
      const parentState = bodyGroupsByName.get(moon.parentName);
      if (!parentState) return;

      const parentDiameter = parentState.body.diameterKm || 10000;
      const parentVisualRadius = parentState.body.visualRadius || 0.25;
      // Moons must clear the parent's rings (Saturn's reach 3.08 planet radii)
      // instead of sweeping through them. The whole moon family moves out
      // together and keeps its relative spacing.
      const ringOuterRadius = (parentState.body.rings || []).reduce(
        (outer, ring) =>
          Math.max(outer, parentVisualRadius * (ring.outer || 0)),
        0
      );
      const ringClearance = ringOuterRadius + 0.26;
      const baseOrbit =
        moonBaseOrbitById.get(moon.id) ?? parentVisualRadius + 0.22;
      const orbitRange = parentMoonOrbitRange.get(moon.parentName);
      let orbitRadius = baseOrbit;
      if (ringOuterRadius > 0 && ringClearance > orbitRange.min) {
        const span = orbitRange.max - orbitRange.min;
        const spread = span > 0 ? Math.max(span * 1.6, 0.12) : 0;
        orbitRadius =
          ringClearance +
          (span > 0 ? ((baseOrbit - orbitRange.min) / span) * spread : 0);
      }
      const parentId = parentState.body.id || parentState.body.name;
      moonSystemExtentById.set(
        parentId,
        Math.max(moonSystemExtentById.get(parentId) || 0, orbitRadius)
      );
      // Visual inclinations (exaggerated) so moon orbits don't read as one flat
      // disk. Real regular moons are mostly near their planet's equator; this
      // keeps them distinct and readable, not astronomically exact.
      const visualInclination = THREE.MathUtils.degToRad(5 + ((index * 11 + 7) % 18));
      const ascendingNode = THREE.MathUtils.degToRad((index * 137.508) % 360);
      const moonOrbit = makeMoonOrbitLine(orbitRadius, moonOrbitMaterial);
      moonOrbit.rotation.set(visualInclination, ascendingNode, 0);
      parentState.group.add(moonOrbit);
      moonOrbitLines.push(moonOrbit);

      // Real moons are much smaller than their planet (the Moon is ~27% of
      // Earth's radius). Keep that proportion with a mild lift so small moons
      // stay visible and tappable on a phone, but never let them rival the
      // planet or cross in front of it as a huge sphere.
      const moonRadius = THREE.MathUtils.clamp(
        (parentState.body.visualRadius || 0.25) *
          Math.sqrt(moon.diameterKm / parentDiameter) *
          0.45,
        0.03,
        0.11
      );
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(moonRadius, isMobile ? 10 : 14, 8),
        new THREE.MeshStandardMaterial({
          color: moon.surfaceStyle ? 0xffffff : moon.colorHex,
          map: getSurfaceTexture(moon.surfaceStyle),
          roughness: 0.91,
          metalness: 0,
        })
      );
      moonMesh.userData.infoId = moon.id;
      sceneGroups.moons.add(moonMesh);
      selectableMeshes.push(moonMesh);
      selectableObjectById.set(moon.id, moonMesh);

      moonStates.push({
        moon,
        index,
        mesh: moonMesh,
        parentState,
        orbitRadius,
        hitScale: Math.max(moonRadius * 1.9, 0.075),
        visualInclination,
        ascendingNode,
        angle: (index * 2.399963229728653) % (Math.PI * 2),
        speed: Math.pow(27.322 / moon.orbitDays, 0.28) * 0.18,
        localOffset: new THREE.Vector3(),
      });
    });

    const beltInnerAU =
      SOLAR_SYSTEM_REGIONS.find((region) => region.id === "cinturon-principal")
        ?.innerAU || 2.1;
    const beltOuterAU =
      SOLAR_SYSTEM_REGIONS.find((region) => region.id === "cinturon-principal")
        ?.outerAU || 3.3;
    sceneGroups.asteroids.add(createAsteroidBeltStructure(ASTEROID_BELT));
    sceneGroups.asteroids.add(
      createInstancedRockField({
        count: isMobile ? 460 : ASTEROID_COUNT_DESKTOP,
        innerAU: beltInnerAU,
        outerAU: beltOuterAU,
        colorHex: ASTEROID_BELT.colorHex,
        thickness: 0.35,
        random,
        compositionProfile: ASTEROID_BELT.compositionProfile,
        colorPalettes: ASTEROID_BELT.colorPalettes,
        resonanceGaps: ASTEROID_BELT.kirkwoodGaps,
      })
    );

    const kuiperRegion = SOLAR_SYSTEM_REGIONS.find(
      (region) => region.id === "cinturon-kuiper"
    );
    sceneGroups.kuiper.add(
      createInstancedRockField({
        count: isMobile ? 200 : KUIPER_COUNT_DESKTOP,
        innerAU: kuiperRegion.innerAU,
        outerAU: kuiperRegion.outerAU,
        colorHex: kuiperRegion.colorHex,
        thickness: 0.8,
        random,
      })
    );

    const nearEarthField = createInstancedRockField({
      count: isMobile ? 38 : NEAR_EARTH_COUNT_DESKTOP,
      innerAU: 0.8,
      outerAU: NEAR_EARTH_ASTEROIDS.perihelionLimitAU,
      colorHex: NEAR_EARTH_ASTEROIDS.colorHex,
      thickness: 0.8,
      random,
    });
    sceneGroups.nearEarth.add(nearEarthField);

    const oortPositions = new Float32Array((isMobile ? 320 : OORT_COUNT_DESKTOP) * 3);
    for (let index = 0; index < oortPositions.length; index += 3) {
      const angle = random() * Math.PI * 2;
      const vertical = random() * 2 - 1;
      const radial = 22 + random() * 1.6;
      const spread = Math.sqrt(1 - vertical * vertical);
      oortPositions[index] = radial * spread * Math.cos(angle);
      oortPositions[index + 1] = radial * vertical;
      oortPositions[index + 2] = radial * spread * Math.sin(angle);
    }
    const oortGeometry = new THREE.BufferGeometry();
    oortGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(oortPositions, 3)
    );
    sceneGroups.oort.add(
      new THREE.Points(
        oortGeometry,
        new THREE.PointsMaterial({
          color: 0x9b8cff,
          size: 0.07,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      )
    );
    const oortShell = new THREE.Mesh(
      new THREE.SphereGeometry(22.8, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0x8679d9,
        wireframe: true,
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
      })
    );
    sceneGroups.oort.add(oortShell);

    drawHalleyOrbit(orbitGroups.halley);
    const cometBody = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.16, 1),
      new THREE.MeshStandardMaterial({
        color: 0xceb68d,
        roughness: 0.92,
        emissive: 0x634928,
        emissiveIntensity: 0.22,
      })
    );
    cometBody.userData.infoId = HALLEYS_COMET.id;
    sceneGroups.halley.add(cometBody);
    selectableMeshes.push(cometBody);
    selectableObjectById.set(HALLEYS_COMET.id, cometBody);

    const coma = new THREE.Mesh(
      new THREE.SphereGeometry(0.39, 12, 8),
      new THREE.MeshBasicMaterial({
        color: 0x9dd8ff,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
    );
    sceneGroups.halley.add(coma);
    const tailGroup = new THREE.Group();
    sceneGroups.halley.add(tailGroup);
    const dustTail = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.7, 0.08, 0.06),
        new THREE.Vector3(1.5, 0.32, 0.13),
        new THREE.Vector3(2.4, 0.68, 0.22),
      ]),
      new THREE.LineBasicMaterial({
        color: 0xf3c875,
        transparent: true,
        opacity: 0.78,
      })
    );
    const ionTail = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(1.1, 0, 0),
        new THREE.Vector3(2.2, 0, 0),
        new THREE.Vector3(3.2, 0, 0),
      ]),
      new THREE.LineBasicMaterial({
        color: 0x7bc7ff,
        transparent: true,
        opacity: 0.9,
      })
    );
    tailGroup.add(dustTail, ionTail);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 0.35;
    controls.maxDistance = 64;
    controls.target.set(0, 0, 0);

    const resize = () => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);

      // Keep the current framing when the viewport changes (a phone's address
      // bar collapsing fires resize); only the initial global view is reset.
      if (!focusedBodyRef.current) {
        if (width < height) {
          camera.position.set(0, 13, 37);
        } else {
          camera.position.set(0, 10, 30);
        }
        controls.target.set(0, 0, 0);
        controls.update();
        cameraInitialPosition.copy(camera.position);
      }
    };
    resize();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let cameraTransition = null;
    const focusCameraOn = (position, objectRadius, moonSystemExtent = 0) => {
      const direction = camera.position.clone().sub(controls.target);
      if (direction.lengthSq() === 0) direction.set(0, 0, 1);
      direction.normalize();

      // On a phone the frame is narrow: zoom out enough for the planet's moons
      // to stay in view instead of clipping them at the edge.
      const halfFovTangent = Math.tan(
        THREE.MathUtils.degToRad(camera.fov / 2)
      );
      const fitDistance =
        moonSystemExtent > 0
          ? moonSystemExtent /
            (halfFovTangent * Math.max(camera.aspect, 0.4) * 0.9)
          : 0;
      const targetDistance = THREE.MathUtils.clamp(
        Math.max(objectRadius * 5.2, fitDistance),
        0.5,
        8.5
      );
      const endPosition = position
        .clone()
        .addScaledVector(direction, targetDistance);

      if (reducedMotion) {
        controls.target.copy(position);
        camera.position.copy(endPosition);
        controls.update();
        return;
      }

      cameraTransition = {
        startTime: performance.now(),
        duration: 460,
        startPosition: camera.position.clone(),
        endPosition,
        startTarget: controls.target.clone(),
        endTarget: position.clone(),
      };
    };
    const focusSceneObject = (infoId) => {
      const focusObject = selectableObjectById.get(infoId);
      if (!focusObject) return false;

      const focusPosition = focusObject.getWorldPosition(new THREE.Vector3());
      const objectRadius =
        focusObject.geometry?.parameters?.radius ||
        focusObject.geometry?.boundingSphere?.radius ||
        0.24;

      focusedBodyRef.current = infoId;
      focusedObjectRef.current = focusObject;
      setFocusedBodyId(infoId);
      focusCameraOn(
        focusPosition,
        objectRadius,
        moonSystemExtentById.get(infoId) || 0
      );
      onFocusBodyRef.current(infoId);
      return true;
    };

    const pointerStart = { x: 0, y: 0, active: false };
    const pointerDown = (event) => {
      pointerStart.x = event.clientX;
      pointerStart.y = event.clientY;
      pointerStart.active = true;
    };
    const pointerCancel = () => {
      pointerStart.active = false;
    };
    const pointerUp = (event) => {
      if (!pointerStart.active) return;
      pointerStart.active = false;
      // Touch fingers jitter more than a mouse; keep tap detection forgiving.
      const moveThreshold = event.pointerType === "touch" ? 12 : 7;
      const moved =
        Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) >
        moveThreshold;
      if (moved) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersections = raycaster.intersectObjects(selectableMeshes, false);
      if (!intersections.length) return;

      const getHitId = (hit) =>
        hit.object === moonHitMesh
          ? moonHitMesh.userData.infoIds[hit.instanceId]
          : hit.object.userData.infoId;

      const topId = getHitId(intersections[0]);
      if (!topId) return;

      // Second tap on the already-centered body opens its modal, even if a moon
      // passes in front of it in screen space.
      if (focusedBodyRef.current && focusedBodyRef.current !== topId) {
        const focusedWasHit = intersections.some(
          (hit) => getHitId(hit) === focusedBodyRef.current
        );
        if (focusedWasHit) {
          onSelectBodyRef.current(focusedBodyRef.current);
          return;
        }
      }

      if (SATELLITES.some((moon) => moon.id === topId) && !layersRef.current.moons) {
        return;
      }
      if (
        SOLAR_BODIES.some((body) => body.id === topId && body.category === "dwarfPlanet") &&
        !layersRef.current.dwarfs
      ) {
        return;
      }
      if (topId === HALLEYS_COMET.id && !layersRef.current.halley) return;

      if (focusedBodyRef.current === topId) {
        onSelectBodyRef.current(topId);
        return;
      }

      focusSceneObject(topId);
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", pointerCancel);
    window.addEventListener("resize", resize);

    const moonHitIndexById = new Map(
      SATELLITES.map((moon, index) => [moon.id, index])
    );
    let previousTime = 0;
    let lastMobileFrame = 0;
    let halleyMeanAnomaly = 1.2;
    renderer.setAnimationLoop((time) => {
      if (document.hidden || animationStateRef.current.modalOpen) return;
      if (isMobile && time - lastMobileFrame < 1000 / 30) return;
      lastMobileFrame = time;

      const delta = previousTime
        ? Math.min((time - previousTime) / 1000, 0.05)
        : 0;
      previousTime = time;
      const multiplier = animationStateRef.current.speedMultiplier;
      const shouldAnimate =
        animationStateRef.current.animating && !reducedMotion;

      bodyStates.forEach((state) => {
      if (shouldAnimate) {
          state.meanAnomaly += state.speed * multiplier * delta;
          state.mesh.rotation.y += delta * 0.16 * multiplier;
          if (state.cloudMesh) state.cloudMesh.rotation.y += delta * 0.2 * multiplier;
        }
        state.group.position.copy(
          getOrbitalPosition(state.body, state.meanAnomaly, state.position)
        );
      });

      moonStates.forEach((state) => {
        if (shouldAnimate) {
          state.angle += state.speed * multiplier * delta;
        }
        const orbitX = Math.cos(state.angle) * state.orbitRadius;
        const orbitZ = Math.sin(state.angle) * state.orbitRadius;
        const orbitY = Math.sin(state.angle * 0.3) * state.orbitRadius * 0.035;
        // Rotate the circular orbit by its inclination around a unique node so
        // each moon draws a different plane (visual, not JPL-ephemeris exact).
        const inclinedY =
          orbitY * Math.cos(state.visualInclination) -
          orbitZ * Math.sin(state.visualInclination);
        const inclinedZ =
          orbitY * Math.sin(state.visualInclination) +
          orbitZ * Math.cos(state.visualInclination);
        state.localOffset.set(
          orbitX * Math.cos(state.ascendingNode) -
            inclinedZ * Math.sin(state.ascendingNode),
          inclinedY,
          orbitX * Math.sin(state.ascendingNode) +
            inclinedZ * Math.cos(state.ascendingNode)
        );
        state.mesh.position
          .copy(state.parentState.group.position)
          .add(state.localOffset);

        const index = moonHitIndexById.get(state.moon.id);
        if (index !== undefined) {
          moonPosition.copy(state.mesh.position);
          moonScale.setScalar(state.hitScale);
          moonMatrix.compose(moonPosition, moonQuaternion, moonScale);
          moonHitMesh.setMatrixAt(index, moonMatrix);
        }
      });
      moonHitMesh.instanceMatrix.needsUpdate = true;

      if (shouldAnimate) {
        halleyMeanAnomaly -= 0.055 * multiplier * delta;
        sun.rotation.y += delta * 0.035 * multiplier;
      }
      getOrbitalPosition(
        HALLEYS_COMET,
        halleyMeanAnomaly,
        cometPosition
      );
      cometBody.position.copy(cometPosition);
      coma.position.copy(cometPosition);
      tailGroup.position.copy(cometPosition);
      const cometActivity = THREE.MathUtils.clamp(
        1.15 / (cometPosition.length() + 0.35),
        0.06,
        0.78
      );
      coma.material.opacity = 0.045 + cometActivity * 0.22;
      dustTail.material.opacity = 0.1 + cometActivity * 0.74;
      ionTail.material.opacity = 0.1 + cometActivity * 0.82;
      cometDirection.copy(cometPosition).normalize();
      tailGroup.quaternion.setFromUnitVectors(TAIL_FORWARD, cometDirection);

      if (cameraTransition) {
        const progress = Math.min(
          (time - cameraTransition.startTime) / cameraTransition.duration,
          1
        );
        const eased = 1 - Math.pow(1 - progress, 3);
        camera.position.lerpVectors(
          cameraTransition.startPosition,
          cameraTransition.endPosition,
          eased
        );
        controls.target.lerpVectors(
          cameraTransition.startTarget,
          cameraTransition.endTarget,
          eased
        );
        if (progress === 1) cameraTransition = null;
      }

      if (focusedObjectRef.current && !cameraTransition) {
        focusedObjectRef.current.getWorldPosition(focusWorldPosition);
        focusDelta.subVectors(focusWorldPosition, controls.target);
        camera.position.add(focusDelta);
        controls.target.copy(focusWorldPosition);
      }

      controls.update();
      renderer.render(scene, camera);
    });

    sceneApiRef.current = {
      camera,
      cameraInitialPosition,
      controls,
      groups: sceneGroups,
      orbitGroups,
      moonOrbitLines,
      focusBody: focusSceneObject,
      clearFocusTransition: () => {
        cameraTransition = null;
      },
    };

    return () => {
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerCancel);
      renderer.setAnimationLoop(null);
      controls.dispose();

      const disposedGeometries = new Set();
      const disposedMaterials = new Set();
      const disposedTextures = new Set();
      scene.traverse((object) => {
        if (object.geometry && !disposedGeometries.has(object.geometry)) {
          object.geometry.dispose();
          disposedGeometries.add(object.geometry);
        }

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) => {
          if (!material || disposedMaterials.has(material)) return;
          if (material.map && !disposedTextures.has(material.map)) {
            material.map.dispose();
            disposedTextures.add(material.map);
          }
          material.dispose();
          disposedMaterials.add(material);
        });
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, [isMobile]);

  useEffect(() => {
    const groups = sceneApiRef.current?.groups;
    if (!groups) return;
    groups.dwarfs.visible = layers.dwarfs;
    groups.moons.visible = layers.moons;
    groups.orbits.visible = layers.orbits;
    groups.asteroids.visible = layers.asteroids;
    groups.kuiper.visible = layers.kuiper;
    groups.oort.visible = layers.oort;
    groups.halley.visible = layers.halley;
    groups.nearEarth.visible = layers.nearEarth;
    sceneApiRef.current.orbitGroups.planets.visible = layers.orbits;
    sceneApiRef.current.orbitGroups.dwarfs.visible =
      layers.orbits && layers.dwarfs;
    sceneApiRef.current.orbitGroups.halley.visible =
      layers.orbits && layers.halley;
    sceneApiRef.current.moonOrbitLines.forEach((orbit) => {
      orbit.visible = layers.orbits && layers.moons;
    });
    // The scene is rebuilt when isMobile changes (e.g. rotating to landscape).
    // Re-apply the layer state so disabled layers such as Oort don't come back
    // visible while their buttons remain unpressed.
  }, [layers, isMobile]);

  useEffect(() => {
    if (!focusRequest?.bodyId) return;
    sceneApiRef.current?.focusBody(focusRequest.bodyId);
  }, [focusRequest]);

  const setLayer = (id) => {
    setLayers((previous) => ({ ...previous, [id]: !previous[id] }));
  };

  const scrollLayerBar = (direction) => {
    layerBarRef.current?.scrollBy({
      left: direction * 240,
      behavior: "smooth",
    });
  };

  const handleLayerBarWheel = (event) => {
    const element = event.currentTarget;
    if (element.scrollWidth <= element.clientWidth) return;

    const delta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;
    if (delta === 0) return;

    element.scrollLeft += delta;
    event.preventDefault();
  };

  const handleCenter = () => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.clearFocusTransition();
    focusedBodyRef.current = null;
    focusedObjectRef.current = null;
    setFocusedBodyId(null);

    // Reset to the original wide view of the whole system, centered on the Sun.
    const width = api.camera.aspect >= 1 ? 16 : 9;
    const height = api.camera.aspect >= 1 ? 9 : 16;
    const wholeSystemPosition =
      width < height
        ? new THREE.Vector3(0, 13, 37)
        : new THREE.Vector3(0, 10, 30);

    api.controls.target.set(0, 0, 0);
    api.camera.position.copy(wholeSystemPosition);
    api.cameraInitialPosition.copy(wholeSystemPosition);
    api.controls.update();
    onSpeedChange(0.6);
  };

  const handleZoomIn = () => {
    const controls = sceneApiRef.current?.controls;
    if (!controls) return;
    controls.dollyIn(1.22);
    controls.update();
  };

  const handleZoomOut = () => {
    const controls = sceneApiRef.current?.controls;
    if (!controls) return;
    controls.dollyOut(1.22);
    controls.update();
  };

  if (webglUnavailable) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="text-sm font-semibold text-white/80">
          No se pudo iniciar WebGL en este dispositivo.
        </p>
        <p className="text-xs text-white/50">
          La vista 2D y sus fichas siguen disponibles.
        </p>
      </div>
    );
  }

  const focusedBodyName =
    SOLAR_SYSTEM_INFO_BY_ID.get(focusedBodyId)?.name || focusedBodyId;

  return (
    <div className="absolute inset-0">
      <div ref={mountRef} className="absolute inset-0" />

      <Controls
        fullscreen={fullscreen}
        animating={animating}
        speedMultiplier={speedMultiplier}
        controlsOpacity={controlsOpacity}
        isMobile={isMobile}
        onControlsActive={() => setControlsOpacity(0.95)}
        onCentrar={handleCenter}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSpeedChange={onSpeedChange}
        onToggleAnim={onToggleAnim}
        onToggleFullscreen={onToggleFullscreen}
      />

      <div className={`pointer-events-none absolute left-2 right-2 z-30 sm:left-4 sm:right-auto sm:max-w-[min(90%,760px)] ${
        fullscreen ? "bottom-1.5 sm:bottom-2" : "bottom-2 sm:bottom-4"
      }`}>
        <div className={`flex min-w-0 items-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/72 shadow-lg shadow-black/25 backdrop-blur-md ${
          fullscreen ? "p-1 sm:p-1.5" : "p-1.5"
        }`}>
          <button
            type="button"
            aria-label="Desplazar opciones hacia la izquierda"
            onClick={() => scrollLayerBar(-1)}
            className="pointer-events-auto hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-sm text-white/70 hover:bg-white/10 sm:flex"
          >
            ‹
          </button>
          <div
            ref={layerBarRef}
            role="toolbar"
            aria-label="Capas del sistema solar"
            onWheel={handleLayerBarWheel}
            className="pointer-events-auto flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {LAYER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={layers[option.id]}
                onClick={() => setLayer(option.id)}
                className={`shrink-0 rounded-full border font-semibold transition ${
                  fullscreen
                    ? "px-2 py-1 text-[9px] sm:px-2.5 sm:py-1.5 sm:text-[10px]"
                    : "px-2.5 py-1.5 text-[10px] sm:px-3 sm:text-xs"
                } ${
                  layers[option.id]
                    ? "border-cyan-200/30 bg-cyan-100/15 text-cyan-50"
                    : "border-white/10 bg-white/[0.03] text-white/50 hover:text-white/80"
                }`}
              >
                {option.label}
              </button>
            ))}
            <button
              type="button"
              aria-expanded={showLegend}
              onClick={() => {
                setShowCatalog(false);
                setShowLegend((visible) => !visible);
              }}
              className={`shrink-0 rounded-full border border-white/10 font-semibold text-white/70 hover:bg-white/10 ${
                fullscreen
                  ? "px-2 py-1 text-[9px] sm:px-2.5 sm:py-1.5 sm:text-[10px]"
                  : "px-2.5 py-1.5 text-[10px] sm:px-3 sm:text-xs"
              }`}
            >
              Leyenda
            </button>
            <button
              type="button"
              aria-expanded={showCatalog}
              onClick={() => {
                setShowLegend(false);
                setShowCatalog((visible) => !visible);
              }}
              className={`shrink-0 rounded-full border border-white/10 font-semibold text-white/70 hover:bg-white/10 ${
                fullscreen
                  ? "px-2 py-1 text-[9px] sm:px-2.5 sm:py-1.5 sm:text-[10px]"
                  : "px-2.5 py-1.5 text-[10px] sm:px-3 sm:text-xs"
              }`}
            >
              Astros
            </button>
          </div>
          <button
            type="button"
            aria-label="Desplazar opciones hacia la derecha"
            onClick={() => scrollLayerBar(1)}
            className="pointer-events-auto hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-sm text-white/70 hover:bg-white/10 sm:flex"
          >
            ›
          </button>
        </div>
      </div>

      {showLegend && (
        <div className="absolute bottom-14 left-2 z-40 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/90 p-3 text-[10px] text-white/75 shadow-2xl backdrop-blur-lg sm:bottom-16 sm:left-4 sm:grid-cols-3">
          <span className="col-span-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-cyan-100/70 sm:col-span-3">
            Clases de cuerpos
          </span>
          {[
            ["Planetas rocosos", "#e59a71"],
            ["Gigantes gaseosos", "#d5b27a"],
            ["Gigantes helados", "#70cbd9"],
            ["Planetas enanos", "#c3bbad"],
            ["Satélites naturales", "#c5cbd6"],
            ["Cuerpos menores", "#d99c66"],
          ].map(([label, color]) => (
            <span key={label} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
              {label}
            </span>
          ))}
          {layers.asteroids && (
            <>
              <span className="col-span-2 mt-1 border-t border-white/10 pt-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-amber-100/70 sm:col-span-3">
                Matices del cinturón · esquema
              </span>
              {[
                ["S · silicáceos", ASTEROID_BELT.colorPalettes.silicate[0]],
                ["C · carbonáceos", ASTEROID_BELT.colorPalettes.carbonaceous[0]],
                ["M · metálicos", ASTEROID_BELT.colorPalettes.metallic[0]],
              ].map(([label, color]) => (
                <span key={label} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: `#${color.toString(16).padStart(6, "0")}` }} />
                  {label}
                </span>
              ))}
              <p className="col-span-2 text-[9px] text-white/40 sm:col-span-3">
                S aparece más hacia el interior, M en zonas intermedias y C hacia el exterior. Los huecos resonantes están ampliados.
              </p>
            </>
          )}
          <p className="col-span-2 mt-1 text-[9px] text-white/40 sm:col-span-3">
            Escala radial logarítmica; inclinaciones exageradas para distinguir los planos; la nube de Oort es conceptual.
          </p>
        </div>
      )}

      {showCatalog && (
        <div className="absolute bottom-14 right-2 z-40 max-h-56 w-[min(92vw,320px)] overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/92 p-2 shadow-2xl backdrop-blur-lg sm:bottom-16 sm:right-4">
          <p className="px-2 pb-2 pt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-cyan-100/70">
            Abrir ficha de un cuerpo
          </p>
          <div className="grid grid-cols-2 gap-1">
            {[{ id: "sol", name: "Sol" }, ...SOLAR_BODIES, ...SATELLITES, HALLEYS_COMET].map((body) => (
              <button
                key={body.id || body.name}
                type="button"
                aria-label={
                  body.category === "dwarfPlanet"
                    ? `${body.name}, planeta enano`
                    : body.name
                }
                onClick={() => onSelectBody(body.id || body.name)}
                className="rounded-lg px-2 py-1.5 text-left text-[10px] text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                {body.name}
                {body.category === "dwarfPlanet" && (
                  <span className="ml-1 text-[8px] uppercase text-amber-200/70">· enano</span>
                )}
              </button>
            ))}
            {[...SOLAR_SYSTEM_REGIONS, ASTEROID_BELT, NEAR_EARTH_ASTEROIDS, ...METEOROID_STAGES].map((body) => (
              <button
                key={body.id}
                type="button"
                onClick={() => onSelectBody(body.id)}
                className="rounded-lg px-2 py-1.5 text-left text-[10px] text-cyan-100/70 transition hover:bg-white/10 hover:text-white"
              >
                {body.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {layers.meteorStages && (
        <div className="absolute bottom-14 left-2 right-2 z-20 grid grid-cols-3 gap-1.5 sm:bottom-16 sm:left-auto sm:right-4 sm:w-[min(90%,450px)]">
          {METEOROID_STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectBody(stage.id)}
              className="rounded-xl border border-white/10 bg-slate-950/75 px-2 py-2 text-center shadow-lg backdrop-blur-md"
            >
              <span className="block text-lg">{stage.icon}</span>
              <span className="block text-[9px] font-semibold text-white/85">{stage.name}</span>
              <span className="block text-[8px] text-white/45">{stage.stage}</span>
            </button>
          ))}
        </div>
      )}

      {focusedBodyName && !modalOpen && (
        <button
          type="button"
          aria-label={`Ver ficha de ${focusedBodyName}, centrado`}
          onClick={() => onSelectBody(focusedBodyId)}
          className={`pointer-events-auto absolute left-2 z-20 flex max-w-[min(70vw,260px)] items-center gap-1.5 rounded-full border border-cyan-100/20 bg-slate-950/75 py-1 pl-2.5 pr-1 text-[9px] text-cyan-50/90 shadow-lg backdrop-blur-md transition hover:border-cyan-100/50 hover:bg-slate-950/90 active:scale-95 sm:left-4 ${
            fullscreen
              ? "top-[3.5rem]"
              : isMobile
                ? "top-16"
                : "top-3 sm:top-4"
          }`}
        >
          <span aria-live="polite" className="truncate">
            <strong className="font-semibold">{focusedBodyName}</strong> centrado
          </span>
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-200/15 text-[10px] text-cyan-100 animate-pulse">
            👆
          </span>
        </button>
      )}

      {fullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="fixed right-3 top-3 z-[60] rounded-full border border-white/15 bg-black/50 px-3 py-2 text-xs font-medium text-white/80 backdrop-blur hover:text-white"
        >
          ✕ Salir
        </button>
      )}
    </div>
  );
}
