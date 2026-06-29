// store/useScene.ts
// ---------------------------------------------------------------------------
// Shared state between the scroll choreography (GSAP ScrollTrigger, in the DOM)
// and the persistent R3F canvas. ScrollTrigger writes `active` + `progress`;
// the canvas reads them to position the camera and crossfade scenes. Also holds
// the per-scene "show the numbers" toggles and whether the canvas is in view.
// ---------------------------------------------------------------------------

import { create } from 'zustand';

export type SceneId =
  | 'hero'
  | 'scale'
  | 'efficiency'
  | 'playmaking'
  | 'style'
  | 'bigstage'
  | 'longevity';

export const SCENE_ORDER: SceneId[] = [
  'hero',
  'scale',
  'efficiency',
  'playmaking',
  'style',
  'bigstage',
  'longevity',
];

export interface SceneMeta {
  id: SceneId;
  title: string;
  kicker: string;
  blurb: string;
}

export const SCENES: Record<SceneId, SceneMeta> = {
  hero: { id: 'hero', title: 'Messi vs Ronaldo', kicker: 'The face-off', blurb: 'Two careers, one argument.' },
  scale: {
    id: 'scale',
    title: 'The scale of it',
    kicker: 'Dimension 01 · Volume',
    blurb: 'Every point of light is a goal. Two near-thousand-goal careers, side by side.',
  },
  efficiency: {
    id: 'efficiency',
    title: 'Per ninety minutes',
    kicker: 'Dimension 02 · Efficiency',
    blurb: 'Renormalize to per-90 and the story stops being volume and starts being density.',
  },
  playmaking: {
    id: 'playmaking',
    title: 'The weighted measure',
    kicker: 'Dimension 03 · Playmaking',
    blurb: 'Fold assists into goal-equivalents. A flow of creation, not just finishing.',
  },
  style: {
    id: 'style',
    title: 'Two different shapes',
    kicker: 'Dimension 04 · Style',
    blurb: 'Free-kicks, headers, both feet — their scoring fingerprints barely overlap.',
  },
  bigstage: {
    id: 'bigstage',
    title: 'When the lights are brightest',
    kicker: 'Dimension 05 · Big stage',
    blurb: 'Finals, knockouts, international silverware — a constellation of decisive nights.',
  },
  longevity: {
    id: 'longevity',
    title: 'Across two decades',
    kicker: 'Dimension 06 · Longevity',
    blurb: 'Output per season, ribboned across the years — or realigned by age.',
  },
};

interface SceneState {
  active: SceneId;
  /** 0..1 progress within the active scene's scroll span. */
  progress: number;
  /** Whether any 3D section is currently in the viewport (gates the render loop). */
  inView: boolean;
  showNumbers: Record<SceneId, boolean>;
  set: (active: SceneId, progress: number) => void;
  setInView: (v: boolean) => void;
  toggleNumbers: (id: SceneId) => void;
}

const showNumbersInit = Object.fromEntries(
  SCENE_ORDER.map((id) => [id, false]),
) as Record<SceneId, boolean>;

export const useScene = create<SceneState>((set) => ({
  active: 'hero',
  progress: 0,
  inView: false,
  showNumbers: showNumbersInit,
  set: (active, progress) => set({ active, progress }),
  setInView: (inView) => set({ inView }),
  toggleNumbers: (id) =>
    set((s) => ({ showNumbers: { ...s.showNumbers, [id]: !s.showNumbers[id] } })),
}));
