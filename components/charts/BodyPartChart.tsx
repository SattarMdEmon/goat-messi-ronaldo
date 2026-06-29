'use client';

// components/charts/BodyPartChart.tsx
// Career-level breakdown: penalty vs non-penalty, and body-part / foot splits,
// as grouped horizontal bars so the raw goal counts are directly comparable.

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { messi, ronaldo } from '@/data/players';
import { CHART_COLORS, ChartFrame, DarkTooltip } from './ChartFrame';

export function BodyPartChart() {
  const data = useMemo(
    () => [
      { kind: 'Non-penalty', messi: messi.goals - messi.penaltyGoals, ronaldo: ronaldo.goals - ronaldo.penaltyGoals },
      { kind: 'Penalty', messi: messi.penaltyGoals, ronaldo: ronaldo.penaltyGoals },
      { kind: 'Left foot', messi: messi.leftFootGoals, ronaldo: ronaldo.leftFootGoals },
      { kind: 'Right foot', messi: messi.rightFootGoals, ronaldo: ronaldo.rightFootGoals },
      { kind: 'Headers', messi: messi.headerGoals, ronaldo: ronaldo.headerGoals },
      { kind: 'Free-kicks', messi: messi.freeKickGoals, ronaldo: ronaldo.freeKickGoals },
    ],
    [],
  );

  return (
    <ChartFrame
      title="How the goals are scored"
      subtitle="Penalty independence + body-part splits (career)"
      tag="career"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
            barGap={2}
          >
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" stroke={CHART_COLORS.axis} tick={{ fontSize: 11, fill: CHART_COLORS.axis }} tickLine={false} />
            <YAxis type="category" dataKey="kind" stroke={CHART_COLORS.axis} tick={{ fontSize: 11, fill: CHART_COLORS.axis }} tickLine={false} width={86} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} content={<DarkTooltip />} />
            <Bar dataKey="messi" name="Messi" fill={CHART_COLORS.messi} radius={[0, 3, 3, 0]} isAnimationActive animationDuration={500} />
            <Bar dataKey="ronaldo" name="Ronaldo" fill={CHART_COLORS.ronaldo} radius={[0, 3, 3, 0]} isAnimationActive animationDuration={500} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
