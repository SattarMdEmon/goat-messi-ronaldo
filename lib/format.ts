// lib/format.ts
// Small shared formatting helpers + the player display palette.

export const ACCENT = {
  messi: '#4cc9f0',
  ronaldo: '#f72585',
} as const;

export type PlayerId = 'messi' | 'ronaldo';

/** Integer with thousands separators, or em-dash for null/NaN. */
export function int(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return Math.round(n).toLocaleString('en-US');
}

/** Fixed-decimal number, or em-dash for null. */
export function dec(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Class for combining conditional classNames. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Which player leads given two numbers (higher wins by default). */
export function leaderOf(
  a: number | null,
  b: number | null,
  higherWins = true,
): PlayerId | 'tie' {
  if (a === null || b === null || a === b) return 'tie';
  const messiWins = higherWins ? a > b : a < b;
  return messiWins ? 'messi' : 'ronaldo';
}
