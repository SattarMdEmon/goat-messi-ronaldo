'use client';

// canvas/scenes/EfficiencyScene.tsx
// Dimension 02 — Efficiency. The same goal-particles renormalize into slim
// columns whose HEIGHT encodes goals-per-90. Volume gives way to density.

import { messi, ronaldo } from '@/data/players';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { COLORS } from '@/canvas/lib3d';
import { InstancedGoals } from './InstancedGoals';

function barHeight(per90: number | null): number {
  return Math.max(0.6, (per90 ?? 0) * 5.5);
}

export function EfficiencyScene({ frozen }: { frozen?: boolean }) {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const wm = aggregateWindow(messi, axis, range).derived;
  const wr = aggregateWindow(ronaldo, axis, range).derived;

  return (
    <group>
      <InstancedGoals count={wm.goals} color={COLORS.messiHex} sign={-1} seed={11} density={1} barHeight={barHeight(wm.goalsPer90)} frozen={frozen} />
      <InstancedGoals count={wr.goals} color={COLORS.ronaldoHex} sign={1} seed={97} density={1} barHeight={barHeight(wr.goalsPer90)} frozen={frozen} />
    </group>
  );
}
