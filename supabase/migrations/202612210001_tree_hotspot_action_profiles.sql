begin;

create table if not exists public.tree_hotspot_action_profiles (
  id uuid primary key default gen_random_uuid(),
  action_type text not null check (
    action_type in (
      'model_leaf',
      'model_flower',
      'model_trunk',
      'model_raven',
      'model_ladybug',
      'model_ant_trail'
    )
  ),
  name text not null
    check (length(name) between 1 and 60 and name = btrim(name)),
  action_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(action_data) = 'object'),
  created_at timestamptz not null default now(),
  unique (action_type, name)
);

alter table public.tree_hotspot_action_profiles enable row level security;

drop policy if exists tree_hotspot_action_profiles_select_editors
  on public.tree_hotspot_action_profiles;
create policy tree_hotspot_action_profiles_select_editors
  on public.tree_hotspot_action_profiles
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

drop policy if exists tree_hotspot_action_profiles_insert_editors
  on public.tree_hotspot_action_profiles;
create policy tree_hotspot_action_profiles_insert_editors
  on public.tree_hotspot_action_profiles
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

drop policy if exists tree_hotspot_action_profiles_update_editors
  on public.tree_hotspot_action_profiles;
create policy tree_hotspot_action_profiles_update_editors
  on public.tree_hotspot_action_profiles
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

revoke all on table public.tree_hotspot_action_profiles
  from public, anon, authenticated;
grant select, insert, update
  on table public.tree_hotspot_action_profiles
  to authenticated;

comment on table public.tree_hotspot_action_profiles is
  'Reusable named snapshots of model-specific hotspot appearance and animation settings.';

commit;
