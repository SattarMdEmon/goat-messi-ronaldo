'use client';

// canvas/scenes/ScaleScene.tsx
// Dimension 01 — Volume. Every goal is one instanced particle (~hundreds each).
// Counts subscribe to the filter: the clouds shrink/grow as you window the data.

import { messi, ronaldo } from '@/data/players';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { COLORS } from '@/canvas/lib3d';
import { InstancedGoals } from './InstancedGoals';

export function ScaleScene({ frozen }: { frozen?: boolean }) {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const mGoals = aggregateWindow(messi, axis, range).derived.goals;
  const rGoals = aggregateWindow(ronaldo, axis, range).derived.goals;

  return (
    <group>
      <InstancedGoals count={mGoals} color={COLORS.messiHex} sign={-1} seed={11} density={0} barHeight={5} frozen={frozen} />
      <InstancedGoals count={rGoals} color={COLORS.ronaldoHex} sign={1} seed={97} density={0} barHeight={5} frozen={frozen} />
    </group>
  );
}
