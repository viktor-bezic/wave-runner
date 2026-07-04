export const waveVertexShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAmplitude;
  uniform float uFrequency;
  uniform float uSpeed;
  uniform float uNoiseScale;
  uniform float uWaveInfluence;
  uniform int uShapeType;

  attribute vec3 position;
  attribute vec2 uv;
  attribute vec3 normal;

  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUV;
  varying float vHeight;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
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
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  vec2 sampleCoords(vec3 pos) {
    if (uShapeType == 0) {
      return pos.xz;
    }
    return pos.xz * 0.65 + pos.xy * 0.35;
  }

  float getHeight(vec2 pos) {
    float t = uTime * uSpeed;
    float wave1 = sin(pos.x * uFrequency + t) * cos(pos.y * uFrequency * 0.8 + t * 0.7);
    float wave2 = sin(pos.x * uFrequency * 1.5 - t * 0.5) * sin(pos.y * uFrequency * 1.2 + t * 1.1);
    float wave3 = cos((pos.x + pos.y) * uFrequency * 0.6 + t * 0.3);
    float waves = (wave1 * 0.5 + wave2 * 0.3 + wave3 * 0.2) * uAmplitude;
    float noise = snoise(vec3(pos * 1.5, t * 0.4)) * uNoiseScale;
    float noise2 = snoise(vec3(pos * 3.0, t * 0.2)) * uNoiseScale * 0.3;
    return (waves + noise + noise2) * uWaveInfluence;
  }

  void main() {
    vec3 pos = position;
    vec3 n = normalize(normal);
    vec2 coords = sampleCoords(pos);
    float h = getHeight(coords);

    if (uShapeType == 0) {
      pos.y += h;
      float eps = 0.01;
      float hx = getHeight(coords + vec2(eps, 0.0));
      float hz = getHeight(coords + vec2(0.0, eps));
      n = normalize(vec3(h - hx, eps, h - hz));
    } else {
      float radialScale = uShapeType == 1 ? 0.35 : 0.28;
      pos += n * h * radialScale;
      n = normalize(normal + n * h * 0.15);
    }

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vPosition = worldPosition.xyz;
    vNormal = normalize(normalMatrix * n);
    vUV = uv;
    vHeight = h;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const waveFragmentShader = /* glsl */ `
  precision highp float;

  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUV;
  varying float vHeight;

  uniform float uTime;
  uniform float uAmplitude;
  uniform int uColorMode;
  uniform vec3 uLightDir;
  uniform vec3 uCameraPos;

  vec3 oceanGradient(float t) {
    vec3 deep = vec3(0.02, 0.04, 0.15);
    vec3 mid = vec3(0.0, 0.25, 0.55);
    vec3 shallow = vec3(0.1, 0.6, 0.75);
    vec3 foam = vec3(0.85, 0.95, 1.0);
    if (t < 0.33) return mix(deep, mid, t / 0.33);
    if (t < 0.66) return mix(mid, shallow, (t - 0.33) / 0.33);
    return mix(shallow, foam, (t - 0.66) / 0.34);
  }

  vec3 thermalGradient(float t) {
    vec3 cold = vec3(0.0, 0.0, 0.3);
    vec3 cool = vec3(0.0, 0.3, 0.7);
    vec3 warm = vec3(0.9, 0.5, 0.0);
    vec3 hot = vec3(1.0, 0.9, 0.2);
    if (t < 0.33) return mix(cold, cool, t / 0.33);
    if (t < 0.66) return mix(cool, warm, (t - 0.33) / 0.33);
    return mix(warm, hot, (t - 0.66) / 0.34);
  }

  vec3 neonGradient(float t) {
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.0, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
  }

  vec3 monochromeGradient(float t) {
    return vec3(t * 0.9 + 0.1);
  }

  vec3 sunsetGradient(float t) {
    vec3 dusk = vec3(0.12, 0.05, 0.22);
    vec3 rose = vec3(0.65, 0.18, 0.38);
    vec3 ember = vec3(0.95, 0.35, 0.12);
    vec3 gold = vec3(1.0, 0.72, 0.28);
    if (t < 0.33) return mix(dusk, rose, t / 0.33);
    if (t < 0.66) return mix(rose, ember, (t - 0.33) / 0.33);
    return mix(ember, gold, (t - 0.66) / 0.34);
  }

  vec3 forestGradient(float t) {
    vec3 deep = vec3(0.02, 0.1, 0.05);
    vec3 pine = vec3(0.06, 0.32, 0.16);
    vec3 moss = vec3(0.18, 0.52, 0.22);
    vec3 canopy = vec3(0.55, 0.78, 0.32);
    if (t < 0.33) return mix(deep, pine, t / 0.33);
    if (t < 0.66) return mix(pine, moss, (t - 0.33) / 0.33);
    return mix(moss, canopy, (t - 0.66) / 0.34);
  }

  vec3 glacierGradient(float t) {
    vec3 abyss = vec3(0.02, 0.04, 0.1);
    vec3 depth = vec3(0.05, 0.22, 0.42);
    vec3 ice = vec3(0.32, 0.7, 0.85);
    vec3 frost = vec3(0.9, 0.96, 1.0);
    if (t < 0.33) return mix(abyss, depth, t / 0.33);
    if (t < 0.66) return mix(depth, ice, (t - 0.33) / 0.33);
    return mix(ice, frost, (t - 0.66) / 0.34);
  }

  void main() {
    float normalizedHeight = clamp((vHeight / max(uAmplitude, 0.001) + 1.0) * 0.5, 0.0, 1.0);

    vec3 baseColor;
    if (uColorMode == 0) baseColor = oceanGradient(normalizedHeight);
    else if (uColorMode == 1) baseColor = thermalGradient(normalizedHeight);
    else if (uColorMode == 2) baseColor = neonGradient(normalizedHeight);
    else if (uColorMode == 3) baseColor = monochromeGradient(normalizedHeight);
    else if (uColorMode == 4) baseColor = sunsetGradient(normalizedHeight);
    else if (uColorMode == 5) baseColor = forestGradient(normalizedHeight);
    else baseColor = glacierGradient(normalizedHeight);

    vec3 N = normalize(vNormal);
    vec3 L = normalize(uLightDir);
    vec3 V = normalize(uCameraPos - vPosition);
    vec3 H = normalize(L + V);

    float diffuse = max(dot(N, L), 0.0);
    float specular = pow(max(dot(N, H), 0.0), 64.0);
    float ambient = 0.15;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.4;

    vec3 color = baseColor * (ambient + diffuse * 0.7) + vec3(1.0) * specular * 0.5 + baseColor * rim;

    float dist = length(uCameraPos - vPosition);
    float fog = 1.0 - exp(-dist * 0.06);
    vec3 fogColor = vec3(0.02, 0.02, 0.05);
    color = mix(color, fogColor, fog);

    gl_FragColor = vec4(color, 1.0);
  }
`;
