import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSettingsStore } from './settings-store';
import { getSettings } from '@/db/database';
import { resetDb } from '@/test/fixtures/content';

// A minimal consumer of the settings store — stands in for a settings toggle.
function ToggleHarness() {
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);
  return (
    <label>
      <input
        type="checkbox"
        checked={settings.unlockAllLessons}
        onChange={(e) => void update({ unlockAllLessons: e.target.checked })}
      />
      Unlock all lessons
    </label>
  );
}

describe('settings changes', () => {
  beforeEach(async () => {
    await resetDb();
    await useSettingsStore.getState().update({ unlockAllLessons: false });
  });

  it('updates store state and persists the change to IndexedDB', async () => {
    render(<ToggleHarness />);
    const box = screen.getByRole('checkbox', { name: /Unlock all lessons/i });
    expect(box).not.toBeChecked();

    await userEvent.click(box);

    // UI reflects the change…
    await waitFor(() => expect(box).toBeChecked());
    // …and the store holds it…
    expect(useSettingsStore.getState().settings.unlockAllLessons).toBe(true);
    // …and it is durably saved.
    await waitFor(async () => {
      const persisted = await getSettings();
      expect(persisted.unlockAllLessons).toBe(true);
    });
  });
});
