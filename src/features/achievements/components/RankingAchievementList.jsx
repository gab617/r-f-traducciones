/* eslint-disable react/prop-types */
import { AchievementIcon } from "./AchievementMark";

export function RankingAchievementList({ achievements = [] }) {
  if (achievements.length === 0) return null;

  return (
    <div
      className="mt-1 flex max-w-full min-w-0 items-center gap-1 overflow-x-auto py-0.5"
      aria-label={`${achievements.length} logros conseguidos`}
    >
      {achievements.map((achievement) => (
        <AchievementIcon
          key={achievement.code}
          achievement={achievement}
        />
      ))}
    </div>
  );
}
