# GOAT — Messi vs Ronaldo

A production-quality single-page app that compares Lionel Messi and Cristiano
Ronaldo across four layers: a sticky **filter bar** that re-slices every
time-series stat by year **or** career-age, a filter-aware **comparison
dashboard**, a cinematic **3D scroll story**, and an **"Adjust the Lens"** finale
that weights what matters and exports a shareable verdict card.

3D and animation are enhancements layered over a fully accessible HTML/data
baseline — the site is completely usable if WebGL fails.

## Stack

- **Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (CSS-based theme in `app/globals.css`)
- **React Three Fiber 9** + **drei** + **postprocessing** (one persistent canvas)
- **GSAP + ScrollTrigger** — camera/scene choreography synced to the canvas
- **Framer Motion** — 2D UI transitions and count-ups
- **Recharts 3** — all charts
- **Zustand** — shared state (`useFilter`, `useScene`, `useLens`)
- **html-to-image** — verdict-card PNG export

No database. The dataset is the static typed files in `data/`.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (also type-checks)
npx tsx scripts/sanity.ts   # 48 data-layer sanity checks
```

## Architecture

```
app/
  layout.tsx                 # fonts, skip-link, loading veil
  page.tsx                   # filter bar + canvas + hero + dashboard + story + lens
  data/page.tsx              # accessible, sortable, filter-aware full tables (WebGL-free)
data/
  config.ts   players.ts     # PROVIDED seed (do not regenerate)
  derived.ts                 # career derivations + goalEquivalents (ratio from config)
lib/
  window.ts                  # aggregateWindow(player, axis, range) + seasonStartYear
  scoring.ts                 # normalize + composite + opponent-adjusted (the Lens)
  metrics.ts                 # one registry: window-aware vs career-only
  chartData.ts               # axis-merged Recharts series
  share.ts                   # URL-encode lens + html-to-image export
  capabilities.ts            # reduced-motion / low-power / WebGL detection
store/  useFilter · useScene · useLens
components/  filter/ · dashboard/ · charts/ · story/ · lens/ · ui/
canvas/  Scene.tsx (persistent canvas) · scenes/*.tsx (6 scenes + hero)
```

### The one knob that retunes everything

`data/config.ts` → `ASSIST_TO_GOAL_RATIO` (default `3`, i.e. 3 assists = 1 goal).
It feeds `goalEquivalents` in `derived.ts`, the windowed aggregates, the rate
charts, and the Lens. Change that single constant and the whole site retunes.

### Window-aware vs career-only (read this)

Season rows in `players.ts` are **club competitions only**; internationals live
in the career totals (`intlGoals`/`intlCaps`). So **windowed goal sums do not
equal career totals** (Messi 791 club-season goals vs 914 career; Ronaldo 830 vs
973). This is intentional:

- **Window-aware** metrics (goals, assists, G+A, minutes, per-90s,
  goal-equivalents, minutes-per-goal, all time-series) recompute from the filter
  and are tagged **`live`**.
- **Career-only** metrics (penalty/foot/header splits, honors, UCL/intl goals,
  opponent tiers, ratings) have no per-season granularity in the seed and are
  shown full-career, tagged **`career`** — never fake-windowed.

`SeasonRow` has an optional `appearances?` so windowed apps work wherever that
field is later added; absent, windowed apps are omitted rather than guessed.

## Accessibility & performance

- Every metric is reachable as semantic HTML at **`/data`** (sortable tables,
  `aria-sort`, row headers) and the filter applies there too.
- Full keyboard nav for the filter, sliders and toggles; visible focus rings;
  skip link; `prefers-reduced-motion` freezes particles, snaps the camera and
  kills transitions.
- Performance budget: instanced geometry (one draw call per particle field),
  only the active scene mounts, the render loop pauses when no 3D section is in
  view, `dpr` capped at `[1, 1.75]`, no per-frame allocations. Low-power devices
  (small screen / few cores) drop postprocessing and fall back to 2D charts for
  the two heaviest scenes; no WebGL → the canvas is skipped entirely.

## Data sourcing & provenance

The seed was reconstructed from public records so each club's per-season goals
**sum exactly** to that club's documented career total (Barcelona 672, Real
Madrid 450, Juventus 101, Al Nassr 129, Inter Miami 87g/57a). `goalsByOpponent`
is a **reasoned modelling input**, not a pulled stat.

Before treating numbers as authoritative, lock **one** source per metric family
and resolve every `// VERIFY` tag:

- **FBref** — advanced / per-90
- **Transfermarkt** — appearances, goals, trophies
- **Wikipedia / official** — honors

Sources currently disagree (e.g. Ronaldo career assists are reported 261–307).
The footer carries a **"Data as of"** stamp (`DATA_AS_OF` in `config.ts`).

> **Update note:** both players are active and the **2026 World Cup is in
> progress**, so international goals/caps and 2025–26 club totals are moving
> targets. Refresh the seed and bump `DATA_AS_OF` when you re-verify.

## Deploy

Target is **Vercel** (no server data, no env vars). `npm run build`, then deploy
the repo or run `vercel`.
