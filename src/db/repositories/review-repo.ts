import { db } from '../database';
import type {
  ReviewAttempt,
  ReviewCardState,
  ReviewDirection,
  ReviewRating,
  MistakeType,
} from '@/domain/types';
import {
  applyRating,
  createCardState,
  isCorrect,
  newCardId,
} from '@/services/spaced-review';
import type { CardsByDirection } from '@/services/mastery';

const uid = () =>
  `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export async function getOrCreateCard(
  vocabularyItemId: string,
  direction: ReviewDirection,
  now: Date,
): Promise<ReviewCardState> {
  const id = newCardId(vocabularyItemId, direction);
  const existing = await db.reviewCardStates.get(id);
  if (existing) return existing;
  const fresh = createCardState(vocabularyItemId, direction, now);
  await db.reviewCardStates.put(fresh);
  return fresh;
}

export async function getAllCards(): Promise<ReviewCardState[]> {
  return db.reviewCardStates.toArray();
}

export async function getCardsForVocabulary(
  vocabularyItemId: string,
): Promise<CardsByDirection> {
  const cards = await db.reviewCardStates
    .where('vocabularyItemId')
    .equals(vocabularyItemId)
    .toArray();
  const out: CardsByDirection = {};
  for (const c of cards) out[c.direction] = c;
  return out;
}

export type GradeArgs = {
  vocabularyItemId: string;
  direction: ReviewDirection;
  rating: ReviewRating;
  now: Date;
  confidence?: 1 | 2 | 3 | 4 | 5;
  responseTimeMs?: number;
  mistakeType?: MistakeType;
};

/** Grade a card: persist updated state + an immutable attempt record. */
export async function gradeCard(args: GradeArgs): Promise<ReviewCardState> {
  const { vocabularyItemId, direction, rating, now } = args;
  return db.transaction(
    'rw',
    db.reviewCardStates,
    db.reviewAttempts,
    async () => {
      const card = await getOrCreateCard(vocabularyItemId, direction, now);
      const next = applyRating(card, rating, now);
      await db.reviewCardStates.put(next);

      const attempt: ReviewAttempt = {
        id: uid(),
        vocabularyItemId,
        direction,
        reviewedAt: now.toISOString(),
        rating,
        wasCorrect: isCorrect(rating),
        confidence: args.confidence,
        responseTimeMs: args.responseTimeMs,
        mistakeType: args.mistakeType,
      };
      await db.reviewAttempts.put(attempt);
      return next;
    },
  );
}

export async function getAllAttempts(): Promise<ReviewAttempt[]> {
  return db.reviewAttempts.toArray();
}
