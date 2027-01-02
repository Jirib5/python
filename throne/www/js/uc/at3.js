// Koşan atın bacakları (2.82): tek parça modelin köşeleri ekran kartında kalça ve dizden bükülür; ek model ya da kemik gerekmez.
const BAS = `#include <common>
uniform float uF, uH;
vec3 atBuk(vec3 p, out float ab){ ab = 0.0; if (uH < 0.001) return p;
  float on = step(0.3, p.z), ar = step(p.z, -0.3), ba = (on + ar) * step(abs(p.x), 0.242) * smoothstep(1.04, 0.8, p.y);
  if (p.z < -0.86 && p.y < 1.27) { float w = smoothstep(1.27, 0.5, p.y); p.x += sin(uF * 0.5) * 0.11 * w * uH; p.z -= w * 0.3 * uH; p.y += w * 0.16 * uH; return p; }
  if (ba < 0.001) return p; float fz = uF + (on > 0.5 ? 2.5 : 0.0) + (p.x > 0.0 ? 0.55 : 0.0), a = sin(fz) * 0.72 * uH * ba, hz = on > 0.5 ? 0.5 : -0.58, yon = on > 0.5 ? 1.0 : -1.0;
  float k = smoothstep(0.6, 0.48, p.y) * max(0.0, cos(fz)) * 1.25 * uH; vec2 D = vec2(on > 0.5 ? 0.5 : -0.74, 0.54), q = vec2(p.z, p.y) - D; float c = cos(k), s = sin(k); q = vec2(c * q.x + s * q.y, -s * q.x + c * q.y); p.z = D.x + q.x; p.y = D.y + q.y;
  vec2 H = vec2(hz, 1.0); q = vec2(p.z, p.y) - H; c = cos(a); s = sin(a); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y); p.z = H.x + q.x; p.y = H.y + q.y; ab = a; return p; }`;
export function atMat(m, U = { uF: { value: 0 }, uH: { value: 0 } }) {
  m.onBeforeCompile = s => { s.uniforms.uF = U.uF; s.uniforms.uH = U.uH; s.vertexShader = s.vertexShader.replace("#include <common>", BAS).replace("#include <begin_vertex>", "float atA; vec3 transformed = atBuk(vec3(position), atA);"); }; m.customProgramCacheKey = () => "at3"; return U;
}
