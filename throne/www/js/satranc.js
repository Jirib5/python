// Satranç: oyma ceviz tahta, bugünkü kurallar (rok, geçerken alma, iki kare piyon). Beyazlar (fildişi) senin, siyahlar (abanoz) rakibin.
// Şah çekilince telefon titrer, tahta sarsılır, şah kırmızı yanar. Oynamayan taş nedenini söyler.
// Sonuç bir Promise ile döner: { win, draw, resigned, moves }.
import { _t, isEN } from "./i18n.js";
import { hooks } from "./state.js";
import { esc } from "./util.js";
import { overlay, resultLine, parla } from "./masa.js";
import { titre } from "./titresim.js";
import { azHareket } from "./canli.js";
import { sfx } from "./audio.js";

// Taşlar ilk bakışta ayrılsın: vezir beş uçlu geniş taç ve firuze kuşak; şah geniş omuz, kırmızı kuşak, tepede altın hilal.
const BASE = '<path d="M9 37h22v-3.5c0-1.4-1.2-2.5-2.6-2.5H11.6C10.2 31 9 32.1 9 33.5z"/>';
export const PIECE = {
  p: BASE + '<path d="M14 31c1-5 2.5-8 3.4-10h5.2c.9 2 2.4 5 3.4 10z"/><circle cx="20" cy="16.5" r="4.6"/><path d="M16.2 13.6c.4-3.6 1.8-6 3.8-7.6 2 1.6 3.4 4 3.8 7.6z"/>',
  r: BASE + '<path d="M13 31l1-15h12l1 15z"/><path d="M11.5 16.5V9.5h3.4v2.6h3.4V9.5h3.4v2.6h3.4V9.5h3.4v7z"/><path class="ln" d="M18 31v-5a2 2 0 0 1 4 0v5M14.5 19.5h11"/>',
  n: BASE + '<path d="M12 31c.6-4.8 3-7.4 5.6-9.4-2.6.4-4.8 1.6-6.6 2.6-1.4-1.6-1.2-3.6.4-5.4l6.4-7.2c.6-2.2 2-3.6 3.6-4.2l.6 2.6c4.4 1.6 7.4 6.6 7 12.6L28 31z"/><circle class="ey" cx="18.6" cy="13.6" r="1.1"/><path class="ln" d="M22.4 8.6c2.4 1.6 4 4.2 4.4 7.6"/>',
  b: BASE + '<path d="M11.5 31c.4-5.6 2.6-9.6 8.5-10.4 5.9.8 8.1 4.8 8.5 10.4z"/><circle cx="20" cy="15.5" r="6.4"/><path d="M13.6 12.6c-3.8-.4-5.6 2-5 5.4.4 2.4 2.6 3.2 5 2.2M26.4 12.6c3.8-.4 5.6 2 5 5.4-.4 2.4-2.6 3.2-5 2.2"/><path d="M18.4 19.6c-.4 3.4.4 6 3 7.4 1.2.6 2.4-.2 2-1.4-1.6-1-2.2-3.2-1.8-6z"/><path class="ln" d="M17 19.4l-2.6 2.8M23 19.4l2.6 2.8"/><circle class="ey" cx="17.6" cy="14.8" r=".9"/><circle class="ey" cx="22.4" cy="14.8" r=".9"/>',
  q: BASE + '<path class="fz" d="M11 31l-.5-3.6c6-2 13-2 19 0L29 31z"/><path d="M10.6 27.6L5.4 12.6l7.4 8.2-.6-13 5.6 11.4L20 5.6l2.2 13.6 5.6-11.4-.6 13 7.4-8.2-5.2 15c-6-2-12.8-2-18.8 0z"/><circle class="gd" cx="5" cy="11.4" r="2"/><circle class="gd" cx="12" cy="6.4" r="2"/><circle class="gd" cx="20" cy="4" r="2.2"/><circle class="gd" cx="28" cy="6.4" r="2"/><circle class="gd" cx="35" cy="11.4" r="2"/>',
  k: BASE + '<g transform="translate(1.2 2.22) scale(.94)"><path d="M12 31C10 27.8 7 25 7 21.2c0-3.8 3-6 6.2-6 3 0 5.4 1.6 6.8 4.2 1.4-2.6 3.8-4.2 6.8-4.2 3.2 0 6.2 2.2 6.2 6 0 3.8-3 6.6-5 9.8z"/><path class="al" d="M12 31l-1.5-2.9c6-1.5 13-1.5 19 0L28 31z"/><path d="M14.2 16.2C13.2 11.6 16 8.6 20 8.6s6.8 3 5.8 7.6c-1.6 1-3.6 1.8-5.8 3.2-2.2-1.4-4.2-2.2-5.8-3.2z"/><path class="al" d="M14.1 14.7c3.8-1.3 8-1.3 11.8 0l-.3 2.2c-3.6-1.2-7.6-1.2-11.2 0z"/><path class="gd" d="M22.6-.2a4.9 4.9 0 1 0 .3 7.7 3.9 3.9 0 1 1-.3-7.7z"/><path class="gd" d="M19.3 7.4h1.4v2h-1.4z"/></g>',
};
const pieceSvg = c => `<svg class="pc ${isW(c) ? "w" : "k"} p-${c.toLowerCase()}" viewBox="0 0 40 40" aria-hidden="true">${PIECE[c.toLowerCase()]}</svg>`;
// Taş adları iki dilde satranç adlarıyla (sözlükteki "Kale" kelimesi hisar demek, o yüzden burada)
const AD = isEN ? { k: "King", q: "Queen (the vizier)", r: "Rook", b: "Bishop (the elephant)", n: "Knight", p: "Pawn" } : { k: "Şah", q: "Vezir", r: "Kale", b: "Fil", n: "At", p: "Piyon" };
const YOL = {
  k: _t("her yöne bir kare gider. Onu kaybeden oyunu kaybeder."),
  q: _t("düz ve çapraz, istediği kadar gider. En güçlü taş odur."),
  r: _t("düz gider: ileri, geri, sağa, sola. Taşların üstünden atlayamaz."),
  b: _t("yalnız çapraz gider, istediği kadar. Taşların üstünden atlayamaz."),
  n: _t("L çizer: iki kare düz, bir kare yana. Taşların üstünden atlar."),
  p: _t("ileri bir kare, ilk hamlede iki kare gider. Çaprazdan alır, geri dönmez."),
};
const VAL = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };
const START = "rnbqkbnrpppppppp" + ".".repeat(32) + "PPPPPPPPRNBQKBNR";
const isW = c => !!c && c !== "." && c === c.toUpperCase();
const side = c => !c || c === "." ? 0 : isW(c) ? 1 : -1;
// b[64]: rok hakları ("KQkq"), b[65]: geçerken alınabilecek kare (yoksa "-")

export function pseudo(b, who, noCastle) {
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
export function apply(b, [from, to]) {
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
export const inCheck = (b, who) => attacked(b, kingSq(b, who), -who);
export const legal = (b, who) => pseudo(b, who).filter(m => !inCheck(apply(b, m), who));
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

// ============================================================ pencere
const SIRA = ["k", "q", "r", "b", "n", "p"];
const taslar = b => b.slice(0, 64).filter(c => c !== ".");
// Tahtadan eksilen taşlar: baştaki takımdan kalanı çıkar (vezire çıkan piyon alınmış sayılmaz)
function alinan(b, beyaz) {
  const kac = {}; for (const c of taslar(b)) if (isW(c) === beyaz) { const t = c.toLowerCase(); kac[t] = (kac[t] || 0) + 1; }
  const bas = { q: 1, r: 2, b: 2, n: 2, p: 8 }, out = []; let fazla = 0;
  for (const t of ["q", "r", "b", "n"]) { const d = bas[t] - (kac[t] || 0); if (d < 0) fazla -= d; for (let i = 0; i < d; i++) out.push(t); }
  for (let i = 0; i < bas.p - (kac.p || 0) - fazla; i++) out.push("p");
  return out;
}
export function playChess({ opp = "abdi", oppName = _t("Abdi Efendi"), level = 2, lines = {}, konum = null } = {}) {
  const ui = overlay("chess", opp, oppName, _t("Satranç"));
  let b = (konum || START).split("").concat(konum ? "" : "KQkq", "-"), sel = -1, moves = 0, last = null, over = false, think = false, tut = null, vurT = 0, yatan = -1;
  const L = { start: _t("Buyurun, şehzadem. Beyazlar sizin; ilk hamle de sizden."), check: _t("Şah!"), took: _t("Hmm. Bu taşı vermemeliydim."), win: _t("Şah mat. Bugün akıl benden yanaydı."), lose: _t("Şah mat… Tebrik ederim, şehzadem."), ...lines };
  // Kareler bir kez kurulur, sonra yalnız değişen kare yenilenir: parmağın altındaki kare silinirse bazı telefonlar dokunuşu düşürüyordu
  const fl = "abcdefgh".split("").map(x => `<i>${x}</i>`).join(""), rk = [8, 7, 6, 5, 4, 3, 2, 1].map(x => `<i>${x}</i>`).join("");
  let h = ""; for (let i = 0; i < 64; i++) h += `<button type="button" data-sq="${i}"></button>`;
  ui.board.innerHTML = `<div class="cbf"><div class="cbr">${rk}</div><div class="cb">${h}<svg class="cok" viewBox="0 0 80 80" aria-hidden="true"></svg></div><div class="cbl">${fl}</div><div class="sahb" hidden aria-live="assertive"></div></div>`;
  const cb = ui.board.querySelector(".cb"), kr = [...cb.querySelectorAll("[data-sq]")], ok = cb.querySelector(".cok"), bant = ui.board.querySelector(".sahb"), cizili = new Array(64).fill("");
  const al = document.createElement("div"); al.className = "bcap"; ui.head.after(al);
  const bil = document.createElement("button"); bil.type = "button"; bil.className = "b s bbil"; bil.textContent = _t("Taşları tanı"); ui.foot.querySelector(".bquit").before(bil);

  return new Promise(resolve => {
    const end = res => {
      if (over) return; over = true; birak(); clearTimeout(vurT); sel = -1; if (!res.resigned && !res.draw) yatan = kingSq(b, res.win ? -1 : 1); render();   // mat olan şah devrilir
      ui.status(resultLine(res));
      const mat = !res.resigned && !res.draw;
      if (mat) { banner(_t("ŞAH MAT"), res.win ? _t("Kazandın!") : _t("Kaybettin."), res.win ? "iyi" : "kotu", 2500); hooks.sound(res.win ? "satkazan" : "satkaybet"); if (!res.win) titre([200, 90, 200, 90, 420]); ui.say(res.win ? L.lose : L.win, res.win ? "saskin" : "gururlu"); }
      setTimeout(() => { ui.close(); resolve({ ...res, moves }); }, res.resigned ? 0 : 2800);
    };
    ui.onQuit(() => end({ win: false, resigned: true }), true);
    const hedefler = i => legal(b, 1).filter(m => m[0] === i).map(m => m[1]);
    const cekenler = who => { const k = kingSq(b, who); return pseudo(b, -who, true).filter(m => m[1] === k).map(m => m[0]); };

    function render() {
      const tg = sel >= 0 ? hedefler(sel) : [], tehdit = !over && inCheck(b, 1), bs = !over && inCheck(b, -1), ck = tehdit ? cekenler(1) : [];
      const oynar = tehdit && !think ? new Set(legal(b, 1).map(m => m[0])) : null;
      for (let i = 0; i < 64; i++) {
        const c = b[i], dark = ((i >> 3) + (i & 7)) % 2 === 1, e = kr[i];
        e.className = ["sq", dark ? "d" : "l", i === sel ? "sel" : "", tg.includes(i) ? (c !== "." ? "cap" : "tgt") : "", last && (last[0] === i || last[1] === i) ? "last" : "",
          tehdit && c === "K" ? "sah" : "", bs && c === "k" ? "sahli" : "", ck.includes(i) ? "ceken" : "", oynar && oynar.has(i) && sel < 0 ? "kurtar" : "", tut && tut.golge && tut.from === i ? "lift" : "", yatan === i ? "mat" : ""].filter(Boolean).join(" ");
        if (cizili[i] !== c) { cizili[i] = c; e.innerHTML = c !== "." ? pieceSvg(c) : ""; e.setAttribute("aria-label", "abcdefgh"[i & 7] + (8 - (i >> 3)) + (c !== "." ? " " + AD[c.toLowerCase()] : "")); }
      }
      // şahı tehdit eden taştan şaha uzanan kırmızı çizgi
      const xy = i => [(i & 7) * 10 + 5, (i >> 3) * 10 + 5];
      ok.innerHTML = tehdit ? ck.map(i => { const [x1, y1] = xy(i), [x2, y2] = xy(kingSq(b, 1)); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join("") : "";
      const s = (l, bz) => l.map(t => pieceSvg(bz ? t.toUpperCase() : t)).join("");
      const a1 = alinan(b, false), a2 = alinan(b, true), k = a1.join("") + "|" + a2.join("");
      if (al.dataset.k !== k) { al.dataset.k = k; al.innerHTML = (a1.length ? `<div class="aldi"><small>${_t("Aldıkların")}</small><span>${s(a1, false)}</span></div>` : "") + (a2.length ? `<div class="verdi"><small>${_t("Kaybettiklerin")}</small><span>${s(a2, true)}</span></div>` : ""); }
    }
    function banner(buyuk, kucuk, tur, ms) {
      bant.className = "sahb " + tur; bant.innerHTML = `<b>${esc(buyuk)}</b>${kucuk ? `<span>${esc(kucuk)}</span>` : ""}`; bant.hidden = false; void bant.offsetWidth; bant.classList.add("gel");
      clearTimeout(bant._t); bant._t = setTimeout(() => { bant.hidden = true; }, ms);
    }
    // Taş kayarak gider, at ise zıplar: rakibin ne oynadığı görülsün
    function kaydir([f, t]) {
      const svg = kr[t].firstElementChild; if (!svg || !svg.animate || azHareket()) return;
      const a = kr[f].getBoundingClientRect(), z = kr[t].getBoundingClientRect(), dx = a.left - z.left, dy = a.top - z.top, at = b[t].toLowerCase() === "n"; kr[t].classList.add("mv");
      const an = svg.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx / 2}px, ${dy / 2 - z.width * (at ? .85 : .1)}px) scale(${at ? 1.24 : 1.05})` }, { transform: "none" }], { duration: at ? 320 : 240, easing: "ease-in-out" });
      an.onfinish = an.oncancel = () => kr[t].classList.remove("mv");
    }
    // Alınan taş savrulup havalanır, tahtanın kenarındaki yerine düşer
    function savur(tas, kare) {
      const kap = al.querySelector(isW(tas) ? ".verdi" : ".aldi"), yer = kap && [...kap.querySelectorAll(".p-" + tas.toLowerCase())].pop(); if (!yer || !yer.animate || azHareket()) return;
      const z = kr[kare].getBoundingClientRect(), h = yer.getBoundingClientRect(), k = document.createElement("div"), dx = h.left + h.width / 2 - z.left - z.width / 2, dy = h.top + h.height / 2 - z.top - z.height / 2, o = h.width / z.width, y = dx < 0 ? -1 : 1;
      k.className = "savruk"; k.innerHTML = pieceSvg(tas); k.style.cssText = `left:${z.left}px;top:${z.top}px;width:${z.width}px;height:${z.height}px`; document.body.appendChild(k); yer.style.opacity = 0;
      const an = k.animate([{ transform: "none" }, { transform: `translate(${dx * .3 + y * z.width * .3}px, ${dy * .3 - z.width * 1.1}px) rotate(${y * 140}deg) scale(1.15)`, offset: .45 }, { transform: `translate(${dx}px, ${dy}px) rotate(${y * 360}deg) scale(${o})` }], { duration: 600, delay: 130, easing: "ease-in-out", fill: "both" });
      an.onfinish = an.oncancel = () => { k.remove(); yer.style.opacity = ""; };
    }
    // vezir ya da kale düşerse tahtanın üstünde yazar
    const buyuk = (tas, kare, ben) => { const t = tas.toLowerCase(); if ((t !== "q" && t !== "r") || over || inCheck(b, ben ? -1 : 1)) return; parla(kr[kare], t === "q" ? _t("Vezir düştü!") : _t("Kale düştü!"), !ben); if (ben) sfx("altin"); };
    // hamlede alınan taş ve durduğu kare (geçerken almada piyon yandadır)
    const kurban = (n, [f, t]) => n[t] !== "." ? [n[t], t] : n[f].toLowerCase() === "p" && (f & 7) !== (t & 7) ? [n[(f & ~7) | (t & 7)], (f & ~7) | (t & 7)] : null;
    const sars = (el, ad) => { el.classList.remove(ad); void el.offsetWidth; el.classList.add(ad); };

    function after(who) {
      const ms = legal(b, -who);
      if (!ms.length) return end(inCheck(b, -who) ? { win: who === 1 } : { draw: true });
      // yalnız iki şah kaldıysa kimse mat edemez: berabere
      if (b.slice(0, 64).every(c => c === "." || c.toLowerCase() === "k")) return end({ draw: true });
      if (moves >= 200) return end({ draw: true });
      if (!inCheck(b, -who)) return;
      if (who === 1) { banner(_t("Şah!"), _t("Rakibin şahını tehdit ediyorsun."), "iyi", 1100); hooks.sound("sahver"); ui.say(_t("Ah… şahım!"), "endiseli"); return; }
      // sana şah çekildi: titreşim, sarsıntı, büyük yazı, kırmızı yanan şah ve ayrı bir ses
      titre([130, 70, 130, 70, 260]); hooks.sound("sahcek"); sars(cb.parentNode, "sars");
      banner(_t("ŞAH!"), _t("Şahın tehdit altında"), "kotu", 1700);
      ui.say(L.check, "gururlu"); ui.status(_t("Şahın tehdit altında! Yalnız onu kurtaran hamle oynanır: parlayan taşlardan birini seç."), true);
    }
    function oppMove() {
      think = true; ui.status(_t("Rakip düşünüyor…"));
      setTimeout(() => {
        if (over) return; bant.hidden = true;   // bizim "Şah!" yazımız rakibin hamlesinin üstünde kalmasın
        const m = bestMove(b, level);
        if (!m) return end({ draw: true });
        const kb = kurban(b, m), cap = !!kb, rok = b[m[0]] === "k" && Math.abs(m[1] - m[0]) === 2, cik = b[m[0]] === "p" && m[1] >> 3 === 7;
        b = apply(b, m); last = m; moves++; hooks.sound(rok ? "rok" : cap ? "wood2" : "wood");
        if (cap) ui.say([_t("Affedersiniz, bunu alıyorum."), _t("Bir taş eksildi, şehzadem."), _t("Dikkat!")][moves % 3], "gururlu");
        else if (cik) ui.say(_t("Piyonum vezir oldu!"), "gururlu");
        think = false; if (sel >= 0 && side(b[sel]) !== 1) sel = -1;
        ui.status(_t("Sıra sende.")); render(); kaydir(m); if (kb) savur(...kb); after(-1); if (kb) buyuk(...kb, false); render();
        if (!over && sel >= 0) anlat(sel);
      }, 550);
    }
    function oyna(i) {
      const m = legal(b, 1).find(x => x[0] === sel && x[1] === i);
      if (!m || think || over) return false;
      const surukle = tut && tut.golge, kb = kurban(b, m), cap = !!kb, rok = b[sel] === "K" && Math.abs(i - sel) === 2, cik = b[sel] === "P" && i < 8;
      b = apply(b, m); last = m; sel = -1; moves++; ui.kes(); hooks.sound(rok ? "rok" : cap ? "wood2" : "wood");
      birak(); if (cap) ui.say(L.took, "endiseli"); else if (cik) banner(_t("Vezir!"), _t("Piyonun sona vardı, vezir oldu."), "iyi", 1400);
      render(); if (!surukle) kaydir(m); if (kb) savur(...kb); after(1); if (kb) buyuk(...kb, true); if (!over) oppMove(); render(); return true;
    }

    // ---------- neden oynamıyor? Söylenmezse oyuncu taşın takıldığını sanıyor
    function neden(from, to) {
      const t = b[from].toLowerCase(), aday = pseudo(b, 1).filter(m => m[0] === from);
      if (inCheck(b, 1)) return _t("Şahın tehdit altında: bu hamle onu kurtarmıyor.");
      if (to < 0 ? aday.length : aday.some(m => m[1] === to)) return t === "k" ? _t("Şah tehdit altındaki kareye basamaz.") : _t("Bu taş şahını koruyor: oynarsa şahın açıkta kalır.");
      if (to < 0) return _t`${AD[t]} şimdi oynayamaz: yolu kapalı.`;
      return AD[t] + ": " + YOL[t];
    }
    function anlat(i) {
      const t = b[i].toLowerCase(); if (think) return ui.status(_t("Rakip düşünüyor…"));
      if (!hedefler(i).length) { ui.status(neden(i, -1), true); hooks.sound("olmaz"); sars(kr[i], "titrek"); return; }
      ui.status((inCheck(b, 1) ? _t("Şahını kurtar: ") : "") + AD[t] + ": " + YOL[t]);
    }

    // ---------- dokunma: dokun-dokun ya da sürükle-bırak
    // Sürüklenen taş parmağın üstünde durur. Bırakılacak kare parmağa değil, taşın göründüğü yere en yakın geçerli karedir ve sürüklerken yanar.
    const olcu = () => { const r = cb.getBoundingClientRect(); return { x: r.left, y: r.top, s: r.width / 8 }; };
    const kareAt = (x, y) => { const o = olcu(), f = Math.floor((x - o.x) / o.s), r = Math.floor((y - o.y) / o.s); return f >= 0 && f < 8 && r >= 0 && r < 8 ? r * 8 + f : -1; };
    function enYakin(x, y, liste, pay) {
      const o = olcu(); let en = -1, ed = pay * o.s;
      for (const i of liste) { const d = Math.hypot(o.x + ((i & 7) + 0.5) * o.s - x, o.y + ((i >> 3) + 0.5) * o.s - y); if (d < ed) { ed = d; en = i; } }
      return en;
    }
    const KALK = 0.55;   // taş parmağın ne kadar üstünde (kare)
    // parmak kıl payı yandaki kareye düşerse (şah çekilince tahta da sarsılır) en yakın kendi taşın sayılır
    const kendi = (e, pay) => e.pointerType === "mouse" ? -1 : enYakin(e.clientX, e.clientY, kr.map((_, i) => i).filter(i => side(b[i]) === 1), pay);
    function hedefBul(x, y) { const o = olcu(), ay = y - (tut.fare ? 0 : 0.35) * o.s, l = hedefler(tut.from), en = enYakin(x, ay, [...l, tut.from], 0.85); return en === tut.from ? -1 : en; }
    function birak() { if (!tut) return; if (tut.golge) tut.golge.remove(); if (tut.yan >= 0) kr[tut.yan].classList.remove("ustu"); tut = null; }
    function tasi(e) {
      const o = olcu();
      if (!tut.golge) {
        if (Math.hypot(e.clientX - tut.x, e.clientY - tut.y) < (tut.fare ? 4 : 7)) return;
        const svg = kr[tut.from].firstElementChild; if (!svg) return;
        tut.golge = svg.cloneNode(true); tut.golge.classList.add("drag"); tut.golge.style.width = tut.golge.style.height = o.s * 1.25 + "px"; document.body.appendChild(tut.golge); kr[tut.from].classList.add("lift");
      }
      tut.golge.style.left = e.clientX + "px"; tut.golge.style.top = e.clientY - (tut.fare ? 0 : KALK * o.s) + "px";
      const y = think ? -1 : hedefBul(e.clientX, e.clientY);
      if (y !== tut.yan) { if (tut.yan >= 0) kr[tut.yan].classList.remove("ustu"); tut.yan = y; if (y >= 0) kr[y].classList.add("ustu"); }
    }
    cb.addEventListener("pointerdown", e => {
      if (over || (e.pointerType === "mouse" && e.button)) return;
      if (tut) { if (!e.isPrimary) return; birak(); }   // ikinci parmak sayılmaz; kalktığı haber verilmeyen eski parmak tahtayı kilitlemesin
      let i = kareAt(e.clientX, e.clientY); if (i < 0) return;
      e.preventDefault();
      if (sel >= 0 && sel !== i && side(b[i]) !== 1) {
        if (think) return ui.status(_t("Rakip düşünüyor…"), true);
        const l = hedefler(sel); if (!l.includes(i)) { const y = enYakin(e.clientX, e.clientY, l, 0.72); if (y >= 0) i = y; }   // kare sınırına basan parmak
        if (oyna(i)) return;
        const k = kendi(e, 0.7); if (k < 0 || k === sel) { ui.status(neden(sel, i), true); hooks.sound("olmaz"); sars(kr[sel], "titrek"); return; }
        i = k;
      }
      if (side(b[i]) !== 1) { const k = kendi(e, 0.8); if (k >= 0) i = k; else { if (b[i] !== ".") ui.status(_t("Bu taş rakibin. Beyazlar senin."), true); return; } }
      const once = sel === i; sel = i; hooks.sound("pick"); render(); anlat(i);
      tut = { from: i, id: e.pointerId, x: e.clientX, y: e.clientY, fare: e.pointerType === "mouse", golge: null, yan: -1, once };
      try { cb.setPointerCapture(e.pointerId); } catch (_) { /* yapay olay */ }
    });
    cb.addEventListener("pointermove", e => { if (tut && e.pointerId === tut.id) tasi(e); });
    const bitir = (e, iptal) => {
      if (!tut || e.pointerId !== tut.id) return;
      const { from, golge, once } = tut;
      if (!golge) { birak(); if (once && !iptal) { sel = -1; ui.status(_t("Sıra sende.")); } render(); return; }   // seçili taşa ikinci dokunuş seçimi bırakır
      const y = iptal || think ? -1 : hedefBul(e.clientX, e.clientY);
      if (y >= 0 && oyna(y)) return;
      const nere = kareAt(e.clientX, e.clientY - KALK * 0.5 * olcu().s); birak(); render();
      if (think) ui.status(_t("Rakip düşünüyor…"), true);
      else if (!iptal && nere >= 0 && nere !== from) { ui.status(neden(from, nere), true); hooks.sound("olmaz"); sars(kr[from], "titrek"); }
    };
    cb.addEventListener("pointerup", e => bitir(e, false));
    cb.addEventListener("pointercancel", e => bitir(e, true));
    // klavye ve ekran okuyucu: Enter ile seç, Enter ile bırak
    cb.addEventListener("click", e => { const t = e.target.closest("[data-sq]"); if (!t || e.detail !== 0 || over || think) return; const i = +t.dataset.sq; if (sel >= 0 && sel !== i && oyna(i)) return; if (side(b[i]) === 1) { sel = i; render(); anlat(i); } });

    // ---------- taşları tanı: hangi taş hangisi, nasıl gider
    bil.onclick = () => {
      hooks.sound("page"); const e = ui.board.querySelector(".sbil"); if (e) { e.remove(); return; }
      const p = document.createElement("div"); p.className = "sbil"; p.innerHTML = SIRA.map(t => `<div>${pieceSvg(t.toUpperCase())}<p><b>${AD[t]}</b> ${YOL[t]}</p></div>`).join("") + `<button type="button" class="b s">${_t("Kapat")}</button>`;
      ui.board.appendChild(p); p.querySelector("button").onclick = () => p.remove();
    };
    ui.say(L.start);
    ui.status(_t("Taşına dokun ya da sürükle: gidebileceği kareler parlar. Şahı mat eden kazanır."));
    render(); if (inCheck(b, 1)) after(-1);
    if (typeof window !== "undefined") window.__chess = { get b() { return b; }, get think() { return think; }, get sel() { return sel; }, legal: () => legal(b, 1), move: (f, t) => { sel = f; return oyna(t); }, end, koy: x => { b = x.split("").concat("", "-"); last = null; sel = -1; render(); }, rakip: m => { b = apply(b, m); last = m; render(); after(-1); render(); } };
  }).then(r => { if (typeof window !== "undefined") window.__chess = null; return r; });
}
