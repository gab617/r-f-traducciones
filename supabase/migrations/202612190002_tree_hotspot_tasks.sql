begin;

alter table public.tree_hotspots
  alter column action_type set default 'zoom';

alter table public.tree_hotspots
  add constraint tree_hotspots_action_type_check
  check (action_type in ('unassigned', 'zoom'));

comment on column public.tree_hotspots.action_type is
  'Configured task for this point: unassigned or zoom. Extend with a migration when adding tasks.';
comment on column public.tree_hotspots.action_data is
  'Task configuration JSON; zoom uses magnification (2, 3 or 4) and durationMs.';

commit;
