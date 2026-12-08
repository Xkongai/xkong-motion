/* xkong-motion Studio HDR Raymarching Pipeline (Float16 HDR -> DoF -> Dual-Scale Bloom -> ACES Grade).
 * User scene defines: vec4 renderScene(vec2 fc) returning vec4(linearHDRColor, hitDepth).
 */
(function () {
  const COMMON_GLSL = `
#define PI 3.14159265359

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3) { p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }

float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x),
        mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
        mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}

float vnoise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1, 0)), f.x),
    mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x),
    f.y
  );
}

float fbm(vec3 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s;
}

float fbm2(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) {
    s += a * vnoise2(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / max(k, 1e-5);
  return min(a, b) - h * h * k * 0.25;
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

float sdSphere(vec3 p, float r) { return length(p) - r; }

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdCylinder(vec3 p, float h, float r) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

float sdRoundCylinder(vec3 p, float ra, float rb, float h) {
  vec2 d = vec2(length(p.xz) - 2.0 * ra + rb, abs(p.y) - h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - rb;
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

mat3 camMat(vec3 ro, vec3 ta, float roll) {
  vec3 w = normalize(ta - ro);
  vec3 u = normalize(cross(w, vec3(sin(roll), cos(roll), 0.0)));
  vec3 v = cross(u, w);
  return mat3(u, v, w);
}

float schlick(float cosT, float f0) {
  return f0 + (1.0 - f0) * pow(clamp(1.0 - cosT, 0.0, 1.0), 5.0);
}

vec3 thinFilm(float c) {
  return 0.5 + 0.5 * cos(6.2831853 * (vec3(0.0, 0.33, 0.67) + c));
}

float rectSoftbox(vec3 r, vec3 dir, vec3 up, vec2 halfSize, float softness) {
  float dz = dot(r, dir);
  if (dz <= 0.0) return 0.0;
  vec3 u = normalize(cross(up, dir));
  vec3 v = cross(dir, u);
  vec2 q = vec2(dot(r, u), dot(r, v)) / dz;
  vec2 e = smoothstep(halfSize + softness, halfSize - softness, abs(q));
  return e.x * e.y;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
`;

  function create(stage, opts = {}) {
    const { gl, width: W, height: H } = window.CineGL.createContext(stage, opts.zIndex ?? 0);

    const hdr = window.CineGL.createTarget(gl, W, H, { float: true });
    const dofTarget = window.CineGL.createTarget(gl, W, H, { float: true });
    const dw = Math.max(4, (W / 4) | 0);
    const dh = Math.max(4, (H / 4) | 0);
    const dw2 = Math.max(4, (dw / 2) | 0);
    const dh2 = Math.max(4, (dh / 2) | 0);

    const b1A = window.CineGL.createTarget(gl, dw, dh, { float: true });
    const b1B = window.CineGL.createTarget(gl, dw, dh, { float: true });
    const b2A = window.CineGL.createTarget(gl, dw2, dh2, { float: true });
    const b2B = window.CineGL.createTarget(gl, dw2, dh2, { float: true });

    const head = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uJit;
`;

    const sceneQuad = window.CineGL.createShaderQuad(
      gl,
      head +
        COMMON_GLSL +
        '\n' +
        (opts.uniforms || '') +
        '\n' +
        opts.scene +
        `\nvoid main() {
  vec4 r = renderScene(gl_FragCoord.xy + uJit);
  fragColor = vec4(max(r.rgb, 0.0), r.a);
}`
    );

    const dofQuad = window.CineGL.createShaderQuad(
      gl,
      head +
        `uniform sampler2D sHdr;
uniform float uFocusDist;
uniform float uDof;
void main() {
  vec4 center = texture(sHdr, vUv);
  if (uDof <= 0.001) { fragColor = center; return; }
  float cocCenter = clamp(abs(center.a - uFocusDist) * uDof, 0.0, 10.0);
  if (cocCenter < 0.35) { fragColor = center; return; }
  vec2 px = 1.0 / uRes;
  vec3 acc = center.rgb;
  float wsum = 1.0;
  // 12-tap Golden-Angle Poisson bokeh disc
  for (int i = 1; i <= 12; i++) {
    float fi = float(i);
    float ang = fi * 2.39996323;
    float rad = sqrt(fi / 12.0) * cocCenter;
    vec2 suv = clamp(vUv + vec2(cos(ang), sin(ang)) * rad * px, 0.001, 0.999);
    vec4 s = texture(sHdr, suv);
    float sCoc = clamp(abs(s.a - uFocusDist) * uDof, 0.0, 10.0);
    float w = smoothstep(0.0, rad, sCoc + 0.8);
    acc += s.rgb * w;
    wsum += w;
  }
  fragColor = vec4(acc / wsum, center.a);
}`
    );

    const brightQuad = window.CineGL.createShaderQuad(
      gl,
      head +
        `uniform sampler2D sSrc;
uniform float uThreshold;
void main() {
  vec2 px = 1.0 / uRes;
  vec3 c = vec3(0.0);
  for (int i = -1; i <= 1; i++) {
    for (int j = -1; j <= 1; j++) {
      c += texture(sSrc, clamp(vUv + vec2(float(i), float(j)) * px, 0.001, 0.999)).rgb;
    }
  }
  c /= 9.0;
  float lum = max(c.r, max(c.g, c.b));
  float keep = smoothstep(uThreshold, uThreshold + 0.38, lum);
  fragColor = vec4(c * keep, 1.0);
}`
    );

    const blurQuad = window.CineGL.createShaderQuad(
      gl,
      head +
        `uniform sampler2D sSrc;
uniform vec2 uDir;
void main() {
  vec3 c = texture(sSrc, vUv).rgb * 0.2270270270;
  c += texture(sSrc, clamp(vUv + uDir * 1.3846153846, 0.001, 0.999)).rgb * 0.3162162162;
  c += texture(sSrc, clamp(vUv - uDir * 1.3846153846, 0.001, 0.999)).rgb * 0.3162162162;
  c += texture(sSrc, clamp(vUv + uDir * 3.2307692308, 0.001, 0.999)).rgb * 0.0702702703;
  c += texture(sSrc, clamp(vUv - uDir * 3.2307692308, 0.001, 0.999)).rgb * 0.0702702703;
  fragColor = vec4(c, 1.0);
}`
    );

    const compQuad = window.CineGL.createShaderQuad(
      gl,
      head +
        `uniform sampler2D sScene;
uniform sampler2D sB1;
uniform sampler2D sB2;
uniform float uBloom;
uniform float uExposure;
uniform float uCa;
uniform float uVig;
uniform float uGrain;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 d = vUv - 0.5;
  float k = uCa / 1920.0;
  vec3 col;
  col.r = texture(sScene, clamp(vUv - d * k * 2.0, 0.001, 0.999)).r;
  col.g = texture(sScene, vUv).g;
  col.b = texture(sScene, clamp(vUv + d * k * 2.0, 0.001, 0.999)).b;
  vec3 bloom = texture(sB1, vUv).rgb * 0.62 + texture(sB2, vUv).rgb * 0.92;
  col += bloom * uBloom;
  col *= uExposure;
  col = aces(col);
  col = pow(col, vec3(1.0 / 2.2));
  col *= 1.0 - uVig * smoothstep(0.32, 1.02, length(d * vec2(1.22, 1.0)));
  col += (hash(gl_FragCoord.xy + fract(uTime * 19.3) * 97.0) - 0.5) * uGrain;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
    );

    const defaults = {
      bloom: opts.bloom ?? 0.85,
      bloomThreshold: opts.bloomThreshold ?? 0.85,
      exposure: opts.exposure ?? 1.12,
      dof: opts.dof ?? 0.0,
      focusDist: opts.focusDist ?? 4.0,
      ca: opts.ca ?? 1.2,
      vig: opts.vig ?? 0.34,
      grain: opts.grain ?? 0.018,
    };

    return {
      gl,
      render(t, uniforms = {}, postOv = {}) {
        const p = Object.assign({}, defaults, postOv);

        // 1. HDR scene pass
        sceneQuad.use().set(
          Object.assign(
            {
              uRes: [W, H],
              uTime: t,
              uJit: window.Cine.jitter,
            },
            uniforms
          )
        ).draw(hdr);

        // 2. DoF pass (optional)
        let activeTex = hdr.tex;
        if (p.dof > 0.001) {
          dofQuad.use().set({
            sHdr: { tex: hdr.tex, unit: 0 },
            uRes: [W, H],
            uFocusDist: p.focusDist,
            uDof: p.dof,
          }).draw(dofTarget);
          activeTex = dofTarget.tex;
        }

        // 3. Dual-scale HDR bloom
        brightQuad.use().set({
          sSrc: { tex: activeTex, unit: 0 },
          uRes: [W, H],
          uThreshold: p.bloomThreshold,
        }).draw(b1A);

        blurQuad.use().set({ sSrc: { tex: b1A.tex, unit: 0 }, uDir: [1 / dw, 0] }).draw(b1B);
        blurQuad.use().set({ sSrc: { tex: b1B.tex, unit: 0 }, uDir: [0, 1 / dh] }).draw(b1A);
        blurQuad.use().set({ sSrc: { tex: b1A.tex, unit: 0 }, uDir: [1 / dw2, 0] }).draw(b2B);
        blurQuad.use().set({ sSrc: { tex: b2B.tex, unit: 0 }, uDir: [0, 1 / dh2] }).draw(b2A);
        blurQuad.use().set({ sSrc: { tex: b2A.tex, unit: 0 }, uDir: [1.8 / dw2, 0] }).draw(b2B);
        blurQuad.use().set({ sSrc: { tex: b2B.tex, unit: 0 }, uDir: [0, 1.8 / dh2] }).draw(b2A);

        // 4. Composite & ACES grade to screen
        compQuad.use().set({
          sScene: { tex: activeTex, unit: 0 },
          sB1: { tex: b1A.tex, unit: 1 },
          sB2: { tex: b2A.tex, unit: 2 },
          uTime: t,
          uBloom: p.bloom,
          uExposure: p.exposure,
          uCa: p.ca,
          uVig: p.vig,
          uGrain: p.grain,
        }).draw(null);
      },
    };
  }

  window.CineRM = { create, COMMON_GLSL };
})();
