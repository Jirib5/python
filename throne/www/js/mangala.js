// Mangala (1.79): taşlar tek tek uçup kuyulara düşer, her düşüşte kuyunun sayısı ve sesi birlikte değişir.
// Kuyular: 0–5 senin, 6 senin hazinen; 7–12 rakibin, 13 rakibin hazinesi. Saat yönünün tersine dağıtılır.
import { _t } from "./i18n.js";
import { overlay, resultLine } from "./masa.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket } from "./canli.js";
import { esc } from "./util.js";

const EV = [0, 1, 2, 3, 4, 5], EL = [7, 8, 9, 10, 11, 12];
// Bir hamle: yeni taş sayıları ve taşların sırayla düştüğü kuyular (yol)
export function sow(p, i, who) {
  const a = p.slice(), mine = who === 1 ? 6 : 13, theirs = who === 1 ? 13 : 6, yol = [];
  let n = a[i], j = i; a[i] = 0;
  if (n === 1) { j = (i + 1) % 14; a[j]++; yol.push(j); }
  else { a[i] = 1; yol.push(i); n--; while (n > 0) { j = (j + 1) % 14; if (j === theirs) continue; a[j]++; yol.push(j); n--; } }
  const again = j === mine, own = k => who === 1 ? k <= 5 : k >= 7 && k <= 12; let cap = 0, at = -1, how = ""; const alinan = [];
  if (!again && !own(j) && j !== theirs && a[j] % 2 === 0) { cap = a[j]; at = j; how = "cift"; a[mine] += a[j]; a[j] = 0; alinan.push(j); }
  else if (!again && own(j) && a[j] === 1) { const o = 12 - j; if (a[o] > 0) { cap = a[o] + 1; at = o; how = "bos"; a[mine] += a[o] + 1; a[o] = 0; a[j] = 0; alinan.push(j, o); } }
  // oyun sonu: bir taraf boşaldıysa oyun biter; oyunu bitiren (bu hamleyi yapan) tahtada kalan bütün taşları alır
  const done = EV.every(k => !a[k]) || EL.every(k => !a[k]), kalan = [];
  if (done) for (const k of [...EV, ...EL]) if (a[k]) { kalan.push(k); a[mine] += a[k]; a[k] = 0; }
  return { p: a, again: again && !done, cap, done, at, how, yol, alinan, kalan, son: j };
}
function mangalaAI(p, level) {
  let best = null, bs = -1e9;
  for (const i of EL) {
    if (!p[i]) continue;
    const r = sow(p, i, -1);
    let s = r.p[13] - r.p[6] + (r.again ? 2.5 : 0);
    if (level >= 2 && !r.done && !r.again) { let worst = 0; for (const k of EV) if (r.p[k]) { const q = sow(r.p, k, 1); worst = Math.max(worst, q.p[6] - r.p[6] + (q.again ? 2 : 0)); } s -= worst * 0.8; }
    s += Math.random() * (level >= 2 ? 0.6 : 2);
    if (s > bs) { bs = s; best = i; }
  }
  return best;
}
const RENK = [["#f4ead2", "#b9a680"], ["#cfdbe4", "#7d92a4"], ["#e6b48c", "#96603c"], ["#bfd0a8", "#718656"], ["#d8d2e2", "#8d84a4"], ["#e9d08a", "#a08030"], ["#c98f86", "#7a4038"], ["#aeb6b4", "#626b6a"]];
// Kurallar resimle: her kartta küçük bir tahta. Kuyular 0-3 alt sıra (senin), 4-7 üst sıra (rakip), sağdaki uzun kuyu hazine.
const TAS = [[0, 0], [-4.6, -3], [4.6, 2.6], [-3.4, 4.6], [3.8, -4.6]];
const kucuk = (n, son, ek = "", parla = -1) => {
  const yer = k => k === 8 ? [111, 32] : [15 + (k % 4) * 24, k < 4 ? 46 : 18];
  const kuyu = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const [x, y] = yer(k); return `<circle cx="${x}" cy="${y}" r="10.4" fill="${k < 4 ? "#6d3f1e" : "#4c2a16"}" stroke="${parla === k ? "#ffd76a" : "#2e180c"}" stroke-width="${parla === k ? 2.4 : 1.2}"/>`; }).join("") + `<rect x="101" y="8" width="20" height="48" rx="10" fill="#7a1f2b" stroke="${parla === 8 ? "#ffd76a" : "#2e180c"}" stroke-width="${parla === 8 ? 2.4 : 1.2}"/>`;
  const tas = n.map((m, k) => { const [x, y] = yer(k); return Array.from({ length: m }, (_, i) => `<circle cx="${x + TAS[i % 5][0]}" cy="${y + TAS[i % 5][1] + (k === 8 ? (i - m / 2) * 5 : 0)}" r="3.2" fill="${RENK[(i + k) % RENK.length][0]}" stroke="${RENK[(i + k) % RENK.length][1]}" stroke-width=".8"/>`).join(""); }).join("");
  const ss = son == null ? "" : (([x, y]) => `<circle class="mkr-son" cx="${x}" cy="${y}" r="4" fill="#ffd76a" stroke="#8a5a10"/>`)(yer(son));
  return `<svg viewBox="0 0 126 64" aria-hidden="true"><rect x="1" y="1" width="124" height="62" rx="12" fill="#a8713c" stroke="#5a3214" stroke-width="1.6"/>${kuyu}${tas}${ek}${ss}</svg>`;
};
const ok = d => `<path d="${d}" fill="none" stroke="#ffe9b0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 3.4"/>`;
const kural = () => `<h3>${_t("Mangala nasıl oynanır?")}</h3><ul class="mkr">${[
  [kucuk([0, 1, 1, 1, 2, 1, 3, 2, 0], null, ok("M15 38C24 24 52 24 63 38M39 38C52 26 76 26 87 38"), 0), _t("Bir kuyuna dokun, taşlar <b>tek tek</b> dağılır")],
  [kucuk([1, 0, 2, 1, 2, 1, 2, 1, 2], 8, ok("M63 38C72 26 92 24 105 30"), 8), _t("Son taş <b>hazinende</b>: bir daha oyna")],
  [kucuk([1, 2, 0, 1, 1, 2, 3, 2, 1], 6, ok("M72 22C84 34 92 34 101 33"), 6), _t("Rakipte sayı <b>çift</b> oldu: hepsi senin")],
  [kucuk([1, 0, 1, 2, 2, 4, 1, 2, 1], 1, ok("M39 28V37M48 20C70 32 88 34 101 34"), 5), _t("Son taş <b>boş</b> kuyunda: karşıdakini de al")],
  [kucuk([0, 0, 0, 0, 1, 1, 0, 1, 5], null, "", 8), _t("Kuyular bitince <b>taşı çok olan</b> kazanır")],
].map(([r, t]) => `<li>${r}<span>${t}</span></li>`).join("")}</ul>`;

export function playMangala({ opp = "bostanci", oppName = _t("Yusuf Usta"), level = 1, lines = {} } = {}) {
  const ui = overlay("mangala", opp, oppName, _t("Mangala"));
  let p = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], turn = 1, over = false, think = true, moves = 0, hiz = 1, raf = 0, bas = -1;
  const L = { start: _t("Taşlar kırk sekiz, şehzadem. Benim dedem bu tahtayı ceviz kütüğünden oymuş. Buyurun."), took: [_t("Vay! Kaptınız."), _t("Gözünüz keskin, şehzadem.")], mine: _t("Bunları ben alayım."), again: _t("Bir daha bana!"), ...lines };
  const gor = p.slice(), icinde = p.map(() => []), T = [], az = azHareket();   // gor: ekranda yazan sayılar; icinde: hangi kuyuda hangi taşlar var
  ui.board.innerHTML = `<div class="mb"><div class="mb-t"></div>${p.map((_, k) => k === 6 || k === 13 ? `<div class="mk haz${k === 6 ? " ben" : ""}" data-k="${k}"></div>` : `<button type="button" class="mk${k < 6 ? " ben" : ""}" data-pit="${k}" data-k="${k}"${k < 6 ? "" : " tabindex=\"-1\""}></button>`).join("")}<div class="mb-s"></div>${p.map((_, k) => `<b class="mb-n${k === 6 || k === 13 ? " haz" : ""}" data-n="${k}"></b>`).join("")}<span class="mb-ad sen">${_t("Sen")}</span><span class="mb-ad on">${esc(oppName)}</span><div class="sahb mbb" hidden></div></div>`;
  const kb = document.createElement("button"); kb.type = "button"; kb.className = "b s bbil"; kb.textContent = _t("Kurallar"); ui.foot.insertBefore(kb, ui.foot.querySelector(".bquit"));
  const sb = document.createElement("div"); sb.className = "sbil mkur"; sb.hidden = true; sb.innerHTML = kural() + `<button type="button" class="b main">${_t("Anladım")}</button>`; ui.ov.querySelector(".bpanel").appendChild(sb);
  kb.onclick = () => { sb.hidden = !sb.hidden; }; sb.querySelector("button").onclick = () => { sb.hidden = true; };
  const mb = ui.board.querySelector(".mb"), kat = mb.querySelector(".mb-s"), kuyu = p.map((_, k) => mb.querySelector(`[data-k="${k}"]`)), sayi = p.map((_, k) => mb.querySelector(`[data-n="${k}"]`)), ban = mb.querySelector(".mbb");
  // ---------- yerleşim: geniş ekranda yatay, dik telefonda dikey tahta (senin kuyuların solda, hazinen altta)
  let G = null;
  const olcule = () => {
    const kap = ui.board, W = kap.clientWidth, dar = innerWidth < innerHeight && innerWidth < 620, H = dar ? Math.max(330, innerHeight - (kap.getBoundingClientRect().top - ui.ov.querySelector(".bpanel").getBoundingClientRect().top) - 118) : Math.max(150, Math.min(innerHeight - 40, 460));
    let c, w, h; const M = [];
    if (dar) { c = Math.min((H - 40) / 8.35, (W - 34) / 2.7, 92); w = Math.min(W, c * 2.7 + 34); h = c * 8.35 + 26; const x1 = w / 2 - c * .68, x2 = w / 2 + c * .68, y0 = 13 + c * 1.62; for (const k of EV) M[k] = [x1, y0 + k * c * 1.02]; for (const k of EL) M[k] = [x2, y0 + (12 - k) * c * 1.02]; M[13] = [w / 2, 13 + c * .56, c * 2.36, c * 1]; M[6] = [w / 2, h - 13 - c * .56, c * 2.36, c * 1]; }
    else { c = Math.min((W - 30) / 8.5, (H - 44) / 2.25, 118); w = c * 8.5 + 26; h = c * 2.2 + 44; const x0 = w / 2 - c * 2.62, y1 = h / 2 - c * .55, y2 = h / 2 + c * .55; for (const k of EV) M[k] = [x0 + k * c * 1.048, y2]; for (const k of EL) M[k] = [x0 + (12 - k) * c * 1.048, y1]; M[13] = [13 + c * .56, h / 2, c * 1, c * 2.08]; M[6] = [w - 13 - c * .56, h / 2, c * 1, c * 2.08]; }
    G = { c, w, h, M, dar, r: c * .125 }; mb.style.width = w + "px"; mb.style.height = h + "px"; mb.classList.toggle("dik", dar); mb.style.setProperty("--c", c + "px");
    kuyu.forEach((e, k) => { const [x, y, kw = c * .96, kh = c * .96] = M[k]; e.style.cssText = `left:${x - kw / 2}px;top:${y - kh / 2}px;width:${kw}px;height:${kh}px`; const s = sayi[k], hz = k === 6 || k === 13; s.style.left = (hz ? x + (dar ? kw * .37 : 0) : dar ? x + (k < 6 ? -1 : 1) * c * .52 : x + c * .3) + "px"; s.style.top = (hz ? y + (dar ? 0 : kh * .37) : dar ? y : y + (k < 6 ? 1 : -1) * c * .44) + "px"; });
    const sa = mb.querySelector(".mb-ad.sen"), oa = mb.querySelector(".mb-ad.on"); if (dar) { sa.style.cssText = `left:${M[6][0] - c * .84}px;top:${M[6][1]}px`; oa.style.cssText = `left:${M[13][0] - c * .84}px;top:${M[13][1]}px`; } else { sa.style.cssText = `left:${M[6][0]}px;top:${M[6][1] - c * .82}px`; oa.style.cssText = `left:${M[13][0]}px;top:${M[13][1] - c * .82}px`; }
    T.forEach(t => { t.el.style.width = G.r * 2.15 * t.b + "px"; t.el.style.height = G.r * 1.9 * t.b + "px"; }); for (let k = 0; k < 14; k++) diz(k, true);
  };
  // taşın kuyudaki yeri: beşe kadar halka, altı ve yedide ortada bir taş, çoğunda ayçiçeği dizilimiyle küçük bir yığın
  const HALKA = [0, 0, .155, .175, .2, .235];
  const yeri = (k, i, n) => {
    const [x, y, kw = G.c * .96, kh = G.c * .96] = G.M[k], hz = k === 6 || k === 13; let a, rx, ry;
    if (!hz && n <= 7) { const orta = n > 5 && i === n - 1, m = n > 5 ? n - 1 : n; a = i * Math.PI * 2 / m + k * .9; rx = ry = orta || n < 2 ? 0 : (n > 5 ? .27 : HALKA[n]) * G.c; }
    else { const q = Math.sqrt((i + .45) / Math.max(n, hz ? 14 : 1)); a = i * 2.39996 + k * 1.3; rx = q * (kw / 2 - G.r * 1.6); ry = q * (kh / 2 - G.r * 1.6); }
    return [x + Math.cos(a) * rx - (hz && G.dar ? kw * .05 : 0), y + Math.sin(a) * ry - (hz && !G.dar ? kh * .05 : 0)];
  };
  const koy = t => { t.el.style.transform = `translate(${t.x}px,${t.y - t.z}px) translate(-50%,-50%) rotate(${t.a}deg) scale(${1 + t.z / G.c * .35})`; t.el.style.zIndex = t.z > 1 ? 5 : 1; t.el.style.setProperty("--g", (2 + t.z * .28) + "px"); };
  const uc = []; const uc1 = (t, hx, hy, sn, h, bitti, bekle = 0) => { t.uc = { x0: t.x, y0: t.y, z0: t.z, hx, hy, sn: Math.max(.001, sn), h, t: -bekle, bitti, a0: t.a, a1: t.a + (h ? 90 + Math.random() * 150 : 0) }; if (!uc.includes(t)) uc.push(t); if (!raf) { sonT = performance.now(); raf = requestAnimationFrame(don); } };
  let sonT = 0;
  const don = now => { raf = 0; const dt = Math.min(.05, (now - sonT) / 1000) * hiz; sonT = now;
    for (let i = uc.length - 1; i >= 0; i--) { const t = uc[i], u = t.uc; u.t += dt; if (u.t < 0) continue; const k = Math.min(1, u.t / u.sn), e = u.h ? k : 1 - (1 - k) * (1 - k); t.x = u.x0 + (u.hx - u.x0) * e; t.y = u.y0 + (u.hy - u.y0) * e; t.z = u.z0 * (1 - k) + Math.sin(Math.PI * k) * u.h; t.a = u.a0 + (u.a1 - u.a0) * e; if (k >= 1) { t.z = 0; uc.splice(i, 1); t.uc = null; } koy(t); if (k >= 1 && u.bitti) u.bitti(); }
    if (uc.length && !kapandi) raf = requestAnimationFrame(don); };
  const diz = (k, hemen) => { const L = icinde[k]; L.forEach((t, i) => { const [x, y] = yeri(k, i, L.length); if (hemen) { if (t.uc) { uc.splice(uc.indexOf(t), 1); const f = t.uc.bitti; t.uc = null; if (f) f(); } t.x = x; t.y = y; t.z = 0; koy(t); } else if (!t.uc) uc1(t, x, y, .16, 0); }); };
  const yaz = (k, pat) => { const s = sayi[k]; s.textContent = gor[k]; if (pat) { s.classList.remove("pat"); void s.offsetWidth; s.classList.add("pat"); } const kim = k <= 5 ? _t("Senin kuyun") : k === 6 ? _t("Senin hazinen") : k === 13 ? _t("Rakibin hazinesi") : _t("Rakibin kuyusu"); kuyu[k].setAttribute("aria-label", `${kim} ${k <= 5 ? k + 1 : k >= 7 && k <= 12 ? 13 - k : ""}: ${gor[k]}`.replace(/\s+/g, " ")); };
  const canli = () => { EV.forEach(k => { const v = turn === 1 && !over && !think && p[k] > 0; kuyu[k].classList.toggle("can", v); kuyu[k].setAttribute("aria-disabled", v ? "false" : "true"); }); mb.classList.toggle("bende", turn === 1 && !over); };
  let kapandi = false, bz = 0; const bekle = sn => new Promise(r => { let k = sn * 1000; const f = () => { if (kapandi) return r(); k -= 30 * hiz; if (k <= 0) r(); else setTimeout(f, 30); }; setTimeout(f, 30); });
  const banner = (t, cls, sn = 1500) => { clearTimeout(bz); ban.className = "sahb mbb " + cls; ban.innerHTML = `<b>${esc(t)}</b>`; ban.hidden = false; void ban.offsetWidth; ban.classList.add("gel"); if (sn) bz = setTimeout(() => { ban.hidden = true; }, sn); };

  // ---------- bir hamlenin gösterimi: taşlar avuca alınır, birer birer bırakılır
  const oynat = async (i, who, r) => {
    const el = icinde[i].splice(0), [mx, my] = G.M[i]; gor[i] = 0; yaz(i); kuyu[i].classList.add("sec"); sound("avuc", el.length);
    el.forEach((t, j) => uc1(t, mx + Math.cos(j * 2.4) * G.r * 1.5, my + Math.sin(j * 2.4) * G.r * 1.2 - G.c * .3, .15, 0)); await bekle(.2); if (kapandi) return;
    const ad = az ? .09 : Math.max(.13, .2 - el.length * .006), sn = az ? .1 : .27; let kalan = r.yol.length;
    await new Promise(bitti => {
      let j = 0; const birak = () => {
        if (kapandi) return bitti(); if (j >= r.yol.length) return; const k = r.yol[j], t = el[j], son = j === r.yol.length - 1; j++;
        icinde[k].push(t); const n = icinde[k].length, [x, y] = yeri(k, n - 1, n);
        uc1(t, x, y, sn, az ? G.c * .1 : G.c * .5, () => { gor[k]++; yaz(k, 1); sound(k === 6 || k === 13 ? "hazbir" : "stone", gor[k]); const e = kuyu[k]; e.classList.remove("dus"); void e.offsetWidth; e.classList.add("dus"); if (son) e.classList.add("son"); diz(k); if (!--kalan) bitti(); });
        el.slice(j).forEach((q, m) => { if (!q.uc || q.uc.h === 0) uc1(q, x + Math.cos(m * 2.4) * G.r * 1.5, y - G.c * .34 + Math.sin(m * 2.4) * G.r * 1.2, ad * .95, 0); });
        if (j < r.yol.length) bekle(ad).then(birak);
      }; birak();
    });
    if (kapandi) return; kuyu[i].classList.remove("sec"); await bekle(.12);
    if (r.cap) await topla(r.alinan, who === 1 ? 6 : 13, true);
    kuyu[r.son].classList.remove("son");
  };
  // kapılan ya da oyun sonunda kalan taşlar hazineye akar
  const topla = async (L, hz, vur) => {
    if (vur) { L.forEach(k => kuyu[k].classList.add("kap")); await bekle(.34); if (kapandi) return; sound("hazine", L.reduce((s, k) => s + icinde[k].length, 0)); }
    const hep = []; for (const k of L) { hep.push(...icinde[k].splice(0)); gor[k] = 0; yaz(k); } if (!hep.length) return;
    await new Promise(b => { let kalan = hep.length; hep.forEach((t, j) => { icinde[hz].push(t); const n = icinde[hz].length, [x, y] = yeri(hz, n - 1, n); uc1(t, x, y, az ? .12 : .4, az ? 0 : G.c * .55, () => { gor[hz]++; yaz(hz, 1); if (!vur || j % 2) sound("hazbir", gor[hz]); if (!--kalan) b(); }, j * .045); }); });
    L.forEach(k => kuyu[k].classList.remove("kap")); diz(hz);
  };
  ui.say(L.start);
  return new Promise(resolve => {
    const temiz = () => { kapandi = true; cancelAnimationFrame(raf); clearTimeout(bz); removeEventListener("resize", olcule); ui.close(); };
    const end = res => {
      if (over) return; over = true; canli(); ui.status(resultLine(res, p[6], p[13], oppName));
      if (!res.resigned) { banner(res.win ? _t("Kazandın!") : res.draw ? _t("Berabere") : _t("Kaybettin"), res.win ? "iyi" : res.draw ? "" : "kotu", 0); ban.innerHTML += `<small>${p[6]} – ${p[13]}</small>`; sound(res.win ? "satkazan" : res.draw ? "chime" : "satkaybet"); titre(res.win ? [40, 60, 40, 60, 90] : 120); }
      setTimeout(() => { temiz(); resolve({ ...res, moves, you: p[6], them: p[13] }); }, res.resigned ? 0 : 3000);
    };
    ui.onQuit(() => end({ win: false, resigned: true }), true);
    const finish = () => end(p[6] > p[13] ? { win: true } : p[6] === p[13] ? { draw: true } : { win: false });
    const ipucu = () => ui.status(turn === 1 ? (moves < 2 ? _t("Sıra sende: ışıyan kuyularından birine dokun, taşlar hazinene doğru birer birer dağılır.") : _t("Sıra sende.")) : _t("Rakip düşünüyor…"));
    async function play(i, who) {
      think = true; hiz = 1; canli(); if (who === 1) ui.kes(); const r = sow(p, i, who); p = r.p; moves++;
      await oynat(i, who, r); if (over || kapandi) return;
      if (r.cap) {
        ui.status((who === 1 ? (r.how === "cift" ? _t("Son taşın rakip kuyuyu çift yaptı: {} taş hazinene!") : _t("Son taşın boş kuyuna düştü: karşıdakilerle birlikte {} taş hazinene!")) : (r.how === "cift" ? _t("Rakibin son taşı kuyunu çift yaptı: {} taş aldı.") : _t("Rakibin son taşı boş kuyusuna düştü: {} taş aldı."))).replace("{}", r.cap));
        ui.say(who === 1 ? [].concat(L.took)[moves % [].concat(L.took).length] : L.mine, who === 1 ? "endiseli" : "gururlu"); banner((who === 1 ? "+" : "−") + r.cap, who === 1 ? "iyi" : "kotu", 1100); titre(who === 1 ? 35 : [25, 40, 25]); await bekle(1);
      }
      if (r.done) { if (r.kalan.length) await topla(r.kalan, who === 1 ? 6 : 13, false); await bekle(.3); return kapandi ? null : finish(); }
      turn = r.again ? who : -who;
      if (r.again) { sound("birdaha"); if (who === 1) { banner(_t("Bir daha!"), "iyi", 1000); ui.status(_t("Son taş hazinene düştü: bir daha oyna.")); } else { ui.say(L.again, "gururlu"); banner(_t("Rakip bir daha oynuyor"), "", 1000); await bekle(.7); } }
      if (turn === 1) { think = false; hiz = 1; canli(); if (!r.again && !r.cap) ipucu(); return; }
      canli(); if (!r.cap) ipucu(); await bekle(.55 + Math.random() * .4); if (over || kapandi) return;
      const m = mangalaAI(p, level); if (m == null) return finish(); kuyu[m].classList.add("sec"); sound("pick"); await bekle(.38); if (over || kapandi) return; play(m, -1);
    }
    // basınca son taşın nereye düşeceği parlar; bırakınca oynanır, parmak kayarsa vazgeçilir
    const son = k => { kuyu.forEach(e => e.classList.remove("hedef")); if (k >= 0) kuyu[sow(p, k, 1).son].classList.add("hedef"); };
    const kim = e => { const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest("[data-pit]"); return b && mb.contains(b) ? +b.dataset.pit : -1; };
    const dene = i => { if (over) return; if (think) { if (turn === 1 || uc.length) hiz = 3.2; return; } if (turn !== 1) return; if (i > 5) return ui.status(_t("Orası rakibin kuyusu. Seninkiler ışıyor."), 1); if (!p[i]) { sound("olmaz"); return ui.status(_t("O kuyu boş. Taşı olan bir kuyu seç."), 1); } sb.hidden = true; play(i, 1); };
    mb.addEventListener("pointerdown", e => { if (e.button) return; const k = kim(e); bas = k; if (!think && turn === 1 && k >= 0 && k <= 5 && p[k]) { son(k); sound("pick"); } });
    mb.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !e.buttons && !think && turn === 1) { const k = kim(e); son(k >= 0 && k <= 5 && p[k] ? k : -1); } });
    mb.addEventListener("pointerleave", () => son(-1)); mb.addEventListener("pointercancel", () => { bas = -1; son(-1); });
    mb.addEventListener("pointerup", e => { const k = kim(e), b = bas; bas = -1; son(-1); if (think && !over) return dene(-1); if (k >= 0 && k === b) dene(k); });
    mb.addEventListener("click", e => { if (e.detail === 0) { const t = e.target.closest("[data-pit]"); if (t) dene(+t.dataset.pit); } });   // klavye
    // ---------- kuruluş: 48 taş bir kez yaratılır, oyun boyunca aynı taşlar gezer
    for (let k = 0; k < 14; k++) for (let i = 0; i < p[k]; i++) { const [a, b] = RENK[(T.length * 5 + k) % RENK.length], el = document.createElement("i"); el.style.setProperty("--p", a); el.style.setProperty("--q", b); kat.appendChild(el); const t = { el, x: 0, y: 0, z: 0, a: (T.length * 73) % 360, b: .92 + (T.length * 37 % 10) / 50, uc: null }; T.push(t); icinde[k].push(t); }
    olcule(); addEventListener("resize", olcule); for (let k = 0; k < 14; k++) yaz(k); think = false; canli(); ipucu();
    window.__mangala = { get p() { return p; }, get gor() { return gor; }, get turn() { return turn; }, get think() { return think; }, get over() { return over; }, get tas() { return icinde.map(x => x.length); }, hiz(k) { hiz = k; }, pick: i => dene(i), koy(q, t = 1) { p = q.slice(); turn = t; const h = T.slice(); for (let k = 0; k < 14; k++) { icinde[k] = h.splice(0, p[k]); gor[k] = p[k]; yaz(k); } olcule(); canli(); }, end };
  }).then(r => { window.__mangala = null; return r; });
}
