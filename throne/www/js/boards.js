// THRONE — Dokunarak oynanan masa oyunları: oyma ceviz tahtada satranç, oyma taşta mangala.
// İkisi de ekranın üstüne açılan bir pencerede oynanır; rakibin yüzü görünür, oyun sırasında zaman durur.
// Sonuç bir Promise ile döner: { win, draw, resigned, moves }.
import { _t } from "./i18n.js";
import { R, hooks } from "./state.js";
import { talkerCanvas } from "./talker.js";
import { azHareket } from "./canli.js";
import { sfx } from "./audio.js";

const bekle = ms => new Promise(r => setTimeout(r, ms)), orta = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
// tahtanın üstünde bir an parlayan yazı
function parla(el, yazi, kotu) { if (!el || !el.isConnected) return; const [x, y] = orta(el), d = document.createElement("b"); d.className = "bparla" + (kotu ? " kotu" : ""); d.textContent = yazi; d.style.top = y + "px"; d.style.left = "0"; document.body.appendChild(d); const g = d.offsetWidth * 0.63 + 12; d.style.left = Math.max(g, Math.min(innerWidth - g, x)) + "px"; setTimeout(() => d.remove(), 1300); }

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function overlay(kind, opp, oppName, title) {
  const ov = document.createElement("div");
  ov.className = "bov " + kind; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", title);
  ov.innerHTML = _t`<div class="bpanel">
    <div class="bhead"><canvas class="bopp" aria-hidden="true"></canvas><div class="bwho"><b>${esc(oppName)}</b><span class="bsay"></span></div></div>
    <div class="bboard"></div>
    <div class="bfoot"><span class="bstatus"></span><button type="button" class="b s bquit">Pes et</button></div>
  </div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector(".bopp");
  let talkT = 0, raf = 0, alive = true;
  const loop = () => { if (!alive) return; talkerCanvas(cv, opp, { t: performance.now() / 1000, talk: performance.now() < talkT ? 1 : 0, expr: ov.dataset.expr || "" }); raf = requestAnimationFrame(loop); };
  loop();
  R.hold = true;
  return {
    ov, board: ov.querySelector(".bboard"),
    say(t, expr) { ov.querySelector(".bsay").textContent = t; talkT = performance.now() + Math.min(2500, 400 + t.length * 40); if (expr) ov.dataset.expr = expr; },
    status(t) { ov.querySelector(".bstatus").textContent = t; },
    onQuit(fn) { ov.querySelector(".bquit").onclick = fn; },
    close() { alive = false; cancelAnimationFrame(raf); ov.remove(); R.hold = false; },
  };
}

// ============================================================ satranç
// Bugünkü kurallar: piyon ilk hamlede bir ya da iki kare yürür, geçerken alma var; vezir her yöne istediği kadar,
// fil çaprazda istediği kadar gider; rok var; piyon sona varınca vezir olur. Büyük harf senin (fildişi), küçük harf rakibin (abanoz).
// Osmanlı işi taşlar: şah sorguçlu kocaman kavukla, vezir (hatun) taçla; ikisi ilk bakışta ayrılsın diye şah daha uzun.
const BASE = '<path d="M9 37h22v-3.5c0-1.4-1.2-2.5-2.6-2.5H11.6C10.2 31 9 32.1 9 33.5z"/>';
const PIECE = {
  p: BASE + '<path d="M14 31c1-5 2.5-8 3.4-10h5.2c.9 2 2.4 5 3.4 10z"/><circle cx="20" cy="16.5" r="4.6"/><path d="M16.2 13.6c.4-3.6 1.8-6 3.8-7.6 2 1.6 3.4 4 3.8 7.6z"/>',
  r: BASE + '<path d="M13 31l1-15h12l1 15z"/><path d="M11.5 16.5V9.5h3.4v2.6h3.4V9.5h3.4v2.6h3.4V9.5h3.4v7z"/><path class="ln" d="M18 31v-5a2 2 0 0 1 4 0v5M14.5 19.5h11"/>',
  n: BASE + '<path d="M12 31c.6-4.8 3-7.4 5.6-9.4-2.6.4-4.8 1.6-6.6 2.6-1.4-1.6-1.2-3.6.4-5.4l6.4-7.2c.6-2.2 2-3.6 3.6-4.2l.6 2.6c4.4 1.6 7.4 6.6 7 12.6L28 31z"/><circle class="ey" cx="18.6" cy="13.6" r="1.1"/><path class="ln" d="M22.4 8.6c2.4 1.6 4 4.2 4.4 7.6"/>',
  b: BASE + '<path d="M11.5 31c.4-5.6 2.6-9.6 8.5-10.4 5.9.8 8.1 4.8 8.5 10.4z"/><circle cx="20" cy="15.5" r="6.4"/><path d="M13.6 12.6c-3.8-.4-5.6 2-5 5.4.4 2.4 2.6 3.2 5 2.2M26.4 12.6c3.8-.4 5.6 2 5 5.4-.4 2.4-2.6 3.2-5 2.2"/><path d="M18.4 19.6c-.4 3.4.4 6 3 7.4 1.2.6 2.4-.2 2-1.4-1.6-1-2.2-3.2-1.8-6z"/><path class="ln" d="M17 19.4l-2.6 2.8M23 19.4l2.6 2.8"/><circle class="ey" cx="17.6" cy="14.8" r=".9"/><circle class="ey" cx="22.4" cy="14.8" r=".9"/>',
  // vezir: ince gövde, beş sivri uçlu taç, uçlarda inci
  q: BASE + '<path d="M13.4 31c.8-5.6 2.4-9 4-11.4h5.2c1.6 2.4 3.2 5.8 4 11.4z"/><path d="M12 17.6l1.4-8.4 3.2 4.6 3.4-6.4 3.4 6.4 3.2-4.6 1.4 8.4c-2.4 1-5.2 1.6-8 1.6s-5.6-.6-8-1.6z"/><circle class="gd" cx="13.4" cy="8.4" r="1.3"/><circle class="gd" cx="20" cy="6.6" r="1.4"/><circle class="gd" cx="26.6" cy="8.4" r="1.3"/><path class="ln" d="M13 16.4c4.6 1.2 9.4 1.2 14 0"/>',
  // şah: geniş gövde, kocaman yuvarlak kavuk, önde mücevher ve üstte uzun sorguç
  k: BASE + '<path d="M11.6 31c.6-6.4 2.6-10.2 4.6-12.6h7.6c2 2.4 4 6.2 4.6 12.6z"/><path d="M10.4 15.6c0-5 4.4-8.6 9.6-8.6s9.6 3.6 9.6 8.6c-2.8 1.4-6.2 2-9.6 2s-6.8-.6-9.6-2z"/><path class="ln" d="M11.2 13.4c5.6 1.6 12 1.6 17.6 0M12.8 10.2c4.4 1.4 10 1.4 14.4 0M14 15.6c4 .8 8 .8 12 0"/><circle class="gd" cx="20" cy="10.4" r="1.6"/><path class="gd" d="M20 9.2c-.8-3-.2-5.8 2.4-8.2.8 2.6.2 5.6-1.6 8.2z"/>',
};
const pieceSvg = c => `<svg class="pc ${isW(c) ? "w" : "k"} p-${c.toLowerCase()}" viewBox="0 0 40 40" aria-hidden="true">${PIECE[c.toLowerCase()]}</svg>`;
const PNAME = { k: _t("Şah"), q: _t("Vezir"), r: _t("Kale"), b: _t("Fil"), n: _t("At"), p: _t("Piyon") };
const VAL = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };
const START = "rnbqkbnrpppppppp" + ".".repeat(32) + "PPPPPPPPRNBQKBNR";
const isW = c => !!c && c !== "." && c === c.toUpperCase();
const side = c => !c || c === "." ? 0 : isW(c) ? 1 : -1;
// b[64]: rok hakları ("KQkq"), b[65]: geçerken alınabilecek kare (yoksa "-")

function pseudo(b, who, noCastle) {
  const out = [];
  for (let i = 0; i < 64; i++) {
    const c = b[i]; if (side(c) !== who) continue;
    const r = i >> 3, f = i & 7, t = c.toLowerCase();
    const add = (to, onlyCap, noCap) => {
      const d = b[to];
      if (side(d) === who) return false;
      if (onlyCap && d === ".") return false;
      if (noCap && d !== ".") return false;
      out.push([i, to]); return d === ".";
    };
    const ray = dirs => { for (const [dr, df] of dirs) { let rr = r + dr, ff = f + df; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { if (!add(rr * 8 + ff)) break; rr += dr; ff += df; } } };
    const step = dirs => { for (const [dr, df] of dirs) { const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) add(rr * 8 + ff); } };
    if (t === "p") {
      const dir = who === 1 ? -1 : 1, rr = r + dir, home = who === 1 ? 6 : 1;
      if (rr >= 0 && rr < 8) {
        if (b[rr * 8 + f] === ".") {
          add(rr * 8 + f, false, true);
          if (r === home && b[(r + 2 * dir) * 8 + f] === ".") add((r + 2 * dir) * 8 + f, false, true);   // ilk hamlede iki kare
        }
        for (const df of [-1, 1]) {
          const ff = f + df; if (ff < 0 || ff > 7) continue;
          const to = rr * 8 + ff;
          if (String(to) === String(b[65])) out.push([i, to]);   // geçerken alma
          else add(to, true);
        }
      }
    } else if (t === "n") step([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]);
    else if (t === "b") ray([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    else if (t === "r") ray([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    else if (t === "q") ray([[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]);
    else if (t === "k") {
      step([[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]);
      // rok: şah ve kale hiç oynamamış, arası boş, şah tehdit altında değil ve geçtiği kare saldırıda değil
      if (!noCastle) {
        const cr = b[64] || "", home = who === 1 ? 60 : 4, K = who === 1 ? "K" : "k", Q = who === 1 ? "Q" : "q";
        if (i === home && !attacked(b, home, -who)) {
          if (cr.includes(K) && b[home + 1] === "." && b[home + 2] === "." && !attacked(b, home + 1, -who)) out.push([i, home + 2]);
          if (cr.includes(Q) && b[home - 1] === "." && b[home - 2] === "." && b[home - 3] === "." && !attacked(b, home - 1, -who)) out.push([i, home - 2]);
        }
      }
    }
  }
  return out;
}
function apply(b, [from, to]) {
  const n = b.slice(); let c = n[from];
  const pawn = c.toLowerCase() === "p";
  // geçerken alma: piyon çapraz boş kareye gidiyorsa yanındaki piyon alınır
  if (pawn && (to & 7) !== (from & 7) && n[to] === ".") n[(from & ~7) | (to & 7)] = ".";
  if (pawn && (to >> 3 === 0 || to >> 3 === 7)) c = isW(c) ? "Q" : "q";
  // rok: şah iki kare kayarsa kale de yanına atlar
  if (c.toLowerCase() === "k" && Math.abs(to - from) === 2) { const rf = to > from ? from + 3 : from - 4, rt = (from + to) >> 1; n[rt] = n[rf]; n[rf] = "."; }
  n[to] = c; n[from] = ".";
  let cr = n[64] || "";
  for (const [sq, k] of [[60, "KQ"], [4, "kq"], [63, "K"], [56, "Q"], [7, "k"], [0, "q"]]) if (from === sq || to === sq) cr = cr.replace(new RegExp("[" + k + "]", "g"), "");
  n[64] = cr;
  n[65] = pawn && Math.abs(to - from) === 16 ? String((from + to) >> 1) : "-";
  return n;
}
function attacked(b, sq, by) { return pseudo(b, by, true).some(m => m[1] === sq); }
const kingSq = (b, who) => b.indexOf(who === 1 ? "K" : "k");
const inCheck = (b, who) => attacked(b, kingSq(b, who), -who);
const legal = (b, who) => pseudo(b, who).filter(m => !inCheck(apply(b, m), who));
function material(b) { let s = 0; for (let i = 0; i < 64; i++) { const c = b[i]; if (c === ".") continue; const v = VAL[c.toLowerCase()] + (c.toLowerCase() === "p" ? (isW(c) ? (6 - (i >> 3)) : ((i >> 3) - 1)) * 0.05 : 0) + ((i & 7) > 1 && (i & 7) < 6 && (i >> 3) > 1 && (i >> 3) < 6 ? 0.08 : 0); s += isW(c) ? -v : v; } return s; }   // rakip açısından
function bestMove(b, level) {
  const moves = legal(b, -1);
  let best = null, bestS = -1e9;
  for (const m of moves) {
    const nb = apply(b, m);
    let s;
    const replies = legal(nb, 1);
    if (!replies.length) s = inCheck(nb, 1) ? 1000 : 0;
    else if (level >= 2) { s = 1e9; for (const r of replies) { const v = material(apply(nb, r)); if (v < s) s = v; } }
    else s = material(nb);
    s += Math.random() * (level >= 3 ? 0.08 : level >= 2 ? 0.35 : 1.2);
    if (s > bestS) { bestS = s; best = m; }
  }
  return best;
}

export function playChess({ opp = "abdi", oppName = _t("Abdi Efendi"), level = 2, lines = {} } = {}) {
  const ui = overlay("chess", opp, oppName, _t("Satranç"));
  let b = START.split("").concat("KQkq", "-"), sel = -1, turn = 1, moves = 0, last = null, over = false, think = false;
  const L = { start: _t("Buyur, şehzadem. Beyazlar senin; ilk hamle sizden."), check: _t("Şah!"), took: _t("Hmm. Bu taşı vermemeliydim."), win: _t("Şah mat. Bugün akıl benden yanaydı."), lose: _t("Şah mat… Tebrik ederim, şehzadem."), ...lines };
  ui.say(L.start);
  return new Promise(resolve => {
    const tepsi = document.createElement("div"); tepsi.className = "btepsi"; ui.ov.querySelector(".bwho").appendChild(tepsi);
    // alınan taşlar kenarda dizilir
    const alinan = () => { const say = {}; for (const c of START) if (c !== ".") say[c] = (say[c] || 0) + 1; for (let i = 0; i < 64; i++) if (b[i] !== ".") say[b[i]]--; return ["qrbnp", "QRBNP"].map(L => [...L].map(c => pieceSvg(c).repeat(Math.max(0, say[c] || 0))).join("")); };
    // taş ışınlanmaz: eski karesinden kayar, alınan taş savrulur
    function kay(m, kurban) {
      if (azHareket()) return; const q = i => ui.board.querySelector(`[data-sq="${i}"]`), a = q(m[0]), z = q(m[1]), sv = z && z.querySelector("svg"); if (!a || !sv) return; const A = orta(a), Z = orta(z), at = sv.classList.contains("p-n");
      const u = document.createElement("div"); u.className = "cb buc"; u.innerHTML = sv.outerHTML; const w = z.getBoundingClientRect().width; u.style.cssText = `width:${w}px;height:${w}px;left:${Z[0] - w / 2}px;top:${Z[1] - w / 2}px`; document.body.appendChild(u); sv.style.opacity = 0;
      const dx = A[0] - Z[0], dy = A[1] - Z[1]; u.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 - w * (at ? 0.8 : 0.16)}px) scale(${at ? 1.25 : 1.08})` }, { transform: "none" }], { duration: 300, easing: "ease-in-out" }); setTimeout(() => { u.remove(); sv.style.opacity = ""; }, 295);
      if (kurban && kurban !== ".") { const k = document.createElement("div"); k.className = "cb buc"; k.innerHTML = pieceSvg(kurban); k.style.cssText = u.style.cssText; document.body.appendChild(k); const y = (dx > 0 ? -1 : 1) * w * 1.3; setTimeout(() => k.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${y}px,${-w * 0.9}px) rotate(${y > 0 ? 130 : -130}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${y * 1.5}px,${w * 0.4}px) rotate(${y > 0 ? 250 : -250}deg)`, opacity: 0 }], { duration: 560, easing: "ease-out", fill: "forwards" }), 200); setTimeout(() => k.remove(), 780); }
    }
    const buyuk = (c, i, ben) => { const t = (c || ".").toLowerCase(); if (t === "q" || t === "r") { parla(ui.board.querySelector(`[data-sq="${i}"]`), t === "q" ? _t("Vezir düştü!") : _t("Kale düştü!"), !ben); if (ben) sfx("altin"); } };
    const end = res => { if (over) return; over = true; render(); if (!res.resigned && !res.draw) { const i = b.indexOf(res.win ? "k" : "K"), q = ui.board.querySelector(`[data-sq="${i}"]`); if (q) q.classList.add("mat"); parla(q, _t("Şah mat!"), !res.win); sfx(res.win ? "zafer" : "bozgun"); } ui.status(resultLine(res)); setTimeout(() => { ui.close(); resolve({ ...res, moves }); }, res.resigned ? 0 : 2600); };
    ui.onQuit(() => end({ win: false, resigned: true }));
    function render() {
      const targets = sel >= 0 ? legal(b, 1).filter(m => m[0] === sel).map(m => m[1]) : [];
      let h = ""; const sah = inCheck(b, 1) ? b.indexOf("K") : inCheck(b, -1) ? b.indexOf("k") : -1;
      const [ben, o] = alinan(); tepsi.innerHTML = `<span class="cb">${ben}</span><span class="cb">${o}</span>`;
      for (let i = 0; i < 64; i++) {
        const c = b[i], dark = ((i >> 3) + (i & 7)) % 2 === 1;
        const cls = ["sq", dark ? "d" : "l", i === sel ? "sel" : "", targets.includes(i) ? (c !== "." ? "cap" : "tgt") : "", last && (last[0] === i || last[1] === i) ? "last" : "", sah === i ? "sah" : ""].join(" ");
        h += `<button type="button" class="${cls}" data-sq="${i}" aria-label="${"abcdefgh"[i & 7]}${8 - (i >> 3)}">${c !== "." ? pieceSvg(c) : ""}</button>`;
      }
      const fl = "abcdefgh".split("").map(x => `<i>${x}</i>`).join(""), rk = [8, 7, 6, 5, 4, 3, 2, 1].map(x => `<i>${x}</i>`).join("");
      ui.board.innerHTML = `<div class="cbf"><div class="cbr">${rk}</div><div class="cb">${h}</div><div class="cbl">${fl}</div></div>`;
    }
    function after(who) {
      const ms = legal(b, -who);
      if (!ms.length) return end(inCheck(b, -who) ? { win: who === 1 } : { draw: true });
      // yalnız iki şah kaldıysa kimse mat edemez: berabere
      if (b.slice(0, 64).every(c => c === "." || c.toLowerCase() === "k")) return end({ draw: true });
      if (moves >= 200) return end({ draw: true });
      if (inCheck(b, -who)) { ui.say(who === 1 ? L.check.replace(/^/, "") : L.check, who === 1 ? "endiseli" : "gururlu"); hooks.sound("clang"); }
    }
    function oppMove() {
      think = true; ui.status(_t("Rakip düşünüyor…"));
      setTimeout(() => {
        if (over) return;
        const m = bestMove(b, level);
        if (!m) return end({ draw: true });
        const kurban = b[m[1]], cap = kurban !== ".";
        b = apply(b, m); last = m; moves++; hooks.sound(cap ? "wood2" : "wood");
        if (cap) ui.say([_t("Affedersiniz, bunu alıyorum."), _t("Bir taş eksildi, şehzadem."), _t("Dikkat!")][moves % 3], "gururlu");
        think = false; ui.status(_t("Sıra sende.")); render(); kay(m, kurban); buyuk(kurban, m[1], false); after(-1);
      }, 550);
    }
    // Dokun-dokun ya da sürükle-bırak: taşı tut, parlayan kareye bırak. Yanlış kareye bırakırsan taş yerinde kalır, seçili durur.
    function tryMove(i, elde) {
      const m = legal(b, 1).find(x => x[0] === sel && x[1] === i);
      if (!m) return false;
      const kurban = b[i], cap = b[i] !== "." || (b[sel].toLowerCase() === "p" && (i & 7) !== (sel & 7));
      b = apply(b, m); last = m; sel = -1; moves++; hooks.sound(cap ? "wood2" : "wood");
      if (cap) ui.say(L.took, "endiseli");
      render(); if (!elde) kay(m, kurban); buyuk(kurban, i, true); after(1); if (!over) oppMove(); return true;
    }
    let dragFrom = -1, ghost = null;
    const sqAt = (x, y) => { const el = document.elementFromPoint(x, y); const t = el && el.closest && el.closest("[data-sq]"); return t ? +t.dataset.sq : -1; };
    ui.board.addEventListener("pointerdown", e => {
      const t = e.target.closest("[data-sq]"); if (!t || over || think) return;
      const i = +t.dataset.sq;
      if (sel >= 0 && sel !== i && tryMove(i)) return;
      if (side(b[i]) === 1) {
        sel = i; dragFrom = i; hooks.sound("pick"); render();
        const svg = ui.board.querySelector(`[data-sq="${i}"] svg`);
        if (svg) { ghost = svg.cloneNode(true); ghost.classList.add("drag"); const r = svg.getBoundingClientRect(); ghost.style.width = r.width * 1.15 + "px"; ghost.style.height = r.height * 1.15 + "px"; ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px"; document.body.appendChild(ghost); ui.board.querySelector(`[data-sq="${i}"]`).classList.add("lift"); }
        try { ui.board.setPointerCapture(e.pointerId); } catch (_) {}
      } else { sel = -1; render(); }
    });
    ui.board.addEventListener("pointermove", e => { if (ghost) { ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px"; } });
    const drop = e => {
      if (ghost) { ghost.remove(); ghost = null; }
      if (dragFrom < 0) return;
      const from = dragFrom; dragFrom = -1;
      const i = sqAt(e.clientX, e.clientY);
      if (i >= 0 && i !== from && sel === from && tryMove(i, true)) return;
      if (!over) render();
    };
    ui.board.addEventListener("pointerup", drop);
    ui.board.addEventListener("pointercancel", drop);
    ui.status(_t("Taşına dokun ya da sürükle: gidebileceği kareler parlar. Piyon ilk hamlede iki kare gidebilir; rok ve geçerken alma var. Şahı mat eden kazanır."));
    render();
    if (typeof window !== "undefined") window.__chess = { get b() { return b; }, legal: () => legal(b, 1), move: (f, t) => { sel = f; return tryMove(t); }, end };
  }).then(r => { if (typeof window !== "undefined") window.__chess = null; return r; });
}

// ============================================================ mangala
// 0–5 senin kuyuların, 6 senin hazinen; 7–12 rakibin kuyuları, 13 rakibin hazinesi. Saat yönünün tersine dağıtılır.
function sow(p, i, who) {
  const a = p.slice(), mine = who === 1 ? 6 : 13, theirs = who === 1 ? 13 : 6;
  let n = a[i]; a[i] = 0; let j = i;
  if (n === 1) { j = (i + 1) % 14; a[j]++; }
  else { a[i] = 1; n--; while (n > 0) { j = (j + 1) % 14; if (j === theirs) continue; a[j]++; n--; } }
  let again = j === mine, cap = 0, at = -1, how = "";
  const ownSide = k => who === 1 ? k <= 5 : k >= 7 && k <= 12;
  if (!again && !ownSide(j) && j !== theirs && a[j] % 2 === 0) { cap = a[j]; at = j; how = "cift"; a[mine] += a[j]; a[j] = 0; }
  else if (!again && ownSide(j) && a[j] === 1) { const o = 12 - j; if (a[o] > 0) { cap = a[o] + 1; at = o; how = "bos"; a[mine] += a[o] + 1; a[o] = 0; a[j] = 0; } }
  // oyun sonu: bir taraf boşaldıysa oyun biter; oyunu bitiren (bu hamleyi yapan) tahtada kalan bütün taşları alır.
  // Rakibin tarafını alarak boşaltan da, kendi son taşını oynayan da aynı kurala uyar: kalanlar hamleyi yapana gider.
  const empty1 = [0, 1, 2, 3, 4, 5].every(k => !a[k]), empty2 = [7, 8, 9, 10, 11, 12].every(k => !a[k]);
  let done = false;
  if (empty1 || empty2) {
    done = true;
    const rest = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].reduce((s, k) => { const v = a[k]; a[k] = 0; return s + v; }, 0);
    a[mine] += rest;
  }
  return { p: a, again: again && !done, cap, done, at, how };
}
function mangalaAI(p, level) {
  let best = null, bs = -1e9;
  for (let i = 7; i <= 12; i++) {
    if (!p[i]) continue;
    const r = sow(p, i, -1);
    let s = r.p[13] - r.p[6] + (r.again ? 2.5 : 0);
    if (level >= 2 && !r.done && !r.again) { let worst = 0; for (let k = 0; k <= 5; k++) if (r.p[k]) { const q = sow(r.p, k, 1); worst = Math.max(worst, q.p[6] - r.p[6] + (q.again ? 2 : 0)); } s -= worst * 0.8; }
    s += Math.random() * (level >= 2 ? 0.6 : 2);
    if (s > bs) { bs = s; best = i; }
  }
  return best;
}
export function playMangala({ opp = "bostanci", oppName = _t("Yusuf Usta"), level = 1, lines = {} } = {}) {
  const ui = overlay("mangala", opp, oppName, _t("Mangala"));
  let p = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn = 1, over = false, think = false, moves = 0, flash = -1, note = "", uc = false;
  const L = { start: _t("Taşlar kırk sekiz, şehzadem. Benim dedem bu tahtayı Kütahya taşından oymuş. Buyurun."), took: [_t("Vay! Kaptınız."), _t("Gözünüz keskin, şehzadem.")], mine: _t("Bunları ben alayım."), again: _t("Bir daha bana!"), ...lines };
  ui.say(L.start);
  return new Promise(resolve => {
    const end = res => { if (over) return; over = true; render(); ui.status(resultLine(res, p[6], p[13], oppName)); setTimeout(() => { ui.close(); resolve({ ...res, moves, you: p[6], them: p[13] }); }, res.resigned ? 0 : 2800); };
    ui.onQuit(() => end({ win: false, resigned: true }));
    const stones = (n, k) => { let s = ""; for (let i = 0; i < Math.min(n, 14); i++) s += `<i style="--a:${(i * 137 + k * 31) % 360}deg;--r:${(i % 5) * 4 + 2}px;--c:${["#d8c8a8", "#a8b8c8", "#c8a888", "#b8c8a8"][(i + k) % 4]}"></i>`; return s; };
    function render() {
      const pit = (k, mine) => `<button type="button" class="pit${k === flash ? " took" : ""}${mine && turn === 1 && !over && !uc && p[k] ? " can" : ""}" data-pit="${k}" data-kuyu="${k}" ${mine ? "" : "disabled"} aria-label="${esc(_t`${p[k]} taş`)}"><span class="st">${stones(p[k], k)}</span><b>${p[k]}</b></button>`;
      ui.board.innerHTML = `<div class="mb"><div class="store" data-kuyu="13">${stones(p[13], 13)}<b>${p[13]}</b></div><div class="rows"><div class="row">${[12, 11, 10, 9, 8, 7].map(k => pit(k, false)).join("")}</div><div class="row">${[0, 1, 2, 3, 4, 5].map(k => pit(k, true)).join("")}</div></div><div class="store mine" data-kuyu="6">${stones(p[6], 6)}<b>${p[6]}</b></div></div>`;
      ui.status(over ? "" : note || (turn === 1 && moves > 1 ? _t("Sıra sende.") : turn === 1 ? _t("Sıra sende: alttaki kuyulardan birine dokun; dokununca taşlar sağa doğru birer birer dağılır. Son taş hazinene düşerse bir daha oynarsın. Son taşın rakibin kuyusundaki taşları çift yaparsa o kuyudaki taşlar senindir.") : _t("Rakip düşünüyor…")));
    }
    function finish() { end(p[6] > p[13] ? { win: true } : p[6] === p[13] ? { draw: true } : { win: false }); }
    const kuyu = k => ui.board.querySelector(`[data-kuyu="${k}"]`);
    // taşların tahtadaki görüntüsü: dağıtılırken kuyu kuyu yenilenir
    function goster(k, n) { const e = kuyu(k); if (!e) return; const st = e.querySelector(".st"); if (st) st.innerHTML = stones(n, k); else { e.querySelectorAll("i").forEach(x => x.remove()); e.insertAdjacentHTML("afterbegin", stones(n, k)); } e.querySelector("b").textContent = n; }
    function tas(A, Z, sure, yay) { const e = document.createElement("i"); e.className = "mtas"; e.style.left = A[0] + "px"; e.style.top = A[1] + "px"; document.body.appendChild(e); const dx = Z[0] - A[0], dy = Z[1] - A[1]; e.animate([{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${dx / 2}px,${dy / 2 - yay}px) scale(1.5)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(1)` }], { duration: sure, easing: "linear", fill: "forwards" }); setTimeout(() => e.remove(), sure); }
    async function dagit(v, i, who, r) {
      const theirs = who === 1 ? 13 : 6, mine = who === 1 ? 6 : 13, n = v[i], el = kuyu(i); if (!el) return; let j = i, k = n; const A = orta(el), ara = n > 8 ? 85 : 115;
      if (n > 1) { v[i] = 1; k--; } else v[i] = 0; goster(i, v[i]); el.classList.add("bos");
      while (k > 0) { j = (j + 1) % 14; if (j === theirs && n > 1) continue; k--; const h = j, e = kuyu(h); if (!e) return; tas(A, orta(e), 260, 34); setTimeout(() => { v[h]++; goster(h, v[h]); const q = kuyu(h); if (q) { q.classList.remove("dus"); void q.offsetWidth; q.classList.add("dus"); } hooks.sound("stone"); }, 250); await bekle(ara); }
      await bekle(270); const son = kuyu(j); if (son && r.again) parla(son, _t("Bir daha!"), who !== 1);
      if (r.cap) { const e = kuyu(r.at), H = kuyu(mine); if (e && H) { e.classList.add("took"); parla(e, "+" + r.cap, who !== 1); if (r.cap >= 6 && who === 1) sfx("altin"); goster(r.at, 0); if (r.how === "bos") goster(j, 0); for (let q = 0; q < Math.min(10, r.cap); q++) { tas(orta(e), orta(H), 420, 60); await bekle(45); } await bekle(400); } hooks.sound("hazine"); }
    }
    async function play(i, who) {
      const v = p.slice(), r = sow(p, i, who); p = r.p; moves++;
      if (!azHareket()) { uc = true; note = ""; sil(); await dagit(v, i, who, r); uc = false; if (over) return; } else { hooks.sound("stone"); if (r.cap) hooks.sound("hazine"); }
      flash = r.at; note = r.cap ? (who === 1 ? (r.how === "cift" ? _t("Son taşın rakip kuyuyu çift yaptı: {} taş hazinene!") : _t("Son taşın boş kuyuna düştü: karşıdakilerle birlikte {} taş hazinene!")) : (r.how === "cift" ? _t("Rakibin son taşı kuyunu çift yaptı: {} taş aldı.") : _t("Rakibin son taşı boş kuyusuna düştü: {} taş aldı."))).replace("{}", r.cap) : "";
      if (r.cap) setTimeout(() => { flash = -1; note = ""; if (!over && !uc) render(); }, 1600);
      if (r.cap) ui.say(who === 1 ? [].concat(L.took)[moves % [].concat(L.took).length] : L.mine, who === 1 ? "endiseli" : "gururlu");
      if (r.done) { render(); return finish(); }
      turn = r.again ? who : -who;
      if (r.again && who === -1) ui.say(L.again, "gururlu");
      render();
      if (turn === -1) { think = true; setTimeout(() => { think = false; if (!over) { const m = mangalaAI(p, level); if (m == null) return finish(); play(m, -1); } }, 650); }
    }
    ui.ov.querySelector(".bfoot").style.minHeight = "52px";
    // basılı tut: son taşın düşeceği kuyu parlar; parmağını kaydırırsan oynanmaz
    const sil = () => ui.board.querySelectorAll(".hedef").forEach(x => x.classList.remove("hedef"));
    const goz = e => { sil(); const t = e.target.closest && e.target.closest("[data-pit]"); if (!t || over || uc || think || turn !== 1) return; const i = +t.dataset.pit; if (i > 5 || !p[i]) return; let j = i, n = p[i]; if (n === 1) j++; else { n--; while (n > 0) { j = (j + 1) % 14; if (j !== 13) n--; } } const h = kuyu(j); if (h) h.classList.add("hedef"); };
    ui.board.addEventListener("pointerdown", goz); ui.board.addEventListener("pointerover", e => { if (e.pointerType === "mouse") goz(e); }); ui.board.addEventListener("pointerleave", sil); ui.board.addEventListener("focusin", goz);
    ui.board.addEventListener("click", e => {
      const t = e.target.closest("[data-pit]"); if (!t || over || think || uc || turn !== 1) return;
      const i = +t.dataset.pit; if (i > 5 || !p[i]) return;
      play(i, 1);
    });
    render();
    if (typeof window !== "undefined") window.__mangala = { get p() { return p; }, get turn() { return uc || over ? 0 : turn; }, pick: i => ui.board.querySelector(`[data-pit="${i}"]`).click(), end };
  }).then(r => { if (typeof window !== "undefined") window.__mangala = null; return r; });
}

// ============================================================ sahnelere bağla
import { S as _S, flag, setFlag, addCounter, counter, isBetween, journal, mod as _mod } from "./state.js";
import { changeRel, placeNow, availableNow, fatherAway, meet } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { addItibar } from "./horse.js";

// oyun bitince açıkça yazılır: kazandın mı, kaybettin mi; mangalada taş sayısıyla
function resultLine(res, you, them, oppName) {
  const sc = you != null ? ` (${_t("sen")} ${you} · ${oppName} ${them})` : "";
  return res.resigned ? _t("Pes ettin: kaybettin.") : res.win ? _t("Kazandın!") + sc : res.draw ? _t("Berabere.") + sc : _t("Kaybettin.") + sc;
}
async function afterGame(sc, res, o) {
  const won = res.win, draw = res.draw;
  // yenilgi biraz özgüven götürür (zekâ eksi); ama sabır ve gözlem yine kazanılır
  if (!won && !draw) o = { ...o, lose: { ...o.lose, zeka: (o.lose.zeka || 0) - 0.15, sabir: Math.max(0.3, (o.lose.sabir || 0)), gozlem: Math.max(0.2, (o.lose.gozlem || 0)) } };
  setFlag(o.flag); addCounter(o.flag + "_oyun"); if (won) addCounter(o.flag + "_galip");
  const r = await sc.run({ title: o.busy, minutes: Math.max(15, Math.min(60, Math.round(res.moves * (o.flag === "satranc_i" ? 0.8 : 1.5)))), kind: "zihinsel", mental: 3, physical: 0,
    traits: won ? o.win : draw ? o.draw : o.lose, live: false, real: 0.8, who: o.who });
  if (won) changeRel(o.who, "saygi", 2); else changeRel(o.who, "sevgi", 1);
  if (o.extra) o.extra(res);
  if (won && counter(o.flag + "_galip") === 3) addItibar(1, o.fame);
  if (won && counter(o.flag + "_galip") === 1) journal(o.firstWin, "eglence", [o.flag]);
  const head = (won ? "✦ " : "") + resultLine(res, res.you, res.them, o.oppName || "") + "\n\n";
  sc.after(head + (res.resigned ? o.resign : won ? o.winText : draw ? o.drawText : o.loseText), r);
}

(hooks.dailyMore = hooks.dailyMore || []).push(
  () => !flag("satranc_i") && _mod() < 1050 ? { id: "satranc", title: _t("Abdi Efendi ile satranç"), place: "kutuphane", from: 780, to: 1050 } : null,
  () => !flag("mangala_i") && _mod() < 1080 ? { id: "mangala", title: _t("Yusuf Usta ile mangala"), place: "bahce", from: 600, to: 1080 } : null);
// ---------- Hoca Sinan Efendi: öğleden sonra kütüphanede, satranç dersi gibi oynar
const hocaHere = () => placeNow("hoca") === "kutuphane" && availableNow("hoca");
sceneExtras.push((sc, place) => {
  if (place !== "kutuphane" || !hocaHere()) return null;
  const g = counter("satranc_h_galip"), lvl = g >= 2 ? 3 : 2;
  const hoca = flag("satranc_h") ? { text: _t("Hocanla"), disabled: true, reason: _t("Bugün hocanla oynadın. \"Bir ders günde bir kez iyi öğrenilir.\"") } : { text: _t("Hocanla (zor, ders gibi)"), fn: hocaGame, main: true };
  const abdi = abdiExtra(sc, place, true);
  // kimseyle oynanamıyorsa boş bir menü açılmaz: düğme sebebiyle kapalı durur
  const kim = [hoca, abdi].filter(Boolean);
  if (kim.length && kim.every(x => x.disabled)) return { text: _t("♟ Satranç oyna"), disabled: true, reason: kim[0].reason };
  return { text: _t("♟ Satranç oyna"), fn: () => {
    sc.setText(_t("Kiminle oynayacaksın?"));
    sc.setChoices([hoca, abdi && { ...abdi, text: abdi.disabled ? _t("Abdi Efendi'yle") : _t("Abdi Efendi'yle (kolay)") }, { text: _t("Geri"), fn: () => sc.menu(), small: true }].filter(Boolean));
  } };
  async function hocaGame() {
    const res = await playChess({ opp: "hoca", oppName: _t("Hoca Sinan Efendi"), level: lvl, lines: {
      start: g ? _t("Yine mi geldin? Güzel. Bu sefer atlarını erken çıkar.") : _t("Satranç, şehzadem, sabrın dersidir. Önce merkezi tut, sonra saldır."),
      took: _t("Hmm. Bu taşı ucuza verdim; sen vermemeyi öğren."), check: _t("Şah. Acele eden şahını kaybeder."),
    } });
    await afterGame(sc, res, { flag: "satranc_h", busy: _t("Hocanla hamleleri konuşuyorsun"), who: "hoca",
      // Hoca her oyunu derse çevirir: kaybetsen de öğrenirsin.
      win: { zeka: 1, sabir: .5 }, draw: { zeka: .7, sabir: .4 }, lose: { sabir: .6 },
      extra: r => { if (r.win) changeRel("hoca", "guven", 2); },
      fame: _t("Hoca Sinan Efendi'yi satrançta üç kez yendin; ulema arasında konuşuluyor:"),
      firstWin: _t("Satrançta hocanı ilk kez yendin. Sakalını sıvazladı."),
      winText: _t("Hoca şahını yatırıyor, sakalını sıvazlıyor: \"Mat. Bunu ben öğrettim ama sen buldun. Hocanın en büyük sevinci, yenilmektir.\""),
      drawText: _t("Hoca gülümsüyor: \"Berabere. Sabrın gelişiyor. Yarın atlarını daha erken çıkar.\""),
      loseText: _t("Hoca son hamleyi yapıp tahtayı sana çeviriyor: \"Mat. Şimdi bak: on hamle önce vezirini neden oraya sürdün? Bir dahakine sormadan önce düşün.\"\n\nHamleleri birlikte geri alıyorsunuz. Yenilgi zekâyı değil, sabrı büyütür."),
      resign: _t("Taşları toplarken hoca elini tutuyor: \"Pes etmek kolay. Ama kaybedeceğin oyunu da sonuna kadar oyna; asıl ders oradadır.\"") });
  }
});
// ---------- Baban: ilk gün ikindide bahçede. Yarın yola çıkacağını bilmiyorsun.
const babaHere = () => placeNow("baba") === "bahce" && availableNow("baba") && !fatherAway();
const babaGame = (sc, kind) => async () => {
  const chess = kind === "satranc";
  const res = chess
    ? await playChess({ opp: "baba", oppName: _t("Şehzade Selim"), level: 2, lines: { start: _t("Gel bakalım, aslanım. Beyazlar senin; ama baban kolay yenilmez."), took: _t("Ha! Babanın atını aldın demek."), check: _t("Şah! Kaç bakalım, oğlum.") } })
    : await playMangala({ opp: "baba", oppName: _t("Şehzade Selim"), level: 2, lines: { start: _t("Senin yaşındayken lalamla oynardım. O hep yenerdi. Haydi bakalım."), took: [_t("Aferin! Gözün açık."), _t("Vay, babanı soydun!")], mine: _t("Bunlar babanın."), again: _t("Bir daha bana, oğlum!") } });
  await afterGame(sc, res, { oppName: _t("Baban"), flag: "baba_oyun", busy: chess ? _t("Babanla satranç oynuyorsun") : _t("Babanla mangala oynuyorsun"), who: "baba",
    win: { zeka: .6, cesaret: .3 }, draw: { zeka: .4, sosyal: .2 }, lose: { sabir: .5, sosyal: .2 },
    extra: r => {
      addCounter("baba_oyun_bitti");
      if (r.resigned) { changeRel("baba", "saygi", -3); addCounter("baba_oyun_bitti"); return; }
      if (r.win) { addCounter("baba_oyun_bitti"); changeRel("baba", "saygi", 4); changeRel("baba", "guven", 2); addItibar(1); }
      else changeRel("baba", "sevgi", 3);
      journal(r.win ? _t("İkindide bahçede babanı yendin. \"Murad beni hiç yenemedi,\" dedi.") : _t("İkindide bahçede babanla oynadın. Yenildin ama baban uzun zamandır ilk kez bu kadar güldü."), "olay", ["aile"]);
    },
    fame: "", firstWin: _t("Babanı ilk kez yendin."),
    winText: _t("Baban taşlara bakıp uzun uzun gülüyor, sonra omzuna vuruyor: \"Murad beni hiç yenemedi, biliyor musun?\" Bir an susuyor; gözü uzaklara, İstanbul yoluna gidiyor. \"Aklını sakla, oğlum. Bir gün lazım olacak.\""),
    drawText: _t("Baban taşları karıştırıyor: \"Berabere. Ne sen bana boyun eğdin, ne ben sana. Kardeşler de böyle olmalı.\""),
    loseText: chess ? _t("Baban şahını köşeye sıkıştırıp arkasına yaslanıyor; yüzü gülüyor: \"Mat, aslanım! Acele ettin. Acele etmeyi bırakınca beni yeneceksin.\" Musahipleri alkışlıyor.")
      : _t("Baban son taşı koyup arkasına yaslanıyor; yüzü gülüyor: \"Yenildin ama iyi direndin. Bir gün bu bahçede beni yeneceksin.\" Musahipleri alkışlıyor."),
    resign: _t("Taşları bırakıyorsun. Babanın yüzü soğuyor: \"Selim'in oğlu pes etmez. Bir daha oynarsan sonuna kadar oyna.\"") });
};
sceneExtras.push((sc, place) => {
  if (place !== "bahce" || !babaHere() || counter("baba_oyun_bitti") >= 2) return null;
  const again = counter("baba_oyun_bitti") === 1;   // yenildiysen bir el daha: baban rövanşı sever
  return { text: again ? _t("★ Babanla bir el daha oyna") : _t("★ Babanla oyna"), main: true, reason: _t("Babanın böyle boş bir ikindisi pek olmaz."), fn: () => {
    sc.setText(again ? _t("Baban taşları yeniden diziyor: \"Rövanş mı istiyorsun? Bir el daha; ama bu son, aslanım. Bu ikindi bir daha kolay bulunmaz.\"") : _t("Baban musahiplerinin arasından sana el ediyor: \"Gel, aslanım. Satranç mı, mangala mı?\" Babanın böyle boş bir ikindisi pek olmaz.")); 
    sc.setChoices([{ text: _t("Satranç"), fn: babaGame(sc, "satranc"), main: true }, { text: _t("Mangala"), fn: babaGame(sc, "mangala") }, { text: _t("Geri"), fn: () => sc.menu(), small: true }]);
  } };
});
(hooks.dailyMore = hooks.dailyMore || []).push(
  () => !fatherAway() && counter("baba_oyun_bitti") < 2 && _mod() < 1050 ? { id: "babaoyun", title: _t("Babanla bahçede oyun"), place: "bahce", from: 960, to: 1050 } : null,
  () => !flag("satranc_h") && _mod() < 1080 ? { id: "hocasatranc", title: _t("Hocanla satranç"), place: "kutuphane", from: 930, to: 1080 } : null);
function abdiExtra(sc, place, inMenu) {
  if (place === "kutuphane" && isBetween(780, 1050)) {
    if (hocaHere() && !inMenu) return null;   // hoca da buradaysa "♟ Satranç oyna" altında
    if (flag("satranc_i")) return { text: _t("Abdi Efendi ile satranç"), disabled: true, reason: _t("Bugün bir oyun oynadınız. \"Satranç da kitap gibi, şehzadem; her gün bir sayfa.\"") };
    const lvl = counter("satranc_i_galip") >= 2 ? 2 : 1;
    return { text: _t("Abdi Efendi ile satranç oyna"), fn: async () => {
      const res = await playChess({ opp: "abdi", oppName: _t("Abdi Efendi"), level: lvl, lines: { start: _t("Ceviz tahtayı Halep'ten getirttim, şehzadem. Beyazlar sizin."), took: _t("Hmm… bunu görmemişim."), check: _t("Şah, şehzadem!") } });
      await afterGame(sc, res, { flag: "satranc_i", busy: _t("Satranç tahtasının başındasın"), who: "abdi",
        win: { zeka: .8, sabir: .3 }, draw: { zeka: .5, sabir: .2 }, lose: { sabir: .4 },
        fame: _t("Sarayda Abdi Efendi'yi satrançta yenen şehzade konuşuluyor:"),
        firstWin: _t("Satrançta Abdi Efendi'yi ilk kez yendin."),
        winText: _t("Abdi Efendi şahını yavaşça yatırıyor ve gözlüğünü çıkarıp siliyor: \"Mat. Hocanıza söyleyeyim, şehzadem; aklınız keskinleşmiş.\""),
        drawText: _t("Tahtada iki şah yalnız kalıyor. Abdi Efendi gülümsüyor: \"Barış da bir zaferdir. Hele ki bir şehzade için.\""),
        loseText: _t("Abdi Efendi vezirini son kareye sürüyor: \"Mat. Ama bakın, şu hamlenizde beni çok terlettiniz. Yarın yine gelin.\""),
        resign: _t("Taşları topluyorsun. Abdi Efendi bir şey demiyor; yalnızca şahını kutuya özenle yerleştiriyor: \"Pes etmeyi bilmek de bir hünerdir. Ama her gün değil.\"") });
    } };
  }
  if (place === "bahce" && isBetween(600, 1080)) {
    if (!availableNow("bostanci")) return { text: _t("Yusuf Usta ile mangala"), disabled: true, reason: _t("Bahçıvanlar şu an ortada yok.") };
    if (flag("mangala_i")) return { text: _t("Yusuf Usta ile mangala"), disabled: true, reason: _t("Yusuf Usta işine döndü: \"Bir oyun yeter, şehzadem; güller beni bekler.\"") };
    return { text: _t("Yusuf Usta ile mangala oyna"), fn: async () => {
      meet("bostanci");
      const res = await playMangala({ opp: "bostanci", oppName: _t("Yusuf Usta"), level: counter("mangala_i_galip") >= 2 ? 2 : 1 });
      await afterGame(sc, res, { oppName: _t("Yusuf Usta"), flag: "mangala_i", busy: _t("Mangala taşlarını sayıyorsun"), who: "bostanci",
        win: { zeka: .5, gozlem: .3 }, draw: { zeka: .3, gozlem: .2 }, lose: { sabir: .4, gozlem: .1 },
        fame: _t("Bahçıvanlar şehzadenin mangalada ustalarını yendiğini anlatıyor:"),
        firstWin: _t("Mangalada Yusuf Usta'yı ilk kez yendin."),
        winText: _t("Yusuf Usta hazinesindeki taşları sayıp başını kaşıyor: \"Yenildim, şehzadem. Dedem görse 'taşı sayan değil, kuyuyu gören kazanır' derdi. Siz kuyuyu gördünüz.\""),
        drawText: _t("Taşlar eşit. Yusuf Usta gülüyor: \"Ne siz bana borçlu, ne ben size.\""),
        loseText: _t("Yusuf Usta son taşı hazinesine bırakıyor: \"Kusura bakmayın, şehzadem. Taş eli olan kazanır; sizin eliniz kalemde, benimki toprakta.\""),
        resign: _t("Taşları kuyulara geri dolduruyorsun. Yusuf Usta bir şey demiyor, ama bıyık altından gülüyor.") });
    } };
  }
  return null;
}
sceneExtras.push((sc, place) => abdiExtra(sc, place));
