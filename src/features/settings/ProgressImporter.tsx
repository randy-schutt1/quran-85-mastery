import { useRef, useState } from 'react';
import { AlertTriangle, FileUp, ShieldCheck } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  parseProgressImport,
  applyProgressImport,
  buildProgressExport,
  downloadJson,
  type ProgressImportPreview,
  type ImportMode,
} from '@/services/import-export';
import { useSettingsStore } from '@/state/settings-store';

export function ProgressImporter({ onClose }: { onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const reload = useSettingsStore((s) => s.load);
  const [preview, setPreview] = useState<ProgressImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(file: File) {
    setError(null);
    setPreview(null);
    try {
      const json = JSON.parse(await file.text());
      setPreview(parseProgressImport(json));
    } catch {
      setError('That file is not valid JSON.');
    }
  }

  async function apply(mode: ImportMode) {
    if (!preview?.data) return;
    setBusy(true);
    // Safety export before a destructive replace.
    if (mode === 'replace') {
      const backup = await buildProgressExport();
      downloadJson(
        `quran85-safety-backup-${new Date().toISOString().slice(0, 10)}.json`,
        backup,
      );
    }
    await applyProgressImport(preview.data, mode);
    await reload();
    setBusy(false);
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="Import progress backup" maxWidth="max-w-xl">
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onFile(f);
        }}
      />
      <button
        className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-parchment-300 bg-parchment-100/60 px-4 py-8 text-forest-500 hover:bg-parchment-100"
        onClick={() => inputRef.current?.click()}
      >
        <FileUp size={24} />
        <span className="text-sm font-medium text-forest-700">
          Choose a progress backup (JSON)
        </span>
      </button>

      {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}

      {preview && !preview.ok && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <p className="flex items-center gap-1.5 font-medium">
            <AlertTriangle size={14} /> Invalid backup
          </p>
          <ul className="mt-2 list-disc ps-5">
            {preview.errors.slice(0, 20).map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {preview?.ok && (
        <div className="mt-4 space-y-3">
          <div className="rounded-xl bg-parchment-100 p-3 text-sm text-forest-700">
            <p className="mb-1 font-medium">Backup summary</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
              <li>Review cards: {preview.summary.reviewCardStates}</li>
              <li>Attempts: {preview.summary.reviewAttempts}</li>
              <li>Lessons tracked: {preview.summary.lessonProgress}</li>
              <li>Sessions: {preview.summary.studySessions}</li>
              <li>Notes: {preview.summary.studyNotes}</li>
              {preview.summary.exportedAt && (
                <li>
                  Exported:{' '}
                  {new Date(preview.summary.exportedAt).toLocaleDateString()}
                </li>
              )}
            </ul>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-forest-500">
            <ShieldCheck size={14} /> Replace creates a safety backup first.
          </p>
          <div className="flex justify-end gap-2">
            <button
              className="btn-outline"
              disabled={busy}
              onClick={() => apply('merge')}
            >
              Merge
            </button>
            <button
              className="btn-primary"
              disabled={busy}
              onClick={() => apply('replace')}
            >
              Replace local progress
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
