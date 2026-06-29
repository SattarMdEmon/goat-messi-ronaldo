'use client';

// components/charts/HonorsTally.tsx
// Compact iconographic honors comparison. Each row is a trophy class with both
// counts and a centered mini bar; the leader's count glows in their accent.

import { messi, ronaldo } from '@/data/players';
import { cx, int } from '@/lib/format';
import { ChartFrame } from './ChartFrame';

interface Honor {
  label: string;
  icon: string;
  messi: number;
  ronaldo: number;
}

const HONORS: Honor[] = [
  { label: "Ballon d'Or", icon: '🏆', messi: messi.ballonDor, ronaldo: ronaldo.ballonDor },
  { label: 'Golden Shoes', icon: '👟', messi: messi.goldenShoes, ronaldo: ronaldo.goldenShoes },
  { label: 'UCL titles', icon: '⭐', messi: messi.uclTitles, ronaldo: ronaldo.uclTitles },
  { label: 'League titles', icon: '🥇', messi: messi.leagueTitles, ronaldo: ronaldo.leagueTitles },
  { label: 'Major intl trophies', icon: '🌍', messi: messi.majorIntlTrophies.length, ronaldo: ronaldo.majorIntlTrophies.length },
  { label: 'Total trophies', icon: '🏅', messi: messi.totalTrophies, ronaldo: ronaldo.totalTrophies },
];

export function HonorsTally() {
  return (
    <ChartFrame title="The trophy cabinet" subtitle="Career honors, head to head" tag="career">
      <div className="flex flex-col gap-2.5">
        {HONORS.map((h) => {
          const total = h.messi + h.ronaldo || 1;
          const mPct = (h.messi / total) * 100;
          const messiLeads = h.messi > h.ronaldo;
          const ronaldoLeads = h.ronaldo > h.messi;
          return (
            <div key={h.label} className="grid grid-cols-[3rem_1fr_3rem] items-center gap-3">
              <span
                className={cx('tabular text-right font-display text-xl', messiLeads ? 'text-messi' : 'text-ink-dim')}
                style={messiLeads ? { textShadow: '0 0 16px rgba(76,201,240,0.4)' } : undefined}
              >
                {int(h.messi)}
              </span>
              <div className="text-center">
                <div className="mb-1 text-xs text-ink-dim">
                  <span className="mr-1">{h.icon}</span>
                  {h.label}
                </div>
                <div className="flex h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full bg-messi" style={{ width: `${mPct}%`, opacity: ronaldoLeads ? 0.4 : 1 }} />
                  <div className="h-full bg-ronaldo" style={{ width: `${100 - mPct}%`, opacity: messiLeads ? 0.4 : 1 }} />
                </div>
              </div>
              <span
                className={cx('tabular font-display text-xl', ronaldoLeads ? 'text-ronaldo' : 'text-ink-dim')}
                style={ronaldoLeads ? { textShadow: '0 0 16px rgba(247,37,133,0.4)' } : undefined}
              >
                {int(h.ronaldo)}
              </span>
            </div>
          );
        })}
      </div>
    </ChartFrame>
  );
}
