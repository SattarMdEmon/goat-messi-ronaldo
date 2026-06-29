'use client';

// canvas/Scene.tsx
// The single persistent R3F canvas, fixed behind the page. It reads the shared
// useScene store (written by GSAP ScrollTrigger in the DOM) to pick the active
// scene and lerp the camera. Postprocessing (bloom + DoF) only on the high
// quality path; the whole thing is skipped when WebGL is unavailable.

import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Bloom,
  DepthOfField,
  EffectComposer,
} from '@react-three/postprocessing';
import * as THREE from 'three';
import { useScene, type SceneId } from '@/store/useScene';
import { useCapabilities } from '@/lib/capabilities';
import { HeroScene } from './scenes/HeroScene';
import { ScaleScene } from './scenes/ScaleScene';
import { EfficiencyScene } from './scenes/EfficiencyScene';
import { PlaymakingScene } from './scenes/PlaymakingScene';
import { StyleScene } from './scenes/StyleScene';
import { BigStageScene } from './scenes/BigStageScene';
import { LongevityScene } from './scenes/LongevityScene';

// Per-scene camera target + look-at, lerped to as the active scene changes.
const CAM: Record<SceneId, { pos: [number, number, number]; look: [number, number, number] }> = {
  hero: { pos: [0, 0, 9], look: [0, 0, 0] },
  scale: { pos: [0, 0.3, 8.5], look: [0, 0, 0] },
  efficiency: { pos: [0, 1, 7.5], look: [0, 0.4, 0] },
  playmaking: { pos: [0, 0, 8.5], look: [0, 0, 0] },
  style: { pos: [0, 0.2, 6.8], look: [0, 0, 0] },
  bigstage: { pos: [0, 0, 9.5], look: [0, 0, 0] },
  longevity: { pos: [0, 1.2, 9.5], look: [0, -0.6, 0] },
};

function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const active = useScene((s) => s.active);
  const progress = useScene((s) => s.progress);
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0, 9));
  const look = useRef(new THREE.Vector3(0, 0, 0));

  useFrame(() => {
    const t = CAM[active];
    // subtle dolly with in-scene progress
    target.current.set(t.pos[0], t.pos[1], t.pos[2] - progress * 0.6);
    look.current.set(t.look[0], t.look[1], t.look[2]);
    const lerp = reducedMotion ? 1 : 0.06;
    camera.position.lerp(target.current, lerp);
    camera.lookAt(look.current);
  });
  return null;
}

function FadeIn({ children, reducedMotion }: { children: React.ReactNode; reducedMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const v = useRef(reducedMotion ? 1 : 0.8);
  useFrame(() => {
    if (!ref.current) return;
    v.current += (1 - v.current) * 0.12;
    ref.current.scale.setScalar(v.current);
  });
  return <group ref={ref}>{children}</group>;
}

function SceneSwitch({ frozen, lowQuality }: { frozen: boolean; lowQuality: boolean }) {
  const active = useScene((s) => s.active);
  const node = useMemo(() => {
    // Heaviest scenes are skipped on low-power devices; their 2D chart fallback
    // is shown in the DOM overlay instead.
    if (lowQuality && (active === 'scale' || active === 'longevity')) return null;
    switch (active) {
      case 'hero':
        return <HeroScene frozen={frozen} />;
      case 'scale':
        return <ScaleScene frozen={frozen} />;
      case 'efficiency':
        return <EfficiencyScene frozen={frozen} />;
      case 'playmaking':
        return <PlaymakingScene frozen={frozen} />;
      case 'style':
        return <StyleScene frozen={frozen} />;
      case 'bigstage':
        return <BigStageScene frozen={frozen} />;
      case 'longevity':
        return <LongevityScene frozen={frozen} />;
    }
  }, [active, frozen, lowQuality]);

  return (
    <Suspense fallback={null}>
      {/* key forces remount per scene so geometries dispose between scenes */}
      <FadeIn key={active} reducedMotion={frozen}>
        {node}
      </FadeIn>
    </Suspense>
  );
}

export function Scene() {
  const caps = useCapabilities();
  const inView = useScene((s) => s.inView);

  // No WebGL -> render nothing; the DOM story + charts carry the content.
  if (caps.ready && caps.quality === 'off') return null;

  const frozen = caps.reducedMotion;
  const highQuality = caps.quality === 'high';

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 9], fov: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      >
        <color attach="background" args={['#07080c']} />
        <fog attach="fog" args={['#07080c', 9, 22]} />
        <ambientLight intensity={0.4} />
        <pointLight position={[6, 6, 8]} intensity={120} color="#ffffff" />
        <pointLight position={[-6, -3, 4]} intensity={60} color="#4cc9f0" />
        <pointLight position={[6, -3, 4]} intensity={60} color="#f72585" />

        <CameraRig reducedMotion={frozen} />
        <SceneSwitch frozen={frozen} lowQuality={!highQuality} />

        {highQuality && (
          <EffectComposer>
            <Bloom
              intensity={0.9}
              luminanceThreshold={0.2}
              luminanceSmoothing={0.5}
              mipmapBlur
            />
            <DepthOfField focusDistance={0.01} focalLength={0.06} bokehScale={2.2} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
