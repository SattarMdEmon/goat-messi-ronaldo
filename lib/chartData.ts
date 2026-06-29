// lib/chartData.ts
// ---------------------------------------------------------------------------
// Shapes the windowed season data into Recharts-ready, axis-merged series.
// Every chart re-axes (X = year | age) and clips to the active range by reading
// from these helpers, so one filter change re-draws them all consistently.
// ---------------------------------------------------------------------------

import { messi, ronaldo } from '@/data/players';
import { deriveRates } from '@/data/derived';
import {
  aggregateWindow,
  cumulativeSeries,
  rowAxisValue,
  type Axis,
  type CumulativeMetric,
  type Range,
} from '@/lib/window';

/** A per-period point with both players' values for a chosen metric family. */
export interface PeriodPoint {
  axisValue: number;
  messiGoals: number;
  ronaldoGoals: number;
  messiAssists: number;
  ronaldoAssists: number;
  messiContrib: number;
  ronaldoContrib: number;
  messiGoals90: number | null;
  ronaldoGoals90: number | null;
  messiGa90: number | null;
  ronaldoGa90: number | null;
  messiGe90: number | null;
  ronaldoGe90: number | null;
}

/** Sum a player's rows per axis bucket (collapsing split-club seasons). */
function bucketRows(
  player: typeof messi,
  axis: Axis,
  range: Range,
): Map<number, { goals: number; assists: number; minutes: number }> {
  const w = aggregateWindow(player, axis, range);
  const map = new Map<number, { goals: number; assists: number; minutes: number }>();
  for (const row of w.rows) {
    const k = rowAxisValue(row, axis);
    const cur = map.get(k) ?? { goals: 0, assists: 0, minutes: 0 };
    cur.goals += row.goals;
    cur.assists += row.assists;
    cur.minutes += row.minutes;
    map.set(k, cur);
  }
  return map;
}

/** Merged per-period series across the union of both players' axis buckets. */
export function periodSeries(axis: Axis, range: Range): PeriodPoint[] {
  const m = bucketRows(messi, axis, range);
  const r = bucketRows(ronaldo, axis, range);
  const keys = [...new Set([...m.keys(), ...r.keys()])].sort((a, b) => a - b);

  return keys.map((axisValue) => {
    const mv = m.get(axisValue);
    const rv = r.get(axisValue);
    const md = mv ? deriveRates({ goals: mv.goals, assists: mv.assists, minutes: mv.minutes }) : null;
    const rd = rv ? deriveRates({ goals: rv.goals, assists: rv.assists, minutes: rv.minutes }) : null;
    return {
      axisValue,
      messiGoals: mv?.goals ?? 0,
      ronaldoGoals: rv?.goals ?? 0,
      messiAssists: mv?.assists ?? 0,
      ronaldoAssists: rv?.assists ?? 0,
      messiContrib: md?.contributions ?? 0,
      ronaldoContrib: rd?.contributions ?? 0,
      messiGoals90: md?.goalsPer90 ?? null,
      ronaldoGoals90: rd?.goalsPer90 ?? null,
      messiGa90: md?.contributionsPer90 ?? null,
      ronaldoGa90: rd?.contributionsPer90 ?? null,
      messiGe90: md?.goalEquivalentsPer90 ?? null,
      ronaldoGe90: rd?.goalEquivalentsPer90 ?? null,
    };
  });
}

export interface CumulativePoint {
  axisValue: number;
  messi: number;
  ronaldo: number;
}

/**
 * Merged cumulative ("racing") series for a metric. Where a player has no
 * bucket at an axis value, their running total carries forward (flat line)
 * instead of dropping — the definitive "at age N, who had more" view.
 */
export function cumulativeMerged(
  axis: Axis,
  range: Range,
  metric: CumulativeMetric,
): CumulativePoint[] {
  const mCum = new Map(
    cumulativeSeries(aggregateWindow(messi, axis, range), metric).map((p) => [
      p.axisValue,
      p.cumulative,
    ]),
  );
  const rCum = new Map(
    cumulativeSeries(aggregateWindow(ronaldo, axis, range), metric).map((p) => [
      p.axisValue,
      p.cumulative,
    ]),
  );
  const keys = [...new Set([...mCum.keys(), ...rCum.keys()])].sort((a, b) => a - b);

  let mLast = 0;
  let rLast = 0;
  return keys.map((axisValue) => {
    if (mCum.has(axisValue)) mLast = mCum.get(axisValue)!;
    if (rCum.has(axisValue)) rLast = rCum.get(axisValue)!;
    return { axisValue, messi: mLast, ronaldo: rLast };
  });
}

/** X-axis label for the active axis. */
export const axisLabel = (axis: Axis) => (axis === 'year' ? 'Season (start year)' : 'Age');
