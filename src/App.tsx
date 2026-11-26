/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { BlueprintSpecView } from './components/BlueprintSpecView';
import { CoachAndBadgesView } from './components/CoachAndBadgesView';
import { HabitModal } from './components/HabitModal';
import { HabitsManagerView } from './components/HabitsManagerView';
import {
  DesktopSidebar,
  MobileBottomTabs,
  MobileHeader,
} from './components/Navigation';
import { SettingsPrivacyView } from './components/SettingsPrivacyView';
import { TodayTracker } from './components/TodayTracker';
import {
  DEFAULT_HABITS,
  DEFAULT_PREFERENCES,
  formatISODate,
  generateSeedLogs,
} from './data/defaultHabits';
import {
  ActiveRoute,
  Habit,
  HabitLogEntry,
  HabitMetrics,
  UserPreferences,
} from './types/habit';
import { computeGamification, generateCoachTips } from './utils/coachEngine';
import { ExportBundle } from './utils/exportUtils';
import { calculateHabitMetrics, isValueCompleted } from './utils/streakEngine';

const STORAGE_KEYS = {
  habits: 'cadence_habits_v1',
  logs: 'cadence_logs_v1',
  prefs: 'cadence_prefs_v1',
};

function loadInitialHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.habits);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to defaults
  }
  return DEFAULT_HABITS;
}

function loadInitialLogs(habits: Habit[], todayStr: string): HabitLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.logs);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to seed logs
  }
  return generateSeedLogs(habits, todayStr);
}

function loadInitialPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.prefs);
    if (raw) {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
    }
  } catch {
    // fallback to defaults
  }
  return DEFAULT_PREFERENCES;
}

const ROUTE_TITLES: Record<ActiveRoute, string> = {
  today: 'Today',
  analytics: 'Analytics',
  habits: 'Habits & Rules',
  coach: 'Coach & Badges',
  blueprint: 'Product Spec',
  settings: 'Settings',
};

export default function App() {
  const todayStr = useMemo(() => formatISODate(new Date()), []);
  const [habits, setHabits] = useState<Habit[]>(() => loadInitialHabits());
  const [logs, setLogs] = useState<HabitLogEntry[]>(() =>
    loadInitialLogs(loadInitialHabits(), todayStr)
  );
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadInitialPreferences()
  );

  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: 'create' | 'inspect';
    habit?: Habit;
  }>({ open: false, mode: 'create' });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
    } catch {
      // ignore quota error
    }
  }, [habits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
    } catch {
      // ignore quota error
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
    } catch {
      // ignore quota error
    }
  }, [preferences]);

  // Sync theme & accessibility classes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', preferences.darkMode);
    root.classList.toggle('high-contrast', preferences.highContrast);
    root.classList.toggle('large-text', preferences.largeText);
  }, [preferences.darkMode, preferences.highContrast, preferences.largeText]);

  // Track real online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Compute metrics for every habit
  const metricsMap = useMemo(() => {
    const map = new Map<string, HabitMetrics>();
    for (const h of habits) {
      map.set(h.id, calculateHabitMetrics(h, logs, todayStr));
    }
    return map;
  }, [habits, logs, todayStr]);

  // Coaching & Gamification engines
  const coachTips = useMemo(
    () => generateCoachTips(habits, logs, metricsMap, todayStr),
    [habits, logs, metricsMap, todayStr]
  );

  const gamification = useMemo(
    () => computeGamification(habits, logs, metricsMap, todayStr),
    [habits, logs, metricsMap, todayStr]
  );

  // Handlers
  const handleUpdatePreferences = (patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  };

  const handleLogHabit = (habitId: string, date: string, value: number) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;
    const completed = isValueCompleted(habit, value);

    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.habitId === habitId && l.date === date);
      const entry: HabitLogEntry = {
        habitId,
        date,
        value,
        completed,
        loggedAt: new Date().toISOString(),
      };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [...prev, entry];
    });
  };

  const handleToggleDisableHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, enabled: !h.enabled } : h))
    );
  };

  const handleTogglePauseHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, paused: !h.paused } : h))
    );
  };

  const handleSaveHabit = (habit: Habit) => {
    setHabits((prev) => {
      const exists = prev.some((h) => h.id === habit.id);
      if (exists) {
        return prev.map((h) => (h.id === habit.id ? habit : h));
      }
      return [habit, ...prev];
    });
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    setLogs((prev) => prev.filter((l) => l.habitId !== habitId));
  };

  const handleUpdateHabitReminder = (habitId: string, time: string, smart: boolean) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habitId
          ? { ...h, reminderTime: time, smartReminderEnabled: smart }
          : h
      )
    );
  };

  const handleImportBundle = (bundle: ExportBundle) => {
    setHabits(bundle.habits);
    setLogs(bundle.logs);
    if (bundle.preferences) {
      setPreferences((prev) => ({ ...prev, ...bundle.preferences }));
    }
  };

  const handleResetDemoData = () => {
    setHabits(DEFAULT_HABITS);
    setLogs(generateSeedLogs(DEFAULT_HABITS, todayStr));
    setPreferences(DEFAULT_PREFERENCES);
    setSelectedDate(todayStr);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <DesktopSidebar
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
        onOpenNewHabit={() => setModalState({ open: true, mode: 'create' })}
        isOnline={isOnline}
        cloudSyncEnabled={preferences.cloudSyncEnabled}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <MobileHeader
          title={ROUTE_TITLES[activeRoute]}
          onOpenNewHabit={() => setModalState({ open: true, mode: 'create' })}
          onOpenSettings={() => setActiveRoute('settings')}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {activeRoute === 'today' && (
            <TodayTracker
              habits={habits}
              logs={logs}
              metricsMap={metricsMap}
              todayStr={todayStr}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onLogHabit={handleLogHabit}
              onToggleDisableHabit={handleToggleDisableHabit}
              onInspectHabit={(habit) =>
                setModalState({ open: true, mode: 'inspect', habit })
              }
              onOpenNewHabit={() => setModalState({ open: true, mode: 'create' })}
            />
          )}

          {activeRoute === 'analytics' && (
            <AnalyticsView
              habits={habits}
              logs={logs}
              metricsMap={metricsMap}
              coachTips={coachTips}
              todayStr={todayStr}
            />
          )}

          {activeRoute === 'habits' && (
            <HabitsManagerView
              habits={habits}
              metricsMap={metricsMap}
              onToggleDisableHabit={handleToggleDisableHabit}
              onInspectHabit={(habit) =>
                setModalState({ open: true, mode: 'inspect', habit })
              }
              onOpenNewHabit={() => setModalState({ open: true, mode: 'create' })}
            />
          )}

          {activeRoute === 'coach' && (
            <CoachAndBadgesView
              habits={habits}
              coachTips={coachTips}
              gamification={gamification}
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onUpdateHabitReminder={handleUpdateHabitReminder}
              onInspectHabit={(habit) =>
                setModalState({ open: true, mode: 'inspect', habit })
              }
            />
          )}

          {activeRoute === 'blueprint' && <BlueprintSpecView habits={habits} />}

          {activeRoute === 'settings' && (
            <SettingsPrivacyView
              habits={habits}
              logs={logs}
              preferences={preferences}
              isOnline={isOnline}
              onUpdatePreferences={handleUpdatePreferences}
              onImportBundle={handleImportBundle}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      <MobileBottomTabs
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
      />

      {modalState.open && (
        <HabitModal
          mode={modalState.mode}
          initialHabit={modalState.habit}
          metrics={modalState.habit ? metricsMap.get(modalState.habit.id) : undefined}
          onClose={() => setModalState({ open: false, mode: 'create' })}
          onSaveHabit={handleSaveHabit}
          onDeleteHabit={handleDeleteHabit}
          onTogglePause={handleTogglePauseHabit}
        />
      )}
    </div>
  );
}
