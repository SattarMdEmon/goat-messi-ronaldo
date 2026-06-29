'use client';

// components/story/Cinematic.tsx
// The cinematic scroll. Renders the six dimension sections as transparent
// overlays on top of the persistent 3D canvas, and wires GSAP ScrollTrigger to
// drive the shared useScene store (active scene + in-scene progress + inView).
// Each section has a "Show the numbers" toggle revealing the matching Recharts
// view, and heavy 3D scenes fall back to those charts on low-power devices.

import { useEffect, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { messi, ronaldo } from '@/data/players';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { SCENES, SCENE_ORDER, useScene, type SceneId } from '@/store/useScene';
import { useCapabilities } from '@/lib/capabilities';
import { dec, int } from '@/lib/format';
import { CumulativeChart } from '@/components/charts/CumulativeChart';
import { RateChart } from '@/components/charts/RateChart';
import { PerPeriodChart } from '@/components/charts/PerPeriodChart';
import { FingerprintRadar } from '@/components/charts/FingerprintRadar';
import { StatTile } from '@/components/dashboard/StatTile';

const CINEMATIC_SCENES: SceneId[] = SCENE_ORDER.filter((s) => s !== 'hero');
const HEAVY: SceneId[] = ['scale', 'longevity'];

/** The chart revealed by each scene's "Show the numbers" toggle. */
function SceneNumbers({ id }: { id: SceneId }) {
  switch (id) {
    case 'scale':
      return <CumulativeChart />;
    case 'efficiency':
    case 'playmaking':
      return <RateChart />;
    case 'style':
      return <FingerprintRadar />;
    case 'bigstage':
      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {['uclGoals', 'finalsGoals', 'knockoutGoals', 'clutchGoals', 'intlGoals', 'majorIntlTrophies'].map(
            (m) => (
              <StatTile key={m} metricId={m} />
            ),
          )}
        </div>
      );
    case 'longevity':
      return <PerPeriodChart />;
    default:
      return null;
  }
}

/** A short live stat line per scene (career-only scenes say so). */
function useSceneStat(id: SceneId): string {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const wm = aggregateWindow(messi, axis, range).derived;
  const wr = aggregateWindow(ronaldo, axis, range).derived;
  switch (id) {
    case 'scale':
      return `Messi ${int(wm.goals)} · Ronaldo ${int(wr.goals)} goals in view`;
    case 'efficiency':
      return `Messi ${dec(wm.goalsPer90, 2)} · Ronaldo ${dec(wr.goalsPer90, 2)} goals/90`;
    case 'playmaking':
      return `Messi ${dec(wm.goalEquivalents, 1)} · Ronaldo ${dec(wr.goalEquivalents, 1)} goal-equivalents`;
    case 'style':
      return `Career scoring fingerprints — left foot vs right, FK vs header`;
    case 'bigstage':
      return `${messi.intlGoals} vs ${ronaldo.intlGoals} international goals (career)`;
    case 'longevity':
      return `${aggregateWindow(messi, axis, range).seasonCount} seasons in view, ribboned by ${axis}`;
    default:
      return '';
  }
}

function SceneSection({ id }: { id: SceneId }) {
  const meta = SCENES[id];
  const showNumbers = useScene((s) => s.showNumbers[id]);
  const toggle = useScene((s) => s.toggleNumbers);
  const caps = useCapabilities();
  const stat = useSceneStat(id);

  // On low-power devices the two heaviest scenes show their chart by default
  // (the 3D is skipped in Scene.tsx).
  const forceNumbers = caps.ready && caps.quality !== 'high' && HEAVY.includes(id);
  const numbersOpen = showNumbers || forceNumbers;

  return (
    <section
      data-scene={id}
      className="relative flex min-h-screen items-center py-24"
      aria-labelledby={`scene-${id}`}
    >
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="max-w-xl rounded-2xl border border-line/60 bg-bg/55 p-6 backdrop-blur-sm md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-faint">
            {meta.kicker}
          </p>
          <h2 id={`scene-${id}`} className="font-display mt-2 text-4xl font-bold tracking-tight md:text-5xl">
            {meta.title}
          </h2>
          <p className="mt-3 text-ink-dim">{meta.blurb}</p>
          <p className="tabular mt-4 text-sm text-ink">{stat}</p>

          {!forceNumbers && (
            <button
              onClick={() => toggle(id)}
              aria-expanded={numbersOpen}
              className="mt-5 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink-dim transition-colors hover:border-ink hover:text-ink"
            >
              {showNumbers ? 'Hide the numbers' : 'Show the numbers'}
            </button>
          )}
        </div>

        {numbersOpen && (
          <div className="mt-6 max-w-3xl">
            <SceneNumbers id={id} />
          </div>
        )}
      </div>
    </section>
  );
}

export function Cinematic() {
  const setScene = useScene((s) => s.set);
  const setInView = useScene((s) => s.setInView);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const sections = gsap.utils.toArray<HTMLElement>('[data-scene]');
    if (sections.length === 0) return;

    const triggers: ScrollTrigger[] = [];

    // Track which 3D sections are physically on screen so the render loop can
    // pause when only the opaque dashboard / lens are visible.
    const visible = new Set<string>();
    const syncInView = () => setInView(visible.size > 0);

    sections.forEach((el) => {
      const id = el.dataset.scene as SceneId;

      // Active + in-scene progress while the section is centered.
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onUpdate: (self) => {
            if (self.isActive) setScene(id, self.progress);
          },
          onEnter: () => setScene(id, 0),
          onEnterBack: () => setScene(id, 1),
        }),
      );

      // Visibility (anywhere in viewport) gates the render loop.
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            if (self.isActive) visible.add(id);
            else visible.delete(id);
            syncInView();
          },
        }),
      );
    });

    setInView(true);
    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [setScene, setInView]);

  const sections = useMemo(() => CINEMATIC_SCENES, []);

  return (
    <div id="cinematic" className="relative">
      <div className="pointer-events-none mx-auto max-w-6xl px-4 pt-12 text-center">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-ink-faint">
          Six dimensions of greatness
        </p>
      </div>
      {/* re-enable pointer events on the interactive overlays */}
      <div className="[&_button]:pointer-events-auto [&_section]:pointer-events-none [&_section_*]:pointer-events-auto">
        {sections.map((id) => (
          <SceneSection key={id} id={id} />
        ))}
      </div>
    </div>
  );
}
