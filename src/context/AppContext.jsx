import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useData } from "../hooks/useData";
import { useGame } from "../hooks/useGame";
import { usePing } from "../hooks/usePing";

export const AppContext = createContext({});

// eslint-disable-next-line react/prop-types
export function AppProvider({ children }) {
  const auth = useAuth();
  const {
    data,
    staticData,
    loading,
    users,
    conectBD,
    rankingAvailable,
    refreshUsers,
    updateUserScore,
  } = useData();
  const { setPoints, setRacha, setPointsMath, setRachaMath } = auth;

  useEffect(() => {
    if (!users || !auth.user) return;
    if (auth.user.auth_provider === "google") return;
    const username = auth.user.user_handle || auth.user.user;
    if (!username || username === "guest") return;
    const match = users.find((user) =>
      user.user_handle === username && user.auth_provider !== "google"
    );
    if (!match) return;
    setPoints(match.points);
    setRacha(match.best_racha ?? 0);
    setPointsMath(match.points_math ?? 0);
    setRachaMath(match.best_racha_math ?? 0);
  }, [users, auth.user, setPoints, setRacha, setPointsMath, setRachaMath]);

  const [mathSessionPoints, setMathSessionPoints] = useState(0);
  const [mathRachaSession, setMathRachaSession] = useState(0);

  const game = useGame({
    data,
    user: auth.user,
    setPoints,
    setRacha,
    updateUserOnSave: auth.updateUserOnSave,
    onSaveRefreshUsers: refreshUsers,
  });
  usePing();

  const { closeUser: authCloseUser } = auth;
  const { resetSession } = game;
  const closeUser = useCallback(async () => {
    await authCloseUser();
    resetSession();
  }, [authCloseUser, resetSession]);

  const value = useMemo(
    () => ({
      loading,
      conectBD,
      rankingAvailable,
      user: auth.user,
      users,
      racha: auth.racha,
      rachaMath: auth.rachaMath,
      authLoading: auth.authLoading,
      authError: auth.authError,
      isSupabaseConfigured: auth.isSupabaseConfigured,
      pendingGoogleUser: auth.pendingGoogleUser,
      defUser: auth.defUser,
      closeUser,
      points: auth.points,
      pointsMath: auth.pointsMath,
      setPoints,
      setPointsMath,
      setRachaMath,
      sessionPoints: game.sessionPoints,
      categoryAchievementNotice: game.categoryAchievementNotice,
      rachaSession: game.rachaSession,
      mathSessionPoints,
      mathRachaSession,
      setMathSessionPoints,
      setMathRachaSession,
      pointsManager: game.pointsManager,
      uploadPoints: game.uploadPoints,
      data,
      staticData,
      reloadCategoria: game.reloadCategoria,
      dataActual: game.dataActual,
      resueltosObj: game.resueltosObj,
      keyActual: game.keyActual,
      keywords: game.keywords,
      espTxts: game.espTxts,
      ingTxts: game.ingTxts,
      objetoPrincipal: game.objetoPrincipal,
      reloadApp: game.reloadApp,
      handleImagePrincClick: game.handleImagePrincClick,
      handleClickElemList: game.handleClickElemList,
      handleClickVolverCategs: game.handleClickVolverCategs,
      handleClickElimiarAciertos: game.handleClickElimiarAciertos,
      urlRaizApi: game.urlRaizApi,
      handleClickVerificar: game.handleClickVerificar,
      urlImgComplete: game.urlImgComplete,
      reloadPoints: game.reloadPoints,
      refreshUsers,
      updateUserScore,
      loginWithData: auth.loginWithData,
      signInWithGoogle: auth.signInWithGoogle,
      completeGoogleProfile: auth.completeGoogleProfile,
    }),
    [
      loading, conectBD, rankingAvailable, auth.user, auth.racha, auth.rachaMath,
      auth.authLoading, auth.authError, auth.isSupabaseConfigured, auth.pendingGoogleUser,
      auth.defUser, auth.points, auth.pointsMath,
      setPoints, setPointsMath, setRachaMath, auth.loginWithData,
      auth.signInWithGoogle, auth.completeGoogleProfile,
      closeUser, users, refreshUsers, updateUserScore,
      mathSessionPoints, mathRachaSession, setMathSessionPoints, setMathRachaSession,
      game.sessionPoints, game.rachaSession, game.pointsManager,
      game.categoryAchievementNotice,
      game.uploadPoints, data, staticData, game.reloadCategoria,
      game.dataActual, game.resueltosObj, game.keyActual, game.keywords,
      game.espTxts, game.ingTxts, game.objetoPrincipal, game.reloadApp,
      game.handleImagePrincClick, game.handleClickElemList,
      game.handleClickVolverCategs, game.handleClickElimiarAciertos,
      game.urlRaizApi, game.handleClickVerificar, game.urlImgComplete,
      game.reloadPoints,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
