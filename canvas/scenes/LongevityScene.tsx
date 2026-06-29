'use client';

// canvas/scenes/LongevityScene.tsx
// Dimension 06 — Longevity. Two ribbons flow across the career; ribbon height =
// goals that season. Subscribes to the filter AND the axis: in Age mode the
// ribbons realign on a shared age scale — the most vivid view of the
// "Ronaldo is 2.4 years older" insight.

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { periodSeries } from '@/lib/chartData';
import { useFilter } from '@/store/useFilter';
import { COLORS } from '@/canvas/lib3d';

interface Pt {
  x: number;
  y: number;
}

function Ribbon({ pts, z, color, frozen }: { pts: Pt[]; z: number; color: string; frozen?: boolean }) {
  const ref = useRef<THREE.Mesh>(null);

  const geo = useMemo(() => {
    if (pts.length < 2) return null;
    const g = new THREE.BufferGeometry();
    const verts: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      // two triangles between vertical edges at a and b
      verts.push(a.x, 0, z, a.x, a.y, z, b.x, b.y, z);
      verts.push(a.x, 0, z, b.x, b.y, z, b.x, 0, z);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
  }, [pts, z]);

  // dispose the manually-built geometry when it changes / unmounts
  useEffect(() => () => geo?.dispose(), [geo]);

  useFrame((state) => {
    if (!ref.current || frozen) return;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.06;
  });

  if (!geo) return null;
  return (
    <group>
      <mesh ref={ref} geometry={geo}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <Line points={pts.map((p) => [p.x, p.y, z] as [number, number, number])} color={color} lineWidth={2} />
    </group>
  );
}

export function LongevityScene({ frozen }: { frozen?: boolean }) {
  const axis = useFilter((s) => s.axis);
  const range = useFilter((s) => s.range);

  const { mPts, rPts } = useMemo(() => {
    const data = periodSeries(axis, range);
    if (data.length === 0) return { mPts: [], rPts: [] };
    const xs = data.map((d) => d.axisValue);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const spanX = maxX - minX || 1;
    const maxY = Math.max(1, ...data.map((d) => Math.max(d.messiGoals, d.ronaldoGoals)));
    const yScale = 3.6 / maxY;
    const mapX = (v: number) => ((v - minX) / spanX) * 8 - 4;
    const mPts = data.map((d) => ({ x: mapX(d.axisValue), y: d.messiGoals * yScale }));
    const rPts = data.map((d) => ({ x: mapX(d.axisValue), y: d.ronaldoGoals * yScale }));
    return { mPts, rPts };
  }, [axis, range]);

  return (
    <group position={[0, -1.4, 0]}>
      <Ribbon pts={mPts} z={-0.7} color={COLORS.messiHex} frozen={frozen} />
      <Ribbon pts={rPts} z={0.7} color={COLORS.ronaldoHex} frozen={frozen} />
    </group>
  );
}
