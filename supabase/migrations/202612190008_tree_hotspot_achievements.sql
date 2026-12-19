begin;

alter table public.tree_hotspots
  drop constraint if exists tree_hotspots_action_type_check;

alter table public.tree_hotspots
  add constraint tree_hotspots_action_type_check
  check (
    action_type in (
      'unassigned',
      'initial_view',
      'look',
      'zoom',
      'model_leaf',
      'model_flower',
      'model_trunk',
      'model_raven',
      'achievement'
    )
  );

alter table public.achievements
  drop constraint if exists achievements_game_key_check;

alter table public.achievements
  add constraint achievements_game_key_check
  check (game_key in ('vocabulary', 'math', 'cosmos', 'aventura', 'trees'));

alter table public.user_achievement_events
  drop constraint if exists user_achievement_events_game_key_check;

alter table public.user_achievement_events
  add constraint user_achievement_events_game_key_check
  check (game_key in ('vocabulary', 'math', 'cosmos', 'aventura', 'trees'));

alter table public.achievements
  add column if not exists source_hotspot_id uuid
  references public.tree_hotspots(id) on delete set null;

create unique index if not exists achievements_source_hotspot_uidx
  on public.achievements (source_hotspot_id)
  where source_hotspot_id is not null;

create or replace function public.accept_tree_hotspot_achievement(
  p_hotspot_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_hotspot public.tree_hotspots%rowtype;
  v_code text;
  v_title text;
  v_icon text;
  v_rows integer := 0;
  v_unlocked_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_hotspot_id is null then
    raise exception 'Achievement point is required';
  end if;

  select *
    into v_hotspot
  from public.tree_hotspots
  where id = p_hotspot_id
    and action_type = 'achievement';

  if not found then
    raise exception 'This point does not award an achievement';
  end if;

  v_title := nullif(btrim(v_hotspot.action_data ->> 'title'), '');
  v_icon := nullif(btrim(v_hotspot.action_data ->> 'icon'), '');

  if v_title is null or char_length(v_title) > 80 then
    raise exception 'Achievement title must contain 1 to 80 characters';
  end if;

  if v_icon is null or char_length(v_icon) > 16 then
    raise exception 'Achievement icon must contain 1 to 16 characters';
  end if;

  v_code := 'trees_hotspot_' || replace(v_hotspot.id::text, '-', '');

  insert into public.achievements (
    code,
    game_key,
    trigger_key,
    title,
    description,
    icon,
    asset_key,
    rarity,
    target_value,
    display_order,
    is_active,
    source_hotspot_id
  )
  values (
    v_code,
    'trees',
    'trees.hotspot_accepted',
    v_title,
    'Descubriste este punto especial en la Guía de árboles.',
    v_icon,
    'trees/hotspots/' || v_hotspot.id::text,
    'common',
    1,
    500,
    true,
    v_hotspot.id
  )
  on conflict (code) do update
  set
    title = excluded.title,
    description = excluded.description,
    icon = excluded.icon,
    is_active = true,
    source_hotspot_id = excluded.source_hotspot_id;

  insert into public.user_achievement_events (
    user_id,
    game_key,
    event_type,
    event_key,
    event_data
  )
  values (
    v_user_id,
    'trees',
    'hotspot_accepted',
    v_hotspot.id::text,
    jsonb_build_object(
      'hotspot_id', v_hotspot.id,
      'tree_id', v_hotspot.tree_id
    )
  )
  on conflict (user_id, game_key, event_type, event_key) do nothing;

  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    return jsonb_build_object(
      'newly_unlocked', false,
      'already_unlocked', true,
      'achievement_code', v_code
    );
  end if;

  insert into public.user_achievement_progress as current_progress (
    user_id,
    achievement_code,
    current_value,
    unlocked_at,
    updated_at
  )
  values (
    v_user_id,
    v_code,
    1,
    now(),
    now()
  )
  on conflict (user_id, achievement_code) do update
  set
    current_value = greatest(current_progress.current_value, excluded.current_value),
    unlocked_at = coalesce(current_progress.unlocked_at, excluded.unlocked_at),
    updated_at = now()
  returning current_progress.unlocked_at into v_unlocked_at;

  return jsonb_build_object(
    'newly_unlocked', v_unlocked_at is not null,
    'already_unlocked', false,
    'achievement_code', v_code
  );
end;
$$;

revoke all on function public.accept_tree_hotspot_achievement(uuid)
  from public, anon, authenticated;
grant execute on function public.accept_tree_hotspot_achievement(uuid)
  to authenticated;

comment on function public.accept_tree_hotspot_achievement(uuid) is
  'Awards the configured tree hotspot achievement to auth.uid() after an explicit visitor acceptance.';

commit;
