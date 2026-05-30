import { db } from '../database';
import type {
  LessonProgress,
  StudyNote,
  StudySession,
} from '@/domain/types';

const uid = (p: string) =>
  `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

// ---- Lesson progress ----
export async function getLessonProgress(
  lessonId: string,
): Promise<LessonProgress> {
  const existing = await db.lessonProgress.get(lessonId);
  return (
    existing ?? {
      lessonId,
      introducedItemIds: [],
      markedForReviewItemIds: [],
    }
  );
}

export async function getAllLessonProgress(): Promise<LessonProgress[]> {
  return db.lessonProgress.toArray();
}

export async function markIntroduced(
  lessonId: string,
  itemIds: string[],
): Promise<void> {
  const now = new Date().toISOString();
  const p = await getLessonProgress(lessonId);
  const set = new Set(p.introducedItemIds);
  itemIds.forEach((id) => set.add(id));
  await db.lessonProgress.put({
    ...p,
    introducedItemIds: [...set],
    startedAt: p.startedAt ?? now,
    lastStudiedAt: now,
  });
}

export async function toggleMarkedForReview(
  lessonId: string,
  itemId: string,
): Promise<boolean> {
  const p = await getLessonProgress(lessonId);
  const set = new Set(p.markedForReviewItemIds);
  let marked: boolean;
  if (set.has(itemId)) {
    set.delete(itemId);
    marked = false;
  } else {
    set.add(itemId);
    marked = true;
  }
  await db.lessonProgress.put({ ...p, markedForReviewItemIds: [...set] });
  return marked;
}

export async function getIntroducedItemIds(): Promise<Set<string>> {
  const all = await getAllLessonProgress();
  const set = new Set<string>();
  for (const p of all) p.introducedItemIds.forEach((id) => set.add(id));
  return set;
}

// ---- Notes ----
export async function getNotesFor(
  entityType: StudyNote['entityType'],
  entityId: string,
): Promise<StudyNote[]> {
  return db.studyNotes
    .where('entityId')
    .equals(entityId)
    .and((n) => n.entityType === entityType)
    .toArray();
}

export async function saveNote(
  entityType: StudyNote['entityType'],
  entityId: string,
  body: string,
  id?: string,
): Promise<StudyNote> {
  const now = new Date().toISOString();
  if (id) {
    const existing = await db.studyNotes.get(id);
    if (existing) {
      const updated = { ...existing, body, updatedAt: now };
      await db.studyNotes.put(updated);
      return updated;
    }
  }
  const note: StudyNote = {
    id: uid('note'),
    entityType,
    entityId,
    body,
    createdAt: now,
    updatedAt: now,
  };
  await db.studyNotes.put(note);
  return note;
}

export async function deleteNote(id: string): Promise<void> {
  await db.studyNotes.delete(id);
}

export async function getAllNotes(): Promise<StudyNote[]> {
  return db.studyNotes.toArray();
}

// ---- Study sessions ----
export async function startSession(now: Date): Promise<StudySession> {
  const session: StudySession = {
    id: uid('sess'),
    startedAt: now.toISOString(),
    reviewsCompleted: 0,
    newWordsIntroduced: 0,
    ayatReviewed: 0,
  };
  await db.studySessions.put(session);
  return session;
}

export async function bumpSession(
  id: string,
  patch: Partial<
    Pick<StudySession, 'reviewsCompleted' | 'newWordsIntroduced' | 'ayatReviewed'>
  >,
): Promise<void> {
  const s = await db.studySessions.get(id);
  if (!s) return;
  await db.studySessions.put({
    id: s.id,
    startedAt: s.startedAt,
    endedAt: s.endedAt,
    reviewsCompleted: s.reviewsCompleted + (patch.reviewsCompleted ?? 0),
    newWordsIntroduced: s.newWordsIntroduced + (patch.newWordsIntroduced ?? 0),
    ayatReviewed: s.ayatReviewed + (patch.ayatReviewed ?? 0),
  });
}

export async function endSession(id: string, now: Date): Promise<void> {
  const s = await db.studySessions.get(id);
  if (!s) return;
  await db.studySessions.put({ ...s, endedAt: now.toISOString() });
}

export async function getAllSessions(): Promise<StudySession[]> {
  return db.studySessions.toArray();
}
