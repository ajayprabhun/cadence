import React, { useMemo, useState } from 'react';
import { Download, Printer, TrendingUp, TrendingDown } from 'lucide-react';
import { addDays } from '../data/defaultHabits';
import { CoachTip, Habit, HabitLogEntry, HabitMetrics, HabitTag } from '../types/habit';
import { downloadAnalyticsPNG } from '../utils/exportUtils';

interface AnalyticsViewProps {
  habits: Habit[];
  logs: HabitLogEntry[];
  metricsMap: Map<string, HabitMetrics>;
  coachTips: CoachTip[];
  todayStr: string;
}

const TAG_COLORS: Record<HabitTag, string> = {
  health: '#0F766E',
  productivity: '#4338CA',
  mindfulness: '#7C3AED',
  lifestyle: '#0284C7',
  finance: '#334155',
  wellness: '#BE123C',
};

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  habits,
  logs,
  metricsMap,
  coachTips,
  todayStr,
}) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);

  const enabledHabits = useMemo(
    () => habits.filter((h) => h.enabled && !h.isSensitive),
    [habits]
  );

  const analyticsData = useMemo(() => {
    const windowLen = timeframe === 'weekly' ? 7 : 30;
    const dailySeries: { date: string; label: string; rate: number; prevRate: number }[] = [];

    for (let i = -(windowLen - 1); i <= 0; i++) {
      const date = addDays(todayStr, i);
      const prevDate = addDays(todayStr, i - windowLen);
      const dt = new Date(date + 'T12:00:00');
      const label =
        timeframe === 'weekly'
          ? dt.toLocaleDateString('en-US', { weekday: 'short' })
          : `${dt.getMonth() + 1}/${dt.getDate()}`;

      const hits = enabledHabits.filter((h) =>
        logs.some((l) => l.habitId === h.id && l.date === date && l.completed)
      ).length;
      const prevHits = enabledHabits.filter((h) =>
        logs.some((l) => l.habitId === h.id && l.date === prevDate && l.completed)
      ).length;

      const total = Math.max(1, enabledHabits.length);
      dailySeries.push({
        date,
        label,
        rate: Math.round((hits / total) * 100),
        prevRate: Math.round((prevHits / total) * 100),
      });
    }

    const completionRate = dailySeries.length
      ? Math.round(dailySeries.reduce((s, d) => s + d.rate, 0) / dailySeries.length)
      : 0;
    const prevCompletionRate = dailySeries.length
      ? Math.round(dailySeries.reduce((s, d) => s + d.prevRate, 0) / dailySeries.length)
      : 0;
    const periodDelta = completionRate - prevCompletionRate;

    const avgReliability = enabledHabits.length
      ? Math.round(
          enabledHabits.reduce(
            (s, h) => s + (metricsMap.get(h.id)?.reliabilityIndex ?? 0),
            0
          ) / enabledHabits.length
        )
      : 0;

    const avgStrength = enabledHabits.length
      ? Math.round(
          enabledHabits.reduce(
            (s, h) => s + (metricsMap.get(h.id)?.habitStrengthScore ?? 0),
            0
          ) / enabledHabits.length
        )
      : 0;

    // Category Donut breakdown
    const tagCounts: Record<HabitTag, number> = {
      health: 0,
      productivity: 0,
      mindfulness: 0,
      lifestyle: 0,
      finance: 0,
      wellness: 0,
    };

    const windowSet = new Set(dailySeries.map((d) => d.date));
    for (const l of logs) {
      if (!l.completed || !windowSet.has(l.date)) continue;
      const h = enabledHabits.find((hb) => hb.id === l.habitId);
      if (!h) continue;
      const primaryTag = h.tags[0] || 'health';
      tagCounts[primaryTag] = (tagCounts[primaryTag] || 0) + 1;
    }

    const totalTagLogs = Object.values(tagCounts).reduce((a, b) => a + b, 0) || 1;
    const donutSlices = (Object.keys(tagCounts) as HabitTag[])
      .filter((tag) => tagCounts[tag] > 0)
      .map((tag) => ({
        tag,
        count: tagCounts[tag],
        pct: Math.round((tagCounts[tag] / totalTagLogs) * 100),
        color: TAG_COLORS[tag],
      }))
      .sort((a, b) => b.count - a.count);

    const rankedHabits = enabledHabits
      .map((h) => ({
        habit: h,
        metrics: metricsMap.get(h.id)!,
      }))
      .filter((x) => Boolean(x.metrics))
      .sort((a, b) => b.metrics.reliabilityIndex - a.metrics.reliabilityIndex);

    return {
      dailySeries,
      completionRate,
      prevCompletionRate,
      periodDelta,
      avgReliability,
      avgStrength,
      donutSlices,
      rankedHabits,
    };
  }, [timeframe, enabledHabits, logs, metricsMap, todayStr]);

  // SVG Line Chart coordinates
  const lineChartPaths = useMemo(() => {
    const pts = analyticsData.dailySeries;
    if (pts.length === 0) return { currentPath: '', prevPath: '', coords: [] };
    const w = 560;
    const h = 180;
    const padX = 16;
    const padY = 16;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;

    const coords = pts.map((p, idx) => {
      const x = padX + (pts.length === 1 ? innerW / 2 : (idx / (pts.length - 1)) * innerW);
      const y = padY + innerH - (p.rate / 100) * innerH;
      const prevY = padY + innerH - (p.prevRate / 100) * innerH;
      return { x, y, prevY, ...p };
    });

    const currentPath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const prevPath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.prevY.toFixed(1)}`)
      .join(' ');

    return { currentPath, prevPath, coords, w, h };
  }, [analyticsData.dailySeries]);

  const handleDownloadPNG = () => {
    downloadAnalyticsPNG({
      timeframe,
      completionRate: analyticsData.completionRate,
      periodDelta: analyticsData.periodDelta,
      avgReliability: analyticsData.avgReliability,
      avgStrength: analyticsData.avgStrength,
      dailySeries: analyticsData.dailySeries.map((d) => ({ label: d.label, rate: d.rate })),
      topHabits: analyticsData.rankedHabits.map((r) => ({
        name: r.habit.name,
        metrics: r.metrics,
      })),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Performance &amp; Behavioral Trends
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            Analytics &amp; Reports
          </h1>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setTimeframe('weekly')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                timeframe === 'weekly'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Weekly (7d)
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('monthly')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                timeframe === 'monthly'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Monthly (30d)
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadPNG}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export PNG</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-3.5 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-xs font-medium hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Save PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completion Rate
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
            {analyticsData.completionRate}%
          </p>
          <div className="mt-1.5 flex items-center gap-1 text-xs">
            {analyticsData.periodDelta >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            )}
            <span
              className={`font-mono-tabular font-medium ${
                analyticsData.periodDelta >= 0
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {analyticsData.periodDelta >= 0 ? '+' : ''}
              {analyticsData.periodDelta}% vs prior {timeframe === 'weekly' ? '7d' : '30d'}
            </span>
          </div>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Habit Strength Score
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
            {analyticsData.avgStrength}%
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Exponential automaticity index
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Reliability Index
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
            {analyticsData.avgReliability}/100
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Recency + streak recovery
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Best Active Streak
          </p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
            {Math.max(0, ...analyticsData.rankedHabits.map((r) => r.metrics.longestStreak))}d
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Peak historical continuous run
          </p>
        </div>
      </div>

      {/* Charts Row: Bar Chart + Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar Chart */}
        <section className="print-break-inside-avoid hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Daily Completion Volume
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bar height shows % of enabled habits completed each day
              </p>
            </div>
            {hoveredDayIndex !== null && analyticsData.dailySeries[hoveredDayIndex] && (
              <span className="font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                {analyticsData.dailySeries[hoveredDayIndex].date}:{' '}
                {analyticsData.dailySeries[hoveredDayIndex].rate}%
              </span>
            )}
          </div>

          <div className="h-48 flex items-end gap-1.5 pt-4 border-b border-slate-200 dark:border-slate-800 pb-2">
            {analyticsData.dailySeries.map((day, idx) => (
              <div
                key={day.date}
                onMouseEnter={() => setHoveredDayIndex(idx)}
                onMouseLeave={() => setHoveredDayIndex(null)}
                className="flex-1 h-full flex flex-col justify-end items-center gap-1.5 group"
              >
                <div className="w-full flex-1 flex items-end justify-center">
                  <div
                    role="img"
                    aria-label={`${day.date}: ${day.rate}% completion`}
                    style={{ height: `${Math.max(6, day.rate)}%` }}
                    className={`w-full max-w-[28px] rounded-t-md transition-all ${
                      day.rate >= 75
                        ? 'bg-teal-700 dark:bg-teal-500'
                        : day.rate >= 50
                        ? 'bg-sky-600 dark:bg-sky-400'
                        : 'bg-slate-300 dark:bg-slate-700'
                    } group-hover:opacity-80`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
            <span>{analyticsData.dailySeries[0]?.label}</span>
            <span>
              {analyticsData.dailySeries[Math.floor(analyticsData.dailySeries.length / 2)]?.label}
            </span>
            <span>{analyticsData.dailySeries[analyticsData.dailySeries.length - 1]?.label}</span>
          </div>
        </section>

        {/* Line Chart: Current vs Previous Period */}
        <section className="print-break-inside-avoid hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Period-over-Period Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Solid line: current window · Dashed line: prior period
              </p>
            </div>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              Prior avg {analyticsData.prevCompletionRate}%
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox="0 0 560 180"
              className="w-full h-48 overflow-visible"
              role="img"
              aria-label="Line chart comparing current completion trend with previous period"
            >
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = 16 + (148 - (pct / 100) * 148);
                return (
                  <g key={pct}>
                    <line
                      x1="16"
                      y1={y}
                      x2="544"
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-100 dark:text-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y={y + 3}
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {pct}
                    </text>
                  </g>
                );
              })}

              {lineChartPaths.prevPath && (
                <path
                  d={lineChartPaths.prevPath}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              )}
              {lineChartPaths.currentPath && (
                <path
                  d={lineChartPaths.currentPath}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {lineChartPaths.coords.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={timeframe === 'weekly' ? 4 : 2.5}
                  className="fill-teal-700 dark:fill-teal-400"
                >
                  <title>{`${pt.date}: ${pt.rate}% (prior: ${pt.prevRate}%)`}</title>
                </circle>
              ))}
            </svg>
          </div>
        </section>
      </div>

      {/* Row 3: Donut Chart + Coaching Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Donut Chart */}
        <section className="print-break-inside-avoid lg:col-span-5 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Category Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed check-ins by habit focus area
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0" role="img" aria-label="Category completion donut chart">
              {(() => {
                const r = 52;
                const circ = 2 * Math.PI * r;
                let cumulative = 0;
                return analyticsData.donutSlices.map((slice) => {
                  const dash = (slice.pct / 100) * circ;
                  const offset = -cumulative;
                  cumulative += dash;
                  return (
                    <circle
                      key={slice.tag}
                      cx="70"
                      cy="70"
                      r={r}
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth="18"
                      strokeDasharray={`${dash} ${circ - dash}`}
                      strokeDashoffset={offset}
                      transform="rotate(-90 70 70)"
                    />
                  );
                });
              })()}
              <text
                x="70"
                y="67"
                textAnchor="middle"
                className="fill-slate-900 dark:fill-white font-mono text-lg font-bold"
              >
                {analyticsData.completionRate}%
              </text>
              <text
                x="70"
                y="84"
                textAnchor="middle"
                className="fill-slate-500 text-[10px]"
              >
                Overall
              </text>
            </svg>

            <div className="flex-1 w-full space-y-2">
              {analyticsData.donutSlices.map((slice) => (
                <div key={slice.tag} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="capitalize text-slate-700 dark:text-slate-200 font-medium">
                      {slice.tag}
                    </span>
                  </div>
                  <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                    {slice.count} logs · {slice.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Coaching Insights */}
        <section className="print-break-inside-avoid lg:col-span-7 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Behavioral Coaching Insights
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trigger, routine, and reward diagnostics generated from your completion history
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {coachTips.slice(0, 3).map((tip) => (
              <div key={tip.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {tip.title}
                  </h3>
                  <span className="text-[11px] uppercase tracking-wider font-medium text-teal-700 dark:text-teal-400">
                    {tip.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tip.message}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Per-Habit Reliability Table */}
      <section className="print-break-inside-avoid hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Habit Reliability &amp; Streak Matrix
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Note: Sensitive cycle logs are excluded from comparative performance tables for privacy.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/40">
                <th className="py-3 px-4 font-medium">Habit</th>
                <th className="py-3 px-4 font-medium text-right">Current</th>
                <th className="py-3 px-4 font-medium text-right">Longest</th>
                <th className="py-3 px-4 font-medium text-right">Consistency</th>
                <th className="py-3 px-4 font-medium text-right">Strength</th>
                <th className="py-3 px-4 font-medium text-right">Reliability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {analyticsData.rankedHabits.map(({ habit, metrics }) => (
                <tr key={habit.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {habit.name}
                    <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                      {habit.measurementType} · {habit.streakRule.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular">
                    {metrics.currentStreak}d
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular">
                    {metrics.longestStreak}d
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular">
                    {metrics.consistencyScore}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular">
                    {metrics.habitStrengthScore}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                    {metrics.reliabilityIndex}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
