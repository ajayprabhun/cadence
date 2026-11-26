import React, { useState } from 'react';
import { Habit } from '../types/habit';

interface BlueprintSpecViewProps {
  habits: Habit[];
}

type SpecTab =
  | 'spec'
  | 'personas'
  | 'wireframes'
  | 'components'
  | 'streaks'
  | 'schema'
  | 'qa';

const TABS: { id: SpecTab; label: string }[] = [
  { id: 'spec', label: '01. Feature Spec' },
  { id: 'personas', label: '02. Personas & Journeys' },
  { id: 'wireframes', label: '03. Wireframes' },
  { id: 'components', label: '04. Component Library' },
  { id: 'streaks', label: '05. Streak Logic & Edge Cases' },
  { id: 'schema', label: '06. Data Model & API' },
  { id: 'qa', label: '07. Notifications, Roadmap & QA' },
];

export const BlueprintSpecView: React.FC<BlueprintSpecViewProps> = ({ habits }) => {
  const [activeTab, setActiveTab] = useState<SpecTab>('spec');
  const [wireframeDevice, setWireframeDevice] = useState<'mobile' | 'tablet' | 'laptop'>('mobile');

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Product Management · UX Strategy · Systems Architecture
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
          Product Specification &amp; Architecture Blueprint
        </h1>
      </div>

      {/* Tab Selector */}
      <div
        role="tablist"
        aria-label="Product specification sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white dark:bg-teal-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Panel */}
      <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6">
        {activeTab === 'spec' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                01. Core Product Specification
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                Cadence is a cross-platform habit and streak system engineered around calm,
                zero-shame behavioral psychology. Users log binary, numeric, time-based, and
                weekly-frequency routines in under 3 seconds while preserving deep analytics,
                grace-aware streak math, and privacy-first local storage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Focused Pagination (6–8 / screen)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Limits cognitive overwhelm by displaying 6, 8, or 12 habits per page with clean
                  Grid (icon-focused) and List (detail-focused) views.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  One-Tap Default Governance
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  All 16 curated habits ship with researched utility definitions, measurement
                  types, and reset rules, and can be disabled with one tap.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Sensitivity &amp; Inclusivity
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Gender-neutral copy, High-Contrast and Large Text modes, plus local-only veiled
                  Cycle Tracking with non-punitive streak logic.
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
                Default 16-Habit Specification Matrix
              </h3>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3 font-medium">Habit</th>
                      <th className="py-2.5 px-3 font-medium">Measurement</th>
                      <th className="py-2.5 px-3 font-medium">Target</th>
                      <th className="py-2.5 px-3 font-medium">Streak Rule</th>
                      <th className="py-2.5 px-3 font-medium">Reset Rule</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {habits.filter((h) => h.isDefault).map((h) => (
                      <tr key={h.id}>
                        <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                          {h.name}
                        </td>
                        <td className="py-2.5 px-3 capitalize">{h.measurementType}</td>
                        <td className="py-2.5 px-3 font-mono-tabular">
                          {h.direction === 'at_most' ? '≤ ' : ''}
                          {h.targetValue} {h.unit}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                          {h.streakRuleDescription}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                          {h.resetRuleDescription}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'personas' && (
          <div className="space-y-6">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              02. User Personas &amp; Journey Maps
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[
                {
                  name: 'Maya · Graduate Engineering Student',
                  devices: 'Laptop (Analytics) + Mobile (Quick Check-in)',
                  goals: 'Protect 45m daily deep study, stabilize 06:45 wake-up, cap caffeine ≤ 2 cups.',
                  pain: 'Guilt spirals when exam weeks break strict consecutive streaks.',
                  solution: 'Uses 1-grace-day/week rule on Studies and Vacation Pause during travel.',
                },
                {
                  name: 'Jordan · Hybrid Product Designer',
                  devices: 'Tablet (Morning Review) + Mobile (Commute)',
                  goals: 'Hit 8,000 steps, 8 glasses water, 4x/week room reset, 5 no-spend days/week.',
                  pain: 'Too many habits on a single mobile screen creates decision fatigue.',
                  solution: 'Configures 6 habits/page in Grid mode with Smart Reminders at 17:30.',
                },
                {
                  name: 'Sam · Privacy-Conscious Wellness Seeker',
                  devices: 'Mobile-first Offline PWA',
                  goals: 'Track sleep hours, cycle wellness, smoke-free days, and mindfulness.',
                  pain: 'Refuses apps that upload reproductive health logs to ad-tech clouds or punish natural cycle gaps.',
                  solution: 'Enables Privacy Veil + local PIN; Cycle Log uses non-punitive continuity.',
                },
              ].map((p) => (
                <div
                  key={p.name}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {p.name}
                  </h3>
                  <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">{p.devices}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Goals:</strong> {p.goals}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Friction:</strong> {p.pain}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong>Cadence Fit:</strong> {p.solution}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
                End-to-End 5-Stage User Journey Map
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  {
                    step: '1. Onboarding',
                    action: 'Reviews 16 curated defaults; disables irrelevant ones in 1 tap.',
                    emotion: 'Supported, unhurried',
                  },
                  {
                    step: '2. Cue & Trigger',
                    action: 'Receives context-aware reminder suppressed if already logged.',
                    emotion: 'Focused, zero spam',
                  },
                  {
                    step: '3. < 3s Check-in',
                    action: 'Taps binary card or increments water/steps in thumb zone.',
                    emotion: 'Tactile satisfaction',
                  },
                  {
                    step: '4. Slip & Recovery',
                    action: 'Grace rule absorbs 1 missed day; Coach suggests 2-min reset.',
                    emotion: 'Resilient, non-punished',
                  },
                  {
                    step: '5. Monthly Review',
                    action: 'Exports PNG/PDF report comparing reliability vs prior 30 days.',
                    emotion: 'Measurable mastery',
                  },
                ].map((j) => (
                  <div
                    key={j.step}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{j.step}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{j.action}</p>
                    <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                      State: {j.emotion}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wireframes' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  03. Cross-Platform Structural Wireframes
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Interactive spatial blueprints for Mobile (390px), Tablet (768px), and Laptop (1440px).
                </p>
              </div>
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                {(['mobile', 'tablet', 'laptop'] as const).map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    onClick={() => setWireframeDevice(dev)}
                    className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      wireframeDevice === dev
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {dev}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex justify-center">
              {wireframeDevice === 'mobile' && (
                <div className="w-[300px] border-2 border-slate-400 dark:border-slate-600 rounded-3xl p-3 bg-white dark:bg-slate-900 space-y-3 text-xs font-mono-tabular">
                  <div className="h-9 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg px-2 flex items-center justify-between">
                    <span>Cadence / Today</span>
                    <span>[+ New]</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                      <div
                        key={i}
                        className={`py-1.5 rounded border ${
                          i === 6
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg">
                      Completion 72%
                    </div>
                    <div className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg">
                      Streaks 11/16
                    </div>
                  </div>
                  <div className="space-y-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="h-12 border border-slate-200 dark:border-slate-700 rounded-xl px-3 flex items-center justify-between"
                      >
                        <span>Habit Card {n}</span>
                        <span>[44px Tap]</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-center text-[10px] text-slate-500">
                    Pagination: 6/page · Page 1 of 3
                  </div>
                  <div className="h-11 border-t border-slate-300 dark:border-slate-700 pt-2 grid grid-cols-5 text-center text-[10px]">
                    <span>Today</span>
                    <span>Stats</span>
                    <span>Habits</span>
                    <span>Coach</span>
                    <span>Spec</span>
                  </div>
                </div>
              )}

              {wireframeDevice === 'tablet' && (
                <div className="w-full max-w-[540px] border-2 border-slate-400 dark:border-slate-600 rounded-2xl p-4 bg-white dark:bg-slate-900 space-y-3 text-xs font-mono-tabular">
                  <div className="h-10 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg px-3 flex items-center justify-between">
                    <span>Cadence · Tablet 2-Column Adaptive</span>
                    <span>[6 / 8 / 12] [Grid | List] [+ New]</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {['Done 5/16', 'Streaks 11', 'Consist 81%', 'Rel 84'].map((k) => (
                      <div
                        key={k}
                        className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg text-center"
                      >
                        {k}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div
                        key={n}
                        className="h-20 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 flex flex-col justify-between"
                      >
                        <span>Habit {n} · Streak 9d</span>
                        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wireframeDevice === 'laptop' && (
                <div className="w-full max-w-[760px] border-2 border-slate-400 dark:border-slate-600 rounded-2xl p-3 bg-white dark:bg-slate-900 grid grid-cols-12 gap-3 text-xs font-mono-tabular">
                  <div className="col-span-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-3 space-y-2">
                    <div className="font-bold">Cadence</div>
                    <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded">Today</div>
                    <div className="p-1.5">Analytics</div>
                    <div className="p-1.5">Habits &amp; Rules</div>
                    <div className="p-1.5">Coach &amp; Badges</div>
                    <div className="p-1.5">Product Spec</div>
                    <div className="p-1.5">Settings</div>
                  </div>
                  <div className="col-span-9 space-y-3">
                    <div className="grid grid-cols-4 gap-2">
                      {['Completion', 'Streaks', 'Consistency', 'Reliability'].map((k) => (
                        <div
                          key={k}
                          className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg"
                        >
                          {k}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div
                          key={n}
                          className="h-20 border border-slate-200 dark:border-slate-700 rounded-xl p-2 flex flex-col justify-between"
                        >
                          <span>Habit {n}</span>
                          <span>[Stepper / Toggle]</span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-20 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
                        Bar Chart (7d / 30d)
                      </div>
                      <div className="h-20 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
                        Line Trend + Donut
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'components' && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              04. Component Library &amp; Design System
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Typography &amp; Numeric Alignment
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  <strong>Display:</strong> Plus Jakarta Sans (600–700) · <strong>Body:</strong> DM
                  Sans (400–500) · <strong>Metrics:</strong> JetBrains Mono with{' '}
                  <code>tabular-nums</code> so streaks and percentages align vertically without jitter.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  60-30-10 Color &amp; Accessibility Tokens
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  60% Slate-50 / Slate-950 canvas · 30% Crisp card surfaces with 1px hairline
                  borders · 10% Deep Teal-700 primary actions. High-Contrast mode escalates borders
                  to 2px pure monochrome with 3px focus rings.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Core Interactive Primitives
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li><code>HabitCardGrid</code> — 44px+ hitboxes, progress bar, 1-tap disable</li>
                  <li><code>HabitRowList</code> — utility summary + rule inline disclosure</li>
                  <li><code>NumericStepper</code> — +/- step controls + instant Target jump</li>
                  <li><code>PrivacyVeil</code> — blurs &amp; masks sensitive logs until local PIN/tap</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Ergonomic Budgets
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li>Minimum touch target: 44 × 44px on mobile/tablet</li>
                  <li>Mobile aggregate sticky chrome ≤ 15% of viewport height</li>
                  <li>Interaction feedback ≤ 200ms (compositor-only transform/opacity)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'streaks' && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              05. Streak Engine, Formulas &amp; Edge-Case Exceptions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Scoring Formulas
                </h3>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                  <li>
                    <strong>Consistency Score:</strong>{' '}
                    <code>(Completed Days in 30d Window / Expected Target Days) × 100</code>
                  </li>
                  <li>
                    <strong>Reliability Index (0–100):</strong>{' '}
                    <code>0.60 × Recency(14d) + 0.25 × Consistency(30d) + 0.15 × RecoveryBonus</code>
                  </li>
                  <li>
                    <strong>Habit Strength (Exponential Smoothing):</strong>{' '}
                    <code>S_t = S_(t-1) + (100 - S_(t-1)) × 0.12</code> on hit; decays on unexcused miss.
                  </li>
                </ul>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Handled Edge Cases &amp; Exceptions
                </h3>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                  <li>
                    <strong>Today-Pending Grace:</strong> An incomplete entry for &ldquo;today&rdquo;
                    never resets yesterday&apos;s active streak until midnight rollover.
                  </li>
                  <li>
                    <strong>Weekly Quota Evaluation:</strong> Frequency habits (e.g., 4x/week
                    Cleaning) evaluate at week close rather than punishing non-scheduled days.
                  </li>
                  <li>
                    <strong>Inverse Cap Habits:</strong> Caffeine Cap (<code>at_most: 2</code>)
                    passes when logged value ≤ target and fails if exceeded.
                  </li>
                  <li>
                    <strong>Cycle-Compassionate Rule:</strong> Cycle logs never penalize streaks for
                    natural non-bleeding gaps.
                  </li>
                  <li>
                    <strong>Vacation Pause &amp; Timezone Rollover:</strong> Pausing freezes streak
                    state; local ISO date keys (<code>YYYY-MM-DD</code>) prevent UTC drift.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schema' && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              06. Data Model, Schema &amp; Offline-First API Structure
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
{`-- Relational / Sync Schema
TABLE habits (
  id                UUID PRIMARY KEY,
  user_id           UUID NOT NULL,
  name              TEXT NOT NULL,
  measurement_type  ENUM('binary','numeric','time','frequency'),
  direction         ENUM('at_least','at_most'),
  target_value      NUMERIC(8,2) NOT NULL,
  frequency_per_wk  SMALLINT DEFAULT 7,
  streak_rule       TEXT NOT NULL,
  reset_rule        TEXT NOT NULL,
  is_sensitive      BOOLEAN DEFAULT FALSE,
  enabled           BOOLEAN DEFAULT TRUE,
  paused            BOOLEAN DEFAULT FALSE,
  updated_at        TIMESTAMPTZ NOT NULL
);

TABLE habit_logs (
  habit_id          UUID REFERENCES habits(id),
  log_date          DATE NOT NULL,
  value             NUMERIC(8,2) NOT NULL,
  completed         BOOLEAN NOT NULL,
  logged_at         TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (habit_id, log_date)
);`}
              </pre>
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
{`# REST + Offline Sync API Endpoints
GET    /api/v1/habits              # Active & disabled habits
POST   /api/v1/habits              # Create custom habit
PATCH  /api/v1/habits/:id          # Update rules / 1-tap disable
PUT    /api/v1/logs/:habitId/:date # Idempotent upsert log entry
GET    /api/v1/analytics?range=30d # Aggregated rates & deltas
POST   /api/v1/sync/batch          # Last-write-wins offline queue
GET    /api/v1/export              # Portable JSON (sensitive opt-in)

# Privacy Partitioning Rule
- Records with is_sensitive=true stay in client
  IndexedDB/localStorage by default; omitted from
  cloud sync & shared reports unless explicitly opted in.`}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'qa' && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              07. Notification Strategy, Future Roadmap &amp; Validation Test Plan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Notification Anti-Fatigue Strategy
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li>Auto-suppress scheduled alerts if habit was completed earlier in the day.</li>
                  <li>Bundle evening reminders into a single digest after 20:00.</li>
                  <li>Use discreet neutral phrasing for sensitive wellness reminders.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Future Enhancements
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li>Wearable HealthKit / Google Health Connect step &amp; sleep auto-import.</li>
                  <li>Home-screen interactive widgets for iOS, Android, and desktop.</li>
                  <li>End-to-end encrypted multi-device WebCrypto sync.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Comprehensive QA Test Plan
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                  <li>Unit: Verify streak preservation on Today-pending, Grace-1/wk, and Caffeine ≤ 2 cap.</li>
                  <li>Pagination: Assert 6/8/12 per-page slice accuracy across filter &amp; search changes.</li>
                  <li>Privacy: Confirm Period logs veil on Today &amp; exclude from PNG/JSON unless opted in.</li>
                  <li>A11y: Audit 44px touch targets, High-Contrast borders, and keyboard modal traps.</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
