export type MeasurementType = 'binary' | 'numeric' | 'time' | 'frequency';

export type HabitDirection = 'at_least' | 'at_most';

export type HabitTag =
  | 'health'
  | 'productivity'
  | 'mindfulness'
  | 'lifestyle'
  | 'finance'
  | 'wellness';

export type StreakRuleType =
  | 'daily_consecutive'
  | 'weekly_quota'
  | 'grace_one_per_week'
  | 'cycle_compassionate';

export type ResetRuleType =
  | 'immediate_on_miss'
  | 'grace_24h'
  | 'end_of_week_eval'
  | 'never_punish_cycle';

export type HabitIconName =
  | 'BookOpen'
  | 'Sunrise'
  | 'Sparkles'
  | 'Droplets'
  | 'Coffee'
  | 'CandyOff'
  | 'WineOff'
  | 'CigaretteOff'
  | 'HeartPulse'
  | 'Footprints'
  | 'Brain'
  | 'Moon'
  | 'BookMarked'
  | 'Droplet'
  | 'Utensils'
  | 'Wallet'
  | 'Target'
  | 'Flame'
  | 'CheckCircle2'
  | 'Dumbbell'
  | 'Music'
  | 'Palette';

export type HabitColorKey =
  | 'teal'
  | 'emerald'
  | 'sky'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'slate'
  | 'violet';

export interface HabitLoopCue {
  trigger: string;
  routine: string;
  reward: string;
}

export interface Habit {
  id: string;
  name: string;
  isDefault: boolean;
  enabled: boolean;
  isSensitive?: boolean; // e.g., period tracking privacy shield
  paused?: boolean; // Vacation / recovery pause mode
  icon: HabitIconName;
  color: HabitColorKey;
  utilityDefinition: string;
  measurementType: MeasurementType;
  direction: HabitDirection;
  targetValue: number; // e.g., 1 for binary, 8 for water glasses, 45 for study mins, 3 for weekly frequency
  unit: string; // e.g., 'session', 'glasses', 'min', 'hrs', 'steps', 'cups', 'days/wk'
  stepSize: number; // increment amount for numeric/time controls
  frequencyDaysPerWeek: number; // 7 for daily, 3 for 3x/week
  streakRule: StreakRuleType;
  streakRuleDescription: string;
  resetRule: ResetRuleType;
  resetRuleDescription: string;
  reminderTime: string; // "HH:MM" 24h
  smartReminderEnabled: boolean;
  notes: string;
  tags: HabitTag[];
  coachingLoop: HabitLoopCue;
  createdAt: string;
}

export interface HabitLogEntry {
  habitId: string;
  date: string; // YYYY-MM-DD
  value: number;
  completed: boolean;
  note?: string;
  cyclePhase?: 'menstrual' | 'follicular' | 'ovulatory' | 'luteal' | 'check-in';
  loggedAt: string;
}

export interface HistoricalStreakSegment {
  startDate: string;
  endDate: string;
  length: number;
}

export interface HabitMetrics {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  consistencyScore: number; // 0 - 100 (% over active window)
  reliabilityIndex: number; // 0 - 100 (weighted recency + recovery speed)
  habitStrengthScore: number; // 0 - 100 (exponential habit formation curve)
  weeklyCompletionRate: number; // 0 - 100
  monthlyCompletionRate: number; // 0 - 100
  previousPeriodRate: number; // 0 - 100
  periodDelta: number; // percentage point change
  totalCompletions: number;
  historicalStreaks: HistoricalStreakSegment[];
  graceDaysUsedThisWeek: number;
}

export interface CoachTip {
  id: string;
  habitId?: string;
  title: string;
  category: 'cue' | 'routine' | 'reward' | 'recovery' | 'timing';
  message: string;
  actionLabel: string;
  priority: 'high' | 'medium' | 'low';
}

export interface GamificationBadge {
  id: string;
  title: string;
  description: string;
  milestone: string;
  unlocked: boolean;
  progress: number; // 0 - 100
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  xpReward: number;
}

export interface UserPreferences {
  viewMode: 'grid' | 'list';
  habitsPerPage: 6 | 8 | 12;
  darkMode: boolean;
  highContrast: boolean;
  largeText: boolean;
  gamificationEnabled: boolean;
  motivationalNudges: boolean;
  socialSharingEnabled: boolean;
  periodPrivacyMode: boolean; // masks details when enabled
  periodPin: string; // optional 4-digit unlock code (default '0000' demo or empty)
  cloudSyncEnabled: boolean;
  lastSyncedAt: string | null;
}

export type ActiveRoute =
  | 'today'
  | 'analytics'
  | 'habits'
  | 'coach'
  | 'blueprint'
  | 'settings';
