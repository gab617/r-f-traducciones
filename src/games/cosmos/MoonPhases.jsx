import { useCallback, useEffect, useRef, useState } from "react";
import { LUNAR_CYCLE_DAYS, MOON_PHASES } from "./data/moonPhases.js";
import { MoonPhaseSVG } from "./components/MoonPhaseSVG.jsx";

const PHASE_STEP = LUNAR_CYCLE_DAYS / MOON_PHASES.length;
const TWEEN_MS = 450;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function MoonPhases() {
  const [day, setDay] = useState(LUNAR_CYCLE_DAYS / 2);
  const dayRef = useRef(day);
  const rafRef = useRef(null);

  const cancelTween = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  const setDayNow = useCallback(
    (value) => {
      cancelTween();
      dayRef.current = value;
      setDay(value);
    },
    [cancelTween]
  );

  const animateTo = useCallback(
    (targetAbs) => {
      cancelTween();
      const start = dayRef.current;
      let end = targetAbs;
      while (end - start > LUNAR_CYCLE_DAYS / 2) end -= LUNAR_CYCLE_DAYS;
      while (start - end > LUNAR_CYCLE_DAYS / 2) end += LUNAR_CYCLE_DAYS;
      if (start === end) return;
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min((now - t0) / TWEEN_MS, 1);
        const raw = start + (end - start) * easeInOutCubic(t);
        const value = ((raw % LUNAR_CYCLE_DAYS) + LUNAR_CYCLE_DAYS) % LUNAR_CYCLE_DAYS;
        dayRef.current = value;
        setDay(value);
        if (t < 1) rafRef.current = requestAnimationFrame(step);
        else rafRef.current = null;
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [cancelTween]
  );

  useEffect(() => () => cancelTween(), [cancelTween]);

  const phase = MOON_PHASES[Math.round((day / LUNAR_CYCLE_DAYS) * MOON_PHASES.length) % MOON_PHASES.length];
  const illum = Math.round(((1 - Math.cos((day / LUNAR_CYCLE_DAYS) * 2 * Math.PI)) / 2) * 100);

  const move = (dir) => animateTo(dayRef.current + dir * PHASE_STEP);

  return (
    <div className="relative w-full min-h-[90vh] overflow-hidden select-none">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/nightsky.jpg)" }} />
      <div className="absolute inset-0 bg-black/45" />

      <div className="relative z-10 flex flex-col items-center px-4 pt-6 sm:pt-20 pb-12 sm:pb-16 gap-3 sm:gap-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">Fases de la Luna</h2>
          <p className="text-xs text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
            El ciclo dura 29,5 días • Arrastrá el control o tocá una fase
          </p>
        </div>

        <MoonPhaseSVG day={day} size={240} />

        <div className="w-full max-w-xs sm:max-w-sm text-center bg-black/45 backdrop-blur-md rounded-2xl border border-white/10 px-5 py-3 sm:px-6 sm:py-4 shadow-lg shadow-black/40">
          <div key={phase.id} className="animate-[phase-in_0.2s_ease-out]">
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              {phase.emoji} {phase.nameEs}
            </h3>
            <p className="text-sm text-white/85">{phase.nameEn}</p>
            <p className="text-xs text-white/80 mt-1 max-w-xs min-h-[2rem] sm:min-h-[2.5rem] flex items-center justify-center leading-relaxed mx-auto">
              {phase.desc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-white/90 text-sm font-semibold bg-black/45 backdrop-blur-md rounded-full px-5 py-1.5 sm:py-2 border border-white/10">
          <span>{illum}% iluminada</span>
          <span className="text-white/50">•</span>
          <span>
            Día {day.toFixed(1)} de {LUNAR_CYCLE_DAYS.toFixed(1)}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full max-w-md">
          <button
            onClick={() => move(-1)}
            className="rounded-full bg-white/10 hover:bg-white/20 text-white text-lg sm:text-xl w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center transition-colors"
          >
            ‹
          </button>
          <input
            type="range"
            min="0"
            max={LUNAR_CYCLE_DAYS}
            step="0.1"
            value={day}
            onPointerDown={cancelTween}
            onChange={(e) => setDayNow(Number(e.target.value))}
            className="flex-1 h-4 accent-amber-400 bg-white/10 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-gradient-to-b [&::-webkit-slider-thumb]:from-amber-300 [&::-webkit-slider-thumb]:to-amber-500
              [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:shadow-black/50 [&::-webkit-slider-thumb]:cursor-pointer
              [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-amber-200/50
              [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:sm:w-3.5 [&::-webkit-slider-thumb]:sm:h-3.5
              [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:sm:w-3.5 [&::-moz-range-thumb]:sm:h-3.5
              [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-gradient-to-b [&::-moz-range-thumb]:from-amber-300 [&::-moz-range-thumb]:to-amber-500
              [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:cursor-pointer
              [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/10"
          />
          <button
            onClick={() => move(1)}
            className="rounded-full bg-white/10 hover:bg-white/20 text-white text-lg sm:text-xl w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center transition-colors"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-md">
          {MOON_PHASES.map((p) => (
            <button
              key={p.id}
              onClick={() => animateTo(p.day)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all duration-200 ${
                phase.id === p.id
                  ? "border-yellow-400/60 bg-white/10 shadow-lg shadow-yellow-500/10"
                  : "border-white/10 bg-white/10 hover:bg-white/15"
              }`}
            >
              <MoonPhaseSVG day={p.day} size={44} />
              <span className="text-[9px] text-white/85 text-center leading-tight">{p.nameEs}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
