begin;

create table if not exists public.tree_hotspot_editors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.tree_hotspot_editors enable row level security;

drop policy if exists tree_hotspot_editors_select_own
  on public.tree_hotspot_editors;
create policy tree_hotspot_editors_select_own
  on public.tree_hotspot_editors
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.tree_hotspot_editors
  from public, anon, authenticated;
grant select on table public.tree_hotspot_editors to authenticated;

create table if not exists public.tree_hotspots (
  id uuid primary key default gen_random_uuid(),
  tree_id text not null,
  image_number smallint not null
    check (image_number between 1 and 24),
  u double precision not null check (u between 0 and 1),
  v double precision not null check (v between 0 and 1),
  label text not null default '',
  action_type text not null default 'unassigned',
  action_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(action_data) = 'object'),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists tree_hotspots_tree_order_idx
  on public.tree_hotspots (tree_id, display_order, created_at);

alter table public.tree_hotspots enable row level security;

drop policy if exists tree_hotspots_read_all
  on public.tree_hotspots;
create policy tree_hotspots_read_all
  on public.tree_hotspots
  for select
  to anon, authenticated
  using (true);

drop policy if exists tree_hotspots_insert_editors
  on public.tree_hotspots;
create policy tree_hotspots_insert_editors
  on public.tree_hotspots
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

drop policy if exists tree_hotspots_update_editors
  on public.tree_hotspots;
create policy tree_hotspots_update_editors
  on public.tree_hotspots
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

drop policy if exists tree_hotspots_delete_editors
  on public.tree_hotspots;
create policy tree_hotspots_delete_editors
  on public.tree_hotspots
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

revoke all on table public.tree_hotspots
  from public, anon, authenticated;
grant select on table public.tree_hotspots to anon, authenticated;
grant insert, update, delete on table public.tree_hotspots to authenticated;

comment on table public.tree_hotspots is
  'Normalized equirectangular interaction coordinates and future action metadata for each tree panorama.';
comment on column public.tree_hotspots.u is
  'Horizontal normalized panorama coordinate in the range [0, 1].';
comment on column public.tree_hotspots.v is
  'Vertical normalized panorama coordinate in the range [0, 1], from top to bottom.';

-- To authorize an editor after they have signed in with Google, run in the
-- Supabase SQL editor:
-- insert into public.tree_hotspot_editors (user_id)
-- select id from auth.users where email = '<editor-email>'
-- on conflict (user_id) do nothing;

commit;
