'use client';

// canvas/scenes/HeroScene.tsx
// The face-off. Two abstract sculptural forms on a dark stage — deliberately
// NOT likenesses of the players (IP/likeness). Just two living shapes in each
// player's accent, drifting toward each other.

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from '@/canvas/lib3d';

function Form({ sign, color, frozen }: { sign: number; color: string; frozen?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current || frozen) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.25 * sign;
    ref.current.rotation.x = Math.sin(t * 0.3) * 0.15;
    ref.current.position.y = Math.sin(t * 0.5 + sign) * 0.15;
  });
  return (
    <mesh ref={ref} position={[sign * 2.3, 0, 0]}>
      <icosahedronGeometry args={[1.5, 6]} />
      <MeshDistortMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.35}
        roughness={0.25}
        metalness={0.1}
        distort={0.35}
        speed={frozen ? 0 : 1.6}
        toneMapped={false}
      />
    </mesh>
  );
}

export function HeroScene({ frozen }: { frozen?: boolean }) {
  return (
    <group>
      <Form sign={-1} color={COLORS.messiHex} frozen={frozen} />
      <Form sign={1} color={COLORS.ronaldoHex} frozen={frozen} />
    </group>
  );
}
