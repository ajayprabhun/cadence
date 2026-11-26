import React from 'react';
import {
  BookOpen,
  Sunrise,
  Sparkles,
  Droplets,
  Coffee,
  CandyOff,
  WineOff,
  CigaretteOff,
  HeartPulse,
  Footprints,
  Brain,
  Moon,
  BookMarked,
  Droplet,
  Utensils,
  Wallet,
  Target,
  Flame,
  CheckCircle2,
  Dumbbell,
  Music,
  Palette,
} from 'lucide-react';
import { HabitColorKey, HabitIconName } from '../types/habit';

export const HABIT_ICON_MAP: Record<HabitIconName, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  Sunrise,
  Sparkles,
  Droplets,
  Coffee,
  CandyOff,
  WineOff,
  CigaretteOff,
  HeartPulse,
  Footprints,
  Brain,
  Moon,
  BookMarked,
  Droplet,
  Utensils,
  Wallet,
  Target,
  Flame,
  CheckCircle2,
  Dumbbell,
  Music,
  Palette,
};

export const HABIT_COLOR_STYLES: Record<
  HabitColorKey,
  {
    iconBg: string;
    iconText: string;
    ringStroke: string;
    barFill: string;
    label: string;
  }
> = {
  teal: {
    iconBg: 'bg-teal-50 dark:bg-teal-950/60',
    iconText: 'text-teal-700 dark:text-teal-300',
    ringStroke: 'stroke-teal-600 dark:stroke-teal-400',
    barFill: 'bg-teal-600 dark:bg-teal-400',
    label: 'Teal',
  },
  emerald: {
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    iconText: 'text-emerald-700 dark:text-emerald-300',
    ringStroke: 'stroke-emerald-600 dark:stroke-emerald-400',
    barFill: 'bg-emerald-600 dark:bg-emerald-400',
    label: 'Emerald',
  },
  sky: {
    iconBg: 'bg-sky-50 dark:bg-sky-950/60',
    iconText: 'text-sky-700 dark:text-sky-300',
    ringStroke: 'stroke-sky-600 dark:stroke-sky-400',
    barFill: 'bg-sky-600 dark:bg-sky-400',
    label: 'Sky',
  },
  amber: {
    iconBg: 'bg-amber-50 dark:bg-amber-950/60',
    iconText: 'text-amber-700 dark:text-amber-300',
    ringStroke: 'stroke-amber-600 dark:stroke-amber-400',
    barFill: 'bg-amber-600 dark:bg-amber-400',
    label: 'Amber',
  },
  rose: {
    iconBg: 'bg-rose-50 dark:bg-rose-950/60',
    iconText: 'text-rose-700 dark:text-rose-300',
    ringStroke: 'stroke-rose-600 dark:stroke-rose-400',
    barFill: 'bg-rose-600 dark:bg-rose-400',
    label: 'Rose',
  },
  indigo: {
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/60',
    iconText: 'text-indigo-700 dark:text-indigo-300',
    ringStroke: 'stroke-indigo-600 dark:stroke-indigo-400',
    barFill: 'bg-indigo-600 dark:bg-indigo-400',
    label: 'Indigo',
  },
  slate: {
    iconBg: 'bg-slate-100 dark:bg-slate-800',
    iconText: 'text-slate-700 dark:text-slate-200',
    ringStroke: 'stroke-slate-700 dark:stroke-slate-300',
    barFill: 'bg-slate-700 dark:bg-slate-300',
    label: 'Slate',
  },
  violet: {
    iconBg: 'bg-violet-50 dark:bg-violet-950/60',
    iconText: 'text-violet-700 dark:text-violet-300',
    ringStroke: 'stroke-violet-600 dark:stroke-violet-400',
    barFill: 'bg-violet-600 dark:bg-violet-400',
    label: 'Violet',
  },
};

export function HabitIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: HabitIconName;
  className?: string;
}) {
  const IconComp = HABIT_ICON_MAP[name] || Target;
  return <IconComp className={className} aria-hidden="true" />;
}
