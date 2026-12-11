import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { PLANETS } from "./data/planets.js";
import { ORBITS } from "./data/orbits.js";
import { SUN_DATA } from "./data/sun.js";
import { CX, CY, BODY_NAMES, getDepthScale, initAngles, computeOrbitSpeeds } from "./constants.js";
import { PlanetBody } from "./components/PlanetBody.jsx";
import { Controls } from "./components/Controls.jsx";
import { InfoModal } from "./components/InfoModal.jsx";

const TOUR_BODIES = [SUN_DATA, ...PLANETS];

export function SolarSystem() {
  const [openPlanet, setOpenPlanet] = useState(null);
  const [tourIndex, setTourIndex] = useState(0);
  const [animating, setAnimating] = useState(true);
  const [angles, setAngles] = useState(() => initAngles(PLANETS));
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [speedMultiplier, setSpeedMultiplier] = useState(0.6);
  const [fullscreen, setFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [controlsOpacity, setControlsOpacity] = useState(0.8);

  const orbitSpeeds = useMemo(() => computeOrbitSpeeds(PLANETS), []);
  const timeRef = useRef(0);
  const animRef = useRef(null);
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const wasDraggedRef = useRef(false);
  const modalScrollRef = useRef(null);

  const activeBody = TOUR_BODIES[tourIndex];
  const selectedPlanet = TOUR_BODIES.find((body) => body.name === openPlanet);
  const accent = selectedPlanet?.accent || {
    handle: "bg-white/25",
    headerBg: "bg-white/5",
    border: "border-white/5",
    text: "text-white",
    badge: "bg-white/10 text-white/60",
    bg: "from-gray-900 via-gray-900/98 to-gray-800/90",
  };

  const handleToggle = useCallback((name) => {
    if (wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }
    const index = BODY_NAMES.indexOf(name);
    if (index !== -1) setTourIndex(index);
    setOpenPlanet((previous) => (previous === name ? null : name));
  }, []);

  const navigateBody = useCallback((direction) => {
    const index = BODY_NAMES.indexOf(openPlanet);
    if (index === -1) return;
    const next = (index + direction + BODY_NAMES.length) % BODY_NAMES.length;
    setTourIndex(next);
    setOpenPlanet(BODY_NAMES[next]);
    if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;
  }, [openPlanet]);

  const selectTourStop = useCallback((index) => {
    const next = (index + TOUR_BODIES.length) % TOUR_BODIES.length;
    setTourIndex(next);
    setOpenPlanet(null);
  }, []);

  const handleCentrar = useCallback(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setSpeedMultiplier(0.6);
    setAngles(initAngles(PLANETS));
    timeRef.current = 0;
  }, []);

  useEffect(() => {
    const handler = (event) => {
      if (openPlanet && event.key === "Escape") setOpenPlanet(null);
      else if (openPlanet && event.key === "ArrowLeft") navigateBody(-1);
      else if (openPlanet && event.key === "ArrowRight") navigateBody(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openPlanet, navigateBody]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handler = (event) => setIsMobile(event.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (!animating) return undefined;

    const animate = (timestamp) => {
      if (!timeRef.current) timeRef.current = timestamp;
      const delta = Math.min((timestamp - timeRef.current) / 1000, 0.05) * speedMultiplier;
      timeRef.current = timestamp;
      setAngles((previous) => previous.map((angle, index) => angle + orbitSpeeds[index] * delta));
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [animating, speedMultiplier, orbitSpeeds]);

  const getPos = useCallback((index) => ({
    top: CY + (ORBITS[index].height / 2) * Math.sin(angles[index]),
    left: CX + (ORBITS[index].width / 2) * Math.cos(angles[index]),
  }), [angles]);

  const updatePan = useCallback((dx, dy) => {
    setPan((previous) => ({ x: previous.x + dx, y: previous.y + dy }));
  }, []);

  const onPointerMove = useCallback((event) => {
    if (event.pointerType === "touch" || !dragRef.current) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) wasDraggedRef.current = true;
    updatePan(dx - dragRef.current.panX, dy - dragRef.current.panY);
    dragRef.current.panX = dx;
    dragRef.current.panY = dy;
  }, [updatePan]);

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerup", onPointerUp);
  }, [onPointerMove]);

  const onPointerDown = useCallback((event) => {
    setControlsOpacity(0.45);
    if (event.pointerType === "touch") return;
    wasDraggedRef.current = false;
    dragRef.current = { startX: event.clientX, startY: event.clientY, panX: 0, panY: 0 };
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
  }, [onPointerMove, onPointerUp]);

  const onTouchStart = useCallback((event) => {
    setControlsOpacity(0.45);
    if (event.touches.length === 1) {
      wasDraggedRef.current = false;
      dragRef.current = {
        startX: event.touches[0].clientX,
        startY: event.touches[0].clientY,
        panX: 0,
        panY: 0,
      };
    }
  }, []);

  const onTouchMove = useCallback((event) => {
    if (event.touches.length !== 1 || !dragRef.current) return;
    const dx = event.touches[0].clientX - dragRef.current.startX;
    const dy = event.touches[0].clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) wasDraggedRef.current = true;
    updatePan(dx - dragRef.current.panX, dy - dragRef.current.panY);
    dragRef.current.panX = dx;
    dragRef.current.panY = dy;
  }, [updatePan]);

  const onWheel = useCallback((event) => {
    if (event.target.closest("[data-cosmos-modal]")) return;
    setZoom((previous) => Math.max(0.65, Math.min(2.5, previous - event.deltaY * 0.003)));
  }, []);

  useEffect(() => {
    const handler = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const preventPageScroll = (event) => {
      if (!event.target.closest("[data-cosmos-modal]")) event.preventDefault();
    };
    element.addEventListener("wheel", preventPageScroll, { passive: false });
    return () => element.removeEventListener("wheel", preventPageScroll);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) await containerRef.current?.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Fullscreen API is not available in every browser context.
    }
  }, []);

  return (
    <section className="mx-auto w-full max-w-6xl px-3 pb-24 pt-4 text-white sm:px-5">
      <header className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-200/75 sm:text-xs">
            <span className="h-px w-7 bg-cyan-300/70" />
            Observatorio · Exploración interactiva
          </div>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Nuestro vecindario <span className="text-cyan-200">cósmico</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300/80 sm:text-base">
            Una estrella, ocho planetas y miles de millones de historias. Elegí un astro para descubrirlo.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:min-w-[280px]">
          {[
            ["01", "estrella"],
            ["08", "planetas"],
            ["4.600", "millones de años"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-center backdrop-blur">
              <div className="font-mono text-lg font-semibold text-white sm:text-xl">{value}</div>
              <div className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-400 sm:text-[10px]">{label}</div>
            </div>
          ))}
        </div>
      </header>

      <div
        ref={containerRef}
        className="relative isolate h-[min(58vh,720px)] min-h-[350px] overflow-hidden rounded-[26px] border border-white/10 bg-[#030816] shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:min-h-[370px]"
        onPointerDown={onPointerDown}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={() => { dragRef.current = null; }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: "url(/nightsky.jpg)" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,8,23,0.76)_0%,rgba(2,8,23,0.1)_48%,rgba(2,8,23,0.65)_100%)]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{ background: "radial-gradient(ellipse at 50% 52%, rgba(251,146,60,.13), transparent 19%), radial-gradient(ellipse at 16% 12%, rgba(59,130,246,.11), transparent 30%)" }}
        />

        <div className={`pointer-events-none absolute z-20 flex flex-col gap-1 ${isMobile ? "left-4 top-16" : "left-4 top-4 sm:left-6 sm:top-5"}`}>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-slate-950/45 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-white/75 backdrop-blur-md sm:text-[10px]">
            <span className={`h-1.5 w-1.5 rounded-full ${animating ? "animate-pulse bg-emerald-300" : "bg-amber-300"}`} />
            {animating ? "Órbitas en movimiento" : "Vista en pausa"}
          </span>
        </div>

        <Controls
          fullscreen={fullscreen}
          animating={animating}
          speedMultiplier={speedMultiplier}
          controlsOpacity={controlsOpacity}
          isMobile={isMobile}
          onControlsActive={() => setControlsOpacity(0.95)}
          onCentrar={handleCentrar}
          onZoomIn={() => setZoom((previous) => Math.min(previous + 0.2, 2.5))}
          onZoomOut={() => setZoom((previous) => Math.max(previous - 0.2, 0.65))}
          onSpeedChange={setSpeedMultiplier}
          onToggleAnim={() => setAnimating((previous) => !previous)}
          onToggleFullscreen={toggleFullscreen}
        />

        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "50% 50%",
            willChange: "transform",
          }}
        >
          {ORBITS.map((orbit, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="absolute z-10 rounded-full border border-white/[0.14]"
              style={{
                top: `${CY - orbit.height / 2}%`,
                left: `${CX - orbit.width / 2}%`,
                width: `${orbit.width}%`,
                height: `${orbit.height}%`,
                boxShadow: index > 5 ? "inset 0 0 18px rgba(125,211,252,0.025)" : undefined,
              }}
            />
          ))}

          <div className="absolute z-20" style={{ top: `${CY}%`, left: `${CX}%` }}>
            <button
              type="button"
              aria-label="Explorar el Sol"
              onClick={() => handleToggle("Sol")}
              className="group relative flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            >
              <span className="relative block h-12 w-12 sm:h-16 sm:w-16">
                <span className="pointer-events-none absolute -inset-5 rounded-full bg-orange-400/10 blur-xl transition-opacity group-hover:opacity-100" />
                <span className="pointer-events-none absolute -inset-1 rounded-full border border-amber-200/25 shadow-[0_0_22px_rgba(251,191,36,0.25)]" />
                <span className={`absolute inset-0 rounded-full bg-gradient-to-br from-yellow-100 via-amber-400 to-orange-600 shadow-[0_0_45px_rgba(251,146,60,0.85)] ring-1 ring-yellow-100/70 transition-transform group-hover:scale-110 ${animating ? "animate-sun-pulse" : ""}`} />
              </span>
              <span className="relative mt-2 rounded-full border border-amber-200/15 bg-slate-950/50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-100/90 backdrop-blur">
                Sol
              </span>
            </button>
          </div>

          {PLANETS.map((planet, index) => {
            const position = getPos(index);
            const depth = getDepthScale(position.top);
            return (
              <div
                key={planet.name}
                className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
                style={{ top: `${position.top}%`, left: `${position.left}%` }}
              >
                <button
                  type="button"
                  aria-label={`Explorar ${planet.name}`}
                  onClick={() => handleToggle(planet.name)}
                  className="group flex min-h-10 min-w-10 flex-col items-center justify-center"
                >
                  <PlanetBody planet={planet} depth={depth} rotating={animating} />
                  <span className="mt-1 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/55 px-1.5 py-0.5 text-[9px] font-medium text-white/80 shadow-lg backdrop-blur transition-colors group-hover:border-cyan-200/40 group-hover:text-white sm:text-[10px]">
                    {planet.name}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute bottom-3 left-4 z-20 flex items-center gap-2 text-[9px] text-white/50 sm:bottom-4 sm:left-6 sm:text-[10px]">
          <span className="h-px w-5 bg-cyan-200/50" />
          <span className="sm:hidden">Tocá un astro · tamaños no a escala</span>
          <span className="hidden sm:inline">Arrastrá para desplazarte · Rueda para acercar · tamaños y distancias no están a escala</span>
        </div>

        {fullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            className="fixed right-3 top-3 z-[60] rounded-full border border-white/15 bg-black/50 px-3 py-2 text-xs font-medium text-white/80 backdrop-blur hover:text-white"
          >
            ✕ Salir
          </button>
        )}

        {openPlanet && (
          createPortal(
            <InfoModal
              selected={selectedPlanet}
              isMobile={isMobile}
              accent={accent}
              onClose={() => setOpenPlanet(null)}
              onNavigate={navigateBody}
              modalScrollRef={modalScrollRef}
            />,
            document.body
          )
        )}
      </div>

      <section className="mt-4 grid min-w-0 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" aria-label="Recorrido guiado del sistema solar">
        <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] p-4 sm:p-5">
          <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-cyan-300/[0.07] blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-cyan-200/65">
              Parada {String(tourIndex + 1).padStart(2, "0")} <span className="text-white/30">/ {String(TOUR_BODIES.length).padStart(2, "0")}</span>
              </div>
              <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{activeBody.name}</h2>
              <p className="mt-0.5 text-xs text-white/45">{activeBody.type}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpenPlanet(activeBody.name)}
              className="shrink-0 rounded-full border border-cyan-200/20 bg-cyan-200/[0.08] px-3 py-2 text-[10px] font-semibold text-cyan-100 transition hover:border-cyan-100/50 hover:bg-cyan-200/[0.14] sm:text-xs"
            >
              Ver ficha <span aria-hidden="true">↗</span>
            </button>
          </div>
          <p className="relative mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/80">
            {activeBody.fact}
          </p>
          <div className="relative mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.08] pt-3 text-[10px] text-white/50 sm:text-xs">
            <span><strong className="font-medium text-white/80">{activeBody.diam}</strong> diámetro</span>
            {activeBody.distSol !== "—" && <span><strong className="font-medium text-white/80">{activeBody.distSol}</strong> del Sol</span>}
            <span><strong className="font-medium text-white/80">{activeBody.temp.split(" (")[0]}</strong> temperatura</span>
          </div>
        </article>

        <div className="min-w-0 rounded-2xl border border-white/10 bg-slate-950/45 p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <div>
              <h2 className="text-xs font-semibold tracking-wide text-white/85">Recorrido del sistema</h2>
              <p className="mt-0.5 text-[9px] text-white/40">Elegí una parada para continuar</p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Parada anterior"
                onClick={() => selectTourStop(tourIndex - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-sm text-white/70 transition hover:bg-white/10"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Siguiente parada"
                onClick={() => selectTourStop(tourIndex + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-sm text-white/70 transition hover:bg-white/10"
              >
                ›
              </button>
            </div>
          </div>
          <div className="mx-auto grid w-fit max-w-full grid-cols-5 justify-items-center gap-1.5 pb-1 sm:grid-cols-10">
            {TOUR_BODIES.map((body, index) => (
              <button
                key={body.name}
                type="button"
                aria-label={`Ir a ${body.name}`}
                aria-current={tourIndex === index ? "step" : undefined}
                onClick={() => selectTourStop(index)}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border px-1.5 text-[9px] font-semibold transition-all ${
                  tourIndex === index
                    ? "border-cyan-200/40 bg-cyan-200/15 text-cyan-100 shadow-[0_0_18px_rgba(103,232,249,0.08)]"
                    : "border-white/[0.07] bg-white/[0.025] text-white/45 hover:border-white/20 hover:text-white/80"
                }`}
              >
                {index === 0 ? "☼" : body.name.slice(0, 3)}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[9px] text-white/30">
            <span>Del Sol hacia los confines</span>
            <span>{String(tourIndex + 1).padStart(2, "0")} / {String(TOUR_BODIES.length).padStart(2, "0")}</span>
          </div>
        </div>
      </section>
    </section>
  );
}
