// lib/scoring.ts
// ---------------------------------------------------------------------------
// "Adjust the Lens" scoring. Each category produces a raw value per player;
// those are normalized to a 0..1 head-to-head SHARE (the two shares sum to 1),
// then a weighted composite = Σ(weight_c × share_c) is computed. Weights are
// normalized to sum to 1 before use, so the sliders can be any 0..100 values.
// ---------------------------------------------------------------------------

import { OPPONENT_TIER_WEIGHTS } from '@/data/config';
import { deriveCareer } from '@/data/derived';
import type { PlayerBase } from '@/data/players';
import { getPlayer } from '@/data/players';

export type CategoryId =
  | 'volume'
  | 'efficiency'
  | 'playmaking'
  | 'clutch'
  | 'honors'
  | 'longevity'
  | 'opponentAdjusted';

export interface CategoryDef {
  id: CategoryId;
  label: string;
  /** Short explanation surfaced in the "show the math" expander. */
  blurb: string;
  /** Whether this category can respond to the filter window (stretch goal). */
  windowable: boolean;
  /** Raw, pre-normalization value for a player (higher = better). */
  value: (p: PlayerBase) => number;
}

/** A reasoned, transparent honors index (surfaced in the math expander). */
export function honorsIndex(p: PlayerBase): number {
  return (
    p.ballonDor * 3 +
    p.goldenShoes * 2 +
    p.uclTitles * 2.5 +
    p.leagueTitles * 1 +
    p.majorIntlTrophies.length * 3 +
    p.totalTrophies * 0.5
  );
}

/** Σ(goals in tier × difficulty weight) — the opponent-adjusted goal score. */
export function opponentAdjustedGoals(p: PlayerBase): number {
  return p.goalsByOpponent.reduce(
    (sum, b) => sum + b.goals * OPPONENT_TIER_WEIGHTS[b.tier],
    0,
  );
}

/**
 * The seven lens categories. Order here is the order shown in the UI.
 * `windowable` marks which ones the stretch "use current filter window"
 * toggle could feed windowed values into.
 */
export const CATEGORIES: CategoryDef[] = [
  {
    id: 'volume',
    label: 'Volume',
    blurb: 'Total career goals scored.',
    windowable: true,
    value: (p) => p.goals,
  },
  {
    id: 'efficiency',
    label: 'Efficiency',
    blurb: 'Weighted goal-equivalents per 90 minutes (goals + assists/ratio).',
    windowable: true,
    value: (p) => deriveCareer(p).goalEquivalentsPer90 ?? 0,
  },
  {
    id: 'playmaking',
    label: 'Playmaking',
    blurb: 'Total career assists.',
    windowable: true,
    value: (p) => p.assists,
  },
  {
    id: 'clutch',
    label: 'Big-Game / Clutch',
    blurb: 'Finals + knockout + late decisive (clutch) goals.',
    windowable: false,
    value: (p) => p.finalsGoals + p.knockoutGoals + p.clutchGoals,
  },
  {
    id: 'honors',
    label: 'Honors',
    blurb:
      'Weighted index: Ballon d’Or, Golden Shoes, UCL & league titles, major international trophies, total trophies.',
    windowable: false,
    value: (p) => honorsIndex(p),
  },
  {
    id: 'longevity',
    label: 'Longevity',
    blurb: 'Total career minutes played across all competitions.',
    windowable: false,
    value: (p) => p.minutes,
  },
  {
    id: 'opponentAdjusted',
    label: 'Opponent-Adjusted',
    blurb: 'Goals weighted by opponent difficulty tier (elite > strong > mid > weak).',
    windowable: false,
    value: (p) => opponentAdjustedGoals(p),
  },
];

export type Weights = Record<CategoryId, number>;

/** Default lens: everything weighted equally. */
export const DEFAULT_WEIGHTS: Weights = {
  volume: 50,
  efficiency: 50,
  playmaking: 50,
  clutch: 50,
  honors: 50,
  longevity: 50,
  opponentAdjusted: 50,
};

/** Normalize raw weights so they sum to 1 (all-zero -> uniform). */
export function normalizeWeights(w: Weights): Weights {
  const total = CATEGORIES.reduce((s, c) => s + Math.max(0, w[c.id]), 0);
  const out = {} as Weights;
  if (total <= 0) {
    const uniform = 1 / CATEGORIES.length;
    for (const c of CATEGORIES) out[c.id] = uniform;
    return out;
  }
  for (const c of CATEGORIES) out[c.id] = Math.max(0, w[c.id]) / total;
  return out;
}

export interface CategoryBreakdown {
  id: CategoryId;
  label: string;
  rawMessi: number;
  rawRonaldo: number;
  /** 0..1 head-to-head shares (sum to 1; 0.5/0.5 if both zero). */
  shareMessi: number;
  shareRonaldo: number;
  normalizedWeight: number; // 0..1
}

export interface ScoreResult {
  breakdown: CategoryBreakdown[];
  /** Composite 0..1 per player; the two sum to 1. */
  compositeMessi: number;
  compositeRonaldo: number;
  leader: 'messi' | 'ronaldo' | 'tie';
}

/** Head-to-head share of a category: a / (a + b), with 0.5/0.5 fallback. */
function shares(a: number, b: number): [number, number] {
  const total = a + b;
  if (total <= 0) return [0.5, 0.5];
  return [a / total, b / total];
}

/**
 * Compute composite lens scores. Optional `valueOverride` lets the caller feed
 * windowed values for windowable categories (stretch goal); when omitted, all
 * categories use full-career values.
 */
export function computeScores(
  weights: Weights,
  valueOverride?: Partial<Record<CategoryId, { messi: number; ronaldo: number }>>,
): ScoreResult {
  const messi = getPlayer('messi');
  const ronaldo = getPlayer('ronaldo');
  const nw = normalizeWeights(weights);

  let compositeMessi = 0;
  let compositeRonaldo = 0;

  const breakdown: CategoryBreakdown[] = CATEGORIES.map((c) => {
    const override = valueOverride?.[c.id];
    const rawMessi = override ? override.messi : c.value(messi);
    const rawRonaldo = override ? override.ronaldo : c.value(ronaldo);
    const [sm, sr] = shares(rawMessi, rawRonaldo);
    const w = nw[c.id];
    compositeMessi += w * sm;
    compositeRonaldo += w * sr;
    return {
      id: c.id,
      label: c.label,
      rawMessi,
      rawRonaldo,
      shareMessi: sm,
      shareRonaldo: sr,
      normalizedWeight: w,
    };
  });

  const leader: ScoreResult['leader'] =
    Math.abs(compositeMessi - compositeRonaldo) < 1e-9
      ? 'tie'
      : compositeMessi > compositeRonaldo
        ? 'messi'
        : 'ronaldo';

  return { breakdown, compositeMessi, compositeRonaldo, leader };
}

/** Named slider presets surfaced as chips in the Lens UI. */
export const LENS_PRESETS: Record<string, Partial<Weights>> = {
  'Trophy hunter': { honors: 100, clutch: 80, volume: 40, opponentAdjusted: 50, efficiency: 20, playmaking: 20, longevity: 30 },
  'Efficiency purist': { efficiency: 100, opponentAdjusted: 70, volume: 40, playmaking: 40, clutch: 30, honors: 20, longevity: 20 },
  "Playmaker's eye": { playmaking: 100, efficiency: 70, volume: 50, opponentAdjusted: 40, clutch: 30, honors: 20, longevity: 30 },
  'Peak vs longevity': { longevity: 100, volume: 70, honors: 50, clutch: 50, efficiency: 40, playmaking: 40, opponentAdjusted: 40 },
};
