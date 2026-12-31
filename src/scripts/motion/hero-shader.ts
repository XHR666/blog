export const HERO_VERTEX_SHADER = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const HERO_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uProgress;
uniform vec2 uResolution;
uniform float uFeather;
uniform vec3 uInk;

// Ashima / stegu 2D Simplex Noise (MIT)
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,   // (3.0 - sqrt(3.0)) / 6.0
    0.366025403784439,   // 0.5 * (sqrt(3.0) - 1.0)
    -0.577350269189626,  // -1.0 + 2.0 * C.x
    0.024390243902439    // 1.0 / 41.0
  );

  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);

  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;

  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));

  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;

  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// 5-octave fBm (lacunarity = 2.0, gain = 0.5)
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 5; i++) {
    value += amplitude * snoise(p * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0) * 2.4;
  p += vec2(uTime * 0.025, -uTime * 0.018);

  // Domain warping for organic ink/mist dissolution
  vec2 q = vec2(fbm(p), fbm(p + vec2(5.2, 1.3)));
  float f = fbm(p + 0.35 * q);
  float noiseVal = clamp(0.5 + 0.75 * f, 0.0, 1.0);

  // Exact boundary clearance (with explicit endpoint guard against float rounding):
  //   uProgress = 0.0 -> threshold = -uFeather    -> edge1 = 0.0 -> alpha === 1.0
  //   uProgress = 1.0 -> threshold = 1.0+uFeather -> edge0 = 1.0 -> alpha === 0.0
  float threshold = mix(-uFeather, 1.0 + uFeather, uProgress);
  float alpha = smoothstep(threshold - uFeather, threshold + uFeather, noiseVal);
  if (uProgress <= 0.0) alpha = 1.0;
  if (uProgress >= 1.0) alpha = 0.0;

  // Subtle translucent bleed near the dissolving ink edge
  float edge = alpha * (1.0 - alpha) * 4.0;
  vec3 col = mix(uInk, uInk * 0.82 + 0.18, edge * 0.35);

  gl_FragColor = vec4(col, alpha);
}
`;
