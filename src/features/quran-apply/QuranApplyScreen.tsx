import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Highlighter,
  Languages,
  CheckCircle2,
  ChevronRight,
  BookOpenText,
} from 'lucide-react';
import { L } from '@/i18n/L';
import {
  getVerifiedExamples,
  getVocabularyById,
} from '@/db/repositories/content-repo';
import { gradeCard } from '@/db/repositories/review-repo';
import { Card, Badge, EmptyState } from '@/components/ui/primitives';
import { ArabicText, HighlightedAyah } from '@/components/arabic/ArabicText';
import { NotesPanel } from '@/features/learn/NotesPanel';
import type { QuranExample, VocabularyItem } from '@/domain/types';
import { VocabInspectModal } from '@/components/learning/VocabInspectModal';

export function QuranApplyScreen() {
  const examples = useLiveQuery(() => getVerifiedExamples(), []);
  const [index, setIndex] = useState(0);
  const [highlight, setHighlight] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [confidence, setConfidence] = useState<number | undefined>();
  const [recognized, setRecognized] = useState(false);
  const [inspectId, setInspectId] = useState<string | null>(null);

  const example = examples?.[index];

  useEffect(() => {
    setShowTranslation(false);
    setConfidence(undefined);
    setRecognized(false);
  }, [index]);

  if (examples === undefined) {
    return <div className="py-20 text-center text-forest-500">Loading…</div>;
  }

  if (examples.length === 0) {
    return (
      <div className="space-y-5">
        <Header count={0} />
        <EmptyState icon={<BookOpenText size={28} />} title={<L k="apply.empty" presentation="bilingual" />}>
          Quran Apply only ever shows <strong>human-verified</strong> examples.
          Import a content pack whose Quranic examples have been checked and
          marked verified. See the content-pack guide for the verification
          checklist.
          <span className="mt-3 block">
            <Link to="/settings" className="font-medium underline">
              Import a content pack
            </Link>
          </span>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Header count={examples.length} />

      <div className="flex flex-wrap gap-2">
        <Toggle on={highlight} onClick={() => setHighlight((v) => !v)} icon={<Highlighter size={15} />}>
          <L k="apply.highlight" presentation="en-primary" />
        </Toggle>
        <Toggle
          on={showTranslation}
          onClick={() => setShowTranslation((v) => !v)}
          icon={<Languages size={15} />}
        >
          <L k="apply.translation" presentation="en-primary" />
        </Toggle>
      </div>

      {example && (
        <ExampleView
          example={example}
          highlight={highlight}
          showTranslation={showTranslation}
          onInspect={setInspectId}
        />
      )}

      <Card className="space-y-4 p-5">
        <div className="flex items-center justify-center gap-2 text-xs text-forest-500">
          <L k="review.confidence" />
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setConfidence(n)}
              className={`h-7 w-7 rounded-full text-xs ${
                confidence === n
                  ? 'bg-forest-700 text-parchment-50'
                  : 'bg-parchment-200 text-forest-600 hover:bg-parchment-300'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <button
          className={`btn w-full ${recognized ? 'bg-forest-100 text-forest-700' : 'btn-primary'}`}
          disabled={recognized}
          onClick={async () => {
            if (!example) return;
            // Record an ayah_context "good/easy" reinforcement for each target word.
            for (const seg of example.highlightedSegments) {
              await gradeCard({
                vocabularyItemId: seg.vocabularyItemId,
                direction: 'ayah_context',
                rating: (confidence ?? 3) >= 4 ? 'easy' : 'good',
                now: new Date(),
                confidence: confidence as 1 | 2 | 3 | 4 | 5 | undefined,
              });
            }
            setRecognized(true);
          }}
        >
          <CheckCircle2 size={16} />{' '}
          {recognized ? 'Recorded' : <L k="apply.recognized" presentation="en-primary" />}
        </button>

        {example && (
          <div className="border-t border-parchment-200 pt-4">
            <NotesPanel entityType="ayah" entityId={example.id} />
          </div>
        )}
      </Card>

      <div className="flex justify-end">
        <button
          className="btn-outline"
          onClick={() => setIndex((i) => (i + 1) % examples.length)}
        >
          <L k="apply.nextExample" /> <ChevronRight size={16} />
        </button>
      </div>

      <VocabInspectModal itemId={inspectId} onClose={() => setInspectId(null)} />
    </div>
  );
}

function Header({ count }: { count: number }) {
  return (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
        <L k="apply.title" presentation="bilingual" />
      </h1>
      <p className="mt-1 text-sm text-forest-500">
        Recognise studied words inside verified Qur’anic examples. Verified-only —
        no generated text. {count > 0 && `${count} example${count === 1 ? '' : 's'}.`}
      </p>
    </header>
  );
}

function Toggle({
  on,
  onClick,
  icon,
  children,
}: {
  on: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`pill border px-3 py-1.5 ${
        on
          ? 'border-forest-600 bg-forest-100 text-forest-700'
          : 'border-parchment-300 bg-parchment-50 text-forest-500'
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function ExampleView({
  example,
  highlight,
  showTranslation,
  onInspect,
}: {
  example: QuranExample;
  highlight: boolean;
  showTranslation: boolean;
  onInspect: (id: string) => void;
}) {
  const targets = useLiveQuery(async () => {
    const ids = [...new Set(example.highlightedSegments.map((s) => s.vocabularyItemId))];
    const items = await Promise.all(ids.map((id) => getVocabularyById(id)));
    return items.filter(Boolean) as VocabularyItem[];
  }, [example.id]);

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <Badge tone="green">
          <CheckCircle2 size={12} /> <L k="learn.verified" presentation="en-primary" />
        </Badge>
        <span className="text-xs text-forest-500">
          Surah {example.surahNumber} : {example.ayahNumber}
        </span>
      </div>

      <div className="rounded-xl bg-parchment-100/70 px-4 py-8">
        <HighlightedAyah
          text={example.arabicText}
          segments={example.highlightedSegments}
          highlight={highlight}
          size="3xl"
        />
      </div>

      {showTranslation &&
        (example.englishTranslation ? (
          <div className="mt-4 rounded-xl bg-parchment-100 p-4 text-center">
            <p className="text-forest-700">{example.englishTranslation}</p>
            {example.translationSource && (
              <p className="mt-1 text-xs text-parchment-400">
                {example.translationSource}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-parchment-100 p-3 text-center text-xs text-parchment-400">
            <L k="apply.noTranslation" />
          </p>
        ))}

      {targets && targets.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-forest-500">
            <L k="apply.studiedWords" />
          </div>
          <ul className="flex flex-wrap gap-2">
            {targets.map((t) => (
              <li
                key={t.id}
                onClick={() => onInspect(t.id)}
                className="group flex items-center gap-2 rounded-lg bg-parchment-100 hover:bg-parchment-200 transition-colors px-3 py-1.5 cursor-pointer text-left"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onInspect(t.id);
                  }
                }}
              >
                <ArabicText size="base" className="text-forest-900 group-hover:text-forest-800">
                  {t.arabic}
                </ArabicText>
                <span className="text-xs text-forest-500">
                  {t.englishMeanings[0]}
                </span>
                <span className="text-[10px] font-medium text-forest-500/80 group-hover:text-forest-600 select-none">
                  🔍 <L k="apply.cardLink" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {example.source.verificationNotes && (
        <p className="mt-4 text-xs text-parchment-400">
          {example.source.sourceLabel} · {example.source.verificationNotes}
        </p>
      )}
    </Card>
  );
}
