// app/page.tsx
// Assembles the full experience top to bottom: sticky filter bar, the persistent
// 3D canvas (fixed behind everything), the hero face-off, the comparison
// dashboard, the cinematic scroll story, the Adjust-the-Lens finale, and the
// footer. 3D is layered over a fully accessible HTML/data baseline.

import Link from 'next/link';
import { messi, ronaldo } from '@/data/players';
import { int } from '@/lib/format';
import { FilterBar } from '@/components/filter/FilterBar';
import { SceneMount } from '@/canvas/SceneMount';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { Cinematic } from '@/components/story/Cinematic';
import { AdjustTheLens } from '@/components/lens/AdjustTheLens';
import { Footer } from '@/components/ui/Footer';

export default function Home() {
  return (
    <>
      <FilterBar />

      {/* The single persistent R3F canvas, fixed behind the page. */}
      <SceneMount />

      <div className="relative z-10">
        {/* Hero / face-off — transparent so the 3D forms show behind. */}
        <section
          data-scene="hero"
          className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-16 text-center"
        >
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-ink-faint">
            The argument that never ends
          </p>
          <h1 className="font-display mt-4 text-6xl font-bold tracking-tight md:text-8xl">
            MESSI <span className="text-ink-faint">vs</span> RONALDO
          </h1>
          <p className="mt-4 max-w-xl text-ink-dim">
            Re-slice every number by calendar year or career age. Then decide
            what actually matters.
          </p>

          <div className="mt-12 grid w-full max-w-2xl grid-cols-2 gap-6">
            {[messi, ronaldo].map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-line bg-bg-card/80 p-6 backdrop-blur-sm"
                style={{ boxShadow: `0 0 60px -30px ${p.accentColor}` }}
              >
                <h2
                  className="font-display text-2xl font-semibold"
                  style={{ color: p.accentColor }}
                >
                  {p.name}
                </h2>
                <p className="tabular mt-3 font-display text-5xl font-bold">
                  {int(p.goals)}
                </p>
                <p className="text-xs uppercase tracking-wide text-ink-faint">
                  career goals
                </p>
                <p className="tabular mt-2 text-sm text-ink-dim">
                  {int(p.assists)} assists · {int(p.totalTrophies)} trophies
                </p>
              </div>
            ))}
          </div>

          <Link
            href="/data"
            className="mt-12 rounded-full border border-line bg-bg/40 px-6 py-2.5 text-sm font-medium text-ink-dim backdrop-blur-sm transition-colors hover:border-ink hover:text-ink"
          >
            Explore the full data tables →
          </Link>
          <p className="mt-10 animate-pulse text-xs text-ink-faint">scroll ↓</p>
        </section>

        {/* Comparison dashboard (opaque, covers the canvas). */}
        <Dashboard />

        {/* Cinematic scroll story (transparent overlays on the canvas). */}
        <Cinematic />

        {/* Adjust the Lens finale + share card. */}
        <AdjustTheLens />

        <Footer />
      </div>
    </>
  );
}
