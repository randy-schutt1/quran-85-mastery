import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContentPackImporter } from './ContentPackImporter';
import { makeTestPack, resetDb } from '@/test/fixtures/content';
import { db } from '@/db/database';

function fileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="file"]');
  if (!input) throw new Error('file input not found');
  return input as HTMLInputElement;
}

describe('ContentPackImporter (import validation errors)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  it('rejects a file that is not valid JSON', async () => {
    const { container } = render(<ContentPackImporter onClose={() => {}} />);
    const bad = new File(['this is not json {'], 'pack.json', {
      type: 'application/json',
    });
    await userEvent.upload(fileInput(container), bad);
    expect(
      await screen.findByText(/not valid JSON/i),
    ).toBeInTheDocument();
  });

  it('reports validation errors for a malformed pack and blocks install', async () => {
    const { container } = render(<ContentPackImporter onClose={() => {}} />);
    // Vocabulary item references a lesson that does not exist in the pack.
    const broken = makeTestPack();
    broken.vocabularyItems[0].lessonId = 'lesson-that-does-not-exist';
    const file = new File([JSON.stringify(broken)], 'pack.json', {
      type: 'application/json',
    });
    await userEvent.upload(fileInput(container), file);

    expect(await screen.findByText(/error\(s\)/i)).toBeInTheDocument();
    const install = screen.getByRole('button', { name: /Install pack/i });
    expect(install).toBeDisabled();
  });

  it('accepts a valid pack and installs it into IndexedDB', async () => {
    const { container } = render(<ContentPackImporter onClose={() => {}} />);
    const file = new File([JSON.stringify(makeTestPack())], 'pack.json', {
      type: 'application/json',
    });
    await userEvent.upload(fileInput(container), file);

    const install = await screen.findByRole('button', {
      name: /Install pack/i,
    });
    await waitFor(() => expect(install).toBeEnabled());
    await userEvent.click(install);

    await waitFor(async () => {
      expect(await db.vocabularyItems.count()).toBe(1);
    });
  });
});
