import { Habit, HabitLogEntry, HabitMetrics, UserPreferences } from '../types/habit';

export interface ExportBundle {
  version: string;
  exportedAt: string;
  includesSensitiveCycleData: boolean;
  habits: Habit[];
  logs: HabitLogEntry[];
  preferences: UserPreferences;
}

export function exportHabitsJSON(
  habits: Habit[],
  logs: HabitLogEntry[],
  preferences: UserPreferences,
  includeSensitiveCycleData: boolean
) {
  const sensitiveIds = new Set(habits.filter((h) => h.isSensitive).map((h) => h.id));
  const filteredLogs = includeSensitiveCycleData
    ? logs
    : logs.filter((l) => !sensitiveIds.has(l.habitId));

  const bundle: ExportBundle = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    includesSensitiveCycleData: includeSensitiveCycleData,
    habits,
    logs: filteredLogs,
    preferences,
  };

  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cadence-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Generates a crisp high-resolution PNG summary card of weekly/monthly analytics
 * using the browser Canvas 2D API (zero external dependencies, 100% offline-ready).
 */
export function downloadAnalyticsPNG(params: {
  timeframe: 'weekly' | 'monthly';
  completionRate: number;
  periodDelta: number;
  avgReliability: number;
  avgStrength: number;
  dailySeries: { label: string; rate: number }[];
  topHabits: { name: string; metrics: HabitMetrics }[];
}) {
  const { timeframe, completionRate, periodDelta, avgReliability, avgStrength, dailySeries, topHabits } =
    params;

  const width = 1200;
  const height = 760;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, width, 112);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Cadence Habit & Streak Report', 48, 52);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '15px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    `${timeframe === 'weekly' ? '7-Day Weekly' : '30-Day Monthly'} Performance Summary · Generated ${new Date().toLocaleDateString()}`,
    48,
    82
  );

  // KPI cards row
  const kpis = [
    {
      label: 'Completion Rate',
      value: `${completionRate}%`,
      sub: `${periodDelta >= 0 ? '+' : ''}${periodDelta}% vs prior period`,
    },
    { label: 'Reliability Index', value: `${avgReliability}/100`, sub: 'Recency + recovery score' },
    { label: 'Habit Strength', value: `${avgStrength}%`, sub: 'Automaticity curve' },
    { label: 'Active Routines', value: `${topHabits.length}`, sub: 'Tracked habits' },
  ];

  kpis.forEach((kpi, idx) => {
    const x = 48 + idx * 282;
    const y = 140;
    const w = 262;
    const h = 118;

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '600 13px "DM Sans", system-ui, sans-serif';
    ctx.fillText(kpi.label, x + 20, y + 32);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 32px "JetBrains Mono", monospace';
    ctx.fillText(kpi.value, x + 20, y + 74);

    ctx.fillStyle = '#0F766E';
    ctx.font = '12px "DM Sans", system-ui, sans-serif';
    ctx.fillText(kpi.sub, x + 20, y + 100);
  });

  // Bar Chart Container
  const chartX = 48;
  const chartY = 286;
  const chartW = 700;
  const chartH = 420;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(chartX, chartY, chartW, chartH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    timeframe === 'weekly' ? 'Daily Completion Rate (Last 7 Days)' : 'Completion Trend (Last 14 Days)',
    chartX + 24,
    chartY + 38
  );

  const visibleSeries = dailySeries.slice(-14);
  const plotX = chartX + 48;
  const plotY = chartY + 76;
  const plotW = chartW - 84;
  const plotH = 290;

  // Grid lines
  [0, 25, 50, 75, 100].forEach((pct) => {
    const gy = plotY + plotH - (pct / 100) * plotH;
    ctx.strokeStyle = '#F1F5F9';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`${pct}%`, chartX + 14, gy + 4);
  });

  const barStep = plotW / Math.max(1, visibleSeries.length);
  const barW = Math.min(34, barStep * 0.62);

  visibleSeries.forEach((item, i) => {
    const bx = plotX + i * barStep + (barStep - barW) / 2;
    const bh = (item.rate / 100) * plotH;
    const by = plotY + plotH - bh;

    ctx.fillStyle = item.rate >= 75 ? '#0F766E' : item.rate >= 50 ? '#0EA5E9' : '#94A3B8';
    ctx.beginPath();
    ctx.roundRect(bx, by, barW, Math.max(4, bh), 6);
    ctx.fill();

    ctx.fillStyle = '#64748B';
    ctx.font = '11px "DM Sans", system-ui, sans-serif';
    ctx.fillText(item.label, bx, plotY + plotH + 22);
  });

  // Top Habit Leaderboard on Right
  const listX = 772;
  const listY = 286;
  const listW = 380;
  const listH = 420;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(listX, listY, listW, listH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Top Habit Reliability', listX + 24, listY + 38);

  topHabits.slice(0, 6).forEach((item, idx) => {
    const ry = listY + 78 + idx * 54;
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 14px "DM Sans", system-ui, sans-serif';
    ctx.fillText(item.name.slice(0, 26), listX + 24, ry);

    ctx.fillStyle = '#64748B';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText(
      `Streak ${item.metrics.currentStreak}d · ${item.metrics.consistencyScore}%`,
      listX + 24,
      ry + 20
    );

    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText(`${item.metrics.reliabilityIndex}`, listX + listW - 56, ry + 8);
  });

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `cadence-${timeframe}-analytics-${new Date().toISOString().slice(0, 10)}.png`;
  a.click();
}
