import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Lock,
  Minus,
  Plus,
  Power,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { addDays } from '../data/defaultHabits';
import {
  Habit,
  HabitLogEntry,
  HabitMetrics,
  HabitTag,
  UserPreferences,
} from '../types/habit';
import { isValueCompleted } from '../utils/streakEngine';
import { HABIT_COLOR_STYLES, HabitIcon } from '../utils/habitVisuals';

interface TodayTrackerProps {
  habits: Habit[];
  logs: HabitLogEntry[];
  metricsMap: Map<string, HabitMetrics>;
  todayStr: string;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onLogHabit: (habitId: string, date: string, value: number) => void;
  onToggleDisableHabit: (habitId: string) => void;
  onInspectHabit: (habit: Habit) => void;
  onOpenNewHabit: () => void;
}

const TAG_OPTIONS: ('all' | HabitTag)[] = [
  'all',
  'health',
  'productivity',
  'mindfulness',
  'lifestyle',
  'finance',
  'wellness',
];

export const TodayTracker: React.FC<TodayTrackerProps> = ({
  habits,
  logs,
  metricsMap,
  todayStr,
  selectedDate,
  onSelectDate,
  preferences,
  onUpdatePreferences,
  onLogHabit,
  onToggleDisableHabit,
  onInspectHabit,
  onOpenNewHabit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<'all' | HabitTag>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [revealedSensitiveIds, setRevealedSensitiveIds] = useState<Set<string>>(new Set());
  const [pinPromptHabitId, setPinPromptHabitId] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // 7-day horizontal date scroller
  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const dateStr = addDays(todayStr, idx - 6);
      const dt = new Date(dateStr + 'T12:00:00');
      return {
        dateStr,
        weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1),
        dayNum: dt.getDate(),
        isToday: dateStr === todayStr,
      };
    });
  }, [todayStr]);

  const enabledHabits = useMemo(() => habits.filter((h) => h.enabled), [habits]);

  const filteredHabits = useMemo(() => {
    return enabledHabits.filter((h) => {
      const matchesTag = tagFilter === 'all' || h.tags.includes(tagFilter);
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.utilityDefinition.toLowerCase().includes(q) ||
        h.tags.some((t) => t.includes(q));
      return matchesTag && matchesQuery;
    });
  }, [enabledHabits, tagFilter, searchQuery]);

  const pageSize = preferences.habitsPerPage;
  const totalPages = Math.max(1, Math.ceil(filteredHabits.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedHabits = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredHabits.slice(start, start + pageSize);
  }, [filteredHabits, safePage, pageSize]);

  // Lookup map for selectedDate
  const dayLogMap = useMemo(() => {
    const map = new Map<string, HabitLogEntry>();
    for (const l of logs) {
      if (l.date === selectedDate) map.set(l.habitId, l);
    }
    return map;
  }, [logs, selectedDate]);

  // Daily Summary KPIs
  const summary = useMemo(() => {
    const total = enabledHabits.length;
    const completedToday = enabledHabits.filter((h) => dayLogMap.get(h.id)?.completed).length;
    const activeStreaks = enabledHabits.filter(
      (h) => (metricsMap.get(h.id)?.currentStreak ?? 0) > 0
    ).length;
    const avgConsistency =
      total > 0
        ? Math.round(
            enabledHabits.reduce(
              (sum, h) => sum + (metricsMap.get(h.id)?.consistencyScore ?? 0),
              0
            ) / total
          )
        : 0;
    const avgReliability =
      total > 0
        ? Math.round(
            enabledHabits.reduce(
              (sum, h) => sum + (metricsMap.get(h.id)?.reliabilityIndex ?? 0),
              0
            ) / total
          )
        : 0;
    return {
      total,
      completedToday,
      pct: total ? Math.round((completedToday / total) * 100) : 0,
      activeStreaks,
      avgConsistency,
      avgReliability,
    };
  }, [enabledHabits, dayLogMap, metricsMap]);

  const handleRevealSensitive = (habitId: string) => {
    if (revealedSensitiveIds.has(habitId)) {
      const next = new Set(revealedSensitiveIds);
      next.delete(habitId);
      setRevealedSensitiveIds(next);
      return;
    }
    if (preferences.periodPin && preferences.periodPin.length >= 4) {
      setPinPromptHabitId(habitId);
      setPinInput('');
      setPinError('');
    } else {
      const next = new Set(revealedSensitiveIds);
      next.add(habitId);
      setRevealedSensitiveIds(next);
    }
  };

  const submitPinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === preferences.periodPin && pinPromptHabitId) {
      const next = new Set(revealedSensitiveIds);
      next.add(pinPromptHabitId);
      setRevealedSensitiveIds(next);
      setPinPromptHabitId(null);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Check Settings & Privacy to update.');
    }
  };

  const selectedDateLabel = useMemo(() => {
    if (selectedDate === todayStr) return 'Today';
    const dt = new Date(selectedDate + 'T12:00:00');
    return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  }, [selectedDate, todayStr]);

  return (
    <div className="space-y-6">
      {/* Top Workspace Header & Date Scroller */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Daily Check-In · {selectedDate}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5 text-balance">
            {selectedDateLabel}
          </h1>
        </div>

        {/* Horizontal 7-Day Date Strip */}
        <div
          role="group"
          aria-label="Select check-in date"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {weekDates.map((d) => {
            const active = d.dateStr === selectedDate;
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => onSelectDate(d.dateStr)}
                className={`min-h-[48px] min-w-[44px] px-2.5 py-1.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-teal-600 dark:text-white font-semibold'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-[11px] opacity-80">{d.weekday}</span>
                <span className="font-mono-tabular text-sm font-semibold">{d.dayNum}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <section
        aria-label="Daily progress summary"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Day Completion
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {summary.completedToday}/{summary.total}
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-teal-700 dark:text-teal-400">
              {summary.pct}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-300"
              style={{ width: `${summary.pct}%` }}
            />
          </div>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Streaks</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {summary.activeStreaks}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              of {summary.total} habits
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Auto-protected by grace rules
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Consistency
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {summary.avgConsistency}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">30-day avg</span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Across enabled routines
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Reliability Index
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {summary.avgReliability}
            </span>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              / 100
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Recency &amp; bounce-back score
          </p>
        </div>
      </section>

      {/* Toolbar: Search, Tag Filter, Page Size (6/8/12), View Mode (Grid/List) */}
      <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search habits, routines, or tags..."
              aria-label="Search habits"
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {/* Right Controls: Habits per Page + Grid/List */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span className="whitespace-nowrap">Per page:</span>
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
                {([6, 8, 12] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      onUpdatePreferences({ habitsPerPage: size });
                      setCurrentPage(1);
                    }}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md font-mono-tabular text-xs font-medium transition-colors cursor-pointer ${
                      preferences.habitsPerPage === size
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div
              role="group"
              aria-label="Layout view mode"
              className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5"
            >
              <button
                type="button"
                onClick={() => onUpdatePreferences({ viewMode: 'grid' })}
                aria-pressed={preferences.viewMode === 'grid'}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ viewMode: 'list' })}
                aria-pressed={preferences.viewMode === 'list'}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {TAG_OPTIONS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setTagFilter(tag);
                setCurrentPage(1);
              }}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tagFilter === tag
                  ? 'bg-slate-900 text-white dark:bg-teal-600 dark:text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tag === 'all' ? 'All Habits' : tag}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {paginatedHabits.length === 0 ? (
        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No matching habits on this view
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try clearing your search filter, re-enabling a default habit in Habits &amp; Rules, or creating a custom habit.
          </p>
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Custom Habit</span>
          </button>
        </div>
      ) : preferences.viewMode === 'grid' ? (
        /* GRID VIEW (Icon-Focused, responsive 1 -> 2 -> 3 columns) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginatedHabits.map((habit) => {
            const log = dayLogMap.get(habit.id);
            const currentVal = log?.value ?? 0;
            const completed = log ? log.completed : false;
            const metrics = metricsMap.get(habit.id);
            const colorStyle = HABIT_COLOR_STYLES[habit.color];
            const isVeiled =
              habit.isSensitive &&
              preferences.periodPrivacyMode &&
              !revealedSensitiveIds.has(habit.id);

            const progressPct =
              habit.measurementType === 'binary' || habit.measurementType === 'frequency'
                ? completed
                  ? 100
                  : 0
                : habit.direction === 'at_most'
                ? currentVal <= habit.targetValue
                  ? 100
                  : Math.max(10, Math.round((habit.targetValue / currentVal) * 100))
                : Math.min(100, Math.round((currentVal / habit.targetValue) * 100));

            return (
              <article
                key={habit.id}
                className={`hc-surface bg-white dark:bg-slate-900 border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  completed
                    ? 'border-teal-600/40 dark:border-teal-500/40'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Top row: Icon + Title + 1-tap Disable */}
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectHabit(habit)}
                    className="flex items-start gap-3.5 text-left min-w-0 flex-1 cursor-pointer group"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colorStyle.iconBg} ${colorStyle.iconText}`}
                    >
                      {isVeiled ? (
                        <Lock className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <HabitIcon name={habit.icon} className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 truncate">
                        {isVeiled ? 'Private Wellness Entry' : habit.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {isVeiled
                          ? 'Protected by local privacy veil'
                          : `${habit.tags.join(', ')} · ${habit.measurementType}`}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {habit.isSensitive && preferences.periodPrivacyMode && (
                      <button
                        type="button"
                        onClick={() => handleRevealSensitive(habit.id)}
                        aria-label={isVeiled ? 'Reveal private entry' : 'Hide private entry'}
                        title={isVeiled ? 'Reveal private entry' : 'Hide private entry'}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {isVeiled ? (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleDisableHabit(habit.id)}
                      aria-label={`Disable ${habit.name}`}
                      title="One-tap disable habit"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Power className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Progress Indicator & Metrics */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                      {isVeiled
                        ? 'Status hidden'
                        : habit.measurementType === 'binary'
                        ? completed
                          ? 'Completed'
                          : 'Pending today'
                        : habit.direction === 'at_most'
                        ? `${currentVal} / max ${habit.targetValue} ${habit.unit}`
                        : `${currentVal} / ${habit.targetValue} ${habit.unit}`}
                    </span>
                    <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                      {metrics?.currentStreak ?? 0}d streak · {metrics?.consistencyScore ?? 0}%
                    </span>
                  </div>

                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        completed ? colorStyle.barFill : 'bg-slate-400 dark:bg-slate-600'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Interactive Action Footer */}
                <div className="pt-1 flex items-center justify-between gap-2">
                  {isVeiled ? (
                    <button
                      type="button"
                      onClick={() => handleRevealSensitive(habit.id)}
                      className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Unlock Private Log
                    </button>
                  ) : habit.measurementType === 'binary' || habit.measurementType === 'frequency' ? (
                    <button
                      type="button"
                      onClick={() => onLogHabit(habit.id, selectedDate, completed ? 0 : 1)}
                      className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        completed
                          ? 'bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{completed ? 'Logged' : 'Mark Complete'}</span>
                    </button>
                  ) : (
                    <div className="w-full flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onLogHabit(
                            habit.id,
                            selectedDate,
                            Math.max(0, Number((currentVal - habit.stepSize).toFixed(1)))
                          )
                        }
                        aria-label={`Decrease ${habit.name}`}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <div className="flex-1 text-center font-mono-tabular text-sm font-semibold text-slate-900 dark:text-white">
                        {currentVal} {habit.unit}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onLogHabit(
                            habit.id,
                            selectedDate,
                            Number((currentVal + habit.stepSize).toFixed(1))
                          )
                        }
                        aria-label={`Increase ${habit.name}`}
                        className="min-h-[44px] min-w-[44px] rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      {!isValueCompleted(habit, currentVal) && habit.direction === 'at_least' && (
                        <button
                          type="button"
                          onClick={() => onLogHabit(habit.id, selectedDate, habit.targetValue)}
                          className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          Target
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW (Detail-Focused) */
        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {paginatedHabits.map((habit) => {
            const log = dayLogMap.get(habit.id);
            const currentVal = log?.value ?? 0;
            const completed = log ? log.completed : false;
            const metrics = metricsMap.get(habit.id);
            const colorStyle = HABIT_COLOR_STYLES[habit.color];
            const isVeiled =
              habit.isSensitive &&
              preferences.periodPrivacyMode &&
              !revealedSensitiveIds.has(habit.id);

            return (
              <div
                key={habit.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${colorStyle.iconBg} ${colorStyle.iconText}`}
                  >
                    {isVeiled ? (
                      <Lock className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <HabitIcon name={habit.icon} className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <button
                        type="button"
                        onClick={() => onInspectHabit(habit)}
                        className="font-display text-base font-semibold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-300 text-left cursor-pointer"
                      >
                        {isVeiled ? 'Private Wellness Entry' : habit.name}
                      </button>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isVeiled ? 'Local Only' : `${habit.measurementType} · ${habit.reminderTime}`}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {isVeiled
                        ? 'Cycle & wellness tracking is veiled on screen. Unlock locally to view or log.'
                        : habit.utilityDefinition}
                    </p>

                    {!isVeiled && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Streak rule: {habit.streakRuleDescription}
                      </p>
                    )}
                  </div>
                </div>

                {/* Metrics & Controls */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
                  <div className="flex items-center gap-4 text-xs font-mono-tabular">
                    <div>
                      <span className="text-slate-400 block text-[11px] font-sans">Streak</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {metrics?.currentStreak ?? 0}d (best {metrics?.longestStreak ?? 0}d)
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px] font-sans">Reliability</span>
                      <span className="font-semibold text-teal-700 dark:text-teal-400">
                        {metrics?.reliabilityIndex ?? 0}/100
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isVeiled ? (
                      <button
                        type="button"
                        onClick={() => handleRevealSensitive(habit.id)}
                        className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Reveal
                      </button>
                    ) : habit.measurementType === 'binary' ||
                      habit.measurementType === 'frequency' ? (
                      <button
                        type="button"
                        onClick={() => onLogHabit(habit.id, selectedDate, completed ? 0 : 1)}
                        className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                          completed
                            ? 'bg-teal-700 text-white hover:bg-teal-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>{completed ? 'Completed' : 'Log Done'}</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onLogHabit(
                              habit.id,
                              selectedDate,
                              Math.max(0, Number((currentVal - habit.stepSize).toFixed(1)))
                            )
                          }
                          aria-label={`Decrease ${habit.name}`}
                          className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="font-mono-tabular text-xs font-semibold min-w-[76px] text-center">
                          {currentVal}/{habit.targetValue} {habit.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onLogHabit(
                              habit.id,
                              selectedDate,
                              Number((currentVal + habit.stepSize).toFixed(1))
                            )
                          }
                          aria-label={`Increase ${habit.name}`}
                          className="min-h-[44px] min-w-[44px] rounded-xl bg-teal-700 text-white flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleDisableHabit(habit.id)}
                      aria-label={`Disable ${habit.name}`}
                      title="One-tap disable habit"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Power className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {filteredHabits.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
            Showing {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredHabits.length)} of {filteredHabits.length} active
            habits · Page {safePage} of {totalPages}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                aria-current={safePage === pageNum ? 'page' : undefined}
                className={`min-h-[40px] min-w-[40px] rounded-xl font-mono-tabular text-xs font-semibold cursor-pointer ${
                  safePage === pageNum
                    ? 'bg-slate-900 text-white dark:bg-teal-600'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Optional PIN Unlock Dialog */}
      {pinPromptHabitId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pin-modal-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={submitPinUnlock}
            className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
          >
            <h3 id="pin-modal-title" className="font-display text-lg font-bold">
              Unlock Private Wellness Log
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enter your 4-digit privacy PIN to view cycle logs on this device.
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN"
              autoFocus
              className="w-full min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-tabular text-center text-lg tracking-widest"
            />
            {pinError && <p className="text-xs text-rose-600">{pinError}</p>}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinPromptHabitId(null)}
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 cursor-pointer"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
