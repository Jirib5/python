// Kütüphanedeki kitaplık: raflarda kitaplar dizili. Birine dokununca raftan çekilir, ekrana uçar, kapağı açılır.
// "Oku" denince sayfalar çevrilir; okuma bitince o günün sayfasından öğrendiğin şey sayfada yazar.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { bookEmblem, BOOK_INFO, learnedTips } from "./books.js";
import { BOOK_LEVEL } from "./config.js";

const $ = (s, el = document) => el.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const anim = (el, kf, o) => {
  if (!el.animate) return Promise.resolve();
  const old = el.getAnimations ? el.getAnimations() : [];
  const a = el.animate(kf, { fill: "forwards", easing: "cubic-bezier(.2,.7,.2,1)", ...o });
  return a.finished.then(() => { for (const x of old) x.cancel(); }).catch(() => {});
};
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const PALETTE = ["#7a2a24", "#2a4a6a", "#3a6a3a", "#6a4a1a", "#4a1a3a", "#1f5a4a", "#5a3a1a", "#8a3a5a"];

let open = null;   // açık kitaplık

// books: [{ id, name, days, read, today, done, locked?, reason? }]; onRead(b) → Promise<{ tip, line, done, perk }>
export function openShelf({ books, onRead, onClose }) {
  closeNow();
  const ov = document.createElement("div");
  ov.id = "shelf"; ov.className = "shf"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", _t("Kitaplık"));
  const owned = books.length, slots = Math.max(owned + 3, 15);
  const per = Math.max(5, Math.min(11, Math.floor((Math.min(window.innerWidth, 1100) - 48) / (window.innerWidth < 600 ? 50 : 66))));
  let rows = "";
  for (let r = 0; r * per < slots; r++) {
    let row = "";
    for (let i = r * per; i < Math.min(slots, (r + 1) * per); i++) {
      const b = books[i];
      if (!b) { row += `<span class="shf-gap" aria-hidden="true"></span>`; continue; }
      const c = (BOOK_INFO[b.id] || {}).color || PALETTE[hash(b.id) % PALETTE.length];
      const h = 78 + (hash(b.id + "h") % 22), w = 82 + (hash(b.id + "w") % 18);
      row += `<button type="button" class="shf-b${b.done ? " done" : ""}${b.today ? " today" : ""}" data-book="${esc(b.id)}" style="--c:${c};--hp:${h / 100};--wp:${w / 100}" title="${esc(b.name)}">`
        + `<i class="shf-band shf-bt"></i><span class="shf-t">${esc(b.name)}</span><i class="shf-band shf-bb"></i>${b.done ? `<em class="shf-ok">${b.badge ? "★" : "✓"}</em>` : b.today ? `<em class="shf-mark"></em>` : ""}</button>`;
    }
    rows += `<div class="shf-row">${row}</div>`;
  }
  ov.innerHTML = `<div class="shf-top"><div><h3>📚 ${esc(_t("Kitaplık"))}</h3><p>${esc(_t("Bir kitaba dokun, raftan çek. Her gün her kitaptan bir bölüm okunur."))}</p></div>`
    + `<button type="button" class="shf-x" data-shf="close">${esc(_t("Kapat"))} ✕</button></div>`
    + `<div class="shf-case">${rows}</div>`
    + `<p class="shf-foot">${esc(_t`Rafında ${owned} kitap var. Çarşıdan aldıkça ve sana hediye edildikçe yeni kitaplar buraya dizilir.`)}</p>`;
  document.body.appendChild(ov);
  const st = { ov, books, onRead, onClose, busy: false, book: null };
  open = st;
  ov.addEventListener("click", e => {
    if (st.busy) return;
    const t = e.target.closest("[data-book],[data-shf]");
    if (!t) return;
    if (t.dataset.book) pull(st, t);
    else if (t.dataset.shf === "close") close();
    else if (t.dataset.shf === "back") putBack(st);
    else if (t.dataset.shf === "read") readNow(st);
  });
  st.key = e => { if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); if (!st.busy) (st.book ? putBack(st) : close()); } };
  window.addEventListener("keydown", st.key, true);
  requestAnimationFrame(() => ov.classList.add("in"));
  return { close };
}
export const shelfOpen = () => !!open;

function closeNow() { if (!open) return; window.removeEventListener("keydown", open.key, true); open.ov.remove(); const f = open.onClose; open = null; if (f) f(); }
export function close() { closeNow(); }

function pageHtml(b) {
  const inf = BOOK_INFO[b.id] || {};
  const pct = Math.round(100 * Math.min(1, b.read / b.days));
  return `<h4>${esc(b.name)}</h4>${inf.author ? `<p class="shf-au">${esc(inf.author)}</p>` : ""}`
    + `<p class="shf-lv">${esc(BOOK_LEVEL(b.days))} · ${esc(_t`${b.days} günde biter`)}</p>`
    + `<div class="shf-bar"><i style="width:${pct}%"></i></div><p class="shf-prog">${esc(b.done ? (b.badge ? _t("Bitirdin ✓ · ★ Hocanın rozeti") : _t("Bitirdin ✓ · Rozet için hocana anlat")) : _t`Okunan: ${b.read}/${b.days} gün`)}</p>`
    + (inf.perk ? `<p class="shf-perk"><b>✦ ${esc(b.done ? _t("Kazancın:") : _t("Bitirince:"))}</b> ${esc(inf.perk)}</p>` : "")
    + `<p class="shf-info">${esc(b.info || "")}</p>`;
}
// Telefonda tek, geniş sayfa: üstte kitabın künyesi, altında öğrendiklerin
function headHtml(b) {
  const inf = BOOK_INFO[b.id] || {}, pct = Math.round(100 * Math.min(1, b.read / b.days));
  return `<div class="shf-solohead"><h4>${esc(b.name)}</h4>${inf.author ? `<p class="shf-au">${esc(inf.author)}</p>` : ""}`
    + `<div class="shf-bar"><i style="width:${pct}%"></i></div><p class="shf-prog">${esc(b.done ? _t("Bitirdin ✓") : _t`Okunan: ${b.read}/${b.days} gün`)} · ${esc(BOOK_LEVEL(b.days))}</p>`
    + (inf.perk ? `<p class="shf-perk"><b>✦ ${esc(b.done ? _t("Kazancın:") : _t("Bitirince:"))}</b> ${esc(inf.perk)}</p>` : "") + `</div>`;
}
const solo = () => window.innerWidth < 600;
function rightHtml(b) {
  const tips = learnedTips(b.id);
  const can = !b.done && !b.today && !b.locked;
  const why = b.done ? _t("Bu kitabı bitirdin. İstediğin zaman öğrendiklerine buradan bakabilirsin.") : b.today ? _t("Bugünkü bölümü okudun. Yarın kaldığın yerden devam edersin.") : b.reason || "";
  return `<h5>${esc(_t("Okudukça öğrendiklerin"))}</h5>`
    + (tips.length ? `<ol class="shf-tips">${tips.map(t => `<li>${esc(t)}</li>`).join("")}</ol>` : `<p class="shf-empty">${esc(_t("Henüz okumadın. Her bölüm sana bir şey öğretecek."))}</p>`)
    + `<div class="shf-acts">${can ? `<button type="button" class="shf-read" data-shf="read">📖 ${esc(_t("Bugünkü bölümü oku (60 dk)"))}</button>` : `<p class="shf-why">${esc(why)}</p>`}`
    + `<button type="button" class="shf-back" data-shf="back">${esc(_t("Rafa geri koy"))}</button></div>`;
}

async function pull(st, spine) {
  const b = st.books.find(x => x.id === spine.dataset.book); if (!b) return;
  st.busy = true; st.book = b; st.spine = spine;
  spine.classList.add("pull");
  await wait(240);
  const vw = window.innerWidth, vh = window.innerHeight;
  const W = Math.min(340, (vw - 16) / 2), H = vw < 600 ? Math.min(vh - 110, W * 2.7) : Math.min(W * 1.42, vh - 70);   // telefonda sayfalar uzun
  const c = (BOOK_INFO[b.id] || {}).color || PALETTE[hash(b.id) % PALETTE.length];
  const bk = document.createElement("div");
  bk.className = "shf-book"; bk.style.cssText = `--c:${c};width:${W * 2}px;height:${H}px;left:${(vw - W * 2) / 2}px;top:${(vh - H) / 2}px`;
  bk.innerHTML = `<div class="shf-pg l"></div><div class="shf-pg r">${rightHtml(b)}</div>`
    + `<div class="shf-cv"><div class="shf-cf"><div class="shf-frame"><canvas class="shf-em" width="120" height="120" aria-hidden="true"></canvas><b>${esc(b.name)}</b><span>${esc((BOOK_INFO[b.id] || {}).author || "")}</span></div></div><div class="shf-cb">${pageHtml(b)}</div></div>`;
  st.ov.appendChild(bk); st.bk = bk;
  { const em = $(".shf-em", bk), x = em && em.getContext("2d"); if (x) bookEmblem(x, 60, 60, 44, b.id); }
  st.ov.classList.add("reading");
  const cv = $(".shf-cv", bk), r = spine.getBoundingClientRect(), f = cv.getBoundingClientRect();
  spine.classList.add("gone");
  cv.style.transformOrigin = "0 0";
  // raftan uç: kitabın sırtından kapağına dönerek ekranın ortasına gel
  await anim(cv, [
    { transform: `translate(${r.left - f.left}px, ${r.top - f.top}px) scale(${r.width / f.width}, ${r.height / f.height}) rotateY(75deg)` },
    { transform: `translate(${(r.left - f.left) * 0.3}px, ${(r.top - f.top) * 0.3 - 40}px) scale(0.8) rotateY(25deg)`, offset: 0.55 },
    { transform: "none" },
  ], { duration: 720 });
  bk.classList.add("pages");
  await wait(120);
  cv.style.transformOrigin = "0 50%";
  // kapak açılır
  await anim(cv, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }], { duration: 760, easing: "cubic-bezier(.4,.1,.2,1)" });
  bk.classList.add("opened");
  if (solo()) {
    // telefon: iki dar sayfa yerine tek geniş sayfa
    const pr = $(".shf-pg.r", bk);
    pr.innerHTML = headHtml(b) + rightHtml(b);
    bk.classList.add("solo");
    Object.assign(bk.style, { left: "10px", width: (vw - 20) + "px", top: "64px", height: Math.min(vh - 76, 760) + "px" });
    st.solo = true;
  }
  st.busy = false;
}

async function putBack(st) {
  if (!st.bk) return;
  st.busy = true;
  const bk = st.bk, cv = $(".shf-cv", bk);
  if (st.solo) { bk.remove(); st.bk = null; st.book = null; st.solo = false; const sp = st.spine; sp.classList.remove("gone", "pull"); st.ov.classList.remove("reading"); st.busy = false; return; }
  bk.classList.remove("opened");
  await anim(cv, [{ transform: "rotateY(-180deg)" }, { transform: "rotateY(0deg)" }], { duration: 520 });
  bk.classList.remove("pages");
  cv.style.transformOrigin = "0 0";
  const spine = st.spine, r = spine.getBoundingClientRect(), f = cv.getBoundingClientRect();
  await anim(cv, [{ transform: "none" }, { transform: `translate(${r.left - f.left}px, ${r.top - f.top}px) scale(${r.width / f.width}, ${r.height / f.height}) rotateY(75deg)` }], { duration: 520, easing: "cubic-bezier(.5,0,.7,.4)" });
  bk.remove(); st.bk = null; st.book = null;
  spine.classList.remove("gone", "pull");
  st.ov.classList.remove("reading");
  st.busy = false;
}

async function readNow(st) {
  const b = st.book; if (!b || !st.onRead) return;
  st.busy = true;
  const pr = $(".shf-pg.r", st.bk);
  pr.innerHTML = `<div class="shf-leafs"><i></i><i></i><i></i></div><p class="shf-now">${esc(_t("Okuyorsun…"))}</p>`;
  st.bk.classList.add("turning");
  let res;
  try { res = await st.onRead(b); } catch (e) { res = null; }
  if (!open || open !== st) return;   // okurken sahne kapandıysa
  st.bk.classList.remove("turning");
  if (res) { b.read = res.read; b.done = res.done; b.today = true; }
  const lp = $(".shf-cb", st.bk); if (lp) lp.innerHTML = pageHtml(b);
  const spine = st.spine; spine.classList.toggle("done", !!b.done); spine.classList.add("today");
  const head = st.solo ? headHtml(b) : "";
  const back = `<div class="shf-acts"><button type="button" class="shf-back" data-shf="back">${esc(_t("Rafa geri koy"))}</button></div>`;
  let body;
  if (res && res.tip) body = `<h5>📜 ${esc(_t("Bu sayfadan öğrendin"))}</h5><p class="shf-tip">${esc(res.tip)}</p>`;
  else if (res && res.calm) body = `<h5>📜 ${esc(_t("Bugünkü bölüm"))}</h5><p class="shf-calm">${esc(res.calm)}</p>`;
  else body = `<p class="shf-tip">${esc(res && res.line ? res.line : _t("Çok yorgunsun; satırlar gözünün önünde kaydı. Bugünkü okuma sayılmadı."))}</p>`;
  if (res && (res.tip || res.calm)) body += (res.done && res.perk ? `<p class="shf-perk big"><b>✦ ${esc(_t("Kitabı bitirdin!"))}</b> ${esc(res.perk)}</p>` : "") + (res.line ? `<p class="shf-gain">${esc(res.line)}</p>` : "");
  pr.innerHTML = head + body + back;
  st.busy = false;
}
