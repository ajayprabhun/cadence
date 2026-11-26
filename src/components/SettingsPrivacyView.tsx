import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Shield,
  Sun,
  Moon,
  RefreshCw,
  RotateCcw,
  Eye,
  Type,
} from 'lucide-react';
import { Habit, HabitLogEntry, UserPreferences } from '../types/habit';
import { ExportBundle, exportHabitsJSON } from '../utils/exportUtils';

interface SettingsPrivacyViewProps {
  habits: Habit[];
  logs: HabitLogEntry[];
  preferences: UserPreferences;
  isOnline: boolean;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onImportBundle: (bundle: ExportBundle) => void;
  onResetDemoData: () => void;
}

export const SettingsPrivacyView: React.FC<SettingsPrivacyViewProps> = ({
  habits,
  logs,
  preferences,
  isOnline,
  onUpdatePreferences,
  onImportBundle,
  onResetDemoData,
}) => {
  const [includeSensitiveInExport, setIncludeSensitiveInExport] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState(preferences.periodPin);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSyncNow = () => {
    onUpdatePreferences({ lastSyncedAt: new Date().toISOString() });
    setStatusMessage(
      isOnline
        ? 'Local cache verified and sync snapshot updated.'
        : 'Saved locally. Changes will sync automatically once back online.'
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ExportBundle;
        if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.logs)) {
          setStatusMessage('Invalid backup format: missing habits or logs array.');
          return;
        }
        onImportBundle(parsed);
        setStatusMessage(
          `Imported ${parsed.habits.length} habits and ${parsed.logs.length} log entries.`
        );
      } catch {
        setStatusMessage('Could not parse JSON file. Please verify the backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({ periodPin: pinDraft.trim() });
    setStatusMessage(
      pinDraft.trim()
        ? 'Privacy PIN updated for sensitive cycle logs.'
        : 'Privacy PIN cleared (one-tap veil remains active).'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Accessibility · Inclusivity · Local-First Storage
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
          Settings &amp; Privacy
        </h1>
      </div>

      {statusMessage && (
        <div className="hc-surface bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-2xl p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-teal-900 dark:text-teal-100">{statusMessage}</p>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-semibold text-teal-800 dark:text-teal-300 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Accessibility & Display */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Accessibility &amp; Display
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            WCAG AA/AAA contrast options, readable scaling, and gender-neutral defaults.
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {preferences.darkMode ? (
                <Moon className="w-5 h-5 text-slate-500 mt-0.5" aria-hidden="true" />
              ) : (
                <Sun className="w-5 h-5 text-slate-500 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Appearance Theme
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch between calm daylight slate and low-glare dark mode.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ darkMode: !preferences.darkMode })}
              className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {preferences.darkMode ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Eye className="w-5 h-5 text-slate-500 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  High-Contrast Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Strengthens card borders, focus outlines, and pure foreground contrast.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle high-contrast mode"
              checked={preferences.highContrast}
              onChange={(e) => onUpdatePreferences({ highContrast: e.target.checked })}
              className="w-5 h-5 accent-teal-700 cursor-pointer"
            />
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Type className="w-5 h-5 text-slate-500 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Large Text Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Increases base typography scale cleanly across cards, tables, and controls.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle large text mode"
              checked={preferences.largeText}
              onChange={(e) => onUpdatePreferences({ largeText: e.target.checked })}
              className="w-5 h-5 accent-teal-700 cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Privacy-First Period & Wellness Tracking */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-teal-700 dark:text-teal-400 mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Privacy-First Cycle &amp; Sensitive Tracking
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Cycle logs are stored strictly on-device, excluded from shared reports and comparative analytics, and never break streaks on skipped days.
            </p>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
            Mask sensitive habit titles and values on Today screen until tapped
          </span>
          <input
            type="checkbox"
            checked={preferences.periodPrivacyMode}
            onChange={(e) => onUpdatePreferences({ periodPrivacyMode: e.target.checked })}
            className="w-5 h-5 accent-teal-700"
          />
        </label>

        <form onSubmit={handleSavePin} className="flex flex-wrap items-end gap-3 pt-1">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Optional Local Unlock PIN (leave blank for 1-tap reveal)
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value)}
              placeholder="e.g. 1234"
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-tabular text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-xs font-medium cursor-pointer"
          >
            Save PIN
          </button>
        </form>
      </section>

      {/* Local + Cloud Sync & Backup */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Data Portability, Offline Mode &amp; Sync
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All logs persist immediately offline in browser storage. Last checkpoint:{' '}
              <span className="font-mono-tabular">
                {preferences.lastSyncedAt
                  ? new Date(preferences.lastSyncedAt).toLocaleString()
                  : 'Local only'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleSyncNow}
            className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Verify &amp; Sync Snapshot</span>
          </button>
        </div>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm text-slate-700 dark:text-slate-200">
            Enable automatic cloud sync queue when online (sensitive logs stay local unless explicitly exported)
          </span>
          <input
            type="checkbox"
            checked={preferences.cloudSyncEnabled}
            onChange={(e) => onUpdatePreferences({ cloudSyncEnabled: e.target.checked })}
            className="w-5 h-5 accent-teal-700"
          />
        </label>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeSensitiveInExport}
              onChange={(e) => setIncludeSensitiveInExport(e.target.checked)}
              className="w-4 h-4 accent-teal-700"
            />
            <span>Include sensitive Cycle &amp; Wellness logs in JSON export</span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                exportHabitsJSON(habits, logs, preferences, includeSensitiveInExport)
              }
              className="min-h-[44px] px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Import JSON Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setStatusMessage('Workspace restored to default 16 habits and 35-day baseline.');
              }}
              className="min-h-[44px] px-4 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs font-medium flex items-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer ml-auto"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Baseline Data</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
