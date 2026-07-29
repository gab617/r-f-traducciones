export function Controls({ fullscreen, animating, speedMultiplier, onCentrar, onZoomIn, onZoomOut, onSpeedChange, onToggleAnim, onToggleFullscreen }) {
  const btn = fullscreen
    ? "px-3 py-1.5 text-xs bg-white/10 text-white/60 hover:bg-white/20 hover:text-white/80 border border-white/10"
    : "px-3 py-2 text-xs bg-white/15 text-white/80 hover:bg-white/25 border border-white/15 shadow-md shadow-black/30";

  return (
    <div className={`relative z-20 pointer-events-none transition-all duration-500 ${fullscreen ? "p-2" : "p-4"}`}>
      <div className={`text-center mb-4 pointer-events-auto transition-opacity duration-500 ${fullscreen ? "opacity-0 h-0 overflow-hidden" : "opacity-100"}`}>
        <h2 className="text-2xl font-bold text-white/90 drop-shadow-lg">
          Sistema Solar
        </h2>
        <p className="text-xs text-white/50 drop-shadow">
          Arrastrá para mover la vista • Tocá un planeta • Viaje: Sol se mueve
        </p>
      </div>
      <div className={`pointer-events-auto transition-all duration-500 ${fullscreen ? "fixed right-2 bottom-2 flex flex-col gap-2 opacity-70 hover:opacity-100" : "flex flex-wrap justify-center items-center gap-2 opacity-100"}`}>
        <button onClick={onCentrar} className={`rounded-full font-semibold transition-all active:scale-95 ${btn}`}>
          ⟲ Centrar
        </button>
        <button onClick={onZoomIn} className={`rounded-full font-semibold transition-all active:scale-95 ${btn}`}>
          ＋
        </button>
        <button onClick={onZoomOut} className={`rounded-full font-semibold transition-all active:scale-95 ${btn}`}>
          −
        </button>
        <div className={`flex items-center gap-1.5 ${fullscreen ? "" : "ml-1"}`}>
          <span className={`${fullscreen ? "text-[10px]" : "text-xs"} text-white/50`}>🐢</span>
          <input
            type="range"
            min="0.25"
            max="10"
            step="0.25"
            value={speedMultiplier}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className={`${fullscreen ? "w-16 h-3" : "w-24 h-4"} accent-amber-400 bg-white/10 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:shadow-md
              [&::-webkit-slider-thumb]:shadow-black/50 [&::-webkit-slider-thumb]:cursor-pointer
              [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-amber-400 [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:cursor-pointer`}
          />
          <span className={`${fullscreen ? "text-[10px]" : "text-xs"} text-white/60 font-mono tabular-nums min-w-[3.5ch] text-center`}>
            {speedMultiplier.toFixed(1)}×
          </span>
          <span className={`${fullscreen ? "text-[10px]" : "text-xs"} text-white/50`}>🐇</span>
        </div>
        <button
          onClick={onToggleAnim}
          className={`rounded-full font-bold tracking-wide shadow-lg transition-all duration-300 active:scale-95 ${fullscreen ? "px-3 py-1.5 text-xs" : "px-5 py-2 text-sm"} ${
            animating
              ? "bg-red-600/80 text-white hover:bg-red-500 shadow-red-600/30"
              : "bg-white/15 text-white/90 hover:bg-white/25 border border-white/15 shadow-md shadow-black/30"
          }`}
        >
          {animating ? "⏹ Detener" : "▶ Viaje"}
        </button>
        {animating && (
          <button onClick={onToggleFullscreen} className={`rounded-full font-semibold transition-all active:scale-95 ${btn}`}>
            ⛶
          </button>
        )}
      </div>
    </div>
  );
}
