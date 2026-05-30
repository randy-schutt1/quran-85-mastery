import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileWarning,
  Star,
  BookOpen,
} from 'lucide-react';
import { L } from '@/i18n/L';
import { useT } from '@/i18n/labels';
import { db } from '@/db/database';
import { lessonById } from '@/data/curriculum-roadmap';
import { getLessonVocabulary } from '@/db/repositories/content-repo';
import {
  getLessonProgress,
  markIntroduced,
  toggleMarkedForReview,
} from '@/db/repositories/progress-repo';
import { setActiveLesson } from '@/services/session-helpers';
import { useSettingsStore } from '@/state/settings-store';
import { Card, Badge, EmptyState, ProgressBar } from '@/components/ui/primitives';
import { ArabicText } from '@/components/arabic/ArabicText';
import { NotesPanel } from '@/features/learn/NotesPanel';
import type { VocabularyItem } from '@/domain/types';

export function LearnScreen() {
  const { lessonId: param } = useParams();
  const settings = useSettingsStore((s) => s.settings);
  const t = useT();

  const activeLessonId = useLiveQuery(
    async () => (await db.appState.get('singleton'))?.activeLessonId,
    [],
  );
  const lessonId = param ?? activeLessonId;

  useEffect(() => {
    if (param) void setActiveLesson(param);
  }, [param]);

  const lesson = lessonId ? lessonById(lessonId) : undefined;

  const items = useLiveQuery(
    async () =>
      lessonId ? getLessonVocabulary(lessonId) : ([] as VocabularyItem[]),
    [lessonId],
  );
  const progress = useLiveQuery(
    async () => (lessonId ? getLessonProgress(lessonId) : undefined),
    [lessonId],
  );

  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [lessonId]);

  // Filter out unverified drafts unless the dev setting allows them.
  const visible = (items ?? []).filter(
    (it) => it.verified || settings.allowDraftContentReview,
  );
  const current = visible[index];

  // Mark the current item introduced as it's viewed.
  useEffect(() => {
    if (lessonId && current) void markIntroduced(lessonId, [current.id]);
  }, [lessonId, current]);

  if (!lesson) {
    return (
      <EmptyState title="No lesson selected" icon={<BookOpen size={26} />}>
        Pick a lesson from the{' '}
        <Link to="/roadmap" className="font-medium underline">
          roadmap
        </Link>{' '}
        to start studying.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            to="/roadmap"
            className="text-xs font-medium text-forest-500 hover:underline"
          >
            ← <L k="nav.roadmap" presentation="en-primary" />
          </Link>
          <h1 className="mt-1 flex items-center gap-3 text-2xl font-semibold tracking-tight text-forest-800">
            {lesson.title}
            {lesson.titleAr && (
              <ArabicText size="lg" className="text-forest-500">
                {lesson.titleAr}
              </ArabicText>
            )}
          </h1>
          {lesson.orientation && (
            <p className="mt-1 max-w-prose text-sm text-forest-500">
              {lesson.orientation}
            </p>
          )}
        </div>
        {visible.length > 0 && (
          <Link
            to={`/review/session?preset=lesson&lessonId=${lesson.id}`}
            className="btn-primary"
          >
            <L k="action.startReview" />
          </Link>
        )}
      </header>

      {visible.length === 0 ? (
        <EmptyState title={t('roadmap.empty')} icon={<BookOpen size={26} />}>
          This lesson has no imported words yet. Import a content pack that
          includes it, or explore the demo.
        </EmptyState>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <ProgressBar value={(index + 1) / visible.length} />
            <span className="shrink-0 text-xs tabular-nums text-forest-500">
              {index + 1} / {visible.length}
            </span>
          </div>

          {current && (
            <VocabCard
              item={current}
              marked={
                progress?.markedForReviewItemIds.includes(current.id) ?? false
              }
              onToggleMark={() =>
                lessonId && toggleMarkedForReview(lessonId, current.id)
              }
            />
          )}

          <div className="flex items-center justify-between">
            <button
              className="btn-outline"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={16} /> <L k="action.previous" presentation="en-primary" />
            </button>
            <button
              className="btn-outline"
              disabled={index >= visible.length - 1}
              onClick={() =>
                setIndex((i) => Math.min(visible.length - 1, i + 1))
              }
            >
              <L k="action.next" presentation="en-primary" /> <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function VocabCard({
  item,
  marked,
  onToggleMark,
}: {
  item: VocabularyItem;
  marked: boolean;
  onToggleMark: () => void;
}) {
  const isVerb = !!item.morphology;
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {item.verified ? (
            <Badge tone="green">
              <ShieldCheck size={12} /> <L k="learn.verified" presentation="en-primary" />
            </Badge>
          ) : (
            <Badge tone="amber">
              <FileWarning size={12} /> <L k="learn.draft" presentation="en-primary" />
            </Badge>
          )}
          {item.category && <Badge tone="neutral">{item.category}</Badge>}
          {item.frequency != null && (
            <Badge tone="gold">×{item.frequency}</Badge>
          )}
        </div>
        <button
          onClick={onToggleMark}
          className={`btn-ghost p-2 ${marked ? 'text-gold-500' : 'text-forest-400'}`}
          aria-label="Mark for extra review"
          title="Mark for extra review"
        >
          <Star size={18} fill={marked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="my-6 text-center">
        <ArabicText size="3xl" className="block text-forest-900">
          {item.arabic}
        </ArabicText>
        {item.root && (
          <div className="mt-3 text-sm text-forest-500">
            <L k="learn.root" presentation="en-primary" />:{' '}
            <ArabicText size="base" className="text-forest-600">
              {item.root}
            </ArabicText>
          </div>
        )}
      </div>

      <div className="rounded-xl bg-parchment-100 p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-forest-500">
          <L k="learn.meaning" presentation="en-primary" />
        </div>
        <div className="mt-1 text-lg text-forest-800">
          {item.englishMeanings.join(', ')}
        </div>
      </div>

      {isVerb && item.morphology && (
        <div className="mt-4">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-forest-500">
            <L k="learn.morphology" presentation="en-primary" />
          </div>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Morph label="Measure" value={item.morphology.measure} ltr />
            <Morph label="Past" value={item.morphology.past} />
            <Morph label="Present" value={item.morphology.present} />
            <Morph label="Imperative" value={item.morphology.imperative} />
            <Morph label="Gerund" value={item.morphology.gerund} />
            <Morph label="Active part." value={item.morphology.activeParticiple} />
            <Morph label="Passive part." value={item.morphology.passiveParticiple} />
          </dl>
        </div>
      )}

      {(item.source.sourcePage || item.source.sourceLabel) && (
        <p className="mt-4 text-xs text-parchment-400">
          <L k="learn.source" presentation="en-primary" />:{' '}
          {item.source.sourceLabel}
          {item.source.sourcePage ? ` · p.${item.source.sourcePage}` : ''}
        </p>
      )}

      <div className="mt-5 border-t border-parchment-200 pt-4">
        <NotesPanel entityType="vocabulary" entityId={item.id} />
      </div>
    </Card>
  );
}

function Morph({
  label,
  value,
  ltr,
}: {
  label: string;
  value?: string;
  ltr?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="rounded-lg bg-parchment-100/80 px-3 py-2">
      <dt className="text-[0.65rem] uppercase tracking-wide text-forest-400">
        {label}
      </dt>
      <dd className="mt-0.5">
        {ltr ? (
          <span className="text-sm text-forest-800">{value}</span>
        ) : (
          <ArabicText size="base" className="text-forest-800">
            {value}
          </ArabicText>
        )}
      </dd>
    </div>
  );
}
