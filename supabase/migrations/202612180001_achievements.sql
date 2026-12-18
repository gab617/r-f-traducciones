begin;

-- Public definitions for the achievement collection.
-- The browser reads the limited achievement_catalog view, not this table.
create table if not exists public.achievements (
  code text primary key,
  game_key text not null
    check (game_key in ('vocabulary', 'math', 'cosmos', 'aventura')),
  scope_key text,
  trigger_key text not null,
  title text not null,
  description text not null,
  icon text not null,
  asset_key text not null,
  rarity text not null default 'common'
    check (rarity in ('common', 'uncommon', 'rare', 'epic', 'legendary')),
  target_value integer not null default 1
    check (target_value > 0),
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- A row is created/updated by trusted database functions when an event
-- advances an achievement. Direct client writes are intentionally denied.
create table if not exists public.user_achievement_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_code text not null
    references public.achievements(code) on delete restrict,
  current_value integer not null default 0
    check (current_value >= 0),
  unlocked_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, achievement_code)
);

-- Private event ledger. event_key is an idempotency key:
-- category replays use a new completion key; discoveries use the stable body key.
create table if not exists public.user_achievement_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_key text not null
    check (game_key in ('vocabulary', 'math', 'cosmos', 'aventura')),
  event_type text not null,
  event_key text not null,
  event_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(event_data) = 'object'),
  occurred_at timestamptz not null default now(),
  primary key (user_id, game_key, event_type, event_key)
);

alter table public.achievements enable row level security;
alter table public.user_achievement_progress enable row level security;
alter table public.user_achievement_events enable row level security;

-- Only the signed-in owner can inspect their own progress or event history.
drop policy if exists user_achievement_progress_select_own
  on public.user_achievement_progress;
create policy user_achievement_progress_select_own
  on public.user_achievement_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists user_achievement_events_select_own
  on public.user_achievement_events;
create policy user_achievement_events_select_own
  on public.user_achievement_events
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- No client role can directly create or edit definitions, progress, or events.
revoke all on table public.achievements
  from public, anon, authenticated;
revoke all on table public.user_achievement_progress
  from public, anon, authenticated;
revoke all on table public.user_achievement_events
  from public, anon, authenticated;

grant select on table public.user_achievement_progress to authenticated;
grant select on table public.user_achievement_events to authenticated;

-- The catalogue view exposes display metadata only.
create or replace view public.achievement_catalog
with (security_invoker = false)
as
select
  code,
  game_key,
  scope_key,
  title,
  description,
  icon,
  asset_key,
  rarity,
  target_value,
  display_order
from public.achievements
where is_active;

revoke all on table public.achievement_catalog
  from public, anon, authenticated;
grant select on table public.achievement_catalog to anon, authenticated;

-- Public showcase for the ranking. This view intentionally bypasses the
-- private-table RLS policies but returns only a whitelist of non-sensitive
-- fields: handle and unlocked achievement presentation data. It never returns
-- auth user IDs, email addresses, or in-progress achievement counters.
create or replace view public.achievement_showcase
with (security_invoker = false)
as
select
  p.user_handle,
  a.code,
  a.game_key,
  a.title,
  a.description,
  a.icon,
  a.asset_key,
  a.rarity,
  a.display_order,
  progress.unlocked_at
from public.user_achievement_progress as progress
join public.profiles as p on p.id = progress.user_id
join public.achievements as a on a.code = progress.achievement_code
where progress.unlocked_at is not null
  and a.is_active;

revoke all on table public.achievement_showcase
  from public, anon, authenticated;
grant select on table public.achievement_showcase to anon, authenticated;

-- Seed the existing English category insignias and the first cross-game set.
-- Actual unlock rules will be implemented in SECURITY DEFINER RPCs in a later
-- migration; authenticated clients will not be allowed to self-award these.
insert into public.achievements (
  code, game_key, scope_key, trigger_key, title, description,
  icon, asset_key, rarity, target_value, display_order
)
values
  ('vocabulary_animales', 'vocabulary', 'animales', 'vocabulary.category_completed',
   'Guardián de los animales', '¡La fauna ya cuenta con un gran aliado!',
   '🐾', 'vocabulary/animales', 'common', 1, 10),
  ('vocabulary_comidas', 'vocabulary', 'comidas', 'vocabulary.category_completed',
   'Chef explorador', '¡Dominaste el menú de palabras!',
   '🥇', 'vocabulary/comidas', 'common', 1, 20),
  ('vocabulary_colores', 'vocabulary', 'colores', 'vocabulary.category_completed',
   'Maestro del arcoíris', '¡Todos los colores están en tu paleta!',
   '🌈', 'vocabulary/colores', 'common', 1, 30),
  ('vocabulary_numeros', 'vocabulary', 'numeros', 'vocabulary.category_completed',
   'Genio de los números', '¡Cada número cuenta con vos!',
   '🔢', 'vocabulary/numeros', 'common', 1, 40),
  ('vocabulary_cuerpo', 'vocabulary', 'cuerpo', 'vocabulary.category_completed',
   'Experto del cuerpo', '¡Ya conocés cada parte de memoria!',
   '💪', 'vocabulary/cuerpo', 'common', 1, 50),
  ('vocabulary_ropa', 'vocabulary', 'ropa', 'vocabulary.category_completed',
   'Diseñador de palabras', '¡Completaste tu colección de prendas!',
   '👑', 'vocabulary/ropa', 'common', 1, 60),
  ('vocabulary_casa', 'vocabulary', 'casa', 'vocabulary.category_completed',
   'Explorador del hogar', '¡Cada rincón tiene su nombre!',
   '🏠', 'vocabulary/casa', 'common', 1, 70),
  ('vocabulary_escuela', 'vocabulary', 'escuela', 'vocabulary.category_completed',
   'Mente brillante', '¡Te graduaste de esta categoría!',
   '🎓', 'vocabulary/escuela', 'common', 1, 80),
  ('vocabulary_naturaleza', 'vocabulary', 'naturaleza', 'vocabulary.category_completed',
   'Explorador de la naturaleza', '¡El planeta suma un gran conocedor!',
   '🌱', 'vocabulary/naturaleza', 'common', 1, 90),
  ('vocabulary_transportes', 'vocabulary', 'transportes', 'vocabulary.category_completed',
   'Piloto experto', '¡Listo para viajar por todo el vocabulario!',
   '🚀', 'vocabulary/transportes', 'common', 1, 100),
  ('vocabulary_juguetes', 'vocabulary', 'juguetes', 'vocabulary.category_completed',
   'Coleccionista de juguetes', '¡Sumaste todas las palabras a tu colección!',
   '🧸', 'vocabulary/juguetes', 'common', 1, 110),
  ('vocabulary_musica', 'vocabulary', 'musica', 'vocabulary.category_completed',
   'Director de orquesta', '¡Le pusiste ritmo a cada palabra!',
   '🎼', 'vocabulary/musica', 'common', 1, 120),
  ('vocabulary_deportes', 'vocabulary', 'deportes', 'vocabulary.category_completed',
   'Campeón de vocabulario', '¡Victoria perfecta en esta categoría!',
   '🏆', 'vocabulary/deportes', 'common', 1, 130),
  ('vocabulary_emociones', 'vocabulary', 'emociones', 'vocabulary.category_completed',
   'Experto en emociones', '¡Reconocés cada emoción con confianza!',
   '💛', 'vocabulary/emociones', 'common', 1, 140),
  ('vocabulary_profesiones', 'vocabulary', 'profesiones', 'vocabulary.category_completed',
   'Descubridor de profesiones', '¡Conocés todos estos oficios y profesiones!',
   '🧭', 'vocabulary/profesiones', 'common', 1, 150),
  ('vocabulary_cartographer', 'vocabulary', null, 'vocabulary.distinct_categories',
   'Cartógrafo del vocabulario', 'Completaste cinco categorías distintas.',
   '🗺️', 'vocabulary/cartographer', 'uncommon', 5, 160),
  ('vocabulary_atlas', 'vocabulary', null, 'vocabulary.distinct_categories',
   'Atlas verbal', 'Dominaste todas las categorías de Inglés.',
   '🌐', 'vocabulary/atlas', 'legendary', 15, 170),
  ('math_chain_10', 'math', null, 'math.best_streak',
   'Cadena de cálculo', 'Resolviste diez ejercicios seguidos sin fallar.',
   '⛓️', 'math/chain-10', 'rare', 10, 210),
  ('math_campaign_complete', 'math', null, 'math.campaign_completed',
   'Órbita completa', 'Terminaste todas las etapas de la campaña.',
   '🪐', 'math/campaign-complete', 'epic', 1, 220),
  ('cosmos_first_contact', 'cosmos', null, 'cosmos.body_discovered',
   'Primer contacto', 'Descubriste tu primer astro.',
   '📡', 'cosmos/first-contact', 'common', 1, 310),
  ('cosmos_planet_cartographer', 'cosmos', null, 'cosmos.planets_discovered',
   'Cartógrafo cósmico', 'Exploraste los ocho planetas del sistema solar.',
   '🌌', 'cosmos/planet-cartographer', 'epic', 8, 320),
  ('adventure_dual_expedition', 'aventura', null, 'aventura.distinct_modes_completed',
   'Doble expedición', 'Alcanzaste la meta en los dos estilos de aventura.',
   '🧭', 'aventura/dual-expedition', 'rare', 2, 410),
  ('adventure_full_lives', 'aventura', null, 'aventura.full_lives_victory',
   'Corazón de acero', 'Completaste una aventura sin perder vidas.',
   '❤️', 'aventura/full-lives', 'epic', 1, 420)
on conflict (code) do update
set
  game_key = excluded.game_key,
  scope_key = excluded.scope_key,
  trigger_key = excluded.trigger_key,
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  asset_key = excluded.asset_key,
  rarity = excluded.rarity,
  target_value = excluded.target_value,
  display_order = excluded.display_order;

commit;
