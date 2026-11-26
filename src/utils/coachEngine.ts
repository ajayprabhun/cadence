import { addDays } from '../data/defaultHabits';
import {
  CoachTip,
  GamificationBadge,
  Habit,
  HabitLogEntry,
  HabitMetrics,
  WeeklyChallenge,
} from '../types/habit';

/**
 * Deterministic behavioral habit coaching engine grounded in Cue -> Routine -> Reward
 * and user completion patterns (weekend drift, recovery risk, high-momentum stacking).
 */
export function generateCoachTips(
  habits: Habit[],
  logs: HabitLogEntry[],
  metricsMap: Map<string, HabitMetrics>,
  todayStr: string
): CoachTip[] {
  const activeHabits = habits.filter((h) => h.enabled && !h.paused);
  const tips: CoachTip[] = [];

  // 1. Detect weekend drift across active habits
  let weekendCompleted = 0;
  let weekendTotal = 0;
  let weekdayCompleted = 0;
  let weekdayTotal = 0;

  for (let i = -20; i < 0; i++) {
    const dStr = addDays(todayStr, i);
    const dow = new Date(dStr + 'T12:00:00').getDay();
    const isWeekend = dow === 0 || dow === 6;
    for (const h of activeHabits) {
      if (h.streakRule === 'cycle_compassionate') continue;
      const done = logs.some((l) => l.habitId === h.id && l.date === dStr && l.completed);
      if (isWeekend) {
        weekendTotal++;
        if (done) weekendCompleted++;
      } else {
        weekdayTotal++;
        if (done) weekdayCompleted++;
      }
    }
  }

  const weekdayRate = weekdayTotal ? (weekdayCompleted / weekdayTotal) * 100 : 0;
  const weekendRate = weekendTotal ? (weekendCompleted / weekendTotal) * 100 : 0;

  if (weekdayRate - weekendRate >= 10) {
    tips.push({
      id: 'tip-weekend-anchor',
      title: 'Bridge Your Weekend Cue Gap',
      category: 'cue',
      message: `Your weekday completion averages ${Math.round(weekdayRate)}%, while weekends dip to ${Math.round(weekendRate)}%. Anchor weekend habits to a fixed morning cue like breakfast rather than work start times.`,
      actionLabel: 'Review weekend reminders',
      priority: 'high',
    });
  }

  // 2. Never-miss-twice recovery coaching for habits whose streak recently broke
  const recoveryCandidates = activeHabits.filter((h) => {
    const m = metricsMap.get(h.id);
    return m && m.currentStreak === 0 && m.longestStreak >= 3 && h.streakRule !== 'cycle_compassionate';
  });

  if (recoveryCandidates.length > 0) {
    const target = recoveryCandidates[0];
    tips.push({
      id: `tip-recovery-${target.id}`,
      habitId: target.id,
      title: `Two-Minute Recovery for ${target.name}`,
      category: 'recovery',
      message: `Research shows missing once is an accident; missing twice forms a new pattern. Scale "${target.name}" down to a 2-minute version today to rebuild momentum without friction.`,
      actionLabel: 'Log recovery check-in',
      priority: 'high',
    });
  }

  // 3. Habit Stacking suggestion from strongest habit to weakest active habit
  const sortedByStrength = [...activeHabits]
    .filter((h) => h.streakRule !== 'cycle_compassionate')
    .sort((a, b) => (metricsMap.get(b.id)?.habitStrengthScore ?? 0) - (metricsMap.get(a.id)?.habitStrengthScore ?? 0));

  if (sortedByStrength.length >= 2) {
    const anchor = sortedByStrength[0];
    const growth = sortedByStrength[sortedByStrength.length - 1];
    tips.push({
      id: 'tip-habit-stack',
      habitId: growth.id,
      title: 'Habit Stacking Opportunity',
      category: 'routine',
      message: `"${anchor.name}" has a ${metricsMap.get(anchor.id)?.habitStrengthScore ?? 80}% strength score. Pair "${growth.name}" immediately after completing "${anchor.name}" to piggyback on an established neural cue.`,
      actionLabel: 'Edit trigger cue',
      priority: 'medium',
    });
  }

  // 4. Smart Timing & Reward calibration
  const hydration = activeHabits.find((h) => h.id === 'habit-water');
  if (hydration) {
    tips.push({
      id: 'tip-timing-hydration',
      habitId: hydration.id,
      title: 'Front-Load Morning Hydration',
      category: 'timing',
      message:
        'Logging 2 glasses of water within 30 minutes of waking increases full-day target completion by up to 34% compared to catching up after 16:00.',
      actionLabel: 'Adjust 07:30 cue',
      priority: 'low',
    });
  }

  // 5. Reward reinforcement tip
  tips.push({
    id: 'tip-reward-loop',
    title: 'Pair Effort with Immediate Sensory Reward',
    category: 'reward',
    message:
      'Long-term health habits have delayed payoffs. Attach an immediate micro-reward—like a favorite tea, 5 minutes of sunlight, or marking your streak—right after finishing the routine.',
    actionLabel: 'Inspect cue-routine-reward',
    priority: 'low',
  });

  return tips;
}

export function computeGamification(
  habits: Habit[],
  logs: HabitLogEntry[],
  metricsMap: Map<string, HabitMetrics>,
  todayStr: string
): {
  xp: number;
  level: number;
  nextLevelXp: number;
  levelTitle: string;
  badges: GamificationBadge[];
  challenges: WeeklyChallenge[];
} {
  const completedCount = logs.filter((l) => l.completed).length;
  const maxStreak = Math.max(0, ...Array.from(metricsMap.values()).map((m) => m.longestStreak));
  const avgConsistency =
    habits.filter((h) => h.enabled).length > 0
      ? Math.round(
          habits
            .filter((h) => h.enabled)
            .reduce((acc, h) => acc + (metricsMap.get(h.id)?.consistencyScore ?? 0), 0) /
            habits.filter((h) => h.enabled).length
        )
      : 0;

  const xp = completedCount * 15 + maxStreak * 25;
  const level = Math.floor(xp / 500) + 1;
  const nextLevelXp = level * 500;
  const levelTitles = [
    'Seedling Builder',
    'Steady Practitioner',
    'Rhythm Architect',
    'Momentum Keeper',
    'Master of Cadence',
  ];
  const levelTitle = levelTitles[Math.min(levelTitles.length - 1, level - 1)];

  const badges: GamificationBadge[] = [
    {
      id: 'badge-first-week',
      title: '7-Day Anchor',
      description: 'Maintain any daily habit for 7 consecutive days.',
      milestone: '7-day streak',
      unlocked: maxStreak >= 7,
      progress: Math.min(100, Math.round((maxStreak / 7) * 100)),
    },
    {
      id: 'badge-fortnight',
      title: 'Fortnight Focus',
      description: 'Reach a 14-day continuous streak on a core routine.',
      milestone: '14-day streak',
      unlocked: maxStreak >= 14,
      progress: Math.min(100, Math.round((maxStreak / 14) * 100)),
    },
    {
      id: 'badge-century',
      title: 'Century Logger',
      description: 'Complete 100 total intentional habit check-ins.',
      milestone: '100 check-ins',
      unlocked: completedCount >= 100,
      progress: Math.min(100, Math.round((completedCount / 100) * 100)),
    },
    {
      id: 'badge-consistency',
      title: 'Steady 75 Club',
      description: 'Achieve 75%+ average monthly consistency across active habits.',
      milestone: '75% monthly rate',
      unlocked: avgConsistency >= 75,
      progress: Math.min(100, Math.round((avgConsistency / 75) * 100)),
    },
  ];

  // Weekly challenge counts over last 7 days
  const last7Dates = new Set(Array.from({ length: 7 }, (_, i) => addDays(todayStr, -i)));
  const weekLogs = logs.filter((l) => l.completed && last7Dates.has(l.date));
  const morningIds = new Set(['habit-wakeup', 'habit-meditation', 'habit-water']);
  const morningHits = weekLogs.filter((l) => morningIds.has(l.habitId)).length;

  const challenges: WeeklyChallenge[] = [
    {
      id: 'chal-weekly-volume',
      title: 'Weekly Consistency Sprint',
      description: 'Log 35 total completed habits across any categories this week.',
      targetCount: 35,
      currentCount: Math.min(35, weekLogs.length),
      xpReward: 250,
    },
    {
      id: 'chal-morning-stack',
      title: 'Morning Foundation Trio',
      description: 'Complete Wake-Up, Water, or Meditation 12 times this week.',
      targetCount: 12,
      currentCount: Math.min(12, morningHits),
      xpReward: 180,
    },
  ];

  return { xp, level, nextLevelXp, levelTitle, badges, challenges };
}
