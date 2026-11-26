import React, { useState } from 'react';
import { Award, Bell, CheckCircle2, Share2, Sparkles, Trophy } from 'lucide-react';
import {
  CoachTip,
  GamificationBadge,
  Habit,
  UserPreferences,
  WeeklyChallenge,
} from '../types/habit';

interface CoachAndBadgesViewProps {
  habits: Habit[];
  coachTips: CoachTip[];
  gamification: {
    xp: number;
    level: number;
    nextLevelXp: number;
    levelTitle: string;
    badges: GamificationBadge[];
    challenges: WeeklyChallenge[];
  };
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onUpdateHabitReminder: (habitId: string, time: string, smart: boolean) => void;
  onInspectHabit: (habit: Habit) => void;
}

export const CoachAndBadgesView: React.FC<CoachAndBadgesViewProps> = ({
  habits,
  coachTips,
  gamification,
  preferences,
  onUpdatePreferences,
  onUpdateHabitReminder,
  onInspectHabit,
}) => {
  const [nudgeTestMsg, setNudgeTestMsg] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const enabledHabits = habits.filter((h) => h.enabled);

  const triggerTestReminder = () => {
    setNudgeTestMsg(
      'Smart Nudge Preview: "Evening tea time — ready for 20 min of Reading before bed? Your 7-day consistency is 86%."'
    );
  };

  const handleCopyShareSummary = () => {
    const text = `Cadence Progress: Level ${gamification.level} (${gamification.levelTitle}) · ${gamification.xp} XP · ${
      gamification.badges.filter((b) => b.unlocked).length
    }/${gamification.badges.length} milestone badges unlocked.`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  const xpProgress = Math.min(
    100,
    Math.round(((gamification.xp % 500) / 500) * 100)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Smart Timing · Behavioral Cues · Optional Milestones
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            Habit Coach &amp; Reminders
          </h1>
        </div>

        <button
          type="button"
          onClick={triggerTestReminder}
          className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Bell className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <span>Preview Smart Nudge</span>
        </button>
      </div>

      {nudgeTestMsg && (
        <div className="hc-surface bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-2xl p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-teal-900 dark:text-teal-100">{nudgeTestMsg}</p>
          <button
            type="button"
            onClick={() => setNudgeTestMsg(null)}
            className="text-xs font-semibold text-teal-800 dark:text-teal-300 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Behavioral Coach Tips */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>Personalized Behavior Insights</span>
          </h2>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.motivationalNudges}
              onChange={(e) => onUpdatePreferences({ motivationalNudges: e.target.checked })}
              className="w-4 h-4 accent-teal-700"
            />
            <span>Motivational Nudges</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coachTips.map((tip) => {
            const linkedHabit = tip.habitId
              ? habits.find((h) => h.id === tip.habitId)
              : undefined;
            return (
              <div
                key={tip.id}
                className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                    {tip.category} insight · {tip.priority} priority
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tip.message}
                  </p>
                </div>

                {linkedHabit && (
                  <button
                    type="button"
                    onClick={() => onInspectHabit(linkedHabit)}
                    className="self-start text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                  >
                    {tip.actionLabel} →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Smart Reminder Schedule */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Adaptive Reminder Schedule
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Smart reminders suppress notifications when you complete a habit early and shift gently if you consistently log later.
          </p>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-80 overflow-y-auto">
          {enabledHabits.map((h) => (
            <div
              key={h.id}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                  {h.isSensitive && preferences.periodPrivacyMode
                    ? 'Private Wellness Reminder'
                    : h.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Cue: {h.isSensitive && preferences.periodPrivacyMode ? 'Discreet evening chime' : h.coachingLoop.trigger}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="time"
                  value={h.reminderTime}
                  aria-label={`Reminder time for ${h.name}`}
                  onChange={(e) =>
                    onUpdateHabitReminder(h.id, e.target.value, h.smartReminderEnabled)
                  }
                  className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-tabular text-xs"
                />
                <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={h.smartReminderEnabled}
                    onChange={(e) =>
                      onUpdateHabitReminder(h.id, h.reminderTime, e.target.checked)
                    }
                    className="w-4 h-4 accent-teal-700"
                  />
                  <span>Smart</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Optional Gamification Section */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>Milestones, Levels &amp; Challenges</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Optional positive reinforcement. Disable anytime if you prefer minimalist tracking.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.gamificationEnabled}
                onChange={(e) =>
                  onUpdatePreferences({ gamificationEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-teal-700"
              />
              <span>Enable Gamification</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.socialSharingEnabled}
                onChange={(e) =>
                  onUpdatePreferences({ socialSharingEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-teal-700"
              />
              <span>Social Sharing</span>
            </label>
          </div>
        </div>

        {preferences.gamificationEnabled ? (
          <div className="space-y-6">
            {/* Level Progress */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-display font-bold text-slate-900 dark:text-white">
                    Level {gamification.level} · {gamification.levelTitle}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {gamification.xp} / {gamification.nextLevelXp} XP
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 dark:bg-teal-400 transition-all"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>

              {preferences.socialSharingEnabled && (
                <button
                  type="button"
                  onClick={handleCopyShareSummary}
                  className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{shareCopied ? 'Summary Copied!' : 'Copy Share Card'}</span>
                </button>
              )}
            </div>

            {/* Badges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {gamification.badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-4 rounded-xl border ${
                    badge.unlocked
                      ? 'border-teal-600/40 bg-teal-50/40 dark:bg-teal-950/20'
                      : 'border-slate-200 dark:border-slate-800 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Award
                      className={`w-5 h-5 ${
                        badge.unlocked ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {badge.unlocked ? 'Unlocked' : `${badge.progress}%`}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {badge.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Weekly Challenges */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {gamification.challenges.map((ch) => {
                const pct = Math.min(100, Math.round((ch.currentCount / ch.targetCount) * 100));
                return (
                  <div
                    key={ch.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                        <span>{ch.title}</span>
                      </h3>
                      <span className="font-mono-tabular text-xs text-amber-700 dark:text-amber-400 font-semibold">
                        +{ch.xpReward} XP
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ch.description}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-600" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold">
                        {ch.currentCount}/{ch.targetCount}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gamification is currently hidden for a calm, distraction-free workspace. Toggle &ldquo;Enable Gamification&rdquo; above to show XP levels, badges, and weekly challenges.
          </p>
        )}
      </section>
    </div>
  );
};
