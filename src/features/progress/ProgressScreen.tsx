import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { L } from '@/i18n/L';
import { db } from '@/db/database';
import { useStudyData } from '@/state/useStudyData';
import { useSettingsStore } from '@/state/settings-store';
import { ROADMAP_PARTS } from '@/data/curriculum-roadmap';
import { Card, SectionTitle, Stat, Badge, ProgressBar, EmptyState } from '@/components/ui/primitives';
import { ArabicText } from '@/components/arabic/ArabicText';
import { wordStatus, vocabularyMastery, toPercent } from '@/services/mastery';
import type { ReviewDirection } from '@/domain/types';
import { VocabInspectModal } from '@/components/learning/VocabInspectModal';

export function ProgressScreen() {
  const data = useStudyData();
  const settings = useSettingsStore((s) => s.settings);
  const attempts = useLiveQuery(() => db.reviewAttempts.toArray(), []);
  const sessions = useLiveQuery(() => db.studySessions.toArray(), []);
  const [inspectId, setInspectId] = useState<string | null>(null);

  if (data.ready && data.vocab.length === 0) {
    return (
      <EmptyState title="No progress yet">
        Import a content pack and study a few words. Honest analytics will appear
        here — seen vs reviewing vs stable, recall accuracy, and weak words.
      </EmptyState>
    );
  }

  // Word status buckets.
  let seen = 0;
  let reviewing = 0;
  let stable = 0;
  for (const v of data.vocab) {
    const status = wordStatus(data.introducedItemIds.has(v.id), data.cardsFor(v.id));
    if (status === 'stable') stable++;
    else if (status === 'reviewing') reviewing++;
    else if (status === 'seen') seen++;
  }

  // Recall accuracy by direction.
  const acc = accuracyByDirection(attempts ?? []);

  // Quran Apply recognitions (ayah-context attempts).
  const quranApplyReviewed = (attempts ?? []).filter(
    (a) => a.direction === 'ayah_context',
  ).length;

  // Upcoming review workload (cards becoming due over the next 7 days).
  const forecast = dueForecast(data.cards, new Date());

  // Mistake types.
  const mistakeCounts = countMistakes(attempts ?? []);

  // Weakest words.
  const weakest = data.vocab
    .filter((v) => data.introducedItemIds.has(v.id))
    .map((v) => ({ v, m: vocabularyMastery(data.cardsFor(v.id)) }))
    .sort((a, b) => a.m - b.m)
    .slice(0, 8);

  const lessonsComplete = data.lessonViews.filter(
    (l) => (l.mastery ?? 0) >= 0.7,
  ).length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
          <L k="nav.progress" presentation="bilingual" />
        </h1>
        <p className="mt-1 text-sm text-forest-500">
          <L k="progress.desc" />
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label={<L k="progress.stats.lessons" />} value={lessonsComplete} />
        <Stat label={<L k="progress.stats.wordsImported" />} value={data.vocab.length} />
        <Stat label={<L k="progress.stats.introduced" />} value={data.introducedItemIds.size} />
        <Stat label={<L k="progress.seen" presentation="en-primary" />} value={seen} />
        <Stat label={<L k="progress.reviewing" presentation="en-primary" />} value={reviewing} />
        <Stat label={<L k="progress.stable" presentation="en-primary" />} value={stable} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle className="mb-3">
            <L k="progress.accuracy" />
          </SectionTitle>
          <div className="space-y-3">
            <AccuracyRow label="Arabic → English" value={acc.arabic_to_english} />
            <AccuracyRow label="English → Arabic" value={acc.english_to_arabic} />
            <AccuracyRow label="Quranic context" value={acc.ayah_context} />
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle className="mb-3"><L k="progress.masteryByStage" /></SectionTitle>
          <div className="space-y-3">
            {ROADMAP_PARTS.map((part) => {
              const lessons = data.lessonViews.filter((l) => l.partId === part.id);
              const withItems = lessons.filter((l) => l.itemCount > 0);
              const avg =
                withItems.length === 0
                  ? null
                  : withItems.reduce((s, l) => s + (l.mastery ?? 0), 0) /
                    withItems.length;
              return (
                <div key={part.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-forest-700">
                      {part.title}
                      <ArabicText size="base" className="text-forest-400">
                        {part.titleAr}
                      </ArabicText>
                    </span>
                    <span className="text-forest-500">
                      {avg === null ? '—' : `${toPercent(avg)}%`}
                    </span>
                  </div>
                  <ProgressBar
                    value={avg ?? 0}
                    tone={part.accent === 'blue' ? 'blue' : part.accent === 'turquoise' ? 'turquoise' : 'amber'}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle className="mb-3"><L k="progress.weakestWords" /></SectionTitle>
          {weakest.length === 0 ? (
            <p className="text-sm text-forest-500"><L k="progress.weakestWords.empty" /></p>
          ) : (
            <ul className="divide-y divide-parchment-200">
              {weakest.map(({ v, m }) => (
                <li
                  key={v.id}
                  onClick={() => setInspectId(v.id)}
                  className="group flex items-center justify-between py-2 px-2 -mx-2 rounded-lg hover:bg-parchment-100/80 transition-colors cursor-pointer text-left"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInspectId(v.id);
                    }
                  }}
                >
                  <ArabicText size="base" className="text-forest-900 group-hover:text-forest-800">
                    {v.arabic}
                  </ArabicText>
                  <span className="flex items-center gap-2 text-xs text-forest-500">
                    {v.englishMeanings[0]}
                    <Badge tone="rose">{toPercent(m)}%</Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle className="mb-3"><L k="progress.commonMistakes" /></SectionTitle>
          {mistakeCounts.length === 0 ? (
            <p className="text-sm text-forest-500"><L k="progress.commonMistakes.empty" /></p>
          ) : (
            <ul className="space-y-2">
              {mistakeCounts.map(([type, count]) => (
                <li key={type} className="flex items-center justify-between text-sm">
                  <span className="text-forest-700">{labelMistake(type)}</span>
                  <Badge tone="amber">{count}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle className="mb-3"><L k="apply.title" /></SectionTitle>
          <div className="grid grid-cols-2 gap-3 text-center">
            <Stat label={<L k="progress.quranApply.reviewed" />} value={quranApplyReviewed} />
            <Stat
              label={<L k="progress.quranApply.verified" />}
              value={data.verifiedExamples.length}
            />
          </div>
          <p className="mt-3 text-xs text-forest-500">
            <L k="progress.quranApply.desc" />
          </p>
        </Card>

        <Card className="p-5">
          <SectionTitle className="mb-3"><L k="progress.workload" /></SectionTitle>
          <WorkloadForecast forecast={forecast} />
        </Card>
      </div>

      <Card className="p-5">
        <SectionTitle className="mb-3"><L k="progress.recentSessions" /></SectionTitle>
        <SessionHistory sessions={sessions ?? []} />
      </Card>

      <p className="text-center text-xs text-parchment-400">
        <L k="progress.backup.last" />:{' '}
        {settings.lastBackupAt
          ? new Date(settings.lastBackupAt).toLocaleString()
          : <L k="progress.backup.never" />}
      </p>

      <VocabInspectModal itemId={inspectId} onClose={() => setInspectId(null)} />
    </div>
  );
}

function AccuracyRow({ label, value }: { label: string; value: number | null }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-forest-700">{label}</span>
        <span className="text-forest-500">
          {value === null ? '—' : `${Math.round(value * 100)}%`}
        </span>
      </div>
      <ProgressBar value={value ?? 0} />
    </div>
  );
}

function SessionHistory({
  sessions,
}: {
  sessions: { id: string; startedAt: string; reviewsCompleted: number; newWordsIntroduced: number }[];
}) {
  const recent = [...sessions]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, 8);
  if (recent.length === 0)
    return <p className="text-sm text-forest-500"><L k="progress.recentSessions.empty" /></p>;
  return (
    <ul className="divide-y divide-parchment-200 text-sm">
      {recent.map((s) => (
        <li key={s.id} className="flex items-center justify-between py-2">
          <span className="text-forest-600">
            {new Date(s.startedAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </span>
          <span className="flex gap-3 text-xs text-forest-500">
            <span>{s.reviewsCompleted} reviews</span>
            <span>{s.newWordsIntroduced} new</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

type ForecastBucket = { key: string; label: string; count: number; overdue?: boolean };

function dueForecast(
  cards: { dueAt: string }[],
  now: Date,
): ForecastBucket[] {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const dayMs = 86_400_000;
  const buckets: ForecastBucket[] = [
    { key: 'overdue', label: 'Overdue', count: 0, overdue: true },
  ];
  for (let d = 0; d < 7; d++) {
    const date = new Date(startOfToday.getTime() + d * dayMs);
    buckets.push({
      key: `d${d}`,
      label:
        d === 0
          ? 'Today'
          : date.toLocaleDateString(undefined, { weekday: 'short' }),
      count: 0,
    });
  }
  for (const c of cards) {
    const due = new Date(c.dueAt).getTime();
    if (due < startOfToday.getTime()) {
      buckets[0].count++;
      continue;
    }
    const dayIndex = Math.floor((due - startOfToday.getTime()) / dayMs);
    if (dayIndex >= 0 && dayIndex < 7) buckets[dayIndex + 1].count++;
  }
  return buckets;
}

function WorkloadForecast({ forecast }: { forecast: ForecastBucket[] }) {
  const max = Math.max(1, ...forecast.map((b) => b.count));
  const total = forecast.reduce((n, b) => n + b.count, 0);
  if (total === 0)
    return (
      <p className="text-sm text-forest-500">
        <L k="progress.workload.empty" />
      </p>
    );
  return (
    <div className="space-y-1.5">
      {forecast.map((b) => (
        <div key={b.key} className="flex items-center gap-2 text-xs">
          <span className="w-14 shrink-0 text-forest-500">{b.label}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-parchment-100">
            <div
              className={`h-full rounded-full ${b.overdue ? 'bg-rose-400' : 'bg-forest-400'}`}
              style={{ width: `${(b.count / max) * 100}%` }}
            />
          </div>
          <span className="w-6 shrink-0 text-right tabular-nums text-forest-600">
            {b.count}
          </span>
        </div>
      ))}
    </div>
  );
}

function accuracyByDirection(
  attempts: { direction: ReviewDirection; wasCorrect: boolean }[],
): Record<ReviewDirection, number | null> {
  const tally: Record<ReviewDirection, { ok: number; total: number }> = {
    arabic_to_english: { ok: 0, total: 0 },
    english_to_arabic: { ok: 0, total: 0 },
    ayah_context: { ok: 0, total: 0 },
  };
  for (const a of attempts) {
    tally[a.direction].total++;
    if (a.wasCorrect) tally[a.direction].ok++;
  }
  const ratio = (t: { ok: number; total: number }) =>
    t.total === 0 ? null : t.ok / t.total;
  return {
    arabic_to_english: ratio(tally.arabic_to_english),
    english_to_arabic: ratio(tally.english_to_arabic),
    ayah_context: ratio(tally.ayah_context),
  };
}

function countMistakes(
  attempts: { mistakeType?: string }[],
): [string, number][] {
  const counts = new Map<string, number>();
  for (const a of attempts) {
    if (a.mistakeType) counts.set(a.mistakeType, (counts.get(a.mistakeType) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function labelMistake(type: string): string {
  const map: Record<string, string> = {
    forgot: 'Forgot',
    confused_similar_word: 'Confused similar word',
    partial_meaning: 'Partial meaning',
    spelling: 'Spelling',
    other: 'Other',
  };
  return map[type] ?? type;
}
