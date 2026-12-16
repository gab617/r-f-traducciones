import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { SOLAR_BODIES } from "./data/planets.js";
import { SUN_DATA } from "./data/sun.js";
import {
  NAVIGABLE_ASTROS,
  SOLAR_SYSTEM_INFO_BY_ID,
  SOLAR_SYSTEM_INFO_OBJECTS,
} from "./data/solarSystemObjects.js";
import { InfoModal } from "./components/InfoModal.jsx";

const TOUR_BODIES = [SUN_DATA, ...SOLAR_BODIES];

export function SolarSystem() {
  const [openBody, setOpenBody] = useState(null);
  const [tourIndex, setTourIndex] = useState(0);
  const [animating, setAnimating] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(0.6);
  const [fullscreen, setFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [isLandscape, setIsLandscape] = useState(
    () => window.innerWidth > window.innerHeight
  );
  const [SolarSystem3DView, setSolarSystem3DView] = useState(null);
  const [threeLoading, setThreeLoading] = useState(false);
  const [threeLoadError, setThreeLoadError] = useState(false);
  const [focusedAstroId, setFocusedAstroId] = useState(null);
  const [focusRequest, setFocusRequest] = useState({
    bodyId: null,
    sequence: 0,
  });

  const containerRef = useRef(null);
  const modalScrollRef = useRef(null);

  const activeBody = TOUR_BODIES[tourIndex];
  const focusedAstro = NAVIGABLE_ASTROS.find(
    (body) => body.id === focusedAstroId || body.name === focusedAstroId
  );
  const navigatorLabel = focusedAstro?.name || "Elegí un astro";
  const selectedBody =
    SOLAR_SYSTEM_INFO_BY_ID.get(openBody) ||
    SOLAR_SYSTEM_INFO_OBJECTS.find((body) => body.name === openBody);
  const accent = selectedBody?.accent || {
    handle: "bg-white/25",
    headerBg: "bg-white/5",
    border: "border-white/5",
    text: "text-white",
    badge: "bg-white/10 text-white/60",
    bg: "from-gray-900 via-gray-900/98 to-gray-800/90",
  };

  const loadThreeD = useCallback(async () => {
    setThreeLoadError(false);
    setThreeLoading(true);
    try {
      const { SolarSystem3D } = await import("./SolarSystem3D.jsx");
      setSolarSystem3DView(() => SolarSystem3D);
    } catch {
      setThreeLoadError(true);
    } finally {
      setThreeLoading(false);
    }
  }, []);

  useEffect(() => {
    loadThreeD();
  }, [loadThreeD]);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const orientationQuery = window.matchMedia("(orientation: landscape)");
    const onMobileChange = (event) => setIsMobile(event.matches);
    const onOrientationChange = (event) => setIsLandscape(event.matches);
    mobileQuery.addEventListener("change", onMobileChange);
    orientationQuery.addEventListener("change", onOrientationChange);
    return () => {
      mobileQuery.removeEventListener("change", onMobileChange);
      orientationQuery.removeEventListener("change", onOrientationChange);
    };
  }, []);

  useEffect(() => {
    const handler = () => {
      const active = Boolean(document.fullscreenElement);
      setFullscreen(active);
      if (!active) {
        try {
          screen.orientation?.unlock?.();
        } catch {
          // orientation unlock not supported
        }
      }
    };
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
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
        // Prefer landscape in fullscreen to avoid vertical stretching on phones.
        try {
          await screen.orientation?.lock?.("landscape");
        } catch {
          // orientation lock unsupported/blocked; fullscreen still works
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API is not available in every browser context.
    }
  }, []);

  const navigateBody = useCallback(
    (direction) => {
      const index = SOLAR_SYSTEM_INFO_OBJECTS.findIndex(
        (body) => body.id === openBody || body.name === openBody
      );
      if (index === -1) return;
      const next =
        (index + direction + SOLAR_SYSTEM_INFO_OBJECTS.length) %
        SOLAR_SYSTEM_INFO_OBJECTS.length;
      const nextBody = SOLAR_SYSTEM_INFO_OBJECTS[next];
      setOpenBody(nextBody.id || nextBody.name);
      const tourStop = TOUR_BODIES.findIndex(
        (body) => body.name === nextBody.name
      );
      if (tourStop !== -1) setTourIndex(tourStop);
      if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;
    },
    [openBody]
  );

  useEffect(() => {
    const handler = (event) => {
      if (openBody && event.key === "Escape") setOpenBody(null);
      else if (openBody && event.key === "ArrowLeft") navigateBody(-1);
      else if (openBody && event.key === "ArrowRight") navigateBody(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openBody, navigateBody]);

  const updateTourForBody = (body) => {
    const tourTarget = body.parentName || body.name;
    const tourStop = TOUR_BODIES.findIndex(
      (candidate) => candidate.name === tourTarget
    );
    if (tourStop !== -1) setTourIndex(tourStop);
  };

  const focusAstroById = (bodyId) => {
    const body = NAVIGABLE_ASTROS.find(
      (candidate) => candidate.id === bodyId || candidate.name === bodyId
    );
    if (!body) return;

    const id = body.id || body.name;
    setOpenBody(null);
    setFocusedAstroId(id);
    updateTourForBody(body);
    setFocusRequest((previous) => ({
      bodyId: id,
      sequence: previous.sequence + 1,
    }));
  };

  const selectTourStop = useCallback((index) => {
    const next = (index + TOUR_BODIES.length) % TOUR_BODIES.length;
    const body = TOUR_BODIES[next];
    const id = body.id || body.name;
    setTourIndex(next);
    setOpenBody(null);
    setFocusedAstroId(id);
    setFocusRequest((previous) => ({
      bodyId: id,
      sequence: previous.sequence + 1,
    }));
  }, []);

  const navigateAstro = (direction) => {
    const currentIndex = NAVIGABLE_ASTROS.findIndex(
      (body) => body.id === focusedAstroId || body.name === focusedAstroId
    );
    const startIndex =
      currentIndex === -1 ? (direction > 0 ? -1 : 0) : currentIndex;
    const nextIndex =
      (startIndex + direction + NAVIGABLE_ASTROS.length) %
      NAVIGABLE_ASTROS.length;
    const next = NAVIGABLE_ASTROS[nextIndex];
    focusAstroById(next.id || next.name);
  };

  const navigateToEarth = () => focusAstroById("tierra");

  const handleThreeDimensionalBodyFocus = (bodyId) => {
    const body =
      SOLAR_SYSTEM_INFO_BY_ID.get(bodyId) ||
      SOLAR_SYSTEM_INFO_OBJECTS.find((candidate) => candidate.name === bodyId);
    if (!body) return;
    setFocusedAstroId(body.id || body.name);
    updateTourForBody(body);
  };

  const handleThreeDimensionalBodySelect = (requestedBodyId) => {
    const body =
      SOLAR_SYSTEM_INFO_BY_ID.get(requestedBodyId) ||
      SOLAR_SYSTEM_INFO_OBJECTS.find(
        (candidate) => candidate.name === requestedBodyId
      );
    if (!body) return;

    const selectedBodyId = body.id || body.name;
    setOpenBody(selectedBodyId);
    setFocusedAstroId(selectedBodyId);
    updateTourForBody(body);
    if (
      NAVIGABLE_ASTROS.some(
        (candidate) => (candidate.id || candidate.name) === selectedBodyId
      ) &&
      focusedAstroId !== selectedBodyId
    ) {
      setFocusRequest((previous) => ({
        bodyId: selectedBodyId,
        sequence: previous.sequence + 1,
      }));
    }
  };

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
            Explorá los ocho planetas, planetas enanos, lunas y otros cuerpos
            menores. Elegí un astro para descubrirlo.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:min-w-[280px]">
          {[
            ["01", "estrella"],
            ["08", "planetas"],
            ["4.600", "millones de años"],
          ].map(([value, label]) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-center backdrop-blur"
            >
              <div className="font-mono text-lg font-semibold text-white sm:text-xl">
                {value}
              </div>
              <div className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-400 sm:text-[10px]">
                {label}
              </div>
            </div>
          ))}
        </div>
      </header>

      <div className="mb-3 flex">
        <div className={`${fullscreen ? "hidden" : "flex"} min-w-0 items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/60 p-1`}>
          <button
            type="button"
            aria-label="Astro anterior"
            onClick={() => navigateAstro(-1)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-white/70 transition hover:bg-white/10"
          >
            ‹
          </button>
          <span
            aria-live="polite"
            className="min-w-[4.5rem] truncate px-1 text-center text-xs font-semibold text-white/85"
          >
            {navigatorLabel}
          </span>
          <button
            type="button"
            aria-label="Centrar en la Tierra"
            onClick={navigateToEarth}
            className="shrink-0 rounded-full border border-emerald-200/20 bg-emerald-200/[0.08] px-2.5 py-1.5 text-[10px] font-semibold text-emerald-100 transition hover:bg-emerald-200/[0.15] sm:px-3 sm:text-xs"
          >
            🌍 <span className="hidden sm:inline">Tierra</span>
          </button>
          <button
            type="button"
            aria-label="Siguiente astro"
            onClick={() => navigateAstro(1)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-white/70 transition hover:bg-white/10"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className={`relative isolate overflow-hidden border border-white/10 bg-[#030816] shadow-[0_24px_80px_rgba(0,0,0,0.45)] ${
          fullscreen
            ? "h-[100dvh] min-h-[100dvh] w-full rounded-none"
            : "h-[min(58vh,720px)] min-h-[350px] rounded-[26px] sm:min-h-[370px]"
        }`}
      >
        {threeLoading && (
          <div
            className="absolute inset-0 grid place-items-center text-sm text-white/70"
            role="status"
          >
            Cargando escena 3D…
          </div>
        )}
        {SolarSystem3DView && (
          <SolarSystem3DView
            animating={animating}
            speedMultiplier={speedMultiplier}
            fullscreen={fullscreen}
            isMobile={isMobile}
            modalOpen={Boolean(openBody)}
            focusRequest={focusRequest}
            onToggleAnim={() => setAnimating((previous) => !previous)}
            onSpeedChange={setSpeedMultiplier}
            onToggleFullscreen={toggleFullscreen}
            onFocusBody={handleThreeDimensionalBodyFocus}
            onSelectBody={handleThreeDimensionalBodySelect}
          />
        )}
        {threeLoadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-sm text-white/75">No se pudo cargar la escena 3D.</p>
            <button
              type="button"
              onClick={loadThreeD}
              className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Reintentar
            </button>
          </div>
        )}

        {fullscreen && (
          <div className="absolute left-2 top-3 z-40 flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/75 p-1 shadow-lg backdrop-blur-md sm:left-4">
            <button
              type="button"
              aria-label="Astro anterior"
              onClick={() => navigateAstro(-1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg text-white/70 transition hover:bg-white/10"
            >
              ‹
            </button>
            <span
              aria-live="polite"
              className="min-w-[3.5rem] max-w-[8rem] truncate px-1 text-center text-[10px] font-semibold text-white/85"
            >
              {navigatorLabel}
            </span>
            <button
              type="button"
              aria-label="Centrar en la Tierra"
              onClick={navigateToEarth}
              className="shrink-0 rounded-full border border-emerald-200/20 bg-emerald-200/[0.08] px-2 py-1 text-[10px] font-semibold text-emerald-100 transition hover:bg-emerald-200/[0.15]"
            >
              🌍 Tierra
            </button>
            <button
              type="button"
              aria-label="Siguiente astro"
              onClick={() => navigateAstro(1)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg text-white/70 transition hover:bg-white/10"
            >
              ›
            </button>
          </div>
        )}

        {openBody && selectedBody &&
          createPortal(
            <InfoModal
              selected={selectedBody}
              isMobile={isMobile}
              accent={accent}
              onClose={() => setOpenBody(null)}
              onNavigate={navigateBody}
              modalScrollRef={modalScrollRef}
              contained={Boolean(fullscreen && containerRef.current)}
              wide={Boolean(fullscreen && isLandscape)}
            />,
            fullscreen && containerRef.current ? containerRef.current : document.body
          )}
      </div>

      <section
        className="mt-4 grid min-w-0 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]"
        aria-label="Recorrido guiado del sistema solar"
      >
        <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] p-4 sm:p-5">
          <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-cyan-300/[0.07] blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-cyan-200/65">
                Parada {String(tourIndex + 1).padStart(2, "0")}{" "}
                <span className="text-white/30">
                  / {String(TOUR_BODIES.length).padStart(2, "0")}
                </span>
              </div>
              <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                {activeBody.name}
              </h2>
              <p className="mt-0.5 text-xs text-white/45">{activeBody.type}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOpenBody(activeBody.name)}
                className="rounded-full border border-cyan-200/20 bg-cyan-200/[0.08] px-2.5 py-2 text-[10px] font-semibold text-cyan-100 transition hover:border-cyan-100/50 hover:bg-cyan-200/[0.14] sm:px-3 sm:text-xs"
              >
                Ver ficha <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
          <p className="relative mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/80">
            {activeBody.fact}
          </p>
          <div className="relative mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.08] pt-3 text-[10px] text-white/50 sm:text-xs">
            <span>
              <strong className="font-medium text-white/80">{activeBody.diam}</strong>{" "}
              diámetro
            </span>
            {activeBody.distSol !== "—" && (
              <span>
                <strong className="font-medium text-white/80">
                  {activeBody.distSol}
                </strong>{" "}
                del Sol
              </span>
            )}
            <span>
              <strong className="font-medium text-white/80">
                {activeBody.temp.split(" (")[0]}
              </strong>{" "}
              temperatura
            </span>
          </div>
        </article>

        <div className="min-w-0 rounded-2xl border border-white/10 bg-slate-950/45 p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <div>
              <h2 className="text-xs font-semibold tracking-wide text-white/85">
                Recorrido del sistema
              </h2>
              <p className="mt-0.5 text-[9px] text-white/40">
                Elegí una parada para continuar
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Astro anterior"
                onClick={() => navigateAstro(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-sm text-white/70 transition hover:bg-white/10"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Siguiente astro"
                onClick={() => navigateAstro(1)}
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
                aria-label={`Ir a ${body.name}${body.category === "dwarfPlanet" ? ", planeta enano" : ""}`}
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
            <span>
              {String(tourIndex + 1).padStart(2, "0")} /{" "}
              {String(TOUR_BODIES.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </section>
    </section>
  );
}
