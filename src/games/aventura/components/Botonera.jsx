/* eslint-disable react/prop-types */

function Botonera({ selected, finished, score, onAdvance, laneColor, laneGlow }) {
  if (!selected) {
    return (
      <div className="pointer-events-auto rounded-full bg-black/45 backdrop-blur px-4 py-2 text-xs text-white/80 border border-white/10">
        Tocá un sendero para empezar
      </div>
    );
  }

  const miniBtn =
    "grid h-10 w-10 place-items-center rounded-full text-sm bg-white/5 border border-white/10 text-white/40 cursor-not-allowed";

  return (
    <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur px-1.5 py-1.5 border border-white/10 shadow-lg shadow-black/40">
      <button disabled className={miniBtn} title="Próximamente" aria-label="Pista">
        💡
      </button>
      <button
        onClick={onAdvance}
        disabled={finished}
        className="h-10 rounded-full px-6 text-sm font-bold text-black transition-transform active:scale-95 disabled:opacity-40"
        style={{ background: laneColor, boxShadow: `0 4px 18px ${laneGlow}` }}
      >
        {finished ? "Completado ✓" : "Avanzar ▶"}
      </button>
      <button disabled className={miniBtn} title="Próximamente" aria-label="Saltar">
        ⏭️
      </button>
      <div className="flex h-10 items-center gap-1 rounded-full bg-white/5 border border-white/10 px-3 text-xs font-bold text-white/80">
        <span className="text-amber-300">⭐</span>
        {score}
      </div>
    </div>
  );
}

export default Botonera;
