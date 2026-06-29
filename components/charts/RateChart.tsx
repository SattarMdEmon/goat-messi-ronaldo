'use client';

// components/charts/RateChart.tsx
// Efficiency over time: goals/90, G+A/90, or weighted goal-equivalents/90 per
// period. Shifts the story from volume to density. Filter- and axis-aware.

import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ASSIST_TO_GOAL_RATIO } from '@/data/config';
import { axisLabel, periodSeries } from '@/lib/chartData';
import { useFilter } from '@/store/useFilter';
import {
  CHART_COLORS,
  ChartFrame,
  ChartToggle,
  DarkTooltip,
} from './ChartFrame';

type Metric = 'goals90' | 'ga90' | 'ge90';

const KEYS: Record<Metric, [string, string]> = {
  goals90: ['messiGoals90', 'ronaldoGoals90'],
  ga90: ['messiGa90', 'ronaldoGa90'],
  ge90: ['messiGe90', 'ronaldoGe90'],
};

export function RateChart() {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const [metric, setMetric] = useState<Metric>('goals90');

  const data = useMemo(() => periodSeries(axis, range), [axis, range]);
  const [mk, rk] = KEYS[metric];

  const subtitle =
    metric === 'goals90'
      ? 'Goals per 90 minutes'
      : metric === 'ga90'
        ? 'Goals + assists per 90'
        : `Goal-equivalents per 90 (goals + assists/${ASSIST_TO_GOAL_RATIO})`;

  return (
    <ChartFrame
      title="Efficiency over time"
      subtitle={subtitle}
      tag="live"
      controls={
        <ChartToggle<Metric>
          ariaLabel="Rate metric"
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'goals90', label: 'G/90' },
            { value: 'ga90', label: 'G+A/90' },
            { value: 'ge90', label: 'GE/90' },
          ]}
        />
      }
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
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
              width={36}
              domain={[0, 'auto']}
            />
            <Tooltip
              content={
                <DarkTooltip
                  labelPrefix={axis === 'year' ? 'Year ' : 'Age '}
                  formatter={(v) => v.toFixed(2)}
                />
              }
            />
            <Line type="monotone" dataKey={mk} name="Messi" stroke={CHART_COLORS.messi} strokeWidth={2.5} dot={{ r: 2 }} connectNulls isAnimationActive animationDuration={500} />
            <Line type="monotone" dataKey={rk} name="Ronaldo" stroke={CHART_COLORS.ronaldo} strokeWidth={2.5} dot={{ r: 2 }} connectNulls isAnimationActive animationDuration={500} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
