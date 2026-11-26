import { addDays } from '../data/defaultHabits';
import {
  Habit,
  HabitLogEntry,
  HabitMetrics,
  HistoricalStreakSegment,
} from '../types/habit';

export function isValueCompleted(habit: Habit, value: number): boolean {
  if (habit.measurementType === 'binary' || habit.measurementType === 'frequency') {
    return value >= 1;
  }
  if (habit.direction === 'at_most') {
    return value <= habit.targetValue;
  }
  return value >= habit.targetValue;
}

/**
 * Evaluates a habit's streaks, historical streak segments, consistency score,
 * reliability index, habit strength score, and period-over-period comparison.
 */
export function calculateHabitMetrics(
  habit: Habit,
  allLogs: HabitLogEntry[],
  todayStr: string
): HabitMetrics {
  const habitLogs = allLogs.filter((l) => l.habitId === habit.id);
  const logMap = new Map<string, HabitLogEntry>();
  for (const log of habitLogs) {
    logMap.set(log.date, log);
  }

  // Evaluate 35-day window ending todayStr
  const windowDays = 35;
  const days: string[] = [];
  for (let i = -(windowDays - 1); i <= 0; i++) {
    days.push(addDays(todayStr, i));
  }

  // Cycle-compassionate rule: period tracking tracks check-in logs without punishing natural gaps
  if (habit.streakRule === 'cycle_compassionate') {
    const completedLogs = habitLogs.filter((l) => l.completed);
    const totalCompletions = completedLogs.length;
    const recent14 = days.slice(-14).filter((d) => logMap.get(d)?.completed).length;
    const prev14 = days.slice(-28, -14).filter((d) => logMap.get(d)?.completed).length;
    const consistency = Math.min(100, Math.round((totalCompletions / 8) * 100));

    return {
      habitId: habit.id,
      currentStreak: totalCompletions, // Total cycle-aware check-ins logged (non-punitive)
      longestStreak: totalCompletions,
      consistencyScore: consistency,
      reliabilityIndex: Math.min(100, 72 + Math.min(28, totalCompletions * 3)),
      habitStrengthScore: Math.min(100, 65 + Math.min(35, totalCompletions * 4)),
      weeklyCompletionRate: Math.min(100, Math.round((recent14 / 3) * 100)),
      monthlyCompletionRate: consistency,
      previousPeriodRate: Math.min(100, Math.round((prev14 / 3) * 100)),
      periodDelta: Math.round(((recent14 - prev14) / 3) * 100),
      totalCompletions,
      historicalStreaks:
        completedLogs.length > 0
          ? [
              {
                startDate: completedLogs[0].date,
                endDate: completedLogs[completedLogs.length - 1].date,
                length: completedLogs.length,
              },
            ]
          : [],
      graceDaysUsedThisWeek: 0,
    };
  }

  // Weekly quota rule (e.g., Cleaning 4x/week, No-Spend 5x/week)
  if (habit.streakRule === 'weekly_quota') {
    // Group into 7-day weeks ending on Sunday or rolling 7-day buckets from todayStr
    const weeks: { start: string; end: string; count: number; met: boolean }[] = [];
    for (let w = 4; w >= 0; w--) {
      const endOffset = -(w * 7);
      const startOffset = endOffset - 6;
      let count = 0;
      for (let d = startOffset; d <= endOffset; d++) {
        const ds = addDays(todayStr, d);
        if (logMap.get(ds)?.completed) count++;
      }
      weeks.push({
        start: addDays(todayStr, startOffset),
        end: addDays(todayStr, endOffset),
        count,
        met: count >= habit.frequencyDaysPerWeek,
      });
    }

    let currentStreakWeeks = 0;
    // Current week (index 4) may still be in progress; count it if met or don't break completed prior weeks
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (i === weeks.length - 1) {
        if (weeks[i].met) currentStreakWeeks += weeks[i].count;
        else continue;
      } else if (weeks[i].met) {
        currentStreakWeeks += weeks[i].count;
      } else {
        break;
      }
    }

    const totalCompletions = days.filter((d) => logMap.get(d)?.completed).length;
    const expected35 = Math.round((habit.frequencyDaysPerWeek / 7) * 35);
    const consistency = Math.min(100, Math.round((totalCompletions / Math.max(1, expected35)) * 100));

    const thisWeekCount = weeks[4].count;
    const prevWeekCount = weeks[3].count;
    const thisWeekRate = Math.min(100, Math.round((thisWeekCount / habit.frequencyDaysPerWeek) * 100));
    const prevWeekRate = Math.min(100, Math.round((prevWeekCount / habit.frequencyDaysPerWeek) * 100));

    const historicalStreaks: HistoricalStreakSegment[] = weeks
      .filter((w) => w.met)
      .map((w) => ({ startDate: w.start, endDate: w.end, length: w.count }));

    return {
      habitId: habit.id,
      currentStreak: currentStreakWeeks,
      longestStreak: Math.max(currentStreakWeeks, ...weeks.map((w) => w.count)),
      consistencyScore: consistency,
      reliabilityIndex: Math.min(100, Math.round(consistency * 0.7 + (weeks[4].met ? 30 : 18))),
      habitStrengthScore: Math.min(100, Math.round(consistency * 0.85 + 10)),
      weeklyCompletionRate: thisWeekRate,
      monthlyCompletionRate: consistency,
      previousPeriodRate: prevWeekRate,
      periodDelta: thisWeekRate - prevWeekRate,
      totalCompletions,
      historicalStreaks,
      graceDaysUsedThisWeek: 0,
    };
  }

  // Daily consecutive & Grace-1-per-week rules
  const allowsGrace = habit.streakRule === 'grace_one_per_week';
  const historicalStreaks: HistoricalStreakSegment[] = [];
  let runningStreak = 0;
  let streakStart = '';
  let longestStreak = 0;
  let graceUsedInRolling7 = 0;
  let lastGraceIndex = -10;
  let habitStrength = 40; // initial baseline

  for (let i = 0; i < days.length; i++) {
    const dateStr = days[i];
    const log = logMap.get(dateStr);
    const isToday = dateStr === todayStr;
    const completed = Boolean(log?.completed);

    // If paused, hold streak neutral
    if (habit.paused) {
      continue;
    }

    if (completed) {
      if (runningStreak === 0) streakStart = dateStr;
      runningStreak++;
      habitStrength = habitStrength + (100 - habitStrength) * 0.12;
      if (runningStreak > longestStreak) longestStreak = runningStreak;
    } else if (isToday) {
      // Today-pending grace: incomplete today doesn't wipe yesterday's active streak
      continue;
    } else if (allowsGrace && i - lastGraceIndex >= 7 && runningStreak > 0) {
      // Consume 1 weekly grace day without breaking streak
      lastGraceIndex = i;
      if (i >= days.length - 7) graceUsedInRolling7++;
      habitStrength = Math.max(0, habitStrength - 2.5);
    } else {
      // Streak broken
      if (runningStreak > 0) {
        historicalStreaks.push({
          startDate: streakStart,
          endDate: days[i - 1],
          length: runningStreak,
        });
      }
      runningStreak = 0;
      streakStart = '';
      habitStrength = Math.max(10, habitStrength - 10);
    }
  }

  if (runningStreak > 0) {
    historicalStreaks.push({
      startDate: streakStart,
      endDate: days[days.length - 1],
      length: runningStreak,
    });
  }

  // Calculate rates
  const last7Days = days.slice(-7);
  const prev7Days = days.slice(-14, -7);
  const last30Days = days.slice(-30);

  const last7Hits = last7Days.filter((d) => logMap.get(d)?.completed).length;
  const prev7Hits = prev7Days.filter((d) => logMap.get(d)?.completed).length;
  const last30Hits = last30Days.filter((d) => logMap.get(d)?.completed).length;
  const totalCompletions = days.filter((d) => logMap.get(d)?.completed).length;

  const weeklyCompletionRate = Math.round((last7Hits / 7) * 100);
  const previousPeriodRate = Math.round((prev7Hits / 7) * 100);
  const monthlyCompletionRate = Math.round((last30Hits / 30) * 100);

  // Reliability Index weights recent 14 days (60%) + 30-day consistency (25%) + recovery resilience (15%)
  const last14Hits = days.slice(-14).filter((d) => logMap.get(d)?.completed).length;
  const recencyScore = (last14Hits / 14) * 100;
  const recoveryBonus = runningStreak >= 3 ? 100 : runningStreak >= 1 ? 65 : 25;
  const reliabilityIndex = Math.round(
    recencyScore * 0.6 + monthlyCompletionRate * 0.25 + recoveryBonus * 0.15
  );

  return {
    habitId: habit.id,
    currentStreak: runningStreak,
    longestStreak: Math.max(longestStreak, runningStreak),
    consistencyScore: monthlyCompletionRate,
    reliabilityIndex: Math.min(100, Math.max(0, reliabilityIndex)),
    habitStrengthScore: Math.min(100, Math.max(0, Math.round(habitStrength))),
    weeklyCompletionRate,
    monthlyCompletionRate,
    previousPeriodRate,
    periodDelta: weeklyCompletionRate - previousPeriodRate,
    totalCompletions,
    historicalStreaks: historicalStreaks.sort((a, b) => b.length - a.length),
    graceDaysUsedThisWeek: graceUsedInRolling7,
  };
}
