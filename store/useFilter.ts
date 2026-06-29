// store/useFilter.ts
// ---------------------------------------------------------------------------
// The single source of truth for the time-window filter. Charts, the dashboard,
// the /data tables and the 3D scenes all read from here, so one filter change
// re-slices the entire site. Axis bounds are DERIVED from the data, not
// hardcoded, so extending players.ts automatically widens the sliders.
// ---------------------------------------------------------------------------

import { create } from 'zustand';
import { PLAYERS } from '@/data/players';
import { axisBounds, type Axis, type Range } from '@/lib/window';

export const YEAR_BOUNDS: Range = axisBounds(PLAYERS, 'year'); // [2002, 2026]
export const AGE_BOUNDS: Range = axisBounds(PLAYERS, 'age'); // [17, 41]

export function boundsFor(axis: Axis): Range {
  return axis === 'year' ? YEAR_BOUNDS : AGE_BOUNDS;
}

/** Clamp a range to the axis bounds and keep [min, max] ordered. */
export function clampRange(axis: Axis, range: Range): Range {
  const [lo, hi] = boundsFor(axis);
  let [a, b] = range;
  a = Math.min(Math.max(a, lo), hi);
  b = Math.min(Math.max(b, lo), hi);
  if (a > b) [a, b] = [b, a];
  return [a, b];
}

export interface FilterState {
  axis: Axis;
  range: Range;
  /** True when the current range spans the full axis bounds. */
  isFullRange: () => boolean;
  /** Switch axis; range resets to that axis's full bounds. */
  setAxis: (axis: Axis) => void;
  setRange: (range: Range) => void;
  /** Reset to full range for the current axis. */
  reset: () => void;
}

export const useFilter = create<FilterState>((set, get) => ({
  axis: 'year',
  range: YEAR_BOUNDS,
  isFullRange: () => {
    const { axis, range } = get();
    const [lo, hi] = boundsFor(axis);
    return range[0] === lo && range[1] === hi;
  },
  setAxis: (axis) => set({ axis, range: boundsFor(axis) }),
  setRange: (range) => set((s) => ({ range: clampRange(s.axis, range) })),
  reset: () => set((s) => ({ range: boundsFor(s.axis) })),
}));
