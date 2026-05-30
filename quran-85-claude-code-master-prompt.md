# Claude Code Master Prompt: Quran 85 Mastery

Paste this entire prompt into Claude Code from the root of a new project repository.

---

## Role

Act as a senior product engineer, UX designer, local-first application architect, learning-science specialist, and careful implementation partner. Build the application, not merely a plan. Work methodically, keep the project runnable throughout the build, and commit to Git after every meaningful milestone.

Use good judgment. Do not add complexity simply because it is technically possible. This is a focused personal learning tool, not a public learning-management system, a social network, or a generic quiz platform.

## Product Name

**Quran 85 Mastery**

Use this as the working name throughout the codebase. Keep naming centralized so it can be changed later without searching through the whole app.

## Product Mission

Build a private, local-first Quranic Arabic study platform that helps a single learner progress systematically through the uploaded *How to understand the Qur'an in Arabic* workbook and retain the material through disciplined review.

The application must help the learner:

1. Study the curriculum in its intended sequence.
2. Learn vocabulary in both directions: Arabic to English and English to Arabic.
3. Review material before it fades using a simple spaced-review system.
4. Recognize studied words inside carefully verified Quranic examples.
5. See honest progress without overstating comprehension.
6. Keep personal notes and study history locally.
7. Import and export progress without requiring an account, backend, or internet connection.

The central learning loop is:

> Learn the words. Recall them both ways. Recognize them in Quranic context. Review them before they fade. Progress through the curriculum in order.

## Source Materials

The project may be created beside a local folder containing these private study materials:

- `HowToUnderstand85ofQuranBookmarks.pdf`
- `standard1-quran.pdf`
- `80_Percent_Quranic_Words_English.pdf`
- `Educational Platform Skill (1).docx`

Treat these as **private source materials**. The main workbook is labeled for personal use only and not for sale or distribution. Do not copy any source PDF or DOCX into `public/`, a static bundle, a deployable asset folder, or a Git commit. Do not commit substantial extracted workbook content to a public repository.

Add `.gitignore` rules for:

```gitignore
/private-assets/
/private-content/
/source-materials/
*.pdf
*.docx
```

Create a documented local import workflow instead of bundling private PDFs into the application.

## Sacred-Text Governance

Treat Quranic text with the highest care.

Non-negotiable rules:

1. Do not fabricate Quranic Arabic text, translations, tafsir, or citations.
2. Do not automatically OCR the scanned mushaf PDF and treat the OCR result as authoritative.
3. Do not silently correct Quranic, Arabic, or classical text. Flag uncertain content for review.
4. Preserve Arabic diacritics exactly when verified content is entered.
5. Render Arabic right-to-left correctly.
6. Clearly distinguish Quranic text, workbook explanations, translations, and personal notes.
7. Every Quranic example record must have a `verified` flag and source metadata.
8. AI-generated Quran explanations are out of scope.
9. Any content record that is not human-verified must display a visible review status in content-authoring or developer views and must not be shown as authoritative learning content by default.

## Product Positioning

This is not a claim that the user understands exactly 85% of the Qur'an after completing the course. The workbook itself treats these percentages as estimates. Use careful labels such as:

- `Estimated vocabulary milestone`
- `Curriculum progress`
- `Approx. 0-50% vocabulary stage`
- `Approx. 50-65% vocabulary stage`
- `Approx. 65-85% vocabulary stage`

Never display language that guarantees comprehension.

## Curriculum Structure

Model the roadmap directly around the workbook's three major parts and their ordered lessons.

### Part I: Foundations - approximately 0% to 50%

1. Demonstrative Pronouns
2. Negations & Exceptions
3. Question Words
4. Prepositions
5. Particles
6. Connectors
7. Miscellaneous
8. Addendum: Types of `ما`

### Part II: Thematic Vocabulary - approximately 50% to 65%

1. Allah's Names & Attributes
2. Attributes / Adjectives
3. Prophets and Messengers
4. Allah's Signs & Blessings
5. Deen
6. Faith
7. Deeds
8. The Last Day
9. The Present Life
10. Relatives
11. Miscellaneous
12. Broken Plurals

### Part III: Verb Mastery - approximately 65% to 85%

1. Measure II
2. Measure III
3. Measure IV - Part I
4. Measure IV - Part II
5. Measure V
6. Measure VI
7. Measure VII
8. Measure VIII
9. Measure IX
10. Measure X
11. Measure I - Variation 1
12. Measure I - Variation 2
13. Measure I - Variation 3
14. Measure I - Variation 4
15. Measure I - Variation 5
16. Addendum: Irregular Verbs

The roadmap must visually reinforce ordered progression. Later lessons may be previewed, but the default experience should encourage studying in order.

## Scope Discipline

### Build in Version 1

- Local-first React Progressive Web App
- No backend
- No authentication
- No cloud database
- No required internet connection after initial installation
- Today dashboard
- Curriculum roadmap
- Lesson workspace
- Vocabulary card study flow
- Arabic-to-English review
- English-to-Arabic review
- Quranic-context recognition flow using verified records only
- Simple spaced-review queue
- Weak-word drill
- Progress dashboard
- Local notes
- Local PDF library import and reader shell
- Local curriculum-pack import
- JSON progress export and import
- Responsive desktop and mobile layouts
- PWA installability and offline shell caching
- Clear empty states, errors, and storage warnings
- Automated tests for core learning logic
- Documentation for adding private curriculum data safely

### Do Not Build in Version 1

- Supabase
- Firebase
- Any server or serverless backend
- User accounts
- Public content publishing
- Social features
- Leaderboards
- Community features
- AI-generated explanations
- AI-generated Quranic examples
- Automatic sacred-text OCR ingestion
- Audio generation
- Complex admin panel
- Childlike gamification
- Excessive animations
- An all-purpose LMS
- A large dependency-heavy component system unless a dependency genuinely improves maintainability

## Recommended Technical Stack

Use:

- Vite
- React
- TypeScript
- Tailwind CSS
- React Router
- Dexie for IndexedDB persistence
- Zod for runtime schema validation
- `vite-plugin-pwa` for Progressive Web App behavior
- Lucide React for icons
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for a small set of end-to-end smoke tests
- ESLint and Prettier

Avoid runtime dependence on external APIs, externally hosted fonts, CDN assets, or Google Fonts. The app must remain usable offline.

For Arabic typography, use a safe local font stack such as:

```css
font-family: "Amiri Quran", "Amiri", "Noto Naskh Arabic", "Traditional Arabic", serif;
```

Do not download or bundle a font unless its license is appropriate and the addition is documented.

## Architecture Principles

1. Keep the app local-first from the foundation.
2. Separate learning content from user progress.
3. Separate sacred verified content from unverified draft content.
4. Keep the spaced-review algorithm isolated behind a service so it can be replaced later.
5. Keep business logic out of visual components where practical.
6. Use schema versioning for IndexedDB and exported JSON.
7. Prefer small composable modules over oversized components.
8. Keep the app deployable as a static PWA, but do not bundle private course materials.
9. Make the app useful even when no private content pack has been imported by showing a polished onboarding and roadmap shell.
10. Use an explicit demo mode for synthetic placeholder data only. Never label demo data as Quranic content.

## Suggested Repository Structure

Use a clean structure similar to:

```text
quran-85-mastery/
  docs/
    architecture.md
    content-pack-guide.md
    local-library-guide.md
    privacy-and-sacred-text-policy.md
    deployment-notes.md
  private-assets/               # gitignored
  private-content/              # gitignored
  public/
    icons/
  scripts/
    validate-content-pack.ts
    validate-progress-export.ts
  src/
    app/
      App.tsx
      router.tsx
      providers.tsx
    components/
      ui/
      arabic/
      dashboard/
      roadmap/
      learning/
      review/
      quran-apply/
      progress/
      library/
      settings/
    data/
      curriculum-roadmap.ts
      demo-content-pack.ts
    db/
      database.ts
      migrations.ts
      repositories/
    domain/
      curriculum.ts
      vocabulary.ts
      review.ts
      quran-example.ts
      progress.ts
      content-pack.ts
      library.ts
    features/
      onboarding/
      today/
      roadmap/
      learn/
      review/
      quran-apply/
      progress/
      library/
      settings/
    services/
      spaced-review.ts
      mastery.ts
      recommendations.ts
      import-export.ts
      local-library.ts
    styles/
      index.css
    test/
      fixtures/
      setup.ts
    main.tsx
  e2e/
  index.html
  package.json
  vite.config.ts
  README.md
```

This is guidance, not a rigid requirement. Keep the final structure clean and easy to navigate.

## Domain Model

Create TypeScript types and Zod schemas. Use stable string IDs.

### Curriculum Part

```ts
type CurriculumPart = {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  coverageStart: number;
  coverageEnd: number;
  accent: "blue" | "turquoise" | "amber";
  lessonIds: string[];
};
```

### Lesson

```ts
type Lesson = {
  id: string;
  partId: string;
  order: number;
  title: string;
  subtitle?: string;
  sourcePages?: number[];
  orientation?: string;
  vocabularyItemIds: string[];
  prerequisiteLessonIds: string[];
  estimatedSessions?: number;
};
```

### Vocabulary Item

```ts
type VocabularyItem = {
  id: string;
  lessonId: string;
  arabic: string;
  englishMeanings: string[];
  category: string;
  root?: string;
  frequency?: number;
  notes?: string[];
  morphology?: {
    measure?: string;
    past?: string;
    present?: string;
    imperative?: string;
    gerund?: string;
    activeParticiple?: string;
    passiveParticiple?: string;
  };
  exampleAyahIds: string[];
  source: SourceMetadata;
  verified: boolean;
};
```

### Quran Example

```ts
type QuranExample = {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  englishTranslation?: string;
  translationSource?: string;
  highlightedSegments: Array<{
    text: string;
    vocabularyItemId: string;
  }>;
  source: SourceMetadata;
  verified: boolean;
};
```

### Source Metadata

```ts
type SourceMetadata = {
  sourceFile: string;
  sourcePage?: number;
  sourceLabel?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNotes?: string;
};
```

### Review Direction

```ts
type ReviewDirection = "arabic_to_english" | "english_to_arabic" | "ayah_context";
```

### Review Card State

```ts
type ReviewCardState = {
  id: string;
  vocabularyItemId: string;
  direction: ReviewDirection;
  dueAt: string;
  intervalDays: number;
  ease: number;
  correctStreak: number;
  lapseCount: number;
  reviewCount: number;
  lastReviewedAt?: string;
};
```

### Review Attempt

```ts
type ReviewAttempt = {
  id: string;
  vocabularyItemId: string;
  direction: ReviewDirection;
  reviewedAt: string;
  rating: "again" | "hard" | "good" | "easy";
  wasCorrect: boolean;
  confidence?: 1 | 2 | 3 | 4 | 5;
  responseTimeMs?: number;
  mistakeType?: "forgot" | "confused_similar_word" | "partial_meaning" | "spelling" | "other";
};
```

### Note

```ts
type StudyNote = {
  id: string;
  entityType: "lesson" | "vocabulary" | "ayah";
  entityId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};
```

### Local Library File

```ts
type LocalLibraryFile = {
  id: string;
  label: string;
  filename: string;
  mimeType: "application/pdf";
  sizeBytes: number;
  addedAt: string;
  blob: Blob;
};
```

Use IndexedDB for library blobs. Do not include imported PDF blobs in ordinary progress exports.

## Content-Pack Strategy

The application must separate public app code from private learning content.

Create a validated JSON content-pack format with:

```ts
type ContentPack = {
  schemaVersion: number;
  id: string;
  title: string;
  createdAt: string;
  lessons: Lesson[];
  vocabularyItems: VocabularyItem[];
  quranExamples: QuranExample[];
};
```

Create:

- A Zod validator
- A local content-pack import screen
- A validation report with helpful errors
- An export option for a user's currently imported private pack
- A guide at `docs/content-pack-guide.md`
- A CLI validation script at `scripts/validate-content-pack.ts`
- A small **synthetic** demo content pack that tests the application without pretending to contain Quranic course data

Do not create or commit a full extracted workbook data pack automatically. Add instructions for building a private pack in `private-content/`, which remains gitignored.

The curriculum roadmap metadata may be stored in the public app because it is only the high-level course structure. Keep substantial word lists and Quranic examples inside imported private content packs.

## Persistence Model

Use Dexie and IndexedDB. Include migrations and schema versions.

Suggested tables:

- `appState`
- `contentPacks`
- `lessons`
- `vocabularyItems`
- `quranExamples`
- `reviewCardStates`
- `reviewAttempts`
- `studyNotes`
- `lessonProgress`
- `studySessions`
- `libraryFiles`
- `settings`

Add repository modules instead of calling Dexie directly from many UI components.

## Spaced-Review Logic

Implement a simple, explainable review system. Keep it isolated in `src/services/spaced-review.ts` and test it thoroughly.

Each vocabulary item has separate review states for:

- Arabic to English
- English to Arabic
- Ayah-context recognition, when a verified example exists

Use ratings:

- `Again`
- `Hard`
- `Good`
- `Easy`

Use the following initial algorithm or a similarly simple documented variation:

### New card

- `Again`: due in 10 minutes, interval remains 0 days
- `Hard`: due in 1 day
- `Good`: due in 1 day
- `Easy`: due in 4 days

### Existing card

- `Again`: due in 10 minutes, reset correct streak, increment lapse count
- `Hard`: `max(1, round(previousInterval * 1.2))` days
- `Good`: `max(1, round(previousInterval * 2.4))` days
- `Easy`: `max(4, round(previousInterval * 3.5))` days

Cap intervals at 180 days for Version 1.

Define a card as `stable` when it has:

- at least 3 successful reviews, and
- an interval of at least 14 days

Define a vocabulary item as `stable` when both bidirectional cards are stable. Treat ayah-context stability as an additional indicator, not a blocker, because not every item may have verified context examples in the first content pack.

## Mastery and Recommendations

Implement transparent calculations.

### Vocabulary mastery

Calculate a vocabulary item's mastery score from:

- Arabic-to-English card stability
- English-to-Arabic card stability
- Ayah-context card stability when available
- recent lapse penalties
- recent confidence

Keep the formula simple, documented, and testable.

### Lesson mastery

Calculate lesson mastery from the average mastery of vocabulary items in that lesson. When a lesson has no imported items, show an empty state rather than a misleading percentage.

### Suggested unlock behavior

- The first lesson is unlocked.
- A subsequent lesson becomes recommended and unlocked when the previous lesson reaches at least 70% mastery.
- All lessons remain previewable.
- Add a setting called `Allow manual lesson override` for personal flexibility.
- Add a developer setting called `Unlock all lessons for testing`.

Use soft guidance rather than punitive hard locks.

### Daily recommendation engine

Prioritize tasks in this order:

1. Overdue review cards
2. Due review cards
3. Recently missed cards
4. Weakest vocabulary items
5. Quran Apply examples connected to recently studied words
6. A manageable number of new words from the current unlocked lesson

Allow the learner to configure a daily new-word target, defaulting to 8.

## Main Navigation

Use a calm desktop sidebar and a compact mobile bottom navigation.

Primary areas:

1. Today
2. Roadmap
3. Learn
4. Review
5. Quran Apply
6. Progress

Secondary items in a lower section or settings drawer:

7. Library
8. Settings
9. Data Import / Export

## Screen Requirements

### 1. Onboarding / Empty State

Purpose: explain the private local-first model and guide the user into a usable starting state.

Include:

- App purpose
- Explanation that progress remains on the device
- Button to import a private curriculum pack
- Button to explore synthetic demo mode
- Button to import local PDF references
- Reminder to export backups periodically
- Clear note that demo content is not Quranic course content

### 2. Today Dashboard

Purpose: answer, "What should I study today?"

Include:

- Greeting area with date
- Current roadmap stage
- Estimated vocabulary milestone label
- Due-review count
- New-word target
- Active lesson
- Daily study plan card
- Continue session button
- Weak words preview
- Recent Quran Apply activity
- Study consistency summary without streak pressure
- Backup reminder when export has not occurred recently

A suggested daily-plan card:

```text
Today's Session
- Review 18 due words
- Learn 8 new words from Prepositions
- Practice Arabic -> English
- Practice English -> Arabic
- Read 4 verified examples in Quran Apply
```

### 3. Roadmap

Purpose: show ordered progression through the three workbook stages.

Include:

- Three major colored sections: blue, turquoise, and amber
- Each lesson as a card
- Active, completed, previewable, and recommended-locked states
- Lesson mastery when content exists
- Number of imported vocabulary items
- Number of due reviews
- Estimated sessions
- Preview drawer or modal
- Continue-learning action

Use labels emphasizing estimates, not guarantees.

### 4. Learn Workspace

Purpose: study one lesson without forced testing.

Include:

- Lesson header and orientation
- Progress through current lesson
- Vocabulary cards
- Arabic prominently displayed with correct RTL handling
- English meanings
- Root and morphology where present
- Frequency where present
- Source page metadata
- Verified badge
- Notes
- Mark for extra review
- Previous and next controls
- Start-review button

For verb lessons, conditionally render morphology fields.

For unverified records, prevent normal learner presentation unless a developer setting explicitly permits draft review.

### 5. Review Center

Purpose: keep review simple while allowing useful filters.

Include filters:

- Due today
- Overdue
- Weakest words
- Current lesson
- Current part
- Recently missed
- Arabic to English
- English to Arabic
- Quranic context
- Mixed review

Do not create separate cluttered routes for every mode. Use one review engine with clear presets.

### 6. Review Session

Purpose: provide focused recall practice.

Behavior:

- Show one prompt at a time
- Hide the answer until the learner reveals it
- Ask learner to self-grade with Again, Hard, Good, or Easy
- Optionally collect confidence
- Allow a mistake-type selection after Again or Hard
- Show a concise explanation or source note after reveal
- Persist progress immediately
- Show session progress
- Handle an empty queue gracefully

For English-to-Arabic prompts, allow the learner to think or type an answer, but use self-grading by default. Arabic keyboard support varies, so typed matching should be optional and forgiving, not the sole grading mechanism.

### 7. Quran Apply

Purpose: connect vocabulary study back to reading and recognition in the Qur'an.

Include:

- Verified examples only
- Arabic ayah text in a respectful reading layout
- Target-word highlighting toggle
- Translation reveal toggle
- Source and verification metadata
- Link back to relevant vocabulary cards
- `I recognized this` action
- Confidence rating
- Personal reflection note
- Next verified example

Never present automatically generated tafsir. A future link field may point to a trusted external resource, but Version 1 should not require it.

If there are no imported verified examples, show a thoughtful empty state explaining how to import them safely.

### 8. Progress

Purpose: show useful, honest feedback.

Include:

- Lessons completed
- Imported vocabulary count
- Words introduced
- Stable words
- Words needing review
- Recall accuracy by direction
- Review workload trend
- Mastery by roadmap stage
- Weakest words
- Common mistake types
- Quran Apply examples reviewed
- Study-session history
- Export backup status

Avoid vanity metrics. Distinguish clearly between `seen`, `reviewing`, and `stable`.

### 9. Library

Purpose: keep local reference PDFs accessible without publishing them.

Include:

- Add local PDF button
- Drag-and-drop support
- Stored-on-this-device explanation
- File list with label, filename, size, and added date
- Open reader action
- Delete action
- Storage-quota error handling
- Graceful fallback to open the PDF in a new browser tab if embedded viewing is not supported

Use IndexedDB blobs and object URLs. Clean up object URLs when no longer needed.

Ordinary progress export must not include large PDF blobs.

### 10. Settings and Data

Include:

- Daily new-word target
- Manual lesson override
- Unlock all lessons for testing
- Allow draft-content review for development
- Reset demo data
- Clear all local progress with a confirmation dialog
- Import private content pack
- Export private content pack
- Import progress backup
- Export progress backup
- Local storage usage summary
- Last successful backup date

## Visual Design Direction

The application should feel like a quiet personal study desk: disciplined, warm, spacious, and respectful.

Use:

- Warm ivory or soft parchment background
- Deep forest green or dark turquoise navigation
- Muted gold accents
- Blue, turquoise, and amber progress-stage accents inspired by the curriculum stages
- Subtle geometric patterning used sparingly
- Spacious cards
- Clear Arabic and English hierarchy
- Minimal but polished motion
- Strong contrast and keyboard accessibility
- Responsive layouts designed intentionally, not merely compressed desktop views

Avoid:

- Cartoon styling
- Neon colors
- Loud gamification
- Generic SaaS-dashboard clutter
- Overuse of gradients
- Excessive charts
- Excessive modal dialogs

## Accessibility and RTL Requirements

- Use semantic HTML
- Support keyboard navigation
- Provide visible focus states
- Respect reduced-motion settings
- Use accessible labels for icon buttons
- Maintain adequate contrast
- Use `dir="rtl"` on Arabic blocks and `lang="ar"` where appropriate
- Preserve correct text selection and copy behavior for Arabic
- Test Arabic layout on mobile widths
- Do not mirror the whole application unnecessarily; only use RTL where appropriate for Arabic content

## Import and Export Requirements

### Progress Export

Export a JSON file containing:

- Schema version
- Export timestamp
- Settings
- Review card states
- Review attempts
- Lesson progress
- Study sessions
- Notes
- Imported content-pack metadata, but not large PDF blobs

### Progress Import

- Validate with Zod
- Show a preview summary before merging or replacing
- Offer `Merge` and `Replace local progress` options
- Create a safety export before destructive replacement
- Show meaningful validation errors

### Content-Pack Import

- Validate all records
- Report duplicate IDs
- Report missing lesson references
- Report missing vocabulary references
- Report unverified Quran examples
- Prevent draft sacred content from entering the normal learner experience by default

## Demo Mode

Create a synthetic demo pack solely to prove the UX. It must be visibly labeled:

> Demo content for interface testing only. This is not Quranic course content.

Use invented neutral study terms rather than Quranic Arabic, Quran verses, or religious claims. Demo mode should test:

- Roadmap progress
- Learn cards
- Both review directions
- Spaced-review scheduling
- Weak-word drill
- Notes
- Progress analytics
- Import/export

## Tests

Write tests before declaring the build complete.

### Unit Tests

Cover:

- Spaced-review scheduling for all ratings
- Interval caps
- Stable-card calculation
- Vocabulary mastery calculation
- Lesson mastery with and without items
- Unlock logic
- Daily recommendation prioritization
- Content-pack validation
- Progress export and import validation

### Component Tests

Cover:

- Review card reveal flow
- Rating persistence
- Arabic RTL rendering
- Empty states
- Import validation errors
- Settings changes

### Playwright Smoke Tests

Cover:

1. Launch app with no content and see onboarding.
2. Enter synthetic demo mode.
3. Open roadmap and a lesson.
4. Complete at least one review card.
5. Confirm dashboard and progress update.
6. Export a progress backup.
7. Re-import a progress backup.
8. Add and remove a small PDF fixture from the local library if feasible in browser automation.
9. Verify mobile navigation at a narrow viewport.

## Documentation

Create:

### `README.md`

Include:

- Product purpose
- Local-first architecture
- Installation
- Development commands
- Test commands
- Production build
- PWA notes
- Privacy warning about private source files
- Content-pack import summary
- Git workflow
- Deployment caution

### `docs/content-pack-guide.md`

Include:

- JSON schema overview
- Example synthetic pack
- How to build a private course pack locally
- How to validate it
- Why private packs are not committed
- Sacred-text verification checklist
- Page-source metadata expectations

### `docs/privacy-and-sacred-text-policy.md`

Include:

- Personal-use-only source-material handling
- No private source PDFs in Git or static builds
- Sacred-text governance rules
- Human verification requirement
- No AI-generated tafsir or authoritative sacred content

### `docs/local-library-guide.md`

Include:

- How local PDF import works
- Browser storage considerations
- Backup limitations
- How to remove imported PDFs

### `docs/deployment-notes.md`

Include:

- Static production build instructions
- PWA deployment notes
- Explicit warning that deployment must not include private course files or substantial private extracted content
- Recommendation to use local-only mode initially
- If deploying later, deploy only the app shell and require content-pack import locally on each browser

### `docs/architecture.md`

Include:

- Modules
- IndexedDB tables
- Data separation
- Review-engine design
- Import/export strategy
- Known tradeoffs
- Future migration path if private multi-device sync is ever added

## Git Workflow

Initialize Git if needed. Make clear, meaningful commits at the end of each phase. Do not make one giant unreviewable commit.

Use commit messages similar to:

```text
chore: scaffold local-first Quran 85 PWA
feat: add curriculum roadmap and onboarding
feat: add indexeddb persistence and content-pack import
feat: add lesson study workspace
feat: add spaced-review engine and review session
feat: add verified Quran Apply workspace
feat: add progress analytics and local library
test: add learning-engine and smoke-test coverage
docs: add privacy content-pack and deployment guides
```

Keep the app runnable after every commit.

## Execution Plan

Perform the work in phases.

### Phase 0: Inspect and Protect

- Inspect the repository and source-material location.
- Create `.gitignore` protections before doing anything else.
- Confirm private PDFs and DOCX files are not tracked.
- Write a concise implementation checklist in the repository.
- Commit.

### Phase 1: Scaffold

- Create Vite React TypeScript app.
- Add Tailwind, routing, linting, formatting, testing, and PWA configuration.
- Create base design system and responsive shell.
- Confirm production build works.
- Commit.

### Phase 2: Curriculum Roadmap and Onboarding

- Add public roadmap metadata for the three workbook parts and ordered lessons.
- Add local-first onboarding.
- Add synthetic demo mode.
- Add Today and Roadmap screens with polished empty states.
- Commit.

### Phase 3: IndexedDB and Content Packs

- Add Dexie tables and migrations.
- Add Zod schemas.
- Add content-pack import, validation report, and export.
- Add CLI content-pack validation script.
- Add private-content documentation.
- Commit.

### Phase 4: Learning Workspace

- Add lesson selection.
- Add vocabulary-card study flow.
- Add notes and extra-review marking.
- Add conditional morphology display.
- Add verified/draft safeguards.
- Commit.

### Phase 5: Review Engine

- Add spaced-review service.
- Add review queues and presets.
- Add bidirectional review.
- Add rating and mistake-type persistence.
- Add daily recommendations and weak-word drill.
- Add unit tests.
- Commit.

### Phase 6: Quran Apply

- Add verified-example-only Quran Apply workspace.
- Add target highlighting toggle.
- Add translation reveal.
- Add recognition action, confidence, notes, and backlink to vocabulary cards.
- Add respectful empty state when no examples exist.
- Commit.

### Phase 7: Progress, Library, and Data Controls

- Add honest analytics.
- Add local PDF import and reader shell.
- Add settings.
- Add progress export/import with merge and replace options.
- Add backup reminders.
- Commit.

### Phase 8: QA and Documentation

- Run lint, type checking, unit tests, component tests, Playwright smoke tests, and production build.
- Fix issues.
- Test mobile layouts and Arabic RTL blocks.
- Add documentation.
- Commit.

## Definition of Done

Do not declare completion until all of these are true:

- The app runs locally.
- The app builds successfully for production.
- The PWA shell works offline after first load.
- No backend is required.
- No private PDF or DOCX is bundled or tracked.
- Onboarding clearly explains private local import.
- The roadmap matches the three workbook parts and ordered lesson structure.
- Synthetic demo mode proves the learning flow without misrepresenting demo content as Quranic material.
- A private curriculum pack can be imported, validated, stored locally, and exported.
- Study notes persist locally.
- Review cards work in both directions.
- The spaced-review engine is tested.
- Quran Apply shows only verified examples.
- Progress metrics distinguish seen, reviewing, and stable words.
- Local PDFs can be imported and removed from the library.
- Progress can be exported and re-imported.
- Empty states and error states are polished.
- Mobile navigation is usable.
- Arabic content renders RTL correctly.
- Documentation is complete.
- Git history contains meaningful phase commits.

## Quality Bar

The final result should feel like a premium personal Quranic Arabic study companion, not a hackathon prototype. It should be calm, focused, respectful, and maintainable.

Do not stop after scaffolding. Continue through the execution phases, run the tests, fix defects, and leave the repository in a clean deployable state.

At the end, provide:

1. A concise summary of what was built.
2. The final repository structure.
3. Commands to run the app and tests.
4. A list of meaningful Git commits created.
5. Any limitations or decisions that need human follow-up.
6. The exact steps for importing the user's private content pack and PDFs locally.

---

## Notes for the Human Operator

This prompt intentionally separates the **application foundation** from the **private course-content pack**. That preserves a clean architecture, respects the workbook's personal-use boundary, and prevents unverified sacred content from being treated as authoritative.

After the platform foundation is working, create the private curriculum pack as a controlled second phase. Enter or extract content page by page, keep source-page metadata, validate every record, and human-review Quranic examples before enabling them in the learner experience.
