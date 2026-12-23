// Burada kim var? Resimde görünen kişi, menüde konuşulabilen kişi ve metin aynı kurala bakar.
// Herkes günlük programına (config.js, sch) ve yerinin saatlerine göre gelir gider; ★ ile bekleyen de resimde durur.
// Padişahlıkta kural işlemez (kimVar null döner): resimler eski düzeniyle çizilir.
import { _t } from "./i18n.js";
import { S, hooks, mod, dayIndex, tahtta } from "./state.js";
import { weekdayNo } from "./util.js";
import { placeAt, placeNow, freeAt, isKnown } from "./sim.js";
import { H, PARTS } from "./flat.js";
import { SAHNE } from "./life.js";
import { speaker } from "./face.js";
import { kisi } from "./hareket.js";
import { LOOKS } from "./talker.js";

const { R, E, poly, seated, person, rnd } = H;
const ic = (m, a, b) => m >= a && m < b;
const hava = () => (hooks.weather ? hooks.weather().id : "acik");
const bak = {}, kk = id => bak[id] ||= kisi(LOOKS[id], id);   // portredeki kıyafetin küçük hâli

// Bir olay ya da hikâye için bekleyenler: (yer, dk) => ["kişi", …] (events.js ekler)
hooks.bekleyen = hooks.bekleyen || [];

const ZATEN = { baba: ["baba", "katip"], kutuphane: ["abdi"], avlu: ["muhafiz"] };   // kendi yerinde zaten çizilen
export function kimVar(yer, m = mod()) {
  if (!S || !S.w || !S.w.counters || tahtta()) return null;
  const da = id => placeAt(id, m) === yer, k = { bekleyen: [] };
  if (yer === "bahce") {
    const yagis = hava() === "yagmur";
    k.acik = ic(m, 330, 1170); k.baba = da("baba"); k.hanimlar = ic(m, 390, 1170) && !k.baba && !yagis && hava() !== "kar";   // baban musahipleriyle oturuyorken harem halkı bahçeye çıkmaz
    k.bostanci = !da("bostanci") ? "" : !freeAt("bostanci", m, "bahce") ? "yemek" : yagis ? "siginmis" : hava() === "kar" ? "kar" : "is";
    k.ali = !ic(m, 420, 1080) ? "" : (hooks.aliHal && hooks.aliHal()) || (yagis ? "siginmis" : "is");
  } else if (yer === "talim") { k.ferhad = da("ferhad"); k.bali = ic(m, 420, 1080); }
  else if (yer === "ahir") { k.acik = ic(m, 360, 1140); k.ferhad = da("ferhad"); }
  else if (yer === "kutuphane") { k.acik = ic(m, 480, 1080); k.hoca = da("hoca"); }
  else if (yer === "anne") { k.kethuda = ic(m, 480, 1140); k.baba = da("baba"); }
  else if (yer === "baba") { k.acik = ic(m, 360, 1260); k.yahya = ic(m, 480, 1080); }
  else if (yer === "avlu") { k.acik = ic(m, 390, 1170); k.omer = ic(m, 480, 1080); }   // kapı açıkken yol kalabalık; kapanınca iki nöbetçi ve ateş
  else if (yer === "mutfak") k.acik = ic(m, 300, 1260);
  else if (yer === "hamam") k.acik = ic(m, 360, 1200);
  else if (yer === "ders") { k.hoca = da("hoca"); k.talebe = k.hoca && weekdayNo(dayIndex()) !== 4; }   // talebeler hocayla gelir gider; cuma günü ders yok
  else if (yer === "sifahane") { k.acik = true; k.ziyaret = ic(m, 480, 1140); }
  for (const f of hooks.bekleyen) for (const id of f(yer, m) || []) if (!k[id] && LOOKS[id] && !k.bekleyen.includes(id) && !(ZATEN[yer] || []).includes(id)) k.bekleyen.push(id);
  return k;
}
// resim saniyede çok kez çizilir: aynı yer ve dakika için yarım saniyede bir yeniden bakılır
const son = {};
hooks.kimVar = (yer, m) => {
  const a = `${yer}|${Math.floor(m)}|${S ? Math.floor(S.t / 1440) : ""}`, n = performance.now(); if (son.a === a && n - son.n < 500 && son.S === S) return son.k;
  try { son.k = kimVar(yer, m); } catch (e) { son.k = null; } son.a = a; son.n = n; son.S = S; return son.k;
};
hooks.kucuk = kk;

// Şu an konuşulamayan kişi nerede?
hooks.yokNeden = id => {
  if (id !== "bostanci") return "";
  const ad = isKnown("bostanci"), burada = placeNow("bostanci") === "bahce";
  return burada ? (ad ? _t("Yusuf Usta öğle yemeğinde; 13:00'te işe döner.") : _t("Bahçıvan öğle yemeğinde; 13:00'te işe döner."))
    : ad ? _t("Yusuf Usta evine gitti; sabah erkenden gelir.") : _t("Bahçıvan evine gitti; sabah erkenden gelir.");
};

// ============================================================ resim
const MECLIS_TALK = [
  [_t("Bu beyit dilimden düşmüyor."), _t("Bir daha oku hele.")],
  [_t("Narlar bu yıl erken kızardı."), _t("Yusuf Usta'nın eli bereketli.")],
  [_t("O keklik nasıl da kaçtı!"), _t("Siz gülünce ürktü, devletlüm.")],
  [_t("Bursa'dan yeni bir divan geldi."), _t("Akşam mecliste okuruz.")],
];
// gölgelik: iki direk üstünde kırmızı kumaş, altın saçak; altında halı, baban ve iki musahibi
function meclis(c) {
  const { ctx, t } = c, sp = SAHNE.kim ? -1 : speaker(t, 2.3), d = Math.sin(t * 0.9) * 2;
  poly(ctx, "#5a1420", [[470, 488], [730, 488], [758, 516], [442, 516]], "#c9a24a"); poly(ctx, "#8a2a34", [[482, 492], [718, 492], [740, 511], [460, 511]], "#e8c27a");
  for (const x of [482, 718]) { R(ctx, "#6a4426", x - 3, 366, 6, 130, "#3a2414"); E(ctx, "#e8c27a", x, 362, 4, 6); }
  poly(ctx, "#8a1f2b", [[498, 352], [702, 352], [736, 384 + d], [464, 384 + d]], "#4a1018");
  for (let i = 1; i < 8; i++) { ctx.strokeStyle = i % 2 ? "rgba(232,194,122,.75)" : "rgba(60,8,16,.5)"; ctx.lineWidth = i % 2 ? 3 : 2; ctx.beginPath(); ctx.moveTo(498 + i * 25.5, 352); ctx.lineTo(464 + i * 34, 384 + d); ctx.stroke(); }
  for (let i = 0; i < 16; i++) { const x = 472.5 + i * 17; ctx.fillStyle = i % 2 ? "#e8c27a" : "#8a1f2b"; ctx.beginPath(); ctx.moveTo(x - 8.5, 384 + d); ctx.lineTo(x + 8.5, 384 + d); ctx.quadraticCurveTo(x + 7, 397 + d + Math.sin(t * 1.6 + i) * 1.4, x, 399 + d); ctx.quadraticCurveTo(x - 7, 397 + d, x - 8.5, 384 + d); ctx.fill(); }
  seated(ctx, 520, 503, 84, { robe: "#2f5a4a", trim: "#c9a24a", hat: "sarik", beard: "#5a4030", beardLen: 0.9, t, pose: "talk", dir: 1, seed: 5, cushion: "#c9862e", say: sp === 0 });
  seated(ctx, 680, 503, 84, { robe: "#34466e", trim: "#c9a24a", hat: "kavuk", rank: "aga", beard: "#2a1a12", beardLen: 0.5, t, pose: "talk", dir: -1, seed: 8, cushion: "#c9862e", say: sp === 1 });
  seated(ctx, 600, 500, 98, { ...kk("baba"), kim: "baba", rank: "padisah", t, dir: 0, seed: 2.6, cushion: "#2f5a4a" });
  E(ctx, "#8a6a2a", 600, 509, 25, 5); E(ctx, "#d8b45a", 600, 507.5, 22, 4); for (const x of [590, 600, 610]) { R(ctx, "#c8384a", x - 2, 500, 4, 6); }
  c.talk.push([MECLIS_TALK, [520, 418], [680, 418], 2.3]);
}
const onde = { armTo: [0.035, -0.525], backTo: [-0.01, -0.535] };   // el pençe divan: iki el önde kavuşur
// Bahçenin arka sırası: nar ağaçlarının dibindekiler ve gölgelik; havuzdan ve gelip geçenlerden önce çizilir
function agacAlti(c, k) {
    const { ctx, t } = c;
    // öğle: bahçıvan nar ağacının gölgesinde çıkınını açmış
    if (k.bostanci === "yemek") { seated(ctx, 912, 446, 92, { ...kk("bostanci"), kim: "bostanci", t, dir: -1, seed: 3, cushion: false }); poly(ctx, "#e8dcc0", [[846, 446], [884, 446], [890, 455], [840, 455]], "#b8a47a"); E(ctx, "#c98a4a", 858, 446, 9, 5); E(ctx, "#f6f0dc", 873, 447, 5, 3); E(ctx, "#a8602a", 834, 442, 7, 9); R(ctx, "#a8602a", 831, 429, 6, 7); }
    if (k.bostanci === "siginmis") person(ctx, 912, 446, 112, { ...kk("bostanci"), ...onde, kim: "bostanci", act: "stand", t, dir: -1, seed: 3 });
    if (k.ali === "siginmis") person(ctx, 984, 448, 96, { ...kk("ali"), kim: "ali", act: "stand", t, dir: -1, seed: 6 });
    if (k.ali === "bekliyor") person(ctx, 214, 446, 98, { ...kk("ali"), ...onde, kim: "ali", act: "stand", t, dir: 1, seed: 6, scan: true });
    // borcu yüzünden ağlayan çırak: ağacın dibine çökmüş, yüzü avuçlarında
    if (k.ali === "agliyor") {
      ctx.save(); ctx.translate(214, 446); ctx.rotate(0.05 + Math.sin(t * 5.2) * 0.008); person(ctx, 0, 0, 98, { ...kk("ali"), kim: "ali", act: "stand", agla: true, t, dir: 1, seed: 6, look: 0 }); ctx.restore();
      if (SAHNE.kim !== "ali" && !SAHNE.bos) for (const s of [-1, 1]) { const q = (t * 0.6 + (s > 0 ? 0.5 : 0)) % 1; E(ctx, `rgba(120,190,230,${0.95 * (1 - q)})`, 218.6 + s * 4.6, 366 + q * 13, 1.3, 2.1); }
    }
  beklet(c, k, "bahce", 0);
}
const CIZ = {
  bahce(c, k) {
    const { ctx, t } = c;
    // kar: bahçıvan kürekle yolu açar, kar kenarda birikir
    if (k.bostanci === "kar") {
      const q = Math.sin(t * 1.5), x = 500 + q * 10; E(ctx, "#f4f8fb", 424, 772, 44, 15); E(ctx, "#e6eef4", 398, 766, 28, 12);
      person(ctx, x, 774, 140, { ...kk("bostanci"), kim: "bostanci", act: "stand", t, dir: -1, seed: 3, armTo: [0.24, -0.42 + q * 0.02], backTo: [0.1, -0.55] });
      if (SAHNE.kim !== "bostanci" && !SAHNE.bos) { ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 4, 774 - 90); ctx.lineTo(x - 52, 774 - 22); ctx.stroke(); poly(ctx, "#a8784a", [[x - 46, 744], [x - 62, 740], [x - 80, 768], [x - 62, 774]], "#5a3a20"); if (q < -0.2) for (let i = 0; i < 5; i++) E(ctx, "#ffffff", x - 76 - rnd(i) * 26, 752 - rnd(i + 4) * 26, 3, 3); }
    }
  },
  talim(c, k) {
    const { ctx, t } = c; if (!c.awake) return;
    if (k.ferhad) person(ctx, 446, 652, 182, { ...kk("ferhad"), kim: "ferhad", act: "stand", t, dir: 1, seed: 4, armTo: [0.075, -0.6], backTo: [-0.03, -0.585] });   // kollarını kavuşturmuş, güreşenleri değil kılıçları izler
    if (k.bali) person(ctx, 926, 650, 176, { ...kk("bali"), kim: "bali", act: "stand", sword: true, t, dir: -1, seed: 9 });
  },
  ahir(c, k) { if (k.ferhad) person(c.ctx, 930, 790, 310, { ...kk("ferhad"), kim: "ferhad", act: "talk", t: c.t, dir: -1, seed: 4 }); },
  kutuphane(c, k) {
    if (!k.hoca) return; const { ctx, t } = c;
    seated(ctx, 946, 700, 205, { ...kk("hoca"), kim: "hoca", rank: "alim", t, pose: "read", dir: -1, seed: 1, cushion: "#2f5a4a" }); PARTS.rahle(ctx, 842, 706, 104);
  },
  anne(c, k) { if (k.kethuda) person(c.ctx, 962, 652, 292, { ...kk("kethuda"), ...onde, kim: "kethuda", act: "stand", t: c.t, dir: -1, seed: 5 }); },
  avlu(c, k) {
    const { ctx, t } = c;
    c.ben();
    if (c.awake) for (const [x, d] of [[336, 1], [866, -1]]) {   // gündüz nöbeti: kemerin iki yanında
      person(ctx, x, 748, 208, { act: "stand", kim: d > 0 ? "muhafiz" : undefined, t: t + x, dir: d, robe: "#24406e", hat: "bork", sash: "#c9a24a", beard: "#2a1a10", seed: x, armTo: [0.24, -0.62], scan: true });
      if (d > 0 && (SAHNE.kim === "muhafiz" || SAHNE.bos) || SAHNE.bos) continue; const px = x + d * 50; R(ctx, "#5a3a20", px - 3, 522, 6, 228); poly(ctx, "#dfe4ea", [[px, 488], [px - 8, 524], [px + 8, 524]]);
    }
    if (k.omer) tezgah(c);
  },
};
// Hacı Ömer'in sandıkları: yere serili kilim, iki açık sandık, top top kumaş
function tezgah(c) {
  const { ctx, t } = c;
  poly(ctx, "#2f4a6e", [[128, 748], [386, 748], [406, 794], [108, 794]], "#c9a24a"); poly(ctx, "#8a2a34", [[142, 754], [372, 754], [388, 788], [126, 788]]);
  for (const [x, a] of [[170, ["#7a1f2b", "#c9862e", "#2f5a4a"]], [344, ["#34466e", "#e8dcc0", "#7a2a5a"]]]) {
    poly(ctx, "#6a4026", [[x - 38, 724], [x + 38, 724], [x + 32, 690], [x - 32, 690]], "#2a1408"); for (const q of [-18, 18]) R(ctx, "#c9a24a", x + q - 2, 691, 4, 33);   // açık kapak
    a.forEach((r, i) => { ctx.fillStyle = r; ctx.beginPath(); ctx.ellipse(x - 21 + i * 21, 726, 13, 9, 0, Math.PI, Math.PI * 2); ctx.fill(); });
    R(ctx, "#7a4a2a", x - 40, 726, 80, 40, "#2a1408"); R(ctx, "#c9a24a", x - 40, 742, 80, 4); R(ctx, "#c9a24a", x - 6, 738, 12, 12, "#6a4a1a");
  }
  seated(ctx, 257, 782, 172, { ...kk("omer"), kim: "omer", t, pose: "talk", dir: 1, seed: 7, cushion: "#2f5a4a" });
}

// Bekleyenlerin yeri: [x, y, boy, yön, "otur"]; gece avluda ateşin iki yanı
const YER = {
  bahce: [[306, 446, 92, 1, "otur"], [700, 470, 116, -1]],
  avlu: [[480, 762, 200, 1], [748, 762, 200, -1]], avlu_gece: [[520, 768, 190, 1], [686, 768, 190, -1]],
  kutuphane: [[268, 704, 262, 1]], anne: [[186, 660, 290, 1]], baba: [[968, 748, 310, -1]],
};
// SAHNE.bos: önde biri konuşurken arkadaki insanlar çizilmez ama gölgelik, sandıklar, rahle yerinde kalır
hooks.kisiArka = (c, yer) => { const k = c.kv; if (yer !== "bahce" || !k || !k.bekleyen || c.o.quiet) return; if (!SAHNE.bos) agacAlti(c, k); if (k.baba) { c.ben(); meclis(c); } };
hooks.kisiCiz = (c, yer) => {
  const k = c.kv; if (!k || !k.bekleyen || c.o.quiet) return;
  if (CIZ[yer]) CIZ[yer](c, k);
  if (!SAHNE.bos) beklet(c, k, yer, yer === "bahce" ? 1 : 0, 9);
};
function beklet(c, k, yer, a = 0, b = a + 1) {
  const L = YER[yer === "avlu" && !c.awake ? "avlu_gece" : yer]; if (!L) return;
  k.bekleyen.slice(0, L.length).forEach((id, i) => {
    if (i < a || i >= b) return;
    const [x, y, s, d, otur] = L[i], g = LOOKS[id].age && LOOKS[id].age < 16 ? 0.84 : 1, o = { ...kk(id), kim: id, t: c.t + i, dir: d };
    if (otur) { seated(c.ctx, x, y, s, { ...o, cushion: "#8a7a5a" }); if (id === "dervis" && SAHNE.kim !== id) { c.ctx.strokeStyle = "#6a4a2a"; c.ctx.lineWidth = 3; c.ctx.lineCap = "round"; c.ctx.beginPath(); c.ctx.moveTo(x - 30, y - 2); c.ctx.lineTo(x + 34, y - 34); c.ctx.stroke(); } }
    else person(c.ctx, x, y, s * g, { ...o, act: "stand", scan: true });
  });
}
