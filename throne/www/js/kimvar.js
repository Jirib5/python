// Burada kim var? Resimde görünen kişi, menüde konuşulabilen kişi ve metin aynı kurala bakar.
// Herkes günlük programına (config.js, sch) ve yerinin saatlerine göre gelir gider; ★ ile bekleyen de resimde durur.
// Padişahlıkta kural işlemez (kimVar null döner): resimler eski düzeniyle çizilir.
import { nobetci, tezgah } from "./sehzadeavlu.js";
import { golge, golgelik } from "./sehzadebahce.js";
import { _t } from "./i18n.js";
import { S, hooks, mod, dayIndex, tahtta } from "./state.js";
import { weekdayNo } from "./util.js";
import { placeAt, placeNow, freeAt, isKnown } from "./sim.js";
import { H } from "./flat.js";
import { acikRahle } from "./sehzadekitap.js";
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

const ZATEN = { baba: ["baba", "katip"], kutuphane: ["abdi"], avlu: ["muhafiz"], ahir: ["seyis"] };   // kendi yerinde zaten çizilen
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
  else if (yer === "anne") { k.anne = freeAt("anne", m, "anne"); k.kethuda = ic(m, 480, 1140); k.baba = da("baba"); }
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
// gölgelik (sehzadebahce.js) havuzun ardında; altında baban ve iki musahibi, önlerinde şerbet tepsisi
function meclis(c) {
  const { ctx, t } = c, sp = SAHNE.kim ? -1 : speaker(t, 2.3); golgelik(c, false);
  seated(ctx, 512, 489, 89, { robe: "#2f5a4a", trim: "#c9a24a", hat: "sarik", beard: "#5a4030", beardLen: 0.9, t, pose: "talk", dir: 1, seed: 5, cushion: "#c9862e", say: sp === 0 });
  seated(ctx, 688, 489, 89, { robe: "#34466e", trim: "#c9a24a", hat: "kavuk", rank: "aga", beard: "#2a1a12", beardLen: 0.5, t, pose: "talk", dir: -1, seed: 8, cushion: "#c9862e", say: sp === 1 });
  seated(ctx, 600, 483, 95, { ...kk("baba"), kim: "baba", rank: "padisah", t, dir: 0, seed: 2.6, cushion: "#2f5a4a" }); golgelik(c, true);
  c.talk.push([MECLIS_TALK, [512, 398], [688, 398], 2.3]);
}
const onde = { armTo: [0.035, -0.525], backTo: [-0.01, -0.535] };   // el pençe divan: iki el önde kavuşur
// Bahçenin arka sırası: nar ağaçlarının dibindekiler ve gölgelik; havuzdan ve gelip geçenlerden önce çizilir
function agacAlti(c, k) {
    const { ctx, t } = c;
    // öğle: bahçıvan nar ağacının gölgesinde çıkınını açmış
    if (k.bostanci === "yemek") { golge(ctx, 992, 477, 62, 9); seated(ctx, 1012, 474, 86, { ...kk("bostanci"), kim: "bostanci", t, dir: -1, seed: 3, cushion: false }); poly(ctx, "#e8dcc0", [[942, 472], [984, 472], [980, 484], [932, 484]], "#b8a47a"); for (const y of [474.5, 480.5]) R(ctx, "rgba(168,58,46,.5)", 939, y, 43, 1.4); E(ctx, "#b87838", 956, 475, 10, 5.4); E(ctx, "#d89a52", 954, 473.6, 7, 3.2); E(ctx, "#fbf6e4", 971, 477, 5.4, 3.2); E(ctx, "#a8562a", 925, 474, 7.4, 9); E(ctx, "#c47a48", 922.6, 472, 3, 5); R(ctx, "#a8562a", 922, 460, 6, 7); }
    if (k.bostanci === "siginmis") person(ctx, 998, 474, 103, { ...kk("bostanci"), ...onde, kim: "bostanci", act: "stand", t, dir: -1, seed: 3 });
    if (k.ali === "siginmis") person(ctx, 1052, 478, 94, { ...kk("ali"), kim: "ali", act: "stand", t, dir: -1, seed: 6 });
    if (k.ali === "bekliyor") person(ctx, 1106, 490, 93, { ...kk("ali"), ...onde, kim: "ali", act: "stand", t, dir: -1, seed: 6, scan: true });
    // borcu yüzünden ağlayan çırak: ağacın dibine çökmüş, yüzü avuçlarında
    if (k.ali === "agliyor") {
      ctx.save(); ctx.translate(1106, 490); ctx.rotate(0.05 + Math.sin(t * 5.2) * 0.008); person(ctx, 0, 0, 94, { ...kk("ali"), kim: "ali", act: "stand", agla: true, t, dir: 1, seed: 6, look: 0 }); ctx.restore();
      if (SAHNE.kim !== "ali" && !SAHNE.bos) for (const s of [-1, 1]) { const q = (t * 0.6 + (s > 0 ? 0.5 : 0)) % 1; E(ctx, `rgba(120,190,230,${0.95 * (1 - q)})`, 1110.4 + s * 4.4, 413 + q * 13, 1.3, 2.1); }
    }
  beklet(c, k, "bahce", 0);
}
const CIZ = {
  bahce(c, k) {
    const { ctx, t } = c;
    // kar: bahçıvan kürekle yolu açar, kar kenarda birikir
    if (k.bostanci === "kar") {
      const q = Math.sin(t * 1.5), h = 210, y = 728, x = 470 + q * 14; for (const [a, b, r] of [[330, 738, 74], [286, 730, 46], [372, 744, 40]]) { E(ctx, "rgba(120,140,170,.3)", a + 6, b + 6, r, r * 0.24); E(ctx, "#e8f0f5", a, b - r * 0.14, r, r * 0.34); E(ctx, "#ffffff", a - r * 0.1, b - r * 0.24, r * 0.74, r * 0.22); }
      person(ctx, x, y, h, { ...kk("bostanci"), kim: "bostanci", act: "stand", t, dir: -1, seed: 3, armTo: [0.24, -0.42 + q * 0.02], backTo: [0.1, -0.55] });
      if (SAHNE.kim !== "bostanci" && !SAHNE.bos) { ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 6, y - 134); ctx.lineTo(x - 82, y - 30); ctx.stroke(); poly(ctx, "#a8784a", [[x - 72, y - 46], [x - 96, y - 52], [x - 124, y - 8], [x - 96, y]], "#5a3a20"); E(ctx, "#ffffff", x - 104, y - 26, 20, 11); if (q < -0.2) for (let i = 0; i < 7; i++) E(ctx, "#ffffff", x - 118 - rnd(i) * 44, y - 34 - rnd(i + 4) * 40, 3.6, 3.6); }
    }
  },
  talim(c, k) {
    const { ctx, t } = c; if (!c.awake) return;
    if (k.ferhad) person(ctx, 446, 652, 182, { ...kk("ferhad"), kim: "ferhad", act: "stand", t, dir: 1, seed: 4, armTo: [0.075, -0.6], backTo: [-0.03, -0.585] });   // kollarını kavuşturmuş, güreşenleri değil kılıçları izler
    if (k.bali) person(ctx, 926, 650, 176, { ...kk("bali"), kim: "bali", act: "stand", sword: true, t, dir: -1, seed: 9 });
  },
  kutuphane(c, k) {
    if (!k.hoca) return; const { ctx, t } = c;
    seated(ctx, 980, 706, 234, { ...kk("hoca"), kim: "hoca", rank: "alim", t, pose: "read", dir: -1, seed: 1, cushion: "#2f5a4a" }); acikRahle(ctx, 866, 726, 138);
  },
  anne(c, k) { if (k.kethuda) person(c.ctx, 966, 648, 256, { ...kk("kethuda"), ...onde, kim: "kethuda", act: "stand", t: c.t, dir: -1, seed: 5 }); },
  avlu(c, k) {
    c.ben();
    if (c.awake) for (const i of [0, 1]) nobetci(c, i);   // gündüz nöbeti: kapının iki yanında
    if (k.omer) tezgah(c, kk("omer"));
  },
};

// Bekleyenlerin yeri: [x, y, boy, yön, "otur"]; gece avluda ateşin iki yanı
const YER = {
  bahce: [[166, 449, 84, 1, "otur"], [334, 476, 104, 1]],   // çınarın altındaki kerevette oturan, yanında duran
  avlu: [[470, 752, 212, 1], [736, 756, 214, -1]], avlu_gece: [[500, 744, 206, 1], [702, 748, 208, -1]],
  kutuphane: [[318, 716, 296, 1]], anne: [[404, 652, 262, 1]], baba: [[968, 748, 310, -1]],
};
// SAHNE.bos: önde biri konuşurken arkadaki insanlar çizilmez ama gölgelik, sandıklar, rahle yerinde kalır
hooks.kisiArka = (c, yer) => { const k = c.kv; if (yer !== "bahce" || !k || !k.bekleyen || c.o.quiet) return; if (!SAHNE.bos) agacAlti(c, k); if (k.baba) meclis(c); };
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
    if (otur) { seated(c.ctx, x, y, s, { ...o, cushion: "#8a7a5a" }); if (id === "dervis" && SAHNE.kim !== id) { c.ctx.strokeStyle = "#6a4a2a"; c.ctx.lineWidth = 3; c.ctx.lineCap = "round"; c.ctx.beginPath(); c.ctx.moveTo(x - 32, y - 3); c.ctx.lineTo(x + 36, y - 33); c.ctx.stroke(); } }
    else person(c.ctx, x, y, s * g, { ...o, act: "stand", scan: true });
  });
}
