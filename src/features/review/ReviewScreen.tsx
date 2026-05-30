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
import { useStudyData } from '@/state/useStudyData';
import { Card, EmptyState } from '@/components/ui/primitives';
import type { ReviewPreset } from '@/services/review-queue';

type PresetCard = {
  preset: ReviewPreset;
  label: string;
  labelAr: string;
  desc: string;
  icon: LucideIcon;
};

const PRESETS: PresetCard[] = [
  { preset: 'due', label: 'Due today', labelAr: 'مستحقّ اليوم', desc: 'Everything scheduled for now', icon: Clock },
  { preset: 'overdue', label: 'Overdue', labelAr: 'متأخّر', desc: 'Cards past their due date', icon: AlarmClock },
  { preset: 'weak', label: 'Weakest words', labelAr: 'الأضعف', desc: 'Lowest-mastery words first', icon: TrendingDown },
  { preset: 'missed', label: 'Recently missed', labelAr: 'أخطأت مؤخّرًا', desc: 'Cards you just lapsed on', icon: RotateCcw },
  { preset: 'arabic_to_english', label: 'Arabic → English', labelAr: 'عربي ← إنجليزي', desc: 'Recognition direction', icon: ArrowRightLeft },
  { preset: 'english_to_arabic', label: 'English → Arabic', labelAr: 'إنجليزي ← عربي', desc: 'Production direction', icon: ArrowRightLeft },
  { preset: 'context', label: 'Quranic context', labelAr: 'السياق', desc: 'Recognise words in verified examples', icon: BookOpenText },
  { preset: 'mixed', label: 'Mixed review', labelAr: 'مختلط', desc: 'A balanced blend', icon: Shuffle },
];

export function ReviewScreen() {
  const data = useStudyData();
  const dueCount = data.dueCards.length;

  if (data.ready && data.vocab.length === 0) {
    return (
      <EmptyState title="Nothing to review yet" icon={<Layers size={26} />}>
        Import a content pack and study a few words first — review cards appear
        here automatically.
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
          One engine, several presets. {dueCount} card{dueCount === 1 ? '' : 's'}{' '}
          due now.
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
                  {p.label}
                  <span className="font-arabic text-sm text-forest-500" dir="rtl">
                    {p.labelAr}
                  </span>
                </span>
                <span className="block text-sm text-forest-500">{p.desc}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <Card className="flex items-center justify-between p-4">
        <div className="text-sm text-forest-600">
          <BookMarked size={16} className="mr-2 inline" />
          Marked-for-review words from your lessons are folded into the weak and
          mixed presets.
        </div>
      </Card>
    </div>
  );
}
