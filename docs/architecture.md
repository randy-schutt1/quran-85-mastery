# Architecture

## Principles

1. **Local-first data from the foundation.** No backend. All content and
   progress stay in the browser. The app itself is loaded from its server on
   every opening and keeps no copy in the browser (see `deployment-notes.md`).
2. **Content vs progress are separate.** Curriculum/vocab/examples live in
   imported content packs; review state/attempts/notes/sessions are the user's
   progress.
3. **Verified vs draft is explicit.** Every vocab item and Quran example carries
   a `verified` boolean and `SourceMetadata`. Unverified records are hidden from
   the learner unless a developer setting enables draft review.
4. **The review algorithm is isolated** behind `src/services/spaced-review.ts`
   so it can be replaced (e.g. with FSRS) without touching the UI.
5. **Logic out of components.** Pure, tested services hold the math; components
   render.
6. **Schema versioning** for IndexedDB (`DB_SCHEMA_VERSION`) and exports
   (`PROGRESS_SCHEMA_VERSION`, content-pack `schemaVersion`).

## Module map

```
src/
  domain/        types.ts · schemas.ts (Zod) · content-pack.ts (validator)
  data/          curriculum-roadmap.ts (public structure) · demo-content-pack.ts
  db/            database.ts (Dexie) · repositories/* (content/review/progress/library)
  services/      spaced-review · mastery · unlock · recommendations
                 review-queue · immersion · import-export · session-helpers
  state/         settings-store (zustand) · useStudyData (reactive aggregate)
  i18n/          strings.ts · L.tsx (immersion-aware label) · useImmersion.ts
  components/    ui/* · arabic/* · layout/AppShell
  features/      onboarding · today · roadmap · learn · review · quran-apply
                 progress · library · settings
  app/           App.tsx (router)
```

## IndexedDB tables (Dexie v1)

`appState`, `contentPacks`, `lessons`, `vocabularyItems`, `quranExamples`,
`reviewCardStates`, `reviewAttempts`, `studyNotes`, `lessonProgress`,
`studySessions`, `libraryFiles`, `settings`.

UI components never call Dexie directly except through `db/repositories/*` and
the `useStudyData` / `useLiveQuery` reactive layer.

## Review engine

Per vocabulary item there are up to three independent cards: `arabic_to_english`,
`english_to_arabic`, and (when a verified example exists) `ayah_context`.

Ratings → scheduling (see `spaced-review.ts` for the exact formula). New cards:
Again +10m / Hard,Good +1d / Easy +4d. Existing cards multiply the previous
interval (Hard ×1.2, Good ×2.4, Easy ×3.5), capped at 180 days. A card is
**stable** at ≥3 correct streak and ≥14-day interval; an item is **stable** when
both bidirectional cards are stable (context is a bonus, never a blocker).

## Mastery & recommendations

`mastery.ts` computes a transparent 0..1 score per item (streak + interval −
lapse penalty), averaged for lesson mastery (null when no items). `unlock.ts`
unlocks the next lesson at ≥70% mastery (soft guidance, all lessons
previewable). `recommendations.ts` builds the daily plan in priority order:
overdue → due → recently missed → weakest → connected ayat → new words (capped
at the daily target).

## Immersion

`immersion.ts` maps curriculum position → level 0–3, and `i18n/L.tsx` renders
every chrome label per the active level. Auto-derived from the active lesson's
Part; overridable in Settings.

## Import / export

`import-export.ts` builds a Zod-validated progress backup (no PDF blobs) and a
content-pack export. Progress import previews a summary, supports **merge** or
**replace**, and writes a safety backup before a destructive replace.

## Known tradeoffs

- **Single active content pack** (V1). Installing a pack clears the content
  tables. Multi-pack merging is a future extension.
- **Self-graded review** — typed Arabic matching is intentionally optional;
  Arabic keyboards vary, so self-grading is the default.
- The web manifest currently uses a single scalable SVG icon; rasterised PNG icons
  are a polish follow-up.

## Future migration path (optional multi-device sync)

The repository layer is the only thing that touches storage. A future sync layer
would sit behind those repositories (e.g. an encrypted export pushed to the
user's own storage), leaving domain/services/UI untouched. No sacred content
would ever be synced through a third party without explicit, verified handling.
