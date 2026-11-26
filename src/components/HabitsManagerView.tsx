import React, { useState } from 'react';
import { Plus, Power, Sliders } from 'lucide-react';
import { Habit, HabitMetrics } from '../types/habit';
import { HABIT_COLOR_STYLES, HabitIcon } from '../utils/habitVisuals';

interface HabitsManagerViewProps {
  habits: Habit[];
  metricsMap: Map<string, HabitMetrics>;
  onToggleDisableHabit: (habitId: string) => void;
  onInspectHabit: (habit: Habit) => void;
  onOpenNewHabit: () => void;
}

export const HabitsManagerView: React.FC<HabitsManagerViewProps> = ({
  habits,
  metricsMap,
  onToggleDisableHabit,
  onInspectHabit,
  onOpenNewHabit,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'enabled' | 'disabled'>('all');

  const visibleHabits = habits.filter((h) => {
    if (filterStatus === 'enabled') return h.enabled;
    if (filterStatus === 'disabled') return !h.enabled;
    return true;
  });

  const enabledCount = habits.filter((h) => h.enabled).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Default Library &amp; Custom Routines · {enabledCount} of {habits.length} enabled
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            Habits &amp; Streak Rules
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            {(['all', 'enabled', 'disabled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                  filterStatus === st
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenNewHabit}
            className="min-h-[42px] px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Custom Habit</span>
          </button>
        </div>
      </div>

      <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
        {visibleHabits.map((habit) => {
          const metrics = metricsMap.get(habit.id);
          const colorStyle = HABIT_COLOR_STYLES[habit.color];

          return (
            <div
              key={habit.id}
              className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-opacity ${
                habit.enabled ? '' : 'opacity-60'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorStyle.iconBg} ${colorStyle.iconText}`}
                >
                  <HabitIcon name={habit.icon} className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {habit.name}
                    </h2>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {habit.isDefault ? 'Default' : 'Custom'} · {habit.measurementType} ·{' '}
                      {habit.direction === 'at_most' ? 'Max ' : ''}
                      {habit.targetValue} {habit.unit}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {habit.utilityDefinition}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
                    <p>
                      <strong className="font-medium text-slate-700 dark:text-slate-200">
                        Streak rule:
                      </strong>{' '}
                      {habit.streakRuleDescription}
                    </p>
                    <p>
                      <strong className="font-medium text-slate-700 dark:text-slate-200">
                        Reset rule:
                      </strong>{' '}
                      {habit.resetRuleDescription}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 mr-2">
                  Best {metrics?.longestStreak ?? 0}d · Rel {metrics?.reliabilityIndex ?? 0}
                </span>

                <button
                  type="button"
                  onClick={() => onInspectHabit(habit)}
                  className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect &amp; Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleDisableHabit(habit.id)}
                  className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    habit.enabled
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300'
                      : 'bg-teal-700 text-white hover:bg-teal-800'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{habit.enabled ? 'Disable' : 'Enable'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
