import { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileUp, XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import {
  validateContentPack,
  type ContentPackValidationReport,
} from '@/domain/content-pack';
import { installContentPack } from '@/db/repositories/content-repo';

export function ContentPackImporter({
  onClose,
  onInstalled,
}: {
  onClose: () => void;
  onInstalled?: () => void | Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [report, setReport] = useState<ContentPackValidationReport | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);

  async function onFile(file: File) {
    setParseError(null);
    setReport(null);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      setReport(validateContentPack(json));
    } catch {
      setParseError('That file is not valid JSON.');
    }
  }

  async function doInstall() {
    if (!report?.pack) return;
    setInstalling(true);
    await installContentPack(report.pack);
    setInstalling(false);
    await onInstalled?.();
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="Import content pack" maxWidth="max-w-xl">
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
          Choose a content-pack JSON file
        </span>
        <span className="text-xs">Validated locally — nothing is uploaded.</span>
      </button>

      {parseError && (
        <p className="mt-4 flex items-center gap-2 text-sm text-rose-700">
          <XCircle size={16} /> {parseError}
        </p>
      )}

      {report && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <Stat label="Lessons" value={report.stats.lessons} />
            <Stat label="Words" value={report.stats.vocabularyItems} />
            <Stat label="Verified examples" value={report.stats.verifiedExamples} />
            <Stat
              label="Unverified"
              value={report.stats.unverifiedExamples}
              warn={report.stats.unverifiedExamples > 0}
            />
          </div>

          {report.errors.length > 0 && (
            <IssueList
              tone="error"
              title={`${report.errors.length} error(s)`}
              items={report.errors.map((e) => e.message)}
            />
          )}
          {report.warnings.length > 0 && (
            <IssueList
              tone="warn"
              title={`${report.warnings.length} warning(s)`}
              items={report.warnings.map((w) => w.message)}
            />
          )}

          {report.ok ? (
            <div className="flex items-center gap-2 text-sm text-forest-700">
              <CheckCircle2 size={16} className="text-forest-600" />
              Pack is valid and ready to install.
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-rose-700">
              <XCircle size={16} /> Fix the errors above before installing.
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary"
              disabled={!report.ok || installing}
              onClick={doInstall}
            >
              {installing ? 'Installing…' : 'Install pack'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function Stat({
  label,
  value,
  warn,
}: {
  label: string;
  value: number;
  warn?: boolean;
}) {
  return (
    <span
      className={`pill ${warn ? 'bg-amber-100 text-amber-800' : 'bg-parchment-200 text-forest-700'}`}
    >
      {label}: <strong className="ms-1 tabular-nums">{value}</strong>
    </span>
  );
}

function IssueList({
  tone,
  title,
  items,
}: {
  tone: 'error' | 'warn';
  title: string;
  items: string[];
}) {
  return (
    <details
      className={`rounded-xl border p-3 text-xs ${
        tone === 'error'
          ? 'border-rose-200 bg-rose-50 text-rose-800'
          : 'border-amber-200 bg-amber-50 text-amber-800'
      }`}
    >
      <summary className="flex cursor-pointer items-center gap-1.5 font-medium">
        <AlertTriangle size={14} /> {title}
      </summary>
      <ul className="mt-2 list-disc space-y-1 ps-5">
        {items.slice(0, 50).map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
    </details>
  );
}
