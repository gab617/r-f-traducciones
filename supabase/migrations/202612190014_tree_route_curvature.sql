begin;

alter table public.tree_hotspot_routes
  add column curvature numeric(3, 2) not null default 1
  check (curvature between 0 and 2);

comment on column public.tree_hotspot_routes.curvature is
  'Ant-trail curve multiplier: 0 is straight, 1 is the default smooth curve, and 2 is more pronounced.';

commit;
