'use client';

// components/filter/FilterBar.tsx
// Sticky filter bar — the centerpiece control. Axis toggle (Year | Age),
// dual-thumb range slider over the active axis, quick presets, and a live
// readout of what's being shown. Drives the global useFilter store, so every
// window-aware view across the site re-slices when this changes.

import { useMemo } from 'react';
import { messi, ronaldo } from '@/data/players';
import { aggregateWindow, type Axis, type Range } from '@/lib/window';
import {
  AGE_BOUNDS,
  YEAR_BOUNDS,
  boundsFor,
  useFilter,
} from '@/store/useFilter';
import { cx } from '@/lib/format';
import { DualRange } from './DualRange';

interface Preset {
  label: string;
  range: Range;
}

const YEAR_PRESETS: Preset[] = [
  { label: 'Full career', range: YEAR_BOUNDS },
  { label: 'Peak 2008–2018', range: [2008, 2018] },
  { label: 'Last 5 years', range: [2022, YEAR_BOUNDS[1]] },
];

const AGE_PRESETS: Preset[] = [
  { label: 'Full career', range: AGE_BOUNDS },
  { label: 'Under 25', range: [AGE_BOUNDS[0], 24] },
  { label: 'Prime 24–30', range: [24, 30] },
  { label: '30+', range: [30, AGE_BOUNDS[1]] },
];

function rangesEqual(a: Range, b: Range): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

export function FilterBar() {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const setAxis = useFilter((s) => s.setAxis);
  const setRange = useFilter((s) => s.setRange);

  const presets = axis === 'year' ? YEAR_PRESETS : AGE_PRESETS;
  const unitLabel = axis === 'year' ? 'years' : 'ages';

  // Per-player season counts + (in age mode) the calendar years each spanned.
  const readout = useMemo(() => {
    const wm = aggregateWindow(messi, axis, range);
    const wr = aggregateWindow(ronaldo, axis, range);
    return { wm, wr };
  }, [axis, range]);

  const { wm, wr } = readout;
  const sameCount = wm.seasonCount === wr.seasonCount;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:gap-6">
        {/* Axis toggle */}
        <div
          role="radiogroup"
          aria-label="Compare by axis"
          className="flex shrink-0 rounded-full border border-line bg-bg-elev p-1 text-sm"
        >
          {(['year', 'age'] as Axis[]).map((a) => (
            <button
              key={a}
              role="radio"
              aria-checked={axis === a}
              onClick={() => setAxis(a)}
              className={cx(
                'rounded-full px-4 py-1.5 font-medium transition-colors',
                axis === a
                  ? 'bg-ink text-bg'
                  : 'text-ink-dim hover:text-ink',
              )}
            >
              {a === 'year' ? 'By Year' : 'By Age'}
            </button>
          ))}
        </div>

        {/* Slider + ticks */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className="tabular w-10 text-right text-sm text-ink-dim">
              {range[0]}
            </span>
            <DualRange
              label={axis === 'year' ? 'Year range' : 'Age range'}
              min={boundsFor(axis)[0]}
              max={boundsFor(axis)[1]}
              value={range}
              onChange={setRange}
            />
            <span className="tabular w-10 text-sm text-ink-dim">{range[1]}</span>
          </div>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => {
            const active = rangesEqual(range, p.range);
            return (
              <button
                key={p.label}
                onClick={() => setRange(p.range)}
                aria-pressed={active}
                className={cx(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'border-ink bg-ink/10 text-ink'
                    : 'border-line text-ink-dim hover:border-ink-faint hover:text-ink',
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live readout */}
      <div className="mx-auto max-w-6xl px-4 pb-2">
        <p className="tabular text-xs text-ink-faint">
          Showing {unitLabel} <span className="text-ink-dim">{range[0]}–{range[1]}</span>
          {' · '}
          {sameCount ? (
            <>
              <span className="text-ink-dim">{wm.seasonCount}</span> seasons each
            </>
          ) : (
            <>
              Messi <span className="text-ink-dim">{wm.seasonCount}</span> ·
              Ronaldo <span className="text-ink-dim">{wr.seasonCount}</span> seasons
            </>
          )}
          {axis === 'age' && wm.yearSpan && wr.yearSpan && (
            <>
              {' · '}calendar: Messi{' '}
              <span className="text-messi">
                {wm.yearSpan[0]}–{wm.yearSpan[1]}
              </span>
              , Ronaldo{' '}
              <span className="text-ronaldo">
                {wr.yearSpan[0]}–{wr.yearSpan[1]}
              </span>
            </>
          )}
        </p>
      </div>
    </header>
  );
}
