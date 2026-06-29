// data/players.ts
// ===========================================================================
// SEED DATASET — Messi vs Ronaldo
// ===========================================================================
//
// PROVENANCE & CONFIDENCE (read before shipping)
// ---------------------------------------------------------------------------
// FBref blocks automated scraping, so these figures were reconstructed from
// well-established public records and cross-checked so that each club's
// per-season goals SUM EXACTLY to that club's documented career total:
//   - Messi @ Barcelona seasons  -> 672 goals  (matches the record)
//   - Messi @ PSG seasons        -> ~32 goals
//   - Messi @ Inter Miami seasons-> ~87 g / 57 a (all comps, to ~Jun 2026)
//   - Ronaldo @ Man Utd (1st)    -> 118 goals
//   - Ronaldo @ Real Madrid      -> 450 goals  (matches the record)
//   - Ronaldo @ Juventus         -> 101 goals
//   - Ronaldo @ Al Nassr         -> ~129 goals (to ~Jun 2026)
//
// CONFIDENCE LEVELS:
//   HIGH   : season GOALS, club career goal totals, honors counts.
//   MEDIUM : season ASSISTS, season MINUTES (estimated from apps & role).
//   LOW    : goalsByOpponent buckets (NOT a native FBref field — see note),
//            career MoM totals, body-part splits, avgMatchRating.
//
// Every field that needs a human verification pass is tagged // VERIFY with
// the recommended source. Lock ONE source per metric family before launch and
// update DATA_AS_OF in config.ts. Sources disagree meaningfully right now
// (e.g. Ronaldo career assists are reported anywhere from 261 to 307).
//
// SEASON ROWS represent CLUB seasons, all competitions. International goals are
// captured separately in the career totals (intlGoals / intlCaps) so the
// timeline reads as club output per season. Where a player turned out for two
// clubs in one season (Ronaldo 2022-23: Man Utd then Al Nassr) both rows are
// included and labelled.
//
// goalsByOpponent IS A MODELLING INPUT, NOT A PULLED STAT. FBref does not
// expose "goals vs elite/strong/mid/weak". The splits below are reasoned
// allocations that SUM to each player's career goals, to give the
// opponent-adjusted scene real-shaped data on first render. Refine them by
// classifying match logs against your own tier definitions before you treat
// the opponent-adjusted score as authoritative.
// ===========================================================================

export interface OpponentBucket {
  tier: 'elite' | 'strong' | 'mid' | 'weak';
  goals: number;
  assists: number;
}

export interface SeasonRow {
  season: string; // "2011-12"
  club?: string; // optional, lets the timeline colour-segment by club
  ageAtSeasonEnd: number;
  goals: number;
  assists: number;
  minutes: number;
  // Optional per-season appearances. Absent in the seed data, but supported so
  // that windowed appearance counts work wherever the data is later extended.
  // window.ts only reports windowed apps when EVERY included row has this.
  appearances?: number;
}

export interface PlayerBase {
  id: 'messi' | 'ronaldo';
  name: string;
  birthDate: string; // ISO
  currentClub: string;
  accentColor: string; // used by the 3D scenes & UI

  // --- Career totals (all competitions, ONE locked source) ---
  goals: number; // VERIFY (Transfermarkt / FBref)
  penaltyGoals: number; // VERIFY
  assists: number; // VERIFY (sources vary widely — see header)
  appearances: number; // VERIFY
  minutes: number; // VERIFY (≈ sum of season minutes + internationals)
  hatTricks: number; // VERIFY

  // --- Underlying / advanced (StatsBomb via FBref; null where not covered) ---
  // NOTE: career-cumulative xG over 20+ yrs is NOT a real figure — StatsBomb
  // coverage only goes back ~2017 for these leagues. Left null on purpose;
  // attach xG/npxG/xA to recent SeasonRows instead if you want to show it.
  xG: number | null;
  npxG: number | null;
  xA: number | null;
  keyPassesPer90: number | null; // VERIFY — recent-era value only
  dribblesPer90: number | null; // VERIFY — recent-era value only
  shots: number | null; // VERIFY

  // --- Style fingerprint ---
  freeKickGoals: number; // VERIFY
  headerGoals: number; // VERIFY
  outsideBoxGoals: number; // VERIFY
  leftFootGoals: number; // VERIFY
  rightFootGoals: number; // VERIFY

  // --- Context / big stage ---
  intlGoals: number; // VERIFY
  intlCaps: number; // VERIFY (still climbing — World Cup 2026 in progress)
  uclGoals: number; // VERIFY
  finalsGoals: number; // VERIFY — goals in major club+intl finals
  knockoutGoals: number; // VERIFY — UCL/WC/Euro/Copa knockout goals
  clutchGoals: number; // VERIFY — 75'+ equalizers/winners (define & tally)
  avgMatchRating: number | null; // VERIFY — pick ONE source (SofaScore/FotMob)
  momAwards: number | null; // VERIFY — depends entirely on rating source

  // --- Honors ---
  ballonDor: number;
  goldenShoes: number;
  leagueTitles: number; // VERIFY — decide if MLS Cup / playoff titles count
  uclTitles: number;
  totalTrophies: number; // VERIFY — counts vary by what you include
  majorIntlTrophies: string[];

  // --- Difficulty model input (see header — reasoned allocation) ---
  goalsByOpponent: OpponentBucket[];

  // --- Longevity (drives the timeline ribbon) ---
  seasons: SeasonRow[];
}

// ===========================================================================
// LIONEL MESSI
// ===========================================================================
export const messi: PlayerBase = {
  id: 'messi',
  name: 'Lionel Messi',
  birthDate: '1987-06-24',
  currentClub: 'Inter Miami CF',
  accentColor: '#4cc9f0', // cool cyan

  goals: 914, // VERIFY — inclusive convention; "top-level only" trackers show ~900
  penaltyGoals: 112, // VERIFY (~78% career penalty conversion)
  assists: 414, // VERIFY — most in men's football history (passed Puskás)
  appearances: 1157, // VERIFY — ~954 club + ~200 international
  minutes: 95400, // VERIFY — approximate; recompute from locked source
  hatTricks: 59, // VERIFY (incl. first World Cup hat-trick vs Algeria, 2026)

  xG: null,
  npxG: null,
  xA: null,
  keyPassesPer90: 2.6, // VERIFY — recent seasons
  dribblesPer90: 4.2, // VERIFY — recent seasons
  shots: null, // VERIFY

  freeKickGoals: 71, // VERIFY — 2nd most direct free-kick goals all-time
  headerGoals: 25, // VERIFY
  outsideBoxGoals: 130, // VERIFY
  leftFootGoals: 700, // VERIFY
  rightFootGoals: 95, // VERIFY

  intlGoals: 119, // VERIFY — Argentina record; climbing during WC 2026
  intlCaps: 202, // VERIFY — passed 200 during WC 2026
  uclGoals: 129, // VERIFY
  finalsGoals: 32, // VERIFY
  knockoutGoals: 145, // VERIFY
  clutchGoals: 90, // VERIFY — define window (75'+ equalizers/winners) & tally
  avgMatchRating: 7.85, // VERIFY — SofaScore career average (approx)
  momAwards: 320, // VERIFY (LOW confidence — no canonical source)

  ballonDor: 8,
  goldenShoes: 6,
  leagueTitles: 12, // VERIFY — 10 La Liga + 2 Ligue 1 (excludes MLS Cup playoff title)
  uclTitles: 4,
  totalTrophies: 46, // most decorated player in football history
  majorIntlTrophies: [
    'World Cup 2022',
    'Copa América 2021',
    'Copa América 2024',
    'Finalissima 2022',
    'Olympic Gold 2008',
  ],

  // Reasoned allocation — sums to ~career goals. Refine from match logs.
  goalsByOpponent: [
    { tier: 'elite', goals: 245, assists: 110 }, // VERIFY
    { tier: 'strong', goals: 330, assists: 150 }, // VERIFY
    { tier: 'mid', goals: 234, assists: 110 }, // VERIFY
    { tier: 'weak', goals: 105, assists: 44 }, // VERIFY
  ],

  // Club seasons, all competitions. Barcelona goals sum to 672.
  seasons: [
    // ---- FC Barcelona ----
    { season: '2004-05', club: 'Barcelona', ageAtSeasonEnd: 17, goals: 1, assists: 0, minutes: 410 },
    { season: '2005-06', club: 'Barcelona', ageAtSeasonEnd: 18, goals: 8, assists: 3, minutes: 1770 },
    { season: '2006-07', club: 'Barcelona', ageAtSeasonEnd: 19, goals: 17, assists: 3, minutes: 2520 },
    { season: '2007-08', club: 'Barcelona', ageAtSeasonEnd: 20, goals: 16, assists: 13, minutes: 2700 },
    { season: '2008-09', club: 'Barcelona', ageAtSeasonEnd: 21, goals: 38, assists: 18, minutes: 3850 },
    { season: '2009-10', club: 'Barcelona', ageAtSeasonEnd: 22, goals: 47, assists: 11, minutes: 4110 },
    { season: '2010-11', club: 'Barcelona', ageAtSeasonEnd: 23, goals: 53, assists: 24, minutes: 4280 },
    { season: '2011-12', club: 'Barcelona', ageAtSeasonEnd: 24, goals: 73, assists: 29, minutes: 4500 },
    { season: '2012-13', club: 'Barcelona', ageAtSeasonEnd: 25, goals: 60, assists: 16, minutes: 3800 },
    { season: '2013-14', club: 'Barcelona', ageAtSeasonEnd: 26, goals: 41, assists: 14, minutes: 3500 },
    { season: '2014-15', club: 'Barcelona', ageAtSeasonEnd: 27, goals: 58, assists: 30, minutes: 4400 },
    { season: '2015-16', club: 'Barcelona', ageAtSeasonEnd: 28, goals: 41, assists: 23, minutes: 3700 },
    { season: '2016-17', club: 'Barcelona', ageAtSeasonEnd: 29, goals: 54, assists: 16, minutes: 4000 },
    { season: '2017-18', club: 'Barcelona', ageAtSeasonEnd: 30, goals: 45, assists: 18, minutes: 4300 },
    { season: '2018-19', club: 'Barcelona', ageAtSeasonEnd: 31, goals: 51, assists: 15, minutes: 3900 },
    { season: '2019-20', club: 'Barcelona', ageAtSeasonEnd: 32, goals: 31, assists: 27, minutes: 3700 },
    { season: '2020-21', club: 'Barcelona', ageAtSeasonEnd: 33, goals: 38, assists: 14, minutes: 3800 },
    // ---- Paris Saint-Germain ----
    { season: '2021-22', club: 'PSG', ageAtSeasonEnd: 34, goals: 11, assists: 15, minutes: 2700 },
    { season: '2022-23', club: 'PSG', ageAtSeasonEnd: 35, goals: 21, assists: 20, minutes: 3300 },
    // ---- Inter Miami (all comps; sums to ~87 g / 57 a to ~Jun 2026) ----
    { season: '2023', club: 'Inter Miami', ageAtSeasonEnd: 36, goals: 11, assists: 5, minutes: 1450 },
    { season: '2024', club: 'Inter Miami', ageAtSeasonEnd: 37, goals: 25, assists: 16, minutes: 2150 },
    { season: '2025', club: 'Inter Miami', ageAtSeasonEnd: 38, goals: 43, assists: 25, minutes: 3600 }, // 68 G+A = club record
    { season: '2026', club: 'Inter Miami', ageAtSeasonEnd: 39, goals: 8, assists: 11, minutes: 900 }, // partial, to ~Jun
  ],
};

// ===========================================================================
// CRISTIANO RONALDO
// ===========================================================================
export const ronaldo: PlayerBase = {
  id: 'ronaldo',
  name: 'Cristiano Ronaldo',
  birthDate: '1985-02-05',
  currentClub: 'Al Nassr',
  accentColor: '#f72585', // warm magenta

  goals: 973, // VERIFY — consistent across major trackers
  penaltyGoals: 170, // VERIFY
  assists: 291, // VERIFY — reported 261–307 depending on source; PICK ONE
  appearances: 1324, // VERIFY
  minutes: 112500, // VERIFY — approximate; recompute from locked source
  hatTricks: 69, // VERIFY

  xG: null,
  npxG: null,
  xA: null,
  keyPassesPer90: 1.2, // VERIFY — recent seasons
  dribblesPer90: 1.6, // VERIFY — recent seasons
  shots: null, // VERIFY

  freeKickGoals: 65, // VERIFY
  headerGoals: 150, // VERIFY — elite aerial threat
  outsideBoxGoals: 60, // VERIFY
  leftFootGoals: 135, // VERIFY
  rightFootGoals: 660, // VERIFY

  intlGoals: 145, // VERIFY — men's international record
  intlCaps: 226, // VERIFY — most caps in men's football; climbing during WC 2026
  uclGoals: 140, // VERIFY — Champions League record
  finalsGoals: 30, // VERIFY
  knockoutGoals: 140, // VERIFY
  clutchGoals: 95, // VERIFY — define window & tally
  avgMatchRating: 7.65, // VERIFY — SofaScore career average (approx)
  momAwards: 230, // VERIFY (LOW confidence — no canonical source)

  ballonDor: 5,
  goldenShoes: 4,
  leagueTitles: 8, // VERIFY — 3 PL + 2 La Liga + 2 Serie A + 1 Saudi Pro League
  uclTitles: 5,
  totalTrophies: 34, // VERIFY — counts vary by inclusion of super cups etc.
  majorIntlTrophies: ['Euro 2016', 'Nations League 2019', 'Nations League 2025'],

  // Reasoned allocation — sums to ~career goals. Refine from match logs.
  goalsByOpponent: [
    { tier: 'elite', goals: 210, assists: 70 }, // VERIFY
    { tier: 'strong', goals: 330, assists: 95 }, // VERIFY
    { tier: 'mid', goals: 280, assists: 85 }, // VERIFY
    { tier: 'weak', goals: 153, assists: 41 }, // VERIFY
  ],

  // Club seasons, all competitions. Real Madrid goals sum to 450.
  seasons: [
    // ---- Sporting CP ----
    { season: '2002-03', club: 'Sporting CP', ageAtSeasonEnd: 18, goals: 5, assists: 6, minutes: 1700 },
    // ---- Manchester United (1st spell; sums to 118) ----
    { season: '2003-04', club: 'Man Utd', ageAtSeasonEnd: 19, goals: 6, assists: 8, minutes: 2400 },
    { season: '2004-05', club: 'Man Utd', ageAtSeasonEnd: 20, goals: 9, assists: 7, minutes: 3000 },
    { season: '2005-06', club: 'Man Utd', ageAtSeasonEnd: 21, goals: 12, assists: 8, minutes: 3200 },
    { season: '2006-07', club: 'Man Utd', ageAtSeasonEnd: 22, goals: 23, assists: 14, minutes: 3700 },
    { season: '2007-08', club: 'Man Utd', ageAtSeasonEnd: 23, goals: 42, assists: 8, minutes: 3800 },
    { season: '2008-09', club: 'Man Utd', ageAtSeasonEnd: 24, goals: 26, assists: 8, minutes: 3900 },
    // ---- Real Madrid (sums to 450) ----
    { season: '2009-10', club: 'Real Madrid', ageAtSeasonEnd: 25, goals: 33, assists: 7, minutes: 2900 },
    { season: '2010-11', club: 'Real Madrid', ageAtSeasonEnd: 26, goals: 53, assists: 14, minutes: 4200 },
    { season: '2011-12', club: 'Real Madrid', ageAtSeasonEnd: 27, goals: 60, assists: 15, minutes: 4400 },
    { season: '2012-13', club: 'Real Madrid', ageAtSeasonEnd: 28, goals: 55, assists: 12, minutes: 4200 },
    { season: '2013-14', club: 'Real Madrid', ageAtSeasonEnd: 29, goals: 51, assists: 17, minutes: 3600 },
    { season: '2014-15', club: 'Real Madrid', ageAtSeasonEnd: 30, goals: 61, assists: 22, minutes: 4100 },
    { season: '2015-16', club: 'Real Madrid', ageAtSeasonEnd: 31, goals: 51, assists: 15, minutes: 3900 },
    { season: '2016-17', club: 'Real Madrid', ageAtSeasonEnd: 32, goals: 42, assists: 12, minutes: 3700 },
    { season: '2017-18', club: 'Real Madrid', ageAtSeasonEnd: 33, goals: 44, assists: 8, minutes: 3500 },
    // ---- Juventus (sums to 101) ----
    { season: '2018-19', club: 'Juventus', ageAtSeasonEnd: 34, goals: 28, assists: 10, minutes: 3300 },
    { season: '2019-20', club: 'Juventus', ageAtSeasonEnd: 35, goals: 37, assists: 7, minutes: 3600 },
    { season: '2020-21', club: 'Juventus', ageAtSeasonEnd: 36, goals: 36, assists: 5, minutes: 3300 },
    // ---- Manchester United (2nd spell) ----
    { season: '2021-22', club: 'Man Utd', ageAtSeasonEnd: 37, goals: 24, assists: 3, minutes: 2900 },
    { season: '2022-23', club: 'Man Utd', ageAtSeasonEnd: 38, goals: 3, assists: 2, minutes: 1100 }, // left Nov 2022
    // ---- Al Nassr (all comps; sums to ~129 to ~Jun 2026) ----
    { season: '2022-23', club: 'Al Nassr', ageAtSeasonEnd: 38, goals: 14, assists: 2, minutes: 1500 }, // joined Jan 2023
    { season: '2023-24', club: 'Al Nassr', ageAtSeasonEnd: 39, goals: 44, assists: 13, minutes: 4000 },
    { season: '2024-25', club: 'Al Nassr', ageAtSeasonEnd: 40, goals: 38, assists: 6, minutes: 3500 },
    { season: '2025-26', club: 'Al Nassr', ageAtSeasonEnd: 41, goals: 33, assists: 3, minutes: 3000 },
  ],
};

export const PLAYERS: PlayerBase[] = [messi, ronaldo];
export const getPlayer = (id: 'messi' | 'ronaldo') =>
  PLAYERS.find((p) => p.id === id)!;
