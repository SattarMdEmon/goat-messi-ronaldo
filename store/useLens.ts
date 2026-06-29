// store/useLens.ts
// Zustand store for the Adjust-the-Lens weights. Charts/verdict/centerpiece all
// read from here. URL sync is handled in the component (effects), keeping the
// store pure.

import { create } from 'zustand';
import {
  DEFAULT_WEIGHTS,
  normalizeWeights,
  type CategoryId,
  type Weights,
} from '@/lib/scoring';

interface LensState {
  weights: Weights;
  setWeight: (id: CategoryId, value: number) => void;
  setWeights: (w: Weights) => void;
  reset: () => void;
  /** Normalized (sum-to-1) weights, for display. */
  normalized: () => Weights;
}

export const useLens = create<LensState>((set, get) => ({
  weights: { ...DEFAULT_WEIGHTS },
  setWeight: (id, value) =>
    set((s) => ({ weights: { ...s.weights, [id]: value } })),
  setWeights: (w) => set({ weights: { ...w } }),
  reset: () => set({ weights: { ...DEFAULT_WEIGHTS } }),
  normalized: () => normalizeWeights(get().weights),
}));
