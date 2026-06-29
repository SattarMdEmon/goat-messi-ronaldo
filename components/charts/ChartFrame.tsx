'use client';

// components/charts/ChartFrame.tsx
// Shared card wrapper + dark tooltip for every Recharts view, so the dashboard
// reads as one consistent system.

import type { ReactNode } from 'react';
import { cx } from '@/lib/format';

export function ChartFrame({
  title,
  subtitle,
  tag,
  controls,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  tag?: 'live' | 'career';
  controls?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        'rounded-2xl border border-line bg-bg-card p-4 md:p-5',
        className,
      )}
    >
      <header className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg font-semibold">{title}</h3>
            {tag && (
              <span
                className={cx(
                  'rounded px-1.5 py-0.5 text-[10px] font-medium',
                  tag === 'live'
                    ? 'bg-messi/15 text-messi'
                    : 'bg-line text-ink-faint',
                )}
              >
                {tag === 'live' ? 'live · filtered' : 'career'}
              </span>
            )}
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-ink-dim">{subtitle}</p>}
        </div>
        {controls && <div className="flex flex-wrap gap-1.5">{controls}</div>}
      </header>
      {children}
    </section>
  );
}

/** A small segmented toggle used inside chart headers. */
export function ChartToggle<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="flex rounded-full border border-line bg-bg-elev p-0.5 text-[11px]"
    >
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-full px-2.5 py-1 font-medium transition-colors',
            value === o.value ? 'bg-ink text-bg' : 'text-ink-dim hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Recharts custom tooltip styled for the dark theme. */
export function DarkTooltip({
  active,
  payload,
  label,
  labelPrefix = '',
  formatter,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; dataKey?: string }[];
  label?: string | number;
  labelPrefix?: string;
  formatter?: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-bg-elev/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="mb-1 font-medium text-ink-dim">
        {labelPrefix}
        {label}
      </p>
      {payload.map((p, i) => (
        <p key={i} className="tabular flex items-center gap-2" style={{ color: p.color }}>
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-semibold">{formatter ? formatter(p.value ?? 0) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

export const CHART_COLORS = {
  messi: '#4cc9f0',
  ronaldo: '#f72585',
  grid: '#232734',
  axis: '#5b6473',
} as const;
