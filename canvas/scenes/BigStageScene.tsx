'use client';

// canvas/scenes/BigStageScene.tsx
// Dimension 05 — Big stage. A darker arena. Knockout goals scatter as faint
// stars; major international trophies are bright nodes wired into a
// constellation. Career-level (no per-season knockout data in the seed).

import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { messi, ronaldo, type PlayerBase } from '@/data/players';
import { COLORS, seeded, tmpObject } from '@/canvas/lib3d';

function StarField({ player, sign }: { player: PlayerBase; sign: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const color = sign < 0 ? COLORS.messiHex : COLORS.ronaldoHex;
  const count = THREE.MathUtils.clamp(Math.round(player.knockoutGoals / 3), 10, 80);

  const positions = useMemo(() => {
    const rng = seeded(sign < 0 ? 21 : 84);
    return Array.from({ length: count }, () =>
      new THREE.Vector3(
        sign * 2.6 + (rng() - 0.5) * 3.4,
        (rng() - 0.5) * 5,
        (rng() - 0.5) * 3.4,
      ),
    );
  }, [count, sign]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    positions.forEach((p, i) => {
      tmpObject.position.copy(p);
      const s = 0.4 + (i % 5) * 0.12;
      tmpObject.scale.setScalar(s);
      tmpObject.updateMatrix();
      mesh.setMatrixAt(i, tmpObject.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} toneMapped={false} />
    </instancedMesh>
  );
}

function Trophies({ player, sign }: { player: PlayerBase; sign: number }) {
  const color = sign < 0 ? COLORS.messiHex : COLORS.ronaldoHex;
  const points = useMemo(() => {
    const n = player.majorIntlTrophies.length;
    return Array.from({ length: n }, (_, i) => {
      const t = n > 1 ? i / (n - 1) : 0.5;
      return new THREE.Vector3(sign * 2.6 + (t - 0.5) * 2.6, (t - 0.5) * 3, 0.6);
    });
  }, [player, sign]);

  return (
    <group>
      {points.length > 1 && (
        <Line points={points} color={color} lineWidth={1.2} transparent opacity={0.5} />
      )}
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export function BigStageScene({ frozen }: { frozen?: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current || frozen) return;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.12;
  });
  return (
    <group ref={group}>
      <StarField player={messi} sign={-1} />
      <StarField player={ronaldo} sign={1} />
      <Trophies player={messi} sign={-1} />
      <Trophies player={ronaldo} sign={1} />
    </group>
  );
}
