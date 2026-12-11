import { useState } from "react";

export function Controls({ fullscreen, animating, speedMultiplier, controlsOpacity = 0.7, onControlsActive, isMobile, onCentrar, onZoomIn, onZoomOut, onSpeedChange, onToggleAnim, onToggleFullscreen }) {
  const [hovered, setHovered] = useState(false);

  const group = fullscreen
    ? "fixed right-0 bottom-2 flex flex-col pr-2 transition-all duration-500"
    : isMobile
      ? "w-full flex-nowrap justify-between gap-1 rounded-2xl border border-white/10 bg-slate-950/65 px-2 py-1.5 shadow-xl shadow-black/20 backdrop-blur-md"
    : "flex flex-wrap justify-center items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/60 p-1.5 opacity-100 shadow-xl shadow-black/20 backdrop-blur-md";

  const compact = fullscreen && isMobile;

  const groupGap = compact ? "gap-1" : fullscreen ? "gap-1.5" : "";

  const btnBase = fullscreen
    ? "bg-gradient-to-b from-white/15 to-white/5 text-white/70 border border-white/10 shadow-sm"
    : "bg-gradient-to-b from-white/15 to-white/5 text-white/80 hover:from-white/25 hover:to-white/10 border border-white/15 shadow-md shadow-black/30";

  return (
    <div className={`absolute z-30 pointer-events-none transition-all duration-500 ${
      fullscreen ? "inset-0 p-2" : isMobile ? "left-2 right-2 top-2 p-1" : "right-2 top-2 p-1 sm:right-4 sm:top-4"
    }`}>
      <div
        className={`pointer-events-auto transition-all duration-500 ${group} ${groupGap} flex items-end`}
        style={{ opacity: fullscreen ? (hovered ? 1 : controlsOpacity) : undefined }}
        onPointerDown={(e) => { e.stopPropagation(); onControlsActive?.(); }}
        onTouchStart={(e) => { e.stopPropagation(); onControlsActive?.(); }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <button onClick={onCentrar}
          className={`rounded-full font-semibold transition-all active:scale-90 hover:scale-105
            ${fullscreen ? "w-7 h-7 flex items-center justify-center text-[10px]" : isMobile ? "w-8 h-8 flex items-center justify-center text-xs" : "px-3 py-2 text-xs"} ${btnBase}`}>
          ⟲{!fullscreen && <span className="hidden sm:inline ml-1">Centrar</span>}
        </button>
        <button onClick={onZoomIn}
          className={`rounded-full font-semibold transition-all active:scale-90 hover:scale-105
            flex items-center justify-center ${fullscreen ? "w-7 h-7 text-[11px]" : "w-8 h-8 text-sm"} ${btnBase}`}>
          ＋
        </button>
        <button onClick={onZoomOut}
          className={`rounded-full font-semibold transition-all active:scale-90 hover:scale-105
            flex items-center justify-center ${fullscreen ? "w-7 h-7 text-[11px]" : "w-8 h-8 text-sm"} ${btnBase}`}>
          −
        </button>
        <div className={`flex items-center ${compact || isMobile ? "gap-1" : "gap-1.5"} ${fullscreen ? "w-full" : isMobile ? "min-w-0 flex-1 justify-center" : ""}`}>
          <span className={`drop-shadow ${compact ? "text-[8px]" : fullscreen ? "text-[9px]" : "text-[11px]"} ${isMobile && !fullscreen ? "hidden" : "text-white/40"}`}>🐢</span>
          <input
            type="range"
            min="0.25"
            max="10"
            step="0.25"
            value={speedMultiplier}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className={`${compact ? "flex-1 h-2.5" : fullscreen ? "flex-1 h-3" : isMobile ? "w-14 h-4" : "w-24 h-4"} accent-amber-400 bg-white/10 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-gradient-to-b [&::-webkit-slider-thumb]:from-amber-300 [&::-webkit-slider-thumb]:to-amber-500
              [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:shadow-black/50 [&::-webkit-slider-thumb]:cursor-pointer
              [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-amber-200/50
              ${compact
                ? "[&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-moz-range-thumb]:w-2 [&::-moz-range-thumb]:h-2"
                : fullscreen
                  ? "[&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:h-2.5"
                  : isMobile
                    ? "[&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3"
                    : "[&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:h-3.5"}
              [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-gradient-to-b [&::-moz-range-thumb]:from-amber-300 [&::-moz-range-thumb]:to-amber-500
              [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:cursor-pointer
              [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/10`}
          />
          <span className={`${compact ? "text-[8px] w-[3ch]" : fullscreen ? "text-[9px] w-[3.5ch]" : isMobile ? "text-[9px] w-[3ch]" : "text-[11px] w-[4ch]"} text-white/60 font-mono tabular-nums text-center drop-shadow`}>
            {speedMultiplier.toFixed(1)}×
          </span>
          <span className={`drop-shadow ${compact ? "text-[8px]" : fullscreen ? "text-[9px]" : "text-[11px]"} ${isMobile && !fullscreen ? "hidden" : "text-white/40"}`}>🐇</span>
        </div>
        {fullscreen ? (
          <button onClick={onToggleAnim}
            className={`rounded-full font-bold transition-all duration-300 active:scale-90 hover:scale-105
              w-7 h-7 flex items-center justify-center text-[11px] shadow-sm ${
              animating
                ? "bg-gradient-to-b from-red-500 to-red-700 text-white border border-red-400/30"
                : btnBase
            }`}>
            {animating ? "⏹" : "▶"}
          </button>
        ) : (
          <button onClick={onToggleAnim}
            className={`rounded-full font-bold tracking-wide transition-all duration-300
              active:scale-90 hover:scale-105 ${isMobile ? "w-8 h-8 p-0 flex items-center justify-center text-[11px]" : "px-4 py-2 text-xs"} shadow-lg ${
              animating
                ? "bg-gradient-to-b from-red-500 to-red-700 text-white hover:from-red-400 hover:to-red-600 shadow-red-600/30 border border-red-400/30"
                : btnBase
            }`}>
            <span className="drop-shadow-sm">{isMobile ? (animating ? "⏹" : "▶") : animating ? "⏹ Detener" : "▶ Viaje"}</span>
          </button>
        )}
        {animating && (
          <button onClick={onToggleFullscreen}
            className={`rounded-full font-semibold transition-all active:scale-90 hover:scale-105
              flex items-center justify-center ${fullscreen ? "w-7 h-7 text-[11px]" : "w-8 h-8 text-sm"} ${btnBase}`}>
            ⛶
          </button>
        )}
      </div>
    </div>
  );
}
