begin;

alter table public.tree_hotspots
  drop constraint tree_hotspots_action_type_check;

alter table public.tree_hotspots
  add constraint tree_hotspots_action_type_check
  check (
    action_type in (
      'unassigned',
      'look',
      'zoom',
      'model_leaf',
      'model_flower',
      'model_trunk'
    )
  );

comment on column public.tree_hotspots.action_type is
  'Interaction task: unassigned, look, zoom, or a simple 3D leaf, flower, or trunk model.';

comment on column public.tree_hotspots.action_data is
  'Task configuration JSON; look uses durationMs, zoom uses magnification and durationMs.';

commit;
