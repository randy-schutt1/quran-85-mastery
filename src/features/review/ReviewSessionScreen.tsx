import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, PartyPopper, X } from 'lucide-react';
import { db } from '@/db/database';
import { L } from '@/i18n/L';
import { getAllVocabulary, getVerifiedExamples } from '@/db/repositories/content-repo';
import { getIntroducedItemIds } from '@/db/repositories/progress-repo';
import { gradeCard } from '@/db/repositories/review-repo';
import {
  startSession,
  bumpSession,
  endSession,
} from '@/db/repositories/progress-repo';
import {
  buildQueue,
  type QueueEntry,
  type ReviewPreset,
} from '@/services/review-queue';
import { partForLesson } from '@/data/curriculum-roadmap';
import { useSettingsStore } from '@/state/settings-store';
import { ArabicText, HighlightedAyah } from '@/components/arabic/ArabicText';
import { Card, Badge, ProgressBar, EmptyState } from '@/components/ui/primitives';
import type {
  MistakeType,
  QuranExample,
  ReviewDirection,
  ReviewRating,
  VocabularyItem,
} from '@/domain/types';

const RATINGS: { rating: ReviewRating; key: 'rate.again' | 'rate.hard' | 'rate.good' | 'rate.easy'; tone: string }[] = [
  { rating: 'again', key: 'rate.again', tone: 'bg-rose-100 text-rose-700 hover:bg-rose-200' },
  { rating: 'hard', key: 'rate.hard', tone: 'bg-amber-100 text-amber-700 hover:bg-amber-200' },
  { rating: 'good', key: 'rate.good', tone: 'bg-forest-100 text-forest-700 hover:bg-forest-200' },
  { rating: 'easy', key: 'rate.easy', tone: 'bg-stage-turquoise/20 text-stage-turquoise hover:bg-stage-turquoise/30' },
];

const MISTAKES: { type: MistakeType; label: string }[] = [
  { type: 'forgot', label: 'Forgot' },
  { type: 'confused_similar_word', label: 'Confused similar word' },
  { type: 'partial_meaning', label: 'Partial meaning' },
  { type: 'spelling', label: 'Spelling' },
  { type: 'other', label: 'Other' },
];

type Loaded = {
  queue: QueueEntry[];
  vocabById: Map<string, VocabularyItem>;
  examples: QuranExample[];
};

export function ReviewSessionScreen() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const settings = useSettingsStore((s) => s.settings);
  const preset = (params.get('preset') as ReviewPreset) || 'due';
  const lessonId = params.get('lessonId') ?? undefined;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [confidence, setConfidence] = useState<number | undefined>();
  const [completed, setCompleted] = useState(0);
  const sessionId = useRef<string | null>(null);
  const shownAt = useRef<number>(0);

  // Load a snapshot queue once at mount so it stays stable through the session.
  useEffect(() => {
    let active = true;
    (async () => {
      const [vocab, cards, examples, introduced] = await Promise.all([
        getAllVocabulary(),
        db.reviewCardStates.toArray(),
        getVerifiedExamples(),
        getIntroducedItemIds(),
      ]);
      const cardsFor = (id: string) => {
        const out: Record<string, (typeof cards)[number]> = {};
        for (const c of cards)
          if (c.vocabularyItemId === id) out[c.direction] = c;
        return out;
      };
      const part = lessonId ? partForLesson(lessonId) : undefined;
      const queue = buildQueue({
        now: new Date(),
        preset,
        vocab,
        cards,
        examples,
        introducedItemIds: introduced,
        cardsFor,
        lessonId,
        partLessonIds: part?.lessonIds,
        maxNew: settings.dailyNewWordTarget,
      });
      if (!active) return;
      setLoaded({
        queue,
        vocabById: new Map(vocab.map((v) => [v.id, v])),
        examples,
      });
      const s = await startSession(new Date());
      sessionId.current = s.id;
      shownAt.current = Date.now();
    })();
    return () => {
      active = false;
      if (sessionId.current) void endSession(sessionId.current, new Date());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entry = loaded?.queue[pos];
  const item = entry ? loaded!.vocabById.get(entry.vocabularyItemId) : undefined;

  const example = useMemo(() => {
    if (!loaded || !entry || entry.direction !== 'ayah_context') return undefined;
    return loaded.examples.find((e) =>
      e.highlightedSegments.some((s) => s.vocabularyItemId === entry.vocabularyItemId),
    );
  }, [loaded, entry]);

  async function grade(rating: ReviewRating, mistakeType?: MistakeType) {
    if (!entry || !sessionId.current) return;
    await gradeCard({
      vocabularyItemId: entry.vocabularyItemId,
      direction: entry.direction,
      rating,
      now: new Date(),
      confidence: confidence as 1 | 2 | 3 | 4 | 5 | undefined,
      responseTimeMs: Date.now() - shownAt.current,
      mistakeType,
    });
    await bumpSession(sessionId.current, {
      reviewsCompleted: 1,
      ayatReviewed: entry.direction === 'ayah_context' ? 1 : 0,
    });
    setCompleted((c) => c + 1);
    setRevealed(false);
    setConfidence(undefined);
    setPos((p) => p + 1);
    shownAt.current = Date.now();
  }

  if (!loaded) {
    return <div className="py-20 text-center text-forest-500">Preparing…</div>;
  }

  if (loaded.queue.length === 0) {
    return (
      <EmptyState
        icon={<PartyPopper size={28} />}
        title={<L k="review.empty" presentation="bilingual" />}
        action={
          <Link to="/" className="btn-primary">
            <L k="nav.today" />
          </Link>
        }
      >
        Nothing is due for this preset right now.
      </EmptyState>
    );
  }

  if (!entry || !item) {
    // Reached the end.
    return (
      <EmptyState
        icon={<CheckCircle2 size={28} className="text-forest-600" />}
        title="Session complete"
        action={
          <div className="flex gap-2">
            <Link to="/" className="btn-outline">
              <L k="nav.today" />
            </Link>
            <Link to="/progress" className="btn-primary">
              <L k="nav.progress" />
            </Link>
          </div>
        }
      >
        You reviewed {completed} card{completed === 1 ? '' : 's'}. Well done.
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="btn-ghost p-2"
          aria-label="Exit session"
        >
          <X size={18} />
        </button>
        <ProgressBar value={(pos) / loaded.queue.length} />
        <span className="shrink-0 text-xs tabular-nums text-forest-500">
          {pos + 1} / {loaded.queue.length}
        </span>
      </div>

      <Card className="min-h-[18rem] p-6">
        <div className="mb-4 flex justify-center">
          <Badge tone="neutral">{directionLabel(entry.direction)}</Badge>
        </div>

        {/* Prompt */}
        <div className="flex min-h-[7rem] flex-col items-center justify-center text-center">
          <Prompt item={item} direction={entry.direction} example={example} />
        </div>

        {/* Answer */}
        {revealed ? (
          <div className="mt-5 animate-fade-in border-t border-parchment-200 pt-5 text-center">
            <Answer item={item} direction={entry.direction} example={example} />
          </div>
        ) : (
          <div className="mt-6 text-center">
            <p className="mb-3 text-xs text-forest-400">
              <L k="review.thinkThenReveal" />
            </p>
            <button className="btn-primary" onClick={() => setRevealed(true)}>
              <Eye size={16} /> <L k="action.reveal" />
            </button>
          </div>
        )}
      </Card>

      {revealed && (
        <div className="space-y-3">
          <Confidence value={confidence} onChange={setConfidence} />
          <div>
            <p className="mb-2 text-center text-xs font-medium text-forest-500">
              <L k="review.howWell" />
            </p>
            <div className="grid grid-cols-4 gap-2">
              {RATINGS.map((r) => (
                <RatingButton
                  key={r.rating}
                  rating={r.rating}
                  tone={r.tone}
                  labelKey={r.key}
                  onGrade={grade}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function directionLabel(d: ReviewDirection): string {
  if (d === 'arabic_to_english') return 'Arabic → English';
  if (d === 'english_to_arabic') return 'English → Arabic';
  return 'Quranic context';
}

function Prompt({
  item,
  direction,
  example,
}: {
  item: VocabularyItem;
  direction: ReviewDirection;
  example?: QuranExample;
}) {
  if (direction === 'english_to_arabic') {
    return (
      <div className="text-2xl font-medium text-forest-800">
        {item.englishMeanings.join(', ')}
      </div>
    );
  }
  if (direction === 'ayah_context' && example) {
    return (
      <div>
        <HighlightedAyah
          text={example.arabicText}
          segments={example.highlightedSegments.filter(
            (s) => s.vocabularyItemId === item.id,
          )}
          highlight={false}
          size="2xl"
        />
        <p className="mt-3 text-xs text-forest-400">
          Recall the meaning of the studied word in this verified example.
        </p>
      </div>
    );
  }
  return (
    <ArabicText size="3xl" className="text-forest-900">
      {item.arabic}
    </ArabicText>
  );
}

function Answer({
  item,
  direction,
  example,
}: {
  item: VocabularyItem;
  direction: ReviewDirection;
  example?: QuranExample;
}) {
  if (direction === 'english_to_arabic') {
    return (
      <ArabicText size="3xl" className="text-forest-900">
        {item.arabic}
      </ArabicText>
    );
  }
  if (direction === 'ayah_context' && example) {
    return (
      <div className="space-y-3">
        <HighlightedAyah
          text={example.arabicText}
          segments={example.highlightedSegments.filter(
            (s) => s.vocabularyItemId === item.id,
          )}
          highlight
          size="2xl"
        />
        <div className="text-lg text-forest-800">
          {item.englishMeanings.join(', ')}
        </div>
        {example.englishTranslation && (
          <p className="text-sm italic text-forest-500">
            {example.englishTranslation}
          </p>
        )}
        {example.source.sourceLabel && (
          <p className="text-xs text-parchment-400">
            {example.source.sourceLabel}
          </p>
        )}
      </div>
    );
  }
  return (
    <div>
      <div className="text-2xl font-medium text-forest-800">
        {item.englishMeanings.join(', ')}
      </div>
      {item.root && (
        <div className="mt-2 text-sm text-forest-500">
          root{' '}
          <ArabicText size="base" className="text-forest-600">
            {item.root}
          </ArabicText>
        </div>
      )}
    </div>
  );
}

function Confidence({
  value,
  onChange,
}: {
  value?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-forest-500">
      <L k="review.confidence" />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`h-7 w-7 rounded-full text-xs ${
              value === n
                ? 'bg-forest-700 text-parchment-50'
                : 'bg-parchment-200 text-forest-600 hover:bg-parchment-300'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function RatingButton({
  rating,
  tone,
  labelKey,
  onGrade,
}: {
  rating: ReviewRating;
  tone: string;
  labelKey: 'rate.again' | 'rate.hard' | 'rate.good' | 'rate.easy';
  onGrade: (r: ReviewRating, m?: MistakeType) => void;
}) {
  const [askMistake, setAskMistake] = useState(false);
  const needsMistake = rating === 'again' || rating === 'hard';

  if (askMistake) {
    return (
      <div className="col-span-4 rounded-xl bg-parchment-100 p-3">
        <p className="mb-2 text-center text-xs font-medium text-forest-500">
          <L k="review.mistakeType" />
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {MISTAKES.map((m) => (
            <button
              key={m.type}
              className="pill bg-parchment-50 text-forest-700 hover:bg-parchment-200"
              onClick={() => onGrade(rating, m.type)}
            >
              {m.label}
            </button>
          ))}
          <button
            className="pill bg-parchment-50 text-forest-400"
            onClick={() => onGrade(rating)}
          >
            Skip
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      className={`rounded-xl py-2.5 text-sm font-medium transition-colors ${tone}`}
      onClick={() => (needsMistake ? setAskMistake(true) : onGrade(rating))}
    >
      <L k={labelKey} presentation="en-primary" />
    </button>
  );
}
