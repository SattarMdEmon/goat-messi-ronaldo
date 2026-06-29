'use client';

// lib/capabilities.ts
// Detects device/user capabilities to drive the performance + accessibility
// path: reduced-motion, small/low-power devices, and WebGL availability. The
// 3D layer reads `quality` to decide instance counts, postprocessing, and
// whether to fall back to 2D entirely.

import { useEffect, useState } from 'react';

export type Quality = 'high' | 'low' | 'off';

export interface Capabilities {
  reducedMotion: boolean;
  isMobile: boolean;
  lowPower: boolean;
  webgl: boolean;
  quality: Quality;
  /** Resolved after mount; false during SSR / first paint. */
  ready: boolean;
}

const DEFAULT: Capabilities = {
  reducedMotion: false,
  isMobile: false,
  lowPower: false,
  webgl: true,
  quality: 'high',
  ready: false,
};

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useCapabilities(): Capabilities {
  const [caps, setCaps] = useState<Capabilities>(DEFAULT);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqSmall = window.matchMedia('(max-width: 768px)');
    const cores = navigator.hardwareConcurrency ?? 8;

    const compute = (): Capabilities => {
      const reducedMotion = mqMotion.matches;
      const isMobile = mqSmall.matches;
      const lowPower = isMobile || cores <= 4;
      const webgl = detectWebGL();
      const quality: Quality = !webgl ? 'off' : lowPower ? 'low' : 'high';
      return { reducedMotion, isMobile, lowPower, webgl, quality, ready: true };
    };

    setCaps(compute());
    const onChange = () => setCaps(compute());
    mqMotion.addEventListener('change', onChange);
    mqSmall.addEventListener('change', onChange);
    return () => {
      mqMotion.removeEventListener('change', onChange);
      mqSmall.removeEventListener('change', onChange);
    };
  }, []);

  return caps;
}
