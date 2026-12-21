begin;

alter table public.tree_hotspot_routes
  add column if not exists loop_sequence boolean not null default false;

comment on column public.tree_hotspot_routes.loop_sequence is
  'Whether reaching this route destination restarts the linked hotspot sequence from that destination.';

commit;
