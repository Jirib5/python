// Tarafını kur sayfası (2.69): taht salonu. Beş güç salonun ucundan tahta doğru yürür; ne kadar yakınsa o kadar senden yanadır. Karşı taraf kapının karanlığında bekler.
//  Kurallar taraf.js'te. Burada yalnız resim, sayfa ve Bugün sayfasındaki kart var.
import { zemin as zeminBas, seyrek } from "./katman.js";
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { PASHA_LOOK, scaledCost } from "./court.js";
import { drawTalker } from "./talker.js";
import { person, bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { sozSure } from "./sozsure.js";
import { azHareket } from "./canli.js";
import { R, GUC, SIRA, KUDRET, guc, isler, isSay, gerek, sozLock, kilit, kilitSoz, yanSay, agirlik, rakipAd, rakipKim, rakipSoz, dinleLock, dinleBedel, bahBedel } from "./taraf.js";

const TAU = Math.PI * 2, W = 400, H = 300, U = { sec: null, soz: null, P: [], m: null, yer: {} };
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const cok = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };

let ARKA = null;
function arka() {   // taht salonu: duvarda çini, ortada sayeban altında taht, önde uzun halı, solda karanlık kapı
  if (ARKA) return ARKA; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, ["#153a44", "#1f5a64"], 0, 150), 0, 0, W, 150);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 21; i++) { const x = i * 20 + (j % 2) * 10, y = 20 + j * 26; oval(c, "rgba(240,232,208,.16)", x, y, 6, 9); oval(c, j % 2 ? "rgba(200,70,60,.4)" : "rgba(224,176,80,.35)", x, y, 2.6, 4); }
  kut(c, "#d8a848", 0, 108, W, 2.4); kut(c, "#7a2a24", 0, 110.400, W, 34); for (let i = 0; i < 14; i++) { kutu(c, "#8f3a2c", 6 + i * 29, 114, 22, 26, 3); c.strokeStyle = "rgba(232,198,122,.45)"; c.lineWidth = 0.9; c.strokeRect(9 + i * 29, 117, 16, 20); } kut(c, "#d8a848", 0, 143, W, 2);
  // pencereler
  for (const x of [120, 280, 348]) { cok(c, "#e0b860", [[x - 16, 100], [x - 16, 42], [x, 22], [x + 16, 42], [x + 16, 100]]); cok(c, "#bfe0ea", [[x - 13, 97], [x - 13, 44], [x, 27], [x + 13, 44], [x + 13, 97]]); for (const q of [-5, 5]) ciz(c, "#b88a3c", 1, [[x + q, 34], [x + q, 97]]); for (const q of [52, 70, 86]) ciz(c, "#b88a3c", 1, [[x - 13, q], [x + 13, q]]); }
  // kapı: karşı tarafın gölgesi
  cok(c, "#d8a848", [[12, 150], [12, 58], [42, 30], [72, 58], [72, 150]]); cok(c, "#0c0608", [[17, 150], [17, 60], [42, 37], [67, 60], [67, 150]]);
  // zemin ve halı
  kut(c, dusey(c, ["#7a4a2c", "#3c1c12"], 145, 300), 0, 145, W, 155); for (const y of [166, 194, 230, 272]) ciz(c, "rgba(30,10,6,.3)", 1, [[0, y], [W, y]]); for (let i = -6; i <= 6; i++) ciz(c, "rgba(30,10,6,.18)", 1, [[200 + i * 26, 145], [200 + i * 64, 300]]);
  cok(c, "#8a1a26", [[160, 150], [240, 150], [318, 300], [82, 300]]); for (const [a, b, r, w] of [[6, 12, "#e8c050", 2.2], [12, 24, "#1f5a6a", 3.4], [17, 34, "#e8c050", 1.2]]) { ciz(c, r, w, [[160 + a, 150], [82 + b, 300]]); ciz(c, r, w, [[240 - a, 150], [318 - b, 300]]); }
  for (const [y, k] of [[182, 0.7], [218, 0.95], [262, 1.25]]) { oval(c, "#e0b050", 200, y, 20 * k, 9 * k); oval(c, "#1f5a6a", 200, y, 15 * k, 6.4 * k); oval(c, "#f2e4c0", 200, y, 7 * k, 3 * k); }
  // taht: iki basamak, altın sütunlar, sayeban
  kutu(c, "#5a2414", 146, 142, 108, 12, 2); kut(c, "#d8a848", 146, 142, 108, 1.800); kutu(c, "#7a3420", 154, 132, 92, 12, 2); kut(c, "#d8a848", 154, 132, 92, 1.800);
  for (const x of [160, 240]) { kut(c, dusey(c, ["#ffe48a", "#b8822c"], 40, 132), x - 2.500, 40, 5, 92); oval(c, "#fff0b0", x, 38, 4.4, 4.4); }
  cok(c, "#a8202c", [[150, 46], [200, 12], [250, 46]]); cok(c, "#c8343c", [[172, 46], [200, 12], [228, 46]]); kut(c, "#e8c050", 150, 45, 100, 3.2); for (let i = 0; i < 13; i++) { ciz(c, "#e8c050", 1.500, [[153 + i * 7.900, 48], [153 + i * 7.900, 54]]); oval(c, "#ffe48a", 153 + i * 7.900, 55, 1.600, 1.600); } oval(c, "#ffe48a", 200, 11, 4, 5);
  kutu(c, "#d8a848", 170, 64, 60, 72, 12); kutu(c, "#7a1822", 174, 68, 52, 66, 9); for (const [a, b] of [[187, 80], [213, 80], [200, 92], [187, 104], [213, 104]]) oval(c, "#e0b050", a, b, 2.4, 3);
  return (ARKA = cv);
}
// salonun ucundan tahta: güç 0 kapı önünde, 100 basamakta
const YOL = { saray: [[34, 292], [122, 176]], ulema: [[112, 300], [156, 186]], divan: [[200, 304], [200, 192]], ocak: [[290, 300], [244, 186]], halk: [[368, 292], [280, 176]] };
const KILIK = {
  divan: { robe: "#2c5a8a", trim: "#e8c67a", hat: "sarik", beard: "#e8e4dc", inner: "#efe4cc" }, ocak: { robe: "#a8282c", trim: "#e8c67a", hat: "bork", beard: "#3a2414", inner: "#efe4cc" },
  ulema: { robe: "#f0ead8", trim: "#4a8a5a", hat: "sarik", beard: "#f4f0e8", inner: "#d8e4d0" }, saray: { robe: "#7a3a7a", trim: "#f0d79a", hat: "yasmak", inner: "#f4e6cc" }, halk: { robe: "#4a7a4a", trim: "#d8b060", hat: "takke", hatColor: "#c8843a", beard: "#cfc8bc", inner: "#efe4cc" },
};
const SOZ = {
  divan: [_t("Kalem elde, ama kimse yazmıyor."), _t("Bir imza da biz atalım, hünkârım."), _t("Emriniz bu sabah yola çıktı.")], ocak: [_t("Biz daha sizi tanımıyoruz."), _t("Çorba fena değil bu ay."), _t("Kapınızda biz varız.")],
  ulema: [_t("Önce dinleyin, sonra hükmedin."), _t("Medresede adınız geçmeye başladı."), _t("Fetvanız hazır, hünkârım.")], saray: [_t("Duvarların kulağı var."), _t("Bu gece daha az fısıltı duydum."), _t("Rahat uyuyun, kapı bizde.")], halk: [_t("Ekmek kaça olacak, onu söyleyin."), _t("Çarşı sizi konuşuyor."), _t("Dükkânlar açık, dualar sizinle.")],
};
const hal = (g, k) => R(g).d[k].y ? 2 : isSay(g, k) >= gerek(g) ? 1 : 0;
const tac = (c, x, y, a) => { c.save(); c.globalAlpha = a; oval(c, "#1e5a34", x, y, 9, 9); c.strokeStyle = "#ffe48a"; c.lineWidth = 1.500; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke(); ciz(c, "#fff6d8", 2.400, [[x - 4, y], [x - 1, y + 3.400], [x + 4.400, y - 3.600]]); c.restore(); };
export function tarafCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), r = R(g); if (azHareket()) t = 1.4; const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s; U.m = { s, ox, oy, g }; c.save(); c.translate(ox, oy); c.scale(s, s); zeminBas(c, arka(), W, H);
  const n = yanSay(g); isik(c, 200, 92, 90, "255,214,120", 0.16 + n * 0.07);
  // kapıdaki gölgeler: karşı taraf güçlendikçe çoğalır
  c.save(); c.beginPath(); c.moveTo(17, 150); c.lineTo(17, 60); c.lineTo(42, 37); c.lineTo(67, 60); c.lineTo(67, 150); c.clip(); isik(c, 42, 120, 50, "160,40,30", 0.15 + r.rk / 260); const kac = r.bit ? 0 : r.rk >= 72 ? 4 : r.rk >= 50 ? 3 : r.rk >= 26 ? 2 : 1;
  for (let i = kac - 1; i >= 0; i--) { const x = [42, 28, 56, 44][i] + Math.sin(t * 0.7 + i * 2) * 1.2, y = 152 - (i === 3 ? 16 : i ? 7 : 0), b = i ? 0.86 : 1; c.fillStyle = ["#2e1418", "#241014", "#241014", "#1c0c10"][i]; c.beginPath(); c.moveTo(x - 15 * b, y); c.quadraticCurveTo(x - 15 * b, y - 38 * b, x, y - 40 * b); c.quadraticCurveTo(x + 15 * b, y - 38 * b, x + 15 * b, y); c.fill(); oval(c, c.fillStyle, x, y - 48 * b, 8 * b, 9.500 * b); oval(c, c.fillStyle, x, y - 58 * b, 12 * b, 7.500 * b); const k = Math.sin(t * 1.3 + i * 4) > 0.94 ? 0.2 : 1; for (const q of [-3, 3]) oval(c, `rgba(255,150,90,${0.55 + r.rk / 220})`, x + q * b + 1, y - 48 * b, 1.300, 1.200 * k); }
  c.restore();
  // padişah tahtında
  seyrek(c, "tr-ben", 200, 140, [44, 80, 44, 4], "b" + n, c => { c.save(); c.beginPath(); c.rect(-44, -80, 88, 78); c.clip(); drawTalker(c, 0, 14, 88, "sen", { look: PASHA_LOOK("sultan"), t, expr: n >= 3 ? "gururlu" : n ? "sakin" : "dusunceli" }); c.restore(); });
  const P = U.P = SIRA.map(k => { const v = guc(g, k) / 100, y0 = U.yer[k] ?? v, v1 = U.yer[k] = y0 + (v - y0) * 0.04, [A, B] = YOL[k], q = 1 - Math.pow(1 - clamp(v1 * 1.08, 0, 1), 1.25); return { k, x: A[0] + (B[0] - A[0]) * q, y: A[1] + (B[1] - A[1]) * q, s: 92 - 24 * q, yuru: Math.abs(v - v1) > 0.01 }; }).sort((a, b) => a.y - b.y);
  for (const p of P) { const d = r.d[p.k], sec = U.sec === p.k, kn = U.soz && U.soz.k === p.k && now - U.soz.t0 < U.soz.n; if (sec) { oval(c, "rgba(255,224,130,.5)", p.x, p.y - 1, p.s * 0.3, p.s * 0.09); isik(c, p.x, p.y - p.s * 0.5, p.s * 0.7, "255,224,140", 0.35); } if (d.y) isik(c, p.x, p.y - p.s * 0.5, p.s * 0.62, "255,220,120", 0.24);
    const kis = (c, x, y) => person(c, x, y, p.s, { ...KILIK[p.k], act: p.yuru ? "walk" : kn ? "talk" : "stand", say: kn, t: t + p.x, dir: p.x <= 200 ? 1 : -1, seed: SIRA.indexOf(p.k), kal: 1 });
    if (p.yuru || kn) kis(c, p.x, p.y); else seyrek(c, "tr-" + p.k, p.x, p.y, [p.s * 0.6, p.s * 1.25, p.s * 0.6, p.s * 0.14], Math.round(p.s * 4), c => kis(c, 0, 0), 90);   // duran kişi saniyede on kez çizilir, sayfa akar
    const by = p.y - p.s * 1.12; if (d.y) tac(c, p.x, by, 1); else { const q = isler(g, p.k).map(z => z.ok); kutu(c, "rgba(24,8,8,.72)", p.x - 17, by - 6, 34, 12, 6); q.forEach((ok, i) => { oval(c, ok ? "#ffe08a" : "rgba(255,240,210,.28)", p.x - 10 + i * 10, by, 3.4, 3.4); }); if (!sozLock(g, p.k)) { const z = Math.sin(t * 4) * 1.6; kutu(c, "#c8383c", p.x + 14, by - 15 + z, 13, 14, 5); c.fillStyle = "#fff6d8"; c.font = "800 11px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", p.x + 20.500, by - 7.600 + z); } }
  }
  if (U.soz && now - U.soz.t0 < U.soz.n) { const p = P.find(q => q.k === U.soz.k), a = (now - U.soz.t0) / U.soz.n; if (p) bubble(c, clamp(p.x, 92, 308), p.y - p.s * 1.22, U.soz.x, Math.min(1, a * 12, (1 - a) * 8), Math.max(12, 13.500 / s)); }
  c.restore();
  if (!cv.dataset.tr) { cv.dataset.tr = 1; cv.addEventListener("pointerup", e => { const b = cv.getBoundingClientRect(), M = U.m, x = (e.clientX - b.left - M.ox) / M.s, y = (e.clientY - b.top - M.oy) / M.s; let en = null, m = 34; for (const p of U.P) { const d = Math.hypot(p.x - x, (p.y - p.s * 0.55 - y) * 0.62); if (d < m) { m = d; en = p.k; } } if (en) { sound("tap"); return ac("trf-sec", en); } if (x < 76 && y > 34 && y < 154) { sound("kapi"); return ac("trf-sec", "karsi"); } }); }
}
export function tarafSec(g, k) { U.sec = k; if (k === "karsi") return; const L = SOZ[k], i = hal(g, k); U.soz = { k, x: L[i], t0: performance.now(), n: sozSure(L[i]) }; }
export const tarafBirak = () => { U.soz = null; };
export const tarafAc = k => { U.sec = k || U.sec; };

// ---------- yüzler
const YUZ = {};
function yuz(g, id, e) { const a = id + e; if (YUZ[a]) return YUZ[a]; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), q = x.createRadialGradient(64, 48, 4, 64, 64, 82), RK = { mutlu: ["#7ab87a", "#1e4a34"], sakin: ["#b8683a", "#4a1220"], supheli: ["#8a7a8a", "#2a2030"], ofkeli: ["#e0503a", "#5a0c10"] }[e]; q.addColorStop(0, RK[0]); q.addColorStop(1, RK[1]); x.fillStyle = q; x.fillRect(0, 0, 128, 128); drawTalker(x, 64, 204, 212, "sen", { t: 0.4, expr: e, look: PASHA_LOOK(id) }); return (YUZ[a] = c.toDataURL("image/jpeg", 0.92)); }
const yuzu = (g, k) => yuz(g, GUC[k].kim(g), ["supheli", "sakin", "mutlu"][hal(g, k)]);
const git = q => { const i = q.indexOf(":"); return i < 0 ? `data-rw="${q}"` : `data-rw="${q.slice(0, i)}" data-arg="${q.slice(i + 1)}"`; };
const od = (ic, ad, v, kir, son) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i>${son ? `<em>${esc(son)}</em>` : ""}</div>`;
export function tarafSayfa(g) {
  const r = R(g), n = yanSay(g), now = monthIdx(g); if (!U.sec || (U.sec !== "karsi" && !GUC[U.sec])) U.sec = SIRA.find(k => !sozLock(g, k)) || (r.ilk && !r.d[r.ilk].y ? r.ilk : SIRA.find(k => !r.d[k].y)) || "divan"; const kr = U.sec === "karsi", k = kr ? SIRA.find(q => !r.d[q].y) || "divan" : U.sec, G = GUC[k], d = r.d[k], L = isler(g, k), sl = sozLock(g, k), rn = rakipKim(g);
  const sart = d.y && d.sart > now ? _t`Sözün: ${G.sart.t()} (${d.sart - now} ay kaldı)` : "";
  const is = L.map(q => `<li class="${q.ok ? "ok" : ""}">${simgeSvg(q.ok ? "onay" : "baklava")}<span>${esc(q.t)}${q.n && !q.ok ? ` <b>${q.n[0]}/${q.n[1]}</b>` : ""}</span>${q.ok || d.y ? "" : q.git === "trf-bah" ? `<button type="button" class="b s" data-rw="trf-bah"${g.c.osm.gold < bahBedel(g) ? ` disabled title="${esc(_t("Hazine yetmiyor."))}"` : ""}>${esc(_t("Öde"))} <u class="kl-p">${sayi(bahBedel(g))}</u></button>` : q.git === "ihsan" ? `<button type="button" class="b s" data-rwp="hasihsan:"${g.c.osm.gold < scaledCost(g, 4) ? ` disabled title="${esc(_t("Hazine yetmiyor."))}"` : ""}>${esc(_t("İhsan ver"))} <u class="kl-p">${sayi(scaledCost(g, 4))}</u></button>` : `<button type="button" class="b s" ${git(q.git)}>${esc(_t("Git"))}</button>`}</li>`).join("");
  const dl = dinleLock(g), kd = Object.keys(KUDRET).map(q => { const l = kilit(g, q), K = KUDRET[q]; return `<li class="${l ? "" : "ok"}">${simgeSvg(l ? "kilit" : K.ic)}<span>${esc(K.ad())}${l ? `<small>${esc(kilitSoz(g, l))}</small>` : ""}</span></li>`; }).join("");
  return `<div class="im al trf"><div class="im-l"><canvas id="tr-cv" aria-label="${esc(_t("Taht salonu"))}"></canvas><div class="trf-n"><b>${n}/5</b><span>${esc(agirlik(n))}</span></div></div><div class="im-r">
    <div class="al-yz" data-bl="${esc(_t("Güçler"))}" data-bi="tac">${SIRA.map(q => `<button type="button" class="${q === k ? "on" : ""}${r.d[q].y ? " trf-y" : ""}" data-rw="trf-sec" data-arg="${q}" aria-label="${esc(GUC[q].ad())}"><img src="${yuzu(g, q)}" alt="">${r.d[q].y ? simgeSvg("onay") : !sozLock(g, q) ? "<em>!</em>" : ""}</button>`).join("")}</div>
    <div class="al-k" data-bl="${esc(_t("Güçler"))}" data-bi="tac"><div class="al-b"><img src="${yuzu(g, k)}" alt=""><div><b>${esc(G.ad())}</b><small>${esc(G.ne())}</small></div></div>
      ${od(G.ic, d.y ? _t("Bağlılık") : _t("Yakınlık"), guc(g, k), d.y && guc(g, k) < 45)}
      ${d.y ? `<p class="trf-s">${esc(sart || _t("Senin tarafında. İlgini kesersen yakınlığı azalır."))}</p>` : `<em class="trf-b">${esc(_t("Senden ne istiyorlar?"))}</em>`}<ul class="trf-i">${is}</ul>
      ${d.y ? "" : `<div class="al-ds"><button type="button" class="al-d${sl ? "" : " ana"}" data-rw="trf-soz" data-arg="${k}"${sl ? " disabled" : ""}>${simgeSvg("el")}<b>${esc(_t("Karşısına geç, sözünü iste"))}</b></button></div>${sl ? `<p class="trf-s">${esc(sl)}</p>` : ""}`}</div>
    ${r.bit || n >= 5 && r.rk < 8 ? "" : `<div class="al-k trf-k${r.rk >= 60 ? " uyar" : ""}" data-bl="${esc(_t("Karşı taraf"))}" data-bi="kulak"><div class="al-b">${rn ? `<img src="${yuz(g, rn, r.rk >= 50 ? "ofkeli" : "supheli")}" alt="">` : ""}<div><b>${esc(_t`${rakipAd(g)} ve adamları`)}</b><small>${esc(rakipSoz(r.rk))}</small></div></div>${od("kulak", _t("Gücü"), r.rk, r.rk >= 50)}<p class="trf-s">${esc(r.rk >= 50 ? _t("Yanında üç güç yokken gelirlerse, gece kapına dayanırlar.") : _t("Yanına aldığın her güç onları zayıflatır."))}</p><div class="al-ds"><button type="button" class="al-d" data-rw="trf-din"${dl ? ` disabled title="${esc(dl)}"` : ""}>${simgeSvg("goz")}<b>${esc(_t("Onları dinlet"))}</b><u>${sayi(dinleBedel(g))}</u></button></div>${dl ? `<p class="trf-s">${esc(dl)}</p>` : ""}</div>`}
    <div class="al-m" data-bl="${esc(_t("Emirlerin"))}" data-bi="kilit"><em class="trf-b">${esc(_t("Hangi emrin yürüyor?"))}</em><ul class="trf-i trf-e">${kd}</ul></div></div></div>`;
}
// Bugün sayfasındaki kart: beş yüz, kaçı yanında, sıradaki iş
export const tarafVar = g => !!(g && g.court && g.court.sehzade && !R(g).bit && !(R(g).tam && yanSay(g) >= 5));
export function tarafKart(g) {
  if (!tarafVar(g)) return ""; const r = R(g), n = yanSay(g), hz = SIRA.find(k => !sozLock(g, k)), k = hz || (r.ilk && !r.d[r.ilk].y ? r.ilk : SIRA.filter(q => !r.d[q].y).sort((a, b) => guc(g, b) - guc(g, a))[0]), q = k && isler(g, k).find(z => !z.ok);
  const tx = hz ? _t`${GUC[hz].ad()} seni dinlemeye hazır.` : k && r.d[k].bek > monthIdx(g) ? _t`${GUC[k].ad()} düşünüyor.` : q ? `${GUC[k].ad()}: ${q.t}` : agirlik(n);
  return `<button type="button" class="tfk${hz ? " tfk-h" : ""}${r.rk >= 60 ? " tfk-r" : ""}" data-rw="taraf"${hz ? ` data-arg="${hz}"` : ""}><div class="tfk-u"><b>${esc(_t("Tarafını kur"))}</b><em>${n}/5</em></div><div class="tfk-y">${SIRA.map(z => `<span class="${r.d[z].y ? "y" : ""}"><img src="${yuzu(g, z)}" alt="${esc(GUC[z].ad())}">${r.d[z].y ? simgeSvg("onay") : ""}</span>`).join("")}</div><small>${esc(tx)}</small>${r.rk >= 60 ? `<small class="tfk-t">${esc(_t`${rakipAd(g)}: ${rakipSoz(r.rk)}`)}</small>` : ""}</button>`;
}
window.__trs = { U };
