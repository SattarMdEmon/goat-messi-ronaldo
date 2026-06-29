'use client';

// components/filter/DualRange.tsx
// Accessible dual-thumb range slider built from two native <input type="range">
// elements (full keyboard support + ARIA out of the box). The thumbs can't
// cross; the active segment between them is highlighted.

import { useCallback, useId } from 'react';
import { cx } from '@/lib/format';

interface DualRangeProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  /** Formats a value for the ARIA text + visible thumb tooltips. */
  format?: (n: number) => string;
  label: string;
}

export function DualRange({
  min,
  max,
  step = 1,
  value,
  onChange,
  format = (n) => String(n),
  label,
}: DualRangeProps) {
  const id = useId();
  const [lo, hi] = value;
  const span = max - min || 1;
  const loPct = ((lo - min) / span) * 100;
  const hiPct = ((hi - min) / span) * 100;

  const setLo = useCallback(
    (n: number) => onChange([Math.min(n, hi), hi]),
    [hi, onChange],
  );
  const setHi = useCallback(
    (n: number) => onChange([lo, Math.max(n, lo)]),
    [lo, onChange],
  );

  return (
    <div className="relative h-10 w-full select-none" aria-label={label}>
      {/* track */}
      <div className="absolute top-1/2 left-0 h-1.5 w-full -translate-y-1/2 rounded-full bg-line" />
      {/* active segment */}
      <div
        className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-messi to-ronaldo"
        style={{ left: `${loPct}%`, width: `${Math.max(0, hiPct - loPct)}%` }}
      />
      {/* low thumb */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={lo}
        aria-label={`${label} — start`}
        aria-valuetext={format(lo)}
        onChange={(e) => setLo(Number(e.target.value))}
        className={cx('dual-thumb', 'absolute inset-0 w-full')}
        style={{ zIndex: lo > max - (max - min) / 8 ? 5 : 3 }}
        id={`${id}-lo`}
      />
      {/* high thumb */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={hi}
        aria-label={`${label} — end`}
        aria-valuetext={format(hi)}
        onChange={(e) => setHi(Number(e.target.value))}
        className={cx('dual-thumb', 'absolute inset-0 w-full')}
        style={{ zIndex: 4 }}
        id={`${id}-hi`}
      />

      <style jsx>{`
        .dual-thumb {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          pointer-events: none;
          height: 100%;
          margin: 0;
        }
        .dual-thumb::-webkit-slider-thumb {
          -webkit-appearance: none;
          pointer-events: auto;
          height: 20px;
          width: 20px;
          border-radius: 9999px;
          background: var(--ink);
          border: 3px solid var(--bg);
          box-shadow: 0 0 0 1px var(--line), 0 2px 8px rgba(0, 0, 0, 0.6);
          cursor: pointer;
          transition: transform 0.12s ease;
        }
        .dual-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }
        .dual-thumb::-moz-range-thumb {
          pointer-events: auto;
          height: 20px;
          width: 20px;
          border-radius: 9999px;
          background: var(--ink);
          border: 3px solid var(--bg);
          box-shadow: 0 0 0 1px var(--line);
          cursor: pointer;
        }
        .dual-thumb:focus-visible::-webkit-slider-thumb {
          outline: 2px solid var(--ink);
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
}
