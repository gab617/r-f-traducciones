const ACHIEVEMENT_ART = Object.freeze({
  vocabulary: "/achievements/banners/vocabulary.svg",
  math: "/achievements/banners/math.svg",
  cosmos: "/achievements/banners/cosmos.svg",
  aventura: "/achievements/banners/aventura.svg",
});

export function getAchievementArt(gameKey) {
  return ACHIEVEMENT_ART[gameKey] ?? null;
}
