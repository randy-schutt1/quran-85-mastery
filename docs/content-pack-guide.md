# Content-pack guide

A **content pack** is a single JSON file holding the private learning content:
lessons, vocabulary, and verified Qur'anic examples. The app ships with **no**
real course content — you build your pack locally and import it.

## Why packs are not committed

The workbook is personal-use-only. Keeping content in an imported pack (rather
than bundled into the app) preserves that boundary, keeps unverified sacred text
out of the learner experience, and lets the public app shell be deployed safely.
Store your real pack in the gitignored `private-content/` folder.

## Schema overview

```jsonc
{
  "schemaVersion": 1,
  "id": "my-private-pack",
  "title": "How to Understand the Qur'an — my pack",
  "createdAt": "2026-05-29T00:00:00.000Z",
  "lessons": [ /* Lesson[] */ ],
  "vocabularyItems": [ /* VocabularyItem[] */ ],
  "quranExamples": [ /* QuranExample[] */ ]
}
```

Lesson IDs should match the public roadmap (`part-1-l01` … `part-3-l16`) so your
words attach to the right roadmap cards. The roadmap order is in
`src/data/curriculum-roadmap.ts`.

### Minimal example (synthetic, safe to copy)

```json
{
  "schemaVersion": 1,
  "id": "example-pack",
  "title": "Example pack",
  "createdAt": "2026-05-29T00:00:00.000Z",
  "lessons": [
    {
      "id": "part-1-l04",
      "partId": "part-1",
      "order": 3,
      "title": "Prepositions",
      "vocabularyItemIds": ["v-min"],
      "prerequisiteLessonIds": ["part-1-l03"]
    }
  ],
  "vocabularyItems": [
    {
      "id": "v-min",
      "lessonId": "part-1-l04",
      "arabic": "مِنْ",
      "englishMeanings": ["from", "of"],
      "category": "preposition",
      "root": "—",
      "frequency": 3226,
      "exampleAyahIds": ["a-min-1"],
      "source": { "sourceFile": "workbook", "sourcePage": 42, "sourceLabel": "Prepositions" },
      "verified": true
    }
  ],
  "quranExamples": [
    {
      "id": "a-min-1",
      "surahNumber": 1,
      "ayahNumber": 2,
      "arabicText": "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ",
      "englishTranslation": "All praise is for Allah—Lord of all worlds.",
      "translationSource": "Your chosen, attributed translation",
      "highlightedSegments": [],
      "source": {
        "sourceFile": "mushaf",
        "sourceLabel": "Al-Fatihah 1:2",
        "verifiedBy": "your name",
        "verifiedAt": "2026-05-29",
        "verificationNotes": "Checked against a printed mushaf."
      },
      "verified": true
    }
  ]
}
```

## Building a private pack locally

1. Work page by page through the workbook. Keep `sourcePage` on every item.
2. For verbs (Part III), fill the `morphology` fields (`measure`, `past`,
   `present`, `imperative`, `gerund`, `activeParticiple`, `passiveParticiple`).
3. Enter Qur'anic Arabic **by hand from a trusted mushaf**, preserving every
   diacritic. Do **not** OCR the scanned PDF and trust the output.
4. Set `verified: true` only after a human has checked the text and source.

## Validate it

```bash
npm run validate:content -- private-content/my-pack.json
```

The validator reports duplicate IDs (errors), dangling references (warnings),
and counts unverified examples (which the app hides from the learner).

## Sacred-text verification checklist

- [ ] Arabic text matches a trusted printed/established mushaf exactly.
- [ ] All diacritics preserved.
- [ ] Surah/ayah numbers correct.
- [ ] Translation is from a named, attributed source (no paraphrase passed off
      as translation).
- [ ] `highlightedSegments` text appears **verbatim** in `arabicText`.
- [ ] `verified` set to `true` only after human review; `source` filled in.
- [ ] No AI-generated tafsir, translation, or "example" text anywhere.

## Page-source metadata expectations

Every vocabulary item and example should carry enough `SourceMetadata` to trace
it back: `sourceFile`, `sourcePage` (where applicable), `sourceLabel`, and for
sacred examples `verifiedBy` / `verifiedAt` / `verificationNotes`.
