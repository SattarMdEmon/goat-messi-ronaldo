'use client';

// app/data/page.tsx
// Accessible, sortable, filter-aware full data tables. This is the WebGL-free
// baseline: every metric on the site is reachable here as semantic HTML. The
// global filter applies — window-aware metrics recompute, career-only metrics
// stay full-career and are tagged.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { messi, ronaldo } from '@/data/players';
import {
  METRICS,
  METRIC_GROUPS,
  resolveMetric,
  type MetricGroup,
  type MetricRow,
} from '@/lib/metrics';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { cx, dec, int, leaderOf, type PlayerId } from '@/lib/format';
import { FilterBar } from '@/components/filter/FilterBar';
import { Footer } from '@/components/ui/Footer';

type SortKey = 'metric' | 'messi' | 'ronaldo' | 'margin';
type SortDir = 'asc' | 'desc';

function fmt(row: MetricRow, who: 'messi' | 'ronaldo'): string {
  const v = row[who];
  const digits = row.metric.digits;
  if (digits === undefined || digits === 0) return int(v);
  return dec(v, digits);
}

function rowLeader(row: MetricRow): PlayerId | 'tie' {
  return leaderOf(row.messi, row.ronaldo, row.metric.higherWins ?? true);
}

export default function DataPage() {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const [windowed, setWindowed] = useState(true);
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: 'metric',
    dir: 'asc',
  });

  const windows = useMemo(
    () => ({
      messi: aggregateWindow(messi, axis, range),
      ronaldo: aggregateWindow(ronaldo, axis, range),
    }),
    [axis, range],
  );

  const rowsByGroup = useMemo(() => {
    const players = { messi, ronaldo };
    const map = new Map<MetricGroup, MetricRow[]>();
    for (const g of METRIC_GROUPS) map.set(g, []);
    for (const m of METRICS) {
      const row = resolveMetric(m, players, windows, windowed);
      map.get(m.group)!.push(row);
    }
    // apply sort within each group
    const cmp = (a: MetricRow, b: MetricRow) => {
      let av: number, bv: number;
      if (sort.key === 'metric') {
        const r = a.metric.label.localeCompare(b.metric.label);
        return sort.dir === 'asc' ? r : -r;
      }
      if (sort.key === 'margin') {
        av = Math.abs((a.messi ?? 0) - (a.ronaldo ?? 0));
        bv = Math.abs((b.messi ?? 0) - (b.ronaldo ?? 0));
      } else {
        av = a[sort.key] ?? -Infinity;
        bv = b[sort.key] ?? -Infinity;
      }
      return sort.dir === 'asc' ? av - bv : bv - av;
    };
    for (const g of METRIC_GROUPS) map.get(g)!.sort(cmp);
    return map;
  }, [windows, windowed, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'metric' ? 'asc' : 'desc' },
    );

  return (
    <>
      <FilterBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight">
              Full data tables
            </h1>
            <p className="mt-1 text-sm text-ink-dim">
              Every metric, fully accessible. The filter above applies to{' '}
              <span className="text-ink">window-aware</span> rows; career-only
              rows are tagged.
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* windowed vs career toggle */}
            <div
              role="radiogroup"
              aria-label="Value mode for window-aware metrics"
              className="flex rounded-full border border-line bg-bg-elev p-1 text-xs"
            >
              {[
                { v: true, label: 'Windowed' },
                { v: false, label: 'Full career' },
              ].map((o) => (
                <button
                  key={o.label}
                  role="radio"
                  aria-checked={windowed === o.v}
                  onClick={() => setWindowed(o.v)}
                  className={cx(
                    'rounded-full px-3 py-1 font-medium transition-colors',
                    windowed === o.v
                      ? 'bg-ink text-bg'
                      : 'text-ink-dim hover:text-ink',
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <Link
              href="/"
              className="text-sm text-ink-dim underline-offset-4 hover:text-ink hover:underline"
            >
              ← Back to story
            </Link>
          </div>
        </div>

        {/* Player legend */}
        <div className="mb-6 flex gap-6 text-sm">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-messi" /> Lionel Messi
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-ronaldo" /> Cristiano
            Ronaldo
          </span>
        </div>

        {METRIC_GROUPS.map((group) => {
          const rows = rowsByGroup.get(group)!;
          return (
            <section key={group} className="mb-10">
              <h2 className="mb-2 font-display text-xl font-semibold text-ink-dim uppercase tracking-wide">
                {group}
              </h2>
              <div className="overflow-x-auto rounded-lg border border-line">
                <table className="w-full border-collapse text-sm">
                  <caption className="sr-only">
                    {group} metrics comparing Lionel Messi and Cristiano Ronaldo
                  </caption>
                  <thead>
                    <tr className="border-b border-line bg-bg-elev text-left">
                      <SortHeader
                        label="Metric"
                        active={sort.key === 'metric'}
                        dir={sort.dir}
                        onClick={() => toggleSort('metric')}
                        scope
                      />
                      <SortHeader
                        label="Messi"
                        active={sort.key === 'messi'}
                        dir={sort.dir}
                        onClick={() => toggleSort('messi')}
                        align="right"
                      />
                      <SortHeader
                        label="Ronaldo"
                        active={sort.key === 'ronaldo'}
                        dir={sort.dir}
                        onClick={() => toggleSort('ronaldo')}
                        align="right"
                      />
                      <SortHeader
                        label="Lead"
                        active={sort.key === 'margin'}
                        dir={sort.dir}
                        onClick={() => toggleSort('margin')}
                        align="center"
                      />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      const leader = rowLeader(row);
                      const isWindowed =
                        windowed && row.metric.windowAware && !!row.metric.window;
                      return (
                        <tr
                          key={row.metric.id}
                          className="border-b border-line/60 last:border-0 hover:bg-bg-elev/50"
                        >
                          <th
                            scope="row"
                            className="px-3 py-2 text-left font-normal"
                          >
                            <span className="text-ink">{row.metric.label}</span>{' '}
                            <Tag windowed={isWindowed} aware={row.metric.windowAware} />
                            {row.metric.note && (
                              <span className="block text-[11px] text-ink-faint">
                                {row.metric.note}
                              </span>
                            )}
                          </th>
                          <ValueCell
                            text={fmt(row, 'messi')}
                            lead={leader === 'messi'}
                            who="messi"
                          />
                          <ValueCell
                            text={fmt(row, 'ronaldo')}
                            lead={leader === 'ronaldo'}
                            who="ronaldo"
                          />
                          <td className="px-3 py-2 text-center">
                            <LeadBar row={row} leader={leader} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </main>
      <Footer />
    </>
  );
}

function SortHeader({
  label,
  active,
  dir,
  onClick,
  align = 'left',
  scope,
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: 'left' | 'right' | 'center';
  scope?: boolean;
}) {
  return (
    <th
      scope={scope ? 'col' : undefined}
      aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cx(
        'px-3 py-2 font-semibold text-ink-dim',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
      )}
    >
      <button
        onClick={onClick}
        className="inline-flex items-center gap-1 hover:text-ink"
      >
        {label}
        <span className="text-[10px] text-ink-faint">
          {active ? (dir === 'asc' ? '▲' : '▼') : '↕'}
        </span>
      </button>
    </th>
  );
}

function ValueCell({
  text,
  lead,
  who,
}: {
  text: string;
  lead: boolean;
  who: PlayerId;
}) {
  return (
    <td
      className={cx(
        'tabular px-3 py-2 text-right',
        lead ? 'font-semibold' : 'text-ink-dim',
      )}
      style={lead ? { color: `var(--${who})` } : undefined}
    >
      {text}
    </td>
  );
}

function Tag({ windowed, aware }: { windowed: boolean; aware: boolean }) {
  if (windowed)
    return (
      <span className="ml-1 rounded bg-messi/15 px-1.5 py-0.5 text-[10px] font-medium text-messi align-middle">
        live
      </span>
    );
  return (
    <span
      className="ml-1 rounded bg-line px-1.5 py-0.5 text-[10px] font-medium text-ink-faint align-middle"
      title={aware ? 'Window-aware, currently showing full career' : 'Career-only metric'}
    >
      career
    </span>
  );
}

/** Mini bar showing the head-to-head split for a row. */
function LeadBar({ row, leader }: { row: MetricRow; leader: PlayerId | 'tie' }) {
  const a = row.messi ?? 0;
  const b = row.ronaldo ?? 0;
  const total = a + b;
  const mPct = total > 0 ? (a / total) * 100 : 50;
  return (
    <div className="mx-auto flex h-2 w-24 overflow-hidden rounded-full bg-line">
      <div
        className="h-full bg-messi"
        style={{ width: `${mPct}%`, opacity: leader === 'ronaldo' ? 0.4 : 1 }}
      />
      <div
        className="h-full bg-ronaldo"
        style={{ width: `${100 - mPct}%`, opacity: leader === 'messi' ? 0.4 : 1 }}
      />
    </div>
  );
}
