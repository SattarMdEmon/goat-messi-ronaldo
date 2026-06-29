'use client';

// components/charts/OpponentDonut.tsx
// Opponent-tier distribution of goals, one donut per player, with the
// difficulty weights surfaced so the opponent-adjusted total is transparent.
// (goalsByOpponent is a reasoned modelling input — see players.ts header.)

import { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { OPPONENT_TIER_WEIGHTS } from '@/data/config';
import { messi, ronaldo, type PlayerBase } from '@/data/players';
import { opponentAdjustedGoals } from '@/lib/scoring';
import { dec, int } from '@/lib/format';
import { ChartFrame, DarkTooltip } from './ChartFrame';

const TIERS = ['elite', 'strong', 'mid', 'weak'] as const;
// opacity ramp: elite = solid, weak = faint, of the player's accent.
const OPACITY: Record<(typeof TIERS)[number], number> = {
  elite: 1,
  strong: 0.72,
  mid: 0.46,
  weak: 0.24,
};

function tierData(p: PlayerBase) {
  return TIERS.map((tier) => {
    const bucket = p.goalsByOpponent.find((b) => b.tier === tier);
    return { tier, goals: bucket?.goals ?? 0 };
  });
}

function Donut({ player }: { player: PlayerBase }) {
  const data = useMemo(() => tierData(player), [player]);
  const adjusted = opponentAdjustedGoals(player);
  const total = data.reduce((s, d) => s + d.goals, 0);

  return (
    <div className="flex flex-col items-center">
      <h4 className="mb-1 text-sm font-medium" style={{ color: player.accentColor }}>
        {player.name}
      </h4>
      <div className="h-44 w-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="goals"
              nameKey="tier"
              innerRadius="58%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive
              animationDuration={500}
            >
              {data.map((d) => (
                <Cell key={d.tier} fill={player.accentColor} fillOpacity={OPACITY[d.tier]} />
              ))}
            </Pie>
            <Tooltip
              content={
                <DarkTooltip formatter={(v) => `${int(v)} goals (${((v / total) * 100).toFixed(0)}%)`} />
              }
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <p className="tabular mt-1 text-center text-xs text-ink-dim">
        Opponent-adjusted:{' '}
        <span className="font-semibold" style={{ color: player.accentColor }}>
          {dec(adjusted, 1)}
        </span>
      </p>
    </div>
  );
}

export function OpponentDonut() {
  return (
    <ChartFrame
      title="Who they scored against"
      subtitle="Goals by opponent difficulty tier (modelled allocation)"
      tag="career"
    >
      <div className="grid grid-cols-2 gap-4">
        <Donut player={messi} />
        <Donut player={ronaldo} />
      </div>
      {/* weights legend — makes the opponent-adjusted math transparent */}
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[11px] text-ink-dim">
        {TIERS.map((tier) => (
          <span key={tier} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-ink" style={{ opacity: OPACITY[tier] }} />
            <span className="capitalize">{tier}</span>
            <span className="text-ink-faint">×{OPPONENT_TIER_WEIGHTS[tier]}</span>
          </span>
        ))}
      </div>
    </ChartFrame>
  );
}
