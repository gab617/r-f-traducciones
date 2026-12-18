/* eslint-disable react/prop-types */
import { getAchievementArt } from "../assets/manifest";

const RARITY_STYLES = {
  common: "border-white/10 bg-white/5",
  uncommon: "border-emerald-300/25 bg-emerald-300/10",
  rare: "border-sky-300/25 bg-sky-300/10",
  epic: "border-violet-300/30 bg-violet-300/10",
  legendary: "border-amber-300/35 bg-amber-300/10",
};

export function AchievementMark({ achievement, compact = false }) {
  const art = getAchievementArt(achievement.game_key);
  const rarityStyle = RARITY_STYLES[achievement.rarity] ?? RARITY_STYLES.common;
  const earnedCount =
    achievement.scope_key && Number.isFinite(achievement.times_earned)
      ? achievement.times_earned
      : null;

  return (
    <span
      title={`${achievement.title} — ${achievement.description}`}
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border ${rarityStyle} ${
        compact ? "px-1.5 py-0.5" : "px-2 py-1"
      }`}
    >
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${
          compact ? "h-4 w-4 text-[10px]" : "h-6 w-6 text-sm"
        }`}
        style={art ? { backgroundImage: `url(${art})`, backgroundSize: "cover" } : undefined}
      >
        {achievement.icon || "🏅"}
      </span>
      <span className="truncate text-[9px] font-semibold text-white/85">
        {achievement.title}
      </span>
      {earnedCount !== null && (
        <span className="shrink-0 text-[9px] font-extrabold text-amber-200">
          ×{earnedCount}
        </span>
      )}
    </span>
  );
}

export function AchievementIcon({ achievement }) {
  const art = getAchievementArt(achievement.game_key);

  return (
    <span
      role="img"
      aria-label={achievement.title}
      title={`${achievement.title} — ${achievement.description}`}
      className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/10 text-sm shadow-sm"
      style={art ? { backgroundImage: `url(${art})`, backgroundSize: "cover" } : undefined}
    >
      {achievement.icon || "🏅"}
    </span>
  );
}
