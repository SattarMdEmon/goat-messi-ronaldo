// lib/metrics.ts
// ---------------------------------------------------------------------------
// One catalogue of comparable metrics, consumed by BOTH the /data tables and
// the Tale of the Tape. Each metric declares whether it is window-aware (can be
// recomputed from a filtered window) or career-only (no per-season granularity
// in the seed — shown full-career with a "career" tag, never fake-windowed).
// ---------------------------------------------------------------------------

import { ASSIST_TO_GOAL_RATIO } from '@/data/config';
import { deriveCareer, type DerivedRates } from '@/data/derived';
import type { PlayerBase } from '@/data/players';
import { opponentAdjustedGoals } from '@/lib/scoring';
import type { WindowResult } from '@/lib/window';

export type MetricGroup =
  | 'Output'
  | 'Efficiency'
  | 'Playmaking'
  | 'Style'
  | 'Big stage'
  | 'International'
  | 'Honors';

export interface Metric {
  id: string;
  label: string;
  group: MetricGroup;
  /** true => recompute from the window; false => always full-career. */
  windowAware: boolean;
  /** Higher value = leader. A few (minutes-per-goal) invert this. */
  higherWins?: boolean;
  /** 'int' | number of decimals for display. */
  digits?: number;
  /** Optional short note (e.g. why it's career-only). */
  note?: string;
  /** Full-career value. `d` is the player's career-derived rates. */
  career: (p: PlayerBase, d: DerivedRates) => number | null;
  /** Windowed value (only defined for window-aware metrics). */
  window?: (w: WindowResult) => number | null;
}

const ge = `+a/${ASSIST_TO_GOAL_RATIO}`; // label suffix for goal-equivalents

export const METRICS: Metric[] = [
  // ---- Output (window-aware) ----
  { id: 'goals', label: 'Goals', group: 'Output', windowAware: true,
    career: (p) => p.goals, window: (w) => w.derived.goals },
  { id: 'contributions', label: 'Goal contributions (G+A)', group: 'Output', windowAware: true,
    career: (p, d) => d.contributions, window: (w) => w.derived.contributions },
  { id: 'minutes', label: 'Minutes', group: 'Output', windowAware: true,
    career: (p) => p.minutes, window: (w) => w.derived.minutes },
  { id: 'appearances', label: 'Appearances', group: 'Output', windowAware: true,
    note: 'Windowed apps only where per-season data exists; otherwise career.',
    career: (p) => p.appearances, window: (w) => w.appearances },
  { id: 'hatTricks', label: 'Hat-tricks', group: 'Output', windowAware: false,
    career: (p) => p.hatTricks },

  // ---- Efficiency (window-aware rates) ----
  { id: 'goalsPer90', label: 'Goals / 90', group: 'Efficiency', windowAware: true, digits: 2,
    career: (p, d) => d.goalsPer90, window: (w) => w.derived.goalsPer90 },
  { id: 'gaPer90', label: 'G+A / 90', group: 'Efficiency', windowAware: true, digits: 2,
    career: (p, d) => d.contributionsPer90, window: (w) => w.derived.contributionsPer90 },
  { id: 'goalEquivalents', label: `Goal-equivalents (g${ge})`, group: 'Efficiency', windowAware: true, digits: 1,
    career: (p, d) => d.goalEquivalents, window: (w) => w.derived.goalEquivalents },
  { id: 'goalEquivalentsPer90', label: `Goal-equivalents / 90`, group: 'Efficiency', windowAware: true, digits: 2,
    career: (p, d) => d.goalEquivalentsPer90, window: (w) => w.derived.goalEquivalentsPer90 },
  { id: 'minutesPerGoal', label: 'Minutes per goal', group: 'Efficiency', windowAware: true, digits: 0, higherWins: false,
    career: (p, d) => d.minutesPerGoal, window: (w) => w.derived.minutesPerGoal },

  // ---- Playmaking ----
  { id: 'assists', label: 'Assists', group: 'Playmaking', windowAware: true,
    career: (p) => p.assists, window: (w) => w.derived.assists },
  { id: 'assistsPer90', label: 'Assists / 90', group: 'Playmaking', windowAware: true, digits: 2,
    career: (p, d) => d.assistsPer90, window: (w) => w.derived.assistsPer90 },
  { id: 'keyPassesPer90', label: 'Key passes / 90', group: 'Playmaking', windowAware: false,
    note: 'Recent-era value only.', digits: 1, career: (p) => p.keyPassesPer90 },

  // ---- Style (career-only splits) ----
  { id: 'penaltyGoals', label: 'Penalty goals', group: 'Style', windowAware: false,
    career: (p) => p.penaltyGoals },
  { id: 'nonPenaltyGoals', label: 'Non-penalty goals', group: 'Style', windowAware: false,
    career: (p, d) => d.nonPenaltyGoals },
  { id: 'freeKickGoals', label: 'Free-kick goals', group: 'Style', windowAware: false,
    career: (p) => p.freeKickGoals },
  { id: 'headerGoals', label: 'Header goals', group: 'Style', windowAware: false,
    career: (p) => p.headerGoals },
  { id: 'outsideBoxGoals', label: 'Outside-box goals', group: 'Style', windowAware: false,
    career: (p) => p.outsideBoxGoals },
  { id: 'leftFootGoals', label: 'Left-foot goals', group: 'Style', windowAware: false,
    career: (p) => p.leftFootGoals },
  { id: 'rightFootGoals', label: 'Right-foot goals', group: 'Style', windowAware: false,
    career: (p) => p.rightFootGoals },

  // ---- Big stage (career-only) ----
  { id: 'uclGoals', label: 'Champions League goals', group: 'Big stage', windowAware: false,
    career: (p) => p.uclGoals },
  { id: 'finalsGoals', label: 'Goals in finals', group: 'Big stage', windowAware: false,
    career: (p) => p.finalsGoals },
  { id: 'knockoutGoals', label: 'Knockout goals', group: 'Big stage', windowAware: false,
    career: (p) => p.knockoutGoals },
  { id: 'clutchGoals', label: 'Clutch goals (75′+ decisive)', group: 'Big stage', windowAware: false,
    career: (p) => p.clutchGoals },
  { id: 'opponentAdjusted', label: 'Opponent-adjusted goals', group: 'Big stage', windowAware: false,
    note: 'Goals weighted by opponent difficulty tier.', digits: 1,
    career: (p) => opponentAdjustedGoals(p) },
  { id: 'avgMatchRating', label: 'Avg match rating', group: 'Big stage', windowAware: false, digits: 2,
    career: (p) => p.avgMatchRating },
  { id: 'momAwards', label: 'Man-of-the-match awards', group: 'Big stage', windowAware: false,
    career: (p) => p.momAwards },

  // ---- International (career-only) ----
  { id: 'intlGoals', label: 'International goals', group: 'International', windowAware: false,
    career: (p) => p.intlGoals },
  { id: 'intlCaps', label: 'International caps', group: 'International', windowAware: false,
    career: (p) => p.intlCaps },

  // ---- Honors (career-only) ----
  { id: 'ballonDor', label: "Ballon d'Or", group: 'Honors', windowAware: false,
    career: (p) => p.ballonDor },
  { id: 'goldenShoes', label: 'Golden Shoes', group: 'Honors', windowAware: false,
    career: (p) => p.goldenShoes },
  { id: 'uclTitles', label: 'Champions League titles', group: 'Honors', windowAware: false,
    career: (p) => p.uclTitles },
  { id: 'leagueTitles', label: 'League titles', group: 'Honors', windowAware: false,
    career: (p) => p.leagueTitles },
  { id: 'totalTrophies', label: 'Total trophies', group: 'Honors', windowAware: false,
    career: (p) => p.totalTrophies },
  { id: 'majorIntlTrophies', label: 'Major international trophies', group: 'Honors', windowAware: false,
    career: (p) => p.majorIntlTrophies.length },
];

export const METRIC_GROUPS: MetricGroup[] = [
  'Output', 'Efficiency', 'Playmaking', 'Style', 'Big stage', 'International', 'Honors',
];

/** Resolve a metric's two values given the players + their windows. */
export interface MetricRow {
  metric: Metric;
  messi: number | null;
  ronaldo: number | null;
}

export function resolveMetric(
  metric: Metric,
  players: { messi: PlayerBase; ronaldo: PlayerBase },
  windows: { messi: WindowResult; ronaldo: WindowResult },
  windowed: boolean,
): MetricRow {
  const dm = deriveCareer(players.messi);
  const dr = deriveCareer(players.ronaldo);
  if (windowed && metric.windowAware && metric.window) {
    return {
      metric,
      messi: metric.window(windows.messi),
      ronaldo: metric.window(windows.ronaldo),
    };
  }
  return {
    metric,
    messi: metric.career(players.messi, dm),
    ronaldo: metric.career(players.ronaldo, dr),
  };
}
