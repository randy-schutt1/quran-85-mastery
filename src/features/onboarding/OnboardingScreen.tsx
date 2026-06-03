import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Upload,
  PlayCircle,
  FileText,
  Library,
  Download,
  Loader2,
} from 'lucide-react';
import { installContentPack } from '@/db/repositories/content-repo';
import { DEMO_CONTENT_PACK } from '@/data/demo-content-pack';
import { validateContentPack } from '@/domain/content-pack';
import { ensureActiveLesson } from '@/services/session-helpers';
import { useSettingsStore } from '@/state/settings-store';
import { Card } from '@/components/ui/primitives';
import { ContentPackImporter } from '@/features/settings/ContentPackImporter';

export function OnboardingScreen() {
  const navigate = useNavigate();
  const updateSettings = useSettingsStore((s) => s.update);
  const [busy, setBusy] = useState(false);
  const [showImport, setShowImport] = useState(false);

  async function enterDemo() {
    setBusy(true);
    const report = validateContentPack(DEMO_CONTENT_PACK);
    if (report.pack) await installContentPack(report.pack);
    await ensureActiveLesson();
    await updateSettings({ onboardingComplete: true });
    navigate('/', { replace: true });
  }

  async function skipToShell() {
    await updateSettings({ onboardingComplete: true });
    navigate('/', { replace: true });
  }

  async function goToLibrary() {
    await updateSettings({ onboardingComplete: true });
    navigate('/library', { replace: true });
  }

  return (
    <div className="min-h-screen bg-parchment-100">
      <div className="mx-auto max-w-2xl px-5 py-12">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-700 text-parchment-50">
            <span className="font-arabic text-2xl">٨٥</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
            Quran 85 Mastery
          </h1>
          <p className="mt-2 text-forest-500">
            A private, local-first companion for learning the recurring words of
            the Qur’an — and growing into reading Arabic.
          </p>
        </div>

        <Card className="mt-8 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-forest-600" size={20} />
            <div className="text-sm text-forest-600">
              <p className="font-medium text-forest-800">
                Everything stays on this device.
              </p>
              <p className="mt-1">
                There is no account, no server, and no internet requirement after
                the app loads. Your progress lives in this browser’s local
                storage. Export a backup periodically so you don’t lose it.
              </p>
            </div>
          </div>
        </Card>

        <div className="mt-6 grid gap-3">
          <ActionRow
            icon={<Upload size={18} />}
            title="Import a private curriculum pack"
            desc="Load your own validated word lists and verified examples (JSON)."
            onClick={() => setShowImport(true)}
            disabled={busy}
          />
          <ActionRow
            icon={busy ? <Loader2 className="animate-spin" size={18} /> : <PlayCircle size={18} />}
            title="Explore the synthetic demo"
            desc="A safe, clearly-labelled interface demo. Not Quranic content."
            onClick={enterDemo}
            disabled={busy}
          />
          <ActionRow
            icon={<Library size={18} />}
            title="Import local PDF references"
            desc="Keep the workbook and mushaf on this device — stored privately, never uploaded."
            onClick={goToLibrary}
            disabled={busy}
          />
          <ActionRow
            icon={<FileText size={18} />}
            title="Start with an empty roadmap"
            desc="Browse the curriculum shell and import content later."
            onClick={skipToShell}
            disabled={busy}
          />
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-parchment-400">
          <Download size={14} />
          <span>Remember to export backups from Settings → Data regularly.</span>
        </div>
      </div>

      {showImport && (
        <ContentPackImporter
          onClose={() => setShowImport(false)}
          onInstalled={async () => {
            await ensureActiveLesson();
            await updateSettings({ onboardingComplete: true });
            navigate('/', { replace: true });
          }}
        />
      )}
    </div>
  );
}

function ActionRow({
  icon,
  title,
  desc,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="card card-hover flex items-center gap-4 p-4 text-left disabled:opacity-60"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-parchment-200 text-forest-700">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-medium text-forest-800">{title}</span>
        <span className="block text-sm text-forest-500">{desc}</span>
      </span>
    </button>
  );
}
