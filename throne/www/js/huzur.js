// Babanın huzuru (1.58): selamlığın kapısında durmak yok. Muhafızlar teberlerini çeker, kapı açılır, direkli divanhaneden
// yürürsün, asa üçüncü kez vurunca selam verirsin ve babanla karşı karşıya oturursun. Günde bir kez.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { agizSure } from "./sozsure.js";
import { drawTalker } from "./talker.js";
import { person } from "./life.js";
import { simgeSvg } from "./simge.js";
import { kendiYuz } from "./kendi.js";
import { ezgi } from "./ezgi.js";
import { k01, azHareket, yumusak as yum, agiz, has as rnd } from "./canli.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
// Babanın sınavı: soru, üç cevap [söz, puan (2 iyi, 1 orta, 0 kötü), babanın karşılığı]
const SORU = () => [
  [_t("Hazine boş, asker maaş ister. Ne yaparsın?"), [[_t("Sarayın gümüşünü eritirim"), 2, _t("Önce kendi sofrandan kesmek… Güzel.")], [_t("Vergiyi artırırım"), 0, _t("Köylü ezilirse ertesi yıl vergi de kalmaz.")], [_t("Tüccardan borç alırım"), 1, _t("Olur. Ama borç veren, söz de ister.")]]],
  [_t("Bir köylü, sipahini dava ediyor. Kimi dinlersin?"), [[_t("İkisini de, köylüyü önce"), 2, _t("Zayıfı önce dinleyen, güçlüyü de korkutur.")], [_t("Sipahimi"), 0, _t("O gün köylü değil, adalet kaybeder.")], [_t("Kadıya bırakırım"), 1, _t("Doğru yol. Ama kararı takip et.")]]],
  [_t("Düşman elçisi hediyeyle geldi. Alır mısın?"), [[_t("Alırım, ağırını veririm"), 2, _t("Borçlu kalmazsın. İşte padişah aklı!")], [_t("Geri çeviririm"), 1, _t("Dik durdun. Ama kapıyı da kapattın.")], [_t("Alır, susarım"), 0, _t("Sustuğun gün, satıldı derler.")]]],
  [_t("Kardeşin sana kötü söz etmiş. Ne yaparsın?"), [[_t("Yüzüne sorarım"), 2, _t("Fısıltı, yüz yüze gelince ölür.")], [_t("Ben de ederim"), 0, _t("İki dil bir evi yıkar, oğlum.")], [_t("Duymazdan gelirim"), 1, _t("Sabır iyidir. Ama kulağın açık kalsın.")]]],
  [_t("Kale dayanıyor, kış geliyor. Kuşatmayı kaldırır mısın?"), [[_t("Kaldırır, baharda dönerim"), 2, _t("Askerini koruyan, kaleyi de alır.")], [_t("Son bir hücum yaparım"), 1, _t("Yiğitlik bu. Bedeli de ağır.")], [_t("Kar yağsa da beklerim"), 0, _t("Kar, düşmandan çok asker öldürür.")]]],
  [_t("Halk vezirini senden çok sevmeye başladı. Ne yaparsın?"), [[_t("Ona daha zor iş veririm"), 2, _t("Hem kullanır hem ölçersin. Aferin.")], [_t("Görevden alırım"), 0, _t("İyi adamı harcayan, kötüyle kalır.")], [_t("Gözüm üstünde olur"), 1, _t("Bakmak yetmez, tartmak gerekir.")]]],
  [_t("Şehirde ekmek kalmadı. İlk emrin?"), [[_t("Ambarları açın"), 2, _t("Aç halk beklemez. Doğru.")], [_t("Fırıncıları yakalayın"), 0, _t("Fırıncı un bulsa zaten pişirir.")], [_t("Komşu sancaktan buğday"), 1, _t("Yolda kaç gün geçer? Önce ambar.")]]],
  [_t("İyi bir padişahı ne belli eder?"), [[_t("Kapısının açık olması"), 2, _t("Bunu bana da babam söylemişti.")], [_t("Ordusunun büyüklüğü"), 1, _t("Ordu gerekir. Ama adalet onu besler.")], [_t("Hazinesinin doluluğu"), 0, _t("Altın sayan çok gördüm. Sevileni az.")]]],
];
const HAL = () => [_t("Gözüm yollarda, oğlum. Zigetvar'dan haber gecikti."), _t("Sen gelince bu oda ısınıyor."), _t("Dün gece bir gazel yazdım. Kimseye okumadım daha."), _t("Yaşlandım mı ne, kaftan ağır geliyor."), _t("Deden bu yaşta hâlâ at üstünde. Ben burada mühür basıyorum.")];
const AKIL = () => [[_t("Herkesi dinle, kararı tek başına ver."), "siyasi"], [_t("Öfkeliyken mühür basma."), "sabir"], [_t("Kapındaki muhafızın adını bil."), "sosyal"], [_t("Sana hep evet diyenden kork."), "gozlem"], [_t("Korkun varsa, önce ona doğru yürü."), "cesaret"]];
const ESYA = () => ({ dogan: _t("Akdoğan! Yalnız benim koluma konar."), kilic: _t("Çaldıran'dan kalma. Dedem Yavuz'un kılıcı."), seker: _t("Al, al. Annen duymasın."), mum: _t("Karanlıktan korkmazdın sen, bilirim.") });

const CSS = `
#hz{position:fixed;inset:0;z-index:2147480440;background:#060203;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none;overflow:hidden}
#hz canvas{position:absolute;inset:0;width:100%;height:100%}
#hz .hz-x{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:1px solid #8a6a30;background:rgba(20,6,8,.7);color:#f0dcaa;display:grid;place-items:center;cursor:pointer;z-index:4}
#hz .sm{width:22px;height:22px}
#hz .hz-n{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));display:flex;gap:7px}#hz .hz-n i{width:13px;height:13px;border-radius:50%;background:#2a1014;box-shadow:inset 0 0 0 1px #8a6a30;transition:.5s}#hz .hz-n i.on{background:radial-gradient(circle at 35% 30%,#fff2b8,#e09a2c 60%,#7a3a10);box-shadow:0 0 12px 2px rgba(255,180,70,.75)}
#hz .hz-y{position:absolute;left:50%;translate:-50% 0;white-space:nowrap;background:rgba(18,5,8,.72);border:1px solid rgba(201,162,74,.6);border-radius:99px;padding:6px 22px;bottom:max(20px,env(safe-area-inset-bottom));text-align:center;font-size:clamp(20px,3.4vw,27px);font-weight:600;color:#ffe9b8;text-shadow:0 0 14px #000,0 2px 5px #000;pointer-events:none;animation:hzn 1.8s ease-in-out infinite}@keyframes hzn{50%{opacity:.55}}
#hz .hz-b{position:absolute;left:50%;transform:translateX(-50%);max-width:min(620px,calc(100vw - 28px));width:max-content;background:linear-gradient(#fbf0d2,#ecd9ac);color:#2c1408;border:1px solid #b8862a;border-radius:20px;padding:10px 20px;font-size:clamp(18px,2.5vw,23px);line-height:1.2;font-weight:600;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.6);animation:hzb .22s ease-out;box-sizing:border-box}@keyframes hzb{from{opacity:0;scale:.92}}#hz .hz-b:before{content:"";position:absolute;left:50%;top:-9px;width:18px;height:18px;margin-left:-9px;background:#fbf0d2;rotate:45deg;border:solid #b8862a;border-width:1px 0 0 1px}
#hz .hz-s{position:absolute;left:0;right:0;bottom:max(12px,env(safe-area-inset-bottom));display:flex;justify-content:center;flex-wrap:wrap;gap:9px;padding:0 12px}
#hz .hz-s button{display:flex;align-items:center;gap:10px;min-height:50px;padding:4px 17px 4px 5px;border-radius:28px;border:1px solid #c9a24a;background:rgba(34,9,14,.88);color:#f8e8c4;font:600 17px/1.1 var(--serif);cursor:pointer;text-align:left;box-shadow:0 5px 16px rgba(0,0,0,.5);transition:transform .15s,box-shadow .15s}#hz .hz-s button:active{transform:scale(.96)}#hz .hz-s button i{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#f3d48c;background:radial-gradient(circle at 38% 30%,#7d2030,#2a070f 72%);box-shadow:0 0 0 1px #c9a24a}#hz .hz-s button i.kn{overflow:hidden}#hz .hz-s button i.kn img{width:100%;height:100%;object-fit:cover;display:block}
#hz button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
@media (orientation:landscape) and (max-height:520px){#hz .hz-s.iki{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:820px;margin:0 auto;gap:8px 10px}#hz .hz-s.iki button{font-size:16px}}
@media (orientation:portrait){#hz .hz-s{flex-direction:column;align-items:stretch;max-width:420px;margin:0 auto}#hz .hz-y{bottom:16vh}}
`;
let cur = null;
export const huzurOn = () => !!cur;
export function huzurKapat() { if (cur) { const c = cur; cur = null; c.sus(); c.kok.remove(); window.removeEventListener("keydown", c.tus, true); } }

// o: { gece, sevgi } → { selam 0–2, puan 0–5, hal, akil: yetenek|null, sinav: 0–2|null, bitti }
export function huzurAc(o = {}) {
  huzurKapat(); if (!document.getElementById("hz-css")) { const s = document.createElement("style"); s.id = "hz-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"), me = cur = { kok, sus: ezgi("huzur") }; kok.id = "hz"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Babanın huzuru"));
  kok.innerHTML = `<canvas></canvas><div class="hz-n" aria-hidden="true">${"<i></i>".repeat(5)}</div><button type="button" class="hz-x" aria-label="${esc(_t("Ayrıl"))}">${simgeSvg("cik")}</button>`; document.body.appendChild(kok);
  const R = { selam: 0, puan: 1, hal: 0, akil: null, sinav: null, sohbet: null, seker: 0, girdi: false, bitti: false }, O = me.O = { ev: "kapi", t: 0, kapi: 0, z: 0, hz: 0, selamT: -1, vur: [], ifade: "sakin", ifT: performance.now(), egil: 0, dok: {}, R, ses: 0 };
  let ver, soz = null, sec = null, yaz = null; const $ = s => kok.querySelector(s);
  const bit = () => { if (cur !== me) return; huzurKapat(); ver(R); }; $(".hz-x").onclick = bit;
  const yonerge = m => { if (yaz) yaz.remove(); yaz = null; if (m) { yaz = document.createElement("div"); yaz.className = "hz-y"; yaz.textContent = m; kok.appendChild(yaz); } };
  const nur = () => kok.querySelectorAll(".hz-n i").forEach((x, i) => x.classList.toggle("on", i < R.puan));
  const puan = n => { R.puan = Math.max(0, Math.min(5, R.puan + n)); nur(); };
  const yuz = e => { O.ifade = e; O.ifT = performance.now(); };
  const de = (m, e) => { if (soz) soz.remove(); soz = document.createElement("div"); soz.className = "hz-b"; soz.setAttribute("role", "status"); soz.textContent = m; kok.appendChild(soz); O.ses = performance.now() + agizSure(m); if (e) yuz(e); yerles(); };
  const dug = L => { if (sec) sec.remove(); sec = document.createElement("div"); sec.className = L.length > 3 && L.some(x => x[1].length > 24) ? "hz-s iki" : "hz-s"; for (const [ic, m, f] of L) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = ic === "kendi" ? `<i class="kn"><img src="${kendiYuz()}" alt=""></i><span>${esc(m)}</span>` : `<i>${simgeSvg(ic)}</i><span>${esc(m)}</span>`; b.onclick = () => { sound("click"); f(); }; sec.appendChild(b); } kok.appendChild(sec); yerles(); };
  const yerles = () => { if (!soz) return; const h = kok.clientHeight, a = sec ? h - sec.offsetTop : 20; soz.style.bottom = Math.round(Math.max(a + 14, kok.clientWidth < h ? h * 0.36 : 0)) + "px"; };
  const al = d => d[Math.floor(Math.random() * d.length)]; let kalan = ["hal", "akil", "sinav"]; if (o.sohbet) kalan.push("sohbet");
  const menu = () => {
    const L = []; if (kalan.includes("sohbet")) L.push(["sedir", _t("Otur, konuş"), sohbet]); if (kalan.includes("hal")) L.push(["konus", _t("Hâlini sor"), () => { kalan = kalan.filter(x => x !== "hal"); R.hal = 1; puan(1); de(al(HAL()), "mutlu"); menu(); }]);
    if (kalan.includes("akil")) L.push(["mum", _t("Akıl iste"), () => { kalan = kalan.filter(x => x !== "akil"); const [m, y] = al(AKIL()); R.akil = y; puan(1); de(m, "dusunceli"); menu(); }]);
    if (kalan.includes("sinav")) L.push(["divan", _t("Beni sına"), sina]);
    L.push(["tac", _t("El öp, çık"), () => { O.ev = "son"; O.elT = performance.now(); de(R.puan >= 4 ? _t("Gel, alnından öpeyim. Seninle iftihar ediyorum.") : _t("Allah'a emanet ol, oğlum."), R.puan >= 4 ? "mutlu" : "gururlu"); if (sec) sec.remove(); sec = null; yerles(); sound("chime"); R.bitti = true; setTimeout(bit, Math.max(2600, O.ses - performance.now() + 300)); }]); dug(L);
  };
  // sohbet: baban sorar, cevaplardan birini verirsin (gece.js TALKS); kendi cevabının yanında kendi yüzün durur
  const oz = m => { const L = [...m.matchAll(/["“]([^"”]+)["”]/g)].map(x => x[1]).join(" "); return L.length > 40 ? L : m; };
  const sohbet = () => { kalan = kalan.filter(x => x !== "sohbet"); const s = o.sohbet; de(oz(s.q), "dusunceli"); const L = ["konus", "kalem", "goz"]; dug(s.a.map((a, i) => [a.kendi ? "kendi" : L.shift(), a.text.replace(/["“”]/g, ""), () => { R.sohbet = i; const n = a.rel.reduce((q, r) => q + r[1], 0); if (n > 0) puan(1); de(oz(a.res), n < 0 ? "supheli" : n > 2 ? "mutlu" : "gururlu"); sound(n < 0 ? "wood" : "chime"); menu(); }])); };
  const sina = () => { kalan = kalan.filter(x => x !== "sinav"); const [q, C] = al(SORU()), k = [...C].sort(() => Math.random() - 0.5); de(q, "supheli"); sound("kalp"); dug(k.map(([m, n, y], i) => [["yildiz", "baklava", "kalem"][i], m, () => { R.sinav = n; puan(n === 2 ? 2 : n === 1 ? 1 : -1); de(y, ["ofkeli", "dusunceli", "gururlu"][n]); sound(n === 2 ? "alkis" : n ? "chime" : "toll"); if (!n) O.sars = performance.now(); menu(); }])); };
  const oturdu = () => { O.ev = "huzur"; yonerge(null); de(R.selam === 2 ? _t("Tam vaktinde! Yaklaş, aslanım.") : R.selam ? _t("Hoş geldin, oğlum. Otur bakalım.") : _t("Acelen ne, oğlum? Otur."), R.selam === 2 ? "gururlu" : R.selam ? "sakin" : "supheli"); menu(); };
  const selam = () => { if (O.selamT < 0 || O.egilT) return; const d = Math.abs((performance.now() - O.selamT) / 1000 - 2.4); R.selam = d < 0.22 ? 2 : d < 0.55 ? 1 : 0; O.egilT = performance.now(); puan(R.selam); sound(R.selam === 2 ? "chime" : "step"); yonerge(R.selam === 2 ? _t("Kusursuz selam") : R.selam ? _t("Güzel selam") : _t("Vaktini şaşırdın")); setTimeout(() => { if (cur === me) oturdu(); }, 1500); };
  const ilerle = () => {
    if (O.ev === "kapi" && !O.ac) { O.ac = performance.now(); yonerge(null); sound("clang"); setTimeout(() => cur === me && sound("kapi"), 500); setTimeout(() => { if (cur !== me) return; sound("davul"); O.ev = "yuru"; R.girdi = true; yonerge(_t("Dokun, yürü")); }, 1900); }
    else if (O.ev === "yuru" && O.hz < 5 && O.hz - O.z < 0.75) { O.hz++; sound("step", "tas"); setTimeout(() => sound("step", "tas"), 260); if (O.hz === 1) yonerge(null); if (O.hz === 5) setTimeout(() => { if (cur !== me) return; O.ev = "selam"; O.selamT = performance.now(); O.vur = [0, 0, 0]; yonerge(_t("Asa üçüncü kez vurunca dokun")); }, 700); }
    else if (O.ev === "selam") selam();
  };
  kok.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; if (O.ev !== "huzur") return ilerle(); const z = kok.getBoundingClientRect(), x = e.clientX - z.left, y = e.clientY - z.top; for (const [ad, q] of Object.entries(O.yer || {})) if (Math.hypot(x - q[0], y - q[1]) < q[2]) { const ilk = !O.dok[ad]; O.dok[ad] = performance.now(); sound({ dogan: "yel", kilic: "clang", seker: "stone", mum: "ates" }[ad]); if (ilk) { de(ESYA()[ad], "mutlu"); if (ad === "seker") R.seker = 1; } return; } });
  me.tus = e => { if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); bit(); } else if ((e.key === "Enter" || e.key === " ") && O.ev !== "huzur" && !(document.activeElement && document.activeElement.closest("#hz button"))) { e.preventDefault(); ilerle(); } }; window.addEventListener("keydown", me.tus, true);
  yonerge(_t("Kapıya dokun")); nur(); const cv = $("canvas"); let on = performance.now();
  const don = now => {
    if (cur !== me) return; requestAnimationFrame(don); const dt = Math.min(0.05, (now - on) / 1000); on = now; const w = kok.clientWidth, h = kok.clientHeight, q = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); yerles(); }
    if (O.ac) O.kapi = k01((now - O.ac) / 1900); O.z += Math.max(-dt * 1.7, Math.min(dt * 1.7, O.hz - O.z)); if (O.ev === "huzur" || O.ev === "son") O.yak = Math.min(1, (O.yak || 0) + dt * 0.9);
    if (O.selamT > 0) { const s = (now - O.selamT) / 1000; for (let i = 0; i < 3; i++) if (!O.vur[i] && s >= (i + 1) * 0.8) { O.vur[i] = now; sound("davul"); } if (s > 3.4 && !O.egilT) selam(); }
    const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); ciz(c, w, h, now, O, o);
  };
  requestAnimationFrame(don); if (typeof window !== "undefined") window.__hz = me; return new Promise(v => { ver = v; });
}

const el = (c, r, x, y, a, b = a, d = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, d, 0, TAU); c.fill(); };
const alev = (c, x, y, s, t, i) => { const f = azHareket() ? 0 : Math.sin(t * 9 + i * 2.1) * 0.16, g = c.createRadialGradient(x, y, 0, x, y, s * 5); g.addColorStop(0, "rgba(255,190,90,.42)"); g.addColorStop(1, "rgba(255,130,40,0)"); c.fillStyle = g; c.fillRect(x - s * 5, y - s * 5, s * 10, s * 10); c.fillStyle = "#ff9d2e"; c.beginPath(); c.moveTo(x - s * 0.42, y + s * 0.5); c.quadraticCurveTo(x - s * 0.55, y - s * 0.3, x + f * s, y - s * 1.35); c.quadraticCurveTo(x + s * 0.55, y - s * 0.3, x + s * 0.42, y + s * 0.5); c.fill(); el(c, "#fff0b8", x, y + s * 0.1, s * 0.2, s * 0.45); };
const kemer = (c, x0, x1, ust, omuz, alt) => { const m = (x0 + x1) / 2; c.moveTo(x0, alt); c.lineTo(x0, omuz); c.quadraticCurveTo(x0, lerp(omuz, ust, 0.62), m, ust); c.quadraticCurveTo(x1, lerp(omuz, ust, 0.62), x1, omuz); c.lineTo(x1, alt); };
function ciz(c, w, h, now, O, o) {
  const t = now / 1000, az = azHareket(); c.fillStyle = "#080304"; c.fillRect(0, 0, w, h); c.save();
  if (O.sars && now - O.sars < 400 && !az) c.translate(Math.sin(now / 18) * 6 * (1 - (now - O.sars) / 400), 0);
  const eg = O.egilT ? Math.sin(k01((now - O.egilT) / 1300) * Math.PI) : 0; c.translate(0, -eg * h * 0.2);
  salon(c, w, h, t, now, O, o); c.restore();
  if (O.kapi < 1) kapi(c, w, h, t, O.kapi);
  // tozlu ışık ve karanlık kenar
  if (!az) for (let i = 0; i < 34; i++) { const k = (t * (0.02 + rnd(i) * 0.03) + rnd(i + 3)) % 1; c.fillStyle = `rgba(255,214,140,${Math.sin(k * Math.PI) * 0.4})`; c.beginPath(); c.arc(rnd(i + 9) * w + Math.sin(t * 0.6 + i) * 18, h * (1 - k), 0.6 + rnd(i + 5) * 1.5, 0, TAU); c.fill(); }
  const g = c.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h * 0.5, Math.max(w, h) * 0.72); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(6,0,4,.88)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
}
// ---------- divanhane: tek kaçış noktalı, iki yanda direkler; dipte babanın tahtgâhı
function salon(c, w, h, t, now, O, o) {
  const az = azHareket(), yk = yum(O.yak || 0), dik = w < h, f = h * (dik ? 0.62 : 0.92), hy = h * (dik ? 0.36 : 0.44), cam = -1.4 + O.z * 1.72 + yk * 0.85, SON = 11.6, salla = Math.sin(O.z * TAU) * 0.03;
  const P = (X, Y, Z) => { const d = Math.max(0.08, Z - cam); return [w / 2 + f * X / d, hy + f * (Y + salla) / d, f / d]; }, YER = 1, TAV = -2.6, DV = 2.75;
  const yuzey = (r, L) => { c.fillStyle = r; c.beginPath(); L.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.fill(); }, yakin = cam + 0.12;
  // tavan, duvarlar, yer
  const gT = c.createLinearGradient(0, 0, 0, hy); gT.addColorStop(0, "#0c0407"); gT.addColorStop(1, "#3a141a"); yuzey(gT, [P(-DV, TAV, yakin), P(DV, TAV, yakin), P(DV, TAV, SON), P(-DV, TAV, SON)]);
  for (const k of [-1, 1]) { const [xa] = P(k * DV, 0, SON), g = c.createLinearGradient(k < 0 ? 0 : w, 0, xa, 0); g.addColorStop(0, "#19070b"); g.addColorStop(1, "#5a1f26"); yuzey(g, [P(k * DV, TAV, yakin), P(k * DV, TAV, SON), P(k * DV, YER, SON), P(k * DV, YER, yakin)]); }
  const gY = c.createLinearGradient(0, hy, 0, h); gY.addColorStop(0, "#4a2a1c"); gY.addColorStop(1, "#140808"); yuzey(gY, [P(-DV, YER, yakin), P(DV, YER, yakin), P(DV, YER, SON), P(-DV, YER, SON)]);
  // yer taşları
  for (let z = Math.ceil(cam * 1.4) / 1.4; z < SON; z += 1 / 1.4) if (z > yakin) { const [x0, y0] = P(-DV, YER, z), [x1] = P(DV, YER, z); c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke(); }
  // halı yolu: bordo, altın kenar, göbekler
  for (const [a, r] of [[1.02, "#c9a24a"], [0.96, "#4a0f18"], [0.84, "#c9a24a"], [0.81, "#8a1f2b"]]) yuzey(r, [P(-a, YER, yakin), P(a, YER, yakin), P(a, YER, SON - 1.6), P(-a, YER, SON - 1.6)]);
  for (let z = 0.4; z < SON - 1.8; z += 1.15) if (z > yakin + 0.15) { const [x, y, s] = P(0, YER, z), [, y2] = P(0, YER, z + 0.8); c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.42, (y + y2) / 2); c.lineTo(x, y2); c.lineTo(x - s * 0.42, (y + y2) / 2); c.fill(); c.fillStyle = "#1f3e5c"; c.beginPath(); c.moveTo(x, lerp(y, y2, 0.16)); c.lineTo(x + s * 0.27, (y + y2) / 2); c.lineTo(x, lerp(y, y2, 0.84)); c.lineTo(x - s * 0.27, (y + y2) / 2); c.fill(); }
  // dip duvar: çini, kemer, vitray, tahtgâh
  const [X0, T0, s] = P(-DV, TAV, SON), [X1, Y0] = P(DV, YER, SON), cx = w / 2, u = s; c.fillStyle = "#4a1820"; c.fillRect(X0, T0, X1 - X0, Y0 - T0);
  const cz = u * 0.24; for (let y = Y0 - u * 1.5, r = 0; y < Y0; y += cz, r++) for (let x = X0, i = 0; x < X1; x += cz, i++) { c.fillStyle = (i + r) % 2 ? "#17405e" : "#1f567c"; c.fillRect(x, y, Math.min(cz, X1 - x) + 0.6, Math.min(cz, Y0 - y) + 0.6); el(c, (i + r) % 3 ? "rgba(236,226,196,.5)" : "rgba(196,64,52,.75)", x + cz / 2, y + cz / 2, cz * 0.17); }
  c.fillStyle = "#c9a24a"; c.fillRect(X0, Y0 - u * 1.54, X1 - X0, u * 0.05);
  for (const k of [-1, 1]) { const x = cx + k * u * 1.95, a = u * 0.34; c.fillStyle = "#c9a24a"; c.beginPath(); kemer(c, x - a * 1.16, x + a * 1.16, Y0 - u * 3.42, Y0 - u * 2.8, Y0 - u * 1.62); c.fill(); c.save(); c.beginPath(); kemer(c, x - a, x + a, Y0 - u * 3.3, Y0 - u * 2.76, Y0 - u * 1.68); c.clip(); const g = c.createLinearGradient(0, Y0 - u * 3.3, 0, Y0 - u * 1.7); g.addColorStop(0, o.gece ? "#0e1d3e" : "#7a4a8a"); g.addColorStop(1, o.gece ? "#28407a" : "#f0a45a"); c.fillStyle = g; c.fillRect(x - a, Y0 - u * 3.4, a * 2, u * 1.8); for (let i = 0; i < 15; i++) { el(c, ["#c8322a", "#e8b43a", "#2a7ab0", "#3a9a5a"][i % 4] + "c8", x + (i % 3 - 1) * a * 0.62, Y0 - u * (1.86 + Math.floor(i / 3) * 0.29), u * 0.085); } c.restore(); }
  // sayvan (kubbeli gölgelik)
  const th = u * 1.22, ty = Y0 - u * 3.3; c.fillStyle = "#2a0a10"; c.fillRect(cx - th, ty + u * 0.42, th * 2, Y0 - ty - u * 0.42); const gs = c.createRadialGradient(cx, Y0 - u * 1.7, 0, cx, Y0 - u * 1.7, u * 1.8); gs.addColorStop(0, "rgba(255,180,90,.55)"); gs.addColorStop(1, "rgba(120,20,30,0)"); c.fillStyle = gs; c.fillRect(cx - th, ty, th * 2, Y0 - ty);
  for (let i = 0; i < 12; i++) { const a = -Math.PI + (i + 0.5) / 12 * Math.PI; c.strokeStyle = "rgba(232,194,122,.28)"; c.lineWidth = Math.max(1, u * 0.014); c.beginPath(); c.moveTo(cx + Math.cos(a) * u * 0.52, Y0 - u * 1.72 + Math.sin(a) * u * 0.52); c.lineTo(cx + Math.cos(a) * u * 1.12, Y0 - u * 1.72 + Math.sin(a) * u * 1.12); c.stroke(); }
  const gk = c.createLinearGradient(cx - th, 0, cx + th, 0); gk.addColorStop(0, "#6a4a16"); gk.addColorStop(0.4, "#f0cc74"); gk.addColorStop(1, "#7a5418"); c.fillStyle = gk; c.beginPath(); c.moveTo(cx - th * 1.12, ty + u * 0.45); c.quadraticCurveTo(cx - th * 0.7, ty - u * 0.14, cx, ty - u * 0.4); c.quadraticCurveTo(cx + th * 0.7, ty - u * 0.14, cx + th * 1.12, ty + u * 0.45); c.fill(); el(c, "#f6dc8a", cx, ty - u * 0.48, u * 0.08); for (let i = 0; i < 13; i++) { const x = cx + (i - 6) / 6 * th * 1.04, s2 = az ? 0 : Math.sin(t * 1.2 + i) * u * 0.008; el(c, "#8a1f2b", x + s2, ty + u * 0.55, u * 0.055, u * 0.11); el(c, "#e8c27a", x + s2 * 1.4, ty + u * 0.67, u * 0.025); }
  for (const k of [-1, 1]) { const x = cx + k * th; c.fillStyle = gk; c.fillRect(x - u * 0.055, ty + u * 0.4, u * 0.11, Y0 - ty - u * 0.4); c.fillStyle = "#6d1622"; c.beginPath(); c.moveTo(x - k * u * 0.02, ty + u * 0.44); c.quadraticCurveTo(x - k * u * 0.46, ty + u * 0.95, x - k * u * 0.06, ty + u * 1.7); c.lineTo(x - k * u * 0.16, Y0 - u * 0.5); c.lineTo(x + k * u * 0.05, Y0 - u * 0.5); c.closePath(); c.fill(); el(c, "#e8c27a", x - k * u * 0.05, ty + u * 1.7, u * 0.06); }
  // baba: nefes alır, konuşur, ifadesi değişir
  const Yb = Y0 - u * 0.62, S = u * 1.62, kon = now < O.ses ? agiz(t, 2) : 0; for (const k of [-1, 1]) { c.fillStyle = "#a8402c"; c.beginPath(); c.roundRect(cx + k * u * 0.66 - u * 0.3, Yb - u * 0.62, u * 0.6, u * 0.62, u * 0.1); c.fill(); c.strokeStyle = "#e8c27a"; c.lineWidth = Math.max(1, u * 0.016); c.stroke(); el(c, "#e8c27a", cx + k * u * 0.74, Yb - u * 0.3, u * 0.06); }
  drawTalker(c, cx, Yb + u * 0.06, S, "baba", { t, talk: kon, expr: O.ifade, exprT: (now - O.ifT) / 1000, seed: 2.6 });
  // sedirin önü: şal örtü, saçak
  c.fillStyle = "#3a0d15"; c.fillRect(cx - th * 1.02, Yb, th * 2.04, Y0 - Yb); c.fillStyle = "#8a1f2b"; c.beginPath(); c.roundRect(cx - th * 1.06, Yb - u * 0.03, th * 2.12, u * 0.2, u * 0.06); c.fill(); c.strokeStyle = "#e8c27a"; c.lineWidth = Math.max(1, u * 0.018); c.stroke(); for (let i = 0; i < 9; i++) { const x = cx + (i - 4) * th * 0.23; c.fillStyle = i % 2 ? "#1f4a3a" : "#6d1622"; c.beginPath(); kemer(c, x - th * 0.1, x + th * 0.1, Yb + u * 0.24, Yb + u * 0.36, Y0); c.fill(); c.strokeStyle = "#c9a24a"; c.stroke(); }
  // dokunulacak eşyalar: doğan, kılıç, şeker, mum
  const yer = {}, bas = (ad, x, y, r) => { yer[ad] = [x, y, Math.max(30, r)]; const d = O.dok[ad]; if (!d && O.ev === "huzur") { const k = (t * 0.8 + Math.abs(x) * 0.01) % 1; c.strokeStyle = `rgba(255,226,150,${0.7 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * (0.5 + k * 0.6), 0, TAU); c.stroke(); } return d ? (now - d) / 1000 : 9; };
  { const x = cx - u * 1.58, y = Y0 - u * 1.1, d = bas("dogan", x, y - u * 0.2, u * 0.36), kan = d < 1.6 ? Math.abs(Math.sin(d * 13)) * (1 - d / 1.6) : 0; c.fillStyle = "#8a6428"; c.fillRect(x - u * 0.025, y, u * 0.05, Y0 - y); c.fillRect(x - u * 0.18, y - u * 0.02, u * 0.36, u * 0.05); el(c, "#8a6428", x, Y0 - u * 0.02, u * 0.18, u * 0.05); for (const k of [-1, 1]) { c.fillStyle = "#b8a88e"; c.beginPath(); c.moveTo(x + k * u * 0.05, y - u * 0.32); c.quadraticCurveTo(x + k * u * (0.14 + kan * 0.5), y - u * (0.36 + kan * 0.4), x + k * u * (0.12 + kan * 0.46), y - u * (0.1 + kan * 0.16)); c.quadraticCurveTo(x + k * u * 0.1, y - u * 0.04, x + k * u * 0.04, y); c.fill(); } el(c, "#efe6d2", x, y - u * 0.2, u * 0.1, u * 0.2); for (let i = 0; i < 6; i++) el(c, "#8a745a", x + (i % 2 - 0.5) * u * 0.07, y - u * (0.1 + Math.floor(i / 2) * 0.08), u * 0.013, u * 0.022); const b = az ? 0 : Math.sin(t * 0.9) * u * 0.02; el(c, "#efe6d2", x + b, y - u * 0.42, u * 0.085); el(c, "#1a0f08", x + b + u * 0.032, y - u * 0.435, u * 0.017); c.fillStyle = "#e0a832"; c.beginPath(); c.moveTo(x + b + u * 0.075, y - u * 0.43); c.lineTo(x + b + u * 0.14, y - u * 0.39); c.lineTo(x + b + u * 0.07, y - u * 0.385); c.fill(); }
  { const x = cx + u * 1.58, y = Y0 - u * 1.62, d = bas("kilic", x, y, u * 0.36); c.save(); c.translate(x, y); c.rotate(-0.7 + (d < 1.2 ? Math.sin(d * 24) * 0.09 * (1 - d / 1.2) : 0)); c.strokeStyle = "#d8dde4"; c.lineWidth = u * 0.055; c.lineCap = "round"; c.beginPath(); c.moveTo(-u * 0.24, 0); c.quadraticCurveTo(u * 0.16, -u * 0.05, u * 0.42, u * 0.2); c.stroke(); c.strokeStyle = "#c9a24a"; c.lineWidth = u * 0.05; c.beginPath(); c.moveTo(-u * 0.24, -u * 0.1); c.lineTo(-u * 0.24, u * 0.1); c.moveTo(-u * 0.24, 0); c.lineTo(-u * 0.4, u * 0.02); c.stroke(); if (d < 1) el(c, `rgba(255,255,255,${1 - d})`, -u * 0.2 + d * u * 0.6, -u * 0.02 + d * u * 0.12, u * 0.07); c.restore(); }
  { const x = cx + u * 0.82, y = Yb - u * 0.02, d = bas("seker", x, y - u * 0.08, u * 0.24); el(c, "#b07a34", x, y, u * 0.2, u * 0.07); for (let i = 0; i < 7; i++) el(c, ["#e8798a", "#f3e2c0", "#8ec07a", "#e8b43a"][i % 4], x + (i % 4 - 1.5) * u * 0.08, y - u * (0.05 + Math.floor(i / 4) * 0.06), u * 0.045); if (d < 0.8) el(c, "#e8798a", x - d * u * 0.5, y - u * 0.1 - Math.sin(d / 0.8 * Math.PI) * u * 0.7, u * 0.06); }
  // direkler, muhafızlar, şamdanlar: uzaktan yakına
  for (let i = 5; i >= 0; i--) { const z = 0.9 + i * 1.75; if (z < cam + 0.32) continue; for (const k of [-1, 1]) {
    const [x, y, q] = P(k * 2.02, YER, z), [, yt] = P(0, TAV, z), r = q * 0.16, g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, k < 0 ? "#2a1015" : "#8a4a3a"); g.addColorStop(0.5, "#6a2c2c"); g.addColorStop(1, k < 0 ? "#8a4a3a" : "#2a1015");
    c.fillStyle = g; c.fillRect(x - r, yt, r * 2, y - yt); c.fillStyle = "#b8893a"; for (const [yy, kk] of [[y - q * 0.12, 1.45], [y - q * 0.2, 1.2], [yt + q * 0.55, 1.2], [yt + q * 0.42, 1.55]]) c.fillRect(x - r * kk, yy, r * kk * 2, q * 0.085);
    c.fillStyle = "#200a0e"; c.beginPath(); c.moveTo(x - r * 1.5, yt + q * 0.42); c.quadraticCurveTo(x, yt + q * 0.1, x - q * 0.62, yt - 1); c.lineTo(x + q * 0.62, yt - 1); c.quadraticCurveTo(x, yt + q * 0.1, x + r * 1.5, yt + q * 0.42); c.fill();
    if (i % 2 === 0) { const mx = x - k * q * 0.42, my = y - q * 1.05; c.strokeStyle = "#b8893a"; c.lineWidth = Math.max(1, q * 0.035); c.beginPath(); c.moveTo(mx, y); c.lineTo(mx, my); c.moveTo(mx - q * 0.14, my); c.lineTo(mx + q * 0.14, my); c.stroke(); const d = i === 4 ? bas("mum", mx, my - q * 0.1, q * 0.3) : 9, sn = d < 1.4 ? Math.max(0.15, Math.abs(d - 0.5)) : 1; for (const j of [-1, 0, 1]) { c.fillStyle = "#efe2c4"; c.fillRect(mx + j * q * 0.12 - q * 0.025, my - q * 0.16, q * 0.05, q * 0.16); alev(c, mx + j * q * 0.12, my - q * 0.21, q * 0.055 * sn, t, i + j + k); } }
    else if (q < h * 1.1) person(c, x - k * q * 0.44, y, q * 1.3, { act: "stand", robe: k < 0 ? "#1f3e5c" : "#1f4a3a", trim: "#E8C27A", hat: "bork", beard: "#2a1a10", dir: -k, seed: i * 3 + k, t });
  } }
  O.yer = yer;
  // çavuşun asası: üç vuruş
  if (O.ev === "selam") { const sn = (now - O.selamT) / 1000, [x, y, q] = P(dik ? -0.62 : -0.98, YER, cam + 2.7), v = O.vur.filter(Boolean).pop() || 0, d = v ? (now - v) / 1000 : 9; person(c, x, y, q * 1.35, { act: "stand", robe: "#6a1f2a", trim: "#E8C27A", hat: "kavuk", beard: "#d8d0c4", dir: 1, seed: 4, t }); const fr = (sn / 0.8) % 1, kal = O.vur[2] ? 0 : Math.sin(fr * Math.PI) * q * 0.2; c.strokeStyle = "#e8c27a"; c.lineWidth = Math.max(3, q * 0.045); c.beginPath(); c.moveTo(x + q * 0.34, y - kal); c.lineTo(x + q * 0.34, y - q * 1.5 - kal); c.stroke(); el(c, "#f6dc8a", x + q * 0.34, y - q * 1.54 - kal, q * 0.075); if (d < 0.6) { c.strokeStyle = `rgba(255,214,120,${1 - d / 0.6})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x + q * 0.34, y, q * d * 1.6, q * d * 0.4, 0, 0, TAU); c.stroke(); }
    for (let i = 0; i < 3; i++) { const on = O.vur[i], X = w / 2 + (i - 1) * 46; el(c, "rgba(20,4,8,.75)", X, h * 0.13, 15); c.strokeStyle = "#e8c27a"; c.lineWidth = 2; c.beginPath(); c.arc(X, h * 0.13, 15, 0, TAU); c.stroke(); if (on) el(c, i === 2 ? "#ffd86a" : "#c8322a", X, h * 0.13, 10 + 4 * k01(1 - (now - on) / 300)); } }
  if (O.ev === "son") { const k = k01((now - O.elT) / 900); const g = c.createRadialGradient(cx, Yb - u * 0.7, 0, cx, Yb - u * 0.7, u * 2); g.addColorStop(0, `rgba(255,220,150,${0.6 * Math.sin(k * Math.PI)})`); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
}
// ---------- kapı: iki muhafız, çapraz teberler, işlemeli çift kanat
function kapi(c, w, h, t, k) {
  const dik = w < h, tb = yum(k01(k / 0.28)), ac = yum(k01((k - 0.25) / 0.45)), gir = yum(k01((k - 0.62) / 0.38)), G = dik ? w * 0.36 : h * 0.4, cx = w / 2, ust = dik ? h * 0.2 : h * 0.06, alt = dik ? h * 0.8 : h * 0.98; c.save(); c.globalAlpha = 1 - yum(k01((k - 0.84) / 0.16)); c.translate(cx, h * 0.5); c.scale(1 + gir * 1.9, 1 + gir * 1.9); c.translate(-cx, -h * 0.5);
  // duvar (ortası kapı boşluğu)
  c.save(); c.beginPath(); c.rect(-w, -h, w * 3, h * 3); kemer(c, cx - G, cx + G, ust, ust + G * 0.9, alt); c.closePath(); c.clip("evenodd"); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1c0810"); g.addColorStop(0.6, "#4a1622"); g.addColorStop(1, "#200a10"); c.fillStyle = g; c.fillRect(-w, -h, w * 3, h * 3);
  const B = Math.max(46, h * 0.12); for (let y = 0, r = 0; y < alt + B; y += B, r++) for (let x = cx % B - B + (r % 2 ? B / 2 : 0); x < w + B; x += B) { c.strokeStyle = "rgba(214,164,84,.13)"; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, q = B * 0.36 * (i % 2 ? 0.62 : 1); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); }
  c.fillStyle = "#2a130c"; c.fillRect(-w, alt, w * 3, h); c.restore();
  // kanatlar
  c.save(); c.beginPath(); kemer(c, cx - G, cx + G, ust, ust + G * 0.9, alt); c.clip(); for (const d of [-1, 1]) { c.save(); c.translate(cx + d * G, 0); const sx = 1 - ac * 0.86; c.transform(sx, d * ac * 0.1, 0, 1, 0, 0); c.translate(-(cx + d * G), 0); const x0 = d < 0 ? cx - G : cx, q = c.createLinearGradient(x0, 0, x0 + G, 0); q.addColorStop(0, d < 0 ? "#3a1c10" : "#6a3a20"); q.addColorStop(1, d < 0 ? "#6a3a20" : "#3a1c10"); c.fillStyle = q; c.fillRect(x0, ust, G, alt - ust);
    c.strokeStyle = "#c9a24a"; c.lineWidth = 2; const ph = (alt - ust - G * 0.7) / 3; for (let i = 0; i < 3; i++) { const y = ust + G * 0.62 + i * ph; c.strokeRect(x0 + G * 0.13, y, G * 0.74, ph * 0.86); c.save(); c.translate(x0 + G / 2, y + ph * 0.43); const R = Math.min(G * 0.28, ph * 0.33); for (let j = 0; j < 2; j++) { c.rotate(Math.PI / 4 * j); c.strokeRect(-R * 0.7, -R * 0.7, R * 1.4, R * 1.4); } el(c, "#8a1f2b", 0, 0, R * 0.42); el(c, "#e8c27a", 0, 0, R * 0.16); c.restore(); } el(c, "#e8c27a", cx + d * G * 0.1, lerp(ust, alt, 0.6), G * 0.045); c.strokeStyle = "#e8c27a"; c.lineWidth = 3; c.beginPath(); c.arc(cx + d * G * 0.1, lerp(ust, alt, 0.6) + G * 0.09, G * 0.075, 0, TAU); c.stroke(); c.restore(); }
  if (!ac) { const s = 0.5 + 0.5 * Math.sin(t * 2.4); c.fillStyle = `rgba(255,190,90,${0.35 + s * 0.4})`; c.fillRect(cx - 1.4, ust, 2.8, alt - ust); } c.restore();
  c.strokeStyle = "#c9a24a"; c.lineWidth = G * 0.055; c.beginPath(); kemer(c, cx - G * 1.03, cx + G * 1.03, ust - G * 0.05, ust + G * 0.9, alt); c.stroke();
  for (const d of [-1, 1]) { const fx = cx + d * G * 1.52, ph = dik ? h * 0.3 : h * 0.62; person(c, fx, alt + h * 0.012, ph, { act: "stand", robe: "#1f3e5c", trim: "#E8C27A", hat: "bork", beard: d < 0 ? "#3a2416" : "#1a120c", dir: -d, seed: d + 4, t }); alev(c, cx + d * G * (dik ? 1.28 : 1.98), ust + G * 0.72, G * 0.085, t, d); // teber
    const ta = d * lerp(-0.62, 0.04, tb); c.save(); c.translate(fx - d * ph * 0.13, alt - ph * 0.38); c.rotate(ta); c.strokeStyle = "#8a5a2a"; c.lineWidth = Math.max(4, ph * 0.022); c.beginPath(); c.moveTo(0, ph * 0.38); c.lineTo(0, -ph * 0.86); c.stroke(); c.fillStyle = "#d8dde4"; c.beginPath(); c.moveTo(0, -ph * 0.82); c.quadraticCurveTo(-d * ph * 0.24, -ph * 0.84, -d * ph * 0.2, -ph * 0.6); c.quadraticCurveTo(-d * ph * 0.09, -ph * 0.68, 0, -ph * 0.64); c.fill(); c.beginPath(); c.moveTo(-ph * 0.02, -ph * 0.84); c.lineTo(0, -ph * 1.02); c.lineTo(ph * 0.02, -ph * 0.84); c.fill(); c.restore(); }
  c.restore();
}
