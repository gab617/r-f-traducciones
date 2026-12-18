import { useState, useEffect, useCallback, useMemo } from "react";
import { fetchWordsData } from "../services/dataService";
import { fetchGoogleUsers, fetchLegacyUsers } from "../services/userService";

export function useData() {
  const [data, setData] = useState({});
  const [staticData, setStaticData] = useState({});
  const [loading, setLoading] = useState(true);
  const [legacyUsers, setLegacyUsers] = useState([]);
  const [googleUsers, setGoogleUsers] = useState([]);
  const [conectBD, setConectBD] = useState(false);
  const [rankingAvailable, setRankingAvailable] = useState(false);

  const users = useMemo(
    () => [...legacyUsers, ...googleUsers]
      .sort((a, b) => (b.points ?? 0) - (a.points ?? 0)),
    [legacyUsers, googleUsers]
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
    const [legacyResult, googleResult] = await Promise.allSettled([
      fetchLegacyUsers(),
      fetchGoogleUsers(),
    ]);

    const legacyAvailable = legacyResult.status === "fulfilled";
    const googleAvailable = googleResult.status === "fulfilled"
      && googleResult.value.configured;

    if (legacyAvailable) {
      setLegacyUsers(
        legacyResult.value.map((user) => ({ ...user, auth_provider: "legacy" }))
      );
    } else {
      console.error("No se pudo cargar el ranking de Express:", legacyResult.reason);
    }

    if (googleAvailable) {
      setGoogleUsers(googleResult.value.users);
    } else if (googleResult.status === "rejected") {
      console.error("No se pudo cargar el ranking de Supabase:", googleResult.reason);
    }

    setConectBD(legacyAvailable);
    setRankingAvailable(legacyAvailable || googleAvailable);
  }, []);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  const updateUserScore = useCallback((userHandle, scoreUpdates) => {
    setLegacyUsers((prev) => prev.map((user) =>
      user.user_handle === userHandle ? { ...user, ...scoreUpdates } : user
    ));
  }, []);

  return {
    data,
    staticData,
    loading,
    users,
    conectBD,
    rankingAvailable,
    refreshUsers,
    updateUserScore,
  };
}
