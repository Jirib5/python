// Şehre çıkış (Parti I): Kütahya çarşısı, Ulu Cami avlusu, kervansaray.
// flat.js'in sade çizim diliyle, aynı 1200×800'lük sanal sahnede çizilir.
import { _t } from "./i18n.js";
import { addFlat, H } from "./flat.js";
import { speaker } from "./face.js";

const { R, E, poly, archPath, person, seated, dk, sky, hills, wrap, ping, pdir, TAU, smoke, castle, castleHill, cypress, birdsV, ROOF, WOOD } = H;

export const CARSI_TALK = [
  [_t("Bu kâse kaça?"), _t("Sana on beş akçe, ağam.")],
  [_t("Taze kimyon geldi!"), _t("Halep'ten mi?")],
  [_t("Muhtesip geliyor!"), _t("Terazini düzelt, çabuk.")],
  [_t("Kumaşın eni dar."), _t("Bursa'dan geldi, eni bu.")],
];
export const CAMI_TALK = [
  [_t("Vaaz ne zaman?"), _t("İkindiden sonra.")],
  [_t("Abdest suyu buz gibi."), _t("Dağdan gelir, kardeşim.")],
  [_t("Şeyh Hamdi bugün kürsüde mi?"), _t("Cumaları hep o.")],
];
export const HAN_TALK = [
  [_t("Bursa yolu açık mı?"), _t("Açık, eşkıya yok.")],
  [_t("Develer yoruldu."), _t("Sabah yola çıkarız.")],
  [_t("Hancı, arpa var mı?"), _t("Var, parası peşin.")],
];

// ---------- çarşı: cumbalı dükkânlar, tenteler, tezgâhlar
function awning(ctx, x, w, y, a, b) {
  const n = Math.max(4, Math.round(w / 34)), sw = w / n;
  for (let i = 0; i < n; i++) poly(ctx, i % 2 ? a : b, [[x + i * sw, y], [x + (i + 1) * sw, y], [x + (i + 1) * sw + 6, y + 44], [x + i * sw + 6, y + 44]]);
  ctx.strokeStyle = dk(a, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 6, y + 44); ctx.lineTo(x + w + 6, y + 44); ctx.stroke();
  for (let i = 0; i <= n; i++) E(ctx, i % 2 ? a : b, x + 6 + i * sw, y + 46, 5, 6);
}
function shop(c, x, w, kind, open, keeper) {
  const { ctx, t } = c;
  // alt kat taş, üst kat ahşap cumba, kiremit saçak
  R(ctx, "#e6d4b0", x, 330, w, 270, "#a89268");
  R(ctx, "#c9a87a", x - 10, 210, w + 20, 120, "#8a6a42");
  for (let i = 0; i < 3; i++) { const wx = x + 22 + i * (w - 44) / 3; R(ctx, c.day < 0.4 && i === 1 ? "#ffcf6a" : "#4a3a2a", wx, 236, (w - 44) / 3 - 18, 62, "#8a6a42"); R(ctx, "#8a6a42", wx + ((w - 44) / 3 - 18) / 2 - 1, 236, 2, 62); }
  poly(ctx, ROOF, [[x - 28, 210], [x + w + 28, 210], [x + w + 6, 176], [x - 6, 176]]);
  ctx.strokeStyle = dk(ROOF, 0.6); ctx.lineWidth = 2; ctx.stroke();
  // dükkânın ağzı
  R(ctx, open ? "#3a2a1e" : "#6a4a2e", x + 14, 392, w - 28, 196);
  if (!open) { for (let i = 0; i < 6; i++) R(ctx, i % 2 ? "#7a5634" : "#6a4a2e", x + 14 + i * (w - 28) / 6, 392, (w - 28) / 6, 196, "#4a321e"); R(ctx, "#2a1c12", x + w / 2 - 6, 480, 12, 18); return; }
  // raflar ve mallar
  R(ctx, "#5a3e28", x + 20, 440, w - 40, 6); R(ctx, "#5a3e28", x + 20, 488, w - 40, 6);
  if (kind === "cini") {
    // tabaklar: beyaz zemin, lacivert kenar, ortada dört yapraklı lale; aralarda vazolar
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
      const px = x + 40 + i * (w - 80) / 4, py = 422 + r * 48;
      if ((i + r) % 3 === 2) { E(ctx, "#f2efe6", px, py + 6, 10, 12); R(ctx, "#f2efe6", px - 4, py - 12, 8, 8); E(ctx, "#2a8f9a", px, py + 6, 6, 7); continue; }
      E(ctx, "#1f5f9a", px, py, 15, 15); E(ctx, "#f2efe6", px, py, 12.5, 12.5);
      ctx.strokeStyle = "#2a8f9a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py + 8); ctx.lineTo(px, py - 1); ctx.stroke();
      ctx.fillStyle = "#1f5f9a"; ctx.beginPath(); ctx.moveTo(px - 5, py - 2); ctx.quadraticCurveTo(px, py - 12, px + 5, py - 2); ctx.quadraticCurveTo(px, py + 1, px - 5, py - 2); ctx.fill();
      E(ctx, "#2a8f9a", px - 5, py + 4, 3, 1.5); E(ctx, "#2a8f9a", px + 5, py + 4, 3, 1.5);
    }
  } else if (kind === "attar") {
    for (let i = 0; i < 7; i++) { const px = x + 34 + i * (w - 68) / 6; R(ctx, ["#c9a24a", "#8a3a2a", "#6a8a3a", "#b8892e"][i % 4], px - 9, 414, 18, 26, "#3a2a1e"); R(ctx, "#e8dcc4", px - 10, 410, 20, 6); }
    for (let i = 0; i < 6; i++) { const px = x + 38 + i * (w - 76) / 5; R(ctx, "#a89268", px - 10, 460, 20, 28, "#5a4430"); }
  } else if (kind === "kumas") {
    for (let i = 0; i < 6; i++) { const px = x + 34 + i * (w - 68) / 5, sw = Math.sin(t * 1.6 + i) * 4; poly(ctx, ["#7a1f2b", "#24406e", "#c9a24a", "#2f6b55", "#5a2a5e", "#b8402e"][i], [[px - 12, 400], [px + 12, 400], [px + 14 + sw, 540], [px - 10 + sw, 540]]); }
  } else if (kind === "bakir") {
    for (let i = 0; i < 6; i++) { const px = x + 36 + i * (w - 72) / 5; E(ctx, "#c87a3a", px, 470, 16, 14); R(ctx, "#a85a2a", px - 12, 456, 24, 5); ctx.fillStyle = "rgba(255,230,180,.55)"; ctx.beginPath(); ctx.ellipse(px - 5, 465, 4, 6, 0, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 4; i++) { const px = x + 48 + i * (w - 96) / 3; ctx.strokeStyle = "#a85a2a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, 400); ctx.lineTo(px, 412); ctx.stroke(); E(ctx, "#c87a3a", px, 420, 11, 9); }
  }
  // dükkâncı tezgâhın ardında
  if (keeper) person(ctx, x + w / 2, 596, 120, { act: "talk", t: t + x * 0.01, dir: x < 600 ? 1 : -1, robe: keeper.robe, hat: keeper.hat || "sarik", beard: keeper.beard, seed: x * 0.1 });
  // tezgâh: üstünde küfeler
  R(ctx, WOOD, x + 6, 540, w - 12, 50, "#4a2a16");
  if (kind === "attar") for (let i = 0; i < 4; i++) { const px = x + 40 + i * (w - 80) / 3; E(ctx, "#a07a4a", px, 540, 24, 9); E(ctx, ["#d8a03a", "#a8452f", "#7a5a3a", "#e8d68a"][i], px, 534, 20, 8); }
  if (kind === "cini") { E(ctx, "#f2efe6", x + 60, 534, 22, 7); ctx.strokeStyle = "#1f5f9a"; ctx.lineWidth = 2; ctx.stroke(); R(ctx, "#f2efe6", x + w - 80, 500, 22, 36, "#1f5f9a"); }
  if (kind === "kumas") for (let i = 0; i < 3; i++) R(ctx, ["#24406e", "#7a1f2b", "#c9a24a"][i], x + 30 + i * 70, 526 - i * 4, 60, 14, "#3a2a1e");
  awning(ctx, x - 4, w + 8, 344, kind === "cini" ? "#1f5f9a" : kind === "attar" ? "#a8452f" : kind === "kumas" ? "#2f6b55" : "#8a5a2a", "#efe3c8");
}
addFlat("sehir_carsi", c => {
  const { ctx, t, m } = c, open = m >= 480 && m < 1080;
  sky(ctx, m, 0, 0, 1200, 260, t);
  hills(ctx, "#93a6b0", 0, 170, 1200, 28, 3);
  castleHill(ctx, 960, 150, 120, 220, "#7d9a5a"); castle(ctx, 960, 150, 120, t);
  if (c.day > 0.3) birdsV(ctx, wrap(t * 40, -100, 1300), 70, 4, 8, t);
  // dükkânların ardındaki taş duvar ve aralardaki payeler
  R(ctx, "#c9b48a", 0, 200, 1200, 400);
  for (const px of [0, 280, 580, 880, 1180]) { R(ctx, "#b39c70", px, 196, 30, 404, "#8a7650"); R(ctx, "#9c8660", px - 4, 196, 38, 10); }
  const K = [{ robe: "#6a4a2a", hat: "sarik", beard: "#3a2414" }, { robe: "#3c5a6e", hat: "takke", beard: "#8a7a6a" }, { robe: "#5a2a4a", hat: "sarik" }, { robe: "#4a3a2a", hat: "takke", beard: "#2a1a10" }];
  shop(c, 20, 260, "attar", open, c.awake && K[0]);
  shop(c, 310, 270, "cini", open, c.awake && K[1]);
  shop(c, 610, 270, "kumas", open, c.awake && K[2]);
  shop(c, 910, 270, "bakir", open, c.awake && K[3]);
  // arnavut kaldırımı
  R(ctx, "#cdb88c", 0, 600, 1200, 200);
  ctx.fillStyle = "#bba274"; for (let j = 0; j < 6; j++) for (let i = 0; i < 26; i++) { const x = i * 48 + (j % 2) * 24, y = 616 + j * 32; ctx.beginPath(); ctx.ellipse(x, y, 20, 10, 0, 0, TAU); ctx.fill(); }
  R(ctx, "#a89268", 0, 598, 1200, 6);
  if (c.awake) {
    // gelip geçenler
    person(ctx, wrap(140 + t * 36, -80, 1280), 712, 132, { act: "walk", t, dir: 1, robe: "#8a6a3a", hat: "takke" });
    person(ctx, wrap(1100 - t * 30, -80, 1280), 744, 140, { act: "walk", t: t + 0.4, dir: -1, robe: "#5a2a4a", hat: "yasmak" });
    person(ctx, wrap(500 + t * 24, -80, 1280), 760, 146, { act: "carry", t: t + 0.7, dir: 1, robe: "#6a5a3a", hat: "sarik", item: "#c9a24a" });
    // çırak çocuk: elinde simit tablası koşturur
    const cx = wrap(1300 - t * 90, -200, 1500);
    person(ctx, cx, 690, 92, { act: "carry", t: t * 1.6, dir: -1, robe: "#9a6a3a", hat: "takke", hatColor: "#7a2a2a", item: "#d8a050" });
    // pazarlık edenler
    const sp = speaker(t, 0);
    person(ctx, 420, 700, 150, { act: "talk", t, dir: 1, robe: "#2f4a3a", hat: "sarik", beard: "#4a3020", seed: 2, say: sp === 0 });
    person(ctx, 492, 700, 150, { act: "talk", t: t + 1.3, dir: -1, robe: "#7a5a2a", hat: "sarik", seed: 3, say: sp === 1 });
    c.talk.push([CARSI_TALK, [420, 700 - 168], [492, 700 - 168], 0]);
  } else for (const lx of [295, 895]) { R(ctx, "#3a2a1e", lx - 1, 330, 2, 22); R(ctx, "#5a4430", lx - 9, 350, 18, 4); E(ctx, "#ffcf6a", lx, 364, 8, 11); R(ctx, "#5a4430", lx - 8, 374, 16, 4); c.lamps.push([lx, 364, 120]); }
}, 0.7);

// ---------- Ulu Cami: son cemaat yeri, kubbe, minare, şadırvan, güvercinler
addFlat("sehir_cami", c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 600, t);
  hills(ctx, "#93a6b0", 0, 470, 1200, 30, 5);
  for (const x of [70, 150, 1110]) cypress(ctx, x, 610, 200, t);
  // ana kütle ve kubbe
  R(ctx, "#e8dcc0", 230, 330, 700, 270, "#a89268");
  ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse(580, 330, 210, 170, 0, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = "#6f7882"; ctx.lineWidth = 3; ctx.stroke();
  R(ctx, "#e8dcc0", 370, 300, 420, 30, "#a89268");
  ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse(580, 300, 160, 130, 0, Math.PI, TAU); ctx.fill(); ctx.stroke();
  R(ctx, "#c9a24a", 577, 140, 6, 34); E(ctx, "#c9a24a", 580, 136, 8, 8);
  // kubbe kasnağındaki pencereler
  for (let i = 0; i < 7; i++) { const x = 440 + i * 46; ctx.fillStyle = "#4a5a6a"; ctx.beginPath(); archPath(ctx, x, x + 22, 300, 312, 330); ctx.fill(); }
  // son cemaat yeri: beş sivri kemer, üstünde küçük kubbeler
  R(ctx, "#efe3c8", 250, 440, 660, 160, "#a89268");
  for (let i = 0; i < 5; i++) {
    const x0 = 268 + i * 128, x1 = x0 + 108;
    ctx.fillStyle = "#3a3026"; ctx.beginPath(); archPath(ctx, x0, x1, 470, 510, 600); ctx.fill();
    ctx.strokeStyle = "#a8453a"; ctx.lineWidth = 6; ctx.setLineDash([14, 14]); ctx.beginPath(); archPath(ctx, x0, x1, 470, 510, 600); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, 440, 46, 30, 0, Math.PI, TAU); ctx.fill();
  }
  // orta kapı: çini pano ve kitabe
  R(ctx, "#1f5f9a", 520, 520, 120, 80, "#c9a24a"); R(ctx, "#2a2018", 552, 540, 56, 60);
  R(ctx, "#2f6b55", 500, 448, 160, 18, "#c9a24a");
  // minare: şerefe, külah
  R(ctx, "#ece2cc", 970, 120, 44, 480, "#a89268");
  R(ctx, "#d8cbb0", 958, 250, 68, 16, "#a89268"); R(ctx, "#d8cbb0", 962, 266, 60, 8);
  poly(ctx, "#8f98a2", [[966, 120], [1018, 120], [992, 40]]); R(ctx, "#c9a24a", 990, 22, 4, 20);
  for (let i = 0; i < 4; i++) R(ctx, "#cfc2a6", 976, 300 + i * 70, 32, 3);
  // müezzin: ezan vakitlerinde şerefede
  const ezan = [[300, 330], [740, 770], [930, 960], [1110, 1140], [1200, 1230]].some(([a, b]) => m >= a && m < b);
  if (ezan) person(ctx, 1000, 250, 42, { act: "talk", t, dir: -1, robe: "#e8e0cc", hat: "sarik" });
  // avlu döşemesi
  R(ctx, "#ddd0b0", 0, 600, 1200, 200);
  ctx.strokeStyle = "#c4b48c"; ctx.lineWidth = 2; for (let i = 0; i < 13; i++) { ctx.beginPath(); ctx.moveTo(i * 100, 600); ctx.lineTo(i * 100 - 60, 800); ctx.stroke(); }
  for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(0, 650 + j * 50); ctx.lineTo(1200, 650 + j * 50); ctx.stroke(); }
  // şadırvan: sekizgen havuz, direkler, sivri çatı
  const sx = 600, sy = 720;
  E(ctx, "#bfb08c", sx, sy, 170, 34); E(ctx, "#5a8aa0", sx, sy - 6, 150, 26);
  for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 5, px = sx + Math.cos(a) * 140, py = sy - 6 + Math.sin(a) * 24 - 20; if (py < sy - 30) R(ctx, "#efe3c8", px - 5, py - 150, 10, 150, "#a89268"); }
  poly(ctx, "#a8452f", [[sx - 170, sy - 170], [sx + 170, sy - 170], [sx, sy - 250]]); ctx.strokeStyle = "#7a2f20"; ctx.lineWidth = 2; ctx.stroke();
  R(ctx, "#a89268", sx - 172, sy - 172, 344, 6);
  for (let i = 0; i < 8; i++) { const x = sx - 120 + i * 34; ctx.strokeStyle = "rgba(220,240,250,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, sy - 40); ctx.quadraticCurveTo(x + 6, sy - 32, x + 4, sy - 14 + Math.sin(t * 6 + i) * 2); ctx.stroke(); }
  R(ctx, "#cfc2a6", sx - 150, sy - 44, 300, 14, "#a89268");
  // güvercinler: yem toplar, ara sıra kalkar
  for (let i = 0; i < 9; i++) {
    const fly = Math.sin(t * 0.5 + i) > 0.92, gx = 180 + ((i * 113) % 860) + Math.sin(t * 0.7 + i) * 18, gy = 770 - (i % 3) * 14 - (fly ? 40 + Math.sin(t * 9 + i) * 6 : 0);
    E(ctx, "#8a8e96", gx, gy, 9, 6); E(ctx, "#6a6e76", gx + 7, gy - 5, 4, 4);
    if (fly) { ctx.strokeStyle = "#6a6e76"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 10, gy - 6 - Math.sin(t * 14 + i) * 5); ctx.lineTo(gx, gy); ctx.lineTo(gx + 10, gy - 6 - Math.sin(t * 14 + i) * 5); ctx.stroke(); }
  }
  if (c.awake) {
    person(ctx, 340, 760, 130, { act: "bend", t, dir: 1, robe: "#3c5a6e", hat: "sarik", beard: "#4a3020" });
    person(ctx, wrap(980 - t * 22, 200, 1100), 690, 120, { act: "walk", t, dir: -1, robe: "#e8e0cc", hat: "sarik", beard: "#8a7a6a" });
    const sp = speaker(t, 1);
    person(ctx, 860, 740, 136, { act: "talk", t, dir: -1, robe: "#2f4a3a", hat: "sarik", seed: 5, say: sp === 1 });
    person(ctx, 790, 740, 136, { act: "talk", t: t + 1.1, dir: 1, robe: "#6a4a2a", hat: "takke", seed: 6, say: sp === 0 });
    c.talk.push([CAMI_TALK, [790, 740 - 152], [860, 740 - 152], 1]);
  }
  if (c.day < 0.5) c.lamps.push([580, 560, 120], [992, 258, 60]);
}, 0.75);

// ---------- kervansaray: iki katlı revaklı avlu, ortada köşk mescit, çöken develer, ocak
function kneelCamel(ctx, x, y, s, t, load, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const body = "#c49a64", chew = Math.sin(t * 3) * s * 0.01;
  E(ctx, "rgba(0,0,0,.2)", 0, 0, s * 0.5, s * 0.06);
  E(ctx, body, 0, -s * 0.16, s * 0.46, s * 0.16); E(ctx, body, -s * 0.06, -s * 0.3, s * 0.2, s * 0.14);
  E(ctx, "#a07a4a", -s * 0.3, -s * 0.03, s * 0.12, s * 0.04); E(ctx, "#a07a4a", s * 0.28, -s * 0.03, s * 0.12, s * 0.04);
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.1; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(s * 0.36, -s * 0.2); ctx.quadraticCurveTo(s * 0.58, -s * 0.28, s * 0.56, -s * 0.5); ctx.stroke();
  // baş: uzun burun, sarkık dudak, küçük kulak, kapalıca göz
  E(ctx, body, s * 0.6, -s * 0.53, s * 0.08, s * 0.065); E(ctx, body, s * 0.7, -s * 0.5 + chew, s * 0.07, s * 0.045);
  E(ctx, "#a07a4a", s * 0.75, -s * 0.47 + chew, s * 0.035, s * 0.022); E(ctx, body, s * 0.55, -s * 0.6, s * 0.02, s * 0.03);
  ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = Math.max(1.5, s * 0.01); ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.555, s * 0.014, 0.1, Math.PI - 0.1); ctx.stroke();
  ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = Math.max(1.5, s * 0.012); ctx.beginPath(); ctx.moveTo(s * 0.66, -s * 0.56); ctx.lineTo(s * 0.68, -s * 0.47); ctx.lineTo(s * 0.5, -s * 0.36); ctx.stroke();
  if (load) { R(ctx, load, -s * 0.34, -s * 0.48, s * 0.24, s * 0.24); R(ctx, dk(load, 0.8), s * 0.0, -s * 0.46, s * 0.22, s * 0.22); ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2; ctx.strokeRect(-s * 0.34, -s * 0.48, s * 0.24, s * 0.24); }
  ctx.restore();
}
addFlat("sehir_han", c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 200, t);
  // arka kanat: iki kat revak
  R(ctx, "#dccaa4", 0, 130, 1200, 470, "#9c8660");
  poly(ctx, ROOF, [[-20, 130], [1220, 130], [1200, 100], [0, 100]]);
  for (let fl = 0; fl < 2; fl++) {
    const top = fl ? 400 : 190, bot = fl ? 600 : 360;
    for (let i = 0; i < 8; i++) {
      const x0 = 24 + i * 148, x1 = x0 + 120;
      ctx.fillStyle = fl ? "#3a2e24" : "#4a3a2c"; ctx.beginPath(); archPath(ctx, x0, x1, top, top + 50, bot); ctx.fill();
      ctx.strokeStyle = "#a8453a"; ctx.lineWidth = 5; ctx.beginPath(); archPath(ctx, x0, x1, top, top + 50, bot); ctx.stroke();
      if (!fl && c.day < 0.45 && i % 3 === 1) { E(ctx, "#ffcf6a", (x0 + x1) / 2, 300, 18, 24); c.lamps.push([(x0 + x1) / 2, 300, 90]); }
      if (fl && i % 2 === 0) { R(ctx, ["#7a1f2b", "#2f6b55", "#c9a24a"][i % 3], x0 + 20, bot - 60, 34, 60, "#3a2a1e"); R(ctx, "#a89268", x0 + 60, bot - 44, 40, 44, "#5a4430"); }
    }
    R(ctx, "#b8a47c", 0, bot - 2, 1200, 8);
  }
  R(ctx, "#cbb084", 0, 360, 1200, 40, "#9c8660");
  // avlu toprağı
  R(ctx, "#d8c49a", 0, 600, 1200, 200);
  // köşk mescit: dört ayak üstünde küçük mescit, merdiven
  const mx = 980;
  for (const k of [-60, 60]) R(ctx, "#e8dcc0", mx + k - 12, 560, 24, 140, "#a89268");
  ctx.fillStyle = "#3a2e24"; ctx.beginPath(); archPath(ctx, mx - 48, mx + 48, 580, 610, 700); ctx.fill();
  R(ctx, "#e8dcc0", mx - 80, 470, 160, 92, "#a89268"); ctx.fillStyle = "#3a3026"; ctx.beginPath(); archPath(ctx, mx - 18, mx + 18, 490, 504, 552); ctx.fill();
  ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse(mx, 470, 70, 52, 0, Math.PI, TAU); ctx.fill(); R(ctx, "#c9a24a", mx - 2, 404, 4, 16);
  for (let i = 0; i < 6; i++) R(ctx, "#cfc2a6", mx - 150 + i * 14, 700 - i * 22, 40, 22, "#a89268");
  // ocak ve kazan, dumanı
  R(ctx, "#7a6a5a", 140, 690, 90, 34, "#4a3a2a"); E(ctx, "#2a2a2a", 185, 688, 40, 16);
  for (let i = 0; i < 3; i++) { const f = Math.sin(t * 9 + i * 2) * 5; poly(ctx, i % 2 ? "#e8a030" : "#d0502a", [[160 + i * 16, 724], [176 + i * 16, 724], [168 + i * 16 + f * 0.4, 700 + f]]); }
  smoke(ctx, 185, 660, 1, t, 0.3);
  // yük denkleri
  for (let i = 0; i < 5; i++) R(ctx, ["#8a6a3a", "#7a5a2a", "#a08050"][i % 3], 420 + (i % 3) * 52, 742 - Math.floor(i / 3) * 40, 50, 40, "#4a321e");
  // çöken develer
  kneelCamel(ctx, 700, 760, 220, t, "#7a1f2b", -1);
  kneelCamel(ctx, 380, 680, 170, t + 1, "#2f6b55", 1);
  if (c.awake) {
    // kervancılar ateşin başında, bir derviş köşede
    const sp = speaker(t, 2);
    seated(ctx, 270, 770, 150, { robe: "#6a4a2a", t, talk: true, hat: "sarik", beard: "#3a2414", seed: 1, say: sp === 1 });
    seated(ctx, 90, 770, 150, { robe: "#3c5a6e", t: t + 0.8, talk: true, hat: "sarik", seed: 2, say: sp === 0 });
    c.talk.push([HAN_TALK, [90, 770 - 112], [270, 770 - 112], 2]);
    seated(ctx, 1110, 780, 140, { robe: "#8a7a5a", t, hat: "kavuk", cap: "#e8dcc4", beard: "#cfc6b4", cushion: "#5a4a3a", seed: 3 });
    person(ctx, wrap(200 + t * 30, -80, 1280), 660, 118, { act: "carry", t, dir: 1, robe: "#7a5a3a", hat: "takke", item: "#8a6a3a" });
    const px = ping(t * 0.12, 560, 860);
    person(ctx, px, 640, 112, { act: "walk", t, dir: pdir(t * 0.12), robe: "#4a3a2a", hat: "sarik" });
  }
}, 0.75);
