import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { PLANETS } from "./data/planets.js";
import { ORBITS } from "./data/orbits.js";
import { SUN_DATA } from "./data/sun.js";
import { CX, CY, BODY_NAMES, getDepthScale, initAngles, computeOrbitSpeeds } from "./constants.js";
import { PlanetBody } from "./components/PlanetBody.jsx";
import { Controls } from "./components/Controls.jsx";
import { InfoModal } from "./components/InfoModal.jsx";

const ringCount = 3;

export function SolarSystem() {
  const [openPlanet, setOpenPlanet] = useState(null);
  const [animating, setAnimating] = useState(true);
  const [angles, setAngles] = useState(() => initAngles(PLANETS, ORBITS));
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [speedMultiplier, setSpeedMultiplier] = useState(0.6);
  const [fullscreen, setFullscreen] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [controlsOpacity, setControlsOpacity] = useState(0.5);

  const orbitSpeeds = useMemo(() => computeOrbitSpeeds(PLANETS), []);

  const timeRef = useRef(0);
  const decayRef = useRef(1);
  const animRef = useRef(null);
  const gravWaveRef = useRef(0);
  const sunPhaseRef = useRef(0);
  const sceneRef = useRef(null);
  const dragRef = useRef(null);
  const wasDraggedRef = useRef(false);
  const containerRef = useRef(null);
  const modalScrollRef = useRef(null);

  const handleToggle = useCallback((name) => {
    if (wasDraggedRef.current) { wasDraggedRef.current = false; return; }
    setOpenPlanet((prev) => (prev === name ? null : name));
  }, []);

  const navigateBody = useCallback((dir) => {
    const idx = BODY_NAMES.indexOf(openPlanet);
    if (idx === -1) return;
    const next = (idx + dir + BODY_NAMES.length) % BODY_NAMES.length;
    setOpenPlanet(BODY_NAMES[next]);
    if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;
  }, [openPlanet]);

  const handleCentrar = useCallback(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setSpeedMultiplier(0.6);
    setHasAnimated(false);
    setAngles(initAngles(PLANETS, ORBITS));
    decayRef.current = 1;
    sunPhaseRef.current = 0;
    timeRef.current = 0;
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (!openPlanet) return;
      if (e.key === "Escape") setOpenPlanet(null);
      else if (e.key === "ArrowLeft") navigateBody(-1);
      else if (e.key === "ArrowRight") navigateBody(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openPlanet, navigateBody]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (!animating) return;
    setHasAnimated(true);

    const animate = (ts) => {
      if (!timeRef.current) timeRef.current = ts;
      const rawDt = Math.min((ts - timeRef.current) / 1000, 0.05);
      const dt = rawDt * speedMultiplier;
      timeRef.current = ts;

      decayRef.current = Math.max(0.75, decayRef.current - dt * 0.005);
      gravWaveRef.current += dt;
      sunPhaseRef.current += dt * 0.25;

      setAngles((prev) =>
        prev.map((a, i) => {
          return a + orbitSpeeds[i] * dt;
        })
      );

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [animating, speedMultiplier, orbitSpeeds]);

  const getPos = useCallback(
    (i) => {
      if (!animating && !hasAnimated) return PLANETS[i].pos;
      const d = decayRef.current;
      const sp = sunPhaseRef.current;
      const sx = CX + 25 * Math.sin(0.3 * sp);
      const sy = CY + 12 * Math.cos(0.2 * sp);
      const orbitW = ORBITS[i].width * 1.4;
      const orbitH = ORBITS[i].height * 1.4;
      return {
        top: sy + (orbitH / 2) * d * Math.sin(angles[i]),
        left: sx + (orbitW / 2) * d * Math.cos(angles[i]),
      };
    },
    [animating, hasAnimated, angles]
  );

  const updatePan = useCallback((dx, dy) => {
    setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
  }, []);

  const onPointerDown = useCallback((e) => {
    setControlsOpacity(0.25);
    if (e.pointerType === "touch") return;
    wasDraggedRef.current = false;
    dragRef.current = { startX: e.clientX, startY: e.clientY, panX: 0, panY: 0, moved: false };
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
  }, []);

  const onPointerMove = useCallback((e) => {
    if (e.pointerType === "touch" || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) { dragRef.current.moved = true; wasDraggedRef.current = true; }
    const pdx = dx - dragRef.current.panX;
    const pdy = dy - dragRef.current.panY;
    dragRef.current.panX = dx;
    dragRef.current.panY = dy;
    updatePan(pdx, pdy);
  }, [updatePan]);

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerup", onPointerUp);
  }, []);

  const onTouchStart = useCallback((e) => {
    setControlsOpacity(0.25);
    if (e.touches.length === 1) {
      wasDraggedRef.current = false;
      dragRef.current = { startX: e.touches[0].clientX, startY: e.touches[0].clientY, panX: 0, panY: 0, moved: false };
    }
  }, []);

  const onTouchMove = useCallback((e) => {
    if (e.touches.length !== 1 || !dragRef.current) return;
    const dx = e.touches[0].clientX - dragRef.current.startX;
    const dy = e.touches[0].clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) { dragRef.current.moved = true; wasDraggedRef.current = true; }
    const pdx = dx - dragRef.current.panX;
    const pdy = dy - dragRef.current.panY;
    dragRef.current.panX = dx;
    dragRef.current.panY = dy;
    updatePan(pdx, pdy);
  }, [updatePan]);

  const onTouchEnd = useCallback(() => { dragRef.current = null; }, []);

  const onWheel = useCallback((e) => {
    setZoom((z) => Math.max(0.3, Math.min(3, z - e.deltaY * 0.005)));
  }, []);

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const prevent = (e) => {
      if (e.target.closest(".fixed.inset-0.z-50")) return;
      e.preventDefault();
    };
    el.addEventListener("wheel", prevent, { passive: false });
    return () => el.removeEventListener("wheel", prevent);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch { /* Fullscreen API no disponible */ }
  }, []);

  const sunPhase = animating ? sunPhaseRef.current : 0;
  const sunPos = { left: CX + 25 * Math.sin(0.3 * sunPhase), top: CY + 12 * Math.cos(0.2 * sunPhase) };

  const selected = openPlanet === "Sol" ? SUN_DATA : PLANETS.find((p) => p.name === openPlanet);
  const accent = selected?.accent || { handle: "bg-white/25", headerBg: "bg-white/5", border: "border-white/5", text: "text-white", badge: "bg-white/10 text-white/60", bg: "from-gray-900 via-gray-900/98 to-gray-800/90" };

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[90vh] overflow-hidden select-none touch-none"
      onPointerDown={onPointerDown}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {selected && <div className="fixed inset-0 z-40" onClick={() => setOpenPlanet(null)} />}

      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/nightsky.jpg)" }} />
      <div className="absolute inset-0 bg-black/30" />

      <Controls
        fullscreen={fullscreen}
        animating={animating}
        speedMultiplier={speedMultiplier}
        controlsOpacity={controlsOpacity}
        isMobile={isMobile}
        onControlsActive={() => setControlsOpacity(0.9)}
        onCentrar={handleCentrar}
        onZoomIn={() => setZoom((z) => Math.min(z + 0.25, 3))}
        onZoomOut={() => setZoom((z) => Math.max(z - 0.25, 0.3))}
        onSpeedChange={setSpeedMultiplier}
        onToggleAnim={() => setAnimating((p) => !p)}
        onToggleFullscreen={toggleFullscreen}
      />

      <div
        ref={sceneRef}
        className="absolute inset-0"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
      >
        {ORBITS.map((orbit, i) => (
          <div
            key={i}
            className={`absolute z-10 rounded-full border border-white/5 transition-opacity duration-700 ${
              animating || hasAnimated ? "opacity-0" : "opacity-100"
            }`}
            style={{
              top: `${CY - orbit.height / 2}%`,
              left: `${CX - orbit.width / 2}%`,
              width: `${orbit.width}%`,
              height: `${orbit.height}%`,
            }}
          />
        ))}

        <div className="absolute z-20" style={{ top: `${sunPos.top}%`, left: `${sunPos.left}%` }}>
          <button onClick={() => handleToggle("Sol")} className="group relative flex flex-col items-center cursor-pointer">
            <div className="-translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              {animating && Array.from({ length: ringCount }).map((_, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                    rounded-full border border-yellow-400/20 animate-grav-wave"
                  style={{
                    width: "5em", height: "5em",
                    animationDelay: `${i * 1.2}s`, animationDuration: "3.6s",
                  }}
                />
              ))}
              <div
                className={`w-[5em] h-[5em] rounded-full bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500
                  shadow-[0_0_40px_rgba(255,200,0,0.6)] ring-2 ring-yellow-200/30 transition-all duration-300 ${
                  animating ? "animate-sun-pulse" : ""
                }`}
              />
              <span className="text-[10px] text-yellow-300/80 mt-1 whitespace-nowrap font-medium">Sol</span>
            </div>
          </button>
        </div>

        {PLANETS.map((planet, i) => {
          const pos = getPos(i);
          const depth = animating || hasAnimated ? getDepthScale(pos.top) : 1;
          return (
            <div
              key={planet.name}
              className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
              style={{ top: `${pos.top}%`, left: `${pos.left}%` }}
            >
              <button onClick={() => handleToggle(planet.name)} className="group relative flex flex-col items-center cursor-pointer">
                <PlanetBody planet={planet} depth={depth} rotating={animating} />
                <span className="text-[9px] text-white/60 mt-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {planet.name}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {fullscreen && (
        <button onClick={toggleFullscreen}
          className="fixed top-3 right-3 z-[60] text-xs text-white/70 hover:text-white
            transition-colors tracking-widest uppercase font-medium drop-shadow-lg"
        >
          ✕ Salir
        </button>
      )}

      {selected && (
        <InfoModal
          selected={selected}
          isMobile={isMobile}
          accent={accent}
          onClose={() => setOpenPlanet(null)}
          onNavigate={navigateBody}
          modalScrollRef={modalScrollRef}
        />
      )}
    </div>
  );
}
