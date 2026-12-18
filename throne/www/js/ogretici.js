// Öğretici: oyunun ekranını adım adım gösterir. Ekranın geri kalanı kararır, gösterilen yer altın bir
// halkayla çevrilir ve bir ok onu gösterir. "Dokun" adımlarında oyuncu yalnızca o düğmeye basabilir;
// başka yere dokunmak işe yaramaz, halka bir kez sallanır. İlk kartta ekranı özetleyen bir şema durur.
// Saat rehber boyunca durur. Yeni oyunda bir kez kendiliğinden açılır; Ayarlar'dan yeniden açılabilir.
import { _t } from "./i18n.js";
import { R } from "./state.js";

const $ = id => document.getElementById(id);
const IC = {
  saat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bugun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  saray: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  carsi: '<path d="M4 9l2-5h12l2 5M4 9h16v11H4zM4 9c0 2 2 3 4 3s4-1 4-3c0 2 2 3 4 3s4-1 4-3M10 20v-5h4v5"/>',
  aile: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M14 20c0-3 1-5 3-5s4 2 4 5"/>',
  gunluk: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  ozellik: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  akce: '<circle cx="12" cy="12" r="8"/><path d="M9 12h6M12 9v6"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

// Ekranın özeti: üstte saat, yer, hâl ve akçe şeridi; solda altı sekme, her birinin ne işe yaradığı
function summary() {
  const tabs = [
    ["bugun", _t("Bugün"), _t("Günün özeti, ilk günler görevleri, hedefler")],
    ["saray", _t("Saray"), _t("Harita: bir yere dokun, Git'e bas")],
    ["carsi", _t("Çarşı"), _t("Hediye, kıyafet, kitap, at takımı")],
    ["aile", _t("Aile"), _t("Annen, baban, kardeşlerin, hocaların")],
    ["gunluk", _t("Günlük"), _t("Olanların kaydı, görevler, mektuplar")],
    ["ozellik", _t("Özellikler"), _t("Akıl, kılıç, ok, binicilik, siyaset")],
  ];
  return `<div class="og-map">
    <div class="og-top"><span>${icon("saat")}${_t("Saat")}</span><span>${_t("Tarih ve yer")}</span><span>${_t("Zihin · Beden · Sağlık")}</span><span>${icon("akce")}${_t("Akçe")}</span></div>
    <div class="og-body"><div class="og-tabs">${tabs.map(([k, n, d]) => `<div class="og-tab">${icon(k)}<div><b>${n}</b><small>${d}</small></div></div>`).join("")}</div>
    <div class="og-main"><b>${_t("Ana alan")}</b><small>${_t("Seçtiğin sekme burada açılır. Bir yere gidince orada yapabileceğin işler çıkar.")}</small></div></div>
  </div>`;
}

const STEPS = () => [
  { card: true, t: _t("Saraya hoş geldin"), x: _t("Sana ekranı bir kez gezdireyim. Altın halkanın gösterdiği yere bak; \"Dokun\" diyorsam yalnız oraya dokunabilirsin."), extra: summary() },
  { sel: "#clockbox", t: _t("Saat"), x: _t("Oyunda zaman akar. Her iş saat yer: ders bir saat, talim yarım saat kadar. Sabah uyanır, gece yatarsın.") },
  { sel: "#where", t: _t("Tarih ve yer"), x: _t("Bugünün tarihi ve şu an nerede olduğun burada yazar.") },
  { sel: "#stat", t: _t("Hâlin"), x: _t("Zihnin, bedenin ve sağlığın. Çok çalışınca yorulursun; yemek, uyku ve gezinti seni toparlar.") },
  { sel: "#akce", t: _t("Akçe"), x: _t("Paran. Derslerden, görevlerden ve günlük ihsandan kazanır, çarşıda harcarsın.") },
  { sel: '#nav [data-tab="saray"]', click: true, t: _t("Saray"), x: _t("Sarayın haritası burada. Dokun.") },
  { sel: "#map", t: _t("Harita"), x: _t("Gitmek istediğin yere dokun, sonra Git'e bas. Her yerde başka işler ve başka insanlar var. İnsanların hangi saatte nerede olduğunu da burada görürsün.") },
  { sel: '#nav [data-tab="carsi"]', click: true, t: _t("Çarşı"), x: _t("Alışveriş burada. Dokun.") },
  { sel: "#s-carsi", t: _t("Çarşı"), x: _t("Hediye, kıyafet, kitap ve at takımı alırsın. Sevdiği hediyeyi verdiğin kişinin gönlü yumuşar.") },
  { sel: '#nav [data-tab="aile"]', click: true, t: _t("Aile"), x: _t("Çevrendeki insanlar burada. Dokun.") },
  { sel: "#s-aile", t: _t("Aile"), x: _t("Annen, baban, kardeşlerin ve hocaların. Gönüllerini kazanmak için onlarla konuş, yanlarında ol, hediye ver.") },
  { sel: '#nav [data-tab="gunluk"]', click: true, t: _t("Günlük"), x: _t("Başına gelenler burada yazılır. Dokun.") },
  { sel: "#s-gunluk", t: _t("Günlük"), x: _t("Her olay, her söz buraya yazılır. Neyi kaçırdığını merak edersen buraya bak.") },
  { sel: '#nav [data-tab="ozellik"]', click: true, t: _t("Özellikler"), x: _t("Becerilerin burada. Dokun.") },
  { sel: "#s-ozellik", t: _t("Özellikler"), x: _t("Akıl, kılıç, ok, binicilik, siyaset... Ders ve talimle artar. Tahta giden yol bunlardan geçer.") },
  { sel: '#nav [data-tab="bugun"]', click: true, t: _t("Bugün"), x: _t("Her gün buradan başlarsın. Dokun.") },
  { card: true, t: _t("Hazırsın"), x: _t("Bugün sekmesindeki ilk görevle başla. Bu rehberi Ayarlar'dan yeniden açabilirsin."), last: true },
];

const CSS = `
#og{position:fixed;inset:0;z-index:2147483000;font-family:inherit}
#og .og-catch{position:absolute;inset:0;cursor:default}
#og .og-hole{position:absolute;border-radius:16px;box-shadow:0 0 0 9999px rgba(8,2,4,.78);pointer-events:none;transition:all .35s ease}
#og .og-ring{position:absolute;border:3px solid #E8C27A;border-radius:50%;pointer-events:none;box-shadow:0 0 18px rgba(232,194,122,.7),inset 0 0 12px rgba(232,194,122,.35);animation:ogp 1.4s ease-in-out infinite;transition:all .35s ease}
#og .og-ring.shake{animation:ogs .35s linear}
@keyframes ogp{50%{transform:scale(1.06);box-shadow:0 0 30px rgba(232,194,122,.95),inset 0 0 12px rgba(232,194,122,.35)}}
@keyframes ogs{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
#og svg.og-arrow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#og .og-tip{position:absolute;max-width:min(380px,calc(100vw - 24px));background:linear-gradient(180deg,#4a0f1e,#2a0710);border:1px solid #E8C27A;border-radius:14px;padding:14px 16px 12px;color:#F4E7CC;box-shadow:0 12px 40px rgba(0,0,0,.6);transition:left .35s ease,top .35s ease}
#og .og-tip.card{max-width:min(620px,calc(100vw - 24px))}
#og .og-tip{max-height:calc(100dvh - 24px);overflow-y:auto;overscroll-behavior:contain}
#og .og-tip .og-row{position:sticky;bottom:-12px;margin:0 -16px -12px;padding:8px 16px 10px;background:#2a0710;border-top:1px solid rgba(232,194,122,.25)}
@media (max-height:500px){#og .og-tabs{display:grid;grid-template-columns:1fr 1fr}#og .og-tab small{display:none}#og .og-tip p{font-size:14px;margin-bottom:6px}#og .og-map{margin:2px 0 8px}#og .og-tip h3{font-size:20px;margin-bottom:2px}}
#og .og-tip h3{margin:0 0 6px;font-family:"Cormorant Garamond",serif;font-size:24px;color:#E8C27A;font-weight:600}
#og .og-tip p{margin:0 0 10px;line-height:1.45;font-size:15px}
#og .og-row{display:flex;align-items:center;gap:10px;justify-content:space-between}
#og .og-n{font-size:12px;color:#B09C7C}
#og .og-go{background:linear-gradient(180deg,#a8452f,#7a2a1e);color:#F4E7CC;border:1px solid #E8C27A;border-radius:10px;padding:8px 18px;font:inherit;font-size:15px;cursor:pointer;min-height:40px}
#og .og-tap{color:#E8C27A;font-weight:600;font-size:15px;display:flex;align-items:center;gap:6px}
#og .og-tap i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#E8C27A;animation:ogp 1s infinite}
#og .og-skip{background:none;border:0;color:#B09C7C;font:inherit;font-size:12px;text-decoration:underline;cursor:pointer;padding:6px}
#og .og-map{border:1px solid rgba(232,194,122,.4);border-radius:10px;overflow:hidden;margin:4px 0 12px;font-size:12px;background:rgba(0,0,0,.25)}
#og .og-top{display:flex;gap:6px;padding:7px 8px;background:rgba(232,194,122,.12);border-bottom:1px solid rgba(232,194,122,.3);flex-wrap:wrap}
#og .og-top span{display:flex;align-items:center;gap:4px;padding:3px 8px;border:1px dashed rgba(232,194,122,.5);border-radius:7px;color:#E8C27A}
#og .og-body{display:flex}
#og .og-tabs{display:flex;flex-direction:column;gap:4px;padding:6px;border-right:1px solid rgba(232,194,122,.3);flex:0 0 58%}
#og .og-tab{display:flex;gap:8px;align-items:center;padding:4px 6px;border-radius:7px;background:rgba(232,194,122,.06)}
#og .og-tab b,#og .og-main b{display:block;color:#E8C27A;font-size:13px}
#og .og-tab small,#og .og-main small{color:#CDB894;line-height:1.3}
#og svg{width:18px;height:18px;flex:none;fill:none;stroke:#E8C27A;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#og .og-main{flex:1;padding:10px;display:flex;flex-direction:column;justify-content:center;gap:4px;text-align:center}
body.og-on #toasts{visibility:hidden}
@media (max-width:520px){#og .og-body{flex-direction:column}#og .og-tabs{flex:none;border-right:0;border-bottom:1px solid rgba(232,194,122,.3)}#og .og-tip p{font-size:14px}}
`;

let st = null;
export function startTutorial(o = {}) {
  if (st) return;
  if (!$("og-css")) { const s = document.createElement("style"); s.id = "og-css"; s.textContent = CSS; document.head.appendChild(s); }
  const root = document.createElement("div"); root.id = "og"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
  root.innerHTML = `<div class="og-catch"></div><div class="og-hole"></div><div class="og-ring"></div><svg class="og-arrow"><defs><marker id="og-ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#E8C27A"/></marker></defs><path d="" stroke="#E8C27A" stroke-width="5" fill="none" stroke-linecap="round" marker-end="url(#og-ah)" stroke-dasharray="10 8"/></svg><div class="og-tip"></div>`;
  document.body.appendChild(root);
  const wasPaused = R.paused; R.paused = true; document.body.classList.add("og-on");
  st = { i: 0, steps: STEPS(), root, wasPaused, done: o.done };
  root.querySelector(".og-catch").addEventListener("click", ev => {
    const s = st.steps[st.i], el = s.sel && document.querySelector(s.sel);
    if (s.click && el) {
      const r = el.getBoundingClientRect();
      if (ev.clientX >= r.left - 6 && ev.clientX <= r.right + 6 && ev.clientY >= r.top - 6 && ev.clientY <= r.bottom + 6) { el.click(); return next(); }
    }
    const ring = root.querySelector(".og-ring"); ring.classList.remove("shake"); void ring.offsetWidth; ring.classList.add("shake");
  });
  addEventListener("resize", place); addEventListener("keydown", key, true);
  show();
}
function key(e) {
  if (!st) return;
  const s = st.steps[st.i];
  if ((e.key === "Enter" || e.key === " ") && !s.click) { e.preventDefault(); e.stopPropagation(); next(); }
  else if (e.key === "Enter" && s.click) { e.preventDefault(); e.stopPropagation(); const el = document.querySelector(s.sel); if (el) el.click(); next(); }
  else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); }
}
function next() { if (!st) return; st.i++; if (st.i >= st.steps.length) return end(); setTimeout(show, 60); }
function end() {
  if (!st) return;
  const { root, wasPaused, done } = st; st = null;
  root.remove(); removeEventListener("resize", place); removeEventListener("keydown", key, true);
  R.paused = wasPaused; document.body.classList.remove("og-on");
  if (done) done();
}
function show() {
  const s = st.steps[st.i], tip = st.root.querySelector(".og-tip"), real = st.steps.filter(x => !x.card).length, n = st.steps.slice(0, st.i + 1).filter(x => !x.card).length;
  tip.className = "og-tip" + (s.card ? " card" : "");
  tip.innerHTML = `<h3>${s.t}</h3><p>${s.x}</p>${s.extra || ""}<div class="og-row">${s.card && !s.last ? `<button class="og-skip" type="button">${_t("Rehberi atla")}</button>` : `<span class="og-n">${s.card ? "" : n + " / " + real}</span>`}
    ${s.click ? `<span class="og-tap"><i></i>${_t("Dokun")}</span>` : `<button class="og-go" type="button">${s.last ? _t("Başla") : s.card ? _t("Gezdir") : _t("İleri")}</button>`}</div>`;
  const go = tip.querySelector(".og-go"); if (go) { go.onclick = next; setTimeout(() => go.focus({ preventScroll: true }), 50); }
  const sk = tip.querySelector(".og-skip"); if (sk) sk.onclick = end;
  place();
}
function place() {
  if (!st) return;
  const s = st.steps[st.i], root = st.root, hole = root.querySelector(".og-hole"), ring = root.querySelector(".og-ring"), tip = root.querySelector(".og-tip"), arrow = root.querySelector("svg.og-arrow path");
  const W = innerWidth, H = innerHeight, el = s.sel && document.querySelector(s.sel);
  if (!el) {   // ortada kart, her yer karanlık
    Object.assign(hole.style, { left: W / 2 + "px", top: H / 2 + "px", width: "0px", height: "0px" }); ring.style.opacity = 0; arrow.setAttribute("d", "");
    tip.style.left = Math.max(12, (W - tip.offsetWidth) / 2) + "px"; tip.style.top = Math.max(12, (H - tip.offsetHeight) / 2) + "px"; return;
  }
  const r = el.getBoundingClientRect(), pad = 8;
  const L = Math.max(2, r.left - pad), T = Math.max(2, r.top - pad), Rr = Math.min(W - 2, r.right + pad), B = Math.min(H - 2, r.bottom + pad);
  Object.assign(hole.style, { left: L + "px", top: T + "px", width: Rr - L + "px", height: B - T + "px" });
  // halka: kare gibi küçük düğmede yuvarlak; uzun, geniş ya da büyük yerde hedefi saran köşeleri yumuşak bir kare
  // (ikisi de aynı biçimde nefes alır gibi büyüyüp küçülür)
  const cx = (L + Rr) / 2, cy = (T + B) / 2, big = (Rr - L) * (B - T) > W * H * 0.2, ar = (Rr - L) / Math.max(1, B - T), box = big || ar > 1.7 || ar < 0.6;
  const rw = box ? Math.min((Rr - L) / 2 + 4, Math.min(cx, W - cx) - 3) : Math.min((Rr - L) * 0.62 + 10, Math.min(cx, W - cx) - 3), rh = box ? Math.min((B - T) / 2 + 4, Math.min(cy, H - cy) - 3) : Math.min((B - T) * 0.66 + 10, Math.min(cy, H - cy) - 3);
  Object.assign(ring.style, { opacity: 1, left: cx - rw + "px", top: cy - rh + "px", width: rw * 2 + "px", height: rh * 2 + "px", borderRadius: box ? (big ? "18px" : "12px") : "50%" });
  // ipucu kutusu: hedefin en geniş boş yanına
  const tw = tip.offsetWidth, th = tip.offsetHeight, m = 26;
  const cand = [
    { x: cx - tw / 2, y: cy + rh + m, room: H - (cy + rh) },        // alt
    { x: cx - tw / 2, y: cy - rh - m - th, room: cy - rh },         // üst
    { x: cx + rw + m, y: cy - th / 2, room: W - (cx + rw) },        // sağ
    { x: cx - rw - m - tw, y: cy - th / 2, room: cx - rw },         // sol
  ];
  const fits = c => c.x >= 8 && c.y >= 8 && c.x + tw <= W - 8 && c.y + th <= H - 8;
  let pick = cand.find(c => fits(c)) || cand.map(c => ({ ...c, x: Math.min(W - tw - 8, Math.max(8, c.x)), y: Math.min(H - th - 8, Math.max(8, c.y)) })).find(c => fits(c) && !(c.x < cx + rw && c.x + tw > cx - rw && c.y < cy + rh && c.y + th > cy - rh));
  if (!pick) pick = { x: Math.min(W - tw - 8, Math.max(8, cx - tw / 2)), y: H - th - 8 };
  if (big && !fits(cand[0]) && !fits(cand[1])) pick = { x: Math.min(W - tw - 8, Math.max(8, cx - tw / 2)), y: H - th - 12 };
  tip.style.left = pick.x + "px"; tip.style.top = pick.y + "px";
  // ok: kutunun kenarından halkaya, kavisli
  const bx = Math.max(pick.x + 14, Math.min(pick.x + tw - 14, cx)), by = pick.y > cy ? pick.y : pick.y + th;
  const sx = pick.x > cx + rw - 1 ? pick.x : pick.x + tw < cx - rw + 1 ? pick.x + tw : bx, sy = pick.x > cx + rw - 1 || pick.x + tw < cx - rw + 1 ? pick.y + th / 2 : by;
  const ang = Math.atan2(sy - cy, sx - cx), ex = cx + Math.cos(ang) * (rw + 6), ey = cy + Math.sin(ang) * (rh + 6);
  const d = Math.hypot(ex - sx, ey - sy);
  if (big && pick.y + th > cy - rh && pick.y < cy + rh && pick.x < cx + rw && pick.x + tw > cx - rw) { arrow.setAttribute("d", ""); return; }
  const mx = (sx + ex) / 2 + (ey - sy) * 0.18, my = (sy + ey) / 2 - (ex - sx) * 0.18;
  arrow.setAttribute("d", d > 20 ? `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}` : "");
}
export const tutorialOn = () => !!st;
