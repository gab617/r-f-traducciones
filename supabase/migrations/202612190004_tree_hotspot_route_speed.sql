begin;

alter table public.tree_hotspot_routes
  add column duration_ms integer not null default 850
    check (duration_ms between 300 and 2500);

comment on column public.tree_hotspot_routes.duration_ms is
  'Camera travel duration in milliseconds; lower values move faster.';

commit;
