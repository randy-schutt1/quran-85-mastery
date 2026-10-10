# Quran 85 Mastery

A **private, local-first** study companion for learning the recurring words of
the Qur'an, built around the workbook *How to understand the Qur'an in Arabic*.
It is designed for a single learner and grows with you: the interface starts in
English and **becomes increasingly Arabic** as you advance through the three
curriculum stages.

> This app does **not** claim you will understand exactly 85% of the Qur'an.
> The percentages are estimates taken from the workbook. Labels throughout use
> careful language like "Approx. 65–85% vocabulary stage."

## What it does

- **Today** — a calm daily plan: what's due, what's new, where you are.
- **Roadmap** — the three workbook stages (Foundations → Thematic Vocabulary →
  Verb Mastery), studied in order with soft mastery-based unlocking.
- **Learn** — distraction-free vocabulary cards with root, morphology (for
  verbs), frequency, source page, notes, and a verified badge.
- **Review** — one spaced-review engine with presets (due, overdue, weakest,
  Arabic→English, English→Arabic, Quranic context, mixed…).
- **Quran Apply** — recognise studied words inside **human-verified** Qur'anic
  examples only. No generated text, ever.
- **Progress** — honest analytics that distinguish *seen* / *reviewing* /
  *stable*, with recall accuracy by direction and weak-word lists.
- **Library** — keep reference PDFs (like your workbook) on your device only.
- **Settings & Data** — JSON import/export of progress and content packs.

### Progressive Arabic immersion

The UI chrome shifts as you move through the curriculum:

| Level | Where | Presentation |
|------:|-------|--------------|
| 0 | Start of Part I | English-led, Arabic as a quiet subtitle |
| 1 | Latter Part I | Bilingual, equal weight |
| 2 | Part II | Arabic-led, English as a quiet subtitle |
| 3 | Part III | Arabic interface; English on demand (hover) |

It's automatic by default and can be pinned manually in **Settings → Arabic
immersion**.

## Local-first architecture

- No backend, no accounts, no cloud database.
- All progress lives in this browser's **IndexedDB** (via Dexie).
- **Nothing of the app itself is kept in the browser.** Every opening loads it
  from wherever it is served, so it is always the published build; a copy left
  open moves to a newer build by itself when it comes to the front, never
  during a review session. A built copy therefore needs its server to open
  (owner's decision, 2026-10-10 — see [`CLAUDE.md`](./CLAUDE.md)).
- Installable to a Home Screen (web manifest), with no offline copy.
- Learning *content* (word lists, verified examples) is separated from your
  *progress* and is loaded through privately-imported **content packs** — never
  bundled into the app.

## Tech stack

Vite · React · TypeScript · Tailwind CSS · React Router · Dexie (IndexedDB) ·
Zod · Lucide icons · Vitest · Playwright.

> **Stack note:** this app intentionally deviates from the `apps/` Next.js
> default. A private, sacred-text study tool must run with no backend and keep
> all data on the device — a static Vite app is the right fit. See
> [`CLAUDE.md`](./CLAUDE.md).

## Getting started

```bash
npm install
npm run dev        # http://localhost:5190  (or ./start.sh)
```

### Commands

| Command | What |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | Playwright smoke tests |
| `npm run lint` | ESLint |
| `npm run validate:content -- pack.json` | Validate a content pack |
| `npm run validate:progress -- backup.json` | Validate a progress backup |

## Privacy warning — private source files

The workbook and related PDFs are **personal-use-only** and must never be
committed or deployed. `.gitignore` blocks `*.pdf`, `*.docx`, and the
`private-*/` folders. Import your reference PDFs through **Library** (they stay
in IndexedDB on your device) and your word lists through a **content pack**.
See [`docs/privacy-and-sacred-text-policy.md`](./docs/privacy-and-sacred-text-policy.md).

## Importing your private content

1. Build a content-pack JSON locally (see
   [`docs/content-pack-guide.md`](./docs/content-pack-guide.md)).
2. Validate it: `npm run validate:content -- my-pack.json`.
3. In the app: **Settings → Content pack → Import pack**, or import during
   onboarding.
4. Quran Apply only shows examples whose records are `verified: true`.

Keep your real pack in the gitignored `private-content/` folder.

## Deployment caution

If you ever deploy this, deploy **only the app shell**. Never include private
course files or substantial extracted content. Each browser imports content
locally. See [`docs/deployment-notes.md`](./docs/deployment-notes.md).

## Documentation

- [`docs/architecture.md`](./docs/architecture.md)
- [`docs/content-pack-guide.md`](./docs/content-pack-guide.md)
- [`docs/privacy-and-sacred-text-policy.md`](./docs/privacy-and-sacred-text-policy.md)
- [`docs/local-library-guide.md`](./docs/local-library-guide.md)
- [`docs/deployment-notes.md`](./docs/deployment-notes.md)
