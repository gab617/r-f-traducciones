import { useState, useEffect, useCallback, useMemo } from "react";
import { fetchWordsData } from "../services/dataService";
import { fetchGoogleUsers } from "../services/userService";

export function useData() {
  const [data, setData] = useState({});
  const [staticData, setStaticData] = useState({});
  const [loading, setLoading] = useState(true);
  const [googleUsers, setGoogleUsers] = useState([]);
  const [rankingAvailable, setRankingAvailable] = useState(false);

  const users = useMemo(
    () => [...googleUsers].sort((a, b) => (b.points ?? 0) - (a.points ?? 0)),
    [googleUsers]
  );

  useEffect(() => {
    fetchWordsData()
      .then((json) => {
        setData(json);
        setStaticData({ ...json });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const refreshUsers = useCallback(async () => {
    try {
      const googleResult = await fetchGoogleUsers();
      const googleAvailable = googleResult.configured;
      const users = googleAvailable ? googleResult.users : [];
      setGoogleUsers(users);
      setRankingAvailable(googleAvailable);
      return users;
    } catch (error) {
      setGoogleUsers([]);
      setRankingAvailable(false);
      console.error("No se pudo cargar el ranking de Supabase:", error);
      return [];
    }
  }, []);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  const updateUserScore = useCallback((userHandle, scoreUpdates) => {
    setGoogleUsers((prev) => prev.map((user) =>
      user.user_handle?.toLocaleLowerCase() === userHandle?.toLocaleLowerCase()
        ? { ...user, ...scoreUpdates }
        : user
    ));
  }, []);

  return {
    data,
    staticData,
    loading,
    users,
    rankingAvailable,
    refreshUsers,
    updateUserScore,
  };
}
