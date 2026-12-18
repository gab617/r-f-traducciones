/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { AchievementMark } from "./AchievementMark";

const RARITY_LABELS = {
  common: "Común",
  uncommon: "Poco común",
  rare: "Raro",
  epic: "Épico",
  legendary: "Legendario",
};

function getCategoryCompletionCount(achievements) {
  return achievements.reduce(
    (total, achievement) =>
      achievement.scope_key
        ? total + (Number(achievement.times_earned) || 0)
        : total,
    0
  );
}

export function AchievementCollectionModal({ user, achievements = [], onClose }) {
  useEffect(() => {
    if (!user) return undefined;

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
  }, [user, onClose]);

  if (!user) return null;

  const categoryCompletions = getCategoryCompletionCount(achievements);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievement-collection-title"
        className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-purple-200/60">
              Colección de logros
            </p>
            <h2
              id="achievement-collection-title"
              className="mt-1 truncate text-xl font-extrabold text-white"
            >
              🏅 {user.user_handle || user.user}
            </h2>
            <p className="mt-1 text-xs text-white/55">
              {achievements.length}{" "}
              {achievements.length === 1 ? "estandarte desbloqueado" : "estandartes desbloqueados"}
              {categoryCompletions > 0 &&
                ` · ${categoryCompletions} finalizaciones de categorías`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar logros"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-lg text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-300"
          >
            ×
          </button>
        </header>

        <div className="max-h-[calc(85vh-6rem)] overflow-y-auto p-5">
          {achievements.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {achievements.map((achievement) => (
                <article
                  key={achievement.code}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <AchievementMark achievement={achievement} />
                    <span className="shrink-0 text-[9px] font-semibold uppercase tracking-wide text-white/45">
                      {RARITY_LABELS[achievement.rarity] || "Logro"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">
                    {achievement.description}
                  </p>
                  {achievement.unlocked_at && (
                    <p className="mt-1 text-[9px] text-white/35">
                      Primer logro:{" "}
                      {new Date(achievement.unlocked_at).toLocaleDateString()}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 px-5 py-10 text-center">
              <span className="text-4xl" aria-hidden="true">
                🏳️
              </span>
              <p className="mt-3 text-sm font-bold text-white/80">
                Todavía no tiene estandartes desbloqueados
              </p>
              {user.auth_provider !== "google" && (
                <p className="mt-1 text-xs text-white/45">
                  Los logros de las cuentas Express todavía no se guardan en Supabase.
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
