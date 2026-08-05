/* eslint-disable react/prop-types */

function VictoryScreen({ open, style, score, lives, trail, lanes, nNodes, onViewMap, onResetRun, onResetAll }) {
  if (!open) return null;

  const usedLaneIds = [...new Set(trail.filter(Boolean))];
  const usedLanes = usedLaneIds
    .map((id) => lanes.find((l) => l.id === id))
    .filter(Boolean);

  const modeBadge = style === "libre" ? "🛡️ Aventura Libre" : "🌍 Aventura Global";

  const baseBtn =
    "w-full rounded-xl px-4 py-3 text-sm font-bold transition-all active:scale-[0.98] border";

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#141b3d] p-5 text-center">
        <div className="text-4xl mb-1">🎉</div>
        <p className="font-extrabold text-white text-lg leading-tight">¡Meta alcanzada!</p>
        <p className="text-xs text-white/60 mt-1">
          Recorriste las {nNodes} paradas del camino
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-white/5 border border-white/10 py-2.5">
            <div className="text-xl font-extrabold text-amber-300">{score}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">⭐ score</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 py-2.5">
            <div className="text-xl font-extrabold text-rose-300">{lives}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">❤️ vidas</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 py-2.5">
            <div className="text-xl font-extrabold text-emerald-300">{usedLaneIds.length}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">🛤️ caminos</div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {usedLanes.map((l) => (
            <span
              key={l.id}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold text-white"
              style={{ borderColor: `${l.color}66`, background: `${l.color}22` }}
            >
              <span>{l.emoji}</span>
              {l.short}
            </span>
          ))}
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
            Recorrido
          </p>
          <div className="flex gap-1">
            {Array.from({ length: nNodes }, (_, i) => {
              const l = lanes.find((x) => x.id === trail[i]);
              return (
                <span
                  key={i}
                  className="h-2.5 flex-1 rounded-full aventura-node-fill"
                  style={{
                    background: l ? l.color : "rgba(255,255,255,0.10)",
                    boxShadow: l ? `0 0 8px ${l.color}aa` : "none",
                    animationDelay: `${i * 130}ms`,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="mt-4 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-[11px] font-bold text-white/70">
          {modeBadge}
        </div>

        <div className="mt-4 grid gap-2">
          <button
            onClick={onViewMap}
            className={`${baseBtn} border-sky-400/40 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30`}
          >
            🗺️ Ver mapa terminado
            <span className="block text-[10px] font-normal text-sky-100/60 mt-0.5">
              Mirá el recorrido completo sobre el tablero
            </span>
          </button>
          <button
            onClick={onResetRun}
            className={`${baseBtn} border-white/10 bg-white/5 text-white/90 hover:bg-white/10`}
          >
            ↻ Volver a recorrer
            <span className="block text-[10px] font-normal text-white/50 mt-0.5">
              Arranca de la parada 1 con el mismo estilo
            </span>
          </button>
          <button
            onClick={onResetAll}
            className={`${baseBtn} border-emerald-400/40 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30`}
          >
            🎮 Nueva aventura
            <span className="block text-[10px] font-normal text-emerald-100/60 mt-0.5">
              Elegí otro estilo de juego desde el inicio
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default VictoryScreen;
