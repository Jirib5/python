// Kütüphanedeki kitaplık: raflarda kitaplar dizili. Birine dokununca raftan çekilir, önüne süzülüp açılır (kitapci.js).
// "Oku" denince sayfalar döner, yazılar mürekkeple belirir; öğrendiğin söz son sayfaya yazılır.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { BOOK_INFO, learnedTips } from "./books.js";
import { kitapAc } from "./kitapci.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";

const $ = (s, el = document) => el.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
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
  ov.innerHTML = `<div class="shf-top"><div><h3>📚 ${esc(_t("Kitaplık"))}</h3></div>`
    + `<button type="button" class="shf-x" data-shf="close">${esc(_t("Kapat"))} ✕</button></div>`
    + `<div class="shf-case">${rows}</div>`;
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

function closeNow() { if (!open) return; window.removeEventListener("keydown", open.key, true); if (open.k) open.k.yok(); open.ov.remove(); const f = open.onClose; open = null; if (f) f(); }
export function close() { closeNow(); }

// Kitabın altındaki bulanık alan: okunan günler, tek satır bilgi, düğmeler. Kitabın üstünde hiçbir düğme yoktur.
function altHtml(b, res) {
  const inf = BOOK_INFO[b.id] || {}, n = Math.min(b.days, 14), dol = Math.round(n * Math.min(1, b.read / b.days)), can = !b.done && !b.today && !b.locked;
  const not = res ? (res.done && res.perk ? "✦ " + res.perk : res.line || "") : b.done ? (inf.perk ? "✦ " + inf.perk : _t("Bitirdin ✓")) : b.today ? _t("Yarın devam edersin.") : b.reason || (inf.perk ? "✦ " + inf.perk : "");
  return `<div class="kt-gun" role="img" aria-label="${esc(_t`Okunan: ${b.read}/${b.days} gün`)}">${Array.from({ length: n }, (_, i) => `<i class="${i < dol ? "on" : ""}"></i>`).join("")}<b>${b.read}/${b.days}</b></div>`
    + `<div class="kt-dug">${can ? `<button type="button" class="kt-oku" data-shf="read">${simgeSvg("kitap")}<span>${esc(_t("Oku"))}<small>${esc(_t("60 dk"))}</small></span></button>` : ""}<button type="button" class="kt-raf" data-shf="back">${simgeSvg("raf")}<span>${esc(_t("Rafa koy"))}</span></button></div>`
    + (not ? `<p class="kt-not">${esc(not)}</p>` : "");
}
async function pull(st, spine) {
  const b = st.books.find(x => x.id === spine.dataset.book); if (!b) return;
  st.busy = true; st.book = b; st.spine = spine; spine.classList.add("pull"); sound("page"); await wait(260);
  if (open !== st) return;
  const r = spine.getBoundingClientRect(), renk = (BOOK_INFO[b.id] || {}).color || PALETTE[hash(b.id) % PALETTE.length]; spine.classList.add("gone"); st.ov.classList.add("reading");
  st.k = kitapAc({ host: st.ov, b, renk, r, sozler: learnedTips(b.id) }); await st.k.acildi; if (open !== st) return;
  const a = st.alt = document.createElement("div"); a.className = "kt-alt"; a.innerHTML = altHtml(b); st.ov.appendChild(a); st.busy = false; const f = $("button", a); if (f) f.focus({ preventScroll: true });
}
async function putBack(st) {
  if (!st.k) return; st.busy = true; if (st.alt) st.alt.remove(); st.alt = null; sound("page"); await st.k.kapat(); st.k.yok(); st.k = null; st.book = null; st.spine.classList.remove("gone", "pull"); st.ov.classList.remove("reading"); st.busy = false;
}
async function readNow(st) {
  const b = st.book; if (!b || !st.onRead) return;
  st.busy = true; st.alt.classList.add("okunuyor"); st.k.oku(true); let res;
  try { res = await st.onRead(b); } catch (e) { res = null; }
  if (!open || open !== st) return;   // okurken sahne kapandıysa
  st.k.oku(false); if (res) { b.read = res.read; b.done = res.done; b.today = true; }
  const T = [...learnedTips(b.id)]; if (res && !res.tip && res.calm) T.push(res.calm); else if (res && !res.tip && res.line) T.push(res.line); st.k.soz(T);
  st.spine.classList.toggle("done", !!b.done); st.spine.classList.add("today"); st.alt.classList.remove("okunuyor"); st.alt.innerHTML = `<span class="sr">${esc((res && (res.tip || res.calm)) || "")}</span>` + altHtml(b, res || {}); sound("chime"); st.busy = false;
}
