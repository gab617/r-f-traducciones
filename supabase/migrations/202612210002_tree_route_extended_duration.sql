begin;

alter table public.tree_hotspot_routes
  drop constraint if exists tree_hotspot_routes_duration_ms_check;

alter table public.tree_hotspot_routes
  add constraint tree_hotspot_routes_duration_ms_check
  check (duration_ms between 300 and 10000);

comment on column public.tree_hotspot_routes.duration_ms is
  'Route travel duration in milliseconds; lower values move faster, up to 10000 ms per segment.';

commit;
