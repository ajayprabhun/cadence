import React from 'react';
import {
  CalendarCheck2,
  BarChart3,
  Layers,
  Sparkles,
  FileText,
  Settings,
  Plus,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ActiveRoute } from '../types/habit';

interface NavigationProps {
  activeRoute: ActiveRoute;
  onSelectRoute: (route: ActiveRoute) => void;
  onOpenNewHabit: () => void;
  isOnline: boolean;
  cloudSyncEnabled: boolean;
}

const NAV_ITEMS: {
  id: ActiveRoute;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'today', label: 'Today', shortLabel: 'Today', icon: CalendarCheck2 },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
  { id: 'habits', label: 'Habits & Rules', shortLabel: 'Habits', icon: Layers },
  { id: 'coach', label: 'Coach & Badges', shortLabel: 'Coach', icon: Sparkles },
  { id: 'blueprint', label: 'Product Spec', shortLabel: 'Spec', icon: FileText },
  { id: 'settings', label: 'Settings & Privacy', shortLabel: 'Settings', icon: Settings },
];

export const DesktopSidebar: React.FC<NavigationProps> = ({
  activeRoute,
  onSelectRoute,
  onOpenNewHabit,
  isOnline,
  cloudSyncEnabled,
}) => {
  return (
    <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-screen sticky top-0 h-screen">
      <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
          Cadence
        </span>
      </div>

      <div className="px-4 py-4">
        <button
          type="button"
          onClick={onOpenNewHabit}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Habit</span>
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectRoute(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">
            {isOnline
              ? cloudSyncEnabled
                ? 'Local + Sync Ready'
                : 'Local Storage Only'
              : 'Offline Mode Active'}
          </span>
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Privacy-first storage · Offline-capable
        </p>
      </div>
    </aside>
  );
};

export const MobileHeader: React.FC<{
  title: string;
  onOpenNewHabit: () => void;
  onOpenSettings: () => void;
}> = ({ title, onOpenNewHabit, onOpenSettings }) => {
  return (
    <header className="no-print lg:hidden sticky top-0 z-30 h-[52px] px-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
          Cadence
        </span>
        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
          /
        </span>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
          {title}
        </span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Settings and Privacy"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Settings className="w-5 h-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenNewHabit}
          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New</span>
        </button>
      </div>
    </header>
  );
};

export const MobileBottomTabs: React.FC<{
  activeRoute: ActiveRoute;
  onSelectRoute: (route: ActiveRoute) => void;
}> = ({ activeRoute, onSelectRoute }) => {
  const mobileTabs = NAV_ITEMS.slice(0, 5);
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
    >
      {mobileTabs.map((item) => {
        const Icon = item.icon;
        const isActive = activeRoute === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectRoute(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
              isActive
                ? 'text-teal-700 dark:text-teal-300 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none tracking-tight">{item.shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
};
