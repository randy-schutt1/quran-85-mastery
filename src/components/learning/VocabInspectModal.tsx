import { useLiveQuery } from 'dexie-react-hooks';
import { ShieldCheck, FileWarning, Star, BookOpen } from 'lucide-react';
import { db } from '@/db/database';
import { L } from '@/i18n/L';
import { ArabicText } from '@/components/arabic/ArabicText';
import { Badge } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { NotesPanel } from '@/features/learn/NotesPanel';
import { toggleMarkedForReview } from '@/db/repositories/progress-repo';

type VocabInspectModalProps = {
  itemId: string | null;
  onClose: () => void;
};

export function VocabInspectModal({ itemId, onClose }: VocabInspectModalProps) {
  const item = useLiveQuery(
    async () => (itemId ? db.vocabularyItems.get(itemId) : undefined),
    [itemId],
  );

  const progress = useLiveQuery(
    async () => (item ? db.lessonProgress.get(item.lessonId) : undefined),
    [item],
  );

  const marked = progress?.markedForReviewItemIds.includes(itemId ?? '') ?? false;

  async function handleToggleMark() {
    if (!item) return;
    await toggleMarkedForReview(item.lessonId, item.id);
  }

  if (!itemId) return null;

  return (
    <Modal open={!!itemId} onClose={onClose} title={<span className="flex items-center gap-1.5 text-forest-700 text-sm"><BookOpen size={16} /><L k="roadmap.preview" /></span>} maxWidth="max-w-xl">
      {item ? (
        <div className="space-y-4 pt-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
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
              {item.frequency != null && <Badge tone="gold">×{item.frequency}</Badge>}
            </div>
            <button
              onClick={handleToggleMark}
              className={`btn-ghost -mt-1 p-2 ${marked ? 'text-gold-500' : 'text-forest-400'}`}
              aria-label="Mark for extra review"
              title="Mark for extra review"
            >
              <Star size={18} fill={marked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="my-4 text-center">
            <ArabicText size="3xl" className="block text-forest-900">
              {item.arabic}
            </ArabicText>
            {item.root && (
              <div className="mt-2 text-sm text-forest-500">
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

          {item.morphology && (
            <div>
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
            <p className="text-xs text-parchment-400">
              <L k="learn.source" presentation="en-primary" />:{' '}
              {item.source.sourceLabel}
              {item.source.sourcePage ? ` · p.${item.source.sourcePage}` : ''}
            </p>
          )}

          <div className="border-t border-parchment-200 pt-4">
            <NotesPanel entityType="vocabulary" entityId={item.id} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-primary w-full sm:w-auto" onClick={onClose}>
              <L k="action.close" />
            </button>
          </div>
        </div>
      ) : (
        <div className="py-8 text-center text-forest-500">Loading item details…</div>
      )}
    </Modal>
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
