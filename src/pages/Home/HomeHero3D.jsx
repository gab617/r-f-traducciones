import { useEffect, useRef } from "react";
import * as THREE from "three";

const SHAPES = [
  { kind: "torus", color: 0xa78bfa, pos: [-2.2, 0.8, -1], scale: 0.55, speed: 0.4 },
  { kind: "icosa", color: 0x22d3ee, pos: [2.1, 0.4, -0.5], scale: 0.6, speed: 0.35 },
  { kind: "box", color: 0x34d399, pos: [-1.6, -1.1, -0.8], scale: 0.5, speed: 0.45 },
  { kind: "sphere", color: 0xf472b6, pos: [2.0, -1.0, -1.2], scale: 0.55, speed: 0.3 },
  { kind: "octa", color: 0xfacc15, pos: [0.2, 1.3, -1.5], scale: 0.38, speed: 0.5 },
];

function makeGeometry(kind) {
  switch (kind) {
    case "torus":
      return new THREE.TorusGeometry(1, 0.38, 16, 32);
    case "icosa":
      return new THREE.IcosahedronGeometry(1, 0);
    case "box":
      return new THREE.BoxGeometry(1.2, 1.2, 1.2);
    case "sphere":
      return new THREE.SphereGeometry(1, 20, 20);
    case "octa":
      return new THREE.OctahedronGeometry(1, 0);
    default:
      return new THREE.SphereGeometry(1, 16, 16);
  }
}

export default function HomeHero3D({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);
    const key = new THREE.PointLight(0xffffff, 18, 40);
    key.position.set(3, 4, 6);
    scene.add(key);
    const fill = new THREE.PointLight(0x7c3aed, 10, 30);
    fill.position.set(-4, -2, 4);
    scene.add(fill);

    // Stars
    const isMobile = window.innerWidth < 640;
    const starCount = isMobile ? 160 : 320;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      starPositions[i * 3 + 2] = -Math.random() * 8 - 1;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: isMobile ? 0.06 : 0.045,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Floating shapes
    const meshes = SHAPES.map((def, i) => {
      const geo = makeGeometry(def.kind);
      const mat = new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: 0.25,
        metalness: 0.35,
        transparent: true,
        opacity: 0.92,
        emissive: new THREE.Color(def.color),
        emissiveIntensity: 0.18,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const mobileScale = isMobile ? 0.75 : 1;
      mesh.scale.setScalar(def.scale * mobileScale);
      mesh.position.set(def.pos[0] * (isMobile ? 0.7 : 1), def.pos[1], def.pos[2]);
      mesh.userData = { baseY: mesh.position.y, phase: i * 0.9, speed: def.speed };
      scene.add(mesh);

      // wireframe overlay for style
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      });
      const wire = new THREE.Mesh(geo, wireMat);
      wire.scale.setScalar(1.01);
      mesh.add(wire);
      return mesh;
    });

    // Soft central glow
    const glowGeo = new THREE.SphereGeometry(1.6, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.07,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, 0, -2.5);
    scene.add(glow);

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
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();
      meshes.forEach((mesh) => {
        const { baseY, phase, speed } = mesh.userData;
        mesh.rotation.x += 0.004 * speed * 2;
        mesh.rotation.y += 0.006 * speed * 2;
        mesh.position.y = baseY + Math.sin(t * speed + phase) * 0.22;
      });
      stars.rotation.y = t * 0.01;
      stars.rotation.x = Math.sin(t * 0.05) * 0.02;
      glow.scale.setScalar(1 + Math.sin(t * 0.6) * 0.05);
      renderer.render(scene, camera);
    };
    animate();

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(mount);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      starGeo.dispose();
      starMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
      meshes.forEach((mesh) => {
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material.dispose();
        mesh.children.forEach((child) => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) child.material.dispose();
        });
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
