import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ReviewSessionScreen } from './ReviewSessionScreen';
import { installContentPack } from '@/db/repositories/content-repo';
import { db } from '@/db/database';
import { makeTestPack, resetDb } from '@/test/fixtures/content';

function renderSession() {
  return render(
    <MemoryRouter
      initialEntries={['/review/session?preset=lesson&lessonId=part-1-l01']}
    >
      <ReviewSessionScreen />
    </MemoryRouter>,
  );
}

describe('ReviewSessionScreen (reveal flow + rating persistence)', () => {
  beforeEach(async () => {
    await resetDb();
    await installContentPack(makeTestPack());
  });

  it('hides the answer until revealed, then records a graded attempt', async () => {
    renderSession();

    // The prompt loads; the answer ("tree") is hidden behind a reveal step.
    const reveal = await screen.findByRole('button', { name: /reveal/i });
    expect(screen.queryByText('tree')).not.toBeInTheDocument();

    await userEvent.click(reveal);

    // Answer is now visible and rating buttons appear.
    await waitFor(() => expect(screen.getByText('tree')).toBeInTheDocument());
    const good = screen.getByRole('button', { name: /good/i });

    await userEvent.click(good);

    // The grade persisted as a review attempt with the chosen rating.
    await waitFor(async () => {
      const attempts = await db.reviewAttempts.toArray();
      expect(attempts.length).toBeGreaterThanOrEqual(1);
      expect(attempts[0].rating).toBe('good');
      expect(attempts[0].wasCorrect).toBe(true);
    });

    // A scheduled review-card state was created for the graded item.
    const cards = await db.reviewCardStates.toArray();
    expect(cards.length).toBeGreaterThanOrEqual(1);
    expect(cards[0].vocabularyItemId).toBe('tv1');
  });
});
