// Padişahlık atlasının 3B sahnesi: resimden kurulan gerçek derinlikli adalar, deniz, gemiler, bulutlar, mevsim ve gece.
// Yalnız çizer: oyun kaydını okumaz ve yazmaz, ne göstereceğini atlas.js söyler. Kendi döngüsü yoktur; atlas.js her karede kare() çağırır.
// Koordinat: 1 birim = kasaba resminde 100 piksel. Y yukarı, Z izleyiciye doğru.
import * as T from "./three.js";
import { rasgele } from "./sahne.js";
const zar = rasgele(1566);

const EGIM = 32 * Math.PI / 180, SIN = Math.sin(EGIM), COS = Math.cos(EGIM);
const lerp = (a, b, t) => a + (b - a) * t;
// saray resimlerindeki kubbelerin yeri (doku oranı: x, y, yarıçap x, yarıçap y); altın kubbe kademesinde yalnız bunlar yaldızlanır
const KUB = {
  saray2: [[.1575,.7409,.0472,.026],[.0877,.7569,.0292,.021],[.2407,.7429,.0304,.018],[.1631,.9219,.0484,.025],[.09,.9399,.0292,.018],[.2385,.9189,.0304,.019]],
  saray3: [[.4543,.655,.0471,.0255],[.38,.6744,.0229,.0122],[.4143,.6902,.0257,.0134],[.4543,.7012,.0286,.0146],[.4957,.6914,.0243,.0134],[.53,.6793,.0229,.0134],[.3314,.8361,.04,.0219],[.2986,.8689,.0214,.0122],[.3329,.881,.0186,.0122],[.3757,.8713,.0229,.0134],[.4143,.8579,.0229,.0134]],
};
const yumusak = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sik = (v, a, b) => Math.min(b, Math.max(a, v));

const GURULTU = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*gn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 mevsimle(vec3 c,vec2 p,float y,vec4 m){
 float deniz=smoothstep(.0,.07,c.b-c.r*1.04)*smoothstep(.27,.37,c.b);m.yz*=1.-deniz*vec2(1.,.92);
 float yes=smoothstep(.02,.16,c.g-max(c.r*.93,c.b))*(1.-deniz);          // yeşillik
 float sari=smoothstep(.1,.3,min(c.r,c.g)-c.b)*(1.-yes);
 float par=dot(c,vec3(.3,.59,.11));
 float n=gn(p*1.7);
 float ot=smoothstep(-.035,.022,c.g-c.r*.95)*smoothstep(.015,.08,c.g-c.b)*(1.-deniz)*(1.-smoothstep(.33,.41,c.b)),koru=ot*(1.-smoothstep(.24,.40,par)),l=gn(p*3.1+4.);   // ot: zeytin yeşili dahil bütün bitki; koru: koyu ağaç kümeleri
 vec3 b=c; b=mix(b,vec3(c.r*.84,c.g*1.17+.015,c.b*.9),ot*m.x); b=mix(b,mix(vec3(.93,.50,.68),vec3(.99,.86,.90),l)*(par*1.9+.2),ot*m.x*smoothstep(.60,.70,n)*.8);
 vec3 g=mix(mix(vec3(.74,.25,.09),vec3(.90,.50,.10),n),vec3(.93,.72,.22),l*(1.-koru))*(par*1.9+.1);
 b=mix(b,g,ot*m.y*.86);
 vec3 k=mix(vec3(par),vec3(.93,.96,1.),smoothstep(.16,.62,par+n*.16));
 b=mix(b,k,m.z*clamp(yes*.9+sari*.75+.30,0.,.94));
 return b;}
`;

export class Atlas3 {
  constructor(tuval, { azHareket = false, kaynak = "./atlas/", ek = "" } = {}) {
    this.azHareket = azHareket; this.kaynak = kaynak; this.ek = ek;
    const gl = tuval.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" }); if (!gl) throw new Error("WebGL2 yok");
    this.r = new T.WebGLRenderer({ canvas: tuval, context: gl });
    // küçük ekranda ve az bellekte büyük resimler küçültülerek yüklenir: göz farkı görmez, ekran belleği yarıdan aza iner
    this.kuc = Math.max(screen.width, screen.height) * (devicePixelRatio || 1) < 2000 || (navigator.deviceMemory || 8) <= 4 ? .62 : 1;
    this.r.outputColorSpace = T.LinearSRGBColorSpace;          // resim renkleri olduğu gibi kalsın
    this.r.setClearColor(0x1b7f80, 1);
    this.s = new T.Scene();
    this.k = new T.OrthographicCamera(-1, 1, 1, -1, -400, 800);
    this.bak = { x: 0, z: 0, en: 40, yon: 0, egim: 0 };        // bakılan yer, ekrana sığan genişlik, dönüş
    this.hedef = null;
    this.ortak = {
      zaman: { value: 0 }, mevsim: { value: new T.Vector4(0, 0, 0, 0) }, gece: { value: 0 }, oran: { value: 1 },
    };
    this.parcalar = new Map(); this.agl = {}; this.olcum = { kare: 0, ms: 0 };
    this.saat = performance.now(); this.calis = true;
    this.pencere = { sag: 0, sol: 0, ust: 0, alt: 0 };         // arayüzün kapattığı kenarlar (CSS px)
    tuval.addEventListener("webglcontextlost", e => { e.preventDefault(); this.calis = false; this.koptu?.(); });
  }

  async doku(ad) {
    const r = await fetch(this.kaynak + ad + ".webp" + this.ek); if (!r.ok) throw new Error(ad); const b = await r.blob();
    let im = await createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    if (this.kuc < 1 && im.width > 1100) { const k = await createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none", resizeWidth: Math.round(im.width * this.kuc), resizeHeight: Math.round(im.height * this.kuc), resizeQuality: "high" }); im.close(); im = k; }
    const t = new T.CanvasTexture(im); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
    this.bellek = (this.bellek || 0) + im.width * im.height * 4 * 4 / 3; if (this.bitti) { im.close(); throw new Error("kapandı"); } return t;
  }
  // Ağlar tek dosyada, sıkıştırılmış: kanal kanal fark, sonra bayt düzlemleri
  async aglar(dosya) {
    const r = await fetch(this.kaynak + dosya + ".json" + this.ek); if (!r.ok) throw new Error(dosya); const J = await r.json();
    await Promise.all(Object.entries(J).map(async ([ad, a]) => {
      const h = Uint8Array.from(atob(a.z), c => c.charCodeAt(0)), d = new Uint8Array(await new Response(new Blob([h]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      const n = a.n, v = new Float32Array(n * 6); let p = 0;
      for (let k = 0; k < 6; k++) { let t = 0; const s = a.o[6 + k] / 65535, e = a.o[k]; for (let i = 0; i < n; i++) { t = t + (d[p + i] | d[p + n + i] << 8) & 65535; v[i * 6 + k] = e + t * s; } p += n * 2; }
      const m = a.i, iz = n < 65536 ? new Uint16Array(m) : new Uint32Array(m); let t = 0;
      for (let i = 0; i < m; i++) { t = t + (d[p + i] | d[p + m + i] << 8 | d[p + 2 * m + i] << 16 | d[p + 3 * m + i] << 24) | 0; iz[i] = t; }
      this.agl[ad] = { v, iz };
    }));
  }

  // Parça: {ad, x, y, olcek, sira, gor}. Köşe başına: ekran x, ekran y, yükseklik, u, v, salınım
  async parca(t) {
    const dk = await this.doku(t.ad); const { v, iz } = this.agl[t.ad]; delete this.agl[t.ad]; const nk = v.length / 6, ni = iz.length;
    const yer = new Float32Array(nk * 3), uv = new Float32Array(nk * 2), sal = new Float32Array(nk * 2);
    const o = (t.olcek || 1) / 100, ox = t.x || 0, oy = t.y || 0;
    let ymax = 0;
    for (let i = 0; i < nk; i++) {
      const sx = v[i * 6], sy = v[i * 6 + 1], h = v[i * 6 + 2] * o;
      yer[i * 3] = ox + sx * o; yer[i * 3 + 1] = h;
      yer[i * 3 + 2] = (oy + sy * o + h * COS) / SIN;
      uv[i * 2] = v[i * 6 + 3]; uv[i * 2 + 1] = v[i * 6 + 4];
      sal[i * 2] = v[i * 6 + 5] * o; sal[i * 2 + 1] = h; if (h > ymax) ymax = h;
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(yer, 3));
    g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.setAttribute("sal", new T.BufferAttribute(sal, 2));
    g.setIndex(new T.BufferAttribute(iz, 1));
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: true, side: T.DoubleSide,
      uniforms: { ...this.ortak, res: { value: dk }, kur: { value: 1 }, zem: { value: t.ad.startsWith('hasat') ? 1.24 : .36 }, tavan: { value: ymax }, vurgu: { value: 0 }, soluk: { value: 1 }, yaldiz: { value: 0 }, hasar: { value: 0 }, taze: { value: 0 }, ged: { value: [0, 1, 2].map(() => new T.Vector4(0, 0, 1, 0)) }, kub: { value: Array.from({ length: 11 }, (_, i) => new T.Vector4(...((KUB[t.ad] || [])[i] || [9, 9, 0, 0]))) } },
      vertexShader: `attribute vec2 sal;uniform float zaman;varying vec2 u;varying vec3 w;varying float yk;
       void main(){u=uv;vec3 p=position;yk=sal.y;
        float g=sin(zaman*1.3+p.x*1.7+p.z*.9)+.5*sin(zaman*2.9+p.x*3.1);
        if(sal.x>=0.){p.x+=g*sal.x*.022;p.y+=g*sal.x*.006;}
        else{float b=-sal.x;p.y+=sin(zaman*1.1+b*7.)*.035;p.x+=sin(zaman*.8+b*5.)*.03*p.y;}
        w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform sampler2D res;uniform float zaman,kur,zem,tavan,vurgu,soluk,gece,yaldiz;uniform vec4 kub[11],ged[3];uniform float hasar,taze;uniform vec4 mevsim;varying vec2 u;varying vec3 w;varying float yk;${GURULTU}
       void main(){vec4 c=texture2D(res,u);
        if(kur<1.){if(yk<zem+.04)c.a*=clamp(kur*7.,0.,1.);else{float n=fbm(w.xz*3.+w.y*2.);float s=zem+kur*(tavan-zem+.4)-.2;float d=yk+(n-.5)*.35-s;if(d>0.)discard;
         c.rgb=mix(c.rgb,vec3(.95,.86,.66),smoothstep(-.1,0.,d)*.6);}}
        if(hasar>0.){for(int i=0;i<3;i++){float dx=(w.x-ged[i].x)/ged[i].z;if(abs(dx)<1.25&&yk>.37&&abs(w.z-ged[i].y-(w.x-ged[i].x)*(i==1?.922:-1.006))<.45){
          float lim=max(.43,1.36-ged[i].w*1.25*(1.-dx*dx*dx*dx)+(gn(vec2(w.x*13.,floor(yk*17.)))-.5)*.3*min(1.,ged[i].w*4.));if(abs(dx)<1.&&yk>lim)discard;
          float k=ged[i].w*smoothstep(1.25,.5,abs(dx));c.rgb=mix(c.rgb,vec3(.86,.76,.58)*(.55+.5*gn(w.xy*26.)),smoothstep(.13,.0,lim-yk)*.85*step(abs(dx),1.)*step(.02,ged[i].w));
          c.rgb=mix(c.rgb,mix(c.rgb*.42,c.rgb*1.16+vec3(.05,.045,.03),taze),k*.55*smoothstep(.15,.6,gn(w.xy*4.+float(i))));}}
         float zl=w.x<-4.9?.623+(w.x+4.9)*.922:.623-(w.x+4.9)*1.006;if(yk>.42&&abs(w.z-zl)<.45){float ca=abs(fbm(vec2(w.x*5.+w.z*1.5,yk*7.))*1.06-.5),cb=gn(w.xz*2.+yk);c.rgb*=1.-.62*smoothstep(.022,.0,ca)*smoothstep(.75-hasar*.6,.85-hasar*.45,cb)*min(1.,hasar*2.)*(1.-taze*.6);}}
        c.a*=soluk;if(c.a<.02)discard;
        if(yaldiz>0.){float ks=0.;for(int i=0;i<11;i++){vec2 d=(u-kub[i].xy)/max(kub[i].zw,vec2(.0001));ks=max(ks,clamp((1.12-dot(d,d))*5.,0.,1.));}
         float az=min(c.r,min(c.g,c.b)),l=dot(c.rgb,vec3(.3333));ks*=clamp((.22-max(c.r,max(c.g,c.b))+az)*12.5,0.,1.)*clamp((l-.1)*10.,0.,1.);c.rgb=mix(c.rgb,vec3(1.28,.93,.36)*(l*1.25+.05),ks*yaldiz);}
        c.rgb=mevsimle(c.rgb,w.xz,w.y,mevsim);
        float bulut=smoothstep(.5,.78,fbm(w.xz*.085+vec2(zaman*.012,zaman*.005)));c.rgb*=1.-.13*bulut;
        c.rgb+=vec3(.10,.30,.27)*vurgu;
        vec3 gk=c.rgb*vec3(.30,.38,.62);float pen=smoothstep(.0,.05,c.r-c.b)*smoothstep(.32,.12,dot(c.rgb,vec3(.33)))*step(.2,w.y)*smoothstep(1.24,1.42,c.r/max(c.g,.02));
        gk+=vec3(1.,.62,.2)*pen*.95*smoothstep(.45,.75,gn(w.xz*11.+w.y*9.));c.rgb=mix(c.rgb,gk,gece);
        gl_FragColor=c;}`,
    });
    const ag = new T.Mesh(g, m); ag.frustumCulled = false; ag.renderOrder = t.sira || 0; ag.visible = t.gor !== false;
    this.s.add(ag); this.parcalar.set(t.ad, { ...t, ag, m, ucgen: ni / 3 });
    return ag;
  }

  async deniz() {
    const d = await this.doku("deniz"); d.wrapS = d.wrapT = T.MirroredRepeatWrapping;
    const g = new T.PlaneGeometry(400, 400); g.rotateX(-Math.PI / 2);
    const m = new T.ShaderMaterial({
      depthWrite: false, uniforms: { ...this.ortak, res: { value: d }, res_o: this.ortak.oran },
      vertexShader: `varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D res;uniform float zaman,gece,res_o;uniform vec4 mevsim;varying vec3 w;${GURULTU}
       void main(){float uz=smoothstep(.012,.032,fwidth(w.x)*res_o);vec2 dn=mat2(.87,.5,-.5,.87)*w.xz;vec2 p=vec2(w.x,w.z*${SIN.toFixed(4)});
        vec2 k=vec2(gn(w.xz*.9+zaman*.25),gn(w.xz*.9+9.-zaman*.21))-.5;
        vec3 a=texture2D(res,p/21.+k*.006+vec2(zaman*.0006,0.)).rgb,b=texture2D(res,p.yx/17.+.37-k*.006).rgb;
        vec3 c=mix(a,b,.35);vec3 f=texture2D(res,(mat2(.8,.6,-.6,.8)*p)/33.+k*.008).rgb;c=mix(c,mix(f,vec3(.115,.475,.47),.55),uz*.72);c*=1.+(fbm(dn*.11)-.47)*.34*uz;
        float d1=gn(vec2(dn.x*1.1+zaman*.35,dn.y*3.1-zaman*.18)),d2=gn(vec2(w.x*2.3-w.z*.7-zaman*.3,w.z*5.6+zaman*.22));
        float pr=smoothstep(.74,.93,d1*.55+d2*.55);
        c+=pr*vec3(.16,.19,.15)*(1.-.45*uz);c-=smoothstep(.62,.3,d1)*.022;
        c=mix(c,c*vec3(1.1,1.03,.88)+vec3(.05,.03,0.),smoothstep(-5.,-32.,w.x+w.z*.25)*.55);
        c=mix(c,c*vec3(.82,.9,1.02),mevsim.z*.5);
        float bulut=smoothstep(.5,.78,fbm(w.xz*.085+vec2(zaman*.012,zaman*.005)));c*=1.-.10*bulut;
        c=mix(c,c*vec3(.22,.32,.55)+pr*vec3(.10,.13,.2),gece);
        gl_FragColor=vec4(c,1.);}`,
    });
    const ag = new T.Mesh(g, m); ag.renderOrder = -10; this.s.add(ag); this.su = ag;
  }

  // Ekrandaki resim noktasını (birim) sahne noktasına çevirir
  nokta(x, y, h = 0) { return new T.Vector3(x, h, (y + h * COS) / SIN); }

  // Dünya noktasının CSS piksel yeri
  ekran(v) { const p = v.clone().project(this.k); return [(p.x + 1) / 2 * this.gen, (1 - p.y) / 2 * this.yuk]; }

  // Ekran noktasının deniz düzlemindeki yeri (resim birimi)
  yer(px, py) {
    const a = new T.Vector3(px / this.gen * 2 - 1, 1 - py / this.yuk * 2, -1).unproject(this.k);
    const b = new T.Vector3(px / this.gen * 2 - 1, 1 - py / this.yuk * 2, 1).unproject(this.k).sub(a);
    const t = -a.y / b.y; return [a.x + b.x * t, (a.z + b.z * t) * SIN];
  }

  boyut() {
    const c = this.r.domElement, g = c.clientWidth, y = c.clientHeight; if (!g || !y) return;
    const o = Math.min(devicePixelRatio || 1, g * y > 1.2e6 ? 1.5 : 2, this.ustOran || 2);
    if (g !== this.gen || y !== this.yuk || o !== this.oran) { this.gen = g; this.yuk = y; this.oran = o; this.ortak.oran.value = o; this.r.setPixelRatio(o); this.r.setSize(g, y, false); }
  }

  kamera() {
    const b = this.bak, p = this.pencere, en = Math.max(200, this.gen - p.sag - p.sol), boy = Math.max(150, this.yuk - p.ust - p.alt);
    // istenen en/boy, arayüzün açık bıraktığı alana sığsın
    const bp = Math.max(b.en / en, (b.boy || 0) / boy);
    this.bp = bp;
    const W = bp * this.gen / 2, H = bp * this.yuk / 2, kx = (p.sol - p.sag) / 2 * bp, ky = (p.ust - p.alt) / 2 * bp;
    this.k.left = -W - kx; this.k.right = W - kx; this.k.top = H + ky; this.k.bottom = -H + ky;
    const e = EGIM + b.egim, y = b.yon;
    const t = new T.Vector3(b.x, 0, b.z / SIN);
    this.k.position.set(t.x + Math.sin(y) * Math.cos(e) * 100, Math.sin(e) * 100, t.z + Math.cos(y) * Math.cos(e) * 100);
    this.k.lookAt(t); this.k.updateProjectionMatrix(); this.k.updateMatrixWorld();
  }

  // Yumuşak geçiş. en büyürken uzaklaşır; aynı açı korunur
  git(h, sure = 1500) {
    const a = { ...this.bak };
    if (this.azHareket || !sure) { Object.assign(this.bak, h); this.hedef = null; return Promise.resolve(); }
    this.hedef?.bitti(false);
    return new Promise(ok => { this.hedef = { a, h: { ...a, ...h }, t: 0, sure, bitti: ok }; });
  }

  kur(ad, sure = 2600, a = 0, b = 1) {
    const p = this.parcalar.get(ad); p.ag.visible = true; return this.yavasca(sure, x => p.m.uniforms.kur.value = lerp(a, b, x));
  }
  // f(0→1) süre boyunca çağrılır; azaltılmış harekette hemen sona gider
  yavasca(sure, f) { if (this.azHareket || !sure) { f(1); return Promise.resolve(); } f(0); return new Promise(ok => { (this.isler ||= new Set()).add({ t: 0, sure, f, ok }); }); }

  kare(an) {
    if (!this.calis || this.bitti) return;
    const dt = Math.min(100, Math.max(0, an - this.saat)); this.saat = an;
    if (!this.azHareket) this.ortak.zaman.value += dt / 1000;
    if (this.hedef) {
      const k = this.hedef; k.t = Math.min(1, k.t + dt / k.sure); const e = yumusak(k.t);
      // genişlik logaritmik değişir: yakınlaşma hızı göze sabit gelir
      const q = k.a.en === k.h.en ? e : (Math.exp(lerp(Math.log(k.a.en), Math.log(k.h.en), e)) - k.a.en) / (k.h.en - k.a.en);
      for (const n of ["x", "z"]) this.bak[n] = lerp(k.a[n], k.h[n], q);
      this.bak.en = lerp(k.a.en, k.h.en, q); this.bak.boy = lerp(k.a.boy || 0, k.h.boy || 0, q);
      this.bak.yon = lerp(k.a.yon, k.h.yon, e); this.bak.egim = lerp(k.a.egim, k.h.egim, e);
      if (k.t >= 1) { this.hedef = null; k.bitti(true); }
    }
    if (this.isler) for (const i of this.isler) { i.t = Math.min(1, i.t + dt / i.sure); i.f(i.t); if (i.t >= 1) { this.isler.delete(i); i.ok(); } }
    this.boyut(); this.kamera();
    this.once?.(dt);
    this.r.render(this.s, this.k); this.olcek(dt); this.sonra?.();
  }
  // üç saniye boyunca saniyede 24 karenin altında kalırsa çözünürlük iner; en altta da yetmezse haber verir
  olcek(dt) {
    const o = this.olcum; o.kare++; o.ms += dt; if (o.ms < 3000) return; o.fps = o.kare * 1000 / o.ms; o.kare = o.ms = 0;
    if (o.fps >= 24 || this.hedef) return; const ust = this.ustOran || 2; if (ust > .8) this.ustOran = ust > 1.3 ? 1.2 : .8; else if (!this.dedi) { this.dedi = true; this.yavas?.(); }
  }

  rapor() { const i = this.r.info; return { cizim: i.render.calls, ucgen: i.render.triangles, doku: i.memory.textures, geo: i.memory.geometries, mb: Math.round(this.bellek / 1e6), fps: this.olcum.fps }; }
  kapat() {
    if (this.bitti) return; this.bitti = true; this.calis = false; this.hedef?.bitti(false); this.hedef = null; for (const i of this.isler || []) i.ok(); this.isler = null;
    this.s.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u.value?.isTexture) { u.value.dispose(); u.value.image?.close?.(); } m.dispose(); } });
    this.s.clear(); this.parcalar.clear(); this.agl = {}; this.r.dispose(); const e = this.r.getContext().getExtension("WEBGL_lose_context"); if (e) try { e.loseContext(); } catch (x) { /* zaten kopmuş */ }
  }
}

// Yaşayan şeyler: yürüyen gemiler, bulutlar, martılar, baca dumanı, inşaat tozu
const DUMAN = { // kasaba resmi pikseli: baca ağzı x,y ve yapının yere bastığı y
  ev: [[812, 176, 228], [1106, 126, 178], [700, 228, 290], [1120, 236, 296], [800, 384, 470]],
  saray2: [[1065, 594, 668], [1090, 604, 676], [1111, 615, 684], [1131, 624, 690], [1152, 632, 694]],
  saray3: [[985, 545, 618], [1018, 554, 630], [1051, 568, 644], [1095, 590, 660], [1124, 605, 668]],
};
class Canlilar {
  constructor(s, o) { this.s = s; Object.assign(this, o); this.gemi = []; this.bulut = []; this.kd = { saray: 2 }; this.toz = {}; }
  async yukle(P) {
    const s = this.s, O = this.O;
    const G = { gA: [960, 800, -1, .30], gB: [60, 500, 1, .22], gC: [1930, 560, -1, .2], gD: [1150, 1060, -1, .2], gE: [575, 1038, 0, 0], gF: [276, 1046, 0, 0], gG: [330, 972, 0, 0] };
    const is = Object.entries(G).map(async ([a, [x, y, dx, dy]], i) => {
      const [wx, wy] = [(x - 990) * O / 100, (y - 455) * O / 100]; const m = await P(a, { x: 0, y: 0, olcek: O, sira: 9 });
      this.gemi.push({ m, p: s.parcalar.get(a).m.uniforms.soluk, wx, wy, dx, dy, f: .16 + i * .17, h: .010 + i * .0012 });
    });
    const B = { b1: [-9, 10.4, 11, 9], b2: [-17.5, -5.5, 7.5, 7], b3: [15, -7.5, 9, 8] };
    is.push(...Object.entries(B).map(async ([a, [x, y, w, h]], i) => {
      const d = await s.doku(a), g = new T.PlaneGeometry(w, w * d.image.height / d.image.width);
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { r: { value: d }, a: { value: 1 }, gece: s.ortak.gece }, vertexShader: "varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D r;uniform float a,gece;varying vec2 u;void main(){vec4 c=texture2D(r,u);vec2 q=abs(u-.5)*2.;float k=smoothstep(1.,.45,length(q*vec2(1.,1.02)))*smoothstep(1.,.7,max(q.x,q.y));c.a*=a*k;c.rgb=mix(c.rgb,c.rgb*vec3(.3,.38,.6),gece);gl_FragColor=c;}" }));
      m.renderOrder = 30; s.s.add(m); this.bulut.push({ m, x, y, h, f: i * 2 });
    }));
    this.noktalar(); this.marti(); await Promise.all(is);
  }
  px(x, y, yb, yer = 36) { const Z = (yb + yer * COS) / SIN, Y = (Z * SIN - y) / COS; return [(x - 960) / 100, Y / 100, (Z - 540 / SIN) / 100]; }
  noktalar() {
    const N = 30, kur = (ls, tur, boy) => {
      const n = ls.length * N, p = new Float32Array(n * 3), f = new Float32Array(n * 2);
      ls.forEach((q, i) => { for (let j = 0; j < N; j++) { const k = i * N + j; p.set(q, k * 3); f[k * 2] = j / N; f[k * 2 + 1] = zar(); } });
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("f", new T.BufferAttribute(f, 2));
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { zaman: this.s.ortak.zaman, olc: { value: 1 }, guc: { value: 1 }, gece: this.s.ortak.gece },
        vertexShader: `attribute vec2 f;uniform float zaman,olc;varying float a;void main(){float t=fract(f.x+zaman*${tur ? ".42" : ".085"}+f.y*.03);vec3 p=position;
          ${tur ? "float q=f.y*6.283;p.x+=cos(q)*(.3+f.y*1.7)*(1.+t*.25);p.z+=sin(q)*(.3+f.y*1.7)*(1.+t*.25);p.y+=t*.55*fract(f.y*17.);a=(1.-t)*.5;" : "p.y+=t*.95;p.x+=t*t*.6+sin(t*5.+f.y*6.)*.09*t;a=(1.-t)*(1.-t)*smoothstep(0.,.1,t)*.24;"}
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=olc*(${boy}+t*${tur ? ".5" : ".62"});}`,
        fragmentShader: `uniform float guc,gece;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(${tur ? "vec3(.86,.74,.52)" : "vec3(.93,.9,.85)"},vec3(.3,.34,.46),gece*.8),a*guc*smoothstep(.5,.05,d));}` });
      const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 20; this.s.s.add(o); return o;
    };
    this.dum = {}; for (const [a, l] of Object.entries(DUMAN)) this.dum[a] = kur(l.map(q => this.px(...q)), 0, ".10");
    for (const [a, q] of Object.entries({ sur: [480, 455, 455, 36], hasat: [1480, 390, 390, 124], saray: [960, 675, 675, 36] })) { this.toz[a] = kur([this.px(...q), this.px(...q)], 1, ".18"); this.toz[a].visible = false; }
  }
  marti() {
    const N = 16, g = new T.BufferGeometry(), v = [], b = [];
    for (let i = 0; i < N; i++) for (const q of [[0, 0, .028], [0, 0, -.022], [-.17, 1, -.05], [0, 0, .028], [0, 0, -.022], [.17, 1, -.05]]) { v.push(...q); b.push(i); }
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute("n", new T.BufferAttribute(new Float32Array(b), 1));
    const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { zaman: this.s.ortak.zaman, gece: this.s.ortak.gece }, vertexShader: `attribute float n;uniform float zaman;void main(){float s=floor(n/4.),k=mod(n,4.);float q=zaman*.13*(1.+s*.12)+s*1.9;vec2 m=s<1.?vec2(4.,-7.):s<2.?vec2(-5.,6.):s<3.?vec2(-15.,12.):vec2(15.,-9.);
      vec3 c=vec3(m.x+cos(q+k*.13)*(3.4+k*.35),2.3+k*.15+s*.1,m.y+sin(q+k*.13)*(3.+k*.3));float a=-q-k*.13;float w=sin(zaman*7.+n*2.1)*.5+.25;vec3 p=vec3(position.x,position.y*w*.16,position.z);p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p*1.15,1.);}`,
      fragmentShader: "uniform float gece;void main(){gl_FragColor=vec4(mix(vec3(.98,.96,.9),vec3(.35,.42,.55),gece),1.);}" });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 25; this.s.s.add(o); this.kus = o;
  }
  kademe(kd) { this.kd = { ...kd }; if (this.dum) { this.dum.saray2.visible = kd.saray === 2; this.dum.saray3.visible = kd.saray === 3; } }
  insaat(a, v) { if (this.toz[a] && !this.azHareket) this.toz[a].visible = v; }
  kare() {
    const s = this.s, t = s.ortak.zaman.value, ol = s.yuk * s.oran / (s.k.top - s.k.bottom);
    for (const o of [...Object.values(this.dum || {}), ...Object.values(this.toz)]) o.material.uniforms.olc.value = ol;
    if (this.dum && !this._k) { this._k = 1; this.kademe(this.kd); }
    for (const g of this.gemi) { if (!g.dx) { const k = this.azHareket ? 0 : Math.sin(t * .11 + g.f * 9) * .28; g.m.position.set(g.wx + k, 0, (g.wy - k * .25) / SIN); continue; } const q = this.azHareket ? .5 : (g.f + t * g.h) % 1, u = (q - .5) * 3.4; g.m.position.set(g.wx + g.dx * u, 0, (g.wy + g.dy * u) / SIN); g.p.value = Math.min(1, Math.min(q, 1 - q) * 22); }
    this.kus.visible = s.bak.en > 11; const uz = Math.min(1, Math.max(0, (s.bak.en - 22) / 12));
    for (const b of this.bulut) { b.m.visible = uz > 0; b.m.material.uniforms.a.value = uz * .92; const x = b.x + Math.sin(t * .03 + b.f) * 1.6; b.m.position.set(x, b.h, (b.y + b.h * COS) / SIN); b.m.quaternion.copy(s.k.quaternion); }
  }
}
export { Canlilar, SIN, COS };
export { Santiye, gedikDeger } from "./santiye.js";
