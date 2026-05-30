import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { getNotesFor, saveNote, deleteNote } from '@/db/repositories/progress-repo';
import type { StudyNote } from '@/domain/types';

export function NotesPanel({
  entityType,
  entityId,
}: {
  entityType: StudyNote['entityType'];
  entityId: string;
}) {
  const notes = useLiveQuery(
    () => getNotesFor(entityType, entityId),
    [entityType, entityId],
  );
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingBody, setEditingBody] = useState('');

  async function add() {
    if (!draft.trim()) return;
    await saveNote(entityType, entityId, draft.trim());
    setDraft('');
  }

  return (
    <div>
      <div className="mb-2 text-xs font-medium uppercase tracking-wide text-forest-500">
        Notes
      </div>

      <ul className="space-y-2">
        {(notes ?? []).map((n) =>
          editingId === n.id ? (
            <li key={n.id} className="flex gap-2">
              <textarea
                className="min-h-[2.5rem] flex-1 rounded-lg border border-parchment-300 bg-parchment-50 px-3 py-2 text-sm"
                value={editingBody}
                onChange={(e) => setEditingBody(e.target.value)}
              />
              <button
                className="btn-primary px-3"
                onClick={async () => {
                  await saveNote(entityType, entityId, editingBody, n.id);
                  setEditingId(null);
                }}
              >
                Save
              </button>
            </li>
          ) : (
            <li
              key={n.id}
              className="group flex items-start justify-between gap-2 rounded-lg bg-parchment-100 px-3 py-2 text-sm text-forest-700"
            >
              <span className="whitespace-pre-wrap">{n.body}</span>
              <span className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  className="text-forest-400 hover:text-forest-700"
                  onClick={() => {
                    setEditingId(n.id);
                    setEditingBody(n.body);
                  }}
                  aria-label="Edit note"
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="text-forest-400 hover:text-rose-600"
                  onClick={() => deleteNote(n.id)}
                  aria-label="Delete note"
                >
                  <Trash2 size={14} />
                </button>
              </span>
            </li>
          ),
        )}
      </ul>

      <div className="mt-2 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-parchment-300 bg-parchment-50 px-3 py-2 text-sm"
          placeholder="Add a personal note…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button className="btn-outline px-3" onClick={add} aria-label="Add note">
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
