// İstanbul surunun 3B şantiyesi ve kuşatması: gedik, moloz, iskele, vinç, ustalar, kuşatan ordugâh.
// Yalnız çizer: hasarın ne kadar olduğunu (0–1) ve ne olduğunu (kuşatma, onarım, yükseltme) atlas.js oyunun kaydından okuyup söyler.
import * as T from "./three.js";
import { rasgele } from "./sahne.js";
const SIN = Math.sin(32 * Math.PI / 180);   // atlas3.js ile aynı bakış eğimi

// Surun yere bastığı çizgi, kasaba resminin pikseliyle: batı köşesi, ön köşe, doğu köşesi (üç kademede de aynı)
const W = (x, y) => [(x - 960) / 100, (y - 540) / 100 / SIN];
const L = W(290, 485), F = W(470, 573), R = W(652, 476);
const ara = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ZEMIN = .36;   // kasaba toprağının yüksekliği
// Gedikler: [x pikseli, yarı en (birim), hangi yüz]. Sıra, hasar arttıkça açılma sırasıdır.
export const GEDIK = [[556, .36, 1], [350, .2, 0], [604, .2, 1]];
const gyer = ([x, , yuz]) => { const X = (x - 960) / 100, [a, b] = yuz ? [F, R] : [L, F]; return ara(a, b, (X - a[0]) / (b[0] - a[0])); };
// hasar (0–1) → her gediğin derinliği
export const derin = h => [Math.min(1, Math.max(0, (h - .12) / .6)), Math.min(1, Math.max(0, (h - .45) / .5)), Math.min(1, Math.max(0, (h - .6) / .4))];

const HEX = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
class Yigin {   // küçük parçaları tek çizimde toplar. an: [tür, evre, a, b] köşe gölgelendiricisinde hareket
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.o = []; this.g = []; }
  golge(x, z, r, b = r * .62) { this.g.push([x + r * .35, z + b * .25, r, b]); return this; }
  ekle(g, renk, x, y, z, { s = [1, 1, 1], ry = 0, rx = 0, rz = 0, an = [0, 0, 0, 0], kok = null } = {}) {
    const q = g.index ? g.toNonIndexed() : g.clone(), m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), new T.Vector3(...s)); q.applyMatrix4(m);
    const P = q.attributes.position, N = q.attributes.normal, k = HEX(renk), ko = kok || [x, 0, z];
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(...k); this.a.push(...an); this.o.push(...ko); } q.dispose(); return this;
  }
  ag(s, ek = {}) {
    const g = new T.BufferGeometry(), t = (ad, d, n) => g.setAttribute(ad, new T.BufferAttribute(new Float32Array(d), n)); t("position", this.p, 3); t("normal", this.n, 3); t("renk", this.c, 3); t("an", this.a, 4); t("kok", this.o, 3);
    const m = new T.ShaderMaterial({ uniforms: { zaman: s.ortak.zaman, gece: s.ortak.gece, mevsim: s.ortak.mevsim, boy: { value: 1 }, ...ek }, side: T.DoubleSide,
      vertexShader: `attribute vec3 renk,kok;attribute vec4 an;uniform float zaman,boy;varying vec3 c,nn,ky;varying float yk;
       void main(){vec3 p=position,n=normal;c=renk;ky=position;
        if(an.x>.5&&an.x<1.5){float t=zaman*.11+an.y,q=abs(fract(t)*2.-1.),y=fract(t)<.5?-1.:1.;p.x+=an.z*(q-.5);p.z+=an.w*(q-.5);p.y+=abs(sin(zaman*6.+an.y*40.))*.018;}
        else if(an.x>1.5&&an.x<2.5){p.y+=(.5-.5*cos(zaman*.7+an.y))*an.z;}
        else if(an.x>2.5&&an.x<3.5){float b=max(0.,sin(zaman*4.2+an.y*9.));vec3 k=vec3(kok.x,an.z,kok.z);p=k+(p-k)*(1.+b*.0)+vec3(0.,-b*.05,0.);}
        else if(an.x>3.5){p.z+=sin(zaman*3.+p.x*9.)*.03*an.z*(p.x-kok.x);p.y+=sin(zaman*2.3+p.x*7.)*.02*(p.x-kok.x);}
        yk=p.y;p.y=mix(kok.y,p.y,boy);if(kok.y<0.)p.xz=mix(kok.xz,p.xz,.35+.65*boy);nn=n;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float gece;uniform vec4 mevsim;varying vec3 c,nn,ky;varying float yk;float h1(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}float gr(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+1.),f.x),f.y),f.z);}void main(){vec3 n=normalize(nn);if(!gl_FrontFacing)n=-n;float l=.52+.62*max(0.,dot(n,normalize(vec3(-.45,.75,.5))));vec3 q=c*mix(vec3(.86,.9,1.06),vec3(1.1,1.03,.9),clamp(l,0.,1.))*l;q*=.70+.5*gr(ky*vec3(38.,16.,38.))+.14*gr(ky*90.);q*=mix(.62,1.,smoothstep(0.,.13,ky.y));q=mix(q,vec3(dot(q,vec3(.3,.59,.11))),.12);q=mix(q,vec3(.92,.95,1.),mevsim.z*smoothstep(.55,.9,n.y)*.75);q=mix(q,q*vec3(.3,.38,.62),gece);gl_FragColor=vec4(q,1.);}` });
    const o = new T.Mesh(g, m); o.position.y = ZEMIN; o.frustumCulled = false; o.renderOrder = 4; o.visible = false; s.s.add(o);
    if (this.g.length) {
      const p = [], u = []; for (const [x, z, a, b] of this.g) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(x + i * a, .012, z + j * b); u.push(i, j); }
      const q = new T.BufferGeometry(); q.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); q.setAttribute("uv", new T.BufferAttribute(new Float32Array(u), 2));
      const k = new T.Mesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { boy: m.uniforms.boy }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float boy;varying vec2 u;void main(){gl_FragColor=vec4(.09,.08,.02,.5*boy*smoothstep(1.,.15,length(u)));}" })); k.frustumCulled = false; k.renderOrder = 3.9; o.add(k);
    }
    return o;
  }
}
const KUTU = new T.BoxGeometry(1, 1, 1), SIL = new T.CylinderGeometry(.5, .5, 1, 9), KON = new T.CylinderGeometry(0, .5, 1, 9), CAD = new T.CylinderGeometry(.03, .5, 1, 18), DIK = new T.CylinderGeometry(.5, .53, 1, 18), TAS = new T.IcosahedronGeometry(.5, 0), KURE = new T.IcosahedronGeometry(.5, 1);
const AHSAP = 0x8a6238, AHSAP2 = 0xa67a48, KUFEKI = [0xb7a37a, 0xa59069, 0xc4b189, 0x92805c];

// Ayakta bir insan: kaftan, baş, başlık. an yürüyüş ya da çalışma
function insan(y, x, z, kaftan, baslik, an, h = 0) {
  const o = { an, kok: [x, h, z] }; if (!h && an[0] !== 1) y.golge(x, z, .075);
  y.ekle(KON, kaftan, x, h + .085, z, { ...o, s: [.11, .17, .11] }).ekle(KUTU, kaftan, x, h + .125, z, { ...o, s: [.07, .07, .05] }).ekle(KURE, 0xd9a577, x, h + .18, z, { ...o, s: [.05, .055, .05] }).ekle(KURE, baslik, x, h + .21, z, { ...o, s: [.065, .04, .065] });
}
// iki nokta arası iskele; dis: duvarın dışına doğru pay
function iskele(y, a, b, boy, kat, zar) {
  const dx = b[0] - a[0], dz = b[1] - a[1], u = Math.hypot(dx, dz), ex = dx / u, ez = dz / u, nx = -ez, nz = ex, ry = Math.atan2(-dz, dx), n = Math.max(2, Math.round(u / .26));
  const yer = (t, d) => [a[0] + ex * t + nx * d, a[1] + ez * t + nz * d], s = nz > 0 ? 1 : -1;
  for (let i = 0; i <= n; i++) for (const d of [.07, .23]) { const [x, z] = yer(u * i / n, d * s), h = boy * (1 + zar() * .09); y.golge(x, z, .08); y.ekle(SIL, zar() < .5 ? AHSAP : 0x77522d, x, h / 2, z, { s: [.026, h, .026], rz: (zar() - .5) * .04 }); }
  for (let k = 1; k <= kat; k++) { const h = boy * k / (kat + .35), [x, z] = yer(u / 2, .15 * s); y.ekle(KUTU, k % 2 ? AHSAP2 : 0x9a6f40, x, h, z, { s: [u * 1.03, .02, .17], ry }); const [x2, z2] = yer(u / 2, .24 * s); y.ekle(KUTU, AHSAP, x2, h + .09, z2, { s: [u * 1.03, .014, .014], ry }); }
  for (let i = 0; i < n; i += 2) { const [x, z] = yer(u * (i + .5) / n, .245 * s), h = boy / (kat + .35), g = u / n; y.ekle(KUTU, 0x77522d, x, h * .55, z, { s: [Math.hypot(g, h), .016, .016], ry, rz: Math.atan2(h, g) * (i % 4 ? 1 : -1) }); }
  return { yer: (t, d) => yer(u * t, d * s), ex, ez, u };
}

export class Santiye {
  constructor(s, { azHareket = false, renk = 0xb0392b } = {}) {
    this.s = s; this.az = azHareket; const ton = (a, b, t) => [16, 8, 0].reduce((v, k) => v | Math.round((a >> k & 255) * (1 - t) + (b >> k & 255) * t) << k, 0), KF = [ton(renk, 0x6b5540, .45), ton(renk, 0x8b7350, .6), ton(renk, 0x4a3c30, .55)]; const zar = rasgele(1453);
    // moloz: her gediğin önünde, hasarla birlikte büyür
    this.moloz = GEDIK.map((g, i) => { const y = new Yigin(), [x, z] = gyer(g), n = Math.round(46 * g[1] / .36) + 8; for (let k = 0; k < n; k++) { if (!k) y.golge(x, z + .04, g[1] * 1.5, g[1] * 1.2); const q = zar() * 6.28, r = Math.pow(zar(), .8), b = .05 + zar() * .11 * (1.2 - r * .5), h = (1 - r) * .26; y.ekle(TAS, KUFEKI[k % 4], x + Math.cos(q) * r * g[1] * 1.15 + .04, h + b * .25, z + Math.sin(q) * r * g[1] * .95 + .02, { s: [b, b * (.6 + zar() * .4), b * .9], ry: zar() * 6, rx: zar() * 6, kok: [x, -.03, z] }); } return y.ag(s); });
    // onarım iskelesi: gedik başına
    this.isk = GEDIK.map(g => { const y = new Yigin(), X = g[0], p = g[1] * 100 + 12, [a, b] = g[2] ? [F, R] : [L, F], f = x => ara(a, b, ((x - 960) / 100 - a[0]) / (b[0] - a[0])), K = iskele(y, f(X - p), f(X + p), .66, 2, zar); for (let k = 0; k < 3; k++) { const [x, z] = K.yer(.2 + k * .3, .15); insan(y, x, z, [0x7a3a2a, 0x3f5a63, 0x8a6a36][k], 0xeee3cd, [3, k * 1.7, 0, 0], .66 * (k % 2 + 1) / 2.35 + .01); } return y.ag(s); });
    // yükseltme iskelesi: iki yüz boydan boya
    { const y = new Yigin(), a = iskele(y, ara(L, F, .08), ara(L, F, .44), .7, 2, zar), b = iskele(y, ara(L, F, .68), ara(L, F, .93), .7, 2, zar), c = iskele(y, ara(F, R, .07), ara(F, R, .93), .7, 2, zar); let k = 0; for (const [K, n] of [[a, 3], [b, 2], [c, 7]]) for (let i = 0; i < n; i++, k++) { const [x, z] = K.yer((i + .5) / n, .15); insan(y, x, z, [0x7a3a2a, 0x3f5a63, 0x8a6a36, 0x5c6b3a][k % 4], 0xeee3cd, [3, k * 1.3, 0, 0], .7 * (k % 2 + 1) / 2.35 + .01); } this.tam = y.ag(s); }
    // şantiye yeri: kesme taş, kereste, kireç, vinç, taş taşıyan ırgatlar
    { const y = new Yigin(), [gx, gz] = gyer(GEDIK[0]), X = gx + .62, Z = gz + .62;
      for (let k = 0; k < 15; k++) { const kt = k < 8 ? 0 : k < 13 ? 1 : 2, i = k < 8 ? k : k < 13 ? k - 8 : k - 13; if (k < 8) y.golge(X + .1 + (i % 4) * .15, Z + .28 + (i / 4 | 0) * .12, .13); y.ekle(KUTU, KUFEKI[k % 4], X + .1 + (i % 4) * .15 + kt * .07, .045 + kt * .09, Z + .28 + (i / 4 | 0) * .12, { s: [.135, .085, .1], ry: (zar() - .5) * .12 }); }
      for (let k = 0; k < 6; k++) y.ekle(SIL, k % 2 ? AHSAP : AHSAP2, X - .75, .03 + (k > 3 ? .05 : 0), Z + .42 + (k % 4) * .06, { s: [.05, .62, .05], rz: Math.PI / 2, ry: .2 });
      y.golge(X - .75, Z + .5, .4, .2).golge(X - .28, Z + .62, .22); y.ekle(SIL, 0xe0d8c2, X - .28, .02, Z + .62, { s: [.3, .04, .3] }).ekle(SIL, 0x9c8a6a, X - .28, .01, Z + .62, { s: [.36, .04, .36] });
      const vx = gx + .42, vz = gz + .5; for (const [dx, dz] of [[-.16, .1], [.16, .1], [0, -.16]]) { const u = Math.hypot(dx, 1.5, dz); y.ekle(SIL, AHSAP, vx + dx / 2, .75, vz + dz / 2, { s: [.034, u, .034], rz: Math.atan(dx / 1.5), rx: -Math.atan(dz / 1.5) }); }
      y.ekle(KUTU, AHSAP2, vx - .16, 1.47, vz - .17, { s: [.62, .035, .035], ry: -.8 }).ekle(KUTU, 0xe3cf9f, vx - .36, .98, vz - .38, { s: [.01, .98, .01] }).ekle(KUTU, KUFEKI[2], vx - .36, .5, vz - .38, { s: [.14, .1, .11], ry: .5, an: [2, 0, .46, 0] });
      for (let k = 0; k < 6; k++) { const t = k / 6, x = gx + .55 + Math.cos(k * 1.9) * .28, z = gz + .68 + Math.sin(k * 2.3) * .2; insan(y, x, z, [0x7a3a2a, 0x3f5a63, 0x8a6a36, 0x6d5a7a][k % 4], k % 3 ? 0xeee3cd : 0x9c3b2c, [1, t, -.7, -.35]); if (k % 2) y.ekle(KUTU, KUFEKI[k % 4], x, .26, z, { s: [.1, .05, .07], an: [1, t, -.7, -.35] }); }
      this.yer = y.ag(s); }
    // kuşatan ordugâh: çadırlar, sepet siperler, toplar, asker; renk kuşatan devletin
    { const y = new Yigin(), TOP = [], [gx, gz] = gyer(GEDIK[0]);
      for (const [i, [dx, dz]] of [[0, [.55, 1.35]], [1, [1.15, .95]], [2, [1.7, .5]]]) { const x = gx + dx, z = gz + dz, q = Math.atan2(gx - x, gz - z); y.golge(x, z, .22); TOP.push([x + Math.sin(q) * .26, .17, z + Math.cos(q) * .26]);
        y.ekle(SIL, 0x6e5a35, x + Math.sin(q) * .08, .14, z + Math.cos(q) * .08, { s: [.075, .36, .075], ry: q, rx: Math.PI / 2 - .12 }).ekle(KUTU, AHSAP, x, .07, z, { s: [.12, .07, .34], ry: q }); for (const d of [-.09, .09]) y.ekle(SIL, 0x5b3e22, x + Math.cos(q) * d, .08, z - Math.sin(q) * d, { s: [.16, .03, .16], ry: q, rz: Math.PI / 2 });
        for (const d of [-.25, .25]) y.ekle(SIL, 0x9a7a48, x + Math.sin(q) * .24 + Math.cos(q) * d, .11, z + Math.cos(q) * .24 - Math.sin(q) * d, { s: [.14, .17, .14] }).golge(x + Math.sin(q) * .24 + Math.cos(q) * d, z + Math.cos(q) * .24 - Math.sin(q) * d, .13).ekle(KURE, 0x6b5233, x + Math.sin(q) * .24 + Math.cos(q) * d, .17, z + Math.cos(q) * .24 - Math.sin(q) * d, { s: [.125, .05, .125] });
        insan(y, x - Math.sin(q) * .3, z - Math.cos(q) * .3, KF[2], 0x3a3a3f, [3, i * 2, 0, 0]); insan(y, x + Math.cos(q) * .2, z - Math.sin(q) * .2, KF[1], 0xd9d0bb, [0, 0, 0, 0]); }
      for (const [k, [dx, dz]] of [[1.2, 2.15], [1.75, 1.65], [2.3, 1.2]].entries()) { const x = gx + dx, z = gz + dz; y.golge(x, z, .42).ekle(DIK, k % 2 ? 0xa8946c : 0xb5a27a, x, .07, z, { s: [.46, .14, .46] }).ekle(CAD, k % 2 ? 0xb9a67c : 0xc4b188, x, .28, z, { s: [.56, .29, .56] }).ekle(DIK, ton(renk, 0x6b3a2a, .3), x, .142, z, { s: [.5, .022, .5] }).ekle(KUTU, 0x4a3524, x - .1, .075, z + .215, { s: [.1, .14, .02], ry: -.4 }).ekle(SIL, AHSAP, x, .6, z, { s: [.014, .3, .014] }).ekle(KUTU, renk, x + .09, .69, z, { s: [.17, .09, .008], an: [4, 0, 1, 0], kok: [x, 0, z] }); }
      for (let k = 0; k < 18; k++) { const x = gx + 1.12 + (k % 6) * .13, z = gz + 1.62 - (k % 6) * .11 + (k / 6 | 0) * .15; insan(y, x + (k / 6 | 0) * .1, z, KF[k % 3], k % 4 ? 0x77726a : 0xd9d0bb, [0, 0, 0, 0]); y.ekle(KUTU, 0x6b4a2a, x + (k / 6 | 0) * .1 + .05, .17, z, { s: [.01, .34, .01] }); }
      this.ordu = y.ag(s); this.top = this.duman(TOP, GEDIK.map(gyer)); }
    this.h = 0; this.hal = null; this.kat = 0;
  }
  // topların dumanı ve gediğe çarpan güllenin tozu
  duman(a, b) {
    const N = 22, p = [], f = []; for (let i = 0; i < a.length; i++) for (let j = 0; j < N * 2; j++) { const v = j < N; p.push(...(v ? a[i] : [b[i % 2 * 2 % 3][0], .3, b[i % 2 * 2 % 3][1] + .05])); f.push(i, v ? 0 : 1, (j % N) / N, Math.sin(j * 91.7 + i * 7) * .5 + .5); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute("f", new T.BufferAttribute(new Float32Array(f), 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { zaman: this.s.ortak.zaman, gece: this.s.ortak.gece, olc: { value: 1 } },
      vertexShader: `attribute vec4 f;uniform float zaman,olc;varying vec2 a;void main(){float t=fract(zaman/6.5+f.x*.37)*6.5-f.y*.45;float k=t/2.4;vec3 p=position;float q=f.z*6.283;float r=(1.-exp(-t*3.))*(.1+f.w*.24)*(f.y>.5?1.5:1.);p+=vec3(cos(q)*r,f.w*.12+t*.16*(.4+f.w),sin(q)*r);a=vec2(t<0.||k>1.?0.:(1.-k)*(1.-k)*.62,t<.16&&f.y<.5?1.:0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=olc*(.12+.34*max(t,0.)/2.4);}`,
      fragmentShader: `uniform float gece;varying vec2 a;void main(){float d=length(gl_PointCoord-.5);vec3 c=mix(vec3(.9,.87,.8),vec3(.34,.37,.48),gece*.8);c=mix(c,vec3(1.,.72,.25),a.y);gl_FragColor=vec4(c,a.x*smoothstep(.5,.08,d));}` });
    const o = new T.Points(g, m); o.position.y = ZEMIN; o.frustumCulled = false; o.renderOrder = 21; o.visible = false; this.s.s.add(o); return o;
  }
  // hal: null | "kusatma" | "onarim" | "yapi"; h: hasar 0–1 (surun gövdesindeki gediği atlas3 çizer)
  kur(hal, h) {
    this.hal = hal; this.h = h; const d = derin(h), on = hal === "onarim";
    this.moloz.forEach((m, i) => { m.visible = d[i] > .03; m.material.uniforms.boy.value = Math.min(1, d[i] * 1.5); });
    this.isk.forEach((m, i) => { m.visible = on && d[i] > .01; }); this.yer.visible = on && h > .01 || hal === "yapi"; this.ordu.visible = hal === "kusatma"; this.top.visible = hal === "kusatma" && !this.az; this.tam.visible = hal === "yapi" && this.kat > 0;
  }
  iskele(k) { this.kat = k; this.tam.visible = this.hal === "yapi" && k > 0; this.tam.material.uniforms.boy.value = k; }
  kare() { if (this.top.visible) this.top.material.uniforms.olc.value = this.s.yuk * this.s.oran / (this.s.k.top - this.s.k.bottom); }
}
// Sur gövdesinin gölgelendiricisine giden değerler: gedik yeri, yarı eni, derinliği
export const gedikDeger = h => { const d = derin(h); return GEDIK.map((g, i) => [gyer(g)[0], gyer(g)[1], g[1], d[i]]); };
