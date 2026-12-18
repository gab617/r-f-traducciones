import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchPublicAchievementShowcase } from "../services/achievementService";

function normalizeHandle(handle) {
  return handle?.trim().toLocaleLowerCase();
}

export function usePublicAchievementShowcase({ enabled = true } = {}) {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setAchievements([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      setAchievements(await fetchPublicAchievementShowcase());
    } catch (fetchError) {
      setAchievements([]);
      setError(fetchError);
      console.error("No se pudieron cargar los logros públicos:", fetchError);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const achievementsByHandle = useMemo(
    () =>
      achievements.reduce((grouped, achievement) => {
        const handle = normalizeHandle(achievement.user_handle);
        if (!handle) return grouped;
        (grouped[handle] ??= []).push(achievement);
        return grouped;
      }, {}),
    [achievements]
  );

  return { achievements, achievementsByHandle, loading, error, refresh };
}
