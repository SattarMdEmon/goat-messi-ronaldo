'use client';

// components/dashboard/StatTile.tsx
// A single head-to-head stat, window-aware or career-tagged. Big animated
// counters, leader highlighted in their accent. Reads the metric registry so a
// tile is just a metric id.

import { useMemo } from 'react';
import { messi, ronaldo } from '@/data/players';
import { METRICS, resolveMetric, type Metric } from '@/lib/metrics';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { cx, dec, int, leaderOf } from '@/lib/format';
import { Counter } from '@/components/ui/Counter';

const BY_ID = new Map(METRICS.map((m) => [m.id, m]));

export function StatTile({ metricId }: { metricId: string }) {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const metric = BY_ID.get(metricId) as Metric;

  const row = useMemo(() => {
    const windows = {
      messi: aggregateWindow(messi, axis, range),
      ronaldo: aggregateWindow(ronaldo, axis, range),
    };
    return resolveMetric(metric, { messi, ronaldo }, windows, true);
  }, [metric, axis, range]);

  const leader = leaderOf(row.messi, row.ronaldo, metric.higherWins ?? true);
  const isLive = metric.windowAware && !!metric.window;
  const digits = metric.digits ?? 0;
  const fmt = (v: number | null) => (digits ? dec(v, digits) : int(v));

  return (
    <div className="rounded-xl border border-line bg-bg-card p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] text-ink-dim">{metric.label}</span>
        <span
          className={cx(
            'rounded px-1 py-0.5 text-[9px] font-medium',
            isLive ? 'bg-messi/15 text-messi' : 'bg-line text-ink-faint',
          )}
        >
          {isLive ? 'live' : 'career'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Counter
            value={row.messi}
            digits={digits}
            className={cx(
              'tabular font-display text-2xl',
              leader === 'messi' ? 'text-messi' : 'text-ink-dim',
            )}
          />
        </div>
        <div className="text-right">
          <Counter
            value={row.ronaldo}
            digits={digits}
            className={cx(
              'tabular font-display text-2xl',
              leader === 'ronaldo' ? 'text-ronaldo' : 'text-ink-dim',
            )}
          />
        </div>
      </div>
      <p className="sr-only">
        {metric.label}: Messi {fmt(row.messi)}, Ronaldo {fmt(row.ronaldo)}
      </p>
    </div>
  );
}
