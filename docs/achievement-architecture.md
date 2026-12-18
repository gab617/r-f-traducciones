# Achievement system — first-pass design

The user reports that the baseline SQL migration has been run in Supabase; this
workspace cannot independently inspect the remote project. The migration lives
in `supabase/migrations/202612180001_achievements.sql`.

## Scope and decisions

- Supabase Auth users (Google) receive persistent achievements first.
- Express/MySQL accounts and scores remain in the legacy backend but are excluded
  from the active ranking; their former top three are shown as honorary mentions.
- The ranking may publicly show unlocked badge metadata beside a user's handle.
- The base achievement/progress/event tables remain protected by RLS. The public
  showcase view is an explicit whitelist: handle, badge display metadata, and
  unlock timestamp only. It never exposes auth UUIDs, emails, or private progress.
- Direct client inserts/updates to achievement progress or events are denied.
  Game events will be recorded through narrowly scoped database RPCs.
- Category replay continues to award its +1 English point each time. The
  category badge itself is unlocked once; points and achievements are separate.

## Database model

- `achievements`: public-facing catalog metadata and event/threshold keys.
- `user_achievement_progress`: one row per Auth user and achievement; stores
  progress and the first unlock time.
- `user_achievement_events`: private, idempotent event ledger used by RPCs to
  prevent retries from double-counting an event.
- `achievement_catalog`: public read-only view of active catalog entries.
- `achievement_showcase`: public read-only view for the ranking, filtered to
  unlocked achievements.

The migration seeds the 15 existing English category badges plus an initial set
for the other games. The follow-up migration
`supabase/migrations/202612180002_vocabulary_achievement_rpc.sql` adds the
authenticated, idempotent English-category award function. It records category
events, unlocks the category badge once, and advances the five-category/all-
categories milestones. Math, Cosmos, and Aventura still need their own validated
event adapters and award RPCs.

`supabase/migrations/202612180003_vocabulary_banner_counts.sql` changes the
category badge's `current_value` into its number of completions, exposes that
count as `times_earned` in the public showcase, and backfills counts from events
already recorded by migration 002. Completions before event logging began cannot
be reconstructed from aggregate points.

## Frontend module boundary

Keep Supabase calls and badge presentation out of `Home.jsx` and the game
screens. The public showcase module has been started as:

```text
src/features/achievements/
  assets/
    manifest.js
    banners/
      vocabulary/
      math/
      cosmos/
      aventura/
  components/
    AchievementCollectionModal.jsx
    AchievementMark.jsx
    AchievementUnlockNotice.jsx
    ProfileAchievements.jsx
    RankingAchievementList.jsx
  hooks/
    useAchievements.js
    usePublicAchievementShowcase.js
  services/
    achievementService.js
  events/
    vocabularyEvents.js
    mathEvents.js
    cosmosEvents.js
    aventuraEvents.js
```

`achievementService.js` uses the existing shared Supabase client, and
`usePublicAchievementShowcase.js` loads and groups the public view by handle.
The ranking renders these badges only for Google/Supabase users; Express users
remain unaffected. The English game calls the category-award RPC and displays
whether the badge was newly unlocked, already owned, or failed to save. Other
game event adapters and unlock notifications are still future work. Category
badges show their completion count; milestones remain one-time achievements.
Ranking rows show achievement icons only, and selecting a player opens a modal
with the complete collection, descriptions, rarity, first-unlocked date, and
per-category completion counts. The signed-in profile reuses the same collection
modal from its own "Mis estandartes" panel. The active ranking and sign-in flow
use Google/Supabase only. Express accounts and scores are left intact in the
legacy backend, while the top three Express ranking records are preserved in
the frontend as non-competitive honorary mentions. Ranking entries require a
positive score in the selected subject; the remaining entries scroll inside a
fixed-height list, with the signed-in player's position pinned when below the
initial top eight.

The catalog stores `asset_key`, not image bytes or arbitrary URLs. Local banner
art is resolved through `assets/manifest.js`, with the catalog emoji as a
fallback. This keeps artwork versioned and avoids tying the database schema to
one image format; a Storage bucket can be considered later if art must change
without a frontend release.

## Initial achievement ideas to review

- **Inglés:** keep the existing category insignias; add Cartógrafo (five
  distinct categories) and Atlas verbal (all 15).
- **Matemáticas:** Cadena de cálculo (10 correct in a row) and Órbita completa
  (all campaign stages).
- **Cosmos:** Primer contacto (first body discovered) and Cartógrafo cósmico
  (all eight planets discovered).
- **Aventura:** Doble expedición (win both styles) and Corazón de acero (finish
  with all lives).

## Implementation sequence

1. User reports running the base migration; independently verify its tables,
   RLS, views, and catalog rows in the Supabase dashboard.
2. User runs migrations 002 and 003 in Supabase.
3. Test category unlocks, repeat counts, points, and duplicate-event handling.
4. Add one event adapter per remaining game and corresponding locked-down RPCs.
5. Test owner isolation, public-field whitelist, and
   legacy Express behavior.

## Security note

RLS and RPC scoping prevent a user from writing another user's badge rows, but
browser-submitted gameplay claims cannot prove that the game was played
honestly. Strong anti-cheat validation would require trusted server-side game
logic.
