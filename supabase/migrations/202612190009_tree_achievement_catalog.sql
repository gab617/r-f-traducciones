begin;

-- Turn existing per-point definitions into reusable catalog entries, retaining
-- their achievement codes so already-unlocked profiles keep their rewards.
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
select
  'trees_hotspot_' || replace(hotspot.id::text, '-', ''),
  'trees',
  'trees.hotspot_accepted',
  coalesce(
    nullif(btrim(hotspot.action_data ->> 'title'), ''),
    'Descubrimiento del árbol'
  ),
  'Descubriste este punto especial en la Guía de árboles.',
  coalesce(nullif(btrim(hotspot.action_data ->> 'icon'), ''), '🌳'),
  'trees/hotspots/' || hotspot.id::text,
  'common',
  1,
  500,
  true,
  hotspot.id
from public.tree_hotspots as hotspot
where hotspot.action_type = 'achievement'
on conflict (code) do update
set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  is_active = true,
  source_hotspot_id = excluded.source_hotspot_id;

update public.tree_hotspots as hotspot
set action_data = jsonb_set(
  hotspot.action_data,
  '{achievement_code}',
  to_jsonb(achievement.code),
  true
)
from public.achievements as achievement
where hotspot.action_type = 'achievement'
  and achievement.source_hotspot_id = hotspot.id;

create or replace function public.create_tree_achievement(
  p_title text,
  p_icon text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_id uuid := gen_random_uuid();
  v_code text;
  v_title text := nullif(btrim(p_title), '');
  v_icon text := nullif(btrim(p_icon), '');
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1
    from public.tree_hotspot_editors as editor
    where editor.user_id = v_user_id
  ) then
    raise exception 'Tree achievement editor access required';
  end if;

  if v_title is null or char_length(v_title) > 80 then
    raise exception 'Achievement title must contain 1 to 80 characters';
  end if;

  if v_icon is null or char_length(v_icon) > 16 then
    raise exception 'Achievement icon must contain 1 to 16 characters';
  end if;

  v_code := 'trees_custom_' || replace(v_id::text, '-', '');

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
    is_active
  )
  values (
    v_code,
    'trees',
    'trees.hotspot_accepted',
    v_title,
    'Descubriste este logro en la Guía de árboles.',
    v_icon,
    'trees/custom/' || replace(v_id::text, '-', ''),
    'common',
    1,
    500,
    true
  );

  return jsonb_build_object(
    'code', v_code,
    'game_key', 'trees',
    'title', v_title,
    'description', 'Descubriste este logro en la Guía de árboles.',
    'icon', v_icon,
    'rarity', 'common',
    'display_order', 500
  );
end;
$$;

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

  v_code := nullif(btrim(v_hotspot.action_data ->> 'achievement_code'), '');
  if v_code is null or not exists (
    select 1
    from public.achievements as achievement
    where achievement.code = v_code
      and achievement.game_key = 'trees'
      and achievement.is_active
  ) then
    raise exception 'This point has no active tree achievement assigned';
  end if;

  select progress.unlocked_at
    into v_unlocked_at
  from public.user_achievement_progress as progress
  where progress.user_id = v_user_id
    and progress.achievement_code = v_code;

  if found and v_unlocked_at is not null then
    return jsonb_build_object(
      'newly_unlocked', false,
      'already_unlocked', true,
      'achievement_code', v_code
    );
  end if;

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
    v_code,
    jsonb_build_object(
      'hotspot_id', v_hotspot.id,
      'tree_id', v_hotspot.tree_id,
      'achievement_code', v_code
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
    'newly_unlocked', true,
    'already_unlocked', false,
    'achievement_code', v_code
  );
end;
$$;

revoke all on function public.create_tree_achievement(text, text)
  from public, anon, authenticated;
grant execute on function public.create_tree_achievement(text, text)
  to authenticated;

revoke all on function public.accept_tree_hotspot_achievement(uuid)
  from public, anon, authenticated;
grant execute on function public.accept_tree_hotspot_achievement(uuid)
  to authenticated;

comment on function public.create_tree_achievement(text, text) is
  'Creates a reusable tree achievement for authorized hotspot editors.';

comment on function public.accept_tree_hotspot_achievement(uuid) is
  'Awards the achievement selected on a tree hotspot to auth.uid() after explicit visitor acceptance.';

commit;
