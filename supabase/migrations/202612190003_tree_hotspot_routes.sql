begin;

alter table public.tree_hotspots
  add constraint tree_hotspots_id_tree_image_unique
  unique (id, tree_id, image_number);

create table if not exists public.tree_hotspot_routes (
  id uuid primary key default gen_random_uuid(),
  tree_id text not null,
  image_number smallint not null
    check (image_number between 1 and 24),
  from_hotspot_id uuid not null,
  to_hotspot_id uuid not null,
  created_at timestamptz not null default now(),
  constraint tree_hotspot_routes_distinct_points
    check (from_hotspot_id <> to_hotspot_id),
  constraint tree_hotspot_routes_one_destination_per_start
    unique (from_hotspot_id),
  constraint tree_hotspot_routes_from_same_panorama
    foreign key (from_hotspot_id, tree_id, image_number)
    references public.tree_hotspots (id, tree_id, image_number)
    on delete cascade,
  constraint tree_hotspot_routes_to_same_panorama
    foreign key (to_hotspot_id, tree_id, image_number)
    references public.tree_hotspots (id, tree_id, image_number)
    on delete cascade
);

create index if not exists tree_hotspot_routes_tree_idx
  on public.tree_hotspot_routes (tree_id, image_number, created_at);

alter table public.tree_hotspot_routes enable row level security;

drop policy if exists tree_hotspot_routes_read_all
  on public.tree_hotspot_routes;
create policy tree_hotspot_routes_read_all
  on public.tree_hotspot_routes
  for select
  to anon, authenticated
  using (true);

drop policy if exists tree_hotspot_routes_insert_editors
  on public.tree_hotspot_routes;
create policy tree_hotspot_routes_insert_editors
  on public.tree_hotspot_routes
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

drop policy if exists tree_hotspot_routes_update_editors
  on public.tree_hotspot_routes;
create policy tree_hotspot_routes_update_editors
  on public.tree_hotspot_routes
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

drop policy if exists tree_hotspot_routes_delete_editors
  on public.tree_hotspot_routes;
create policy tree_hotspot_routes_delete_editors
  on public.tree_hotspot_routes
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.tree_hotspot_editors as editor
      where editor.user_id = (select auth.uid())
    )
  );

revoke all on table public.tree_hotspot_routes
  from public, anon, authenticated;
grant select on table public.tree_hotspot_routes to anon, authenticated;
grant insert, update, delete on table public.tree_hotspot_routes
  to authenticated;

comment on table public.tree_hotspot_routes is
  'Directed camera routes between two interaction points on the same tree panorama.';

commit;
