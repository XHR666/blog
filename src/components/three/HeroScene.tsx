import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Color, DoubleSide, Mesh, Vector2 } from 'three';
import { useThemeColors, type ThemePalette } from './useThemeColors';
import { canUseWebGL, isSmallViewport, prefersReducedMotion } from './webgl';

const VERTEX_SHADER = /* glsl */ `
  // Ashima Arts / stegu 3D Simplex Noise (MIT License)
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vNoise;
  varying vec3 vLocalPos;

  void main() {
    float n1 = snoise(normal * 1.15 + vec3(uTime * 0.16, uTime * 0.11, -uTime * 0.09));
    float n2 = snoise(normal * 2.1 - vec3(uTime * 0.08, -uTime * 0.13, uTime * 0.1));
    float displacement = n1 * 0.19 + n2 * 0.06;

    vec3 displaced = position + normal * displacement;
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);

    vNormal = normalize(normalMatrix * normalize(normal + vec3(n2 * 0.22, n1 * 0.18, -n2 * 0.16)));
    vViewPosition = -mvPosition.xyz;
    vNoise = n1 * 0.5 + 0.5;
    vLocalPos = displaced;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uDark;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying float vNoise;
  varying vec3 vLocalPos;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    vec3 normal = normalize(vNormal);

    float ndotv = clamp(abs(dot(normal, viewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.25);

    // Gentle iridescence blend driven by surface normal, position, and slow time
    float waveA = smoothstep(-0.7, 0.85, vLocalPos.y + sin(uTime * 0.22 + vLocalPos.x * 1.4) * 0.25);
    float waveB = smoothstep(-0.4, 0.9, vNoise * 1.2 + vLocalPos.x * 0.35 - 0.15);

    vec3 baseColor = mix(uColorA, uColorB, waveA);
    baseColor = mix(baseColor, uColorC, waveB * 0.52);

    // Soft rim glow and subtle inner highlight
    vec3 lightDir = normalize(vec3(0.6, 0.85, 0.7));
    float softLight = pow(max(dot(normal, lightDir), 0.0), 1.8) * 0.35;
    vec3 rimTint = mix(uColorB, vec3(1.0, 0.97, 0.93), mix(0.55, 0.28, uDark));
    vec3 finalColor = mix(baseColor, rimTint, fresnel * 0.58 + softLight * 0.45);

    float baseAlpha = mix(0.46, 0.38, uDark);
    float alpha = clamp(baseAlpha + fresnel * mix(0.36, 0.42, uDark) + vNoise * 0.08, 0.0, 0.86);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

interface FluidOrbProps {
  palette: ThemePalette;
  detail: number;
  pointerRef: RefObject<Vector2>;
}

function FluidOrb({ palette, detail, pointerRef }: FluidOrbProps) {
  const meshRef = useRef<Mesh>(null);
  const darkValueRef = useRef(palette.isDark ? 1 : 0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new Color(palette.accent) },
      uColorB: { value: new Color(palette.warm) },
      uColorC: { value: new Color(palette.sage) },
      uDark: { value: palette.isDark ? 1 : 0 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value += dt;

    // Smoothly transition theme palette colors
    const colorLerp = Math.min(1, dt * 3.5);
    uniforms.uColorA.value.lerp(palette.accent, colorLerp);
    uniforms.uColorB.value.lerp(palette.warm, colorLerp);
    uniforms.uColorC.value.lerp(palette.sage, colorLerp);
    darkValueRef.current += ((palette.isDark ? 1 : 0) - darkValueRef.current) * colorLerp;
    uniforms.uDark.value = darkValueRef.current;

    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const targetRotY = t * 0.08 + pointerRef.current.x * 0.38;
    const targetRotX = Math.sin(t * 0.12) * 0.08 - pointerRef.current.y * 0.28;
    const targetPosX = pointerRef.current.x * 0.22;
    const targetPosY = Math.sin(t * 0.45) * 0.06 + pointerRef.current.y * 0.14;

    const motionLerp = Math.min(1, dt * 3.0);
    meshRef.current.rotation.y += (targetRotY - meshRef.current.rotation.y) * motionLerp;
    meshRef.current.rotation.x += (targetRotX - meshRef.current.rotation.x) * motionLerp;
    meshRef.current.position.x += (targetPosX - meshRef.current.position.x) * motionLerp;
    meshRef.current.position.y += (targetPosY - meshRef.current.position.y) * motionLerp;
  });

  return (
    <mesh ref={meshRef} scale={1.15}>
      <icosahedronGeometry args={[1, detail]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  );
}

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef(new Vector2(0, 0));
  const palette = useThemeColors();
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [detail, setDetail] = useState(48);

  useEffect(() => {
    if (prefersReducedMotion() || !canUseWebGL()) {
      setSupported(false);
      return;
    }
    setDetail(isSmallViewport() ? 24 : 56);
    setSupported(true);

    const onPointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -(event.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.set(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let inView = true;
    let docVisible = document.visibilityState === 'visible';
    const syncActive = () => setActive(inView && docVisible);

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncActive();
      },
      { threshold: 0.01 },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    const onVisibilityChange = () => {
      docVisible = document.visibilityState === 'visible';
      syncActive();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer.disconnect();
    };
  }, []);

  if (!supported) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0, 3.35], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          setReady(true);
        }}
      >
        <FluidOrb palette={palette} detail={detail} pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
}
