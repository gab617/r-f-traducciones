begin;

alter table public.tree_hotspots
  drop constraint if exists tree_hotspots_action_type_check;

alter table public.tree_hotspots
  add constraint tree_hotspots_action_type_check
  check (
    action_type in (
      'unassigned',
      'initial_view',
      'look',
      'zoom',
      'model_leaf',
      'model_flower',
      'model_trunk',
      'model_raven',
      'model_ladybug',
      'achievement'
    )
  );

commit;
