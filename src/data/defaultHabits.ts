import { Habit, HabitLogEntry, UserPreferences } from '../types/habit';

export const DEFAULT_PREFERENCES: UserPreferences = {
  viewMode: 'grid',
  habitsPerPage: 6,
  darkMode: false,
  highContrast: false,
  largeText: false,
  gamificationEnabled: true,
  motivationalNudges: true,
  socialSharingEnabled: false,
  periodPrivacyMode: true,
  periodPin: '',
  cloudSyncEnabled: true,
  lastSyncedAt: new Date().toISOString(),
};

export const DEFAULT_HABITS: Habit[] = [
  {
    id: 'habit-studies',
    name: 'Studies & Deep Learning',
    isDefault: true,
    enabled: true,
    icon: 'BookOpen',
    color: 'indigo',
    utilityDefinition:
      'Dedicated distraction-free study or skill acquisition block to compound domain mastery.',
    measurementType: 'time',
    direction: 'at_least',
    targetValue: 45,
    unit: 'min',
    stepSize: 15,
    frequencyDaysPerWeek: 7,
    streakRule: 'grace_one_per_week',
    streakRuleDescription: '45+ focused minutes daily; 1 rest/grace day allowed per week.',
    resetRule: 'grace_24h',
    resetRuleDescription: 'Resets if missed two consecutive days without a planned pause.',
    reminderTime: '19:00',
    smartReminderEnabled: true,
    notes: 'Phone in another room; use 25/5 focus intervals.',
    tags: ['productivity'],
    coachingLoop: {
      trigger: 'Clearing desk and pouring evening tea at 19:00',
      routine: '45 minutes of active problem-solving or study notes',
      reward: '15 minutes of guilt-free leisure reading or music',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-wakeup',
    name: 'Wake-Up Consistency',
    isDefault: true,
    enabled: true,
    icon: 'Sunrise',
    color: 'amber',
    utilityDefinition:
      'Anchors circadian rhythm by waking within 30 minutes of your target morning window.',
    measurementType: 'binary',
    direction: 'at_least',
    targetValue: 1,
    unit: 'check-in',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Out of bed within ±30 min of 06:45 target.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets immediately if wake time drifts past +45 min.',
    reminderTime: '06:45',
    smartReminderEnabled: true,
    notes: 'Open blinds immediately for natural daylight exposure.',
    tags: ['health', 'lifestyle'],
    coachingLoop: {
      trigger: 'Alarm placed across the bedroom at 06:45',
      routine: 'Stand up, drink water, get 5 min daylight',
      reward: 'Calm unhurried morning coffee before messages',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-cleaning',
    name: 'Cleaning & Room Reset',
    isDefault: true,
    enabled: true,
    icon: 'Sparkles',
    color: 'sky',
    utilityDefinition:
      'Reduces visual clutter and cognitive load through quick scheduled environment resets.',
    measurementType: 'frequency',
    direction: 'at_least',
    targetValue: 1,
    unit: 'reset',
    stepSize: 1,
    frequencyDaysPerWeek: 4,
    streakRule: 'weekly_quota',
    streakRuleDescription: 'Complete 4 room resets per 7-day Monday–Sunday week.',
    resetRule: 'end_of_week_eval',
    resetRuleDescription: 'Evaluated Sunday night; resets only if weekly quota (< 4) is missed.',
    reminderTime: '20:30',
    smartReminderEnabled: true,
    notes: '10-minute timer: surfaces clear, laundry stowed.',
    tags: ['lifestyle'],
    coachingLoop: {
      trigger: 'End of work/study day when closing laptop',
      routine: '10-minute timer to clear desk and fold clothes',
      reward: 'Waking up to a calm, ordered space',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-water',
    name: 'Water Intake',
    isDefault: true,
    enabled: true,
    icon: 'Droplets',
    color: 'teal',
    utilityDefinition:
      'Maintains steady cognitive clarity, energy, and cellular hydration throughout the day.',
    measurementType: 'numeric',
    direction: 'at_least',
    targetValue: 8,
    unit: 'glasses',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Reach 8 glasses (2.0 L) daily.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets if daily total ends below 8 glasses at midnight.',
    reminderTime: '11:00',
    smartReminderEnabled: true,
    notes: 'Keep a 500 ml bottle at arm’s reach during work.',
    tags: ['health'],
    coachingLoop: {
      trigger: 'Every transition between meetings or study blocks',
      routine: 'Drink one full glass of water',
      reward: 'Reduced afternoon fatigue and clear focus',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-caffeine',
    name: 'Caffeine Cap',
    isDefault: true,
    enabled: true,
    icon: 'Coffee',
    color: 'amber',
    utilityDefinition:
      'Protects deep sleep architecture by capping daily caffeine at 2 cups before 14:00.',
    measurementType: 'numeric',
    direction: 'at_most',
    targetValue: 2,
    unit: 'cups',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Stay at or below 2 caffeinated drinks per day.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets if intake exceeds 2 cups on any day.',
    reminderTime: '13:30',
    smartReminderEnabled: true,
    notes: 'Switch to herbal tea or decaf after 14:00.',
    tags: ['health', 'wellness'],
    coachingLoop: {
      trigger: '14:00 afternoon energy dip',
      routine: 'Brew peppermint tea or take a 5-min walk instead of espresso',
      reward: 'Faster sleep onset and higher morning readiness',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-nosugar',
    name: 'No Added Sugar Days',
    isDefault: true,
    enabled: true,
    icon: 'CandyOff',
    color: 'rose',
    utilityDefinition:
      'Stabilizes blood glucose and eliminates afternoon energy crashes from refined sugars.',
    measurementType: 'binary',
    direction: 'at_least',
    targetValue: 1,
    unit: 'day',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'grace_one_per_week',
    streakRuleDescription: 'Zero desserts/sweetened drinks; 1 flexible social meal/week.',
    resetRule: 'grace_24h',
    resetRuleDescription: '1 planned indulgence/week keeps streak intact; second miss resets.',
    reminderTime: '15:30',
    smartReminderEnabled: false,
    notes: 'Whole fruit and berries are always allowed.',
    tags: ['health'],
    coachingLoop: {
      trigger: 'Post-lunch sweet craving around 15:30',
      routine: 'Eat berries with nuts or sparkling water with citrus',
      reward: 'Steady afternoon focus without sugar crash',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-noalcohol',
    name: 'No Alcohol Days',
    isDefault: true,
    enabled: true,
    icon: 'WineOff',
    color: 'emerald',
    utilityDefinition:
      'Improves REM sleep recovery, resting heart rate, and next-day mental sharpness.',
    measurementType: 'binary',
    direction: 'at_least',
    targetValue: 1,
    unit: 'day',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Alcohol-free day logged before bedtime.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets on alcohol consumption; non-judgmental restart next day.',
    reminderTime: '21:00',
    smartReminderEnabled: false,
    notes: 'Stock zero-proof botanicals for Friday evenings.',
    tags: ['health', 'wellness'],
    coachingLoop: {
      trigger: 'Unwinding at 18:30 after work',
      routine: 'Pour chilled sparkling water with bitters or kombucha',
      reward: 'Restorative deep sleep and clear mornings',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-nocigarette',
    name: 'Smoke-Free Days',
    isDefault: true,
    enabled: true,
    icon: 'CigaretteOff',
    color: 'emerald',
    utilityDefinition:
      'Tracks continuous smoke-free days to accelerate respiratory and cardiovascular recovery.',
    measurementType: 'binary',
    direction: 'at_least',
    targetValue: 1,
    unit: 'day',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Zero cigarettes or nicotine vapes for 24 hours.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets on lapse while preserving lifetime smoke-free percentage.',
    reminderTime: '20:00',
    smartReminderEnabled: false,
    notes: 'Use 3-minute box breathing when stress urges appear.',
    tags: ['health'],
    coachingLoop: {
      trigger: 'Mid-day stress break',
      routine: '3 minutes of slow breathing + short outdoor walk',
      reward: 'Money saved and measurable lung capacity gains',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-period',
    name: 'Cycle & Wellness Log',
    isDefault: true,
    enabled: true,
    isSensitive: true,
    icon: 'HeartPulse',
    color: 'rose',
    utilityDefinition:
      'Privacy-first cycle awareness check-in to adapt training, sleep, and energy expectations.',
    measurementType: 'binary',
    direction: 'at_least',
    targetValue: 1,
    unit: 'log',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'cycle_compassionate',
    streakRuleDescription: 'Tracks check-in consistency without penalizing natural cycle pauses.',
    resetRule: 'never_punish_cycle',
    resetRuleDescription: 'Never breaks a streak for skipped days; stored locally with privacy veil.',
    reminderTime: '21:30',
    smartReminderEnabled: false,
    notes: 'Stored exclusively in local device storage unless exported intentionally.',
    tags: ['wellness', 'health'],
    coachingLoop: {
      trigger: 'Evening wind-down reflection',
      routine: 'Quick 10-second symptom or phase check-in',
      reward: 'Better energy pacing aligned with cycle phase',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-exercise',
    name: 'Exercise & Movement',
    isDefault: true,
    enabled: true,
    icon: 'Footprints',
    color: 'teal',
    utilityDefinition:
      'Sustains metabolic health, mood regulation, and mobility via daily steps or active training.',
    measurementType: 'numeric',
    direction: 'at_least',
    targetValue: 8000,
    unit: 'steps',
    stepSize: 1000,
    frequencyDaysPerWeek: 7,
    streakRule: 'grace_one_per_week',
    streakRuleDescription: '8,000+ steps daily; 1 active recovery day per week permitted.',
    resetRule: 'grace_24h',
    resetRuleDescription: 'Allows 1 recovery day/week without losing momentum.',
    reminderTime: '17:30',
    smartReminderEnabled: true,
    notes: '15-minute post-dinner walk closes most gaps easily.',
    tags: ['health', 'lifestyle'],
    coachingLoop: {
      trigger: 'Closing laptop at 17:30',
      routine: 'Put on walking shoes immediately for a brisk 25-min loop',
      reward: 'Mental reset between work and evening',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-meditation',
    name: 'Meditation & Mindfulness',
    isDefault: true,
    enabled: true,
    icon: 'Brain',
    color: 'violet',
    utilityDefinition:
      'Builds emotional regulation and sustained attention capacity through daily stillness.',
    measurementType: 'time',
    direction: 'at_least',
    targetValue: 10,
    unit: 'min',
    stepSize: 5,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Minimum 10 minutes of breathwork or quiet sitting.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets if skipped; 2-minute micro-session preserves continuity.',
    reminderTime: '07:15',
    smartReminderEnabled: true,
    notes: 'Focus on physical breath sensation; restart gently when distracted.',
    tags: ['mindfulness', 'wellness'],
    coachingLoop: {
      trigger: 'Right after brushing teeth in the morning',
      routine: 'Sit on cushion for 10 minutes with chime timer',
      reward: 'Lower baseline reactivity throughout morning',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-sleep',
    name: 'Sleep Duration',
    isDefault: true,
    enabled: true,
    icon: 'Moon',
    color: 'indigo',
    utilityDefinition:
      'Protects memory consolidation, immune resilience, and hormonal balance with 7.5+ hours.',
    measurementType: 'numeric',
    direction: 'at_least',
    targetValue: 7.5,
    unit: 'hrs',
    stepSize: 0.5,
    frequencyDaysPerWeek: 7,
    streakRule: 'grace_one_per_week',
    streakRuleDescription: '7.5+ hours nightly; 1 short night/week covered by grace rule.',
    resetRule: 'grace_24h',
    resetRuleDescription: 'Resets only after 2 consecutive nights under 7.5 hrs.',
    reminderTime: '22:30',
    smartReminderEnabled: true,
    notes: 'Screens off 45 minutes prior to target sleep time.',
    tags: ['health', 'wellness'],
    coachingLoop: {
      trigger: '22:15 bedtime wind-down chime',
      routine: 'Dim lights, charge phone outside bedroom',
      reward: 'High morning energy without snoozing',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-reading',
    name: 'Reading Time',
    isDefault: true,
    enabled: true,
    icon: 'BookMarked',
    color: 'sky',
    utilityDefinition:
      'Replaces passive late-night scrolling with deep long-form reading.',
    measurementType: 'time',
    direction: 'at_least',
    targetValue: 20,
    unit: 'min',
    stepSize: 10,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: '20+ minutes of book or long-form essay reading daily.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets if 0 minutes logged by day end.',
    reminderTime: '21:45',
    smartReminderEnabled: true,
    notes: 'Keep current book directly on pillow.',
    tags: ['productivity', 'mindfulness'],
    coachingLoop: {
      trigger: 'Getting into bed at 21:45',
      routine: 'Read 20 minutes on paper or e-ink display',
      reward: 'Natural drowsiness and 20+ books finished per year',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-skincare',
    name: 'Skin-Care Routine',
    isDefault: true,
    enabled: true,
    icon: 'Droplet',
    color: 'teal',
    utilityDefinition:
      'Consistent cleansing, hydration, and SPF protection for long-term barrier health.',
    measurementType: 'binary',
    direction: 'at_least',
    targetValue: 1,
    unit: 'routine',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Complete AM SPF + PM cleanse/moisturize.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets on missed evening cleanse.',
    reminderTime: '22:00',
    smartReminderEnabled: false,
    notes: 'Keep cleanser visible right next to sink.',
    tags: ['lifestyle', 'wellness'],
    coachingLoop: {
      trigger: 'Stepping into bathroom before bed',
      routine: '2-minute gentle cleanse + barrier moisturizer',
      reward: 'Fresh feeling and consistent skin clarity',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-meals',
    name: 'Balanced Meals',
    isDefault: true,
    enabled: true,
    icon: 'Utensils',
    color: 'emerald',
    utilityDefinition:
      'Encourages mindful whole-food nutrition by tracking balanced protein + produce meals.',
    measurementType: 'numeric',
    direction: 'at_least',
    targetValue: 3,
    unit: 'meals',
    stepSize: 1,
    frequencyDaysPerWeek: 7,
    streakRule: 'daily_consecutive',
    streakRuleDescription: 'Log 3 intentional, balanced meals daily.',
    resetRule: 'immediate_on_miss',
    resetRuleDescription: 'Resets if fewer than 3 balanced meals logged.',
    reminderTime: '19:30',
    smartReminderEnabled: false,
    notes: 'Half plate greens/veg + lean protein + complex carbs.',
    tags: ['health'],
    coachingLoop: {
      trigger: 'Sitting down to eat without screens',
      routine: 'Log meal balance immediately after first bite',
      reward: 'Sustained satiety and fewer late-night snacks',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
  {
    id: 'habit-budget',
    name: 'Budget & No-Spend Days',
    isDefault: true,
    enabled: true,
    icon: 'Wallet',
    color: 'slate',
    utilityDefinition:
      'Builds financial intentionality through zero-impulse-spend days and daily ledger checks.',
    measurementType: 'frequency',
    direction: 'at_least',
    targetValue: 1,
    unit: 'no-spend',
    stepSize: 1,
    frequencyDaysPerWeek: 5,
    streakRule: 'weekly_quota',
    streakRuleDescription: 'Achieve 5 no-discretionary-spend days per week.',
    resetRule: 'end_of_week_eval',
    resetRuleDescription: 'Evaluated Sunday; groceries/bills excluded from impulse spend.',
    reminderTime: '20:00',
    smartReminderEnabled: false,
    notes: '24-hour cooling-off rule on any online cart item.',
    tags: ['finance', 'lifestyle'],
    coachingLoop: {
      trigger: 'Seeing a promotional notification or checkout screen',
      routine: 'Move item to 48-hour wishlist and close tab',
      reward: 'Visible monthly savings surplus',
    },
    createdAt: '2026-10-01T08:00:00Z',
  },
];

export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return formatISODate(dt);
}

/**
 * Generates deterministic, realistic 35-day seed history anchored to the user's current local date
 * so streaks, previous-period comparisons, charts, and behavioral tips are immediately meaningful.
 */
export function generateSeedLogs(habits: Habit[], todayStr: string): HabitLogEntry[] {
  const logs: HabitLogEntry[] = [];

  // Deterministic pseudo-random helper
  const pseudo = (seed: number) => {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };

  habits.forEach((habit, hIdx) => {
    for (let offset = -34; offset <= 0; offset++) {
      const dateStr = addDays(todayStr, offset);
      const dayOfWeek = new Date(dateStr + 'T12:00:00').getDay(); // 0=Sun, 6=Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      // Leave today partially open for interactive demo (first 5 habits done, rest ready to log)
      if (offset === 0) {
        if (hIdx < 5) {
          logs.push({
            habitId: habit.id,
            date: dateStr,
            value: habit.direction === 'at_most' ? 1 : habit.targetValue,
            completed: true,
            loggedAt: `${dateStr}T09:15:00Z`,
          });
        } else if (habit.id === 'habit-water') {
          logs.push({
            habitId: habit.id,
            date: dateStr,
            value: 5,
            completed: false,
            loggedAt: `${dateStr}T11:30:00Z`,
          });
        }
        continue;
      }

      // Base reliability differs naturally per habit, with slight weekend dip on productivity habits
      let baseProb = 0.78 - (hIdx % 5) * 0.04;
      if (isWeekend && habit.tags.includes('productivity')) baseProb -= 0.14;
      if (offset > -14) baseProb += 0.08; // upward improvement trend for analytics comparison!

      // Cycle-compassionate logging pattern for period tracking
      if (habit.id === 'habit-period') {
        const cycleDay = (offset + 34) % 28;
        const isCheckIn = cycleDay < 6 || cycleDay === 14 || cycleDay === 25;
        if (isCheckIn) {
          logs.push({
            habitId: habit.id,
            date: dateStr,
            value: 1,
            completed: true,
            cyclePhase: cycleDay < 5 ? 'menstrual' : cycleDay === 14 ? 'ovulatory' : 'luteal',
            loggedAt: `${dateStr}T21:30:00Z`,
          });
        }
        continue;
      }

      const r = pseudo((hIdx + 1) * 100 + (offset + 40));
      const success = r < baseProb;

      if (habit.measurementType === 'binary' || habit.measurementType === 'frequency') {
        if (success) {
          logs.push({
            habitId: habit.id,
            date: dateStr,
            value: 1,
            completed: true,
            loggedAt: `${dateStr}T20:00:00Z`,
          });
        } else {
          logs.push({
            habitId: habit.id,
            date: dateStr,
            value: 0,
            completed: false,
            loggedAt: `${dateStr}T23:50:00Z`,
          });
        }
      } else if (habit.direction === 'at_most') {
        const val = success ? (r < 0.35 ? 1 : 2) : 3;
        logs.push({
          habitId: habit.id,
          date: dateStr,
          value: val,
          completed: val <= habit.targetValue,
          loggedAt: `${dateStr}T16:00:00Z`,
        });
      } else {
        const val = success
          ? habit.targetValue
          : Math.max(0, Number((habit.targetValue * (0.45 + r * 0.35)).toFixed(1)));
        logs.push({
          habitId: habit.id,
          date: dateStr,
          value: val,
          completed: val >= habit.targetValue,
          loggedAt: `${dateStr}T20:30:00Z`,
        });
      }
    }
  });

  return logs;
}
