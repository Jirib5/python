// Öğretici (1.27): anlatmaz, yaptırır. Rehber kişi konuşur; oyuncu ilk işini baştan sona kendi eliyle bitirir:
//   Git (Saray haritası) → Yap (bir iş seç); ilk sahneye beş dokunuşta varılır. Ekranın geri kalanı kararır, dokunulacak yerde parmak durur.
// "Dokun" adımlarında yalnız gösterilen yer ve rehberin kartı çalışır. Yol ve sohbet sürerken rehber çekilir, saat akar; sonra geri gelir.
// Yeni oyunda bir kez açılır; Ayarlar'dan yeniden açılabilir. Saltanatın ilk günü aynı düzenle kendi adımlarını gösterir.
import { _t } from "./i18n.js";
import { S, R } from "./state.js";
import { CHAR } from "./config.js";
import { esc } from "./util.js";
import { placeBlock } from "./sim.js";
import { mapRect } from "./map.js";
import { talkerCanvas } from "./talker.js";
import { bubble } from "./scenes.js";
import { callout } from "./callout.js";

const $ = id => document.getElementById(id);
const ADIM = () => [["👁", _t("Gör")], ["🧭", _t("Git")], ["✋", _t("Yap")]];
const buyuk = a => `<div class="og-uc">${a.map(([i, n, x]) => `<div><i>${i}</i><b>${n}</b><small>${x}</small></div>`).join("")}</div>`;
const acik = q => { const e = document.querySelector(q); return !!e && e.getBoundingClientRect().width > 0; };
const bosta = () => !R.travelling && !R.spend && !(R.scene && R.scene.busy);

// ph: üstteki Gör–Git–Yap şeridinde hangi adımda olduğu; dur: bu olana dek rehber çekilip bekler
const SEHZADE = () => {
  const ad = (S && S.p && S.p.name) || "", yap = !R.scene && S && S.p.loc !== "anne" && S.p.state === "uyanik" && !placeBlock("anne");
  const uc = buyuk([["👁", _t("Gör"), _t("Etrafında ne oluyor?")], ["🧭", _t("Git"), _t("Haritada yerini seç")], ["✋", _t("Yap"), _t("Bir iş seç, saat ilerler")]]);
  const bas = { card: true, t: _t`Hoş geldin, ${esc(ad)}`, x: _t("Eylül 1566, Kütahya. Babanın sancağında on altı yaşında bir şehzadesin."), extra: uc };
  const harita = { sel: '#nav [data-tab="saray"]', click: true, ph: 1, t: _t("Git"), x: yap ? _t("Annen seni görmek istiyor. Haritayı aç.") : _t("Bir yere gitmek için haritayı aç.") };
  if (!yap) return [bas, ...(R.scene ? [] : [harita, { sel: "#map", ph: 1, t: _t("Harita"), x: _t("Bir yere dokun, sonra Git'e bas. Orada yapabileceğin işler çıkar."), last: true }])];
  return [bas, harita,
    { sel: "#map", rect: () => mapRect("anne", $("map")), tap: () => { const c = document.querySelector('[data-act="sel"][data-arg="anne"]'); if (c) c.click(); }, click: true, ph: 1, t: _t("Annenin dairesi"), x: _t("Gideceğin yere dokun.") },
    { sel: '#map-panel [data-act="go"]', click: true, ph: 1, t: _t("Yola çık"), x: _t("Yol da zaman alır: üç dakika.") },
    { dur: () => S.p.loc === "anne" && bosta() && acik('#sc-choices [data-choice="0"]'), sel: '#sc-choices [data-choice="0"]', click: true, ph: 2, t: _t("Yap"), x: _t("Bir iş seç. Ne kadar süreceği yanında yazar.") }];
};
// Rehber bitince pencere çıkmaz: oyuncu işine devam eder, sahneden çıktığında tek bir şerit iner
const SON = () => callout({ kind: "new", kicker: _t("Gerisi senin elinde"), title: _t("Bugün ne yapsam?"), text: _t("Haritada bir yer seç, git. Biri seni çağırırsa haberi aniden gelir. Takılırsan Görevler'e bak.") });
export const SALTANAT = () => [
  { card: true, t: _t("Taht senin, padişahım"), x: _t("Düzen aynı, işler büyük. Dört yeri göstereyim."), extra: buyuk([["👁", _t("Bugün"), _t("Kararını bekleyen işler")], ["🧭", _t("Divan"), _t("Altı adamın, altı iş")], ["⏳", _t("Zaman"), _t("Aylar kendiliğinden akar")]]) },
  { sel: "#rw-sayfa .cards", t: _t("İşler burada bekler"), x: _t("★ olanlar senin kararını ister. Önüne hep tek iş gelir.") },
  { sel: '#rw-nav [data-nav="isler"]', t: _t("Divan"), x: _t("Para mı, asker mi? Adamını seç, o sana ne gerektiğini söyler. Başında ünlem olan seni bekliyor.") },
  { sel: "#rw-ust .su-saat", t: _t("Zaman"), x: _t("Aylar kendi akar. Kararın beklenirken saat durur.") },
  { sel: "#rw-sayfa .tfk", t: _t("Önce tarafını kur"), x: _t("Taht senin, ama söz henüz değil. Beş gücü yanına almadan büyük emirlerin yürümez. Ne istedikleri burada yazar.") },
  { sel: "#rw-sayfa .rhk", click: true, t: _t("Saray rehberi"), x: _t("Sarayda on üç işin var. Her birinin ne işe yaradığını ve nasıl yapıldığını burada bulursun. Dokun."), last: true },
];

const CSS = `
#og{position:fixed;inset:0;z-index:2147483000;font-family:inherit}
#og.bekle{pointer-events:none}#og.bekle>*{opacity:0!important;pointer-events:none}
#og .og-catch{position:absolute;inset:0;cursor:default}
#og .og-hole{position:absolute;border-radius:14px;box-shadow:0 0 0 9999px rgba(8,2,4,.72);pointer-events:none;transition:all .35s ease}
#og .og-ring{position:absolute;border:3px solid #E8C27A;border-radius:14px;pointer-events:none;box-shadow:0 0 18px rgba(232,194,122,.7);animation:ogp 1.4s ease-in-out infinite;transition:left .35s ease,top .35s ease,width .35s ease,height .35s ease}
#og .og-ring.shake{animation:ogs .35s linear}
@keyframes ogp{50%{box-shadow:0 0 34px rgba(232,194,122,1)}}
@keyframes ogs{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
#og .og-el{position:absolute;font-size:34px;line-height:1;pointer-events:none;filter:drop-shadow(0 3px 5px rgba(0,0,0,.7));animation:oge 1s ease-in-out infinite;transition:left .35s ease,top .35s ease}
@keyframes oge{50%{transform:translateY(9px)}}
#og .og-tip{position:absolute;box-sizing:border-box;width:min(400px,calc(100vw - 24px));max-height:calc(100dvh - 16px);overflow-y:auto;background:linear-gradient(180deg,#4a0f1e,#2a0710);border:1px solid #E8C27A;border-radius:16px;padding:12px 14px;color:#F4E7CC;box-shadow:0 12px 40px rgba(0,0,0,.6);transition:left .35s ease,top .35s ease}
#og .og-tip.card{width:min(600px,calc(100vw - 24px));padding:16px 18px}
#og .og-ust{display:flex;gap:12px;align-items:center}
#og .og-kisi{flex:none;width:66px;height:78px;border-radius:12px;box-shadow:0 0 0 1.5px #d8b060}
#og .card .og-kisi{width:88px;height:104px}
#og .og-soz{flex:1;min-width:0}
#og .og-ad{display:block;font-size:12px;color:#CDB894;letter-spacing:.03em}
#og h3{margin:0 0 2px;font-family:var(--serif);font-size:23px;line-height:1.1;color:#E8C27A;font-weight:600}
#og .card h3{font-size:27px}
#og p{margin:0;line-height:1.35;font-size:16px}
#og .og-yol{display:flex;align-items:center;gap:6px;flex:1}
#og .og-yol span{font-size:12.5px;padding:2px 9px;border-radius:11px;background:rgba(0,0,0,.3);color:#B09C7C;white-space:nowrap}
#og .og-yol span.on{background:#E8C27A;color:#2a0710;font-weight:700}#og .og-yol span.ok{color:#9fd88a}
#og .og-row{display:flex;align-items:center;gap:10px;justify-content:flex-end;margin-top:10px}
#og .og-go{background:linear-gradient(180deg,#a8452f,#7a2a1e);color:#F4E7CC;border:1px solid #E8C27A;border-radius:12px;padding:8px 22px;font:inherit;font-size:16px;cursor:pointer;min-height:44px}
#og .og-tap{color:#E8C27A;font-weight:600;font-size:15px;white-space:nowrap}
#og .og-skip{background:none;border:0;color:#B09C7C;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;min-height:40px;padding:6px}
#og .card .og-skip{margin-right:auto}
#og .og-uc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
#og .og-uc div{display:grid;justify-items:center;align-content:start;text-align:center;gap:2px;padding:10px 6px;border-radius:12px;background:rgba(0,0,0,.26);box-shadow:inset 0 0 0 1px rgba(232,194,122,.3)}
#og .og-uc i{font-style:normal;font-size:30px;line-height:1.1}#og .og-uc b{font-family:var(--serif);font-size:20px;color:#E8C27A}#og .og-uc small{font-size:13px;line-height:1.25;color:#CDB894}
body.og-on #toasts,body.og-on #advisor{visibility:hidden}
@media (prefers-reduced-motion:reduce){#og *{animation:none!important;transition:none!important}}
`;

let st = null;
// o: { adimlar, kisi, ad, done }
export function startTutorial(o = {}) {
  if (st) return;
  if (!$("og-css")) { const s = document.createElement("style"); s.id = "og-css"; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement("div"); root.id = "og"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
  root.innerHTML = `<div class="og-catch"></div><div class="og-hole"></div><div class="og-ring"></div><div class="og-el" aria-hidden="true">👆</div><div class="og-tip"></div>`;
  document.body.appendChild(root);
  const wasPaused = R.paused; R.paused = true; document.body.classList.add("og-on");
  st = { i: 0, steps: o.adimlar || SEHZADE(), kisi: o.kisi || "ferhad", ad: o.ad || (CHAR.ferhad && CHAR.ferhad.name) || "", yol: !o.adimlar, root, wasPaused, done: o.done || (o.adimlar ? null : SON) };
  root.querySelector(".og-catch").addEventListener("click", ev => {
    const s = st.steps[st.i], r = s.click && hedef(s);
    if (r && ev.clientX >= r.left - 8 && ev.clientX <= r.right + 8 && ev.clientY >= r.top - 8 && ev.clientY <= r.bottom + 8) return bas(s);
    const ring = root.querySelector(".og-ring"); ring.classList.remove("shake"); void ring.offsetWidth; ring.classList.add("shake");
  });
  // kartta da "Dokun" yazıyor: karta dokunan da gösterilen yere dokunmuş sayılır
  root.querySelector(".og-tip").addEventListener("click", ev => { const s = st && st.steps[st.i]; if (s && s.click && !ev.target.closest("button")) bas(s); });
  addEventListener("resize", place); addEventListener("keydown", key, true);
  show();
}
const hedef = s => { const e = s.sel && document.querySelector(s.sel); if (!e) return null; const r = (s.rect && s.rect()) || e.getBoundingClientRect(); return r.width > 0 ? r : null; };
function bas(s) { if (s.tap) s.tap(); else { const e = document.querySelector(s.sel); if (e) e.click(); } next(); }
function key(e) {
  if (!st || st.root.classList.contains("bekle")) return;
  const s = st.steps[st.i];
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); if (s.click) bas(s); else next(); }
  else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); }
}
function next() {
  if (!st) return; st.i++; if (st.i >= st.steps.length) return end();
  const s = st.steps[st.i], me = st;
  if (!s.dur) return void setTimeout(() => st === me && show(), 120);
  // yol ya da sohbet sürüyor: rehber çekilir, saat akar
  me.root.classList.add("bekle"); R.paused = false; let n = 0;
  const iv = setInterval(() => {
    if (st !== me) return clearInterval(iv);
    if (bubble.active()) return;   // konuşma sürerken rehber araya girmez, süre de işlemez: oyuncu istediği kadar yavaş okur
    n++; if (!s.dur() && n < 200) return;
    clearInterval(iv); R.paused = true; me.root.classList.remove("bekle");
    if (n >= 200) st.i = st.steps.length - 1;   // beklenen olmadı: takılmadan son karta geç
    show();
  }, 150);
}
function end() {
  if (!st) return;
  const { root, wasPaused, done } = st; st = null;
  root.remove(); removeEventListener("resize", place); removeEventListener("keydown", key, true);
  R.paused = wasPaused; document.body.classList.remove("og-on");
  if (done) done();
}
function show() {
  if (!st) return;
  const s = st.steps[st.i], tip = st.root.querySelector(".og-tip");
  if (s.hazir) s.hazir();
  if (!s.card && !hedef(s)) return next();   // gösterilecek yer ekranda yoksa adım atlanır
  tip.className = "og-tip" + (s.card ? " card" : "");
  const yol = st.yol && s.ph != null && !s.card ? `<div class="og-yol">${ADIM().map(([i, n], k) => `<span class="${k === s.ph ? "on" : k < s.ph ? "ok" : ""}">${k < s.ph ? "✓" : i} ${n}</span>`).join("")}</div>` : "";
  tip.innerHTML = `<div class="og-ust"><canvas class="og-kisi" aria-hidden="true"></canvas><div class="og-soz"><span class="og-ad">${esc(st.ad)}</span><h3>${s.t}</h3><p>${s.x}</p></div></div>${s.extra || ""}
    <div class="og-row">${s.card && !s.last ? `<button class="og-skip" type="button">${_t("Rehberi atla")}</button>` : yol}${s.click ? `<span class="og-tap">👆 ${_t("Dokun")}</span>` : `<button class="og-go" type="button">${s.last ? _t("Başla") : s.card ? _t("Başlayalım") : _t("Anladım")}</button>`}</div>`;
  try { talkerCanvas(tip.querySelector(".og-kisi"), st.kisi, { expr: "mutlu" }); } catch (e) { /* yüz çizilemezse yazı yeter */ }
  const go = tip.querySelector(".og-go"); if (go) { go.onclick = next; setTimeout(() => go.focus({ preventScroll: true }), 50); }
  const sk = tip.querySelector(".og-skip"); if (sk) sk.onclick = end;
  place();
}
function place() {
  if (!st || st.root.classList.contains("bekle")) return;
  const s = st.steps[st.i], root = st.root, hole = root.querySelector(".og-hole"), ring = root.querySelector(".og-ring"), el = root.querySelector(".og-el"), tip = root.querySelector(".og-tip");
  const W = innerWidth, H = innerHeight, r = s.card ? null : hedef(s); tip.style.width = ""; let tw = tip.offsetWidth, th = tip.offsetHeight;
  el.style.opacity = r && s.click ? 1 : 0; ring.style.opacity = r ? 1 : 0;
  const koy = (x, y) => { tip.style.left = Math.min(W - tw - 8, Math.max(8, x)) + "px"; tip.style.top = Math.min(H - th - 8, Math.max(8, y)) + "px"; };
  if (!r) { Object.assign(hole.style, { left: W / 2 + "px", top: H / 2 + "px", width: "0px", height: "0px" }); return koy((W - tw) / 2, (H - th) / 2); }
  const L = Math.max(3, r.left - 6), T = Math.max(3, r.top - 6), Q = Math.min(W - 3, r.right + 6), B = Math.min(H - 3, r.bottom + 6), k = { left: L + "px", top: T + "px", width: Q - L + "px", height: B - T + "px" };
  Object.assign(hole.style, k); Object.assign(ring.style, k, { boxSizing: "border-box" });
  Object.assign(el.style, { left: Math.min(W - 40, (L + Q) / 2 + 2) + "px", top: Math.min(H - 48, (T + B) / 2 + 12) + "px" });
  // kutu, hedefi örtmeyen yanlardan en genişine
  const m = 14, cx = (L + Q) / 2, cy = (T + B) / 2;
  const sec = () => [[W - Q, tw, Q + m, cy - th / 2], [L, tw, L - m - tw, cy - th / 2], [H - B, th, cx - tw / 2, B + m], [T, th, cx - tw / 2, T - m - th]].filter(([bos, en]) => bos >= en + m + 8).sort((a, b) => (b[0] - b[1]) - (a[0] - a[1]))[0];
  let yan = sec(); if (!yan) { tip.style.width = Math.max(230, Math.min(400, Math.max(L, W - Q) - m - 10)) + "px"; tw = tip.offsetWidth; th = tip.offsetHeight; yan = sec(); }   // sığmadıysa daralt
  if (yan) return koy(yan[2], yan[3]);
  koy(W - Q > L ? W : 0, cy < H / 2 ? H : 0);   // yer yoksa hedeften uzak köşe
}
export const tutorialOn = () => !!st;
