# Privacy & sacred-text policy

## Personal-use-only source materials

The workbook *How to understand the Qur'an in Arabic* and the related PDFs
(`HowToUnderstand85ofQuranBookmarks.pdf`, `standard1-quran.pdf`,
`80_Percent_Quranic_Words_English.pdf`) are **personal-use-only**. They must
never be copied into the app bundle, a public folder, or a Git commit.

`.gitignore` enforces this by blocking `*.pdf`, `*.docx`, and `private-assets/`,
`private-content/`, `source-materials/`.

## No private source files in Git or static builds

- Reference PDFs are imported through **Library** and stored only in this
  browser's IndexedDB. They are never included in progress exports.
- Word lists and examples live in privately-imported **content packs**, kept in
  the gitignored `private-content/` folder.
- Any future deployment ships **only the app shell** — see
  [`deployment-notes.md`](./deployment-notes.md).

## Sacred-text governance (non-negotiable)

1. Do not fabricate Qur'anic Arabic, translations, tafsir, or citations.
2. Do not OCR the scanned mushaf and treat the result as authoritative.
3. Do not silently "correct" Qur'anic, Arabic, or classical text — flag
   uncertainty for human review instead.
4. Preserve Arabic diacritics exactly.
5. Render Arabic right-to-left correctly (`dir="rtl"`, `lang="ar"`).
6. Keep Qur'anic text, workbook explanations, translations, and personal notes
   visually distinct.
7. Every Quran example record carries a `verified` flag and `source` metadata.
8. AI-generated Qur'an explanations are out of scope.
9. Any record that is not human-verified shows a visible review status and is
   **not** presented as authoritative learning content by default.

## Human verification requirement

Content only reaches the learner experience when `verified: true`. Quran Apply
shows verified examples **only**. The developer setting "Allow draft content
review" exists solely for authoring and is off by default.

## No AI-generated tafsir or authoritative sacred content

The app never generates Qur'anic text, translations, or tafsir. A future version
may *link out* to a trusted external resource, but will not synthesise sacred
content.
