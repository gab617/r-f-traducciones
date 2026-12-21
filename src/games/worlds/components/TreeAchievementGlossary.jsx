/* eslint-disable react/prop-types */
import { useEffect } from "react";

const RARITY_LABELS = {
  common: "Común",
  uncommon: "Poco común",
  rare: "Raro",
  epic: "Épico",
  legendary: "Legendario",
};

export function TreeAchievementGlossary({
  achievements = [],
  unlockedCodes = new Set(),
  loading = false,
  error = "",
  onClose,
  onSelectPoint,
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="tree-achievement-glossary-title"
        className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/20 bg-gradient-to-br from-emerald-950 via-slate-950 to-slate-900 text-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/70">
              Guía de árboles
            </p>
            <h2
              id="tree-achievement-glossary-title"
              className="mt-1 text-xl font-bold"
            >
              Glosario de logros
            </h2>
            <p className="mt-1 text-xs text-white/55">
              Consultá los logros y abrí el punto que los entrega cuando está
              vinculado.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar glosario de logros"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/15 text-lg text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200"
          >
            ×
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3 sm:p-4">
          {loading && (
            <p role="status" className="rounded-xl bg-white/[0.04] p-4 text-sm text-white/65">
              Cargando el catálogo…
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-xl border border-red-200/20 bg-red-950/30 p-3 text-xs text-red-100">
              {error}
            </p>
          )}
          {!loading && !error && achievements.length === 0 && (
            <p className="rounded-xl bg-white/[0.04] p-4 text-sm text-white/65">
              Todavía no hay logros disponibles.
            </p>
          )}

          {achievements.map((achievement) => {
            const isUnlocked = unlockedCodes.has(achievement.code);
            const canOpenPoint =
              Boolean(achievement.source_hotspot_id)
              && Boolean(achievement.source_tree_name);

            return (
              <article
                key={achievement.code}
                className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3 sm:flex-row sm:items-center sm:p-4"
              >
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-amber-200/20 bg-amber-200/[0.08] text-2xl"
                >
                  {achievement.icon || "🏅"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white/95">
                      {achievement.title}
                    </h3>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${
                        isUnlocked
                          ? "border-emerald-200/25 bg-emerald-200/10 text-emerald-100"
                          : "border-white/10 bg-white/[0.04] text-white/50"
                      }`}
                    >
                      {isUnlocked ? "Obtenido" : "Por descubrir"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">
                    {achievement.description}
                  </p>
                  <p className="mt-1 text-[10px] text-white/40">
                    {RARITY_LABELS[achievement.rarity] ?? "Común"}
                    {achievement.source_tree_name
                      ? ` · ${achievement.source_tree_name}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPoint(achievement)}
                  disabled={!canOpenPoint}
                  title={
                    canOpenPoint
                      ? `Ver el punto en ${achievement.source_tree_name}`
                      : "Este logro no tiene un punto de referencia disponible"
                  }
                  className="min-h-10 shrink-0 rounded-lg border border-emerald-200/25 px-3 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-200 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/30"
                >
                  Ver punto
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
