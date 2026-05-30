import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { FileText, Trash2, ExternalLink, Upload, HardDrive } from 'lucide-react';
import { L } from '@/i18n/L';
import {
  addLibraryFile,
  listLibraryFiles,
  getLibraryBlob,
  deleteLibraryFile,
  estimateStorage,
  StorageQuotaError,
} from '@/db/repositories/library-repo';
import { Card, EmptyState, Badge } from '@/components/ui/primitives';

export function LibraryScreen() {
  const files = useLiveQuery(() => listLibraryFiles(), []);
  const storage = useLiveQuery(() => estimateStorage(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  async function handleFiles(list: FileList | null) {
    setError(null);
    if (!list) return;
    for (const file of Array.from(list)) {
      try {
        await addLibraryFile(file.name.replace(/\.pdf$/i, ''), file);
      } catch (err) {
        setError(
          err instanceof StorageQuotaError
            ? 'Not enough local storage for that PDF. Delete old files or use a smaller one.'
            : err instanceof Error
              ? err.message
              : 'Could not add that file.',
        );
      }
    }
  }

  async function openFile(id: string) {
    const blob = await getLibraryBlob(id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // Open in a new tab; fall back gracefully if blocked.
    const win = window.open(url, '_blank');
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
          <L k="nav.library" presentation="bilingual" />
        </h1>
        <p className="mt-1 text-sm text-forest-500">
          Keep reference PDFs (like your workbook) on this device. They are
          stored privately in this browser and never uploaded or exported.
        </p>
      </header>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div
        className={`rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
          dragOver
            ? 'border-forest-500 bg-forest-50'
            : 'border-parchment-300 bg-parchment-50/60'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
      >
        <Upload className="mx-auto mb-3 text-forest-400" size={26} />
        <p className="text-sm text-forest-600">
          Drag a PDF here, or{' '}
          <button
            className="font-medium text-forest-700 underline"
            onClick={() => inputRef.current?.click()}
          >
            choose a file
          </button>
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {storage && storage.quota > 0 && (
        <div className="flex items-center gap-2 text-xs text-forest-500">
          <HardDrive size={14} />
          {(storage.usage / 1_048_576).toFixed(1)} MB used of{' '}
          {(storage.quota / 1_048_576).toFixed(0)} MB available locally
        </div>
      )}

      {files && files.length === 0 ? (
        <EmptyState icon={<FileText size={26} />} title="No PDFs yet">
          Add your private workbook or reference PDFs. They stay on this device.
        </EmptyState>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {files?.map((f) => (
            <Card key={f.id} className="flex items-center gap-3 p-4">
              <FileText className="shrink-0 text-forest-600" size={22} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-forest-800">
                  {f.label}
                </div>
                <div className="flex items-center gap-2 text-xs text-forest-500">
                  <span className="truncate">{f.filename}</span>
                  <Badge tone="neutral">
                    {(f.sizeBytes / 1_048_576).toFixed(1)} MB
                  </Badge>
                </div>
                <div className="text-[0.7rem] text-parchment-400">
                  Added {new Date(f.addedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  className="btn-ghost p-2"
                  onClick={() => openFile(f.id)}
                  aria-label="Open PDF"
                >
                  <ExternalLink size={16} />
                </button>
                <button
                  className="btn-ghost p-2 text-forest-400 hover:text-rose-600"
                  onClick={() => deleteLibraryFile(f.id)}
                  aria-label="Delete PDF"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
