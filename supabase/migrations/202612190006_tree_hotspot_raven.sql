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
      'model_trunk',
      'model_raven'
    )
  );

comment on column public.tree_hotspots.action_type is
  'Interaction task: view, telescope zoom, simple 3D tree model, or flying raven.';

commit;
