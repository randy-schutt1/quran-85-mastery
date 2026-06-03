import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Download,
  Upload,
  Trash2,
  RefreshCw,
  Package,
  Languages,
} from 'lucide-react';
import { L } from '@/i18n/L';
import { useT } from '@/i18n/labels';
import { useSettingsStore } from '@/state/settings-store';
import { Card, SectionTitle, Badge } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { ContentPackImporter } from '@/features/settings/ContentPackImporter';
import { ProgressImporter } from '@/features/settings/ProgressImporter';
import {
  buildProgressExport,
  buildContentPackExport,
  downloadJson,
  markBackupDone,
  clearAllProgress,
} from '@/services/import-export';
import {
  installContentPack,
  clearAllContent,
  getActivePackMeta,
} from '@/db/repositories/content-repo';
import { DEMO_CONTENT_PACK } from '@/data/demo-content-pack';
import { estimateStorage } from '@/db/repositories/library-repo';
import { IMMERSION_LABELS } from '@/services/immersion';
import { ensureActiveLesson } from '@/services/session-helpers';
import type { ImmersionLevel } from '@/domain/types';

export function SettingsScreen() {
  const t = useT();
  const { settings, update } = useSettingsStore();
  const activePack = useLiveQuery(() => getActivePackMeta(), []);
  const storage = useLiveQuery(() => estimateStorage(), []);
  const [showContentImport, setShowContentImport] = useState(false);
  const [showProgressImport, setShowProgressImport] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  async function exportProgress() {
    const data = await buildProgressExport();
    downloadJson(
      `quran85-progress-${new Date().toISOString().slice(0, 10)}.json`,
      data,
    );
    await markBackupDone();
  }

  async function exportContentPack() {
    const pack = await buildContentPackExport();
    if (pack) downloadJson(`${pack.id}.json`, pack);
  }

  async function resetDemo() {
    await installContentPack(DEMO_CONTENT_PACK);
    await ensureActiveLesson();
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-forest-800">
          <L k="nav.settings" presentation="bilingual" />
        </h1>
      </header>

      {/* Study */}
      <Card className="p-5">
        <SectionTitle className="mb-4"><L k="settings.section.study" /></SectionTitle>
        <NumberRow
          label={t('settings.study.target')}
          desc={t('settings.study.target.desc')}
          value={settings.dailyNewWordTarget}
          min={1}
          max={50}
          onChange={(v) => update({ dailyNewWordTarget: v })}
        />
        <ToggleRow
          label={t('settings.study.override')}
          desc={t('settings.study.override.desc')}
          checked={settings.allowManualLessonOverride}
          onChange={(v) => update({ allowManualLessonOverride: v })}
        />
        <ToggleRow
          label={t('settings.study.reducedMotion')}
          desc={t('settings.study.reducedMotion.desc')}
          checked={settings.reducedMotion}
          onChange={(v) => update({ reducedMotion: v })}
        />
      </Card>

      {/* Immersion */}
      <Card className="p-5">
        <SectionTitle className="mb-1 flex items-center gap-2">
          <Languages size={18} /> <L k="settings.section.immersion" />
        </SectionTitle>
        <p className="mb-4 text-sm text-forest-500">
          <L k="settings.immersion.desc" />
        </p>
        <div className="mb-4 flex gap-2">
          <button
            className={`pill border px-3 py-1.5 ${
              settings.immersionMode === 'auto'
                ? 'border-forest-600 bg-forest-100 text-forest-700'
                : 'border-parchment-300 text-forest-500'
            }`}
            onClick={() => update({ immersionMode: 'auto' })}
          >
            <L k="settings.immersion.auto" />
          </button>
          <button
            className={`pill border px-3 py-1.5 ${
              settings.immersionMode === 'manual'
                ? 'border-forest-600 bg-forest-100 text-forest-700'
                : 'border-parchment-300 text-forest-500'
            }`}
            onClick={() => update({ immersionMode: 'manual' })}
          >
            <L k="settings.immersion.manual" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([0, 1, 2, 3] as ImmersionLevel[]).map((lvl) => {
            const info = IMMERSION_LABELS[lvl];
            const active =
              settings.immersionMode === 'manual' &&
              settings.manualImmersionLevel === lvl;
            return (
              <button
                key={lvl}
                disabled={settings.immersionMode !== 'manual'}
                onClick={() => update({ manualImmersionLevel: lvl })}
                className={`rounded-xl border p-3 text-left text-sm disabled:opacity-50 ${
                  active
                    ? 'border-forest-600 bg-forest-100'
                    : 'border-parchment-300 bg-parchment-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-forest-800">{info.en}</span>
                  <span className="font-arabic text-forest-500" dir="rtl">
                    {info.ar}
                  </span>
                </div>
                <span className="mt-1 block text-xs text-forest-500">
                  {info.blurb}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Content */}
      <Card className="p-5">
        <SectionTitle className="mb-1 flex items-center gap-2">
          <Package size={18} /> <L k="settings.section.pack" />
        </SectionTitle>
        <p className="mb-4 text-sm text-forest-500">
          {activePack ? (
            <>
              <L k="settings.pack.active" />: <strong>{activePack.title}</strong>{' '}
              {activePack.isDemo && <Badge tone="amber">demo</Badge>}
            </>
          ) : (
            <L k="settings.pack.none" />
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={() => setShowContentImport(true)}>
            <Upload size={16} /> <L k="settings.pack.import" />
          </button>
          <button
            className="btn-outline"
            onClick={exportContentPack}
            disabled={!activePack}
          >
            <Download size={16} /> <L k="settings.pack.export" />
          </button>
          <button className="btn-ghost" onClick={resetDemo}>
            <RefreshCw size={16} /> <L k="settings.pack.loadDemo" />
          </button>
          <button
            className="btn-ghost text-rose-600"
            onClick={() => clearAllContent()}
            disabled={!activePack}
          >
            <Trash2 size={16} /> <L k="settings.pack.remove" />
          </button>
        </div>
      </Card>

      {/* Data */}
      <Card className="p-5">
        <SectionTitle className="mb-1"><L k="settings.section.data" /></SectionTitle>
        <p className="mb-4 text-sm text-forest-500">
          <L k="progress.backup.last" />:{' '}
          {settings.lastBackupAt
            ? new Date(settings.lastBackupAt).toLocaleString()
            : <L k="progress.backup.never" />}
          .
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={exportProgress}>
            <Download size={16} /> <L k="settings.data.export" />
          </button>
          <button className="btn-outline" onClick={() => setShowProgressImport(true)}>
            <Upload size={16} /> <L k="settings.data.import" />
          </button>
          <button
            className="btn-ghost text-rose-600"
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 size={16} /> <L k="settings.data.clear" />
          </button>
        </div>
        {storage && storage.quota > 0 && (
          <p className="mt-4 text-xs text-forest-500">
            <L k="settings.data.storage" />: {(storage.usage / 1_048_576).toFixed(1)} MB <L k="library.storage" />{' '}
            {(storage.quota / 1_048_576).toFixed(0)} MB.
          </p>
        )}
      </Card>

      {/* Developer */}
      <Card className="p-5">
        <SectionTitle className="mb-4"><L k="settings.section.dev" /></SectionTitle>
        <ToggleRow
          label={t('settings.dev.unlockAll')}
          desc={t('settings.dev.unlockAll.desc')}
          checked={settings.unlockAllLessons}
          onChange={(v) => update({ unlockAllLessons: v })}
        />
        <ToggleRow
          label={t('settings.dev.allowDraft')}
          desc={t('settings.dev.allowDraft.desc')}
          checked={settings.allowDraftContentReview}
          onChange={(v) => update({ allowDraftContentReview: v })}
        />
      </Card>

      {showContentImport && (
        <ContentPackImporter
          onClose={() => setShowContentImport(false)}
          onInstalled={async () => {
            await ensureActiveLesson();
          }}
        />
      )}
      {showProgressImport && (
        <ProgressImporter onClose={() => setShowProgressImport(false)} />
      )}

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title={t('settings.clearModal.title')}
      >
        <p className="text-sm text-forest-600">
          <L k="settings.clearModal.desc" />
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setConfirmClear(false)}>
            <L k="action.cancel" />
          </button>
          <button
            className="btn bg-rose-600 text-white hover:bg-rose-700"
            onClick={async () => {
              await clearAllProgress();
              setConfirmClear(false);
            }}
          >
            <L k="settings.clearModal.action" />
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border-t border-parchment-200 py-3 first:border-t-0">
      <span>
        <span className="block text-sm font-medium text-forest-800">{label}</span>
        <span className="block text-xs text-forest-500">{desc}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-forest-600' : 'bg-parchment-300'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </label>
  );
}

function NumberRow({
  label,
  desc,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  desc: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-parchment-200 py-3 first:border-t-0">
      <span>
        <span className="block text-sm font-medium text-forest-800">{label}</span>
        <span className="block text-xs text-forest-500">{desc}</span>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          className="btn-outline h-8 w-8 p-0"
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          −
        </button>
        <span className="w-8 text-center text-sm font-medium tabular-nums">
          {value}
        </span>
        <button
          className="btn-outline h-8 w-8 p-0"
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          +
        </button>
      </div>
    </div>
  );
}
