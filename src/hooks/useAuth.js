import { useState, useEffect, useCallback } from "react";
import {
  createGoogleProfile,
  fetchGoogleProfile,
  signInWithGoogle as signInWithGoogleService,
  signOutGoogle,
} from "../services/authService";
import { isSupabaseConfigured, supabase } from "../services/supabaseClient";

const GUEST_USER = { user: "guest", points: 0, points_math: 0 };

export function useAuth() {
  const [user, setUser] = useState(GUEST_USER);
  const [points, setPoints] = useState(0);
  const [racha, setRacha] = useState(0);
  const [pointsMath, setPointsMath] = useState(0);
  const [rachaMath, setRachaMath] = useState(0);
  const [supabaseUser, setSupabaseUser] = useState(null);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const resetToGuestSession = () => {
      // Old Express sessions are no longer restored; their server-side data stays untouched.
      localStorage.setItem("user", JSON.stringify(GUEST_USER));
      setUser(GUEST_USER);
      setPoints(0);
      setRacha(0);
      setPointsMath(0);
      setRachaMath(0);
    };

    if (!isSupabaseConfigured) {
      resetToGuestSession();
      setAuthLoading(false);
      return undefined;
    }

    let active = true;

    const initializeSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) setAuthError(error.message);

      const currentUser = data?.session?.user ?? null;
      setSupabaseUser(currentUser);
      if (!currentUser) {
        resetToGuestSession();
        setAuthLoading(false);
      }
    };

    void initializeSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return;
      const currentUser = session?.user ?? null;
      setSupabaseUser(currentUser);

      if (!currentUser) {
        setPendingGoogleUser(null);
        setAuthError("");
        setUser(GUEST_USER);
        setPoints(0);
        setRacha(0);
        setPointsMath(0);
        setRachaMath(0);
        localStorage.setItem("user", JSON.stringify(GUEST_USER));
        setAuthLoading(false);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabaseUser) return undefined;

    let active = true;
    setAuthLoading(true);
    setAuthError("");

    fetchGoogleProfile(supabaseUser)
      .then((profile) => {
        if (!active) return;
        if (profile) {
          setPendingGoogleUser(null);
          setUser(profile);
          setPoints(profile.points ?? 0);
          setRacha(profile.best_racha ?? 0);
          setPointsMath(profile.points_math ?? 0);
          setRachaMath(profile.best_racha_math ?? 0);
          localStorage.setItem("user", JSON.stringify(profile));
        } else {
          setPendingGoogleUser(supabaseUser);
          setUser(GUEST_USER);
          setPoints(0);
          setRacha(0);
          setPointsMath(0);
          setRachaMath(0);
        }
      })
      .catch((error) => {
        if (!active) return;
        setAuthError(error.message);
        setPendingGoogleUser(supabaseUser);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [supabaseUser]);

  const defUser = useCallback((userData) => {
    setPendingGoogleUser(null);
    setAuthError("");
    setUser(userData);
    setPoints(userData.points ?? 0);
    setRacha(userData.best_racha ?? 0);
    setPointsMath(userData.points_math ?? 0);
    setRachaMath(userData.best_racha_math ?? 0);
  }, []);

  const closeUser = useCallback(async () => {
    setSupabaseUser(null);
    setPendingGoogleUser(null);
    setAuthError("");

    const resetLocalSession = () => {
      localStorage.setItem("user", JSON.stringify(GUEST_USER));
      setUser(GUEST_USER);
      setPoints(0);
      setRacha(0);
      setPointsMath(0);
      setRachaMath(0);
      setAuthLoading(false);
    };

    resetLocalSession();

    if (!supabaseUser) return;

    try {
      const { error } = await signOutGoogle();
      if (error) {
        console.warn("Se cerró la sesión local, pero no se pudo revocar el token remoto:", error);
      }
    } catch (error) {
      console.warn("No se pudo completar la revocación remota de la sesión:", error);
    } finally {
      resetLocalSession();
    }
  }, [supabaseUser]);

  const completeGoogleProfile = useCallback(async (profileData) => {
    if (!supabaseUser) throw new Error("No hay una cuenta Google activa.");
    setAuthError("");
    const profile = await createGoogleProfile(supabaseUser, profileData);
    defUser(profile);
    localStorage.setItem("user", JSON.stringify(profile));
    return profile;
  }, [defUser, supabaseUser]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError("");
    const { error } = await signInWithGoogleService();
    if (error) throw error;
  }, []);

  const updateUserOnSave = useCallback((newPoints, newBestRacha, isMath) => {
    setUser((prev) => {
      if (isMath) {
        const updated = {
          ...prev,
          points_math: newPoints,
          best_racha_math: Math.max(prev.best_racha_math || 0, newBestRacha),
        };
        localStorage.setItem("user", JSON.stringify(updated));
        return updated;
      }
      const updated = {
        ...prev,
        points: newPoints,
        best_racha: Math.max(prev.best_racha || 0, newBestRacha),
      };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return {
    user, points, racha, pointsMath, rachaMath,
    setPoints, setRacha, setPointsMath, setRachaMath,
    defUser, closeUser, updateUserOnSave,
    pendingGoogleUser, authLoading, authError, isSupabaseConfigured,
    signInWithGoogle, completeGoogleProfile,
  };
}
