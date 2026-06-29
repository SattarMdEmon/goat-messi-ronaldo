// lib/share.ts
// URL-encoding of the Lens weights (so a shared link reproduces the exact lens)
// and PNG export of the verdict card via html-to-image.

import { toPng } from 'html-to-image';
import { CATEGORIES, type Weights, DEFAULT_WEIGHTS, type CategoryId } from '@/lib/scoring';

const PARAM = 'lens';
// Fixed category order for the compact encoding.
const ORDER: CategoryId[] = CATEGORIES.map((c) => c.id);

/** Encode weights as e.g. ?lens=50-50-50-50-50-50-50 (one int per category). */
export function encodeWeights(w: Weights): string {
  return ORDER.map((id) => Math.round(Math.max(0, Math.min(100, w[id])))).join('-');
}

/** Decode the lens param; falls back to defaults for missing/invalid values. */
export function decodeWeights(value: string | null): Weights {
  if (!value) return { ...DEFAULT_WEIGHTS };
  const parts = value.split('-').map((n) => parseInt(n, 10));
  const out = { ...DEFAULT_WEIGHTS };
  ORDER.forEach((id, i) => {
    const v = parts[i];
    if (Number.isFinite(v)) out[id] = Math.max(0, Math.min(100, v));
  });
  return out;
}

/** Build a shareable absolute URL for the given lens. */
export function buildShareUrl(w: Weights): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, encodeWeights(w));
  url.hash = 'lens';
  return url.toString();
}

/** Reflect the current lens into the URL without adding history entries. */
export function syncUrl(w: Weights): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, encodeWeights(w));
  window.history.replaceState(null, '', url.toString());
}

/** Read the lens from the current URL (used to init the store on mount). */
export function readUrlWeights(): Weights | null {
  if (typeof window === 'undefined') return null;
  const v = new URL(window.location.href).searchParams.get(PARAM);
  return v ? decodeWeights(v) : null;
}

export const LENS_PARAM = PARAM;

/** Export a DOM node as a PNG and trigger a download. */
export async function exportNodeAsPng(node: HTMLElement, filename = 'goat-verdict.png'): Promise<void> {
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: '#07080c',
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
