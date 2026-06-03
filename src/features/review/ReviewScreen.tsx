import { Link } from 'react-router-dom';
import {
  Clock,
  AlarmClock,
  TrendingDown,
  BookMarked,
  Layers,
  RotateCcw,
  ArrowRightLeft,
  Shuffle,
  BookOpenText,
  type LucideIcon,
} from 'lucide-react';
import { L } from '@/i18n/L';
import type { StringKey } from '@/i18n/strings';
import { useStudyData } from '@/state/useStudyData';
import { Card, EmptyState } from '@/components/ui/primitives';
import type { ReviewPreset } from '@/services/review-queue';

type PresetCard = {
  preset: ReviewPreset;
  labelKey: StringKey;
  descKey: StringKey;
  icon: LucideIcon;
};

const PRESETS: PresetCard[] = [
  { preset: 'due', labelKey: 'review.preset.due.label', descKey: 'review.preset.due.desc', icon: Clock },
  { preset: 'overdue', labelKey: 'review.preset.overdue.label', descKey: 'review.preset.overdue.desc', icon: AlarmClock },
  { preset: 'weak', labelKey: 'review.preset.weak.label', descKey: 'review.preset.weak.desc', icon: TrendingDown },
  { preset: 'missed', labelKey: 'review.preset.missed.label', descKey: 'review.preset.missed.desc', icon: RotateCcw },
  { preset: 'arabic_to_english', labelKey: 'review.preset.ar_to_en.label', descKey: 'review.preset.ar_to_en.desc', icon: ArrowRightLeft },
  { preset: 'english_to_arabic', labelKey: 'review.preset.en_to_ar.label', descKey: 'review.preset.en_to_ar.desc', icon: ArrowRightLeft },
  { preset: 'context', labelKey: 'review.preset.context.label', descKey: 'review.preset.context.desc', icon: BookOpenText },
  { preset: 'mixed', labelKey: 'review.preset.mixed.label', descKey: 'review.preset.mixed.desc', icon: Shuffle },
];

export function ReviewScreen() {
  const data = useStudyData();
  const dueCount = data.dueCards.length;

  if (data.ready && data.vocab.length === 0) {
    return (
      <EmptyState title={<L k="review.emptyState.title" />} icon={<Layers size={26} />}>
        <L k="review.emptyState.desc" />
      </EmptyState>
    );
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
          <L k="nav.review" presentation="bilingual" />
        </h1>
        <p className="mt-1 text-sm text-forest-500">
          <L k="review.desc" /> {dueCount} <L k="roadmap.dueReviews" presentation="en-primary" />.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.map((p) => {
          const Icon = p.icon;
          return (
            <Link
              key={p.preset}
              to={`/review/session?preset=${p.preset}`}
              className="card card-hover flex items-start gap-3 p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-parchment-200 text-forest-700">
                <Icon size={18} />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-medium text-forest-800">
                  <L k={p.labelKey} />
                </span>
                <span className="block text-sm text-forest-500">
                  <L k={p.descKey} />
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <Card className="flex items-center justify-between p-4">
        <div className="text-sm text-forest-600">
          <BookMarked size={16} className="mr-2 inline" />
          <L k="review.tip" />
        </div>
      </Card>
    </div>
  );
}
