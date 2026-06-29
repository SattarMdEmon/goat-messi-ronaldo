'use client';

// components/lens/AdjustTheLens.tsx
// The interactive finale. Weight what matters across seven categories; the
// composite verdict, a morphing split-bar centerpiece, and an exportable
// verdict card update live. The lens is encoded in the URL so a shared link
// reproduces it exactly, and the card exports to PNG via html-to-image.

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { messi, ronaldo } from '@/data/players';
import {
  CATEGORIES,
  LENS_PRESETS,
  computeScores,
  type CategoryId,
} from '@/lib/scoring';
import { useLens } from '@/store/useLens';
import {
  buildShareUrl,
  exportNodeAsPng,
  readUrlWeights,
  syncUrl,
} from '@/lib/share';
import { cx, dec } from '@/lib/format';

export function AdjustTheLens() {
  const weights = useLens((s) => s.weights);
  const setWeight = useLens((s) => s.setWeight);
  const setWeights = useLens((s) => s.setWeights);
  const reset = useLens((s) => s.reset);

  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [mathOpen, setMathOpen] = useState(false);

  // Init from URL once on mount, then keep the URL in sync with changes.
  useEffect(() => {
    const fromUrl = readUrlWeights();
    if (fromUrl) setWeights(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    syncUrl(weights);
  }, [weights]);

  const result = useMemo(() => computeScores(weights), [weights]);
  const mPct = result.compositeMessi * 100;
  const rPct = result.compositeRonaldo * 100;
  const leader = result.leader;
  const leaderName =
    leader === 'tie' ? 'Dead heat' : leader === 'messi' ? messi.name : ronaldo.name;
  const leaderColor =
    leader === 'ronaldo' ? ronaldo.accentColor : messi.accentColor;

  const applyPreset = (name: string) => {
    const preset = LENS_PRESETS[name];
    const next = { ...weights };
    for (const c of CATEGORIES) next[c.id] = preset[c.id] ?? 0;
    setWeights(next);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(weights));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard may be blocked; ignore */
    }
  };

  const exportCard = async () => {
    if (cardRef.current) await exportNodeAsPng(cardRef.current);
  };

  return (
    <section id="lens" className="relative z-10 w-full bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-20">
        <header className="mb-8 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-ink-faint">
            The finale
          </p>
          <h2 className="font-display mt-2 text-4xl font-bold tracking-tight md:text-5xl">
            Adjust the Lens
          </h2>
          <p className="mt-3 text-ink-dim">
            There is no single answer — only the one your values produce. Weight
            what matters.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* Sliders */}
          <div>
            <div className="mb-4 flex flex-wrap gap-2">
              {Object.keys(LENS_PRESETS).map((name) => (
                <button
                  key={name}
                  onClick={() => applyPreset(name)}
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-dim transition-colors hover:border-ink hover:text-ink"
                >
                  {name}
                </button>
              ))}
              <button
                onClick={reset}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-faint transition-colors hover:border-ink hover:text-ink"
              >
                Reset
              </button>
            </div>

            <div className="space-y-4">
              {CATEGORIES.map((c) => (
                <Slider
                  key={c.id}
                  id={c.id}
                  label={c.label}
                  blurb={c.blurb}
                  value={weights[c.id]}
                  onChange={(v) => setWeight(c.id, v)}
                />
              ))}
            </div>
          </div>

          {/* Verdict card + centerpiece */}
          <div>
            <div
              ref={cardRef}
              className="rounded-2xl border border-line bg-bg-card p-6"
            >
              <div className="mb-1 flex items-center justify-between text-xs uppercase tracking-wide text-ink-faint">
                <span>GOAT · Your verdict</span>
                <span className="tabular">3 assists = 1 goal</span>
              </div>

              <p className="font-display mt-2 text-3xl font-bold" style={{ color: leaderColor }}>
                {leaderName}
                {leader !== 'tie' && (
                  <span className="ml-2 align-middle text-base text-ink-dim">
                    leads {dec(Math.max(mPct, rPct), 1)}–{dec(Math.min(mPct, rPct), 1)}
                  </span>
                )}
              </p>

              {/* Morphing split-bar centerpiece */}
              <div className="mt-5">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-messi">{messi.name}</span>
                  <span className="text-ronaldo">{ronaldo.name}</span>
                </div>
                <div className="flex h-7 overflow-hidden rounded-full border border-line bg-line">
                  <motion.div
                    className="flex items-center justify-start bg-messi pl-3 text-xs font-bold text-bg"
                    animate={{ width: `${mPct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                  >
                    {mPct >= 18 && `${dec(mPct, 1)}%`}
                  </motion.div>
                  <motion.div
                    className="flex items-center justify-end bg-ronaldo pr-3 text-xs font-bold text-bg"
                    animate={{ width: `${rPct}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                  >
                    {rPct >= 18 && `${dec(rPct, 1)}%`}
                  </motion.div>
                </div>
              </div>

              {/* Lens summary chips */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const w = result.breakdown.find((b) => b.id === c.id)!;
                  return (
                    <span
                      key={c.id}
                      className="tabular rounded bg-bg-elev px-2 py-1 text-[10px] text-ink-dim"
                    >
                      {c.label} {Math.round(w.normalizedWeight * 100)}%
                    </span>
                  );
                })}
              </div>

              <p className="mt-4 text-[10px] text-ink-faint">
                goatdebate · weighted composite of seven dimensions · data is
                modelled, see site footer
              </p>
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={exportCard}
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
              >
                Download verdict card
              </button>
              <button
                onClick={copyLink}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-dim transition-colors hover:border-ink hover:text-ink"
              >
                {copied ? 'Link copied ✓' : 'Copy share link'}
              </button>
              <button
                onClick={() => setMathOpen((o) => !o)}
                aria-expanded={mathOpen}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-dim transition-colors hover:border-ink hover:text-ink"
              >
                {mathOpen ? 'Hide the math' : 'Show the math'}
              </button>
            </div>

            {mathOpen && <MathTable result={result} />}
          </div>
        </div>
      </div>
    </section>
  );
}

function Slider({
  id,
  label,
  blurb,
  value,
  onChange,
}: {
  id: CategoryId;
  label: string;
  blurb: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={`lens-${id}`} className="text-sm font-medium text-ink">
          {label}
        </label>
        <span className="tabular text-xs text-ink-dim">{value}</span>
      </div>
      <input
        id={`lens-${id}`}
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={`lens-${id}-desc`}
        className="mt-1 w-full accent-ink"
      />
      <p id={`lens-${id}-desc`} className="mt-0.5 text-[11px] text-ink-faint">
        {blurb}
      </p>
    </div>
  );
}

function MathTable({ result }: { result: ReturnType<typeof computeScores> }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-line bg-bg-elev text-left text-ink-dim">
            <th className="px-3 py-2 font-semibold">Category</th>
            <th className="px-3 py-2 text-right font-semibold">Messi</th>
            <th className="px-3 py-2 text-right font-semibold">Ronaldo</th>
            <th className="px-3 py-2 text-right font-semibold">Weight</th>
            <th className="px-3 py-2 text-right font-semibold">→ M / R</th>
          </tr>
        </thead>
        <tbody>
          {result.breakdown.map((b) => (
            <tr key={b.id} className="border-b border-line/60 last:border-0">
              <th scope="row" className="px-3 py-1.5 text-left font-normal text-ink">
                {b.label}
              </th>
              <td className="tabular px-3 py-1.5 text-right text-ink-dim">{dec(b.rawMessi, 1)}</td>
              <td className="tabular px-3 py-1.5 text-right text-ink-dim">{dec(b.rawRonaldo, 1)}</td>
              <td className="tabular px-3 py-1.5 text-right text-ink-dim">{Math.round(b.normalizedWeight * 100)}%</td>
              <td className="tabular px-3 py-1.5 text-right">
                <span className="text-messi">{dec(b.normalizedWeight * b.shareMessi * 100, 1)}</span>
                {' / '}
                <span className="text-ronaldo">{dec(b.normalizedWeight * b.shareRonaldo * 100, 1)}</span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line bg-bg-elev font-semibold">
            <td className="px-3 py-2">Composite</td>
            <td colSpan={2} />
            <td />
            <td className="tabular px-3 py-2 text-right">
              <span className="text-messi">{dec(result.compositeMessi * 100, 1)}</span>
              {' / '}
              <span className="text-ronaldo">{dec(result.compositeRonaldo * 100, 1)}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
