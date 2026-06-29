// lib/window.ts
// ---------------------------------------------------------------------------
// Windowed aggregation over a player's season rows. Given an axis (year | age)
// and an inclusive [min, max] range, sum the matching seasons and derive the
// same rate set used at career level (data/derived.ts). This is the engine the
// filter bar drives — every window-aware stat and time-series chart reads it.
// ---------------------------------------------------------------------------

import { deriveRates, type DerivedRates } from '@/data/derived';
import type { PlayerBase, SeasonRow } from '@/data/players';

export type Axis = 'year' | 'age';
export type Range = [number, number];

/**
 * Parse the START year from a season string. Handles both club seasons
 * ("2011-12" -> 2011) and single-year rows ("2025" -> 2025).
 */
export const seasonStartYear = (s: string): number => parseInt(s.slice(0, 4), 10);

/** The axis value a row is bucketed by, for the active axis. */
export function rowAxisValue(row: SeasonRow, axis: Axis): number {
  return axis === 'year' ? seasonStartYear(row.season) : row.ageAtSeasonEnd;
}

export interface WindowResult {
  axis: Axis;
  range: Range;
  /** Rows inside the window, sorted ascending by the active axis value. */
  rows: SeasonRow[];
  /** Number of distinct axis buckets covered (seasons/ages). */
  seasonCount: number;
  /** Summed counts + the shared derived rate set. */
  derived: DerivedRates;
  /** Windowed appearances, only when EVERY included row carries the field. */
  appearances: number | null;
  /** Calendar year span of the window, e.g. for age-mode annotations. */
  yearSpan: [number, number] | null;
}

/**
 * Filter a player's seasons to those whose axis value is within [range] and
 * aggregate them. Penalties/appearances are not per-season in the seed, so
 * nonPenaltyGoals is left null for windows and appearances only surfaces when
 * present on every included row (no guessing).
 */
export function aggregateWindow(
  player: PlayerBase,
  axis: Axis,
  range: Range,
): WindowResult {
  const [min, max] = range;

  const rows = player.seasons
    .filter((row) => {
      const v = rowAxisValue(row, axis);
      return v >= min && v <= max;
    })
    .sort((a, b) => rowAxisValue(a, axis) - rowAxisValue(b, axis));

  let goals = 0;
  let assists = 0;
  let minutes = 0;
  let appsSum = 0;
  let everyRowHasApps = rows.length > 0;

  for (const row of rows) {
    goals += row.goals;
    assists += row.assists;
    minutes += row.minutes;
    if (typeof row.appearances === 'number') appsSum += row.appearances;
    else everyRowHasApps = false;
  }

  const derived = deriveRates({ goals, assists, minutes });

  // Distinct axis buckets (Ronaldo's two 2022-23 rows collapse to one bucket).
  const seasonCount = new Set(rows.map((r) => rowAxisValue(r, axis))).size;

  // Calendar-year span is always available via the season string.
  const yearSpan: [number, number] | null = rows.length
    ? [
        Math.min(...rows.map((r) => seasonStartYear(r.season))),
        Math.max(...rows.map((r) => seasonStartYear(r.season))),
      ]
    : null;

  return {
    axis,
    range,
    rows,
    seasonCount,
    derived,
    appearances: everyRowHasApps ? appsSum : null,
    yearSpan,
  };
}

/**
 * Bounds of the available data for an axis across the given players, used to
 * derive slider min/max instead of hardcoding.
 */
export function axisBounds(players: PlayerBase[], axis: Axis): Range {
  const values = players.flatMap((p) =>
    p.seasons.map((r) => rowAxisValue(r, axis)),
  );
  return [Math.min(...values), Math.max(...values)];
}

/**
 * Cumulative running total over a window's rows for a chosen metric, bucketed
 * by axis value (summing rows that share a bucket — e.g. Ronaldo's split
 * 2022-23). Returns one point per bucket with the running sum, for the
 * cumulative "who had more at age N" chart.
 */
export type CumulativeMetric = 'goals' | 'assists' | 'contributions' | 'goalEquivalents';

export interface CumulativePoint {
  axisValue: number;
  value: number; // per-bucket value
  cumulative: number; // running total up to and including this bucket
}

function bucketValue(row: SeasonRow, metric: CumulativeMetric): number {
  switch (metric) {
    case 'goals':
      return row.goals;
    case 'assists':
      return row.assists;
    case 'contributions':
      return row.goals + row.assists;
    case 'goalEquivalents':
      // reuse the same weighted formula as derived.ts via deriveRates
      return deriveRates({ goals: row.goals, assists: row.assists, minutes: 0 })
        .goalEquivalents;
  }
}

export function cumulativeSeries(
  result: WindowResult,
  metric: CumulativeMetric,
): CumulativePoint[] {
  // Collapse rows sharing an axis bucket, then accumulate.
  const byBucket = new Map<number, number>();
  for (const row of result.rows) {
    const k = rowAxisValue(row, result.axis);
    byBucket.set(k, (byBucket.get(k) ?? 0) + bucketValue(row, metric));
  }
  const buckets = [...byBucket.entries()].sort((a, b) => a[0] - b[0]);
  let running = 0;
  return buckets.map(([axisValue, value]) => {
    running += value;
    return { axisValue, value, cumulative: running };
  });
}
