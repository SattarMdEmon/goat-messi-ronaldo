'use client';

// components/ui/Counter.tsx
// Animated count-up. Animates whenever `value` changes (e.g. filter re-slice)
// and on first scroll-into-view. Honors prefers-reduced-motion by snapping.

import { useEffect, useRef, useState } from 'react';
import {
  animate,
  useInView,
  useReducedMotion,
} from 'framer-motion';

interface CounterProps {
  value: number | null;
  digits?: number; // decimals
  className?: string;
  duration?: number;
}

export function Counter({
  value,
  digits = 0,
  className,
  duration = 0.9,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.4 });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value ?? 0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (value === null) return;
    if (reduce || !inView) {
      setDisplay(value);
      fromRef.current = value;
      return;
    }
    const controls = animate(fromRef.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
      onComplete: () => {
        fromRef.current = value;
      },
    });
    return () => controls.stop();
  }, [value, inView, reduce, duration]);

  const text =
    value === null
      ? '—'
      : display.toLocaleString('en-US', {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        });

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
