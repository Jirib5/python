// Gerilim sahneleri (1.28): taht kavgası ve zaman atlaması. Tam ekran, sinema bantlı, sesli çizimler.
//   kavga(n): ipuçları toplanırken Murad'la üç karşılaşma (atlı, avlu, şerbet). Üçüncüsünde taht yolu seçilir.
//   atlama({ad, yol}): ipuçları birleşince kâğıt yanar, sekiz yıl akar, 1574 kışı gelir, kement kapıya dayanır.
// Oyuncuya "geçmek ister misin" diye sorulmaz. Dokununca sıradaki kareye geçilir; seçenek varsa seçim beklenir.
import { _t } from "./i18n.js";
import { S, R, hooks, journal } from "./state.js";
import { changeRel } from "./sim.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { kavgaSoz, yilSoz } from "./huytaht.js";
import { kendiYuz, kendiStil } from "./kendi.js";
import { depoBosalt } from "./filmkit.js";

const kis = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ============================================================ sahne düzeni
const CSS = `
#gr{position:fixed;inset:0;z-index:2147482000;background:#000;color:#F4E7CC;overflow:hidden;cursor:pointer;-webkit-user-select:none;user-select:none}
#gr canvas{position:absolute;inset:0;width:100%;height:100%}
#gr .gr-b{position:absolute;left:0;right:0;height:9%;background:#000;animation:grb .7s ease-out}
#gr .gr-b.a{top:0}#gr .gr-b.z{bottom:0}
@keyframes grb{from{height:50%}}
#gr .gr-alt{position:absolute;left:0;right:0;bottom:0;padding:46px max(18px,env(safe-area-inset-left)) calc(11% + 4px) max(18px,env(safe-area-inset-right));background:linear-gradient(transparent,rgba(0,0,0,.5) 40%,rgba(0,0,0,.8));display:grid;justify-items:center;gap:10px;pointer-events:none}
#gr .gr-y{margin:0;max-width:34em;text-align:center;font-family:var(--serif);font-size:clamp(20px,3.2vw + 8px,34px);line-height:1.2;font-weight:600;text-shadow:0 2px 10px #000,0 0 30px #000;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s;text-wrap:balance}
#gr .gr-y.on{opacity:1;transform:none}
#gr .gr-y b{display:block;font:600 13px/1.4 inherit;font-size:13px;letter-spacing:.08em;color:#E8C27A}
#gr.sc .gr-alt{padding-bottom:max(12px,env(safe-area-inset-bottom))}
#gr.dik:not(.sc) .gr-alt{top:var(--alt);padding-top:22px;background:none;align-content:start}
#gr .gr-s{display:grid;grid-template-columns:repeat(var(--n,1),1fr);gap:8px;width:min(860px,100%);pointer-events:auto}
#gr .gr-s:empty{display:none}#gr .gr-s{transition:opacity .35s}#gr .gr-s.gz{visibility:hidden;opacity:0}#gr .gr-s button:only-child{width:min(280px,100%);justify-self:center;background:#8c2430;font-weight:700;font-size:19px}
#gr .gr-s button{font:inherit;font-size:16px;line-height:1.25;color:#F4E7CC;background:rgba(58,12,20,.92);border:1px solid #b8923a;border-radius:12px;padding:9px 12px;min-height:48px;cursor:pointer;text-align:center;text-wrap:balance}
#gr .gr-s button small{display:block;font-size:13px;color:#CDB894}
#gr .gr-s button.kn{display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(90deg,var(--kn),var(--kd));border-color:#E8C27A;grid-column:1/-1}
#gr .gr-s button.kn img{flex:none;width:36px;height:36px;margin:-3px 0;border-radius:50%;border:1.5px solid #E8C27A}
#gr .gr-s button:hover,#gr .gr-s button:focus-visible{background:#7a1f2b;border-color:#E8C27A;outline:none}
#gr .gr-i{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:2.2%;font-size:12.5px;color:#8f8068}
@media (max-width:640px){#gr .gr-s{grid-template-columns:repeat(2,1fr)}#gr .gr-s button:only-child,#gr .gr-s.tek button:last-child{grid-column:1/-1}}
@media (max-height:480px) and (min-width:641px){#gr .gr-s.ken{grid-template-columns:1.45fr repeat(var(--n,1),1fr)}#gr .gr-s.ken button.kn{grid-column:auto;justify-content:flex-start;text-align:left;gap:8px}}
@media (max-height:480px) and (min-width:641px) and (max-width:780px){#gr .gr-s.ken{grid-template-columns:2fr repeat(var(--n,1),1fr)}#gr .gr-s.ken button{font-size:14px;line-height:1.2;padding:5px 8px}}
@media (max-height:420px){#gr:not(.sc) .gr-alt{padding-bottom:calc(9% + 2px)}#gr .gr-y{font-size:22px}#gr .gr-s button{min-height:44px;padding:6px 10px;font-size:15px}}
`;
let cur = null, bekle = false, no = 0;      // bekle: resimler iniyor · no: bekleyen film kapatıldıysa açılmasın
export const gerilimOn = () => !!cur || bekle;
export function gerilimKapat() { no++; if (!cur) return; depoBosalt(); const c = cur; cur = null; c.kok.remove(); removeEventListener("keydown", c.key, true); }
// kareler: [{ len, ciz(ctx,w,h,t), yazi: [[sn, söz, kim]], ses: [[sn, tür, arg]], sec: () => [{t, alt, fn}] , kes }]
export function oynat(kareler) {
  gerilimKapat();
  if (!document.getElementById("gr-css")) { const s = document.createElement("style"); s.id = "gr-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"); kok.id = "gr"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Taht kavgası"));
  kok.innerHTML = `<canvas aria-hidden="true"></canvas><div class="gr-b a"></div><div class="gr-b z"></div><div class="gr-alt"><p class="gr-y" aria-live="polite"></p><div class="gr-s"></div></div><span class="gr-i">${_t("Geçmek için dokun")}</span>`;
  document.body.appendChild(kok);
  return new Promise(bitti => {
    const cv = kok.querySelector("canvas"), y = kok.querySelector(".gr-y"), sb = kok.querySelector(".gr-s"), ip = kok.querySelector(".gr-i");
    const K = kareler.slice(); let i = 0, t = 0, son = performance.now(), yi = -1, si = 0, secildi = false, acik = false, duzen = "", yerlesti = false;
    // seçim beklerken "dokun" yazmaz; düğmelerin yeri baştan ayrılır (gz: henüz görünmez), söz onlar gelince yerinden oynamaz
    const yeni = () => { t = 0; yi = -1; si = 0; secildi = acik = yerlesti = false; sb.innerHTML = ""; y.classList.remove("on"); ip.hidden = !!(K[i] && K[i].sec); kok.classList.toggle("sc", ip.hidden); sb.classList.toggle("gz", ip.hidden); if (ip.hidden) { secenek(); const Y = K[i].yazi; if (Y && Y[0]) y.innerHTML = metin(Y[0]); } };
    const ileri = () => { i++; if (i >= K.length) { gerilimKapat(); bitti(); return; } yeni(); };
    const secenek = () => {
      const L = K[i].sec(), n = L.filter(o => !o.kendi).length; sb.style.setProperty("--n", n); sb.classList.toggle("tek", n % 2 === 1); sb.classList.toggle("ken", n < L.length);
      sb.innerHTML = L.map((o, k) => `<button type="button"${o.kendi ? ` class="kn"${kendiStil()}` : ""} data-k="${k}">${o.kendi ? `<img alt="" src="${kendiYuz()}">` : ""}${esc(o.t)}${o.alt ? `<small>${esc(o.alt)}</small>` : ""}</button>`).join("");
      sb.onclick = e => { const b = e.target.closest("[data-k]"); if (!b || secildi) return; e.stopPropagation(); secildi = true; sound("click"); const ek = L[+b.dataset.k].fn(); if (ek) K.splice(i + 1, 0, ...[].concat(ek)); ileri(); };
    };
    // uzun söz okunmadan geçmesin: karenin saati biraz yavaşlar, resim ve sesler yazıdan kopmaz
    const hiz = (k, n) => { const Y = k.yazi || []; if (!Y[n]) return 1; const pay = (n + 1 < Y.length ? Y[n + 1][0] : k.sec ? 0 : k.len) - Y[n][0] - 0.2; return pay > 0 ? Math.min(1, pay / (0.7 + Y[n][1].length * 0.055)) : 1; };
    const atla = () => {
      const k = K[i]; if (t < 0.5) return;
      if (k.sec) { if (!acik) t = Math.max(t, k.len); return; }   // seçim beklenir: dokunuş yalnız düğmeleri çabuk getirir
      const sonraki = (k.yazi || []).find(z => z[0] > t); if (sonraki) t = sonraki[0]; else ileri();
    };
    const metin = ([, soz, kim]) => (kim ? `<b>${esc(kim)}</b>` : "") + esc(soz);
    const key = e => { if (e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return; if (e.key !== "Escape" && e.target.closest && e.target.closest(".gr-s")) return; e.preventDefault(); e.stopPropagation(); atla(); };
    kok.addEventListener("click", atla); addEventListener("keydown", key, true);
    const me = cur = { kok, key, get i() { return i; }, get kare() { return K[i]; } };
    yeni();
    const dongu = now => {
      if (cur !== me) return;
      requestAnimationFrame(dongu);
      const dt = Math.min(0.1, (now - son) / 1000), k = K[i]; son = now; t += dt * hiz(k, yi);
      const q = Math.min(2, window.devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight;
      if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const ctx = cv.getContext("2d"); ctx.setTransform(q, 0, 0, q, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      // dik ekranda sahne üstte, söz ve seçenekler hemen altındaki siyah alanda; yatayda sahne üst şeridin altından başlar (sorguçlar kesilmez)
      const dik = h > w * 1.2, sh = dik ? Math.min(h * 0.6, w * 1.25) : h * 0.91, sy = dik ? Math.max(h * 0.09, (h * 0.72 - sh) / 2) : h * 0.09, yer = dik + "|" + Math.round(sy + sh);
      if (yer !== duzen) { duzen = yer; kok.classList.toggle("dik", dik); kok.style.setProperty("--alt", Math.round(sy + sh) + "px"); yerlesti = false; }
      if (!yerlesti) { yerlesti = true; const a = sb.parentNode; a.style.bottom = ""; if (dik && k.sec) a.style.bottom = Math.max(0, Math.round((h - sy - sh - a.offsetHeight + 46) / 2)) + "px"; }   // seçim: söz ve düğmeler siyah alanın ortasında
      ctx.save(); ctx.beginPath(); ctx.rect(0, sy, w, sh); ctx.clip(); ctx.translate(0, sy); try { k.ciz(ctx, w, sh, t); } catch (e) { if (!k.hata) { k.hata = 1; console.error(e); } } ctx.restore();
      const kar = k.kes ? 0 : 1 - kis(t / 0.5), sonKar = k.sec ? 0 : kis((t - k.len + 0.4) / 0.4);
      if (kar + sonKar > 0) { ctx.fillStyle = `rgba(0,0,0,${kis(kar + sonKar)})`; ctx.fillRect(0, 0, w, h); }
      const Y = k.yazi || []; let n = -1; for (let z = 0; z < Y.length; z++) if (t >= Y[z][0]) n = z;
      if (n !== yi) { yi = n; y.classList.remove("on"); if (n >= 0) { const z = Y[n]; setTimeout(() => { if (cur !== me || yi !== n) return; y.innerHTML = metin(z); y.classList.add("on"); }, n ? 220 : 0); } }
      while (k.ses && si < k.ses.length && t >= k.ses[si][0]) { sound(k.ses[si][1], k.ses[si][2]); si++; }
      if (k.sec) { if (t >= k.len && !acik) { acik = true; sb.classList.remove("gz"); } } else if (t >= k.len) ileri();
    };
    requestAnimationFrame(dongu);
  });
}

// ============================================================ resimler
// Kareler ayrı pakettedir (filmkavga.js, filmkavga2.js, filmkavga3.js): oyun açılınca arkada iner. İnmediyse kare siyah kalır; söz ve seçenekler yine gelir.
let C = null, cp = null;
export const filmYukle = () => cp || (cp = import("./filmkavga3.js").then(m => { C = m; }, () => { cp = null; }));
const hazir = async () => { if (C) return; bekle = true; await Promise.race([filmYukle(), new Promise(r => setTimeout(r, 4000))]); bekle = false; };
// ek verilirse kare ona göre kurulur: film("kardes", { kilic: 1 })
const film = (ad, ek) => { let f = null; return (c, w, h, t) => { if (C) (f ||= ek === undefined ? C[ad] : C[ad](ek))(c, w, h, t); }; };

// ============================================================ taht kavgası: üç karşılaşma
const say = k => { S.w.counters[k] = (S.w.counters[k] || 0) + 1; };
const buyu = (id, v) => { S.p.traits[id] = Math.min(100, (S.p.traits[id] || 0) + v); };
const cevap = (ciz, soz, ses) => ({ len: 3.4, kes: true, ciz, yazi: [[0.2, soz]], ses: ses || [[0, "davul"]] });
// şehzadenin kendi sözü (huytaht.js) öteki cevapların önünde, kendi yüzüyle
const kiv = s => s.replace(/"([^"]*)"/g, "“$1”");
const kendiSoz = (n, ciz, liste) => {
  const o = kavgaSoz(n); if (!o) return liste;
  return [{ t: kiv(o.t), kendi: 1, fn: () => { say("kv_" + o.h); buyu(...o.tr); if (o.rel) changeRel("murad", ...o.rel); return cevap(ciz(o), kiv(o.r)); } }, ...liste];
};
export const YOLLAR = {
  yeniceri: { ad: () => _t("Kılıçla"), alt: () => _t("Yeniçeri arkamda olacak"), h: "kilic" },
  sokollu: { ad: () => _t("Sözle"), alt: () => _t("Sokollu'yu yanıma çekerim"), h: "soz" },
  sadakat: { ad: () => _t("Kan dökmeden"), alt: () => _t("Ağabeyime sadık kalırım"), h: "sadik" },
  zehir: { ad: () => _t("Onun silahıyla"), alt: () => _t("Zehre zehir"), h: "golge" },
};
const KAVGA = [
  () => [
    { len: 4, ciz: film("atli"), yazi: [[0.5, _t("Manisa'dan bir atlı geldi.")], [2.3, _t("Ağabeyin Murad'ın adamı.")]], ses: [[0, "yel"], [0.3, "nal"], [0.9, "nal"], [1.5, "gok"], [1.6, "nal"], [2.3, "nal"], [3, "nal"]] },
    { len: 3.6, ciz: film("mektup", 0), yazi: [[0.4, _t("“Babam nereye gitti? Öğrendiğini yalnız bana yaz. Başkasına söylersen bilirim.”"), _t("Murad'ın mektubu")]], ses: [[0, "page"], [0.4, "dron", 6]],
      sec: () => kendiSoz(0, o => o.mektup ? film("mektup", 0) : film("muradTek", { mx: o.yz[0] }), [
        { t: _t("Bildiğini ona yaz"), fn: () => { say("kv_sadik"); changeRel("murad", "guven", 8); return cevap(film("muradTek", { mx: "gururlu" }), _t("Murad artık senin bildiğini biliyor.")); } },
        { t: _t("“Ben de bilmiyorum” de"), fn: () => { say("kv_golge"); buyu("siyasi", 0.6); return cevap(film("muradTek", { mx: "supheli" }), _t("Yalanını yuttu mu? Belli değil.")); } },
        { t: _t("Mektubu atlının önünde yak"), fn: () => { say("kv_kilic"); buyu("cesaret", 0.6); changeRel("murad", "guven", -8); return cevap(film("mektup", 1), _t("Atlı külleri gördü. Manisa bunu duyacak."), [[0, "ates"], [1.4, "davul"]]); } }]) },
  ],
  () => [
    { len: 4.2, ciz: film("muradGelir"), yazi: [[0.5, _t("Murad on atlıyla avluya girdi.")], [2.4, _t("“Taht bir tanedir. Biz iki kardeşiz.”"), _t("Ağabeyin Murad")]], ses: [[0, "yel"], [0.2, "nal"], [0.8, "kapi"], [2.2, "gok"], [2.4, "davul"]] },
    { len: 2.6, kes: true, ciz: film("kardes", { sx: "ofkeli" }), yazi: [[0.3, _t("“Babam ölürse kimin yanındasın?”"), _t("Ağabeyin Murad")]], ses: [[0, "davul"], [0.5, "kalp"], [1.4, "kalp"], [2.2, "kalp"], [3, "kalp"]],
      sec: () => kendiSoz(1, o => film("kardes", { mx: o.yz[0], sx: o.yz[1], sicak: o.sicak }), [
        { t: _t("Elini kılıcına götür"), fn: () => { say("kv_kilic"); buyu("cesaret", 0.8); changeRel("murad", "saygi", 4); return cevap(film("kardes", { kilic: 1 }), _t("İki kılıç da yarı çekildi. Önce Murad geri adım attı."), [[0, "clang"], [0.05, "davul"]]); } },
        { t: _t("“Babam yaşarken taht konuşulmaz”"), fn: () => { say("kv_soz"); buyu("ikna", 0.8); return cevap(film("kardes", { sx: "gururlu", mx: "saskin" }), _t("Atlılar başını eğdi. Murad sustu.")); } },
        { t: _t("“Senin yanındayım, ağabey”"), fn: () => { say("kv_sadik"); say("kardes_sozu"); changeRel("murad", "sevgi", 8); return cevap(film("kardes", { sicak: 1, mx: "gururlu", sx: "sakin" }), _t("Murad elini omzuna koydu. Ama gözleri gülmüyordu.")); } }]) },
  ],
  () => [
    { len: 6.4, ciz: film("serbet"), yazi: [[0.4, _t("Başucunda bir kâse şerbet. Sen istememiştin.")], [2.4, _t("Gümüş kaşık karardı.")], [4, _t("“İçseydiniz sabaha çıkmazdınız, şehzadem.”"), _t("Ferhad Ağa")]], ses: [[0, "dron", 7], [1.2, "kalp"], [2.4, "davul"], [2.5, "kalp"], [3.4, "kalp"], [4.2, "kalp"], [5, "kalp"]] },
    { len: 2.4, ciz: film("yemin"), yazi: [[0.4, _t("Bir gün o gece gelecek. Tahta nasıl çıkacaksın?")]], ses: [[0, "dron", 8], [0.6, "kalp"], [1.6, "kalp"], [2.6, "kalp"]],
      sec: () => Object.entries(YOLLAR).map(([id, Y]) => ({ t: Y.ad(), alt: Y.alt(), fn: () => { S.w.counters.taht_yol = id; return { len: 3, kes: true, ciz: film("goz"), yazi: [[0.2, _t("Kararını verdin. Bunu yalnız sen biliyorsun.")]], ses: [[0, "davul"], [0.8, "kalp"], [1.7, "kalp"]] }; } })) },
  ],
];
const GUNLUK = [() => _t("Murad Manisa'dan bir atlı yolladı: babanın nereye gittiğini soruyor."), () => _t("Murad on atlıyla avluya girdi. İki kardeş taht için karşı karşıya geldiniz."), () => _t("Biri şerbetine zehir koydu. O gece tahta nasıl çıkacağına karar verdin.")];
export const KAVGA_SAYI = KAVGA.length;
export async function kavga(n) {
  if (!KAVGA[n] || gerilimOn()) return;
  const once = R.hold; R.hold = true;
  await hazir();
  await oynat(KAVGA[n]());
  S.w.counters.kavga = Math.max(S.w.counters.kavga || 0, n + 1);
  journal(GUNLUK[n](), "olay", ["murad", "taht"]);
  R.hold = once; if (hooks.devam) hooks.devam();
}
// Seçtiği yol önceki sözleriyle aynıysa oyuncu tutarlıdır: 0–2
export const kavgaUyum = () => { const Y = YOLLAR[S.w.counters.taht_yol]; return Y ? Math.min(2, S.w.counters["kv_" + Y.h] || 0) : 0; };

// ============================================================ zaman atlaması
const SON = {
  yeniceri: () => ({ len: 6.4, kes: true, ciz: film("kazan"), yazi: [[0.3, _t("Cellat bir adım attı. Arkasında kazanlar devrildi.")], [3.4, _t("Yeniçeri Murad'ı indirdi. Senin adını bağırıyor.")]], ses: [[0, "clang"], [0.7, "gok"], [1.2, "kalabalik"], [2, "davul"], [2.6, "davul"], [3.2, "davul"], [3.4, "kalabalik"], [4.6, "kalabalik"]] }),
  sokollu: () => ({ len: 6.4, kes: true, ciz: film("pasa"), yazi: [[0.3, _t("“Durun.” Kapıda Sokollu vardı, elinde mühür.")], [3.4, _t("Divan bir gecede karar değiştirdi. Taht senin.")]], ses: [[0, "davul"], [0.7, "chime"], [3.4, "davul"]] }),
  sadakat: () => ({ len: 6.8, kes: true, ciz: film("sadakat"), yazi: [[0.3, _t("Murad celladı durdurdu: “Beş tabut yeter.”")], [3.4, _t("O kış hastalandı. Son nefesinde tahtı sana bıraktı.")]], ses: [[0, "davul"], [0.8, "nefes"], [3.4, "toll"]] }),
  zehir: () => ({ len: 6.2, kes: true, ciz: film("kadeh"), yazi: [[0.3, _t("Aynı anda, İstanbul'da bir kadeh yere düştü.")], [3.2, _t("Murad son yudumunu içmişti. Cellat önünde diz çöktü.")]], ses: [[0, "dron", 5], [1.9, "clang"], [2, "davul"], [3.2, "toll"]] }),
};
export async function atlama({ yol } = {}) {
  const n = no; await hazir(); if (n !== no) return new Promise(() => {});      // beklerken kapatıldı
  const { YIL_SN = 11.5, KAPI = 7.2 } = C || {};
  const kalpler = (bas, bit, a, b) => { const L = []; let s = bas; while (s < bit) { L.push([s, "kalp"]); s += a + (b - a) * (s - bas) / (bit - bas); } return L; };
  const sirala = L => L.sort((x, y) => x[0] - y[0]);
  return oynat([
    { len: 9.2, ciz: film("ipucu"), yazi: [[0.5, _t("Parçalar birleşiyor.")], [3.6, _t("Deden öldü. Baban tahta yürüyor.")], [6.1, _t("Bunu kimse görmemeli.")]], ses: sirala([[0, "dron", 9], [0.3, "wood"], [0.9, "wood"], [1.5, "wood"], [2.1, "wood"], [3.5, "davul"], [6, "ates"], [7.4, "ates"], ...kalpler(4.2, 9, 1.1, 0.9)]) },
    { len: 3.8, kes: true, ciz: film("gozIki"), yazi: [[0.4, _t("Şimdi sıra sizde: iki kardeş, bir taht.")]], ses: [[0, "davul"], [0.9, "kalp"], [1.8, "kalp"], [2.7, "kalp"]] },
    { len: YIL_SN, ciz: film("yillar"), yazi: [[0.6, _t("Yıllar geçti.")], [3.6, _t("Murad her adımını izletti.")], [6.6, _t("Mektupların açıldı, dostların sustu.")], [9.2, yilSoz()]], ses: sirala([[0, "yel"], [0, "dron", 12], [10.7, "gok"], ...Array.from({ length: 34 }, (_, i) => [(YIL_SN - 0.8) * Math.pow((i + 1) / 34, 1 / 1.55), "tik"])]) },
    { len: 6.6, kes: true, ciz: film("topkapi"), yazi: [[0.5, _t("Aralık 1574, İstanbul.")], [3.6, _t("Baban Sultan Selim öldü.")]], ses: [[0, "yel"], [3.6, "toll"]] },
    { len: 9.4, ciz: film("tabut"), yazi: [[0.5, _t("Murad tahta oturdu.")], [3, _t("Aynı gece beş kardeşin toprağa verildi.")], [6.4, _t("Geriye bir tek sen kaldın.")]], ses: [[0.5, "davul"], [1.45, "davul"], [2.4, "davul"], [3.35, "davul"], [4.3, "davul"], [6.4, "yel"], [7, "kalp"], [8, "kalp"], [8.9, "kalp"]] },
    { len: 9.3, ciz: film("kapi"), yazi: [[0.6, _t("Kütahya. Gece yarısı.")], [2.8, _t("Ayak sesleri kapında durdu.")], [KAPI + 0.1, _t("Kement.")]], ses: sirala([[0, "dron", 9], [0.8, "step"], [1.5, "step"], [2.2, "step"], [2.8, "step"], [5.4, "kilitdon"], [6.2, "kilitdon"], [KAPI, "kapi"], [KAPI + 0.05, "gok"], ...kalpler(1, 9.2, 0.95, 0.42)]) },
    { len: 1.5, kes: true, ciz: () => {}, yazi: [], ses: [] },
    (SON[yol] || SON.sadakat)(),
    { len: 4.6, ciz: film("taht"), yazi: [[1, _t("Taht artık senin.")]], ses: [[0, "dron", 5], [0.8, "story"], [1, "davul"]] },
  ]);
}
export const GR_TEST = ad => ({ kardes: film("kardes", {}), kardesS: film("kardes", { sicak: 1, mx: "duygulu", sx: "mutlu" }), tek: film("muradTek", { mx: "ofkeli" }), mektup: film("mektup", 0), yanar: film("mektup", 1) })[ad] || film(ad);
