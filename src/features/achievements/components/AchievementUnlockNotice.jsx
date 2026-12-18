/* eslint-disable react/prop-types */
import { getAchievementArt } from "../assets/manifest";

const STATUS_LABELS = {
  saving: "Guardando estandarte…",
  unlocked: "¡Estandarte desbloqueado!",
  already_unlocked: "Este estandarte ya es tuyo",
  error: "No se pudo guardar el estandarte",
  local: "Recompensa de categoría",
};

const MILESTONE_TITLES = {
  vocabulary_cartographer: "Cartógrafo del vocabulario",
  vocabulary_atlas: "Atlas verbal",
};

export function AchievementUnlockNotice({
  achievement,
  status,
  newlyUnlockedCodes = [],
  timesEarned,
}) {
  const art = getAchievementArt("vocabulary");
  const statusLabel = STATUS_LABELS[status] || "Recompensa de categoría";
  const newMilestones = newlyUnlockedCodes
    .map((code) => MILESTONE_TITLES[code])
    .filter(Boolean);

  return (
    <div
      className="flex max-w-full items-center gap-2 rounded-xl border border-yellow-200/20 bg-black/20 px-3 py-1.5 text-left"
      aria-live="polite"
      role="status"
    >
      <span
        className="reward-badge-icon grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cover text-2xl sm:text-3xl"
        style={art ? { backgroundImage: `url(${art})` } : undefined}
        aria-hidden="true"
      >
        {achievement?.icon || "⭐"}
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase tracking-wider text-amber-200/80">
          {statusLabel}
        </p>
        <p className="truncate text-xs font-extrabold text-white sm:text-sm">
          {achievement?.title || "Explorador de vocabulario"}
        </p>
        <p className="text-[9px] text-white/70 sm:text-[10px]">
          {achievement?.description || "¡Una categoría más conquistada!"}
        </p>
        {Number.isFinite(timesEarned) && timesEarned > 0 && (
          <p className="text-[9px] font-semibold text-amber-200/80 sm:text-[10px]">
            Conseguido {timesEarned} {timesEarned === 1 ? "vez" : "veces"}
          </p>
        )}
        {newMilestones.length > 0 && (
          <p className="text-[9px] font-bold text-amber-200 sm:text-[10px]">
            ✨ También ganaste: {newMilestones.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
