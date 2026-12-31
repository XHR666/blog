export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = edge1 - edge0;
  if (denom === 0) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / denom);
  return t * t * (3 - 2 * t);
}

/**
 * Mirrors the GLSL fragment shader alpha equation in `hero-shader.ts`:
 *   threshold = mix(-feather, 1 + feather, progress)
 *   alpha     = smoothstep(threshold - feather, threshold + feather, clamp(noise, 0, 1))
 *
 * Guarantees:
 *   progress = 0 -> alpha === 1 for every noise value in [0, 1]
 *   progress = 1 -> alpha === 0 for every noise value in [0, 1]
 */
export function dissolveAlpha(noise: number, progress: number, feather = 0.12): number {
  const n = clamp01(noise);
  const p = clamp01(progress);
  if (p <= 0) return 1;
  if (p >= 1) return 0;
  const threshold = mix(-feather, 1 + feather, p);
  return smoothstep(threshold - feather, threshold + feather, n);
}
