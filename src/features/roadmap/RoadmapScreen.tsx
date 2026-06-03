import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, CheckCircle2, Eye, Play, Star } from 'lucide-react';
import { L } from '@/i18n/L';
import { useStudyData, type LessonView } from '@/state/useStudyData';
import { ROADMAP_PARTS } from '@/data/curriculum-roadmap';
import { Badge, ProgressBar } from '@/components/ui/primitives';
import { ArabicText } from '@/components/arabic/ArabicText';
import { Modal } from '@/components/ui/Modal';
import { toPercent } from '@/services/mastery';
import { setActiveLesson } from '@/services/session-helpers';
import { useSettingsStore } from '@/state/settings-store';

const ACCENT: Record<string, { tone: 'blue' | 'turquoise' | 'amber'; bar: 'blue' | 'turquoise' | 'amber' }> = {
  blue: { tone: 'blue', bar: 'blue' },
  turquoise: { tone: 'turquoise', bar: 'turquoise' },
  amber: { tone: 'amber', bar: 'amber' },
};

export function RoadmapScreen() {
  const data = useStudyData();
  const [selected, setSelected] = useState<LessonView | null>(null);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
          <L k="roadmap.title" presentation="bilingual" />
        </h1>
        <p className="mt-1 text-sm text-forest-500">
          Three stages, studied in order. Percentages are estimates from the
          workbook — not a guarantee of comprehension.
        </p>
      </header>

      {ROADMAP_PARTS.map((part) => {
        const lessons = data.lessonViews.filter((l) => l.partId === part.id);
        const accent = ACCENT[part.accent];
        return (
          <section key={part.id}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <h2 className="text-lg font-semibold text-forest-800">
                  {part.title}
                </h2>
                <ArabicText size="base" className="text-forest-500">
                  {part.titleAr}
                </ArabicText>
              </div>
              <Badge tone={accent.tone}>
                Approx. {part.coverageStart}–{part.coverageEnd}%
              </Badge>
            </div>
            <p className="mb-4 text-sm text-forest-500">{part.subtitle}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {lessons.map((lesson) => (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  accent={accent.bar}
                  onClick={() => setSelected(lesson)}
                />
              ))}
            </div>
          </section>
        );
      })}

      {selected && (
        <LessonPreview lesson={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function LessonCard({
  lesson,
  accent,
  onClick,
}: {
  lesson: LessonView;
  accent: 'blue' | 'turquoise' | 'amber';
  onClick: () => void;
}) {
  const locked = lesson.unlock === 'preview';
  const recommended = lesson.unlock === 'recommended';
  const complete = (lesson.mastery ?? 0) >= 0.7;

  return (
    <button
      onClick={onClick}
      className={`card card-hover flex flex-col gap-3 p-4 text-left ${
        recommended ? 'ring-2 ring-gold-400' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium text-forest-800">
            {lesson.title}
          </div>
          {lesson.titleAr && (
            <ArabicText size="base" className="text-forest-500">
              {lesson.titleAr}
            </ArabicText>
          )}
        </div>
        <StateIcon
          locked={locked}
          recommended={recommended}
          complete={complete}
        />
      </div>

      {lesson.itemCount > 0 ? (
        <>
          <ProgressBar value={lesson.mastery ?? 0} tone={accent} />
          <div className="flex items-center justify-between text-xs text-forest-500">
            <span>{toPercent(lesson.mastery ?? 0)}% mastery</span>
            <span className="flex gap-2">
              <span>
                {lesson.itemCount} <L k="roadmap.items" presentation="en-primary" />
              </span>
              {lesson.dueCount > 0 && (
                <Badge tone="rose">
                  {lesson.dueCount} <L k="roadmap.dueReviews" presentation="en-primary" />
                </Badge>
              )}
            </span>
          </div>
        </>
      ) : (
        <span className="text-xs italic text-parchment-400">
          <L k="roadmap.empty" presentation="en-primary" />
        </span>
      )}
    </button>
  );
}

function StateIcon({
  locked,
  recommended,
  complete,
}: {
  locked: boolean;
  recommended: boolean;
  complete: boolean;
}) {
  if (complete)
    return <CheckCircle2 size={18} className="shrink-0 text-forest-600" />;
  if (recommended) return <Star size={18} className="shrink-0 text-gold-500" />;
  if (locked) return <Lock size={16} className="shrink-0 text-parchment-400" />;
  return <Eye size={16} className="shrink-0 text-forest-400" />;
}

function LessonPreview({
  lesson,
  onClose,
}: {
  lesson: LessonView;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const settings = useSettingsStore((s) => s.settings);
  const canStudy =
    lesson.unlock !== 'preview' ||
    settings.unlockAllLessons ||
    settings.allowManualLessonOverride;

  async function start() {
    await setActiveLesson(lesson.id);
    navigate(`/learn/${lesson.id}`);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          {lesson.title}
          {lesson.titleAr && (
            <ArabicText size="base" className="text-forest-500">
              {lesson.titleAr}
            </ArabicText>
          )}
        </span>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-center text-sm sm:grid-cols-4">
          <div className="rounded-xl bg-parchment-100 p-3">
            <div className="text-xl font-semibold text-forest-800">
              {lesson.itemCount}
            </div>
            <div className="text-xs text-forest-500">words</div>
          </div>
          <div className="rounded-xl bg-parchment-100 p-3">
            <div className="text-xl font-semibold text-forest-800">
              {lesson.mastery === null ? '—' : `${toPercent(lesson.mastery)}%`}
            </div>
            <div className="text-xs text-forest-500">mastery</div>
          </div>
          <div className="rounded-xl bg-parchment-100 p-3">
            <div className="text-xl font-semibold text-forest-800">
              {lesson.dueCount}
            </div>
            <div className="text-xs text-forest-500">due</div>
          </div>
          <div className="rounded-xl bg-parchment-100 p-3">
            <div className="text-xl font-semibold text-forest-800">
              {lesson.estimatedSessions ? `~${lesson.estimatedSessions}` : '—'}
            </div>
            <div className="text-xs text-forest-500">est. sessions</div>
          </div>
        </div>

        {!canStudy && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            This lesson unlocks once the previous one reaches 70% mastery. You
            can enable manual override in Settings.
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>
            <L k="action.close" />
          </button>
          <button className="btn-primary" onClick={start} disabled={lesson.itemCount === 0 && !canStudy}>
            <Play size={16} /> <L k="action.continue" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
