import { api } from "./api";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

export function login(data) {
  return api.post("/db/login", data);
}

export function register(data) {
  return api.post("/db/register", data);
}

export function signInWithGoogle() {
  if (!isSupabaseConfigured) {
    throw new Error("Falta configurar Supabase en las variables de entorno del frontend.");
  }

  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
}

export async function fetchGoogleProfile(authUser) {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, user_handle, name_user, created_at")
    .eq("id", authUser.id)
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) return null;

  let { data: progress, error: progressError } = await supabase
    .from("user_progress")
    .select("points, best_racha, points_math, best_racha_math")
    .eq("user_id", authUser.id)
    .maybeSingle();

  if (progressError) throw progressError;

  // Recover safely if profile creation succeeded but progress creation did not.
  if (!progress) {
    const { data, error } = await supabase
      .from("user_progress")
      .insert({ user_id: authUser.id })
      .select("points, best_racha, points_math, best_racha_math")
      .single();

    if (error?.code === "23505") {
      const { data: existingProgress, error: existingProgressError } = await supabase
        .from("user_progress")
        .select("points, best_racha, points_math, best_racha_math")
        .eq("user_id", authUser.id)
        .single();

      if (existingProgressError) throw existingProgressError;
      progress = existingProgress;
    } else {
      if (error) throw error;
      progress = data;
    }
  }

  return {
    user: profile.user_handle,
    user_handle: profile.user_handle,
    name_user: profile.name_user,
    created_at: profile.created_at,
    points: progress.points,
    best_racha: progress.best_racha,
    points_math: progress.points_math,
    best_racha_math: progress.best_racha_math,
    auth_provider: "google",
  };
}

export async function createGoogleProfile(authUser, profileData) {
  const userHandle = profileData.user_handle.trim();
  const nameUser = profileData.name_user.trim();

  if (!/^[A-Za-z0-9_]{3,20}$/.test(userHandle)) {
    throw new Error("El nick debe tener entre 3 y 20 caracteres: letras, números o guion bajo.");
  }

  if (!nameUser || nameUser.length > 100) {
    throw new Error("Ingresá un nombre de hasta 100 caracteres.");
  }

  const { error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: authUser.id,
      user_handle: userHandle,
      name_user: nameUser,
    });

  if (insertError?.code === "23505") {
    const { data: existingProfile, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", authUser.id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!existingProfile) throw insertError;
  } else if (insertError) {
    throw insertError;
  }

  const profile = await fetchGoogleProfile(authUser);
  if (!profile) throw new Error("No se pudo cargar el perfil recién creado.");
  return profile;
}

export function signOutGoogle() {
  if (!supabase) return Promise.resolve();
  return supabase.auth.signOut({ scope: "local" });
}
