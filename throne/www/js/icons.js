// Çarşıdaki eşyaların küçük resimleri (kodla çizilir).
import { drawFigure } from "./art.js";
import { drawEsya } from "./esyaart.js";
import { gallopHorse } from "./anim.js";
import { flatHorse } from "./flat.js";
import { BOOK_INFO, bookEmblem } from "./books.js";

function E(ctx, c, x, y, rx, ry) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
// Kitap: kendi rengi ve kendi kapak süsü (books.js)
function book(ctx, w, h, id) {
  const col = (BOOK_INFO[id] || {}).color || "#5a2a24";
  ctx.fillStyle = "#f1e6cc"; ctx.fillRect(w * .26, h * .22, w * .54, h * .6);
  ctx.fillStyle = "#3a1a10"; ctx.fillRect(w * .24, h * .2, w * .56, h * .62);
  ctx.fillStyle = col; ctx.fillRect(w * .2, h * .16, w * .54, h * .62);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(w * .2, h * .16, w * .07, h * .62);
  ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 1.5; ctx.strokeRect(w * .3, h * .22, w * .38, h * .5);
  bookEmblem(ctx, w * .49, h * .47, Math.min(w, h) * .14, id);
}

// Askıda kaftan: omuzlar, yen, önü açık yaka, sırma şeritler, düğmeler ve kuşak
function kaftan(ctx, w, h, lk) {
  const robe = lk.robe || "#2f6b55", trim = lk.trim || "#e3c06a", cx = w / 2, top = h * .2, bot = h * .92, sh = w * .24;
  ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = Math.max(1.5, w * .02); ctx.lineCap = "round";   // askı
  ctx.beginPath(); ctx.moveTo(cx - sh * .9, top + h * .03); ctx.lineTo(cx, top - h * .06); ctx.lineTo(cx + sh * .9, top + h * .03); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, top - h * .1, w * .035, Math.PI * .9, Math.PI * 2.2); ctx.stroke();
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  // yenler
  ctx.fillStyle = shade(robe, .8);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + d * sh * .8, top + h * .02); ctx.lineTo(cx + d * sh * 1.45, top + h * .4); ctx.lineTo(cx + d * sh * 1.12, top + h * .44); ctx.lineTo(cx + d * sh * .78, top + h * .18); ctx.fill(); }
  // gövde
  ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(cx - sh, top + h * .03); ctx.quadraticCurveTo(cx, top - h * .02, cx + sh, top + h * .03);
  ctx.lineTo(cx + sh * 1.25, bot); ctx.lineTo(cx - sh * 1.25, bot); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.moveTo(cx + sh * .35, top + h * .05); ctx.lineTo(cx + sh * 1.25, bot); ctx.lineTo(cx + sh * .55, bot); ctx.fill();
  // iç entari (V yaka)
  ctx.fillStyle = "#efe4c8"; ctx.beginPath(); ctx.moveTo(cx - sh * .3, top); ctx.lineTo(cx, top + h * .2); ctx.lineTo(cx + sh * .3, top); ctx.fill();
  // ön şeritler
  ctx.strokeStyle = trim; ctx.lineWidth = Math.max(1.5, w * .025);
  ctx.beginPath(); ctx.moveTo(cx - sh * .3, top); ctx.lineTo(cx - sh * .06, bot); ctx.moveTo(cx + sh * .3, top); ctx.lineTo(cx + sh * .06, bot); ctx.stroke();
  // kumaş deseni (çarşı kaftanları): çizgi, nokta, nar, şerit, lale
  if (lk.pat) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - sh, top + h * .03); ctx.lineTo(cx + sh, top + h * .03); ctx.lineTo(cx + sh * 1.25, bot); ctx.lineTo(cx - sh * 1.25, bot); ctx.closePath(); ctx.clip();
    const pc = shade(trim, 1), u = w * .06;
    if (lk.pat === "cizgi") { ctx.strokeStyle = "rgba(184,137,46,.45)"; ctx.lineWidth = 1; for (let x = cx - sh * 1.3; x < cx + sh * 1.3; x += u * .6) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bot); ctx.stroke(); } }
    if (lk.pat === "nokta") for (let y = top + u; y < bot; y += u) for (let x = cx - sh * 1.3 + ((y / u) % 2) * u / 2; x < cx + sh * 1.3; x += u) E(ctx, pc, x, y, u * .12, u * .12);
    if (lk.pat === "serit") { for (let x = cx - sh * 1.3; x < cx + sh * 1.3; x += u * 1.4) { ctx.fillStyle = "rgba(90,42,20,.35)"; ctx.fillRect(x, top, u * .45, bot - top); } }
    if (lk.pat === "nar" || lk.pat === "lale") for (let y = top + u * 1.2; y < bot; y += u * 1.9) for (let x = cx - sh * 1.2 + ((Math.round(y / u)) % 2) * u; x < cx + sh * 1.3; x += u * 2) {
      if (lk.pat === "nar") { E(ctx, pc, x, y, u * .38, u * .42); E(ctx, shade(robe, .7), x, y + u * .05, u * .2, u * .24); ctx.fillStyle = pc; ctx.beginPath(); ctx.moveTo(x - u * .2, y - u * .35); ctx.lineTo(x, y - u * .6); ctx.lineTo(x + u * .2, y - u * .35); ctx.fill(); }
      else { ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(x - u * .3, y); ctx.quadraticCurveTo(x - u * .32, y - u * .55, x - u * .12, y - u * .62); ctx.lineTo(x, y - u * .35); ctx.lineTo(x + u * .12, y - u * .62); ctx.quadraticCurveTo(x + u * .32, y - u * .55, x + u * .3, y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = pc; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + u * .5); ctx.stroke(); }
    }
    ctx.restore();
  }
  // kuşak ve düğmeler
  ctx.fillStyle = trim; ctx.fillRect(cx - sh * 1.08, top + h * .34, sh * 2.16, h * .045);
  for (let i = 0; i < 3; i++) E(ctx, trim, cx, top + h * (.24 + i * .17 + (i ? .03 : 0)), w * .018, w * .018);
}

// Çarşıda satılan atlar: ahır bölmesinde, ayakta, kendi çulu ve yularıyla
const HORSE_PIC = {
  at_turkmen:  { coat: "#7a4a2a", mane: "#2a1a10", cul: "#2c4f7c", trim: "#e3c06a", sock: true },
  at_arap:     { coat: "#f0ebe0", mane: "#9a9284", cul: "#7a1f2b", trim: "#e3c06a", dapple: true },
  at_kuheylan: { coat: "#2f241e", mane: "#100a06", cul: "#1e4a2e", trim: "#f0d79a", star: true, sock: true },
};
function horseStall(ctx, w, h, P) {
  // tahta duvar, kirişler, pencereden ışık
  ctx.fillStyle = "#6a4426"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#4a2c16"; ctx.lineWidth = Math.max(1, w * 0.006);
  for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(0, h * k / 9 * 0.8); ctx.lineTo(w, h * k / 9 * 0.8); ctx.stroke(); }
  ctx.fillStyle = "#3a2210"; ctx.fillRect(0, 0, w, h * 0.06); ctx.fillRect(w * 0.08, 0, w * 0.04, h * 0.8); ctx.fillRect(w * 0.88, 0, w * 0.04, h * 0.8);
  ctx.fillStyle = "#f4dc9a"; ctx.fillRect(w * 0.62, h * 0.12, w * 0.16, h * 0.16);
  ctx.strokeStyle = "#3a2210"; ctx.lineWidth = Math.max(1, w * 0.01); ctx.strokeRect(w * 0.62, h * 0.12, w * 0.16, h * 0.16);
  ctx.beginPath(); ctx.moveTo(w * 0.7, h * 0.12); ctx.lineTo(w * 0.7, h * 0.28); ctx.moveTo(w * 0.62, h * 0.2); ctx.lineTo(w * 0.78, h * 0.2); ctx.stroke();
  const lg = ctx.createLinearGradient(w * 0.62, h * 0.2, w * 0.4, h); lg.addColorStop(0, "rgba(255,230,160,.28)"); lg.addColorStop(1, "rgba(255,230,160,0)");
  ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(w * 0.62, h * 0.28); ctx.lineTo(w * 0.78, h * 0.28); ctx.lineTo(w * 0.62, h); ctx.lineTo(w * 0.22, h); ctx.closePath(); ctx.fill();
  // yemlik ve asılı eyer takımı
  ctx.fillStyle = "#5a3418"; ctx.fillRect(w * 0.12, h * 0.5, w * 0.16, h * 0.1); ctx.fillStyle = "#d8b860"; ctx.fillRect(w * 0.13, h * 0.48, w * 0.14, h * 0.03);
  ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = Math.max(1, w * 0.008); ctx.beginPath(); ctx.arc(w * 0.85, h * 0.18, w * 0.04, 0, Math.PI * 2); ctx.stroke();
  // saman döşeli zemin
  ctx.fillStyle = "#c8a85a"; ctx.fillRect(0, h * 0.8, w, h * 0.2);
  ctx.strokeStyle = "#e0c478"; ctx.lineWidth = Math.max(1, w * 0.005);
  for (let k = 0; k < 40; k++) { const x = ((k * 37) % 100) / 100 * w, y = h * 0.82 + ((k * 61) % 100) / 100 * h * 0.16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.03 * (k % 2 ? 1 : -1), y - h * 0.01); ctx.stroke(); }
  // at: ayakta, çullu
  const sz = Math.min(w * 0.6, h * 0.76), hx = w * 0.44, hy = h * 0.9;
  flatHorse(ctx, hx, hy, sz, 1.2, { coat: P.coat, mane: P.mane, tack: { cul: { col: P.cul, trim: P.trim } } });
  // çerçeve gölgesi
  const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
}
export function drawItem(ctx, w, h, it) {
  // zemin: altın çerçeveli bordo
  const g = ctx.createRadialGradient(w / 2, h * .4, 2, w / 2, h / 2, w * .7);
  g.addColorStop(0, "#5a1a26"); g.addColorStop(1, "#22070d");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const id = it.id;
  if (it.kind === "book") { book(ctx, w, h, id); return; }
  if (it.kind === "outfit") { kaftan(ctx, w, h, it.look || {}); return; }
  if (id === "sorguc") { drawFigure(ctx, w / 2, h * 1.88, h * .7, { robe: "#2f6b55", trim: "#e3c06a", head: "kavuk", plume: "#f4efe4" }, false); return; }
  if (it.kind === "tack") {
    const aim = { yular: [0.84, -0.66, 1.15], alin: [0.68, -0.86, 1.1], gogus: [0.5, -0.38, 0.95], eyer: [-0.02, -0.5, 0.95], cul: [-0.04, -0.38, 0.85] }[it.slot];
    const sz = h * aim[2];
    gallopHorse(ctx, w / 2 - aim[0] * sz, h / 2 - aim[1] * sz, sz, 0.5, { coat: "#c9b89c", mane: "#6a5a4a", tack: { [it.slot]: it.tack }, speed: 0.01 });
    return;
  }
  if (HORSE_PIC[id]) { horseStall(ctx, w, h, HORSE_PIC[id]); return; }
  if (id === "at_kuheylan") { gallopHorse(ctx, w * .42, h * .78, h * .5, 0.8, { coat: "#2f241e", mane: "#100a06" }); E(ctx, "#e3c06a", w * .72, h * .28, w * .03, w * .03); return; }
  if (id === "at_turkmen") { gallopHorse(ctx, w * .42, h * .78, h * .5, 0.4, { coat: "#7a4a2a", mane: "#2a1a10" }); return; }
  if (id === "at_arap") { gallopHorse(ctx, w * .42, h * .78, h * .5, 1.1, { coat: "#f0ebe0", mane: "#9a9284" }); E(ctx, "#7a1f2b", w * .4, h * .5, w * .1, h * .045); return; }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (drawEsya(ctx, w, h, id) || carsiItem(ctx, w, h, id)) return;
  switch (id) {
    case "misk":   // ağzı bağlı küçük deri kese, yanında misk tanesi
      ctx.fillStyle = "#6a4426"; ctx.beginPath(); ctx.moveTo(w * .36, h * .34); ctx.quadraticCurveTo(w * .18, h * .86, w * .5, h * .86); ctx.quadraticCurveTo(w * .82, h * .86, w * .64, h * .34); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .36, h * .36); ctx.lineTo(w * .64, h * .36); ctx.stroke();
      ctx.fillStyle = "#6a4426"; ctx.beginPath(); ctx.moveTo(w * .38, h * .34); ctx.lineTo(w * .32, h * .2); ctx.lineTo(w * .5, h * .28); ctx.lineTo(w * .68, h * .2); ctx.lineTo(w * .62, h * .34); ctx.fill();
      E(ctx, "#2a1a10", w * .78, h * .78, w * .06, w * .05); E(ctx, "#3a2414", w * .7, h * .84, w * .045, w * .04);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(240,220,190,${.5 - i * .12})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w * (.44 + i * .06), h * .16); ctx.quadraticCurveTo(w * (.4 + i * .06), h * .08, w * (.46 + i * .06), h * .02); ctx.stroke(); }
      break;
    case "venedik_ayna":   // gümüş çerçeveli el aynası
      ctx.fillStyle = "#c9ced6"; ctx.fillRect(w * .46, h * .62, w * .08, h * .3);
      E(ctx, "#c9ced6", w * .5, h * .4, w * .26, h * .28); E(ctx, "#9fb8cc", w * .5, h * .4, w * .2, h * .22);
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(w * .38, h * .3); ctx.lineTo(w * .46, h * .24); ctx.lineTo(w * .4, h * .46); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; E(ctx, "#e8ecf0", w * .5 + Math.cos(a) * w * .25, h * .4 + Math.sin(a) * h * .27, w * .02, w * .02); }
      break;
    case "cin_fincan":   // mavi-beyaz Çin porseleni
      ctx.fillStyle = "#f4f4f2"; ctx.beginPath(); ctx.moveTo(w * .16, h * .4); ctx.quadraticCurveTo(w * .5, h * .98, w * .84, h * .4); ctx.closePath(); ctx.fill();
      E(ctx, "#1f3f8a", w * .5, h * .4, w * .34, h * .05); E(ctx, "#f4f4f2", w * .5, h * .39, w * .31, h * .035);
      ctx.strokeStyle = "#1f3f8a"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = w * (.26 + i * .04), y = h * (.58 + Math.sin(i * 1.3) * .04); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      E(ctx, "#1f3f8a", w * .5, h * .7, w * .05, h * .03); ctx.fillStyle = "#f4f4f2"; ctx.fillRect(w * .4, h * .76, w * .2, h * .05); break;
    case "lal_yuzuk":   // altın yüzük, kırmızı lal taşı
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(w * .5, h * .6, w * .22, h * .2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(w * .38, h * .42); ctx.lineTo(w * .62, h * .42); ctx.lineTo(w * .56, h * .32); ctx.lineTo(w * .44, h * .32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c21f3a"; ctx.beginPath(); ctx.moveTo(w * .5, h * .14); ctx.lineTo(w * .62, h * .26); ctx.lineTo(w * .5, h * .38); ctx.lineTo(w * .38, h * .26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.moveTo(w * .5, h * .17); ctx.lineTo(w * .56, h * .24); ctx.lineTo(w * .5, h * .26); ctx.closePath(); ctx.fill(); break;
    case "hint_kumas":   // top kumaş, desenli
      ctx.fillStyle = "#c2552a"; ctx.fillRect(w * .16, h * .3, w * .56, h * .44);
      E(ctx, "#a8401e", w * .72, h * .52, w * .1, h * .22); E(ctx, "#e8b04a", w * .72, h * .52, w * .04, h * .1);
      for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 4; c2++) E(ctx, (r + c2) % 2 ? "#f2d07a" : "#2f6b55", w * (.24 + c2 * .12), h * (.4 + r * .12), w * .03, w * .03);
      ctx.fillStyle = "#c2552a"; ctx.beginPath(); ctx.moveTo(w * .16, h * .74); ctx.lineTo(w * .3, h * .9); ctx.lineTo(w * .4, h * .74); ctx.fill(); break;
    case "kemankes_oku":   // uzun, ince menzil oku
      ctx.strokeStyle = "#c9a46a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .14, h * .86); ctx.lineTo(w * .82, h * .18); ctx.stroke();
      ctx.fillStyle = "#cfd6de"; ctx.beginPath(); ctx.moveTo(w * .88, h * .12); ctx.lineTo(w * .76, h * .18); ctx.lineTo(w * .82, h * .24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#7a1f2b"; for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(w * (.2 + k * .06), h * (.8 - k * .06)); ctx.lineTo(w * (.1 + k * .06), h * (.78 - k * .06)); ctx.lineTo(w * (.16 + k * .06), h * (.92 - k * .06)); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * .4, h * .6); ctx.lineTo(w * .44, h * .56); ctx.stroke(); break;
    case "ipek_mendil":   // katlanmış ipek mendil, işlemeli köşe
      ctx.fillStyle = "#f0e2c8"; ctx.beginPath(); ctx.moveTo(w * .2, h * .3); ctx.lineTo(w * .8, h * .3); ctx.lineTo(w * .74, h * .74); ctx.lineTo(w * .26, h * .74); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e2cfa8"; ctx.beginPath(); ctx.moveTo(w * .2, h * .3); ctx.lineTo(w * .5, h * .56); ctx.lineTo(w * .8, h * .3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = 2; ctx.strokeRect(w * .3, h * .62, w * .4, h * .06);
      E(ctx, "#c23a5a", w * .66, h * .66, w * .04, w * .04); E(ctx, "#4f8a3a", w * .6, h * .67, w * .03, w * .02); break;
    case "cini_ibrik":   // firuze gövdeli ibrik, ince boyun, emzik ve kulp
      ctx.strokeStyle = "#1f5f9a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .66, h * .5); ctx.quadraticCurveTo(w * .86, h * .5, w * .84, h * .3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * .34, h * .56); ctx.quadraticCurveTo(w * .18, h * .5, w * .14, h * .32); ctx.stroke();
      E(ctx, "#f2efe6", w * .5, h * .62, w * .2, h * .22); E(ctx, "#2a8f9a", w * .5, h * .62, w * .14, h * .15);
      ctx.fillStyle = "#f2efe6"; ctx.fillRect(w * .45, h * .2, w * .1, h * .24); E(ctx, "#1f5f9a", w * .5, h * .2, w * .08, h * .03);
      E(ctx, "#b8402e", w * .5, h * .62, w * .05, w * .05); E(ctx, "#1f5f9a", w * .5, h * .86, w * .12, h * .03); break;
    case "od_agaci":   // kara, damarlı buhur ağacı parçaları ve tütsü dumanı
      ctx.fillStyle = "#4a2e1a"; ctx.beginPath(); ctx.moveTo(w * .2, h * .72); ctx.lineTo(w * .56, h * .56); ctx.lineTo(w * .62, h * .68); ctx.lineTo(w * .26, h * .84); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6a4426"; ctx.beginPath(); ctx.moveTo(w * .46, h * .78); ctx.lineTo(w * .8, h * .66); ctx.lineTo(w * .82, h * .76); ctx.lineTo(w * .5, h * .88); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(160,150,140,.8)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w * .58, h * .54); ctx.quadraticCurveTo(w * .46, h * .4, w * .58, h * .3); ctx.quadraticCurveTo(w * .7, h * .2, w * .56, h * .1); ctx.stroke(); break;
    case "cevizli_sucuk":   // ipe dizili, pekmezli kahverengi dizi
      ctx.strokeStyle = "#c9b08a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * .5, h * .06); ctx.lineTo(w * .5, h * .18); ctx.stroke();
      ctx.fillStyle = "#6a2e1e"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(w * .4, h * .16, w * .2, h * .74, w * .1) : ctx.rect(w * .4, h * .16, w * .2, h * .74); ctx.fill();
      for (let i = 0; i < 6; i++) E(ctx, "#8a4226", w * (.46 + (i % 2) * .08), h * (.24 + i * .11), w * .05, h * .04); break;
    case "kiris":   // halka yapılmış ipek kiriş, uçlarında ilmek
      ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w * .5, h * .5, w * .3, h * .26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#c9b08a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w * .5, h * .52, w * .24, h * .2, 0.3, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w * .22, h * .5, w * .06, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(w * .78, h * .5, w * .06, 0, Math.PI * 2); ctx.stroke(); break;
    case "cini_kase":
      ctx.fillStyle = "#f2efe6"; ctx.beginPath(); ctx.moveTo(w * .18, h * .45); ctx.quadraticCurveTo(w * .5, h * .95, w * .82, h * .45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2a5ea8"; for (let i = 0; i < 5; i++) E(ctx, "#2a5ea8", w * (.3 + i * .1), h * (.56 + (i % 2) * .06), w * .035, h * .03);
      E(ctx, "#2a5ea8", w * .5, h * .45, w * .32, h * .04); E(ctx, "#f2efe6", w * .5, h * .44, w * .3, h * .03);
      ctx.fillStyle = "#c33"; ctx.fillRect(w * .44, h * .74, w * .12, h * .05); break;
    case "tespih":
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; E(ctx, "#d9902a", w * .5 + Math.cos(a) * w * .25, h * .45 + Math.sin(a) * h * .22, w * .045, w * .045); }
      ctx.strokeStyle = "#a8641a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5, h * .67); ctx.lineTo(w * .5, h * .88); ctx.stroke(); E(ctx, "#c33", w * .5, h * .88, w * .05, w * .05); break;
    case "kalemlik":
      ctx.fillStyle = "#3a2414"; ctx.fillRect(w * .14, h * .42, w * .72, h * .22);
      for (let i = 0; i < 7; i++) E(ctx, i % 2 ? "#e8f0ff" : "#ffe8f4", w * (.22 + i * .095), h * .53, w * .03, h * .05);
      ctx.strokeStyle = "#d8c8a0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * .4); ctx.lineTo(w * .7, h * .22); ctx.stroke(); break;
    case "bicak":
      ctx.fillStyle = "#cfd6de"; ctx.beginPath(); ctx.moveTo(w * .2, h * .7); ctx.quadraticCurveTo(w * .5, h * .25, w * .78, h * .2); ctx.quadraticCurveTo(w * .6, h * .45, w * .3, h * .75); ctx.fill();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .14, h * .86); ctx.lineTo(w * .28, h * .72); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .2, h * .64); ctx.lineTo(w * .36, h * .8); ctx.stroke(); break;
    case "lale":
      ctx.strokeStyle = "#4f8a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5, h * .9); ctx.lineTo(w * .5, h * .45); ctx.stroke();
      ctx.fillStyle = "#d23a3a"; ctx.beginPath(); ctx.moveTo(w * .5, h * .5); ctx.quadraticCurveTo(w * .3, h * .45, w * .36, h * .15); ctx.lineTo(w * .44, h * .28); ctx.lineTo(w * .5, h * .1); ctx.lineTo(w * .56, h * .28); ctx.lineTo(w * .64, h * .15); ctx.quadraticCurveTo(w * .7, h * .45, w * .5, h * .5); ctx.fill();
      E(ctx, "#4f8a3a", w * .38, h * .7, w * .12, h * .04); break;
    case "yay":
      ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .3, h * .12); ctx.bezierCurveTo(w * .9, h * .3, w * .9, h * .7, w * .3, h * .88); ctx.stroke();
      ctx.strokeStyle = "#e8e0c8"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w * .3, h * .12); ctx.lineTo(w * .3, h * .88); ctx.stroke();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .7, h * .45); ctx.lineTo(w * .7, h * .55); ctx.stroke(); break;
    case "oklar":
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * w * .12;
        ctx.strokeStyle = "#a07a4a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5 + dx, h * .85); ctx.lineTo(w * .5 + dx, h * .2); ctx.stroke();
        ctx.fillStyle = "#cfd6de"; ctx.beginPath(); ctx.moveTo(w * .5 + dx, h * .1); ctx.lineTo(w * .46 + dx, h * .22); ctx.lineTo(w * .54 + dx, h * .22); ctx.fill();
        ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.moveTo(w * .5 + dx, h * .72); ctx.lineTo(w * .43 + dx, h * .86); ctx.lineTo(w * .57 + dx, h * .86); ctx.fill();
      } break;
    case "eyer":
      ctx.fillStyle = "#7a1f2b"; ctx.beginPath(); ctx.moveTo(w * .15, h * .5); ctx.quadraticCurveTo(w * .5, h * .25, w * .85, h * .5); ctx.lineTo(w * .78, h * .72); ctx.lineTo(w * .22, h * .72); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = "#5a3a22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .4, h * .72); ctx.lineTo(w * .4, h * .88); ctx.stroke(); ctx.fillStyle = "#c9a24a"; ctx.fillRect(w * .34, h * .86, w * .12, h * .05); break;
    case "kalkan":
      E(ctx, "#8a8f98", w * .5, h * .52, w * .3, w * .3); E(ctx, "#5e6470", w * .5, h * .52, w * .24, w * .24);
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w * .5, h * .52, w * .27, 0, Math.PI * 2); ctx.stroke();
      E(ctx, "#c9a24a", w * .5, h * .52, w * .07, w * .07);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; E(ctx, "#d8dce2", w * .5 + Math.cos(a) * w * .17, h * .52 + Math.sin(a) * w * .17, w * .02, w * .02); } break;
    case "yulaf":
      ctx.fillStyle = "#b89a62"; ctx.beginPath(); ctx.moveTo(w * .28, h * .3); ctx.quadraticCurveTo(w * .14, h * .9, w * .5, h * .9); ctx.quadraticCurveTo(w * .86, h * .9, w * .72, h * .3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#7a5a32"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * .32); ctx.lineTo(w * .7, h * .32); ctx.stroke();
      for (let i = 0; i < 5; i++) E(ctx, "#e8d090", w * (.36 + i * .07), h * .25, w * .025, h * .06); break;
    case "serbet":
      ctx.fillStyle = "rgba(240,240,250,.35)"; ctx.fillRect(w * .32, h * .25, w * .36, h * .55);
      ctx.fillStyle = "#d8547a"; ctx.fillRect(w * .34, h * .4, w * .32, h * .38);
      E(ctx, "#f2a0b8", w * .5, h * .4, w * .16, h * .03); E(ctx, "#e86a8a", w * .62, h * .2, w * .07, h * .07); break;
    case "helva":
      E(ctx, "#d8d0c0", w * .5, h * .7, w * .38, h * .1);
      ctx.fillStyle = "#c8903a"; ctx.beginPath(); ctx.moveTo(w * .22, h * .66); ctx.quadraticCurveTo(w * .5, h * .2, w * .78, h * .66); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) E(ctx, "#6a8a3a", w * (.36 + i * .09), h * (.48 - (i % 2) * .05), w * .025, h * .02); break;
    case "macun":
      ctx.fillStyle = "#3a6a8a"; ctx.fillRect(w * .3, h * .35, w * .4, h * .48);
      ctx.fillStyle = "#e3c06a"; ctx.fillRect(w * .28, h * .28, w * .44, h * .1);
      ctx.fillStyle = "#f2efe6"; ctx.fillRect(w * .36, h * .5, w * .28, h * .18);
      ctx.fillStyle = "#7a1f2b"; ctx.fillRect(w * .42, h * .56, w * .16, h * .06); break;
    case "gulyagi":
      ctx.fillStyle = "rgba(240,220,230,.5)"; ctx.beginPath(); ctx.moveTo(w * .42, h * .3); ctx.lineTo(w * .58, h * .3); ctx.quadraticCurveTo(w * .78, h * .55, w * .62, h * .86); ctx.lineTo(w * .38, h * .86); ctx.quadraticCurveTo(w * .22, h * .55, w * .42, h * .3); ctx.fill();
      ctx.fillStyle = "#e86a8a"; ctx.fillRect(w * .36, h * .58, w * .28, h * .26); E(ctx, "#c9a24a", w * .5, h * .24, w * .06, h * .07); break;
    case "hat_levha":
      ctx.fillStyle = "#c9a24a"; ctx.fillRect(w * .14, h * .22, w * .72, h * .56); ctx.fillStyle = "#1f3a2e"; ctx.fillRect(w * .19, h * .28, w * .62, h * .44);
      ctx.strokeStyle = "#f0d79a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w * .26, h * .56); ctx.bezierCurveTo(w * .38, h * .36, w * .5, h * .62, w * .62, h * .42); ctx.quadraticCurveTo(w * .7, h * .36, w * .74, h * .5); ctx.stroke();
      E(ctx, "#f0d79a", w * .44, h * .4, w * .02, w * .02); break;
    case "dogan":
      ctx.fillStyle = "#7a5a3a"; ctx.beginPath(); ctx.ellipse(w * .5, h * .55, w * .16, h * .24, -.2, 0, Math.PI * 2); ctx.fill();
      E(ctx, "#8a6a4a", w * .56, h * .3, w * .1, w * .1); ctx.fillStyle = "#e3c06a"; ctx.beginPath(); ctx.moveTo(w * .64, h * .3); ctx.lineTo(w * .74, h * .34); ctx.lineTo(w * .64, h * .36); ctx.fill();
      E(ctx, "#1a1008", w * .59, h * .28, w * .02, w * .02); ctx.fillStyle = "#5a3a22"; ctx.beginPath(); ctx.moveTo(w * .38, h * .5); ctx.lineTo(w * .2, h * .8); ctx.lineTo(w * .44, h * .7); ctx.fill();
      ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * .3, h * .86); ctx.lineTo(w * .72, h * .86); ctx.stroke(); break;
    case "kahve":
      E(ctx, "#e8e0d0", w * .5, h * .74, w * .3, h * .07);
      ctx.fillStyle = "#f2efe6"; ctx.beginPath(); ctx.moveTo(w * .32, h * .4); ctx.lineTo(w * .68, h * .4); ctx.lineTo(w * .62, h * .7); ctx.lineTo(w * .38, h * .7); ctx.fill();
      E(ctx, "#3a2014", w * .5, h * .41, w * .17, h * .035); ctx.fillStyle = "#2a5ea8"; ctx.fillRect(w * .35, h * .5, w * .3, h * .04);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * (.44 + i * .06), h * .34); ctx.quadraticCurveTo(w * (.4 + i * .06), h * .24, w * (.46 + i * .06), h * .14); ctx.stroke(); } break;
    case "nal":
      ctx.strokeStyle = "#a8aeb6"; ctx.lineWidth = w * .1; ctx.lineCap = "butt"; ctx.beginPath(); ctx.arc(w * .5, h * .46, w * .24, Math.PI * .85, Math.PI * 2.15); ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = Math.PI * (.95 + i * .22); E(ctx, "#4a4a50", w * .5 + Math.cos(a) * w * .24, h * .46 + Math.sin(a) * w * .24, w * .018, w * .018); } break;
    case "seyis_bahsis":
      ctx.fillStyle = "#7a5a32"; ctx.beginPath(); ctx.moveTo(w * .32, h * .38); ctx.quadraticCurveTo(w * .14, h * .86, w * .5, h * .86); ctx.quadraticCurveTo(w * .86, h * .86, w * .68, h * .38); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .32, h * .38); ctx.lineTo(w * .68, h * .38); ctx.stroke();
      for (let i = 0; i < 3; i++) E(ctx, "#e3c06a", w * (.4 + i * .1), h * .3 - (i % 2) * h * .04, w * .05, w * .05); break;
    case "kilic_celik": case "kilic_sam": case "kilic_zulfikar": {
      const blade = id === "kilic_celik" ? "#c8ced6" : id === "kilic_sam" ? "#a8b4c0" : "#d8dce2";
      ctx.fillStyle = blade; ctx.beginPath(); ctx.moveTo(w * .26, h * .74); ctx.quadraticCurveTo(w * .5, h * .4, w * .86, h * .14); ctx.quadraticCurveTo(w * .6, h * .5, w * .32, h * .8); ctx.closePath(); ctx.fill();
      if (id === "kilic_zulfikar") { ctx.strokeStyle = blade; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .8, h * .2); ctx.lineTo(w * .92, h * .2); ctx.moveTo(w * .8, h * .2); ctx.lineTo(w * .86, h * .06); ctx.stroke(); ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w * .34, h * .7); ctx.quadraticCurveTo(w * .5, h * .5, w * .7, h * .32); ctx.stroke(); }
      if (id === "kilic_sam") { ctx.strokeStyle = "rgba(70,80,95,.55)"; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(w * (.36 + i * .08), h * (.66 - i * .08)); ctx.lineTo(w * (.4 + i * .08), h * (.6 - i * .08)); ctx.stroke(); } }
      ctx.strokeStyle = id === "kilic_celik" ? "#8a8070" : "#e3c06a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * .18, h * .66); ctx.lineTo(w * .4, h * .86); ctx.stroke();
      ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(w * .26, h * .8); ctx.lineTo(w * .14, h * .92); ctx.stroke(); break;
    }
    case "yay_kemankes":
      ctx.strokeStyle = "#3a1a10"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(w * .3, h * .1); ctx.bezierCurveTo(w * .95, h * .25, w * .95, h * .75, w * .3, h * .9); ctx.stroke();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * .3, h * .1); ctx.bezierCurveTo(w * .95, h * .25, w * .95, h * .75, w * .3, h * .9); ctx.stroke();
      ctx.strokeStyle = "#e8e0c8"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(w * .3, h * .1); ctx.lineTo(w * .3, h * .9); ctx.stroke(); E(ctx, "#c33", w * .76, h * .5, w * .04, w * .04); break;
    case "cirit_takimi":
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * (.2 + i * .1), h * .88); ctx.lineTo(w * (.6 + i * .1), h * .14); ctx.stroke(); ctx.strokeStyle = "#7a1f2b"; ctx.beginPath(); ctx.moveTo(w * (.2 + i * .1), h * .88); ctx.lineTo(w * (.25 + i * .1), h * .79); ctx.stroke(); } break;
    case "zirh_deri":
      ctx.fillStyle = "#7a4a22"; ctx.beginPath(); ctx.moveTo(w * .3, h * .18); ctx.lineTo(w * .42, h * .26); ctx.lineTo(w * .58, h * .26); ctx.lineTo(w * .7, h * .18); ctx.lineTo(w * .8, h * .36); ctx.lineTo(w * .72, h * .42); ctx.lineTo(w * .72, h * .86); ctx.lineTo(w * .28, h * .86); ctx.lineTo(w * .28, h * .42); ctx.lineTo(w * .2, h * .36); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#a06a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * .5, h * .28); ctx.lineTo(w * .5, h * .86); ctx.stroke(); break;
    case "zirh_zincir":
      ctx.fillStyle = "#8a9098"; ctx.beginPath(); ctx.moveTo(w * .3, h * .18); ctx.lineTo(w * .42, h * .26); ctx.lineTo(w * .58, h * .26); ctx.lineTo(w * .7, h * .18); ctx.lineTo(w * .82, h * .42); ctx.lineTo(w * .72, h * .46); ctx.lineTo(w * .74, h * .88); ctx.lineTo(w * .26, h * .88); ctx.lineTo(w * .28, h * .46); ctx.lineTo(w * .18, h * .42); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(220,226,232,.6)"; ctx.lineWidth = 1; for (let y = .3; y < .86; y += .05) for (let x = .32; x < .7; x += .05) { ctx.beginPath(); ctx.arc(w * x, h * y, w * .015, 0, Math.PI * 2); ctx.stroke(); } break;
    case "bileyci":
      E(ctx, "#6a6a6a", w * .5, h * .7, w * .26, h * .1); E(ctx, "#8a8a8a", w * .5, h * .5, w * .22, w * .22); E(ctx, "#5a5a5a", w * .5, h * .5, w * .05, w * .05);
      ctx.strokeStyle = "#d8dce2"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * .2, h * .2); ctx.lineTo(w * .52, h * .38); ctx.stroke();
      for (let i = 0; i < 6; i++) E(ctx, "#f0c040", w * (.56 + i * .04), h * (.32 - (i % 2) * .05), w * .012, w * .012); break;
    case "muzisyen":
      ctx.strokeStyle = "#c9a26a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * .2, h * .84); ctx.lineTo(w * .46, h * .16); ctx.stroke();
      for (let i = 0; i < 4; i++) E(ctx, "#3a2414", w * (.27 + i * .045), h * (.66 - i * .12), w * .012, w * .012);
      E(ctx, "#8a5a2a", w * .66, h * .62, w * .17, h * .2); E(ctx, "#3a2414", w * .66, h * .6, w * .05, w * .05);
      ctx.strokeStyle = "#6a4020"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * .66, h * .44); ctx.lineTo(w * .74, h * .14); ctx.stroke(); break;
    case "hekimbasi":
      ctx.fillStyle = "#e8dcc0"; ctx.fillRect(w * .3, h * .34, w * .4, h * .5); ctx.fillStyle = "#4f6a48"; ctx.fillRect(w * .28, h * .26, w * .44, h * .1);
      ctx.fillStyle = "#b0222e"; ctx.fillRect(w * .46, h * .46, w * .08, h * .26); ctx.fillRect(w * .38, h * .55, w * .24, h * .08); break;
    case "hamam_kese":
      ctx.fillStyle = "#d8cbb0"; ctx.fillRect(w * .26, h * .3, w * .48, h * .44); ctx.strokeStyle = "#a8452f"; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(w * .26, h * (.36 + i * .1)); ctx.lineTo(w * .74, h * (.36 + i * .1)); ctx.stroke(); }
      for (let i = 0; i < 5; i++) E(ctx, "rgba(255,255,255,.7)", w * (.2 + i * .15), h * (.2 + (i % 2) * .08), w * .04, w * .04); break;
    case "iznik_tabak":
      E(ctx, "#f4f1ea", w * .5, h * .52, w * .36, h * .34); E(ctx, "#2a5ea8", w * .5, h * .52, w * .36, h * .34); E(ctx, "#f4f1ea", w * .5, h * .52, w * .33, h * .31);
      for (let i = 0; i < 3; i++) { const x = w * (.38 + i * .12); ctx.strokeStyle = "#3a8a5a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, h * .72); ctx.lineTo(x, h * .46); ctx.stroke();
        ctx.fillStyle = "#c8282a"; ctx.beginPath(); ctx.moveTo(x, h * .48); ctx.quadraticCurveTo(x - w * .06, h * .4, x - w * .03, h * .3); ctx.lineTo(x, h * .36); ctx.lineTo(x + w * .03, h * .3); ctx.quadraticCurveTo(x + w * .06, h * .4, x, h * .48); ctx.fill(); }
      break;
    case "bulbul":
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(w * .5, h * .42, w * .28, Math.PI, 0); ctx.lineTo(w * .78, h * .84); ctx.lineTo(w * .22, h * .84); ctx.closePath(); ctx.stroke();
      for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(w * (.22 + i * .093), h * .84); ctx.lineTo(w * (.22 + i * .093), h * (.42 - Math.sin(i / 6 * Math.PI) * .2)); ctx.stroke(); }
      E(ctx, "#8a6a4a", w * .5, h * .62, w * .1, h * .07); E(ctx, "#9a7a5a", w * .58, h * .55, w * .05, w * .05); ctx.fillStyle = "#e3c06a"; ctx.beginPath(); ctx.moveTo(w * .62, h * .55); ctx.lineTo(w * .67, h * .56); ctx.lineTo(w * .62, h * .57); ctx.fill();
      ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * .7); ctx.lineTo(w * .7, h * .7); ctx.stroke(); break;
    case "zihgir":
      ctx.strokeStyle = "#d8dce2"; ctx.lineWidth = w * .09; ctx.beginPath(); ctx.ellipse(w * .5, h * .52, w * .2, h * .16, -.3, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#a8aeb6"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w * .5, h * .52, w * .2, h * .16, -.3, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#d8dce2"; ctx.beginPath(); ctx.moveTo(w * .62, h * .36); ctx.lineTo(w * .86, h * .22); ctx.lineTo(w * .7, h * .44); ctx.fill(); E(ctx, "#c3263a", w * .5, h * .36, w * .035, w * .035); break;
    case "tavla":
      ctx.fillStyle = "#2a1a12"; ctx.fillRect(w * .14, h * .26, w * .72, h * .5); ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 2; ctx.strokeRect(w * .14, h * .26, w * .72, h * .5);
      ctx.fillStyle = "#e8dcc0"; ctx.fillRect(w * .49, h * .26, w * .02, h * .5);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#8a1a24" : "#e8dcc0"; ctx.beginPath(); ctx.moveTo(w * (.16 + i * .055), h * .28); ctx.lineTo(w * (.2 + i * .055), h * .46); ctx.lineTo(w * (.24 + i * .055), h * .28); ctx.fill(); }
      E(ctx, "#f4efe4", w * .66, h * .62, w * .04, w * .04); E(ctx, "#1a1008", w * .74, h * .62, w * .04, w * .04);
      ctx.fillStyle = "#f4efe4"; ctx.fillRect(w * .6, h * .34, w * .08, w * .08); E(ctx, "#1a1008", w * .64, h * .34 + w * .04, w * .01, w * .01); break;
    case "kahve_kese":
      ctx.fillStyle = "#8a6a3a"; ctx.beginPath(); ctx.moveTo(w * .3, h * .36); ctx.quadraticCurveTo(w * .14, h * .88, w * .5, h * .88); ctx.quadraticCurveTo(w * .86, h * .88, w * .7, h * .36); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * .36); ctx.lineTo(w * .7, h * .36); ctx.stroke();
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(w * (.36 + (i % 3) * .1), h * (.24 + Math.floor(i / 3) * .07)); ctx.rotate(.4 * i); E(ctx, "#3a2014", 0, 0, w * .035, h * .025); ctx.restore(); } break;
    case "ebru":
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(w * (.42 + i * .06), h * (.5 - i * .04)); ctx.rotate(-.12 + i * .1); ctx.fillStyle = ["#f0e4c8", "#e8d8b8", "#f4ead2"][i]; ctx.fillRect(-w * .28, -h * .22, w * .56, h * .44); ctx.restore(); }
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = ["#2a5ea8", "#c33a3a", "#3a8a5a"][i % 3]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .3, h * (.36 + i * .05)); ctx.bezierCurveTo(w * .42, h * (.28 + i * .05), w * .56, h * (.46 + i * .05), w * .72, h * (.34 + i * .05)); ctx.stroke(); } break;
    case "seccade":
      ctx.fillStyle = "#8a1a24"; ctx.fillRect(w * .24, h * .14, w * .52, h * .74); ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 3; ctx.strokeRect(w * .28, h * .18, w * .44, h * .66);
      ctx.fillStyle = "#1f3a5a"; ctx.beginPath(); ctx.moveTo(w * .34, h * .78); ctx.lineTo(w * .34, h * .38); ctx.quadraticCurveTo(w * .5, h * .2, w * .66, h * .38); ctx.lineTo(w * .66, h * .78); ctx.closePath(); ctx.fill();
      E(ctx, "#e3c06a", w * .5, h * .5, w * .05, w * .05); for (let i = 0; i < 5; i++) { ctx.fillStyle = "#e8dcc0"; ctx.fillRect(w * (.26 + i * .11), h * .88, w * .02, h * .06); } break;
    case "frenk_saati":
      E(ctx, "#b8862a", w * .5, h * .54, w * .28, w * .28); E(ctx, "#f2ead6", w * .5, h * .54, w * .22, w * .22);
      ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(w * .5 + Math.cos(a) * w * .18, h * .54 + Math.sin(a) * w * .18); ctx.lineTo(w * .5 + Math.cos(a) * w * .21, h * .54 + Math.sin(a) * w * .21); ctx.stroke(); }
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5, h * .54); ctx.lineTo(w * .5, h * .54 - w * .14); ctx.moveTo(w * .5, h * .54); ctx.lineTo(w * .6, h * .58); ctx.stroke();
      E(ctx, "#b8862a", w * .5, h * .22, w * .05, w * .04); break;
    case "kina":
      ctx.fillStyle = "#4f7a2a"; ctx.beginPath(); ctx.moveTo(w * .3, h * .4); ctx.quadraticCurveTo(w * .16, h * .88, w * .5, h * .88); ctx.quadraticCurveTo(w * .84, h * .88, w * .7, h * .4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c33a2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * .3, h * .4); ctx.lineTo(w * .7, h * .4); ctx.stroke();
      E(ctx, "#b8552a", w * .5, h * .34, w * .16, h * .06); break;
    case "kece_kulah":
      ctx.fillStyle = "#6a5a42"; ctx.beginPath(); ctx.moveTo(w * .22, h * .8); ctx.quadraticCurveTo(w * .3, h * .2, w * .5, h * .16); ctx.quadraticCurveTo(w * .7, h * .2, w * .78, h * .8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5a4a34"; ctx.fillRect(w * .2, h * .74, w * .6, h * .1);
      for (let i = 0; i < 14; i++) { ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(w * (.3 + (i * 37 % 40) / 100), h * (.3 + (i * 53 % 40) / 100), 2, 2); } break;
    case "frenk_sapka":
      E(ctx, "#1a1a22", w * .5, h * .66, w * .4, h * .1); ctx.fillStyle = "#1a1a22"; ctx.fillRect(w * .32, h * .34, w * .36, h * .32); E(ctx, "#1a1a22", w * .5, h * .34, w * .18, h * .05);
      ctx.fillStyle = "#c9a24a"; ctx.fillRect(w * .32, h * .56, w * .36, h * .05);
      ctx.strokeStyle = "#f4efe4"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * .66, h * .5); ctx.quadraticCurveTo(w * .9, h * .3, w * .82, h * .12); ctx.stroke(); break;
    case "ipek_kordon":
      ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 4; ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 3.2, r = w * (.08 + i / 40 * .22); const x = w * .5 + Math.cos(a) * r, y = h * .5 + Math.sin(a) * r * .8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.5; ctx.stroke(); break;
    case "hancer_sam":
      ctx.fillStyle = "#b8c2cc"; ctx.beginPath(); ctx.moveTo(w * .3, h * .62); ctx.quadraticCurveTo(w * .55, h * .35, w * .84, h * .16); ctx.quadraticCurveTo(w * .62, h * .48, w * .36, h * .7); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(90,100,110,.6)"; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(w * (.4 + i * .08), h * (.56 - i * .08)); ctx.quadraticCurveTo(w * (.44 + i * .08), h * (.5 - i * .08), w * (.42 + i * .08), h * (.46 - i * .08)); ctx.stroke(); }
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * .24, h * .56); ctx.lineTo(w * .42, h * .74); ctx.stroke();
      ctx.strokeStyle = "#3f8a6a"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(w * .3, h * .7); ctx.lineTo(w * .16, h * .86); ctx.stroke(); E(ctx, "#c33", w * .33, h * .65, w * .03, w * .03); break;
    case "gulsuyu":
      ctx.fillStyle = "rgba(240,200,210,.85)"; ctx.beginPath(); ctx.moveTo(w * .4, h * .36); ctx.lineTo(w * .6, h * .36); ctx.quadraticCurveTo(w * .8, h * .62, w * .66, h * .86); ctx.lineTo(w * .34, h * .86); ctx.quadraticCurveTo(w * .2, h * .62, w * .4, h * .36); ctx.fill();
      ctx.fillStyle = "#c9cdd2"; ctx.fillRect(w * .43, h * .2, w * .14, h * .16); E(ctx, "#c9cdd2", w * .5, h * .18, w * .06, h * .04);
      E(ctx, "#c2304a", w * .5, h * .64, w * .08, w * .07); E(ctx, "#e05a70", w * .5, h * .62, w * .04, w * .035); break;
    case "siyasetname_nusha":
      ctx.fillStyle = "#3a1a10"; ctx.fillRect(w * .18, h * .24, w * .64, h * .56); ctx.fillStyle = "#6a3a22"; ctx.fillRect(w * .2, h * .22, w * .6, h * .56);
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2; ctx.strokeRect(w * .26, h * .28, w * .48, h * .44);
      E(ctx, "#e3c06a", w * .5, h * .5, w * .1, h * .1); E(ctx, "#6a3a22", w * .5, h * .5, w * .06, h * .06); E(ctx, "#e3c06a", w * .5, h * .5, w * .025, h * .025); break;
    case "deri_kemer":
      ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(w * .5, h * .55, w * .32, h * .2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#a06a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(w * .5, h * .55, w * .32, h * .2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 4; ctx.strokeRect(w * .44, h * .66, w * .12, h * .14); break;
    case "kara_lale":
      ctx.strokeStyle = "#4f8a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * .5, h * .9); ctx.lineTo(w * .5, h * .45); ctx.stroke();
      ctx.fillStyle = "#2a1020"; ctx.beginPath(); ctx.moveTo(w * .5, h * .5); ctx.quadraticCurveTo(w * .3, h * .45, w * .36, h * .15); ctx.lineTo(w * .44, h * .26); ctx.lineTo(w * .5, h * .12); ctx.lineTo(w * .56, h * .26); ctx.lineTo(w * .64, h * .15); ctx.quadraticCurveTo(w * .7, h * .45, w * .5, h * .5); ctx.fill();
      E(ctx, "#4f8a3a", w * .38, h * .7, w * .12, h * .04); break;
    case "safran":
      E(ctx, "#e8dcc0", w * .5, h * .7, w * .3, h * .1); for (let i = 0; i < 14; i++) { ctx.strokeStyle = i % 3 ? "#c8401a" : "#e8902a"; ctx.lineWidth = 2; const x = w * (.3 + (i * 37 % 40) / 100); ctx.beginPath(); ctx.moveTo(x, h * .68); ctx.lineTo(x + w * .05, h * .6); ctx.stroke(); } break;
    case "y_corba": case "y_borek": case "y_tandir": case "y_baklava": case "y_zerde": case "y_pilav": case "y_keskek": case "y_sarma": {
      const col = { y_corba: "#c8752a", y_borek: "#e8c87a", y_tandir: "#8a4a22", y_baklava: "#d8a84a", y_zerde: "#f0b820", y_pilav: "#f4ecd8", y_keskek: "#d8c29a", y_sarma: "#5a7a2a" }[id];
      E(ctx, "#b87a3a", w * .5, h * .66, w * .38, h * .16); E(ctx, "#d89a5a", w * .5, h * .62, w * .34, h * .12);
      E(ctx, col, w * .5, h * .6, w * .28, h * .09);
      if (id === "y_baklava") { ctx.strokeStyle = "rgba(90,60,20,.6)"; ctx.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(w * (.5 + i * .1) - w * .06, h * .54); ctx.lineTo(w * (.5 + i * .1) + w * .06, h * .66); ctx.stroke(); } E(ctx, "#6a9a3a", w * .5, h * .6, w * .04, h * .02); }
      if (id === "y_pilav") { for (let i = 0; i < 40; i++) E(ctx, "#fffaf0", w * (.3 + ((i * 37) % 40) / 100), h * (.55 + ((i * 53) % 10) / 100), w * .012, w * .006); for (let i = 0; i < 4; i++) E(ctx, "#8a4a22", w * (.4 + i * .06), h * (.56 + (i % 2) * .03), w * .025, w * .02); }
      if (id === "y_keskek") { E(ctx, "#f0c040", w * .5, h * .57, w * .08, h * .03); E(ctx, "#c0401a", w * .5, h * .57, w * .02, w * .015); }
      if (id === "y_sarma") for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(w * (.32 + (i % 4) * .12), h * (.56 + Math.floor(i / 4) * .06)); ctx.rotate(.25); E(ctx, "#4a6a20", 0, 0, w * .055, w * .022); ctx.strokeStyle = "rgba(200,220,140,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-w * .04, 0); ctx.lineTo(w * .04, 0); ctx.stroke(); ctx.restore(); }
      if (id === "y_zerde") for (let i = 0; i < 6; i++) E(ctx, "#b0202a", w * (.38 + i * .05), h * (.58 + (i % 2) * .03), w * .015, w * .015);
      if (id === "y_tandir") { ctx.strokeStyle = "#f0e6d0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * .4, h * .58); ctx.lineTo(w * .62, h * .52); ctx.stroke(); }
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * (.4 + i * .1), h * .44); ctx.quadraticCurveTo(w * (.44 + i * .1), h * .34, w * (.4 + i * .1), h * .24); ctx.stroke(); }
      break;
    }
    case "ulak":
      ctx.fillStyle = "#efe2c2"; ctx.save(); ctx.translate(w * .5, h * .5); ctx.rotate(-.15); ctx.fillRect(-w * .3, -h * .2, w * .6, h * .4); ctx.restore();
      E(ctx, "#a01a24", w * .5, h * .52, w * .1, w * .1);
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w * .12, h * .2); ctx.lineTo(w * .3, h * .2); ctx.moveTo(w * .08, h * .3); ctx.lineTo(w * .24, h * .3); ctx.stroke(); break;
  }
}

// ---------- Kütahya çarşısının malları: her birinin kendi küçük resmi
function sackIco(ctx, w, h, col, grain) {   // ağzı açık çuval, üstünde tepeleme, önünde dökülmüş taneler
  ctx.fillStyle = "#b89a6a"; ctx.beginPath(); ctx.moveTo(w * .28, h * .42); ctx.lineTo(w * .72, h * .42); ctx.lineTo(w * .78, h * .86); ctx.lineTo(w * .22, h * .86); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7a6040"; ctx.lineWidth = 1.5; ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.strokeStyle = "rgba(120,96,64,.4)"; ctx.beginPath(); ctx.moveTo(w * (.3 + i * .13), h * .46); ctx.lineTo(w * (.28 + i * .14), h * .84); ctx.stroke(); }
  E(ctx, "#a88a5a", w * .5, h * .42, w * .25, h * .07); E(ctx, col, w * .5, h * .39, w * .21, h * .08); E(ctx, col, w * .5, h * .34, w * .13, h * .07);
  for (let i = 0; i < 9; i++) { const x = w * (.16 + ((i * 37) % 70) / 100), y = h * (.88 + (i % 3) * .025); grain(x, y, i); }
}
function jarIco(ctx, w, h, glass, fill, lid) {
  E(ctx, glass, w * .5, h * .62, w * .22, h * .26); E(ctx, fill, w * .5, h * .67, w * .18, h * .2);
  ctx.fillStyle = lid; ctx.fillRect(w * .34, h * .3, w * .32, h * .08); ctx.fillStyle = "#e8dcc4"; ctx.fillRect(w * .32, h * .34, w * .36, h * .04);
  E(ctx, "rgba(255,255,255,.4)", w * .4, h * .56, w * .03, h * .1);
}
function loaf(ctx, x, y, rx, ry, col) { E(ctx, col, x, y, rx, ry); E(ctx, "rgba(255,230,170,.5)", x - rx * .2, y - ry * .3, rx * .55, ry * .4); }
function carsiItem(ctx, w, h, id) {
  const L = (x0, y0, x1, y1, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  switch (id) {
    case "b_karabiber": sackIco(ctx, w, h, "#2a2018", (x, y) => E(ctx, "#2a2018", x, y, w * .018, w * .018)); for (let i = 0; i < 12; i++) E(ctx, "#4a3a2a", w * (.38 + (i * 13 % 24) / 100), h * (.33 + (i % 3) * .02), w * .012, w * .012); return true;
    case "b_tarcin": for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(w * (.3 + i * .1), h * .55); ctx.rotate(-.5 + i * .08); ctx.fillStyle = "#9a5a2a"; ctx.fillRect(-w * .03, -h * .28, w * .06, h * .56); ctx.strokeStyle = "#6a3a1a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -h * .28); ctx.lineTo(0, h * .28); ctx.stroke(); E(ctx, "#c88a4a", 0, -h * .28, w * .03, w * .015); ctx.restore(); }
      L(w * .25, h * .58, w * .75, h * .5, "#c9a24a", 3); return true;
    case "b_karanfil": for (let i = 0; i < 9; i++) { const x = w * (.24 + (i % 3) * .24 + (i > 5 ? .1 : 0)), y = h * (.34 + Math.floor(i / 3) * .2); ctx.save(); ctx.translate(x, y); ctx.rotate(i * .7); L(0, 0, 0, h * .14, "#5a2a1a", 3); E(ctx, "#7a3a22", 0, -h * .015, w * .03, w * .03); for (let k = 0; k < 4; k++) E(ctx, "#8a4a2a", Math.cos(k * 1.57) * w * .025, -h * .015 + Math.sin(k * 1.57) * w * .025, w * .012, w * .012); ctx.restore(); } return true;
    case "b_zencefil": ctx.fillStyle = "#c8a060"; ctx.beginPath(); ctx.moveTo(w * .2, h * .62); ctx.quadraticCurveTo(w * .3, h * .45, w * .42, h * .55); ctx.quadraticCurveTo(w * .46, h * .32, w * .56, h * .42); ctx.quadraticCurveTo(w * .66, h * .3, w * .74, h * .44); ctx.quadraticCurveTo(w * .84, h * .56, w * .72, h * .66); ctx.quadraticCurveTo(w * .5, h * .74, w * .2, h * .62); ctx.fill();
      ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 1.2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(w * (.3 + i * .08), h * (.56 + (i % 2) * .04), w * .03, .3, 2.5); ctx.stroke(); } E(ctx, "#f0dca0", w * .72, h * .6, w * .05, h * .04); return true;
    case "b_mastika": E(ctx, "#e8dcc4", w * .5, h * .72, w * .32, h * .1); for (let i = 0; i < 11; i++) { const x = w * (.3 + (i * 37 % 40) / 100), y = h * (.62 + (i % 3) * .04); ctx.fillStyle = "rgba(240,232,190,.95)"; ctx.beginPath(); ctx.moveTo(x, y - h * .05); ctx.quadraticCurveTo(x + w * .035, y, x, y + h * .03); ctx.quadraticCurveTo(x - w * .035, y, x, y - h * .05); ctx.fill(); E(ctx, "rgba(255,255,255,.7)", x - w * .008, y - h * .01, w * .006, h * .012); } return true;
    case "i_fistik": sackIco(ctx, w, h, "#9ab860", (x, y, i) => { E(ctx, "#d8c8a0", x, y, w * .028, w * .02); E(ctx, "#7a9a40", x + w * .004, y, w * .014, w * .01); }); return true;
    case "i_pirinc": sackIco(ctx, w, h, "#f4ecd8", (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i); E(ctx, "#fffaf0", 0, 0, w * .016, w * .007); ctx.restore(); }); return true;
    case "i_uzum": E(ctx, "#a07a4a", w * .5, h * .7, w * .34, h * .14); E(ctx, "#c8a070", w * .5, h * .66, w * .3, h * .1); for (let i = 0; i < 26; i++) E(ctx, i % 3 ? "#2a1424" : "#4a2a3a", w * (.26 + (i * 37 % 48) / 100), h * (.6 + (i * 11 % 10) / 100), w * .022, w * .018); return true;
    case "i_bugday": sackIco(ctx, w, h, "#d8b070", (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i * .8); E(ctx, "#c89a50", 0, 0, w * .016, w * .01); ctx.restore(); }); for (let i = 0; i < 3; i++) { L(w * (.66 + i * .05), h * .2, w * (.6 + i * .05), h * .5, "#c8a050", 1.5); for (let k = 0; k < 4; k++) E(ctx, "#d8b060", w * (.66 + i * .05) - k * w * .012, h * (.22 + k * .05), w * .012, w * .02); } return true;
    case "i_kayisi": E(ctx, "#a07a4a", w * .5, h * .72, w * .36, h * .12); for (let i = 0; i < 9; i++) { const x = w * (.28 + (i % 4) * .14 + (i > 3 ? .07 : 0)), y = h * (.56 + Math.floor(i / 4) * .08); E(ctx, "#e08a2a", x, y, w * .07, w * .055); E(ctx, "#b8601a", x + w * .01, y + h * .01, w * .03, w * .02); ctx.strokeStyle = "rgba(150,70,20,.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, w * .04, 3.6, 5.4); ctx.stroke(); } return true;
    case "i_bal": jarIco(ctx, w, h, "rgba(230,200,140,.5)", "#d89a2a", "#7a4a22"); ctx.strokeStyle = "#b8761a"; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const x = w * (.44 + i * .06), y = h * (.6 + k * .08); ctx.beginPath(); for (let a = 0; a < 6; a++) ctx.lineTo(x + Math.cos(a * 1.047) * w * .03, y + Math.sin(a * 1.047) * w * .03); ctx.closePath(); ctx.stroke(); }
      L(w * .7, h * .2, w * .58, h * .48, "#8a5a2a", 3); E(ctx, "#d89a2a", w * .58, h * .5, w * .03, h * .02); return true;
    case "c_kase": E(ctx, "#1f5f9a", w * .5, h * .52, w * .36, h * .1); ctx.fillStyle = "#2a9aa8"; ctx.beginPath(); ctx.moveTo(w * .14, h * .52); ctx.quadraticCurveTo(w * .2, h * .84, w * .5, h * .86); ctx.quadraticCurveTo(w * .8, h * .84, w * .86, h * .52); ctx.fill();
      E(ctx, "#f2efe6", w * .5, h * .52, w * .32, h * .08); for (let i = 0; i < 4; i++) { const x = w * (.26 + i * .16); ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(x - w * .03, h * .72); ctx.quadraticCurveTo(x, h * .6, x + w * .03, h * .72); ctx.fill(); L(x, h * .72, x, h * .8, "#1a6a3a", 1.5); } E(ctx, "#1f5f9a", w * .5, h * .9, w * .14, h * .03); return true;
    case "c_tabak": E(ctx, "#1f5f9a", w * .5, h * .54, w * .4, w * .4); E(ctx, "#f2efe6", w * .5, h * .54, w * .36, w * .36); ctx.strokeStyle = "#2a9aa8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w * .5, h * .54, w * .3, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(w * .5, h * .54); ctx.rotate(i * Math.PI / 4); ctx.fillStyle = i % 2 ? "#1f5f9a" : "#c0392b"; ctx.beginPath(); ctx.moveTo(0, -w * .04); ctx.quadraticCurveTo(w * .07, -w * .14, 0, -w * .25); ctx.quadraticCurveTo(-w * .07, -w * .14, 0, -w * .04); ctx.fill(); ctx.restore(); } E(ctx, "#e3c06a", w * .5, h * .54, w * .04, w * .04); return true;
    case "c_kandil": L(w * .5, h * .05, w * .5, h * .2, "#8a6a3a", 1.5); for (const d of [-1, 0, 1]) L(w * .5, h * .2, w * (.5 + d * .18), h * .36, "#8a6a3a", 1.2);
      ctx.fillStyle = "#f2efe6"; ctx.beginPath(); ctx.moveTo(w * .3, h * .36); ctx.lineTo(w * .7, h * .36); ctx.quadraticCurveTo(w * .86, h * .6, w * .6, h * .78); ctx.lineTo(w * .4, h * .78); ctx.quadraticCurveTo(w * .14, h * .6, w * .3, h * .36); ctx.fill();
      ctx.fillStyle = "#1f5f9a"; ctx.fillRect(w * .28, h * .46, w * .44, h * .05); for (let i = 0; i < 3; i++) E(ctx, "#c0392b", w * (.38 + i * .12), h * .62, w * .03, w * .03); E(ctx, "#2a9aa8", w * .5, h * .84, w * .1, h * .05); return true;
    case "c_karo": ctx.fillStyle = "#f2efe6"; ctx.fillRect(w * .18, h * .2, w * .64, h * .64); ctx.strokeStyle = "#1f5f9a"; ctx.lineWidth = 3; ctx.strokeRect(w * .2, h * .22, w * .6, h * .6);
      L(w * .5, h * .76, w * .5, h * .4, "#1a6a3a", 2); for (let i = 0; i < 3; i++) { const y = h * (.34 + i * .1); ctx.fillStyle = "#c0392b"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(w * .5 + Math.cos(k * 1.26) * w * .04, y + Math.sin(k * 1.26) * w * .04, w * .022, w * .012, k * 1.26, 0, Math.PI * 2); ctx.fill(); } }
      E(ctx, "#1a6a3a", w * .38, h * .66, w * .08, w * .025); E(ctx, "#1a6a3a", w * .62, h * .58, w * .08, w * .025); return true;
    case "y_zihgir": E(ctx, "#e8dcc4", w * .5, h * .56, w * .26, w * .22); E(ctx, "#5a2a1a", w * .5, h * .56, w * .14, w * .12); ctx.fillStyle = "#e8dcc4"; ctx.beginPath(); ctx.moveTo(w * .66, h * .44); ctx.quadraticCurveTo(w * .86, h * .5, w * .8, h * .7); ctx.lineTo(w * .7, h * .62); ctx.fill();
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(w * .5, h * .56, w * .2, 3.4, 5.6); ctx.stroke(); E(ctx, "rgba(255,255,255,.5)", w * .4, h * .48, w * .04, w * .02); return true;
    case "y_tirkes": ctx.save(); ctx.translate(w * .5, h * .55); ctx.rotate(-.3); ctx.fillStyle = "#8a3a2a"; ctx.fillRect(-w * .12, -h * .3, w * .24, h * .6); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(-w * .1, -h * .2, w * .2, h * .44);
      for (let i = 0; i < 3; i++) E(ctx, "#c9a24a", 0, -h * .1 + i * h * .12, w * .025, w * .025); for (let i = 0; i < 4; i++) { L(-w * .08 + i * w * .055, -h * .3, -w * .09 + i * w * .055, -h * .44, "#d8c8a0", 1.5); E(ctx, "#e8e0d0", -w * .09 + i * w * .055, -h * .45, w * .02, h * .03); } ctx.restore(); return true;
    case "y_yelek": for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(w * (.34 + i * .16), h * .55); ctx.rotate(-.3 + i * .3); ctx.fillStyle = i === 1 ? "#4a3a2a" : "#6a5a44"; ctx.beginPath(); ctx.moveTo(0, -h * .3); ctx.quadraticCurveTo(w * .11, -h * .05, 0, h * .3); ctx.quadraticCurveTo(-w * .08, 0, 0, -h * .3); ctx.fill();
      ctx.strokeStyle = "#e8dcc4"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -h * .3); ctx.lineTo(0, h * .3); ctx.stroke(); for (let k = 0; k < 6; k++) L(0, -h * .2 + k * h * .08, w * .06, -h * .24 + k * h * .08, "rgba(232,220,196,.4)", .8); ctx.restore(); } return true;
    case "y_puta": for (let i = 4; i >= 0; i--) E(ctx, i % 2 ? "#f2e8d0" : "#8a3a2a", w * .5, h * .55, w * (.08 + i * .07), w * (.08 + i * .07)); L(w * .2, h * .2, w * .48, h * .53, "#6a4a2a", 2.5); ctx.fillStyle = "#e8e0d0"; ctx.beginPath(); ctx.moveTo(w * .2, h * .2); ctx.lineTo(w * .14, h * .18); ctx.lineTo(w * .2, h * .12); ctx.fill(); return true;
    case "f_simit": ctx.strokeStyle = "#b8722a"; ctx.lineWidth = w * .1; ctx.beginPath(); ctx.ellipse(w * .5, h * .56, w * .26, h * .22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = "rgba(255,220,150,.5)"; ctx.lineWidth = w * .03; ctx.beginPath(); ctx.ellipse(w * .5, h * .54, w * .26, h * .22, 0, 3.6, 5.8); ctx.stroke();
      for (let i = 0; i < 40; i++) { const a = i * .5, r = w * (.22 + (i % 3) * .03); E(ctx, "#f4ead2", w * .5 + Math.cos(a) * r, h * .56 + Math.sin(a) * r * .85, w * .009, w * .006); } return true;
    case "f_pide": loaf(ctx, w * .5, h * .58, w * .36, h * .2, "#c8883a"); ctx.strokeStyle = "rgba(120,70,20,.5)"; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(w * (.26 + i * .14), h * .45); ctx.lineTo(w * (.3 + i * .14), h * .7); ctx.stroke(); } for (let i = 0; i < 30; i++) E(ctx, "#2a2020", w * (.22 + (i * 37 % 56) / 100), h * (.48 + (i * 13 % 18) / 100), w * .006, w * .004); return true;
    case "f_corek": ctx.save(); ctx.translate(w * .5, h * .56); for (let i = 0; i < 3; i++) { ctx.rotate(.5); E(ctx, "#c88a3a", 0, 0, w * .3 - i * w * .06, h * .1); } ctx.restore(); for (let i = 0; i < 24; i++) E(ctx, "#5a5a6a", w * (.28 + (i * 37 % 44) / 100), h * (.5 + (i * 11 % 12) / 100), w * .007, w * .007); return true;
    case "f_gevrek": for (let i = 0; i < 4; i++) { const x = w * (.3 + (i % 2) * .4), y = h * (.42 + Math.floor(i / 2) * .28); ctx.strokeStyle = "#c8883a"; ctx.lineWidth = w * .06; ctx.beginPath(); ctx.arc(x, y, w * .1, 0, Math.PI * 2); ctx.stroke(); for (let k = 0; k < 10; k++) E(ctx, "#f4ead2", x + Math.cos(k * .63) * w * .1, y + Math.sin(k * .63) * w * .1, w * .007, w * .005); } return true;
    case "f_tepsi": E(ctx, "#a87a3a", w * .5, h * .64, w * .42, h * .18); E(ctx, "#c89a5a", w * .5, h * .62, w * .38, h * .15); for (let i = 0; i < 10; i++) { const x = w * (.24 + (i % 5) * .13), y = h * (.56 + Math.floor(i / 5) * .1); E(ctx, "#e8c88a", x, y, w * .05, w * .035); E(ctx, "#f4e0b0", x - w * .01, y - h * .008, w * .025, w * .015); } return true;
  }
  return false;
}
