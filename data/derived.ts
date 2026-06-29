// data/derived.ts
// ---------------------------------------------------------------------------
// Pure, per-player CAREER derivations computed from the base counts in
// players.ts. The exact same formulas are reused for windowed aggregates in
// lib/window.ts, so the two layers can never drift. Change ASSIST_TO_GOAL_RATIO
// in config.ts and every weighted number here (and across the site) retunes.
// ---------------------------------------------------------------------------

import { ASSIST_TO_GOAL_RATIO } from './config';
import type { PlayerBase } from './players';

/** A minutes-bearing bundle of the raw counts every derivation needs. */
export interface CountInputs {
  goals: number;
  assists: number;
  minutes: number;
  /** Penalties are only known at career level; omit for windows. */
  penaltyGoals?: number;
  /** Appearances are only sometimes known (career, or fully-tagged windows). */
  appearances?: number;
}

/** The full set of derived rates shared by career- and window-level views. */
export interface DerivedRates {
  goals: number;
  assists: number;
  minutes: number;
  /** goals + assists */
  contributions: number;
  /** goals not scored from the penalty spot (career-only input) */
  nonPenaltyGoals: number | null;
  /** weighted: goals + assists / ASSIST_TO_GOAL_RATIO */
  goalEquivalents: number;
  // per-90 rates (null when minutes are 0 to avoid divide-by-zero)
  goalsPer90: number | null;
  assistsPer90: number | null;
  contributionsPer90: number | null;
  nonPenaltyGoalsPer90: number | null;
  goalEquivalentsPer90: number | null;
  // efficiency
  minutesPerGoal: number | null;
  minutesPerContribution: number | null;
}

/** goals + assists / ratio. The one weighted metric the whole site keys off. */
export function goalEquivalents(
  goals: number,
  assists: number,
  ratio: number = ASSIST_TO_GOAL_RATIO,
): number {
  return goals + assists / ratio;
}

/** x per 90 minutes, or null when there are no minutes to rate against. */
export function per90(value: number, minutes: number): number | null {
  if (!minutes || minutes <= 0) return null;
  return (value / minutes) * 90;
}

/**
 * Compute the shared derived rates from a bundle of counts. This is the single
 * formula source used by both career (deriveCareer) and windowed (window.ts)
 * paths so they are guaranteed consistent.
 */
export function deriveRates(input: CountInputs): DerivedRates {
  const { goals, assists, minutes, penaltyGoals } = input;
  const contributions = goals + assists;
  const nonPenaltyGoals =
    typeof penaltyGoals === 'number' ? goals - penaltyGoals : null;
  const ge = goalEquivalents(goals, assists);

  return {
    goals,
    assists,
    minutes,
    contributions,
    nonPenaltyGoals,
    goalEquivalents: ge,
    goalsPer90: per90(goals, minutes),
    assistsPer90: per90(assists, minutes),
    contributionsPer90: per90(contributions, minutes),
    nonPenaltyGoalsPer90:
      nonPenaltyGoals === null ? null : per90(nonPenaltyGoals, minutes),
    goalEquivalentsPer90: per90(ge, minutes),
    minutesPerGoal: goals > 0 ? minutes / goals : null,
    minutesPerContribution: contributions > 0 ? minutes / contributions : null,
  };
}

/** Full-career derivation for a player, using the locked career totals. */
export function deriveCareer(player: PlayerBase): DerivedRates {
  return deriveRates({
    goals: player.goals,
    assists: player.assists,
    minutes: player.minutes,
    penaltyGoals: player.penaltyGoals,
    appearances: player.appearances,
  });
}

/** Convenience: career derivations keyed by player id. */
export type DerivedByPlayer = Record<'messi' | 'ronaldo', DerivedRates>;
