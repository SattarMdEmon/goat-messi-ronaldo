// scripts/sanity.ts
// ---------------------------------------------------------------------------
// Lightweight unit-style sanity checks for the data/windowing/scoring layer.
// Run with:  npx tsx scripts/sanity.ts
// These are assertions, not a full test suite — they prove the formulas and
// that windowed full-range sums reconcile to the documented club totals.
// ---------------------------------------------------------------------------

import { ASSIST_TO_GOAL_RATIO } from '@/data/config';
import { deriveCareer, goalEquivalents, per90 } from '@/data/derived';
import { messi, ronaldo, PLAYERS } from '@/data/players';
import {
  aggregateWindow,
  axisBounds,
  cumulativeSeries,
  seasonStartYear,
} from '@/lib/window';
import {
  CATEGORIES,
  computeScores,
  DEFAULT_WEIGHTS,
  normalizeWeights,
  opponentAdjustedGoals,
} from '@/lib/scoring';

let passed = 0;
let failed = 0;

function approx(a: number, b: number, eps = 1e-6): boolean {
  return Math.abs(a - b) <= eps;
}

function check(name: string, cond: boolean, detail = ''): void {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.error(`  ✗ ${name} ${detail}`);
  }
}

console.log('\n— config —');
check('ASSIST_TO_GOAL_RATIO is 3 (default)', ASSIST_TO_GOAL_RATIO === 3);

console.log('\n— goalEquivalents / per90 formulas —');
check(
  'goalEquivalents(10, 9) = 13 at ratio 3',
  approx(goalEquivalents(10, 9, 3), 13),
);
check(
  'goalEquivalents respects a passed ratio (ratio 1 = goals+assists)',
  approx(goalEquivalents(10, 9, 1), 19),
);
check('per90(10, 900) = 1.0', approx(per90(10, 900)!, 1));
check('per90(x, 0) is null', per90(5, 0) === null);

console.log('\n— seasonStartYear parsing —');
check('"2011-12" -> 2011', seasonStartYear('2011-12') === 2011);
check('"2025" -> 2025', seasonStartYear('2025') === 2025);

console.log('\n— season sums reconcile to documented club totals —');
const sumClub = (p: typeof messi, club: string) =>
  p.seasons.filter((s) => s.club === club).reduce((t, s) => t + s.goals, 0);

check('Messi @ Barcelona = 672', sumClub(messi, 'Barcelona') === 672, `got ${sumClub(messi, 'Barcelona')}`);
check('Ronaldo @ Real Madrid = 450', sumClub(ronaldo, 'Real Madrid') === 450, `got ${sumClub(ronaldo, 'Real Madrid')}`);
check('Ronaldo @ Juventus = 101', sumClub(ronaldo, 'Juventus') === 101, `got ${sumClub(ronaldo, 'Juventus')}`);
check('Ronaldo @ Al Nassr = 129', sumClub(ronaldo, 'Al Nassr') === 129, `got ${sumClub(ronaldo, 'Al Nassr')}`);
check('Messi @ Inter Miami goals = 87', sumClub(messi, 'Inter Miami') === 87, `got ${sumClub(messi, 'Inter Miami')}`);
const miamiAssists = messi.seasons.filter((s) => s.club === 'Inter Miami').reduce((t, s) => t + s.assists, 0);
check('Messi @ Inter Miami assists = 57', miamiAssists === 57, `got ${miamiAssists}`);
check('Ronaldo @ Man Utd (both spells) = 118 + 27', sumClub(ronaldo, 'Man Utd') === 145, `got ${sumClub(ronaldo, 'Man Utd')}`);

console.log('\n— full-range window equals sum of all seasons —');
const yb = axisBounds(PLAYERS, 'year');
const ab = axisBounds(PLAYERS, 'age');
console.log(`  year bounds: ${yb[0]}..${yb[1]}   age bounds: ${ab[0]}..${ab[1]}`);
for (const p of PLAYERS) {
  const allGoals = p.seasons.reduce((t, s) => t + s.goals, 0);
  const allAssists = p.seasons.reduce((t, s) => t + s.assists, 0);
  const allMin = p.seasons.reduce((t, s) => t + s.minutes, 0);
  const wYear = aggregateWindow(p, 'year', yb);
  const wAge = aggregateWindow(p, 'age', ab);
  check(`${p.id}: full year-window goals = season sum (${allGoals})`, wYear.derived.goals === allGoals, `got ${wYear.derived.goals}`);
  check(`${p.id}: full age-window goals = season sum (${allGoals})`, wAge.derived.goals === allGoals, `got ${wAge.derived.goals}`);
  check(`${p.id}: full window assists = ${allAssists}`, wYear.derived.assists === allAssists);
  check(`${p.id}: full window minutes = ${allMin}`, wYear.derived.minutes === allMin);
  check(`${p.id}: windowed contributions = goals+assists`, wYear.derived.contributions === allGoals + allAssists);
  // appearances absent from seed -> must be null, never guessed
  check(`${p.id}: windowed appearances is null (no per-season data)`, wYear.appearances === null);
  // goalEquivalents reuse the same formula
  check(`${p.id}: windowed goalEquivalents = goals + assists/3`, approx(wYear.derived.goalEquivalents!, allGoals + allAssists / 3));
}

console.log('\n— a windowed slice (ages 24–30) —');
for (const p of PLAYERS) {
  const w = aggregateWindow(p, 'age', [24, 30]);
  const manual = p.seasons.filter((s) => s.ageAtSeasonEnd >= 24 && s.ageAtSeasonEnd <= 30);
  const g = manual.reduce((t, s) => t + s.goals, 0);
  check(`${p.id}: ages 24–30 goals match manual filter (${g})`, w.derived.goals === g, `got ${w.derived.goals}`);
  console.log(`    ${p.id}: ages 24–30 -> ${w.seasonCount} seasons, ${w.derived.goals}g, ${w.derived.assists}a`);
}

console.log('\n— Ronaldo split 2022-23 rows collapse to ONE year bucket —');
const r2223 = aggregateWindow(ronaldo, 'year', [2022, 2022]);
check('two 2022-23 rows -> 1 season bucket', r2223.seasonCount === 1, `got ${r2223.seasonCount}`);
check('split rows goals summed (3 + 14 = 17)', r2223.derived.goals === 17, `got ${r2223.derived.goals}`);

console.log('\n— cumulative series is monotonic & ends at window total —');
const cw = aggregateWindow(messi, 'year', yb);
const cs = cumulativeSeries(cw, 'goals');
let mono = true;
for (let i = 1; i < cs.length; i++) if (cs[i].cumulative < cs[i - 1].cumulative) mono = false;
check('messi cumulative goals monotonic non-decreasing', mono);
check('messi cumulative ends at full season-goal total', cs[cs.length - 1].cumulative === cw.derived.goals);

console.log('\n— career derivations —');
const dm = deriveCareer(messi);
check('messi nonPenaltyGoals = goals - penaltyGoals', dm.nonPenaltyGoals === messi.goals - messi.penaltyGoals);
check('messi goalEquivalents = goals + assists/3', approx(dm.goalEquivalents, messi.goals + messi.assists / 3));
check('messi minutesPerGoal = minutes/goals', approx(dm.minutesPerGoal!, messi.minutes / messi.goals));

console.log('\n— scoring: normalization & composite —');
const nw = normalizeWeights(DEFAULT_WEIGHTS);
const wsum = CATEGORIES.reduce((s, c) => s + nw[c.id], 0);
check('normalized weights sum to 1', approx(wsum, 1));
const res = computeScores(DEFAULT_WEIGHTS);
check('composite shares sum to 1', approx(res.compositeMessi + res.compositeRonaldo, 1));
for (const b of res.breakdown) {
  check(`category "${b.label}": shares sum to 1`, approx(b.shareMessi + b.shareRonaldo, 1));
}
check('all-zero weights -> uniform (composites still sum to 1)', approx(
  (() => { const r = computeScores({ volume:0,efficiency:0,playmaking:0,clutch:0,honors:0,longevity:0,opponentAdjusted:0 }); return r.compositeMessi + r.compositeRonaldo; })(), 1));
console.log(`    default-lens composite -> messi ${res.compositeMessi.toFixed(3)} | ronaldo ${res.compositeRonaldo.toFixed(3)} | leader ${res.leader}`);

console.log('\n— opponent-adjusted —');
const oaM = opponentAdjustedGoals(messi);
const oaR = opponentAdjustedGoals(ronaldo);
const oaM_manual = 245 * 1.0 + 330 * 0.7 + 234 * 0.45 + 105 * 0.25;
check('messi opponent-adjusted matches hand calc', approx(oaM, oaM_manual), `got ${oaM} expected ${oaM_manual}`);
console.log(`    opponent-adjusted goals -> messi ${oaM.toFixed(1)} | ronaldo ${oaR.toFixed(1)}`);

console.log(`\n${'='.repeat(48)}`);
console.log(`  ${passed} passed, ${failed} failed`);
console.log('='.repeat(48));
if (failed > 0) process.exit(1);
