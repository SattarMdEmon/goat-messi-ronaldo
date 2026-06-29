'use client';

// components/charts/FingerprintRadar.tsx
// Career-level style fingerprint. Each axis is a percentage so both players sit
// on a shared 0–100 scale: how much of their scoring comes from free-kicks,
// headers, outside the box, open play (penalty independence), and how two-footed
// they are. Complements the 3D radar scene.

import { useMemo } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { messi, ronaldo, type PlayerBase } from '@/data/players';
import { CHART_COLORS, ChartFrame, DarkTooltip } from './ChartFrame';

function pct(n: number, d: number) {
  return d > 0 ? (n / d) * 100 : 0;
}

function fingerprint(p: PlayerBase) {
  const footBalance = pct(
    Math.min(p.leftFootGoals, p.rightFootGoals),
    Math.max(p.leftFootGoals, p.rightFootGoals),
  );
  return {
    'Free-kicks': pct(p.freeKickGoals, p.goals),
    Headers: pct(p.headerGoals, p.goals),
    'Outside box': pct(p.outsideBoxGoals, p.goals),
    'Open play': pct(p.goals - p.penaltyGoals, p.goals),
    'Two-footed': footBalance,
  };
}

export function FingerprintRadar() {
  const data = useMemo(() => {
    const m = fingerprint(messi);
    const r = fingerprint(ronaldo);
    return (Object.keys(m) as (keyof typeof m)[]).map((axis) => ({
      axis,
      messi: +m[axis].toFixed(1),
      ronaldo: +r[axis].toFixed(1),
    }));
  }, []);

  return (
    <ChartFrame
      title="Style fingerprint"
      subtitle="Share of goals by type (% of career goals) + two-footedness"
      tag="career"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke={CHART_COLORS.grid} />
            <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 'auto']}
              tick={{ fontSize: 9, fill: CHART_COLORS.axis }}
              stroke={CHART_COLORS.grid}
            />
            <Radar name="Messi" dataKey="messi" stroke={CHART_COLORS.messi} fill={CHART_COLORS.messi} fillOpacity={0.28} />
            <Radar name="Ronaldo" dataKey="ronaldo" stroke={CHART_COLORS.ronaldo} fill={CHART_COLORS.ronaldo} fillOpacity={0.28} />
            <Tooltip content={<DarkTooltip formatter={(v) => `${v.toFixed(1)}%`} />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
