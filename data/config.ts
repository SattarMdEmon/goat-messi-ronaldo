// data/config.ts
// ---------------------------------------------------------------------------
// Central knobs for the comparison model. Change these single values to
// re-tune the whole site — nothing else needs to be touched.
// ---------------------------------------------------------------------------

/**
 * How many assists are treated as equivalent to one goal in the weighted
 * "goal-equivalent" metric.
 *
 *   ratio = 3  ->  3 assists = 1 goal   (current default, per your call)
 *   ratio = 2  ->  2 assists = 1 goal
 *   ratio = 1  ->  assists weighted equally to goals
 *
 * Used by data/derived.ts -> goalEquivalents().
 * Change this ONE number to switch the model. That's the whole job.
 */
export const ASSIST_TO_GOAL_RATIO = 3;

/**
 * If you ever want to show TWO weighted columns side by side (e.g. a 2:1 and a
 * 3:1 view) instead of a single configurable one, list the ratios here and map
 * over them in the UI. Leave as [ASSIST_TO_GOAL_RATIO] for the single-metric
 * setup you asked for.
 */
export const WEIGHTED_RATIOS_TO_DISPLAY: number[] = [ASSIST_TO_GOAL_RATIO];

/**
 * Difficulty weights for the opponent-adjusted score. Each goal is multiplied
 * by the weight of the bucket it falls in, then summed. Tune freely.
 * See players.ts -> goalsByOpponent for the bucket definitions.
 */
export const OPPONENT_TIER_WEIGHTS: Record<
  'elite' | 'strong' | 'mid' | 'weak',
  number
> = {
  elite: 1.0, // UCL knockout sides, top-6 in a top-5 league, top-20 FIFA nations
  strong: 0.7, // mid-table top-5 league clubs, solid national teams
  mid: 0.45, // lower-table / smaller leagues
  weak: 0.25, // minnows
};

/** Stamp shown in the footer. Update whenever you refresh the numbers. */
export const DATA_AS_OF = '2026-06-28';
