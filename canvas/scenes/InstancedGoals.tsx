'use client';

// canvas/scenes/InstancedGoals.tsx
// One InstancedMesh per player => one draw call each. Each instance is a goal.
// Used by the Scale and Efficiency scenes. Count is driven by the filtered
// goal total; layout is either a soft column (volume) or a tight, tall bar
// whose height encodes a per-90 rate (efficiency).

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { columnPositions, tmpObject } from '@/canvas/lib3d';

const MAX = 1000; // windowed club goals never approach this

interface InstancedGoalsProps {
  count: number;
  color: string;
  sign: number; // -1 left (messi), +1 right (ronaldo)
  seed: number;
  /** 0..1 — morphs layout from volume-column (0) to efficiency-bar (1). */
  density: number;
  /** Bar height for the efficiency layout (per-90 scaled). */
  barHeight: number;
  frozen?: boolean;
}

export function InstancedGoals({
  count,
  color,
  sign,
  seed,
  density,
  barHeight,
  frozen,
}: InstancedGoalsProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const clamped = Math.min(Math.max(0, Math.round(count)), MAX);

  // Two stable target layouts; we lerp between them by `density`.
  const layouts = useMemo(() => {
    const volume = columnPositions(MAX, sign, seed, 2.6, 5.2, 2.6);
    // efficiency: a slim, tall column whose height = barHeight
    const eff = columnPositions(MAX, sign, seed + 1, 1.1, barHeight, 1.1);
    return { volume, eff };
  }, [sign, seed, barHeight]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < clamped; i++) {
      const vx = layouts.volume[i * 3];
      const vy = layouts.volume[i * 3 + 1];
      const vz = layouts.volume[i * 3 + 2];
      const ex = layouts.eff[i * 3];
      const ey = layouts.eff[i * 3 + 1];
      const ez = layouts.eff[i * 3 + 2];
      tmpObject.position.set(
        THREE.MathUtils.lerp(vx, ex, density),
        THREE.MathUtils.lerp(vy, ey, density),
        THREE.MathUtils.lerp(vz, ez, density),
      );
      tmpObject.updateMatrix();
      mesh.setMatrixAt(i, tmpObject.matrix);
    }
    mesh.count = clamped;
    mesh.instanceMatrix.needsUpdate = true;
  }, [clamped, density, layouts]);

  // Gentle drift so the cloud feels alive (skipped when frozen / reduced-motion).
  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh || frozen) return;
    mesh.rotation.y = Math.sin(state.clock.elapsedTime * 0.12 + sign) * 0.06;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, MAX]} frustumCulled={false}>
      <boxGeometry args={[0.07, 0.07, 0.07]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.4}
        toneMapped={false}
        roughness={0.4}
      />
    </instancedMesh>
  );
}
