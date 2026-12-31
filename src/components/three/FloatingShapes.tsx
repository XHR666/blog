import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import type { Group } from 'three';
import { useThemeColors } from './useThemeColors';
import { canUseWebGL, prefersReducedMotion } from './webgl';

function FrostedCluster() {
  const groupRef = useRef<Group>(null);
  const palette = useThemeColors();
  const accent = palette.accent.getStyle();
  const warm = palette.warm.getStyle();
  const sage = palette.sage.getStyle();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.14;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.08;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.55}>
        <mesh position={[-1.25, 0.15, 0.1]}>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshPhysicalMaterial
            color={accent}
            roughness={0.38}
            metalness={0.05}
            transparent
            opacity={0.78}
            clearcoat={0.4}
            clearcoatRoughness={0.3}
          />
        </mesh>
      </Float>

      <Float speed={1.15} rotationIntensity={0.45} floatIntensity={0.45}>
        <mesh position={[0.15, -0.1, 0.35]}>
          <torusGeometry args={[0.52, 0.18, 24, 64]} />
          <meshPhysicalMaterial
            color={warm}
            roughness={0.42}
            metalness={0.04}
            transparent
            opacity={0.82}
            clearcoat={0.35}
            clearcoatRoughness={0.35}
          />
        </mesh>
      </Float>

      <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.6}>
        <mesh position={[1.38, 0.22, -0.2]}>
          <octahedronGeometry args={[0.62, 0]} />
          <meshPhysicalMaterial
            color={sage}
            roughness={0.36}
            metalness={0.05}
            transparent
            opacity={0.76}
            clearcoat={0.45}
            clearcoatRoughness={0.25}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function FloatingShapes() {
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !canUseWebGL()) {
      setSupported(false);
      return;
    }
    setSupported(true);

    const observer = new IntersectionObserver(
      (entries) => setActive(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.01 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="not-prose relative my-8 h-[300px] w-full overflow-hidden rounded-[1.25rem] border border-border bg-bg-subtle sm:h-[320px]"
    >
      {/* Subtle static ambient backdrop for instant paint and WebGL fallback */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 45%, color-mix(in srgb, var(--color-accent-hex) 22%, transparent), transparent 52%), radial-gradient(circle at 55% 58%, color-mix(in srgb, var(--color-accent-warm) 22%, transparent), transparent 48%), radial-gradient(circle at 80% 42%, color-mix(in srgb, var(--color-accent-sage) 24%, transparent), transparent 50%)',
        }}
      />

      {supported && (
        <div
          className="relative h-full w-full transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <Canvas
            dpr={[1, 1.5]}
            frameloop={active ? 'always' : 'never'}
            camera={{ position: [0, 0, 4.4], fov: 38 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              setReady(true);
            }}
          >
            <ambientLight intensity={0.85} />
            <directionalLight position={[4, 5, 5]} intensity={1.1} />
            <directionalLight position={[-4, -2, 3]} intensity={0.45} color="#f2c6a0" />
            <FrostedCluster />
          </Canvas>
        </div>
      )}
    </div>
  );
}
