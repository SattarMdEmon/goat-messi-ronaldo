'use client';

// components/dashboard/Dashboard.tsx
// The comparison dashboard: a row of window-aware stat tiles, the Tale of the
// Tape, then the charts grid. Everything here responds to the global filter
// (charts that are window-aware are tagged "live"; career-level ones "career").

import { StatTile } from './StatTile';
import { TaleOfTheTape } from './TaleOfTheTape';
import { CumulativeChart } from '@/components/charts/CumulativeChart';
import { PerPeriodChart } from '@/components/charts/PerPeriodChart';
import { RateChart } from '@/components/charts/RateChart';
import { FingerprintRadar } from '@/components/charts/FingerprintRadar';
import { BodyPartChart } from '@/components/charts/BodyPartChart';
import { OpponentDonut } from '@/components/charts/OpponentDonut';
import { HonorsTally } from '@/components/charts/HonorsTally';

const TILES = ['goals', 'assists', 'goalEquivalents', 'goalsPer90', 'minutesPerGoal', 'uclGoals'];

export function Dashboard() {
  return (
    <div id="dashboard" className="relative z-10 w-full bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="mb-8 text-center">
        <h2 className="font-display text-4xl font-bold tracking-tight">
          The comparison
        </h2>
        <p className="mt-2 text-sm text-ink-dim">
          Drag the filter above. Every <span className="text-messi">live</span>{' '}
          number and chart re-slices.
        </p>
      </div>

      {/* Window-aware stat tiles */}
      <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {TILES.map((id) => (
          <StatTile key={id} metricId={id} />
        ))}
      </div>

      {/* Tale of the tape */}
      <TaleOfTheTape />

      {/* Hero chart full-width */}
      <div className="mb-5">
        <CumulativeChart />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <PerPeriodChart />
        <RateChart />
        <FingerprintRadar />
        <BodyPartChart />
        <OpponentDonut />
        <HonorsTally />
      </div>
      </div>
    </div>
  );
}
