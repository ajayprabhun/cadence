import React, { useState } from 'react';
import { X, Pause, Play, Trash2 } from 'lucide-react';
import {
  Habit,
  HabitColorKey,
  HabitDirection,
  HabitIconName,
  HabitMetrics,
  HabitTag,
  MeasurementType,
  ResetRuleType,
  StreakRuleType,
} from '../types/habit';
import { HABIT_COLOR_STYLES, HABIT_ICON_MAP, HabitIcon } from '../utils/habitVisuals';

interface HabitModalProps {
  mode: 'create' | 'inspect';
  initialHabit?: Habit;
  metrics?: HabitMetrics;
  onClose: () => void;
  onSaveHabit: (habit: Habit) => void;
  onDeleteHabit?: (habitId: string) => void;
  onTogglePause?: (habitId: string) => void;
}

const ICONS = Object.keys(HABIT_ICON_MAP) as HabitIconName[];
const COLORS = Object.keys(HABIT_COLOR_STYLES) as HabitColorKey[];
const ALL_TAGS: HabitTag[] = [
  'health',
  'productivity',
  'mindfulness',
  'lifestyle',
  'finance',
  'wellness',
];

export const HabitModal: React.FC<HabitModalProps> = ({
  mode,
  initialHabit,
  metrics,
  onClose,
  onSaveHabit,
  onDeleteHabit,
  onTogglePause,
}) => {
  const [editing, setEditing] = useState(mode === 'create');
  const [name, setName] = useState(initialHabit?.name ?? '');
  const [utilityDefinition, setUtilityDefinition] = useState(
    initialHabit?.utilityDefinition ?? ''
  );
  const [icon, setIcon] = useState<HabitIconName>(initialHabit?.icon ?? 'Target');
  const [color, setColor] = useState<HabitColorKey>(initialHabit?.color ?? 'teal');
  const [measurementType, setMeasurementType] = useState<MeasurementType>(
    initialHabit?.measurementType ?? 'binary'
  );
  const [direction, setDirection] = useState<HabitDirection>(
    initialHabit?.direction ?? 'at_least'
  );
  const [targetValue, setTargetValue] = useState<number>(initialHabit?.targetValue ?? 1);
  const [unit, setUnit] = useState(initialHabit?.unit ?? 'session');
  const [stepSize, setStepSize] = useState<number>(initialHabit?.stepSize ?? 1);
  const [frequencyDaysPerWeek, setFrequencyDaysPerWeek] = useState<number>(
    initialHabit?.frequencyDaysPerWeek ?? 7
  );
  const [streakRule, setStreakRule] = useState<StreakRuleType>(
    initialHabit?.streakRule ?? 'daily_consecutive'
  );
  const [resetRule, setResetRule] = useState<ResetRuleType>(
    initialHabit?.resetRule ?? 'immediate_on_miss'
  );
  const [reminderTime, setReminderTime] = useState(initialHabit?.reminderTime ?? '09:00');
  const [smartReminderEnabled, setSmartReminderEnabled] = useState(
    initialHabit?.smartReminderEnabled ?? true
  );
  const [notes, setNotes] = useState(initialHabit?.notes ?? '');
  const [tags, setTags] = useState<HabitTag[]>(initialHabit?.tags ?? ['health']);
  const [trigger, setTrigger] = useState(
    initialHabit?.coachingLoop.trigger ?? 'After morning coffee or breakfast'
  );
  const [routine, setRoutine] = useState(
    initialHabit?.coachingLoop.routine ?? 'Complete focused target action'
  );
  const [reward, setReward] = useState(
    initialHabit?.coachingLoop.reward ?? '5 minutes of calm rest and check-in'
  );
  const [isSensitive, setIsSensitive] = useState(initialHabit?.isSensitive ?? false);

  const toggleTag = (tag: HabitTag) => {
    setTags((prev) =>
      prev.includes(tag) ? (prev.length > 1 ? prev.filter((t) => t !== tag) : prev) : [...prev, tag]
    );
  };

  const streakRuleDescMap: Record<StreakRuleType, string> = {
    daily_consecutive: `Complete ${targetValue} ${unit} every day consecutively.`,
    weekly_quota: `Reach ${frequencyDaysPerWeek} completions per Monday–Sunday week.`,
    grace_one_per_week: `Daily target with 1 planned rest/grace day allowed per week.`,
    cycle_compassionate: `Tracks check-in continuity without penalizing natural cycle pauses.`,
  };

  const resetRuleDescMap: Record<ResetRuleType, string> = {
    immediate_on_miss: `Resets to 0 if daily target is missed at midnight.`,
    grace_24h: `Absorbs 1 missed day per week; resets on 2 consecutive misses.`,
    end_of_week_eval: `Evaluated Sunday night against weekly quota.`,
    never_punish_cycle: `Never resets streak on skipped days; privacy-shielded.`,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const habit: Habit = {
      id: initialHabit?.id ?? `custom-${Date.now()}`,
      name: name.trim(),
      isDefault: initialHabit?.isDefault ?? false,
      enabled: initialHabit?.enabled ?? true,
      paused: initialHabit?.paused ?? false,
      isSensitive,
      icon,
      color,
      utilityDefinition:
        utilityDefinition.trim() || `Consistent practice of ${name.trim()} to build long-term momentum.`,
      measurementType,
      direction,
      targetValue: measurementType === 'binary' ? 1 : Math.max(1, targetValue),
      unit: measurementType === 'binary' ? 'check-in' : unit.trim() || 'units',
      stepSize: measurementType === 'binary' ? 1 : Math.max(0.5, stepSize),
      frequencyDaysPerWeek,
      streakRule,
      streakRuleDescription: streakRuleDescMap[streakRule],
      resetRule,
      resetRuleDescription: resetRuleDescMap[resetRule],
      reminderTime,
      smartReminderEnabled,
      notes: notes.trim(),
      tags,
      coachingLoop: { trigger, routine, reward },
      createdAt: initialHabit?.createdAt ?? new Date().toISOString(),
    };

    onSaveHabit(habit);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-heading"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-2xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${HABIT_COLOR_STYLES[color].iconBg} ${HABIT_COLOR_STYLES[color].iconText}`}
            >
              <HabitIcon name={icon} className="w-5 h-5" />
            </div>
            <h2
              id="habit-modal-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white truncate"
            >
              {mode === 'create'
                ? 'Create Custom Habit'
                : editing
                ? `Edit ${initialHabit?.name}`
                : initialHabit?.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!editing && initialHabit ? (
            /* INSPECT MODE */
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Utility Definition
                </p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {initialHabit.utilityDefinition}
                </p>
              </div>

              {metrics && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Current Streak
                    </span>
                    <span className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                      {metrics.currentStreak}d
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Longest Streak
                    </span>
                    <span className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                      {metrics.longestStreak}d
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Consistency
                    </span>
                    <span className="font-mono-tabular text-xl font-bold text-teal-700 dark:text-teal-400">
                      {metrics.consistencyScore}%
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Reliability
                    </span>
                    <span className="font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
                      {metrics.reliabilityIndex}/100
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Streak Rule
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {initialHabit.streakRuleDescription}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">Reset Rule</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {initialHabit.resetRuleDescription}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Behavioral Habit Loop (Cue → Routine → Reward)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Cue / Trigger</span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {initialHabit.coachingLoop.trigger}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Routine</span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {initialHabit.coachingLoop.routine}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Reward</span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {initialHabit.coachingLoop.reward}
                    </span>
                  </div>
                </div>
              </div>

              {metrics && metrics.historicalStreaks.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mb-2">
                    Recorded Historical Streaks
                  </p>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                    {metrics.historicalStreaks.slice(0, 4).map((seg, i) => (
                      <div
                        key={i}
                        className="px-4 py-2.5 flex items-center justify-between text-xs font-mono-tabular"
                      >
                        <span className="text-slate-600 dark:text-slate-300">
                          {seg.startDate} → {seg.endDate}
                        </span>
                        <span className="font-semibold text-teal-700 dark:text-teal-400">
                          {seg.length} days
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {initialHabit.notes && (
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Notes</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {initialHabit.notes}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* CREATE / EDIT FORM */
            <form id="habit-form" onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Habit Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Evening Mobility Stretch"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Utility Definition
                  </label>
                  <input
                    type="text"
                    value={utilityDefinition}
                    onChange={(e) => setUtilityDefinition(e.target.value)}
                    placeholder="Why does this habit matter to your energy or goals?"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Measurement Type
                  </label>
                  <select
                    value={measurementType}
                    onChange={(e) => {
                      const next = e.target.value as MeasurementType;
                      setMeasurementType(next);
                      if (next === 'time') {
                        setUnit('min');
                        setTargetValue(20);
                        setStepSize(5);
                      } else if (next === 'numeric') {
                        setUnit('units');
                        setTargetValue(5);
                        setStepSize(1);
                      } else if (next === 'frequency') {
                        setUnit('session');
                        setTargetValue(1);
                        setFrequencyDaysPerWeek(3);
                        setStreakRule('weekly_quota');
                        setResetRule('end_of_week_eval');
                      } else {
                        setUnit('check-in');
                        setTargetValue(1);
                      }
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="binary">Binary (Done / Not Done)</option>
                    <option value="numeric">Numeric (Glasses, Steps, Cups)</option>
                    <option value="time">Time-Based (Minutes / Hours)</option>
                    <option value="frequency">Frequency-Based (X Days / Week)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Weekly Frequency Target
                  </label>
                  <select
                    value={frequencyDaysPerWeek}
                    onChange={(e) => setFrequencyDaysPerWeek(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value={7}>Daily (7 days/week)</option>
                    <option value={6}>6 days/week</option>
                    <option value={5}>5 days/week</option>
                    <option value={4}>4 days/week</option>
                    <option value={3}>3 days/week</option>
                    <option value={2}>2 days/week</option>
                    <option value={1}>1 day/week</option>
                  </select>
                </div>

                {measurementType !== 'binary' && measurementType !== 'frequency' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Target Value &amp; Direction
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={direction}
                          onChange={(e) => setDirection(e.target.value as HabitDirection)}
                          className="min-h-[44px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        >
                          <option value="at_least">At least</option>
                          <option value="at_most">At most</option>
                        </select>
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          value={targetValue}
                          onChange={(e) => setTargetValue(Number(e.target.value))}
                          className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono-tabular"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Unit &amp; Increment Step
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={unit}
                          onChange={(e) => setUnit(e.target.value)}
                          placeholder="min, glasses"
                          className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                        />
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          value={stepSize}
                          onChange={(e) => setStepSize(Number(e.target.value))}
                          className="w-24 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono-tabular"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Streak Rule
                  </label>
                  <select
                    value={streakRule}
                    onChange={(e) => setStreakRule(e.target.value as StreakRuleType)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="daily_consecutive">Daily Consecutive</option>
                    <option value="grace_one_per_week">1 Grace Day / Week</option>
                    <option value="weekly_quota">Weekly Quota</option>
                    <option value="cycle_compassionate">Cycle-Compassionate (Non-Punitive)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Reset Rule
                  </label>
                  <select
                    value={resetRule}
                    onChange={(e) => setResetRule(e.target.value as ResetRuleType)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="immediate_on_miss">Immediate on Missed Day</option>
                    <option value="grace_24h">24h Grace (2 Consecutive Misses)</option>
                    <option value="end_of_week_eval">End-of-Week Evaluation</option>
                    <option value="never_punish_cycle">Never Reset (Wellness Log)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Reminder Time
                  </label>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono-tabular"
                  />
                </div>

                <div className="flex items-end">
                  <label className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Smart Adaptive Reminder
                    </span>
                    <input
                      type="checkbox"
                      checked={smartReminderEnabled}
                      onChange={(e) => setSmartReminderEnabled(e.target.checked)}
                      className="w-4 h-4 accent-teal-700"
                    />
                  </label>
                </div>
              </div>

              {/* Color & Icon */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Color Accent
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-medium flex items-center gap-2 border cursor-pointer ${
                        color === c
                          ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800 font-semibold'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <span
                        className={`w-3 h-3 rounded-full ${HABIT_COLOR_STYLES[c].barFill}`}
                        aria-hidden="true"
                      />
                      <span>{HABIT_COLOR_STYLES[c].label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Icon
                </label>
                <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                  {ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      aria-label={`Select ${ic} icon`}
                      className={`min-h-[42px] rounded-xl flex items-center justify-center border cursor-pointer ${
                        icon === ic
                          ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <HabitIcon name={ic} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_TAGS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                        tags.includes(t)
                          ? 'bg-slate-900 text-white dark:bg-teal-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Habit Loop Cue / Routine / Reward */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Cue / Trigger
                  </label>
                  <input
                    type="text"
                    value={trigger}
                    onChange={(e) => setTrigger(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Routine
                  </label>
                  <input
                    type="text"
                    value={routine}
                    onChange={(e) => setRoutine(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Reward
                  </label>
                  <input
                    type="text"
                    value={reward}
                    onChange={(e) => setReward(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Personal Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Context, friction reducers, or fallback 2-minute version..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSensitive}
                  onChange={(e) => setIsSensitive(e.target.checked)}
                  className="w-4 h-4 accent-teal-700"
                />
                <span>Mark as private/sensitive habit (applies privacy veil &amp; local-only export option)</span>
              </label>
            </form>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-900">
          {!editing && initialHabit ? (
            <>
              <div className="flex items-center gap-2">
                {onTogglePause && (
                  <button
                    type="button"
                    onClick={() => {
                      onTogglePause(initialHabit.id);
                      onClose();
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {initialHabit.paused ? (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Resume Streak</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Vacation Pause</span>
                      </>
                    )}
                  </button>
                )}
                {!initialHabit.isDefault && onDeleteHabit && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteHabit(initialHabit.id);
                      onClose();
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-medium flex items-center gap-1.5 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="min-h-[44px] px-5 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
              >
                Edit Habit Rules
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="habit-form"
                className="min-h-[44px] px-6 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 text-white text-sm font-semibold cursor-pointer"
              >
                {mode === 'create' ? 'Save Habit' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
