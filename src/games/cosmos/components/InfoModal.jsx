import { useEffect } from "react";
import { PLANET_IMAGES } from "../data/images.js";
import { Row } from "./Row.jsx";

const FALLBACK_ACCENT = {
  handle: "bg-white/25", headerBg: "bg-white/5", border: "border-white/5",
  text: "text-white", badge: "bg-white/10 text-white/60", bg: "from-gray-900 via-gray-900/98 to-gray-800/90",
};

function EmojiFallback({ name }) {
  const map = {
    Sol: "☀️", Mercurio: "🪨", Venus: "🌋", Tierra: "🌍",
    Marte: "🔴", Júpiter: "🟠", Saturno: "🪐", Urano: "🔵", Neptuno: "💙",
    Plutón: "🧊", Ceres: "⚪", Haumea: "🧊", Makemake: "🔴", Eris: "⚪",
    Luna: "🌕", "Cinturón principal de asteroides": "☄️",
    "Cinturón de Kuiper": "🧊", "Nube de Oort": "✨",
    "Cometa 1P/Halley": "☄️", Meteoroide: "🪨", Meteoro: "🌠",
    Meteorito: "🪨",
  };
  return <span className="text-6xl">{map[name] || "🌑"}</span>;
}

function ImageSection({ selected }) {
  const image = PLANET_IMAGES[selected.name];
  return (
    <div className="relative w-full aspect-[16/9] overflow-hidden" style={{
      WebkitMaskImage: "radial-gradient(ellipse 92% 88% at 50% 50%, black 55%, transparent 100%)",
      maskImage: "radial-gradient(ellipse 92% 88% at 50% 50%, black 55%, transparent 100%)",
    }}>
      {image ? (
        <>
          <img
            src={image}
            alt={selected.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
            onError={(e) => {
              e.target.style.display = "none";
              const fallback = e.target.parentElement.querySelector("[data-fallback]");
              if (fallback) fallback.style.display = "flex";
            }}
          />
          <div data-fallback className="absolute inset-0 items-center justify-center opacity-0" style={{ display: "none" }}>
            <EmojiFallback name={selected.name} />
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <EmojiFallback name={selected.name} />
        </div>
      )}
    </div>
  );
}

function getRows(selected) {
  const rows = [
    ["Tipo", selected.classification || selected.type],
    ["Diámetro", selected.diam || selected.diameter],
    [
      selected.parentName ? "Satélite de" : "Distancia media",
      selected.parentName
        ? `${selected.parentName} · ${selected.distSol || ""}`
        : selected.distSol,
    ],
    ["Período orbital", selected.orbita || (selected.orbitDays ? `${selected.orbitDays} días` : undefined)],
    ["Semieje mayor", selected.semiMajorAU ? `${selected.semiMajorAU} AU` : undefined],
    ["Temperatura", selected.temp],
    ["Gravedad", selected.gravedad],
    ["Día", selected.dia],
    [
      selected.name === "Sol" ? "Planetas" : "Lunas",
      selected.lunas === undefined ? undefined : selected.lunas,
    ],
    ["Composición", selected.composition],
    ["Atmósfera", selected.atmosfera],
    ["Etapa", selected.stage],
    ["Sistema de anillos", selected.ringDescription],
  ];

  return rows.filter(([, value]) => value !== undefined && value !== null && value !== "");
}

function ObjectBadge({ selected, accent }) {
  const label =
    selected.category === "dwarfPlanet"
      ? "Planeta enano"
      : selected.category === "moon"
        ? "Satélite natural"
        : selected.conceptual
          ? "Representación conceptual"
          : null;

  if (!label) return null;
  return (
    <span className={`text-[10px] ${accent.badge} rounded-full px-2 py-0.5`}>
      {label}
    </span>
  );
}

function DataGrid({ selected, accent }) {
  const rows = getRows(selected);
  return (
    <div className="px-6 pb-6 pt-2">
      <div className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm mb-4">
        {rows.map(([label, value]) => (
          <Row key={label} label={label} value={value} labelColor={accent.text} multiline />
        ))}
        {selected.lunas_nombres && (
          <div className="col-span-2">
            <Row label="Satélites destacados" value={selected.lunas_nombres} labelColor={accent.text} multiline />
          </div>
        )}
      {selected.extra && <div className="col-span-2"><Row label="Dato adicional" value={selected.extra} multiline labelColor={accent.text} /></div>}
      </div>
      <div className={`border-t ${accent.border} pt-3`}>
        <p className="text-gray-400 text-sm leading-relaxed">{selected.fact}</p>
        {selected.sourceUrl && (
          <a
            href={selected.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-[10px] text-cyan-200/70 underline decoration-cyan-200/30 underline-offset-2 hover:text-cyan-100"
          >
            Fuente científica ↗
          </a>
        )}
        {selected.relatedSourceUrl && (
          <a
            href={selected.relatedSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="ml-3 mt-3 inline-flex text-[10px] text-cyan-200/70 underline decoration-cyan-200/30 underline-offset-2 hover:text-cyan-100"
          >
            Gráfico JPL ↗
          </a>
        )}
      </div>
    </div>
  );
}

function DataList({ selected, accent }) {
  const rows = getRows(selected);
  return (
    <div className="space-y-3 text-sm">
      {rows.map(([label, value]) => (
        <Row key={label} label={label} value={value} labelColor={accent.text} multiline />
      ))}
      {selected.lunas_nombres && (
        <Row label="Satélites destacados" value={selected.lunas_nombres} small labelColor={accent.text} />
      )}
      {selected.extra && <Row label="Extra" value={selected.extra} multiline labelColor={accent.text} />}
      <div className={`border-t ${accent.border} pt-3 mt-1`}>
        <p className="text-gray-400 text-xs leading-relaxed">{selected.fact}</p>
        {selected.sourceUrl && (
          <a
            href={selected.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-[10px] text-cyan-200/70 underline decoration-cyan-200/30 underline-offset-2 hover:text-cyan-100"
          >
            Fuente científica ↗
          </a>
        )}
        {selected.relatedSourceUrl && (
          <a
            href={selected.relatedSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="ml-3 mt-3 inline-flex text-[10px] text-cyan-200/70 underline decoration-cyan-200/30 underline-offset-2 hover:text-cyan-100"
          >
            Gráfico JPL ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function InfoModal({ selected, isMobile, accent: themeAccent, onClose, onNavigate, modalScrollRef, contained = false, wide = false }) {
  const accent = themeAccent || FALLBACK_ACCENT;

  useEffect(() => {
    if (contained) return undefined;
    const scrollY = window.scrollY;
    const { body, documentElement } = document;
    const previousStyles = {
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyOverflow: body.style.overflow,
      rootOverflow: documentElement.style.overflow,
    };

    documentElement.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      body.style.position = previousStyles.bodyPosition;
      body.style.top = previousStyles.bodyTop;
      body.style.left = previousStyles.bodyLeft;
      body.style.right = previousStyles.bodyRight;
      body.style.width = previousStyles.bodyWidth;
      body.style.overflow = previousStyles.bodyOverflow;
      documentElement.style.overflow = previousStyles.rootOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [contained]);

  const overlayPosition = contained ? "absolute" : "fixed";

  // Fullscreen landscape: use the width. Image on one side, scrollable data on
  // the other, so the picture is never cropped and the facts need little scroll.
  if (wide) {
    return (
      <div
        data-cosmos-modal
        className={`${overlayPosition} inset-0 z-[70] flex items-center justify-center bg-black/60 p-2 backdrop-blur-[2px]`}
        onClick={onClose}
        onPointerDown={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
        onTouchEnd={(event) => event.stopPropagation()}
      >
        <div
          className={`flex h-[min(94dvh,620px)] w-[min(96vw,1180px)] flex-col overflow-hidden rounded-2xl border bg-gradient-to-br ${accent.bg} ${accent.border} shadow-[0_8px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl animate-[scaleIn_0.25s_ease-out]`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className={`flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2 ${accent.headerBg} ${accent.border}`}>
            <button
              aria-label="Astro anterior"
              onClick={() => onNavigate(-1)}
              className={`${accent.text} flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-2xl leading-none opacity-60 transition-opacity hover:opacity-100`}
            >
              ‹
            </button>
            <h3 className={`min-w-0 truncate text-base font-bold ${accent.text} flex items-center justify-center gap-2 sm:text-lg`}>
              <span className="truncate">{selected.name}</span>
              <ObjectBadge selected={selected} accent={accent} />
            </h3>
            <div className="flex shrink-0 items-center gap-1">
              <button
                aria-label="Siguiente astro"
                onClick={() => onNavigate(1)}
                className={`${accent.text} flex h-8 w-8 items-center justify-center rounded-full text-2xl leading-none opacity-60 transition-opacity hover:opacity-100`}
              >
                ›
              </button>
              <button
                aria-label="Cerrar ficha"
                onClick={onClose}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm transition-colors ${accent.badge}`}
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-row">
            <div className="relative flex w-[36%] shrink-0 items-center justify-center overflow-hidden border-r border-white/5 p-2">
              {PLANET_IMAGES[selected.name] ? (
                <img
                  src={PLANET_IMAGES[selected.name]}
                  alt={selected.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain drop-shadow-[0_0_28px_rgba(0,0,0,0.55)]"
                  onError={(event) => {
                    event.target.style.display = "none";
                    const fallback = event.target.parentElement.querySelector("[data-wide-fallback]");
                    if (fallback) fallback.style.display = "flex";
                  }}
                />
              ) : (
                <EmojiFallback name={selected.name} />
              )}
              <div
                data-wide-fallback
                className="absolute inset-0 hidden items-center justify-center text-5xl"
              >
                <EmojiFallback name={selected.name} />
              </div>
            </div>

            <div
              ref={modalScrollRef}
              className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-5"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <DataGrid selected={selected} accent={accent} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div
        data-cosmos-modal
        className={`${overlayPosition} inset-0 z-[70] flex items-end overscroll-none bg-black/55 backdrop-blur-[2px]`}
        onClick={onClose}
        onPointerDown={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
        onTouchEnd={(event) => event.stopPropagation()}
      >
        <div
          className={`flex h-[80vh] max-h-[calc(100dvh-0.5rem)] w-full flex-col rounded-t-3xl border-t bg-gradient-to-b ${accent.bg} pb-[env(safe-area-inset-bottom)] backdrop-blur-xl ${accent.border}
            shadow-[0_-8px_40px_rgba(0,0,0,0.7)] animate-[slideUp_0.3s_ease-out]`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="shrink-0 pt-3 pb-2 px-5">
            <div className={`w-10 h-1 rounded-full mx-auto ${accent.handle}`} />
          </div>
          <div className={`shrink-0 flex items-center justify-between px-5 pb-3 ${accent.headerBg} border-b ${accent.border}`}>
            <button aria-label="Astro anterior" onClick={() => onNavigate(-1)} className={`${accent.text} opacity-60 hover:opacity-100 transition-opacity text-2xl leading-none px-1`}>‹</button>
            <h3 className={`text-xl font-bold ${accent.text} flex items-center gap-2`}>
              {selected.name}
              <ObjectBadge selected={selected} accent={accent} />
            </h3>
            <div className="flex items-center gap-2">
              <button aria-label="Siguiente astro" onClick={() => onNavigate(1)} className={`${accent.text} opacity-60 hover:opacity-100 transition-opacity text-2xl leading-none px-1`}>›</button>
              <button aria-label="Cerrar ficha" onClick={onClose} className={`w-9 h-9 flex items-center justify-center rounded-full ${accent.badge} transition-colors text-sm`}>✕</button>
            </div>
          </div>
          <div
            ref={modalScrollRef}
            className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain px-5 pb-8 pt-4"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-4 shadow-[0_0_30px_rgba(0,0,0,0.4)]" style={{
              WebkitMaskImage: "radial-gradient(ellipse 90% 85% at 50% 50%, black 60%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 90% 85% at 50% 50%, black 60%, transparent 100%)",
            }}>
              <img
                src={PLANET_IMAGES[selected.name]}
                alt={selected.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = "none";
                  const fallback = e.target.parentElement.querySelector("[data-fallback]");
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <div data-fallback className="absolute inset-0 items-center justify-center text-5xl opacity-0" style={{ display: "none" }}>
                <EmojiFallback name={selected.name} />
              </div>
            </div>
            <DataList selected={selected} accent={accent} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-cosmos-modal
      className={`${overlayPosition} inset-0 z-[70] flex items-center justify-center bg-black/55 backdrop-blur-[2px]`}
      onClick={onClose}
      onPointerDown={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchMove={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
      <button onClick={(e) => { e.stopPropagation(); onNavigate(-1); }}
        className={`absolute left-[max(0.5rem,calc(50vw-385px))] top-1/2 -translate-y-1/2 z-10
          w-12 h-12 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md ${accent.border} border
          ${accent.text} hover:bg-white/20 transition-all text-4xl leading-none shadow-lg shadow-black/40`}>
        ‹
      </button>
      <button onClick={(e) => { e.stopPropagation(); onNavigate(1); }}
        className={`absolute right-[max(0.5rem,calc(50vw-385px))] top-1/2 -translate-y-1/2 z-10
          w-12 h-12 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md ${accent.border} border
          ${accent.text} hover:bg-white/20 transition-all text-4xl leading-none shadow-lg shadow-black/40`}>
        ›
      </button>

      <div
        className={`relative w-[90vw] max-w-[640px] max-h-[85vh] flex flex-col bg-gradient-to-b ${accent.bg} backdrop-blur-xl ${accent.border} border rounded-2xl
          shadow-[0_8px_60px_rgba(0,0,0,0.7)] animate-[scaleIn_0.25s_ease-out]`}
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <div className={`shrink-0 flex items-center justify-center px-6 py-4 border-b ${accent.border}`}>
            <h3 className={`text-2xl font-bold ${accent.text} flex items-center gap-3`}>
              {selected.name}
              <ObjectBadge selected={selected} accent={accent} />
          </h3>
          <button onClick={onClose} className={`absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full ${accent.badge} transition-colors text-sm`}>✕</button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
          <ImageSection selected={selected} />
          <DataGrid selected={selected} accent={accent} />
        </div>
      </div>
    </div>
  );
}
