begin;

alter table public.tree_hotspot_routes
  add column if not exists activate_destination_on_arrival boolean
    not null default false;

comment on column public.tree_hotspot_routes.activate_destination_on_arrival is
  'Whether activating a route destination should execute that destination hotspot action on arrival.';

commit;
