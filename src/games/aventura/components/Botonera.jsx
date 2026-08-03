/* eslint-disable react/prop-types */

function Botonera({ selected, finished, score, onAdvance, laneColor, laneGlow }) {
  if (!selected) {
    return (
      <div className="pointer-events-auto rounded-full bg-black/45 backdrop-blur px-4 py-2 text-xs text-white/80 border border-white/10">
        Tocá un sendero para empezar
      </div>
    );
  }

  const ghost =
    "px-3 py-2.5 rounded-xl text-xs font-bold text-white/40 bg-white/5 border border-white/10 cursor-not-allowed";

  return (
    <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-black/50 backdrop-blur px-2.5 py-1.5 border border-white/10 shadow-lg shadow-black/40">
      <button disabled className={ghost} title="Próximamente">
        💡 Pista
      </button>
      <button
        onClick={onAdvance}
        disabled={finished}
        className="px-6 py-2.5 rounded-xl text-sm font-bold text-black transition-transform active:scale-95 disabled:opacity-40"
        style={{ background: laneColor, boxShadow: `0 4px 18px ${laneGlow}` }}
      >
        {finished ? "Completado" : "Avanzar ▶"}
      </button>
      <button disabled className={ghost} title="Próximamente">
        ⏭️ Saltar
      </button>
      <div className="px-2.5 py-2.5 rounded-xl text-xs font-bold text-white/80 bg-white/5 border border-white/10">
        ⭐ {score}
      </div>
    </div>
  );
}

export default Botonera;
