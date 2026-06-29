'use client';

// components/charts/PerPeriodChart.tsx
// Grouped bars: each player's output per period (year or age bucket). Toggle
// goals / assists / G+A. Filter- and axis-aware.

import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { axisLabel, periodSeries } from '@/lib/chartData';
import { useFilter } from '@/store/useFilter';
import {
  CHART_COLORS,
  ChartFrame,
  ChartToggle,
  DarkTooltip,
} from './ChartFrame';

type Metric = 'goals' | 'assists' | 'contrib';

const KEYS: Record<Metric, [string, string]> = {
  goals: ['messiGoals', 'ronaldoGoals'],
  assists: ['messiAssists', 'ronaldoAssists'],
  contrib: ['messiContrib', 'ronaldoContrib'],
};

export function PerPeriodChart() {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const [metric, setMetric] = useState<Metric>('goals');

  const data = useMemo(() => periodSeries(axis, range), [axis, range]);
  const [mk, rk] = KEYS[metric];

  return (
    <ChartFrame
      title="Output per period"
      subtitle={`${metric === 'contrib' ? 'Goals + assists' : metric === 'goals' ? 'Goals' : 'Assists'} in each ${axis === 'year' ? 'season' : 'age'} (club competitions)`}
      tag="live"
      controls={
        <ChartToggle<Metric>
          ariaLabel="Per-period metric"
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'goals', label: 'Goals' },
            { value: 'assists', label: 'Assists' },
            { value: 'contrib', label: 'G+A' },
          ]}
        />
      }
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }} barGap={2}>
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="axisValue"
              stroke={CHART_COLORS.axis}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              label={{
                value: axisLabel(axis),
                position: 'insideBottom',
                offset: -2,
                fontSize: 10,
                fill: CHART_COLORS.axis,
              }}
            />
            <YAxis
              stroke={CHART_COLORS.axis}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              tickLine={false}
              width={32}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              content={<DarkTooltip labelPrefix={axis === 'year' ? 'Year ' : 'Age '} />}
            />
            <Bar dataKey={mk} name="Messi" fill={CHART_COLORS.messi} radius={[3, 3, 0, 0]} isAnimationActive animationDuration={500} />
            <Bar dataKey={rk} name="Ronaldo" fill={CHART_COLORS.ronaldo} radius={[3, 3, 0, 0]} isAnimationActive animationDuration={500} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
