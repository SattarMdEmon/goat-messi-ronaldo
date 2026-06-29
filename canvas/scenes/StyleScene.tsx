'use client';

// canvas/scenes/StyleScene.tsx
// Dimension 04 — Style fingerprint. Two overlapping translucent 3D "radar"
// solids: a bipyramid whose equatorial radius on each axis encodes that
// player's share for free-kicks / headers / outside-box / open-play / two-foot.
// Career-level (these splits have no per-season granularity in the seed).

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { messi, ronaldo, type PlayerBase } from '@/data/players';
import { COLORS } from '@/canvas/lib3d';

const AXES = 5;

function pct(n: number, d: number) {
  return d > 0 ? (n / d) * 100 : 0;
}
function fingerprint(p: PlayerBase): number[] {
  const foot = pct(Math.min(p.leftFootGoals, p.rightFootGoals), Math.max(p.leftFootGoals, p.rightFootGoals));
  return [
    pct(p.freeKickGoals, p.goals),
    pct(p.headerGoals, p.goals),
    pct(p.outsideBoxGoals, p.goals),
    pct(p.goals - p.penaltyGoals, p.goals),
    foot,
  ];
}

/** Bipyramid: 5 equatorial verts at per-axis radius, + top/bottom apex. */
function radarGeometry(radii: number[]): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const verts: number[] = [];
  const eq: THREE.Vector3[] = [];
  for (let i = 0; i < AXES; i++) {
    const a = (i / AXES) * Math.PI * 2;
    eq.push(new THREE.Vector3(Math.cos(a) * radii[i], 0, Math.sin(a) * radii[i]));
  }
  const top = new THREE.Vector3(0, 1.5, 0);
  const bottom = new THREE.Vector3(0, -1.5, 0);
  for (let i = 0; i < AXES; i++) {
    const next = (i + 1) % AXES;
    // top face
    verts.push(top.x, top.y, top.z, eq[i].x, eq[i].y, eq[i].z, eq[next].x, eq[next].y, eq[next].z);
    // bottom face
    verts.push(bottom.x, bottom.y, bottom.z, eq[next].x, eq[next].y, eq[next].z, eq[i].x, eq[i].y, eq[i].z);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

function Solid({ radii, color, frozen, dir }: { radii: number[]; color: string; frozen?: boolean; dir: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => radarGeometry(radii), [radii]);
  // dispose the hand-built geometry when it changes / on unmount
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((state) => {
    if (!ref.current || frozen) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.25 * dir;
  });
  return (
    <mesh ref={ref} geometry={geo}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        transparent
        opacity={0.4}
        side={THREE.DoubleSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

export function StyleScene({ frozen }: { frozen?: boolean }) {
  const { mRadii, rRadii } = useMemo(() => {
    const m = fingerprint(messi);
    const r = fingerprint(ronaldo);
    // per-axis normalize by the max of the two, so the leader reaches full radius
    const mR: number[] = [];
    const rR: number[] = [];
    for (let i = 0; i < AXES; i++) {
      const max = Math.max(m[i], r[i]) || 1;
      mR.push(0.5 + (m[i] / max) * 1.6);
      rR.push(0.5 + (r[i] / max) * 1.6);
    }
    return { mRadii: mR, rRadii: rR };
  }, []);

  return (
    <group>
      <Solid radii={mRadii} color={COLORS.messiHex} frozen={frozen} dir={1} />
      <Solid radii={rRadii} color={COLORS.ronaldoHex} frozen={frozen} dir={-1} />
    </group>
  );
}
