# Quran 85 Mastery — project guide

Private, local-first Quranic-Arabic study PWA. Single learner. Built from
`quran-85-claude-code-master-prompt.md`.

## Stack deviation (documented per apps/ convention)

This project **does not** use the `apps/` Next.js default. It is a **Vite +
React + TypeScript + Tailwind + Dexie** static app with **no backend, no auth,
and no cloud DB**. Reason: it handles personal-use-only source material and
sacred text, and all data must stay on the device. A server stack would be
wrong here. Do not "upgrade" it to Next.js.

## No offline copy of the app (owner's decision, 2026-10-10)

After an audit of the apps kept on the phone, the owner said: "make them 'Every
load from the server'. Also ensure that they are always fresh." So:

- **There is no service worker and nothing of the app is kept in the browser.**
  `vite-plugin-pwa` is gone. Every opening loads the app from its server; a
  built copy does not open without it. Do not add offline caching back unless
  the owner asks.
- Each build has a name (`vite.config.ts` → `dist/version.json`). A copy that
  stays open asks which build is published when it comes to the front and loads
  itself again, once, if it is not the one running — never during a review
  session (`src/app/keep-current.ts`).
- `public/sw.js` only retires the worker that earlier production builds
  installed. Keep it.
- `node e2e/update.mjs [old-dist] [webkit|chromium]` checks all of this in a
  real browser. Run it after changing how the app updates.

## Hard rules

- **Never commit** `*.pdf` / `*.docx` / `private-content/` / `private-assets/`.
  These are personal-use-only and (for the mushaf) sacred. `.gitignore` enforces
  it — keep it that way.
- **Sacred-text governance** (see `docs/privacy-and-sacred-text-policy.md`):
  never fabricate or OCR-then-trust Qur'anic text; preserve diacritics; Quran
  Apply shows `verified: true` examples only; no AI-generated tafsir.
- **Content vs progress stay separate.** Curriculum/vocab/examples come from
  imported content packs; user progress is review state/attempts/notes/sessions.
- **Review math lives in `src/services/`** (pure, tested). Keep it out of
  components. The spaced-review engine is swappable behind its module.
- The folder name must have **no `%` or spaces** — Vite/PostCSS percent-decodes
  the path and breaks. (This is why it's `quran-85-mastery`, not
  `85% Quran Class`.)

## Progressive immersion

`src/services/immersion.ts` + `src/i18n/L.tsx` shift the UI from English →
bilingual → Arabic-led → Arabic-immersion as the learner advances through the
three Parts. Add new UI strings to `src/i18n/strings.ts` (en + ar) and render
them with `<L k="..."/>`, never hard-coded text.

## Verify before declaring done

```bash
npm run build && npm test && npm run e2e
```

All three must pass. Keep the app runnable after every commit.

## Workspace wiring (completion gate — see ~/projects/apps/CLAUDE.md)

- [x] Git remote at `github.com/abdarrazzaq981/quran-85-mastery`
- [x] Entry in `forge/portfolio/forge-portal/launcher.js` PROJECTS
      (`folder: 'apps/quran-85-mastery'`, port 3022)
- [x] Card in `forge/portfolio/forge-portal/src/data/forges.js`
- [x] `./start.sh` works locally
