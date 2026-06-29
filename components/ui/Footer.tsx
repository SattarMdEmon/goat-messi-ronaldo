// components/ui/Footer.tsx
import Link from 'next/link';
import { DATA_AS_OF } from '@/data/config';

export function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-line bg-bg px-4 py-10 text-sm text-ink-faint">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-display text-ink-dim">GOAT</span> · Messi vs
          Ronaldo · A filterable head-to-head.
        </p>
        <p className="tabular">
          Data as of <span className="text-ink-dim">{DATA_AS_OF}</span>. Figures
          reconstructed from public records; many tagged for verification.
        </p>
      </div>
      <div className="mx-auto mt-4 flex max-w-6xl gap-4 text-xs">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <Link href="/data" className="hover:text-ink">
          Full data tables
        </Link>
        <span>
          Sources: Transfermarkt (apps/goals/trophies), FBref (advanced/per-90),
          official records (honors). Both players active — World Cup 2026 in
          progress.
        </span>
      </div>
    </footer>
  );
}
