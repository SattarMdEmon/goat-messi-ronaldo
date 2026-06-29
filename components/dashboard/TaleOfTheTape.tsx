'use client';

// components/dashboard/TaleOfTheTape.tsx
// The centerpiece head-to-head table. Each metric is a row with both values, a
// mini bar showing who leads (glowing in the leader's accent), and a tag
// marking window-aware ("live") vs career-only rows. Window-aware rows recompute
// from the global filter.

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { messi, ronaldo } from '@/data/players';
import {
  METRICS,
  resolveMetric,
  type Metric,
  type MetricRow,
} from '@/lib/metrics';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { cx, dec, int, leaderOf, type PlayerId } from '@/lib/format';
import { Counter } from '@/components/ui/Counter';

// A curated, story-first selection for the dashboard (the full set lives at /data).
const FEATURED: string[] = [
  'goals',
  'assists',
  'contributions',
  'goalEquivalents',
  'goalsPer90',
  'gaPer90',
  'minutesPerGoal',
  'uclGoals',
  'intlGoals',
  'opponentAdjusted',
  'ballonDor',
  'totalTrophies',
];

export function TaleOfTheTape() {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);

  const windows = useMemo(
    () => ({
      messi: aggregateWindow(messi, axis, range),
      ronaldo: aggregateWindow(ronaldo, axis, range),
    }),
    [axis, range],
  );

  const rows = useMemo(() => {
    const players = { messi, ronaldo };
    const byId = new Map(METRICS.map((m) => [m.id, m]));
    return FEATURED.map((id) =>
      resolveMetric(byId.get(id) as Metric, players, windows, true),
    );
  }, [windows]);

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16">
      <header className="mb-6 text-center">
        <h2 className="font-display text-4xl font-bold tracking-tight">
          Tale of the Tape
        </h2>
        <p className="mt-2 text-sm text-ink-dim">
          <span className="text-messi">live</span> rows re-slice with the filter;{' '}
          <span className="text-ink-faint">career</span> rows are full-career.
        </p>
      </header>

      <div className="overflow-hidden rounded-2xl border border-line bg-bg-card">
        {rows.map((row) => (
          <TapeRow key={row.metric.id} row={row} />
        ))}
      </div>
    </section>
  );
}

function format(row: MetricRow, who: 'messi' | 'ronaldo') {
  const v = row[who];
  const digits = row.metric.digits ?? 0;
  return { value: v, digits, text: digits ? dec(v, digits) : int(v) };
}

function TapeRow({ row }: { row: MetricRow }) {
  const leader: PlayerId | 'tie' = leaderOf(
    row.messi,
    row.ronaldo,
    row.metric.higherWins ?? true,
  );
  const m = format(row, 'messi');
  const r = format(row, 'ronaldo');
  const a = row.messi ?? 0;
  const b = row.ronaldo ?? 0;
  const total = a + b;
  const mPct = total > 0 ? (a / total) * 100 : 50;
  const isLive = row.metric.windowAware && !!row.metric.window;

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-line/60 px-4 py-3 last:border-0 md:gap-6 md:px-6">
      {/* Messi value */}
      <div className="text-right">
        <span
          className={cx(
            'tabular font-display text-2xl md:text-3xl',
            leader === 'messi' ? 'text-messi' : 'text-ink-dim',
          )}
          style={
            leader === 'messi'
              ? { textShadow: '0 0 22px rgba(76,201,240,0.45)' }
              : undefined
          }
        >
          <Counter value={m.value} digits={m.digits} />
        </span>
      </div>

      {/* Label + bar */}
      <div className="min-w-[8rem] text-center md:min-w-[12rem]">
        <div className="flex items-center justify-center gap-1.5 text-xs text-ink-dim">
          <span>{row.metric.label}</span>
          <span
            className={cx(
              'rounded px-1 py-0.5 text-[9px] font-medium',
              isLive
                ? 'bg-messi/15 text-messi'
                : 'bg-line text-ink-faint',
            )}
          >
            {isLive ? 'live' : 'career'}
          </span>
        </div>
        <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-line">
          <AnimatePresence initial={false}>
            <motion.div
              key="m"
              className="h-full bg-messi"
              animate={{ width: `${mPct}%`, opacity: leader === 'ronaldo' ? 0.35 : 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </AnimatePresence>
          <motion.div
            className="h-full bg-ronaldo"
            animate={{ width: `${100 - mPct}%`, opacity: leader === 'messi' ? 0.35 : 1 }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      {/* Ronaldo value */}
      <div className="text-left">
        <span
          className={cx(
            'tabular font-display text-2xl md:text-3xl',
            leader === 'ronaldo' ? 'text-ronaldo' : 'text-ink-dim',
          )}
          style={
            leader === 'ronaldo'
              ? { textShadow: '0 0 22px rgba(247,37,133,0.45)' }
              : undefined
          }
        >
          <Counter value={r.value} digits={r.digits} />
        </span>
      </div>
    </div>
  );
}
