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
      'model_ladybug',
      'model_ant_trail',
      'achievement'
    )
  );

comment on column public.tree_hotspots.action_type is
  'Interaction task: view, telescope zoom, tree model, raven, ladybug, ant trail, or achievement.';

comment on table public.tree_hotspot_routes is
  'Directed segments between points on the same panorama; segment duration controls model travel or camera movement.';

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
    and (
      action_type = 'achievement'
      or (
        action_type in (
          'model_leaf',
          'model_flower',
          'model_trunk',
          'model_raven',
          'model_ladybug',
          'model_ant_trail'
        )
        and nullif(btrim(action_data ->> 'achievement_code'), '') is not null
      )
    );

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

revoke all on function public.accept_tree_hotspot_achievement(uuid)
  from public, anon, authenticated;
grant execute on function public.accept_tree_hotspot_achievement(uuid)
  to authenticated;

comment on function public.accept_tree_hotspot_achievement(uuid) is
  'Awards an assigned tree achievement after explicit acceptance from an achievement point or linked model hotspot.';

commit;
