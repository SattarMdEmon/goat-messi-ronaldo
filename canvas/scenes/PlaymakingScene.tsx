'use client';

// canvas/scenes/PlaymakingScene.tsx
// Dimension 03 — Playmaking & the weighted metric. Each player is a hub with
// orbiting creation-nodes wired back to it; the node count + glow scale with
// the windowed goal-equivalents (goals + assists/ratio). A flow field of
// creation, not just finishing.

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { messi, ronaldo, type PlayerBase } from '@/data/players';
import { aggregateWindow } from '@/lib/window';
import { useFilter } from '@/store/useFilter';
import { COLORS, seeded } from '@/canvas/lib3d';

function Hub({
  player,
  sign,
  ge,
  frozen,
}: {
  player: PlayerBase;
  sign: number;
  ge: number;
  frozen?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const color = sign < 0 ? COLORS.messiHex : COLORS.ronaldoHex;
  const center = useMemo(() => new THREE.Vector3(sign * 2.7, 0, 0), [sign]);

  const nodes = useMemo(() => {
    const n = THREE.MathUtils.clamp(Math.round(ge / 28), 6, 22);
    const rng = seeded(player.id === 'messi' ? 3 : 7);
    return Array.from({ length: n }, () => {
      const u = rng();
      const v = rng();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 1.4 + rng() * 0.6;
      return new THREE.Vector3(
        center.x + r * Math.sin(phi) * Math.cos(theta),
        center.y + r * Math.cos(phi),
        center.z + r * Math.sin(phi) * Math.sin(theta),
      );
    });
  }, [ge, player.id, center]);

  const hubScale = THREE.MathUtils.clamp(0.5 + ge / 1600, 0.5, 1.4);

  useFrame((state) => {
    if (!group.current || frozen) return;
    group.current.rotation.y = state.clock.elapsedTime * 0.18 * sign;
  });

  return (
    <group ref={group}>
      {/* connections */}
      {nodes.map((p, i) => (
        <Line
          key={i}
          points={[center, p]}
          color={color}
          lineWidth={1}
          transparent
          opacity={0.35}
        />
      ))}
      {/* creation nodes */}
      {nodes.map((p, i) => (
        <mesh key={`n${i}`} position={p}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}
      {/* hub */}
      <mesh position={center} scale={hubScale}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.1} roughness={0.3} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function PlaymakingScene({ frozen }: { frozen?: boolean }) {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);
  const mGe = aggregateWindow(messi, axis, range).derived.goalEquivalents;
  const rGe = aggregateWindow(ronaldo, axis, range).derived.goalEquivalents;

  return (
    <group>
      <Hub player={messi} sign={-1} ge={mGe} frozen={frozen} />
      <Hub player={ronaldo} sign={1} ge={rGe} frozen={frozen} />
    </group>
  );
}
