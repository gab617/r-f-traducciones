begin;

-- Each event recorded by migration 002 is one completed category. Preserve
-- those repeated completions as the per-category banner count.
insert into public.user_achievement_progress as current_progress (
  user_id,
  achievement_code,
  current_value,
  unlocked_at,
  updated_at
)
select
  event.user_id,
  'vocabulary_' || (event.event_data ->> 'category'),
  count(*)::integer,
  min(event.occurred_at),
  now()
from public.user_achievement_events as event
where event.game_key = 'vocabulary'
  and event.event_type = 'category_completed'
  and event.event_data ->> 'category' in (
    'animales', 'comidas', 'colores', 'numeros', 'cuerpo',
    'ropa', 'casa', 'escuela', 'naturaleza', 'transportes',
    'juguetes', 'musica', 'deportes', 'emociones', 'profesiones'
  )
group by event.user_id, event.event_data ->> 'category'
on conflict (user_id, achievement_code) do update
set
  current_value = greatest(current_progress.current_value, excluded.current_value),
  unlocked_at = coalesce(current_progress.unlocked_at, excluded.unlocked_at),
  updated_at = now();

create or replace function public.complete_vocabulary_category(
  p_category text,
  p_event_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_category_code text;
  v_category_times integer := 0;
  v_completed_categories integer := 0;
  v_newly_unlocked text[] := array[]::text[];
  v_rows integer := 0;
  v_unlocked_at timestamptz;
  v_meta record;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_event_id is null then
    raise exception 'Event id is required';
  end if;

  if p_category is null or p_category <> all (array[
    'animales', 'comidas', 'colores', 'numeros', 'cuerpo',
    'ropa', 'casa', 'escuela', 'naturaleza', 'transportes',
    'juguetes', 'musica', 'deportes', 'emociones', 'profesiones'
  ]::text[]) then
    raise exception 'Unsupported vocabulary category';
  end if;

  v_category_code := 'vocabulary_' || p_category;

  insert into public.user_achievement_events (
    user_id,
    game_key,
    event_type,
    event_key,
    event_data
  )
  values (
    v_user_id,
    'vocabulary',
    'category_completed',
    p_event_id::text,
    jsonb_build_object('category', p_category)
  )
  on conflict (user_id, game_key, event_type, event_key) do nothing;

  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    select progress.current_value
      into v_category_times
    from public.user_achievement_progress as progress
    where progress.user_id = v_user_id
      and progress.achievement_code = v_category_code;

    return jsonb_build_object(
      'newly_unlocked', to_jsonb(v_newly_unlocked),
      'category_times', coalesce(v_category_times, 0)
    );
  end if;

  v_unlocked_at := null;

  insert into public.user_achievement_progress as current_progress (
    user_id,
    achievement_code,
    current_value,
    unlocked_at,
    updated_at
  )
  values (
    v_user_id,
    v_category_code,
    1,
    now(),
    now()
  )
  on conflict (user_id, achievement_code) do update
  set
    current_value = current_progress.current_value + 1,
    unlocked_at = coalesce(current_progress.unlocked_at, excluded.unlocked_at),
    updated_at = now()
  returning current_progress.current_value, current_progress.unlocked_at
    into v_category_times, v_unlocked_at;

  if v_category_times = 1 and v_unlocked_at is not null then
    v_newly_unlocked := array_append(v_newly_unlocked, v_category_code);
  end if;

  select count(distinct event.event_data ->> 'category')
    into v_completed_categories
  from public.user_achievement_events as event
  where event.user_id = v_user_id
    and event.game_key = 'vocabulary'
    and event.event_type = 'category_completed';

  for v_meta in
    select achievement.code, achievement.target_value
    from public.achievements as achievement
    where achievement.code in ('vocabulary_cartographer', 'vocabulary_atlas')
      and achievement.is_active
    order by achievement.target_value
  loop
    v_unlocked_at := null;

    insert into public.user_achievement_progress as current_progress (
      user_id,
      achievement_code,
      current_value,
      unlocked_at,
      updated_at
    )
    values (
      v_user_id,
      v_meta.code,
      v_completed_categories,
      case
        when v_completed_categories >= v_meta.target_value then now()
        else null
      end,
      now()
    )
    on conflict (user_id, achievement_code) do update
    set
      current_value = greatest(current_progress.current_value, excluded.current_value),
      unlocked_at = coalesce(current_progress.unlocked_at, excluded.unlocked_at),
      updated_at = now()
    where current_progress.unlocked_at is null
    returning current_progress.unlocked_at into v_unlocked_at;

    get diagnostics v_rows = row_count;
    if v_rows = 1 and v_unlocked_at is not null then
      v_newly_unlocked := array_append(v_newly_unlocked, v_meta.code);
    end if;
  end loop;

  return jsonb_build_object(
    'newly_unlocked', to_jsonb(v_newly_unlocked),
    'category_times', v_category_times
  );
end;
$$;

create or replace view public.achievement_showcase
with (security_invoker = false)
as
select
  p.user_handle,
  a.code,
  a.game_key,
  a.title,
  a.description,
  a.icon,
  a.asset_key,
  a.rarity,
  a.display_order,
  progress.unlocked_at,
  progress.current_value as times_earned,
  a.scope_key
from public.user_achievement_progress as progress
join public.profiles as p on p.id = progress.user_id
join public.achievements as a on a.code = progress.achievement_code
where progress.unlocked_at is not null
  and a.is_active;

revoke all on function public.complete_vocabulary_category(text, uuid)
  from public, anon, authenticated;
grant execute on function public.complete_vocabulary_category(text, uuid)
  to authenticated;

revoke all on table public.achievement_showcase
  from public, anon, authenticated;
grant select on table public.achievement_showcase to anon, authenticated;

commit;
