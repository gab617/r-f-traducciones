import { isSupabaseConfigured, supabase } from "../../../services/supabaseClient";

const SHOWCASE_COLUMNS =
  "user_handle, code, game_key, title, description, icon, asset_key, rarity, display_order, unlocked_at, times_earned, scope_key";

export async function fetchPublicAchievementShowcase() {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("achievement_showcase")
    .select(SHOWCASE_COLUMNS)
    .order("display_order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchTreeAchievementCatalog() {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("achievement_catalog")
    .select("code, title, description, icon, rarity, display_order")
    .eq("game_key", "trees")
    .order("display_order", { ascending: true })
    .order("title", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createTreeAchievement({ title, icon }) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase no está configurado.");
  }

  const { data, error } = await supabase.rpc("create_tree_achievement", {
    p_title: title,
    p_icon: icon,
  });

  if (error) throw error;
  return data;
}

export async function awardVocabularyCategory(categoryKey, eventId) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase no está configurado.");
  }

  const { data, error } = await supabase.rpc("complete_vocabulary_category", {
    p_category: categoryKey,
    p_event_id: eventId,
  });

  if (error) throw error;
  return {
    newlyUnlocked: data?.newly_unlocked ?? [],
    timesEarned: data?.category_times ?? 0,
  };
}

export async function awardTreeHotspotAchievement(hotspotId) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase no está configurado.");
  }

  const { data, error } = await supabase.rpc(
    "accept_tree_hotspot_achievement",
    { p_hotspot_id: hotspotId }
  );

  if (error) throw error;
  return {
    newlyUnlocked: Boolean(data?.newly_unlocked),
    alreadyUnlocked: Boolean(data?.already_unlocked),
    achievementCode: data?.achievement_code ?? null,
  };
}
