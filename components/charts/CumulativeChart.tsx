'use client';

// components/charts/CumulativeChart.tsx
// The hero chart: two lines racing on cumulative output across the window.
// Toggle goals vs contributions. In Age mode this is the "at age N, who had
// more" view; lines carry forward where a player has no season.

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
import { axisLabel, cumulativeMerged } from '@/lib/chartData';
import { useFilter } from '@/store/useFilter';
import {
  CHART_COLORS,
  ChartFrame,
  ChartToggle,
  DarkTooltip,
} from './ChartFrame';

type Metric = 'goals' | 'contributions';

export function CumulativeChart() {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const [metric, setMetric] = useState<Metric>('goals');

  const data = useMemo(
    () => cumulativeMerged(axis, range, metric),
    [axis, range, metric],
  );

  return (
    <ChartFrame
      title="The race"
      subtitle={`Cumulative ${metric === 'goals' ? 'goals' : 'goal contributions'} by ${axis === 'year' ? 'year' : 'age'} (club competitions)`}
      tag="live"
      controls={
        <ChartToggle<Metric>
          ariaLabel="Cumulative metric"
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'goals', label: 'Goals' },
            { value: 'contributions', label: 'G+A' },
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
              width={40}
            />
            <Tooltip
              content={
                <DarkTooltip labelPrefix={axis === 'year' ? 'Year ' : 'Age '} />
              }
            />
            <Line
              type="monotone"
              dataKey="messi"
              name="Messi"
              stroke={CHART_COLORS.messi}
              strokeWidth={2.5}
              dot={false}
              isAnimationActive
              animationDuration={600}
            />
            <Line
              type="monotone"
              dataKey="ronaldo"
              name="Ronaldo"
              stroke={CHART_COLORS.ronaldo}
              strokeWidth={2.5}
              dot={false}
              isAnimationActive
              animationDuration={600}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
