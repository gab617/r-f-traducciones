/* eslint-disable react/prop-types */
import { createPortal } from "react-dom";

export function TreeExplorationInfo({
  fact,
  language = "es",
  portalTarget,
  isFullscreen = false,
  onClose,
}) {
  if (!fact) return null;

  const description =
    fact[language] || fact.es || fact.en;
  if (!description) return null;
  const title =
    fact.title
    || (language === "es" ? "Un dato para explorar" : "A detail to explore");

  return createPortal(
    <div
      className={`${
        isFullscreen ? "absolute" : "fixed"
      } inset-0 z-[105] flex items-center justify-center overflow-y-auto overscroll-contain bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6`}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="tree-exploration-title"
        className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-sky-200/20 bg-gradient-to-br from-sky-950 via-slate-950 to-slate-900 p-4 text-white shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-5"
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-200/75">
          Exploración
        </p>
        <h2
          id="tree-exploration-title"
          className="mt-2 text-lg font-bold leading-tight"
        >
          {title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/80">
          {description}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-sky-200 px-4 py-2 text-sm font-bold text-sky-950 hover:bg-sky-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            {language === "es" ? "Seguir explorando" : "Keep exploring"}
          </button>
        </div>
      </section>
    </div>,
    portalTarget ?? document.body
  );
}
