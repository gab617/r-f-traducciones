import { api } from "./api";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

export function fetchLegacyUsers() {
  return api.get("/db/users-data");
}

export async function fetchGoogleUsers() {
  if (!isSupabaseConfigured) {
    return { users: [], configured: false };
  }

  const { data, error } = await supabase
    .from("leaderboard")
    .select("user_handle, points, best_racha, points_math, best_racha_math");

  if (error) throw error;

  return {
    configured: true,
    users: (data ?? []).map((user) => ({ ...user, auth_provider: "google" })),
  };
}

function addProgress(functionName, points, rachaSession) {
  if (!supabase) {
    return Promise.reject(new Error("Supabase no está configurado."));
  }

  return supabase.rpc(functionName, {
    p_points: Math.max(points, 0),
    p_racha: Math.max(rachaSession, 0),
  }).then(({ error }) => {
    if (error) throw error;
  });
}

export function uploadPoints(userData, points, rachaSession) {
  if (userData?.auth_provider === "google") {
    return addProgress("add_bw_progress", points, rachaSession);
  }

  return api.put("/db/upl-points", { userData, newPunt: points, rachaSession });
}

export function uploadPointsMath(userData, points, rachaSession) {
  if (userData?.auth_provider === "google") {
    return addProgress("add_math_progress", points, rachaSession);
  }

  return api.put("/db/upl-points-math", { userData, newPunt: points, rachaSession });
}
