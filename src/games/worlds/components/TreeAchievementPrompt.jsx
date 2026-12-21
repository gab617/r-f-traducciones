/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { createPortal } from "react-dom";

export function TreeAchievementPrompt({
  achievement,
  achievementFact = null,
  explorationFact = null,
  language = "es",
  status = "confirm",
  error = "",
  portalTarget,
  isFullscreen = false,
  onAccept,
  onReject,
  onClose,
}) {
  useEffect(() => {
    if (!achievement && status !== "unavailable") return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && status !== "saving") onReject();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [achievement, onReject, status]);

  if (!achievement && status !== "unavailable") return null;

  const title = achievement?.title || "Logro no asignado";
  const icon = achievement?.icon || "🏅";
  const achievementDescription =
    achievementFact?.[language]
    || achievementFact?.es
    || achievementFact?.en
    || achievement?.description;
  const explorationDescription =
    explorationFact?.[language] || explorationFact?.es || explorationFact?.en;
  const isComplete =
    status === "awarded" || status === "already" || status === "unavailable";

  return createPortal(
    <div
      className={`${
        isFullscreen ? "absolute" : "fixed"
      } inset-0 z-[110] flex items-center justify-center overflow-y-auto overscroll-contain bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6`}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="tree-achievement-title"
        className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-emerald-200/20 bg-gradient-to-br from-emerald-950 via-slate-950 to-slate-900 p-4 text-white shadow-2xl sm:max-h-[calc(100dvh-3rem)] sm:p-5"
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/70">
          Logro de exploración
        </p>
        <div className="mt-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-emerald-200/20 bg-emerald-200/10 text-2xl"
          >
            {icon}
          </span>
          <h2
            id="tree-achievement-title"
            className="text-lg font-bold leading-tight"
          >
            {title}
          </h2>
        </div>

        {status !== "already" && (
          <p className="mt-4 text-sm text-white/70">
            {status === "saving"
              ? "Guardando el logro en tu perfil…"
              : status === "awarded"
                ? "¡Lo descubriste! El logro ya está en tu perfil."
                : status === "unavailable"
                  ? "Este punto todavía no tiene un logro asignado."
                  : "¿Querés aceptar este logro y sumarlo a tu perfil?"}
          </p>
        )}
        {achievementDescription && (
          <p className="mt-3 text-sm leading-relaxed text-white/85">
            {achievementDescription}
          </p>
        )}
        {explorationDescription && (
          <div className="mt-4 rounded-xl border border-sky-200/15 bg-sky-200/[0.06] p-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-sky-200/75">
              {explorationFact.title
                || (language === "es" ? "Dato de exploración" : "Exploration fact")}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white/80">
              {explorationDescription}
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-3 text-xs text-red-200">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          {isComplete ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-emerald-200 px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              Cerrar
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onReject}
                disabled={status === "saving"}
                className="rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                Rechazar
              </button>
              <button
                type="button"
                onClick={onAccept}
                disabled={status === "saving"}
                className="rounded-lg bg-emerald-200 px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-100 disabled:opacity-50"
              >
                {status === "saving" ? "Guardando…" : "Aceptar logro"}
              </button>
            </>
          )}
        </div>
      </section>
    </div>,
    portalTarget ?? document.body
  );
}
