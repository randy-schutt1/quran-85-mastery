import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, BookOpen, CalendarDays, Sparkles, TriangleAlert } from 'lucide-react';
import { L } from '@/i18n/L';
import { useT } from '@/i18n/labels';
import { db } from '@/db/database';
import { useStudyData } from '@/state/useStudyData';
import { useSettingsStore } from '@/state/settings-store';
import { Card, SectionTitle, Stat, Badge, EmptyState } from '@/components/ui/primitives';
import { ArabicText } from '@/components/arabic/ArabicText';
import { partForLesson, lessonById } from '@/data/curriculum-roadmap';
import { buildDailyPlan } from '@/services/recommendations';
import { vocabularyMastery, toPercent } from '@/services/mastery';
import { getActivePackMeta } from '@/db/repositories/content-repo';
import { getAllSessions } from '@/db/repositories/progress-repo';
import { VocabInspectModal } from '@/components/learning/VocabInspectModal';

const STAGE_LABELS: Record<string, string> = {
  'part-1': 'Approx. 0–50% vocabulary stage',
  'part-2': 'Approx. 50–65% vocabulary stage',
  'part-3': 'Approx. 65–85% vocabulary stage',
};

export function TodayScreen() {
  const data = useStudyData();
  const settings = useSettingsStore((s) => s.settings);
  const activePack = useLiveQuery(() => getActivePackMeta(), []);
  const t = useT();
  const [inspectId, setInspectId] = useState<string | null>(null);

  const activeLesson = data.activeLessonId
    ? lessonById(data.activeLessonId)
    : undefined;
  const activePart = activeLesson ? partForLesson(activeLesson.id) : undefined;

  const plan = useMemo(() => {
    if (!data.ready) return null;
    const activeItems = data.vocab.filter(
      (v) => v.lessonId === data.activeLessonId,
    );
    return buildDailyPlan({
      now: new Date(),
      cards: data.cards,
      cardsFor: data.cardsFor,
      activeLessonItems: activeItems,
      introducedItemIds: data.introducedItemIds,
      recentlyStudiedItemIds: [...data.introducedItemIds],
      verifiedExamples: data.verifiedExamples,
      dailyNewWordTarget: settings.dailyNewWordTarget,
    });
  }, [data, settings.dailyNewWordTarget]);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const backupStale = isBackupStale(settings.lastBackupAt);

  if (!activePack) {
    return (
      <div className="space-y-6">
        <Header today={today} />
        <EmptyState
          icon={<Sparkles size={28} />}
          title="No content yet"
          action={
            <Link to="/settings" className="btn-primary">
              Import a content pack
            </Link>
          }
        >
          Import a private curriculum pack or explore the demo to begin. The
          roadmap below shows the journey ahead.
        </EmptyState>
        <Link to="/roadmap" className="btn-outline">
          <L k="nav.roadmap" /> <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const weakPreview = plan?.weakWordIds
    .slice(0, 5)
    .map((id) => data.vocab.find((v) => v.id === id))
    .filter(Boolean) as typeof data.vocab;

  return (
    <div className="space-y-6">
      <Header today={today} />

      {backupStale && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <TriangleAlert size={16} />
          <span>
            <L k="today.backup.stale" />{' '}
            <Link to="/settings" className="font-medium underline">
              <L k="today.backup.action" />
            </Link>
            .
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={<L k="today.due" />} value={plan?.dueCount ?? 0} />
        <Stat
          label={<L k="today.newWords" />}
          value={`${plan?.newWordIds.length ?? 0}/${settings.dailyNewWordTarget}`}
        />
        <Stat
          label={<L k="today.stage" />}
          value={activePart ? `${activePart.coverageStart}–${activePart.coverageEnd}%` : '—'}
          sub={activePart ? STAGE_LABELS[activePart.id] : undefined}
        />
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <SectionTitle>
            <L k="today.plan" />
          </SectionTitle>
          {activePart && (
            <Badge
              tone={
                activePart.accent === 'blue'
                  ? 'blue'
                  : activePart.accent === 'turquoise'
                    ? 'turquoise'
                    : 'amber'
              }
            >
              {activePart.title}
            </Badge>
          )}
        </div>

        {activeLesson ? (
          <ul className="space-y-2 text-sm text-forest-700">
            <PlanRow>
              <L k="today.plan.review" />: <strong>{plan?.dueCount ?? 0}</strong>
              {(plan?.overdueCount ?? 0) > 0 && (
                <span className="text-rose-600"> ({plan?.overdueCount} <L k="today.plan.overdue" />)</span>
              )}
            </PlanRow>
            <PlanRow>
              <L k="today.plan.learn" /> <strong>{plan?.newWordIds.length ?? 0}</strong>{' '}
              <span className="inline-flex items-center gap-1">
                {activeLesson.title}
                {activeLesson.titleAr && (
                  <ArabicText size="base" className="text-forest-600">
                    {activeLesson.titleAr}
                  </ArabicText>
                )}
              </span>
            </PlanRow>
            <PlanRow><L k="today.plan.practice" /></PlanRow>
            {(plan?.suggestedAyahIds.length ?? 0) > 0 && (
              <PlanRow>
                <L k="today.plan.read" />: <strong>{plan?.suggestedAyahIds.length}</strong>
              </PlanRow>
            )}
          </ul>
        ) : (
          <p className="text-sm text-forest-500">
            <L k="today.plan.chooseLesson" />
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/review/session?preset=due" className="btn-primary">
            <L k="today.continueSession" /> <ArrowRight size={16} />
          </Link>
          {activeLesson && (
            <Link to={`/learn/${activeLesson.id}`} className="btn-outline">
              <L k="nav.learn" />
            </Link>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <SectionTitle className="mb-3">
            <L k="today.weakWords" />
          </SectionTitle>
          {weakPreview && weakPreview.length > 0 ? (
            <ul className="divide-y divide-parchment-200">
              {weakPreview.map((w) => (
                <li
                  key={w.id}
                  onClick={() => setInspectId(w.id)}
                  className="group flex items-center justify-between py-2 px-2 -mx-2 rounded-lg hover:bg-parchment-100/80 transition-colors cursor-pointer text-left"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInspectId(w.id);
                    }
                  }}
                >
                  <ArabicText size="base" className="text-forest-900 group-hover:text-forest-800">
                    {w.arabic}
                  </ArabicText>
                  <span className="flex items-center gap-2 text-xs text-forest-500">
                    {w.englishMeanings[0]}
                    <Badge tone="rose">
                      {toPercent(vocabularyMastery(data.cardsFor(w.id)))}%
                    </Badge>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-forest-500">
              <L k="today.weakWords.empty" />
            </p>
          )}
          <Link
            to="/review/session?preset=weak"
            className="mt-3 inline-flex text-sm font-medium text-forest-700 hover:underline"
          >
            {t('action.startReview')} →
          </Link>
        </Card>

        <Card className="p-5">
          <SectionTitle className="mb-3">Quran Apply</SectionTitle>
          <QuranApplyActivity />
        </Card>

        <Card className="p-5">
          <SectionTitle className="mb-3">Consistency</SectionTitle>
          <ConsistencySummary />
        </Card>
      </div>

      <VocabInspectModal itemId={inspectId} onClose={() => setInspectId(null)} />
    </div>
  );
}

function Header({ today }: { today: string }) {
  return (
    <header>
      <div className="flex items-center gap-2 text-sm text-forest-500">
        <CalendarDays size={15} />
        {today}
      </div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-forest-800">
        <L k="today.greeting" presentation="bilingual" />
      </h1>
    </header>
  );
}

function PlanRow({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
      <span>{children}</span>
    </li>
  );
}

function QuranApplyActivity() {
  const attempts = useLiveQuery(
    () =>
      db.reviewAttempts.where('direction').equals('ayah_context').toArray(),
    [],
  );
  if (!attempts) return null;
  const since = Date.now() - 7 * 86_400_000;
  const recent = attempts.filter((a) => new Date(a.reviewedAt).getTime() > since);
  const lastSeen = [...attempts].sort((a, b) =>
    b.reviewedAt.localeCompare(a.reviewedAt),
  )[0];

  if (attempts.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <p className="text-sm text-forest-500">
          <L k="today.quranApply.empty" />
        </p>
        <Link
          to="/quran-apply"
          className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline"
        >
          <BookOpen size={14} /> <L k="nav.quranApply" presentation="en-primary" /> →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-2 gap-3 text-center">
        <Stat label={<L k="today.stats.recognized7d" />} value={recent.length} />
        <Stat label={<L k="today.stats.recognizedTotal" />} value={attempts.length} />
      </div>
      {lastSeen && (
        <p className="mt-3 text-xs text-forest-500">
          <L k="today.quranApply.lastSeen" />{' '}
          {new Date(lastSeen.reviewedAt).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          })}
          .
        </p>
      )}
      <Link
        to="/quran-apply"
        className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-forest-700 hover:underline"
      >
        <BookOpen size={14} /> <L k="nav.quranApply" presentation="en-primary" /> →
      </Link>
    </div>
  );
}

function ConsistencySummary() {
  const sessions = useLiveQuery(() => getAllSessions(), []);
  if (!sessions) return null;
  const last7 = sessions.filter(
    (s) =>
      new Date(s.startedAt).getTime() > Date.now() - 7 * 86_400_000,
  );
  const reviews = last7.reduce((n, s) => n + s.reviewsCompleted, 0);
  const words = last7.reduce((n, s) => n + s.newWordsIntroduced, 0);
  return (
    <div className="grid grid-cols-3 gap-3 text-center">
      <Stat label={<L k="today.stats.sessions7d" />} value={last7.length} />
      <Stat label={<L k="today.stats.reviews7d" />} value={reviews} />
      <Stat label={<L k="today.stats.words7d" />} value={words} />
    </div>
  );
}

function isBackupStale(lastBackupAt?: string): boolean {
  if (!lastBackupAt) return false; // don't nag brand-new users
  return Date.now() - new Date(lastBackupAt).getTime() > 7 * 86_400_000;
}
