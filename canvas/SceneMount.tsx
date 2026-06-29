'use client';

// canvas/SceneMount.tsx
// Client-only mount for the persistent canvas. WebGL must never run during SSR,
// so the Scene is dynamically imported with ssr:false behind this boundary.

import dynamic from 'next/dynamic';

const Scene = dynamic(() => import('./Scene').then((m) => m.Scene), {
  ssr: false,
});

export function SceneMount() {
  return <Scene />;
}
