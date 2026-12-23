// İnsan sesi üretici: yazıyı harf harf sese çevirir (gırtlak titreşimi → ağız boşluğu süzgeçleri → hışırtılar).
// Dosya yok, tarayıcıya bağlı değil: yalnız sayı üretir. Çalan ve kime hangi sesin verileceğini bilen yer konus.js.
// Türkçede her harf bir ses olduğundan söz neredeyse okunur; İngilizcede yazıdan yaklaşık sesler çıkarılır.

const SR = 22050, KARE = 55;   // süzgeçler 2,5 ms'de bir yenilenir
// ince ayar, ölçülerek seçildi (konuşma tanıyıcı sözleri en iyi anlasın diye aranmıştır). ton: söyleyişin inip çıkması, his: s/ş keskinliği, hava: ünlüdeki nefes
export const AYAR = { ton: 1.4, his: 0.77, hava: 6, hiz: 1, yf: 0.8, ya: 1, uns: 1.4, pat: 3, asp: 1, bw: 1.13, kap: 0.5, un: 1, par: 1.5, akc: 1, bosluk: 1, lok: 1 };
const K01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// ---------- sesler: ünlüler [F1, F2, F3] (yetişkin erkek), ünsüzler { t: tür, … }
export const UNLU = {
  a: [695, 1240, 2510], e: [530, 1800, 2520], ı: [410, 1560, 2480], i: [300, 2320, 2880], o: [470, 865, 2400], ö: [450, 1500, 2300], u: [340, 830, 2515], ü: [295, 1755, 2245],
  A: [670, 1640, 2430], E: [515, 1420, 2450], R: [480, 1340, 1785],   // İngilizce: hat, about, her
};
export const UNSUZ = {
  m: { t: "burun", f: [260, 950, 2200], d: 62 }, n: { t: "burun", f: [260, 1500, 2500], d: 52 }, N: { t: "burun", f: [270, 1950, 2600], d: 58 },
  l: { t: "akici", f: [350, 1320, 2650], d: 48, av: .62 }, r: { t: "akici", f: [430, 1380, 1950], d: 30, av: .27 }, y: { t: "akici", f: [290, 2120, 2850], d: 46, av: .66 }, w: { t: "akici", f: [310, 720, 2250], d: 46, av: .62 },
  ğ: { t: "akici", f: null, d: 36, av: .74 }, v: { t: "akici", f: [510, 1040, 2350], d: 44, av: .32, af: .03, ff: 4250, fb: 3000 },
  f: { t: "his", af: .1, ff: 5200, fb: 4200, d: 74, l: 950 }, s: { t: "his", af: .285, ff: 5900, fb: 1900, d: 78, l: 1880 }, z: { t: "his", af: .15, ff: 5600, fb: 2000, d: 56, l: 1700, av: .26 },
  ş: { t: "his", af: .3, ff: 3690, fb: 1390, d: 80, l: 2670 }, j: { t: "his", af: .2, ff: 2860, fb: 1300, d: 58, l: 2140, av: .28 }, T: { t: "his", af: .07, ff: 6200, fb: 4030, d: 52, l: 1500 }, D: { t: "his", af: .025, ff: 5200, fb: 3370, d: 36, l: 1500, av: .332 },
  h: { t: "nefes", d: 54, ah: .5 },
  p: { t: "patla", k: 52, ff: 1070, fb: 1100, af: .244, ah: 14, l: 850 }, t: { t: "patla", k: 46, ff: 4000, fb: 1920, af: .3, ah: 18, l: 1500 }, k: { t: "patla", k: 46, ff: 0, fb: 780, af: .3, ah: 26, l: 0 },
  b: { t: "patla", k: 44, ff: 700, fb: 900, af: .1, ah: 0, l: 850, av: .121 }, d: { t: "patla", k: 34, ff: 3400, fb: 1900, af: .13, ah: 0, l: 1750, av: .17 }, g: { t: "patla", k: 35, ff: 0, fb: 900, af: .13, ah: 0, l: 0, av: .228 },
  ç: { t: "patla", k: 38, ff: 3110, fb: 1300, af: .327, ah: 0, l: 1900, his: 78 }, c: { t: "patla", k: 29, ff: 2800, fb: 810, af: .2, ah: 0, l: 2470, his: 46, av: .2 },
};
const RAKAM = { tr: ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"] };

// ---------- İngilizce yazıdan yaklaşık sesler: sıra önemli, uzun kalıp önce
const EN_KAL = [
  ["tion", "şEn"], ["sion", "jEn"], ["ture", "çR"], ["ough", "o"], ["augh", "o"], ["eigh", "ey"], ["igh", "ay"], ["tch", "ç"], ["dge", "c"], ["you", "yu"], ["our", "avR"], ["oor", "or"], ["ear", "iR"], ["air", "er"], ["ere", "ir"], ["are", "ar"], ["ure", "ur"], ["ire", "ayR"], ["ore", "or"], ["the", "DE"],
  ["sh", "ş"], ["ch", "ç"], ["th", "T"], ["ph", "f"], ["wh", "w"], ["ck", "k"], ["ng", "N"], ["qu", "kw"], ["wr", "r"], ["kn", "n"], ["gh", "g"], ["ee", "i"], ["ea", "i"], ["ie", "i"], ["oo", "u"], ["ou", "av"], ["ow", "ov"], ["oi", "oy"], ["oy", "oy"], ["ai", "ey"], ["ay", "ey"], ["ei", "ey"], ["ey", "i"], ["au", "o"], ["aw", "o"], ["ew", "yu"], ["ue", "u"], ["oa", "ov"], ["er", "R"], ["ir", "R"], ["ur", "R"], ["ar", "ar"], ["or", "or"], ["ll", "l"], ["ss", "s"], ["tt", "t"], ["pp", "p"], ["ff", "f"], ["nn", "n"], ["mm", "m"], ["rr", "r"], ["dd", "d"], ["bb", "b"], ["gg", "g"], ["zz", "z"], ["cc", "k"],
];
const EN_SOZ = { i: "ay", a: "E", to: "tu", do: "du", of: "Ev", is: "iz", was: "wEz", are: "ar", have: "hAv", has: "hAz", my: "may", your: "yor", you: "yu", he: "hi", she: "şi", we: "wi", me: "mi", be: "bi", no: "nov", so: "sov", go: "gov", who: "hu", said: "sed", they: "Dey", their: "Der", there: "Der", this: "Dis", that: "DAt", then: "Den", them: "Dem", with: "wiD", one: "wan", some: "sam", come: "kam", what: "wat", by: "bay", prince: "prins", father: "faDR", mother: "maDR", brother: "braDR", son: "san", us: "as", were: "wR", from: "fram", once: "wans", again: "Egen", people: "pipEl", palace: "pAlEs", sultan: "saltEn", pasha: "paşa" };
function enSes(w) {
  if (EN_SOZ[w]) return EN_SOZ[w];
  let o = "", i = 0; const son = w.length;
  while (i < son) {
    const k = EN_KAL.find(([a]) => w.startsWith(a, i)); if (k) { o += k[1]; i += k[0].length; continue; }
    const c = w[i], n = w[i + 1] || "", nn = w[i + 2] || "", sessiz = x => x && !"aeiouy".includes(x), uzun = sessiz(n) && nn === "e" && i + 3 >= son;   // make, time, home
    if (c === "e") { if (!(i === son - 1 && o.length > 1)) o += "e"; }
    else if (c === "a") o += uzun ? "ey" : i === son - 1 ? "E" : "A";
    else if (c === "i") o += uzun ? "ay" : "i";
    else if (c === "o") o += uzun ? "ov" : i === son - 1 ? "ov" : "o";
    else if (c === "u") o += uzun ? "u" : "a";
    else if (c === "y") o += i === 0 ? "y" : i === son - 1 && son <= 3 ? "ay" : "i";
    else if (c === "c") o += "eiy".includes(n) && n ? "s" : "k";
    else if (c === "g") o += "ei".includes(n) && n && i > 0 ? "c" : "g";
    else if (c === "j") o += "c";
    else if (c === "x") o += "ks";
    else if (c === "s") o += i === son - 1 && i > 0 && "aeioudbgmnlrvw".includes(w[i - 1]) ? "z" : "s";
    else if (c === "q") o += "k";
    else o += c;
    i++;
  }
  return o;
}
const UZAT = { â: "a", î: "i", û: "u" };

// Yazı → öbekler: { s: [sesler], son: noktalama, soru, hece }
function cozumle(yazi, en) {
  const t = String(yazi || "").replace(/[“”"«»()[\]*_♟★✦]/g, " ").replace(/['’`]/g, en ? "" : "").replace(/\d/g, r => " " + RAKAM[en ? "en" : "tr"][+r] + " ")
    [en ? "toLowerCase" : "toLocaleLowerCase"](en ? undefined : "tr");
  const ob = [];
  for (const m of t.matchAll(/([^.,;:!?…—–\n]+)([.,;:!?…—–\n]*)/g)) {
    const son = /\?/.test(m[2]) ? "?" : /!/.test(m[2]) ? "!" : /…|\.\./.test(m[2]) ? "…" : /[.\n]/.test(m[2]) ? "." : m[2] ? "," : ".";
    const kel = m[1].split(/[\s-]+/).filter(Boolean).map(w => en ? enSes(w.replace(/[^a-z]/g, "")) : [...w].map(c => UZAT[c] || (c === "w" ? "v" : c === "q" ? "k" : c === "x" ? "ks" : c)).join("").replace(/[^a-zçğıöşü]/g, "")).filter(Boolean);
    if (!kel.length) continue;
    // Türkçede soru eki: yükseliş ondan önceki hecede
    const mi = en ? -1 : m[1].split(/[\s-]+/).filter(Boolean).findIndex(w => /^m[ıiuü](y|s|d|$)/.test(w));
    ob.push({ kel, son, mi, kimne: en ? /^\s*(who|what|why|how|where|when|which|whose)\b/.test(m[1]) : /\b(ne|neden|niye|nasıl|kim|kimin|nerede|hangi|kaç)\b/.test(m[1]) });
  }
  return ob;
}

// ---------- duygu: yüz ifadesine göre ton
const DUYGU = {
  sakin: {}, ofkeli: { f0: 1.09, oynak: 1.35, hiz: 1.1, guc: 1.25, gergin: .5 }, uzgun: { f0: .92, oynak: .55, hiz: .84, nefes: 1.7, guc: .8 }, saskin: { f0: 1.15, oynak: 1.6, hiz: 1.04 },
  mutlu: { f0: 1.07, oynak: 1.3, hiz: 1.05 }, gururlu: { f0: .97, oynak: 1.05, hiz: .95, guc: 1.1 }, endiseli: { f0: 1.05, oynak: .85, hiz: 1.08, titrek: .5, nefes: 1.3 }, supheli: { f0: .97, oynak: .9, hiz: .93 }, dusunceli: { f0: .96, oynak: .8, hiz: .9 }, sogukkanli: { f0: .94, oynak: .7, hiz: .94 },
};
// V: kişinin sesi { f0 Hz, boy: ağız boşluğu (1 erkek, 1.17 kadın, 1.3 çocuk), cizi: pürüz, nefes, hiz, oynak, parlak, burun, titrek }
const VAR = { f0: 118, boy: 1, cizi: .12, nefes: .1, hiz: 1, oynak: 1, parlak: .5, burun: 0, titrek: 0 };

// sahte rastgele: aynı söz aynı sesle hep aynı çıksın
function tohum(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; }; }

// Seslerden parça parça hedefler: her parça { d (sn), av, ah, af, ff, fb, f:[F1,F2,F3], ton, bur }
function parcala(ob, V, D, en, enCok, rnd, ezgi) {
  const P = [], hece = [], hz = V.hiz * (D.hiz || 1) * AYAR.hiz; let sure = 0, not = 0;
  const ek = p => { P.push(p); sure += p.d; };
  const st = (a, r = 1) => a * r;
  for (let oi = 0; oi < ob.length; oi++) {
    const o = ob[oi], bitti = sure > enCok; if (bitti) break;
    const nH = o.kel.reduce((n, k) => n + [...k].filter(c => UNLU[c]).length, 0) || 1; let h = 0;
    const gen = AYAR.ton * V.oynak * (D.oynak || 1) * (o.son === "!" ? 1.35 : 1);
    for (let ki = 0; ki < o.kel.length; ki++) {
      const s = [...o.kel[ki]], uN = s.filter(c => UNLU[c]).length; let u = 0;
      const kes = sure > enCok * 1.15;   // söz çok uzunsa kelime sonunda bırak
      for (let i = 0; i < s.length; i++) {
        const c = s[i], L = UNLU[c];
        const sonraki = (() => { for (let j = i + 1; j < s.length; j++) if (UNLU[s[j]]) return UNLU[s[j]]; for (let j = i - 1; j >= 0; j--) if (UNLU[s[j]]) return UNLU[s[j]]; return UNLU.E; })();
        if (L) {
          const p = nH > 1 ? h / (nH - 1) : 1, vurgu = en ? u === 0 : u === uN - 1;
          let ton = (2.6 - 5 * p) + (vurgu && uN > 1 ? 1.7 : 0) + (rnd() - .5) * 1.3;
          if (h === nH - 1) ton += o.son === "," ? 3.4 : o.son === "?" ? (o.kimne ? -1.5 : en ? 7 : 1) : o.son === "…" ? -.4 : -2.4;
          if (o.son === "?" && !en && o.mi > 0 && ki === o.mi - 1 && u === uN - 1) ton += 5;
          if (o.son === "?" && !en && o.mi < 0 && !o.kimne && h === nH - 1) ton += 5;
          if (o.son === "!" && h <= 1) ton += 1.6;
          let d = AYAR.un * (vurgu ? .088 : .07) * (h === nH - 1 ? 1.5 : 1) * (s[i + 1] === "ğ" ? 1.25 : 1) * (.92 + rnd() * .16) / hz, nota = null;
          if (ezgi) { const e = ezgi[not++ % ezgi.length]; nota = e[0]; d = e[1]; }
          hece.push([sure, sure + d]);
          ek({ d, av: (vurgu ? 1 : .86) * (o.son === "!" ? 1.1 : 1), ah: 0, af: 0, f: L, ton: st(ton, gen), nota, un: 1 });
          h++; u++;
          continue;
        }
        const U = UNSUZ[c]; if (!U) continue;
        const son1 = i === s.length - 1, ks = AYAR.uns * (U.d || 50) / 1000 / hz * (.92 + rnd() * .16), l2 = U.l || sonraki[1] * 1.02 + 120;
        const kapali = [260, l2, U.l === 0 ? Math.max(2150, l2 + 420 * AYAR.lok) : 2500];
        if (U.t === "burun" || U.t === "akici") {
          if (c === "r" && s[i + 1] === "r") continue;
          ek({ d: ks * (son1 ? 1.15 : 1), av: (U.av || .5) * AYAR.akc, ah: 0, af: U.af || 0, ff: U.ff, fb: U.fb, f: U.f || sonraki, bur: U.t === "burun" ? 1 : 0, ton: null });
        } else if (U.t === "his") ek({ d: ks, av: U.av || 0, ah: 0, af: U.af * AYAR.his, ff: U.ff, fb: U.fb, f: kapali, ton: null });
        else if (U.t === "nefes") ek({ d: ks, av: .05, ah: U.ah, af: 0, f: sonraki, ton: null });
        else {   // patlama: ağız kapanır, sonra açılır
          const ff = (U.ff || sonraki[1] * 1.05 + 150);
          ek({ d: AYAR.uns * U.k / 1000 / hz, av: (U.av || 0) * AYAR.kap, ah: 0, af: 0, f: kapali, ton: null, kap: 1 });
          ek({ d: (U.his ? U.his / 1000 : .011) / (U.his ? hz : 1), av: (U.av || 0) * .8, ah: 0, af: U.af * AYAR.his * AYAR.pat, ff, fb: U.fb, f: kapali, ton: null, sert: 1 });
          if (U.ah) ek({ d: AYAR.asp * U.ah / 1000 / hz, av: .1, ah: .3, af: 0, f: sonraki, ton: null, sert: 1 });
        }
      }
      if (kes && ki < o.kel.length - 1) { o.son = "."; break; }
      // kelime arası: İki ünlü yan yana gelirse kısacık nefes
      if (ki < o.kel.length - 1 && !ezgi) ek({ d: AYAR.bosluk * .014 / hz, av: .34, ah: 0, af: 0, f: null, ton: null });
    }
    if (oi < ob.length - 1 && sure < enCok) ek({ d: (o.son === "," ? .1 : o.son === "…" ? .3 : .2) / Math.sqrt(hz), av: 0, ah: 0, af: 0, f: null, ton: null, sus: 1 });
  }
  return { P, hece, sure };
}

// ezgi verilirse söz şarkı olur: [[yarım ses (kişinin kendi tonuna göre), süre sn], …]; her heceye bir nota
export function sesUret(yazi, kisi = {}, { en = false, duygu = "sakin", enCok = 4.6, ezgi = null } = {}) {
  const V = { ...VAR, ...kisi }, D = DUYGU[duygu] || {}, rnd = tohum(yazi + V.f0), ob = cozumle(yazi, en); if (!ob.length) return null;
  const { P, hece, sure } = parcala(ob, V, D, en, enCok, rnd, ezgi); if (!P.length) return null;
  const n = Math.ceil((sure + .09) * SR), nk = Math.ceil(n / KARE) + 1;
  // ---------- hedefleri 2,5 ms'lik karelere yay, sonra yumuşat (ağız bir anda yer değiştirmez)
  const A = k => new Float32Array(nk).fill(k), av = A(0), ah = A(0), af = A(0), ff = A(4000), fb = A(1500), F1 = A(500), F2 = A(1500), F3 = A(2500), bur = A(0), ton = A(0);
  { let t = 0, sonF = null; const tk = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], a = Math.round(t * SR / KARE), b = Math.max(a + 1, Math.round((t + p.d) * SR / KARE)); t += p.d;
      const f = p.f || sonF || (P[i + 1] && P[i + 1].f) || UNLU.E; if (p.f) sonF = p.f;
      for (let k = a; k < b && k < nk; k++) { av[k] = p.av; ah[k] = p.ah; af[k] = p.af; if (p.af) { ff[k] = p.ff; fb[k] = p.fb; } F1[k] = f[0]; F2[k] = f[1]; F3[k] = f[2]; bur[k] = p.bur || 0; }
      if (p.un) { if (p.nota != null) { tk.push([a, p.nota, 1], [b, p.nota, 1]); } else tk.push([(a + b) / 2, p.ton, 0]); }
    }
    if (tk.length) { let j = 0; for (let k = 0; k < nk; k++) { while (j < tk.length - 1 && tk[j + 1][0] <= k) j++; const x = tk[j], y = tk[j + 1]; ton[k] = !y || k <= x[0] ? x[1] : x[1] + (y[1] - x[1]) * (0.5 - 0.5 * Math.cos(Math.PI * K01((k - x[0]) / (y[0] - x[0])))); } }
  }
  const yum = (d, ms, g = 0) => { const a = 1 - Math.exp(-KARE / SR / (ms / 1000)); let y = d[0]; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * a; d[i] = y; } if (g) { y = d[d.length - 1]; for (let i = d.length - 1; i >= 0; i--) { y += (d[i] - y) * a; d[i] = y; } } };
  yum(F1, 13 * AYAR.yf, 1); yum(F2, 15 * AYAR.yf, 1); yum(F3, 15 * AYAR.yf, 1); yum(av, 5 * AYAR.ya, 1); yum(ah, 5, 1); yum(af, 2.6); yum(bur, 8, 1); yum(ton, ezgi ? 14 : 20, 1);
  // ---------- örnek örnek üretim
  const out = new Float32Array(n), B = V.boy, taban = V.f0 * (D.f0 || 1), nefes = V.nefes * (D.nefes || 1), cizi = V.cizi, titrek = (V.titrek || 0) + (D.titrek || 0), gergin = Math.min(1.5, AYAR.par * K01(V.parlak + (D.gergin || 0) * .5));
  const y1 = new Float64Array(12), y2 = new Float64Array(12), ca = new Float64Array(12), cb = new Float64Array(12), cc = new Float64Array(12);
  const kur = (j, f, bw) => { f = Math.min(f, SR * .46); const r = Math.exp(-Math.PI * bw / SR); cc[j] = -r * r; cb[j] = 2 * r * Math.cos(2 * Math.PI * f / SR); ca[j] = 1 - cb[j] - cc[j]; };
  const suz = (j, x) => { const y = ca[j] * x + cb[j] * y1[j] + cc[j] * y2[j]; y2[j] = y1[j]; y1[j] = y; return y; };
  let faz = 0, jit = 1, sim = 1, per = 0, tl = 0, akis0 = 0, hp = 0, hx = 0, gz = 0; const acik = .5 + .16 * nefes + .1 * (1 - gergin), egim = 1 - Math.exp(-2 * Math.PI * (900 + 2600 * gergin) / SR);
  for (let k = 0; k < nk; k++) {
    const nb = bur[k], f1 = F1[k] * (1 - .12 * nb) * (B > 1 ? 1 + (B - 1) * .85 : B);
    kur(0, f1, AYAR.bw * (60 + 90 * nb + 60 * nefes + (af[k] > .1 ? 60 : 0))); kur(1, F2[k] * B, AYAR.bw * (80 + 90 * nb + 40 * nefes)); kur(2, F3[k] * B, AYAR.bw * (120 + 80 * nb)); kur(3, 3450 * B, 220); kur(4, 4400 * B, 320);
    kur(5, 270 * B, 110); kur(6, ff[k] * (B > 1.1 ? 1.06 : 1), fb[k]); kur(7, (V.burun || 0) > 0 ? 1050 * B : 2600 * B, 260);
    const vib = Math.sin(k * KARE / SR * 2 * Math.PI * (ezgi ? 5.4 : 4.6)) * ((ezgi ? .32 : .05) + titrek * .5), f0 = taban * Math.pow(2, (ton[k] + vib) / 12);
    for (let i = k * KARE, e = Math.min(n, i + KARE); i < e; i++) {
      faz += f0 * jit / SR;
      if (faz >= 1) { faz -= 1; per ^= 1; jit = 1 + (rnd() - .5) * (.012 + .05 * cizi) + (per ? 1 : -1) * cizi * .02; sim = 1 + (rnd() - .5) * (.06 + .3 * cizi) - (per ? cizi * .3 : 0); }
      // gırtlak akışı: açılır, hızla kapanır; türevi ses kaynağıdır
      const tp = acik * .68, u = faz < tp ? .5 * (1 - Math.cos(Math.PI * faz / tp)) : faz < acik ? Math.cos(Math.PI / 2 * (faz - tp) / (acik - tp)) : 0;
      let g = (u - akis0) * SR / f0 * .16; akis0 = u; tl += (g - tl) * egim; g = tl * .55 + g * .45 * gergin;
      const r = rnd() * 2 - 1, cz = r - gz * .4; gz = r;
      let x = g * sim * av[k] + cz * (ah[k] * .3 + av[k] * (nefes * .16 + .012 * AYAR.hava) * (.3 + u));
      let y = suz(0, x); y = suz(1, y); y = suz(2, y); y = suz(3, y); y = suz(4, y);
      if (nb > .02) y = y * (1 - .55 * nb) + suz(5, x) * .8 * nb; else suz(5, x);
      if (V.burun) y += suz(7, x) * V.burun * .5;
      if (af[k] > .002) y += suz(6, cz) * af[k] * 1.5;
      // ağızdan çıkış: alt uğultu kesilir
      hp = y - hx + .985 * hp; hx = y; out[i] = hp;
    }
  }
  // ---------- düzey: konuşmanın gürlüğü kişiden kişiye değişmesin; tepe yumuşakça bastırılır
  let e = 0, say = 0; for (let i = 0; i < n; i++) { const v = out[i] * out[i]; if (v > 1e-7) { e += v; say++; } }
  const gz2 = .14 * (D.guc ? Math.sqrt(D.guc) : 1) / Math.sqrt(e / Math.max(1, say) || 1), son = Math.round(.03 * SR);
  for (let i = 0; i < n; i++) { let v = out[i] * gz2; v = Math.tanh(v * 1.15) / 1.15; out[i] = v * Math.min(1, i / 90) * Math.min(1, (n - i) / son); }
  // ağız: 30'da bir saniyelik açıklık; çizim bunu okur
  const adim = Math.round(SR / 30), agiz = new Float32Array(Math.ceil(n / adim)); let en1 = 1e-6;
  for (let j = 0; j < agiz.length; j++) { const q = Math.min(nk - 1, Math.round(j * adim / KARE)), a = av[q] * K01((F1[q] - 230) / 420); agiz[j] = a; if (a > en1) en1 = a; }
  for (let j = 0; j < agiz.length; j++) agiz[j] = K01(agiz[j] / en1);
  return { d: out, sr: SR, sure: n / SR, hece, agiz };
}
