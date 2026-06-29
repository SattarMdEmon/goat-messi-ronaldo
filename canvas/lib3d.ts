// canvas/lib3d.ts
// Small deterministic helpers shared by the 3D scenes (seeded layout so the
// particle clouds are stable across re-renders) plus the player palette.

import * as THREE from 'three';

export const COLORS = {
  messi: new THREE.Color('#4cc9f0'),
  ronaldo: new THREE.Color('#f72585'),
  messiHex: '#4cc9f0',
  ronaldoHex: '#f72585',
};

/** Mulberry32 — tiny deterministic PRNG so clouds don't reshuffle each render. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate `count` points filling a soft vertical column on one side of the
 * stage (sign -1 = left/messi, +1 = right/ronaldo). Stable for a given seed.
 */
export function columnPositions(
  count: number,
  sign: number,
  seed: number,
  width = 2.4,
  height = 5,
  depth = 2.4,
): Float32Array {
  const rng = seeded(seed);
  const arr = new Float32Array(count * 3);
  const centerX = sign * 2.6;
  for (let i = 0; i < count; i++) {
    // bias toward a rounded column using two random samples
    const rx = (rng() - 0.5) * width;
    const ry = (rng() - 0.5) * height;
    const rz = (rng() - 0.5) * depth;
    arr[i * 3] = centerX + rx;
    arr[i * 3 + 1] = ry;
    arr[i * 3 + 2] = rz;
  }
  return arr;
}

/** Reusable temp objects to avoid per-frame allocations. */
export const tmpObject = new THREE.Object3D();
export const tmpColor = new THREE.Color();
