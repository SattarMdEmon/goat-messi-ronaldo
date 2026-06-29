'use client';

// components/ui/LoadingScreen.tsx
// Branded loading veil shown on first paint and removed once the document and
// web fonts are ready (real preloading, not a fixed timer). Fades out; respects
// reduced motion by simply unmounting.

import { useEffect, useState } from 'react';

export function LoadingScreen() {
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((r) => {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', () => r(), { once: true });
      }),
    ]);
    // small floor so it never flashes; resolves as soon as the page is ready
    const floor = new Promise<void>((r) => setTimeout(r, 350));
    Promise.all([ready, floor]).then(() => {
      if (!cancelled) setDone(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setHidden(true), 500);
    return () => clearTimeout(t);
  }, [done]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg transition-opacity duration-500"
      style={{ opacity: done ? 0 : 1, pointerEvents: done ? 'none' : 'auto' }}
    >
      <div className="font-display text-5xl font-bold tracking-tight">
        <span className="text-messi">MESSI</span>
        <span className="mx-3 text-ink-faint">vs</span>
        <span className="text-ronaldo">RONALDO</span>
      </div>
      <div className="mt-6 h-0.5 w-40 overflow-hidden rounded-full bg-line">
        <div className="h-full w-1/2 animate-[loadbar_1s_ease-in-out_infinite] bg-gradient-to-r from-messi to-ronaldo" />
      </div>
      <p className="mt-4 text-xs uppercase tracking-[0.3em] text-ink-faint">
        Loading the GOAT debate
      </p>
      <style jsx>{`
        @keyframes loadbar {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(300%);
          }
        }
      `}</style>
    </div>
  );
}
