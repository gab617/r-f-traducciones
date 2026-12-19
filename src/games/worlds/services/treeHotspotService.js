import { isSupabaseConfigured, supabase } from "../../../services/supabaseClient";

const TREE_HOTSPOT_COLUMNS =
  "id, tree_id, image_number, u, v, label, action_type, action_data, display_order, created_at";
const TREE_HOTSPOT_ROUTE_COLUMNS =
  "id, tree_id, image_number, from_hotspot_id, to_hotspot_id, duration_ms, curvature, created_at";

function assertSupabaseConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase no está configurado en esta aplicación.");
  }
}

export async function fetchTreeHotspots(treeId, imageNumber) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspots")
    .select(TREE_HOTSPOT_COLUMNS)
    .eq("tree_id", treeId)
    .eq("image_number", imageNumber)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchTreeHotspotRoutes(treeId, imageNumber) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspot_routes")
    .select(TREE_HOTSPOT_ROUTE_COLUMNS)
    .eq("tree_id", treeId)
    .eq("image_number", imageNumber)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function canEditTreeHotspots() {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspot_editors")
    .select("user_id")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

export function watchTreeHotspotEditorAccess(onChange) {
  if (!isSupabaseConfigured) {
    onChange(false);
    return () => {};
  }

  let isActive = true;
  let latestCheck = 0;
  const refreshAccess = () => {
    const check = ++latestCheck;
    canEditTreeHotspots()
      .then((canEdit) => {
        if (isActive && check === latestCheck) onChange(canEdit);
      })
      .catch(() => {
        if (isActive && check === latestCheck) onChange(false);
      });
  };

  refreshAccess();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (!session) {
      latestCheck += 1;
      onChange(false);
      return;
    }

    queueMicrotask(refreshAccess);
  });

  return () => {
    isActive = false;
    data.subscription.unsubscribe();
  };
}

export async function createTreeHotspot({
  treeId,
  imageNumber,
  u,
  v,
  displayOrder,
  actionType,
  actionData,
}) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspots")
    .insert({
      tree_id: treeId,
      image_number: imageNumber,
      u: Number(u.toFixed(6)),
      v: Number(v.toFixed(6)),
      display_order: displayOrder,
      action_type: actionType,
      action_data: actionData,
    })
    .select(TREE_HOTSPOT_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

export async function restoreTreeHotspot(hotspot) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspots")
    .insert({
      id: hotspot.id,
      tree_id: hotspot.tree_id,
      image_number: hotspot.image_number,
      u: hotspot.u,
      v: hotspot.v,
      label: hotspot.label ?? "",
      action_type: hotspot.action_type,
      action_data: hotspot.action_data ?? {},
      display_order: hotspot.display_order,
      created_at: hotspot.created_at,
    })
    .select(TREE_HOTSPOT_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

export async function updateTreeHotspotAction(id, actionType, actionData) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspots")
    .update({
      action_type: actionType,
      action_data: actionData,
    })
    .eq("id", id)
    .select(TREE_HOTSPOT_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

export async function updateTreeHotspotPosition(id, u, v) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspots")
    .update({
      u: Number(u.toFixed(6)),
      v: Number(v.toFixed(6)),
    })
    .eq("id", id)
    .select(TREE_HOTSPOT_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

export async function saveTreeHotspotRoute({
  treeId,
  imageNumber,
  fromHotspotId,
  toHotspotId,
  durationMs = 850,
  curvature = 1,
}) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspot_routes")
    .upsert(
      {
        tree_id: treeId,
        image_number: imageNumber,
        from_hotspot_id: fromHotspotId,
        to_hotspot_id: toHotspotId,
        duration_ms: durationMs,
        curvature,
      },
      { onConflict: "from_hotspot_id" }
    )
    .select(TREE_HOTSPOT_ROUTE_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTreeHotspotRoute(id) {
  assertSupabaseConfigured();

  const { error } = await supabase
    .from("tree_hotspot_routes")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function deleteTreeHotspot(id) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from("tree_hotspots")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
  return data;
}
