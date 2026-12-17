/* eslint-disable react/prop-types */
import { lazy, Suspense, useState } from "react";

const AventuraAmbient3D = lazy(() => import("../AventuraAmbient3D.jsx"));

const MODES = [
  {
    id: "libre",
    emoji: "🛡️",
    title: "Aventura Libre",
    desc: "3 vidas por camino. Si perdés las 3, ese camino se bloquea hasta reintentar su parada.",
    accent: "from-rose-500/20 to-orange-500/10 border-rose-300/40 hover:border-rose-300/80",
  },
  {
    id: "global",
    emoji: "🌍",
    title: "Aventura Global",
    desc: "3 vidas compartidas entre todos los caminos, sin bloqueos.",
    accent: "from-sky-500/20 to-emerald-500/10 border-sky-300/40 hover:border-sky-300/80",
  },
];

function MapPreview({ map }) {
  return (
    <svg
      viewBox="0 0 100 134"
      preserveAspectRatio="xMidYMax meet"
      className="mt-1.5 h-11 w-full overflow-visible"
    >
      {map.lanes.map((l) => (
        <path
          key={l.id}
          d={l.path}
          stroke={l.color}
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          opacity=".9"
        />
      ))}
      <circle cx={map.start.x} cy={map.start.y} r="1.8" fill="#34d399" />
      <circle cx={map.end.x} cy={map.end.y} r="1.8" fill="#fbbf24" />
    </svg>
  );
}

function GameSetup({ maps, currentMapId, onStart }) {
  const [selMap, setSelMap] = useState(currentMapId);
  const [selStyle, setSelStyle] = useState(null);

  return (
    <div className="relative max-w-md mx-auto px-4 pt-5 pb-3">
      <Suspense fallback={null}>
        <AventuraAmbient3D variant="setup" className="fixed inset-0 -z-[5] opacity-60" />
      </Suspense>
      <div className="text-center mb-4">
        <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-400">
          🗺️ Aventura
        </h1>
        <p className="text-xs text-white/70 mt-1">Elegí tu mundo y cómo querés jugar</p>
      </div>

      <div className="mb-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-white/50 mb-1.5">
          1 · Elegí tu mundo
        </p>
        <div className="grid grid-cols-3 gap-2">
          {maps.map((m) => {
            const selected = selMap === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelMap(m.id)}
                className={`rounded-xl border p-2.5 text-left transition-all active:scale-[0.97] ${
                  selected
                    ? "border-emerald-400/70 bg-emerald-500/10"
                    : "border-white/10 bg-white/5 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg leading-none">{m.emoji}</span>
                  {selected && (
                    <span className="rounded-full bg-emerald-500/30 px-1 py-0.5 text-[9px] font-bold text-emerald-200">
                      ✓
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[12px] font-extrabold text-white leading-tight">
                  {m.name}
                </div>
                <div className="mt-0.5 text-[9px] text-white/55 leading-snug">{m.routeDesc}</div>
                <MapPreview map={m} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-white/50 mb-1.5">
          2 · Elegí tu estilo
        </p>
        <div className="grid gap-2">
          {MODES.map((m) => {
            const selected = selStyle === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelStyle(m.id)}
                className={`flex items-center gap-3 rounded-xl border bg-gradient-to-br p-3 text-left transition-all active:scale-[0.98] shadow-lg shadow-black/30 ${
                  m.accent
                } ${selected ? "ring-2 ring-emerald-400/70" : ""}`}
              >
                <span className="text-2xl leading-none">{m.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-extrabold text-white leading-tight">{m.title}</div>
                    {selected && (
                      <span className="rounded-full bg-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        ✓ Elegido
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-white/70 mt-0.5 leading-snug">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => onStart(selMap, selStyle)}
        disabled={!selStyle}
        className="w-full rounded-xl py-3 text-sm font-extrabold text-black transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        style={{
          background: selStyle ? "linear-gradient(90deg, #34d399, #2dd4bf)" : "rgba(255,255,255,.12)",
          color: selStyle ? "#06281e" : "rgba(255,255,255,.5)",
          boxShadow: selStyle ? "0 8px 24px rgba(45,212,191,.35)" : "none",
        }}
      >
        🚀 Empezar aventura
      </button>

      <p className="text-center text-[10px] text-white/40 mt-3">
        Para cambiar de mundo o estilo, reiniciá la aventura completa desde el tablero.
      </p>
    </div>
  );
}

export default GameSetup;
