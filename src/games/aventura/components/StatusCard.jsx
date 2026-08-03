/* eslint-disable react/prop-types */

function StatusCard({ selected, progress, total, finished, lives, maxLives }) {
  return (
    <div className="pointer-events-auto rounded-xl bg-black/50 backdrop-blur px-3 py-2 border border-white/10">
      {selected ? (
        finished ? (
          <div className="flex items-center gap-2">
            <span className="text-base leading-none">🏆</span>
            <div>
              <div className="text-xs font-bold text-yellow-300">¡Camino completado!</div>
              <div className="text-[10px] text-yellow-200/70">
                {selected.short} · {total}/{total}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-base leading-none">{selected.emoji}</span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs font-bold text-white">{selected.category}</span>
                <span className="text-[10px] text-white/60">
                  {progress}/{total}
                </span>
              </div>
              <div className="w-24 h-1.5 bg-white/15 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(progress / total) * 100}%`, background: selected.color }}
                />
              </div>
            </div>
            <div className="flex items-center gap-0.5 ml-1">
              {Array.from({ length: maxLives }).map((_, i) => (
                <span
                  key={i}
                  className={`text-[11px] leading-none transition-all duration-300 ${
                    i < lives ? "" : "opacity-25 grayscale scale-75"
                  }`}
                >
                  ❤️
                </span>
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="text-xs text-white/80 font-medium">Elegí un camino 👇</div>
      )}
    </div>
  );
}

export default StatusCard;
