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

  const { data: catalog, error: catalogError } = await supabase
    .from("achievement_catalog")
    .select("code, title, description, icon, rarity, display_order")
    .eq("game_key", "trees")
    .order("display_order", { ascending: true })
    .order("title", { ascending: true });

  if (catalogError) throw catalogError;

  const { data: hotspots, error: hotspotsError } = await supabase
    .from("tree_hotspots")
    .select("id, tree_id, action_type, action_data, display_order, created_at")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (hotspotsError) throw hotspotsError;

  const references = new Map();
  for (const hotspot of hotspots ?? []) {
    const code = hotspot.action_data?.achievement_code;
    if (!code) continue;
    const existing = references.get(code);
    if (
      existing
      && (
        hotspot.action_type !== "achievement"
        || existing.action_type === "achievement"
      )
    ) {
      continue;
    }
    references.set(code, hotspot);
  }

  return (catalog ?? []).map((achievement) => {
    const reference = references.get(achievement.code);
    return {
      ...achievement,
      source_hotspot_id: reference?.id ?? null,
      source_tree_id: reference?.tree_id ?? null,
    };
  });
}

async function fetchUnlockedTreeAchievementCodes() {
  if (!isSupabaseConfigured) return [];

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!sessionData.session?.user) return [];

  const { data, error } = await supabase
    .from("user_achievement_progress")
    .select("achievement_code")
    .not("unlocked_at", "is", null);

  if (error) throw error;
  return (data ?? []).map(({ achievement_code: code }) => code);
}

export function watchTreeAchievementProgress(
  onChange,
  onError = () => {},
  onLoading = () => {}
) {
  if (!isSupabaseConfigured) {
    onChange([]);
    return () => {};
  }

  let isActive = true;
  let latestRequest = 0;
  const refresh = async () => {
    const request = ++latestRequest;
    onLoading();
    try {
      const codes = await fetchUnlockedTreeAchievementCodes();
      if (isActive && request === latestRequest) onChange(codes);
    } catch (error) {
      if (isActive && request === latestRequest) onError(error);
    }
  };

  void refresh();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (!session) {
      latestRequest += 1;
      onChange([]);
      return;
    }

    latestRequest += 1;
    onChange([]);
    onLoading();
    queueMicrotask(() => void refresh());
  });

  return () => {
    isActive = false;
    data.subscription.unsubscribe();
  };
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
