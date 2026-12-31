import React, { useMemo, useRef, useState } from 'react';
import { Copy, Download, FileUp, HardDrive, ShieldCheck, Upload } from 'lucide-react';
import { BRANCHES, createDefaultState, YEAR_META } from '../lib/data';
import { sanitizeAppState } from '../lib/stateSanitizer';
import type { AppState, BranchKey, YearKey } from '../types';
import { HoldToConfirmButton, ProgressActionButton } from './Interactions';

const MAX_BACKUP_BYTES = 262144;

function computeLocalStorageKB(): string {
  try {
    let bytes = 0;
    for (const key of ['eh_app_state_v1', 'eh_student_calcs_v1']) {
      const val = localStorage.getItem(key);
      if (val) bytes += val.length * 2;
    }
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  } catch {
    return '—';
  }
}

export const ProfileTab: React.FC<{
  state: AppState;
  onUpdate: (fn: (prev: AppState) => AppState) => void;
  onResetAll: () => void;
  onToast: (msg: string) => void;
}> = ({ state, onUpdate, onResetAll, onToast }) => {
  const [restoreText, setRestoreText] = useState('');
  const [showRestore, setShowRestore] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const storageUsed = useMemo(
    () => computeLocalStorageKB(),
    [
      state.subjects.length,
      state.tasks.length,
      state.activityLog.length,
      state.testHistory.length,
      state.solvedDsaIds.length,
    ]
  );

  const masteredCards = Object.values(state.flashcardStatus).filter((v) => v === 'known').length;

  const copyBackup = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(state));
      onToast('Backup JSON copied to clipboard');
    } catch {
      onToast('Clipboard blocked — use Export JSON instead');
    }
  };

  const applyParsedBackup = (rawText: string) => {
    if (!rawText.trim()) return;
    if (rawText.length > MAX_BACKUP_BYTES) {
      onToast('Backup exceeds 256 KB safety limit');
      return;
    }
    try {
      const parsed = JSON.parse(rawText) as unknown;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Invalid JSON object');
      }
      const clean = sanitizeAppState(parsed, createDefaultState());
      onUpdate(() => clean);
      setRestoreText('');
      setShowRestore(false);
      onToast('Backup restored safely');
    } catch {
      onToast('Invalid backup JSON — file was not applied');
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      onToast('Selected file exceeds 256 KB limit');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyParsedBackup(reader.result);
      }
    };
    reader.onerror = () => onToast('Could not read the selected file');
    reader.readAsText(file);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'engineers-hub-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup file downloaded');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Profile &amp; Data</h1>
        <p className="text-sm eh-muted">
          Stored privately on this device — no login, no server database, works seamlessly on GitHub Pages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="eh-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Student Details</h2>
          <label className="block space-y-1.5">
            <span className="text-xs eh-muted">Name</span>
            <input
              value={state.name}
              maxLength={60}
              onChange={(e) => onUpdate((p) => ({ ...p, name: e.target.value }))}
              className="w-full h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none focus:border-[var(--eh-accent)]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs eh-muted">Year</span>
              <select
                value={state.year}
                onChange={(e) => onUpdate((p) => ({ ...p, year: e.target.value as YearKey }))}
                className="w-full h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none"
              >
                {(Object.keys(YEAR_META) as YearKey[]).map((k) => (
                  <option key={k} value={k}>
                    {YEAR_META[k].label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs eh-muted">Branch</span>
              <select
                value={state.branch}
                onChange={(e) => onUpdate((p) => ({ ...p, branch: e.target.value as BranchKey }))}
                className="w-full h-10 rounded-lg eh-surface-2 px-3 text-sm outline-none"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-xs eh-muted pt-2 border-t eh-border tabular-nums">
            {state.testHistory.length} tests · {state.solvedDsaIds.length} DSA solved ·{' '}
            {masteredCards} cards mastered · {state.savedNews.length} saved news
          </p>
        </section>

        <section className="eh-card rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <HardDrive size={16} className="eh-accent-text" /> Local Storage
            </h2>
            <p className="text-xs eh-muted leading-relaxed">
              Every subject, DSA checkmark, flashcard state, mock test score, calculator entry, saved offer, and resume stays strictly inside this browser.
            </p>
          </div>

          <div className="py-4 border-y eh-border flex items-center justify-between gap-3">
            <div>
              <p className="text-xs eh-muted">Space used locally</p>
              <p className="text-2xl font-bold font-mono tabular-nums mt-0.5">{storageUsed}</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs eh-muted">
              <ShieldCheck size={15} className="eh-accent-text shrink-0" />
              <span>Private · Zero tracking</span>
            </div>
          </div>

          <p className="text-xs eh-muted">
            Switching devices or clearing cache? Export a JSON backup below and import it anytime.
          </p>
        </section>
      </div>

      <section className="eh-card rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold">Backup, Import &amp; Reset</h2>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileImport}
          className="hidden"
          aria-label="Import backup JSON file"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportJson}
            className="h-10 px-4 rounded-lg eh-accent-bg text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Download size={14} /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <FileUp size={14} /> Import File
          </button>
          <button
            type="button"
            onClick={copyBackup}
            className="h-10 px-4 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Copy size={14} /> Copy JSON
          </button>
          <button
            type="button"
            onClick={() => setShowRestore((v) => !v)}
            className="h-10 px-4 rounded-lg eh-surface-2 hover:border-[var(--eh-border-strong)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Upload size={14} /> Paste JSON
          </button>
          <HoldToConfirmButton
            label="Hold to Reset Data"
            holdingLabel="Keep holding…"
            onConfirm={onResetAll}
          />
        </div>

        {showRestore && (
          <div className="space-y-2 pt-2">
            <textarea
              rows={4}
              value={restoreText}
              onChange={(e) => setRestoreText(e.target.value)}
              placeholder="Paste your backup JSON here (max 256 KB)…"
              className="w-full rounded-lg eh-surface-2 p-3 text-xs font-mono outline-none"
            />
            <ProgressActionButton
              label="Restore Data"
              workingLabel="Validating…"
              doneLabel="Restored"
              disabled={!restoreText.trim()}
              onAction={() => applyParsedBackup(restoreText)}
            />
          </div>
        )}
      </section>
    </div>
  );
};
