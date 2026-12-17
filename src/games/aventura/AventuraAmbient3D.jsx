/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import * as THREE from "three";

const CONFIG = {
  setup: {
    particleColor: 0x6ee7b7,
    particleCount: { mobile: 24, desktop: 90 },
    shapes: [
      { kind: "octa", color: 0x34d399, pos: [-2.0, 1.0, -1.2], s: 0.45 },
      { kind: "icosa", color: 0x60a5fa, pos: [2.0, -0.8, -1.3], s: 0.42 },
    ],
    speedY: 0.05,
    spread: { x: 10, y: 8, z: 4 },
  },
  "reino-ciudadela": {
    particleColor: 0xfde68a,
    particleCount: { mobile: 22, desktop: 80 },
    shapes: [
      { kind: "octa", color: 0xfbbf24, pos: [-1.8, 1.1, -1.1], s: 0.42 },
      { kind: "icosa", color: 0x86efac, pos: [1.9, -0.9, -1.4], s: 0.38 },
    ],
    speedY: 0.035,
    spread: { x: 9, y: 7, z: 4 },
  },
  archipielago: {
    particleColor: 0x67e8f9,
    particleCount: { mobile: 24, desktop: 85 },
    shapes: [
      { kind: "sphere", color: 0x2dd4bf, pos: [-1.9, 0.9, -1.2], s: 0.42 },
      { kind: "icosa", color: 0x7dd3fc, pos: [2.0, -0.8, -1.3], s: 0.38 },
    ],
    speedY: 0.045,
    spread: { x: 10, y: 8, z: 4 },
  },
  volcan: {
    particleColor: 0xfb923c,
    particleCount: { mobile: 26, desktop: 95 },
    shapes: [
      { kind: "tetra", color: 0xf97316, pos: [-1.8, -1.0, -1.1], s: 0.46 },
      { kind: "octa", color: 0xf87171, pos: [1.9, 0.9, -1.3], s: 0.4 },
    ],
    speedY: 0.12,
    spread: { x: 9, y: 8, z: 4 },
  },
};

function shouldSkip3D() {
  if (typeof window === "undefined") return true;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (connection?.saveData) return true;
  const memory = typeof navigator.deviceMemory === "number" ? navigator.deviceMemory : null;
  const cores = typeof navigator.hardwareConcurrency === "number" ? navigator.hardwareConcurrency : null;
  const isSmallScreen = window.innerWidth < 768;
  if (memory !== null && memory <= 2) return true;
  if (isSmallScreen && cores !== null && cores <= 4 && memory !== null && memory <= 4) return true;
  return false;
}

function makeGeometry(kind) {
  switch (kind) {
    case "torus":
      return new THREE.TorusGeometry(1, 0.35, 12, 24);
    case "icosa":
      return new THREE.IcosahedronGeometry(1, 0);
    case "sphere":
      return new THREE.SphereGeometry(1, 14, 14);
    case "octa":
      return new THREE.OctahedronGeometry(1, 0);
    case "tetra":
      return new THREE.TetrahedronGeometry(1, 0);
    default:
      return new THREE.SphereGeometry(1, 12, 12);
  }
}

export default function AventuraAmbient3D({ variant = "setup", className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    if (shouldSkip3D()) return undefined;

    const conf = CONFIG[variant] || CONFIG.setup;
    const isMobile = window.innerWidth < 640;
    const particleCount = isMobile ? conf.particleCount.mobile : conf.particleCount.desktop;
    const targetFps = isMobile ? 28 : 40;
    const frameInterval = 1000 / targetFps;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.1 : 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    const { x: sx, y: sy, z: sz } = conf.spread;
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * sx;
      positions[i * 3 + 1] = (Math.random() - 0.5) * sy;
      positions[i * 3 + 2] = -Math.random() * sz;
      speeds[i] = 0.4 + Math.random() * 0.8;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: conf.particleColor,
      size: isMobile ? 0.065 : 0.045,
      transparent: true,
      opacity: variant === "volcan" ? 0.62 : 0.55,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const meshes = (conf.shapes || []).slice(0, isMobile ? 2 : 2).map((def, i) => {
      const geo = makeGeometry(def.kind);
      const mat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: 0.2,
        wireframe: true,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const scale = def.s * (isMobile ? 0.72 : 1);
      mesh.scale.setScalar(scale);
      mesh.position.set(def.pos[0] * (isMobile ? 0.62 : 1), def.pos[1], def.pos[2]);
      mesh.userData = { baseY: mesh.position.y, phase: i * 1.2, speed: 0.22 + i * 0.05, rot: 0.0028 + i * 0.001 };
      scene.add(mesh);
      return mesh;
    });

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    window.addEventListener("resize", resize);

    let frameId;
    let visible = true;
    let lastFrame = 0;
    const clock = new THREE.Clock();

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      if (!visible) return;
      if (now - lastFrame < frameInterval) return;
      lastFrame = now;

      const t = clock.getElapsedTime();
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i += 1) {
        const idx = i * 3 + 1;
        if (variant === "volcan") {
          arr[idx] += conf.speedY * 0.012 * speeds[i];
          arr[i * 3] += Math.sin(t * 0.8 + i) * 0.0008;
          if (arr[idx] > sy / 2) {
            arr[idx] = -sy / 2;
            arr[i * 3] = (Math.random() - 0.5) * sx;
          }
        } else if (variant === "archipielago") {
          arr[idx] += Math.sin(t * 0.35 + i) * 0.0012;
          arr[i * 3] += Math.cos(t * 0.2 + i * 0.3) * 0.0008;
        } else {
          arr[idx] += conf.speedY * 0.008 * speeds[i];
          if (arr[idx] > sy / 2) arr[idx] = -sy / 2;
        }
      }
      pGeo.attributes.position.needsUpdate = true;

      meshes.forEach((mesh) => {
        const d = mesh.userData;
        mesh.rotation.x += d.rot;
        mesh.rotation.y += d.rot * 1.3;
        mesh.position.y = d.baseY + Math.sin(t * d.speed + d.phase) * 0.16;
      });

      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.05 });
    io.observe(mount);

    const onVisibility = () => { visible = !document.hidden; };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      pGeo.dispose();
      pMat.dispose();
      meshes.forEach((mesh) => {
        mesh.geometry.dispose();
        if (mesh.material.dispose) mesh.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [variant]);

  return <div ref={mountRef} className={`pointer-events-none ${className}`} aria-hidden="true" />;
}
