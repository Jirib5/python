// Tahttan sonrası (1.35): ayrı bir oyun değil, aynı saray. Aynı harita, aynı saat, aynı odalar; yalnız şehzade artık padişah.
// Saltanat on bir döneme ayrılır (1575 … 1622). Her dönemde birkaç kişi odalarda seni bekler: gidersin, dinlersin, karar verirsin.
// Hepsi bitince yıllar kendiliğinden akar ve sonraki dönem başlar. Durum S.w.taht'ta durur.
import { _t } from "./i18n.js";
import { ek } from "./ek.js";
import { C, PLACES, LOCATIONS } from "./config.js";
import { S, R, hooks, save, mod, tahtta, journal } from "./state.js";
import { esc, fmtTime, fmtDate } from "./util.js";
import { setLoc, rest, restBlock, restRemaining, sleep, sleepBlock, sleepOptions, placeBlock, walkMinutes } from "./sim.js";
import { makeScene, closeScene } from "./scenes.js";
import { drawPlace } from "./placeart.js";
import { modal, showTab, card, p, btn, row, stateGrid } from "./ui.js";
import { callout } from "./callout.js";
import { sound } from "./audio.js";
import { earn, kaftan } from "./shop.js";
import { archery } from "./minigame.js";
import { LOOKS } from "./talker.js";
import { PASHA_LOOK } from "./court.js";
import { tahtGorunus, benKim } from "./sehzadeler.js";
import { huy } from "./huy.js";
import { tahtSoz } from "./huytaht.js";
import { kisaAd } from "./kimdir.js";
import { atlama, oynat, YOLLAR } from "./gerilim.js";
import { yolSoz } from "./manzara.js";
import { miras, zorBas, zorYip, yaslandir, sonYaz, sonSayi } from "./miras.js";
import { KARTLAR, KRIZ, DUSUS, YAPILAR, KISI, K, c } from "./tahtkart.js";

const T = () => S.w.taht;
export const DEVIR = [1575, 1577, 1579, 1582, 1586, 1591, 1596, 1603, 1609, 1616, 1622];
const OLC = ["p", "h", "o", "s"], AD = { p: _t("Hazine"), h: _t("Halk"), o: _t("Ordu"), s: _t("Şan") };
const RENK = { p: "#f0b93a", h: "#ee5a68", o: "#6fb4ea", s: "#ffe08a" };
const sinir = v => Math.max(0, Math.min(100, Math.round(v)));
const TUM = Object.fromEntries([...KARTLAR, ...Object.values(KRIZ)].map(k => [k.id, k]));
const ad = () => _t("Sultan ") + (S.p.given || "Korkud");

// ============================================================ kişiler: şehzadelikteki konuşma sahnesi onları da çizsin
for (const id in KISI) LOOKS["th_" + id] = { ...(KISI[id].look || PASHA_LOOK(id)), name: KISI[id].ad };
export const sultanLook = () => tahtGorunus(S.p.age, undefined, kaftan());

// ============================================================ yer adları: bina aynı, sahibi değişti
const YENI = {
  oda: [_t("Has oda"), _t("Has oda"), _t("Artık padişahın odası. Yatağın, sedirin ve yazı masan burada.")],
  ders: [_t("Enderun"), _t("Enderun"), _t("Saray okulu. Yarının paşaları burada yetişir.")],
  kutuphane: [_t("Hünkâr kitaplığı"), _t("Kütüphane"), _t("Âlimler, şairler ve mimarlar seni burada bekler.")],
  anne: [_t("Valide dairesi"), _t("Harem"), _t("Annen, Haseki ve çocukların burada.")],
  hamam: [_t("Hünkâr hamamı"), _t("Hamam"), _t("Yorgunluğunu burada atarsın.")],
  bahce: [_t("Has bahçe"), _t("Bahçe"), _t("Serviler, havuz ve sessiz konuşmalar.")],
  baba: [_t("Divan"), _t("Divan"), _t("Vezirler ve elçiler huzuruna burada çıkar.")],
  talim: [_t("Talim meydanı"), _t("Talim"), _t("Ordunun meydanı. Ok atabilir, askeri görebilirsin.")],
  mutfak: [_t("Saray mutfağı"), _t("Mutfak"), _t("Ocaklar, kazanlar ve sarayın bütün dedikodusu.")],
  ahir: [_t("Has ahır"), _t("Ahır"), _t("Atların burada.")],
  sifahane: [_t("Şifahane"), _t("Şifahane"), _t("Hekimbaşının odası.")],
  avlu: [_t("Alay avlusu"), _t("Avlu"), _t("Halk, asker ve ulaklar bu kapıdan girer.")],
};
const ESKI = Object.fromEntries(Object.entries(PLACES).map(([k, v]) => [k, [v.name, v.short, v.info]]));
export function adla() { const L = tahtta() ? YENI : ESKI; for (const k in PLACES) { [PLACES[k].name, PLACES[k].short, PLACES[k].info] = L[k]; LOCATIONS[k] = L[k][0]; } }

// ============================================================ dönem kurma
// kim nerede bekler: ilk boş oda seçilir
const YERI = {
  sokollu: ["baba"], vezir: ["baba"], defterdar: ["baba", "kutuphane"], seyh: ["kutuphane", "baba"], elci: ["baba", "bahce"], frenk: ["baba", "bahce"], acem: ["baba", "bahce"], nemce: ["baba", "bahce"],
  valide: ["anne"], haseki: ["anne", "bahce"], sehzade: ["ders", "bahce"], cocuk: ["ders", "avlu"], yeniceri: ["talim", "avlu"], ferhad: ["talim"], kaptan: ["avlu", "talim"], yoruk: ["ahir", "avlu"], asi: ["avlu", "ahir"],
  hekim: ["sifahane"], asci: ["mutfak"], bostanci: ["bahce", "avlu"], hasoda: ["oda"], murad: ["bahce", "ahir"], koylu: ["avlu", "mutfak"], kadin: ["avlu", "mutfak"], tuccar: ["avlu", "baba"],
  mimar: ["kutuphane", "bahce"], mimar2: ["kutuphane", "bahce"], rasit: ["kutuphane"], sair: ["kutuphane", "bahce"], dervis: ["bahce", "kutuphane"],
};
const TEK = ["baba", "avlu", "bahce", "kutuphane", "ders", "mutfak", "ahir", "talim", "oda", "anne", "sifahane"];
const gunSay = (y, mo, d) => { let n = 0; const bas = Date.UTC(C.START_YEAR, C.START_MONTH - 1, C.START_DAY), son = Date.UTC(y, mo - 1, d); n = Math.round((son - bas) / 864e5); for (let q = C.START_YEAR; q <= y; q++) if (q % 100 === 0 && q % 400) n++; return n; };   // oyunun takvimi Jülyen
const yapiKart = () => { const bos = Object.keys(YAPILAR).filter(i => !T().yapi.includes(i)), al = q => bos.splice((T().toh + q * 7) % bos.length, 1)[0]; return [al(1), al(2)]; };
// seçilen cevap: 0 ve 1 kartın iki cevabı, 2 şehzadenin kendi cevabı (huytaht.js)
const secim = (k, i) => i === 2 ? tahtSoz(k.id) || k.a : i ? k.b : k.a;
function kartOf(g) {
  // ağabeyine "yanındayım" demişse Murad bunu hatırlatır
  if (g.id === "murad1" && S.w.counters.kardes_sozu) return { ...TUM.murad1, t: _t("Ağabeyin Murad köşkünden yazmış: “‘Yanındayım’ demiştin. Beni affet.”") };
  if (!g.yp) return TUM[g.id];
  const et = i => OLC.filter(o => YAPILAR[i].e[o]).map(o => o + YAPILAR[i].e[o]).join("");
  const s = i => ({ ...c(YAPILAR[i].ad, "", _t("Hayırlı olsun padişahım. İlk taşı yarın koyuyoruz.")), e: YAPILAR[i].e, yp: i, x: "mutlu" });
  return K(g.id, "mimar2", _t("İstanbul'a bir eser bırakın padişahım. Hangisini dikelim?"), s(g.yp[0]), s(g.yp[1]));
}
function donemKur() {
  const t = T(), y = t.y = DEVIR[t.n], once = t.n ? DEVIR[t.n - 1] : 1574, L = [], dolu = new Set(), kisiler = new Set();
  const uy = k => !t.bit[k.id] && (!k.k || k.k(t)) && (!k.y0 || y >= k.y0) && (!k.y1 || y <= k.y1);
  const ekle = (k, g = {}) => { if (kisiler.has(k.w)) return false; const yer = [...YERI[k.w], ...(k.y || g.kriz ? TEK : [])].find(x => !dolu.has(x)); if (!yer) return false; dolu.add(yer); kisiler.add(k.w); L.push({ id: k.id, yer, w: k.w, ...g }); return true; };
  for (const o of OLC) if (t[o] <= 0 && !t.kriz[o]) ekle(KRIZ[o], { kriz: o });
  KARTLAR.filter(k => k.y && k.y > once && k.y <= y && uy(k)).forEach(k => L.length < 4 && ekle(k));
  if (t.n % 3 === 1 && L.length < 4) { t.toh = (t.toh * 31 + 17) % 997; ekle({ id: "yapi" + t.n, w: "mimar2" }, { yp: yapiKart() }); }
  KARTLAR.filter(k => !k.y && k.k && uy(k)).forEach(k => L.length < 4 && ekle(k));
  const genel = KARTLAR.filter(k => !k.y && !k.k && uy(k));
  while (L.length < 4 && genel.length) { t.toh = (t.toh * 31 + 17) % 997; ekle(genel.splice(t.toh % genel.length, 1)[0]); }
  t.is = L; t.oda = {};
}
function yeniGun() {
  const t = T(); S.t = Math.max(S.t, gunSay(t.y, t.n % 2 ? 11 : 5, 10) * 1440 + 480);   // sekizde her kapı açık
  S.p.age = C.START_AGE + t.y - C.START_YEAR; Object.assign(S.p, { state: "uyanik", travel: null, restUsed: 0, awake: 60, mental: 10, physical: 8 }); S.w.flags = {}; setLoc("oda"); yaslandir(t);
}
const kalan = () => T().is.filter(g => !g.ok);

// ============================================================ tahta çıkış
export function kur(o = {}) {
  const yol = o.yol || S.w.counters.taht_yol || "sadakat", d = { p: 52, h: 52, o: 52, s: 48 };
  if (yol === "sadakat") d.h += 6; else if (yol === "yeniceri") { d.o += 8; d.h -= 4; } else if (yol === "sokollu") d.s += 6; else { d.s += 8; d.h -= 6; }
  // yeni padişah: Kütahya'da kazandıkların göstergelere eklenir (eski saltanat kaydından gelende eklenmez)
  const mr = o.d ? [] : miras();
  if (!o.d) { for (const [, g, n] of mr) d[g] += n; for (const k of OLC) d[k] = sinir(d[k] + zorBas()); S.w.akce += 500; }
  S.w.taht = { v: 1, miras: mr, n: o.n || 0, yol, ...d, ...(o.d || {}), esir: yol === "yeniceri" || yol === "sokollu", bit: {}, b: {}, by: {}, kriz: {}, yapi: o.yapi || [], toh: Math.floor(Math.random() * 997), iz: [], oda: {} };
  if (o.n) KARTLAR.forEach(k => { if (k.y && k.y <= DEVIR[o.n - 1]) T().bit[k.id] = 1; });
  S.p.name = ad(); S.w.flags = {}; S.t = 0; donemKur(); yeniGun(); adla(); S.p.outfit = S.p.outfit || "kaftan_yesil"; save();
}
export async function tahtaCik(yol) {
  await atlama({ yol });
  const { drawCulus } = await import("./culusart.js");   // biat töreninin resmi filmden önce iner
  await oynat([{ len: 8, ciz: (x, w, h, u) => drawCulus(x, w, h, u, ad(), id => ({ sokollu: _t("Sokollu") })[id] || (PLACES[id] || {}).name || ""), yazi: [[0.4, _t("Cülûs-ı Hümayun") + " · 1574"], [3, _t("\"Padişahım, devletinle bin yaşa!\"")]], ses: [[0, "story"], [3, "davul"]] }]);
  kur({ yol }); ac(true);
}
// saray ekranını padişah olarak açar
export function ac(ilk) {
  adla(); yaslandir(T()); R.hold = false; R.html = {}; R.mapSel = null; showTab("bugun"); hooks.render();
  if (T().son) return sonGoster();
  if (!kalan().length) return yillarGecsin();
  if (!ilk) return;
  callout({ kind: "gold", kicker: _t("Cülûs-ı Hümayun"), title: _t("Artık padişahsın."), text: _t("Tahta çıkış yolun: ") + (YOLLAR[T().yol] || YOLLAR.sadakat).ad() });
  const L = T().miras || []; if (L.length) callout({ kind: "done", kicker: _t("Şehzadeliğin boşa gitmedi"), title: _t("Kütahya'dan getirdiklerin"), gains: L.map(([n, g, v]) => [n, AD[g] + " +" + v]) });
  callout({ kind: "new", kicker: _t("Aynı saray, aynı saat"), title: _t("Seni bekleyenler var"), text: _t("Odalarına git, dinle, karar ver. Hepsi bitince yıllar kendiliğinden akar.") });
}

// ============================================================ dönem geçişi
let geciyor = false;
// ilgi görmeyen yıpranır; hoşnut halk vergisini öder; her eser kendi göstergesini besler.
// Dibe vuran gösterge dipte kalır: krizi yeni dönemin işi olur
function ilerle() {
  const t = T(), dip = OLC.filter(o => t[o] <= 0);
  // son yıllarda yorgun ordu daha çabuk erir
  const son = t.n > 6 ? 1 : 0, yip = { p: -6 - Math.round((t.h - 40) / 12), h: 7, o: 4 + son, s: 6 };
  OLC.forEach(o => { t[o] = sinir(t[o] - zorYip(yip[o])); });
  t.yapi.forEach(i => { const o = YAPILAR[i].yil; t[o] = sinir(t[o] + 2); });
  dip.forEach(o => { t[o] = 0; });
  t.n++; donemKur();
}
const sehirYukle = () => import("./sehirfilm.js");   // şehrin ve yolların resimleri filmden hemen önce iner
async function yillarGecsin() {
  if (geciyor || !tahtta() || T().son) return; geciyor = true;
  try {
    const t = T();
    const dustu = OLC.find(o => t[o] <= 0 && t.kriz[o]);
    if (dustu) { t.son = "d_" + dustu; save(); await sonSahne(); return; }
    if (t.n >= DEVIR.length - 1) { t.son = sonBul(); save(); await sonSahne(); return; }
    const a = t.y, b = DEVIR[t.n + 1], uc = OLC.slice().sort((x, y) => Math.abs(t[y] - 50) - Math.abs(t[x] - 50))[0], v = t[uc], yp = t.yapi.slice();
    const yaz = (x, w, h, s) => { x.save(); x.textAlign = "center"; x.fillStyle = "#fff3cf"; x.shadowColor = "rgba(40,10,0,.8)"; x.shadowBlur = 14; x.font = `700 ${Math.round(Math.min(h * 0.17, w * 0.16))}px Cormorant Garamond, Georgia, serif`; x.fillText(Math.min(b, Math.round(a + (b - a) * Math.min(1, s / 3.4))), w < h * 1.4 ? w / 2 : w * 0.285, h * (w < h * 1.4 ? 0.2 : 0.3)); x.restore(); };   // yatayda iki tepe arasındaki göğe, dikte minarelerin üstüne
    const [{ sehirSahne, mevsimAk }, { yolCiz }] = await Promise.all([sehirYukle(), import("./yolfilm.js")]);
    // önce geçiş oynar, sonra yeni dönem kurulur: yarıda kapatılırsa aynı yerden yeniden geçer
    await oynat([
      { len: 4.6, ciz: (x, w, h, s) => { sehirSahne(x, w, h, s * 3, yp, { ...mevsimAk(s), iki: true }); yaz(x, w, h, s); }, yazi: [[0.4, _t("Yıllar geçiyor…")]], ses: [[0, "yel"], ...Array.from({ length: 6 }, (_, i) => [0.4 + i * 0.5, "tik"])] },
      { len: 4.2, ciz: (x, w, h, s) => yolCiz(x, w, h, s, { yer: uc, v }, a), yazi: [[0.3, yolSoz(uc, v)]], ses: [[0, "story"]] },
    ]);
    ilerle(); yeniGun(); earn(200, _t("Has hazineden:")); R.html = {}; save(); showTab("bugun"); hooks.render();
    callout({ kind: "new", kicker: String(t.y) + " · " + S.p.age + _t(" yaşında"), title: kalan().length === 1 ? _t("Bir kişi seni bekliyor") : kalan().length + _t(" kişi seni bekliyor"), text: kalan().map(g => KISI[g.w].ad).join(" · ") });
  } finally { geciyor = false; }
}

// ============================================================ karar
const etkiYazi = e => OLC.filter(o => e[o]).map(o => AD[o] + " " + (e[o] > 0 ? "+" : "−") + Math.abs(e[o])).join(" · ");
const etkiOk = e => OLC.filter(o => e[o]).map(o => AD[o] + (e[o] > 0 ? "\u00a0▲" : "\u00a0▼")).join("   ");
function uygula(g, i) {
  const t = T(), k = kartOf(g), s = secim(k, i);
  const { iz, ...hal } = t; iz.push({ y: t.y, id: g.id, yer: g.yer, yp: g.yp, i, buyuk: !!(k.y || g.yp || g.kriz), once: JSON.stringify(hal) });
  OLC.forEach(o => { t[o] = sinir(t[o] + (s.e[o] || 0)); });
  if (g.kriz) t.kriz[g.kriz] = 1; else t.bit[g.id] = 1;
  if (s.b) { t.b[s.b] = 1; t.by[s.b] = t.y; }
  if (s.yp && !t.yapi.includes(s.yp)) t.yapi.push(s.yp);
  g.ok = 1; journal(KISI[k.w].ad + ": " + k.t + " — " + s.t, "olay", ["taht"]);
  return s;
}

// ============================================================ odalar: şehzadelikteki sahnenin aynısı
// her odada, dönemde bir kez yapılabilen küçük bir iş: [düğme, dakika, sonuç, etki, sahne ayarı]
const IS = {
  baba: [_t("Defterleri incele (40 dk)"), 40, _t("Kâtibin gözden kaçırdığı bir kese buldun."), { p: 3 }, { title: _t("Defterleri inceliyorsun"), kind: "zihinsel", mental: 5, physical: 0, traits: { siyasi: .5 } }],
  ders: [_t("Çocukları dinle (30 dk)"), 30, _t("En küçüğü şiirini hiç şaşırmadan okudu."), { h: 2 }, { title: _t("Çocukları dinliyorsun"), kind: "zihinsel", mental: 2, physical: 0, traits: { sosyal: .4 }, live: true }],
  kutuphane: [_t("Kitap oku (45 dk)"), 45, _t("Deden Süleyman'ın divanından birkaç gazel okudun."), { s: 2 }, { title: _t("Okuyorsun"), kind: "zihinsel", mental: 4, physical: 0, traits: { zeka: .6 } }],
  anne: [_t("Ailenle otur (30 dk)"), 30, _t("Bir süreliğine tahtı unuttun."), {}, { title: _t("Ailenle oturuyorsun"), kind: "sakin", mental: -8, physical: -2, traits: { sosyal: .3 } }],
  hamam: [_t("Yıkan (45 dk)"), 45, _t("Sıcak su omuzlarındaki yükü aldı."), {}, { title: _t("Yıkanıyorsun"), kind: "sakin", mental: -14, physical: -18, traits: {} }],
  bahce: [_t("Havuzun başında yürü (20 dk)"), 20, _t("Su sesi düşüncelerini yatıştırdı."), {}, { title: _t("Yürüyorsun"), kind: "sakin", mental: -7, physical: 1, traits: { sabir: .4 } }],
  mutfak: [_t("Fakire aş dağıttır (20 dk)"), 20, _t("Kapıdaki kuyruk dua ederek dağıldı."), { h: 3 }, { title: _t("Aş dağıtılıyor"), kind: "sakin", mental: 1, physical: 2, traits: { sosyal: .3 } }],
  ahir: [_t("Atına bin (45 dk)"), 45, _t("Bir an için yalnız rüzgâr vardı."), { s: 2 }, { title: _t("At sürüyorsun"), kind: "bedensel", mental: -4, physical: 9, traits: { binicilik: .8, dayaniklilik: .3 }, anim: "binis", real: 6 }],
  sifahane: [_t("Hastaları ziyaret et (30 dk)"), 30, _t("Bir ihtiyar elini bırakmadı."), { h: 2 }, { title: _t("Hastaları geziyorsun"), kind: "zihinsel", mental: 3, physical: 1, traits: { sosyal: .4 } }],
  avlu: [_t("Halkı selamla (20 dk)"), 20, _t("Kapıdan \"Bin yaşa!\" sesleri yükseldi."), { h: 2, s: 1 }, { title: _t("Halkı selamlıyorsun"), kind: "zihinsel", mental: 2, physical: 2, traits: { sosyal: .4 } }],
};
const BOS = { oda: _t("Oda sessiz. Pencereden şehir görünüyor."), anne: _t("İçeride çocuk sesleri var."), hamam: _t("Kurnalardan buhar yükseliyor."), baba: _t("Divan bu saatte boş. Kâtip defterleri açık bırakmış."), talim: _t("Yeniçeriler seni görünce saf tuttu.") };
function odaSahnesi(id) {
  let bekleyen = null;
  const sc = makeScene({ title: PLACES[id].name, life: id, noAsk: true, draw: (x, w, h, m) => drawPlace(x, w, h, m, id) });
  const cik = { text: _t("Ayrıl"), small: true, exit: true, fn: () => sc.leave() };
  const konus = (kim, soz, yuz) => { sc.speaker = "th_" + kim; sc.yuz = { id: sc.speaker, e: yuz || "sakin" }; sc.lastSocial = true; sc.setText("\"" + soz + "\""); if (sc.dlg) { document.getElementById("story").classList.remove("dlg-play"); document.getElementById("sc-narr").innerHTML = ""; } };   // söz baloncukta, cevaplar hemen yanında
  const kabul = g => {
    const k = kartOf(g); bekleyen = g; $hdr(etkiHdr());
    konus(k.w, k.t, k.x);
    // cevapların yeri karta göre değişir: hep ilk düğmeye basmak bir yol olmasın
    const sira = [...(g.id + T().y)].reduce((a, h) => a + h.charCodeAt(0), 0) % 2 ? [1, 0] : [0, 1];
    sc.setChoices([...(tahtSoz(k.id) ? [2] : []), ...sira].map(i => [secim(k, i), i]).map(([s, i]) => ({ text: s.t, reason: etkiOk(s.e), kendi: i === 2 ? benKim() : "", fn: () => { bekleyen = null; cevap(g, i); } })));
  };
  const cevap = async (g, i) => {
    const k = kartOf(g); sc.busy = true;
    const s = uygula(g, i); await sc.run({ title: s.t, minutes: 15, kind: "zihinsel", mental: 3, physical: 0, traits: { siyasi: .6 }, hemen: true, live: false });
    konus(k.w, s.r, s.x); $hdr(etkiHdr(s.e)); sound(OLC.reduce((a, o) => a + (s.e[o] || 0), 0) >= 0 ? "chime" : "click"); save(); sc.menu(true); hooks.render();
  };
  const $hdr = h => { document.getElementById("sc-hdr").innerHTML = h; };
  const isYap = async () => {
    const [, dk, soz, et, a] = IS[id], t = T(); t.oda[id] = 1;
    await sc.run({ minutes: dk, ...a }); sc.speaker = null; OLC.forEach(o => { t[o] = sinir(t[o] + (et[o] || 0)); });
    sc.setText(soz); $hdr(etkiHdr(et)); save(); sc.menu();
  };
  const ok = async () => {
    const t = T(); t.oda.talim = 1; sc.busy = true; sc.speaker = null; sc.setText(_t("Basılı tut, nişan al, bırak.")); sc.setChoices([]);
    const q = S.p.traits, r = await archery(document.getElementById("art"), { skill: q.kuvvet * .7 + q.gozlem * .3 + 12, m: mod(), level: 2, title: _t("Talim meydanı"), onShot: x => hooks.sound(x.score ? "hit" : "bow") });
    sc.busy = false; const et = { o: r.score >= 35 ? 5 : r.score >= 20 ? 3 : 1 }; t.o = sinir(t.o + et.o);
    await sc.run({ title: _t("Okları topluyorsun"), minutes: 25, kind: "bedensel", mental: 1, physical: 6, traits: { kuvvet: .6, gozlem: .3 }, hemen: true, live: false });
    sc.setText(_t`Beş oktan ${r.score} puan aldın.`); $hdr(etkiHdr(et)); save(); sc.menu();
  };
  const sec = (baslik, L) => { sc.setText(baslik); sc.setChoices([...L, { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]); };
  sc.menu = () => {
    const L = [], bu = T().oda[id] ? _t("Bu dönem yaptın.") : "", g = kalan().find(x => x.yer === id);
    if (g) L.push({ text: KISI[g.w].ad + _t(": dinle"), main: true, fn: () => kabul(g) });
    if (IS[id]) L.push({ text: IS[id][0], fn: isYap, disabled: !!bu, reason: bu || etkiOk(IS[id][3]) });
    if (id === "talim") L.push({ text: _t("Ok at"), fn: ok, disabled: !!bu, reason: bu || etkiOk({ o: 3 }) });
    if (id === "oda") {
      const s = sleepBlock(), r = restBlock(5);
      L.push({ text: _t("Sedire uzan"), disabled: !!r, reason: r, fn: () => sec(_t("Ne kadar?"), [10, 20, 30].filter(x => x <= restRemaining()).map(x => ({ text: x + _t(" dakika"), fn: async () => { closeScene(); await rest(x); } }))) });
      L.push({ text: _t("Yatağa yat"), disabled: !!s, reason: s, fn: () => sec(_t("Ne kadar uyuyacaksın?"), sleepOptions().map(o => ({ text: o.text, fn: () => { closeScene(); sleep(o.minutes); } }))) });
    }
    L.push(cik); sc.setChoices(L);
  };
  sc.canLeave = () => !sc.busy && !bekleyen;   // karşında cevap bekleyen varken çıkılmaz
  sc.enter = () => { S.p.loc = id; const g = kalan().find(x => x.yer === id); if (g) return kabul(g); sc.setText(BOS[id] || PLACES[id].info); sc.menu(); };
  return sc;
}
hooks.tahtSahne = id => PLACES[id] ? odaSahnesi(id) : null;
// son kişi de dinlenince, oda kapanır kapanmaz yıllar akar
let bekle = 0;
hooks.tahtBitti = () => { if (bekle || geciyor || T().son || kalan().length) return; bekle = setTimeout(() => { bekle = 0; if (tahtta() && !R.scene && !R.spend && !R.travelling && S.p.state === "uyanik" && !kalan().length && !hooks.mesgul()) yillarGecsin(); }, 400); };

// ============================================================ göstergeler
const olc = (o, d) => `<div class="th-o${T()[o] < 20 ? " az" : ""}" style="--r:${RENK[o]}"><span>${esc(AD[o])}</span><i><u style="width:${T()[o]}%"></u></i><b>${T()[o]}${d ? `<em class="${d > 0 ? "art" : "eks"}">${d > 0 ? "+" : "−"}${Math.abs(d)}</em>` : ""}</b></div>`;
const etkiHdr = (e = {}) => `<div class="th-ol">${OLC.map(o => olc(o, e[o])).join("")}</div>`;
hooks.tahtYuzde = () => Math.round(OLC.reduce((a, o) => a + T()[o], 0) / 4);
hooks.tahtAlt = () => S.p.age + _t(" yaşında · Padişah");
hooks.tahtKisi = id => kalan().filter(g => g.yer === id).map(g => KISI[g.w].ad);
hooks.tahtNokta = () => kalan().map(g => ({ loc: g.yer, color: (LOOKS["th_" + g.w] || {}).robe || "#7a1f2b", ad: kisaAd(KISI[g.w].ad) }));
hooks.tahtLook = sultanLook;
hooks.tahtAdla = adla;

// ============================================================ sekmeler
const git = g => { const why = placeBlock(g.yer); return R.travelling || R.gec ? "" : why && S.p.state === "uyanik" ? `<small>${esc(_t`${ek(fmtTime((PLACES[g.yer].hours || [0])[0]), "de")} açılır`)}</small>` : btn(S.p.loc === g.yer ? _t("İçeri gir") : _t("Git"), "go", g.yer, { s: 1, main: 1 }); };
const satir = g => `<li class="star${g.ok ? "" : " now"}"><canvas data-portrait="th_${g.w}" aria-hidden="true"></canvas><div><b>${esc(KISI[g.w].ad)}</b><span>${g.kriz ? `<em class="kr">${esc(_t("Acil"))}</em> ` : ""}${esc(PLACES[g.yer].name)}${S.p.loc === g.yer ? "" : " · " + walkMinutes(S.p.loc, g.yer) + _t(" dk")}</span></div>${git(g)}</li>`;
const bekler = () => `<ul class="evl th-l">${kalan().map(satir).join("")}</ul>`;
hooks.tahtEkran = {
  bugun() {
    const L = kalan(), s = sleepBlock(), hr = Math.floor(mod() / 60);
    const gec = hr >= 5 && hr < 20 ? row(btn(R.gec ? _t("Durdur") : _t("⏩ Günü hızlı geç"), "gec", "", { s: 1, main: !!R.gec })) : "";
    R.html.sideNext = card(_t("Devletin hâli"), etkiHdr());
    return card(T().y + _t(" · Seni bekleyenler: ") + L.length, L.length ? bekler() : p(_t("Bu dönemin işleri bitti.")), "wide")
      + card(_t("Bedenin"), stateGrid() + gec + (s ? "" : row(btn(_t("Yatağa git"), "bed"))), "wide");
  },
  gorev() {
    const t = T(), B = t.is.filter(g => g.ok), iz = t.iz.slice(-12).reverse();
    return `<h1>${esc(_t("Görevler"))}</h1><p class="sub">${esc(t.y + " · " + _t("Dönem ") + (t.n + 1) + "/" + DEVIR.length)}</p><div class="grid">`
      + card(_t("Seni bekleyenler"), kalan().length ? bekler() : p(_t("Bu dönemin işleri bitti.")), "wide") + card(_t("Devletin hâli"), etkiHdr(), "wide")
      + (t.yapi.length ? card(_t("Eserlerin"), p(t.yapi.map(i => YAPILAR[i].ad).join(" · "))) : "")
      + (iz.length ? card(_t("Kararların"), `<ul class="th-k">${iz.map(x => { const k = kartOf(x), s = secim(k, x.i); return `<li><b>${x.y}</b><span>${esc(KISI[k.w].ad)}: ${esc(s.t)}</span></li>`; }).join("")}</ul>`, "wide") : "") + `</div>`;
  },
  aile() {
    const t = T(), y = t.y, L = [["valide", y <= 1603, _t("Annen. Haremin büyüğü.")], ["haseki", true, _t("Eşin. Sözünü sakınmaz.")], ["sehzade", y >= 1576, _t("Tahtın vârisi.")],
      ["murad", t.b.murad_af ? y < 1612 : t.esir && y < 1595, t.b.murad_af ? _t("Affettin. Sarayda yaşıyor.") : _t("Köşkünde, gözetim altında.")],
      ["sokollu", y < 1580 || (t.b.sokollu_sag && y < 1590), _t("Sadrazamın. Üç padişah gördü.")], ["ferhad", y <= 1603, _t("Kütahya'dan beri yanında.")]].filter(x => x[1]);
    const say = g => { const x = kalan().find(q => q.w === g); return x ? `<div class="tagrow"><span class="tag on">${esc(_t("Seni bekliyor: ") + PLACES[x.yer].name)}</span></div>` : ""; };
    return `<h1>${esc(_t("Aile ve saray"))}</h1><p class="sub">${esc(S.p.name + ", " + S.p.age + _t(" yaşındasın."))}</p><div class="grid">`
      + L.map(([id, , soz]) => card(KISI[id].ad, `<div class="person"><div class="pframe"><canvas data-portrait="th_${id}" aria-hidden="true"></canvas></div><div class="pinfo">${p(soz, "muted")}${say(id)}</div></div>`)).join("") + `</div>`;
  },
};

// ============================================================ sonlar ve geri dönüş
const SON = {
  denge: [_t("Kanun koyan padişah"), _t("Terazin hiç şaşmadı. Çocuklar adını okulda öğreniyor.")], h: [_t("Halkın babası"), _t("Cenazende dükkânlar kendiliğinden kapandı.")], o: [_t("Kılıcın sultanı"), _t("Sınırlar genişledi. Kılıcın hâlâ duvarda asılı.")],
  s: [_t("Muhteşem"), _t("Elçiler ülkelerine dönünce yalnız seni anlattı.")], p: [_t("Altın çağın sultanı"), _t("Hazine taştı. Anahtarını üç kişi taşıdı.")], sade: [_t("Sessiz padişah"), _t("Tarih senden az söz etti. Halk rahat uyudu.")],
};
const sonBul = () => { const t = T(); if (OLC.every(o => t[o] >= 55)) return "denge"; const e = OLC.slice().sort((a, b) => t[b] - t[a])[0]; return t[e] >= 65 ? e : "sade"; };
const sonAd = k => k[1] === "_" ? [_t("Tahttan indirildin"), DUSUS[k[2]]] : SON[k];
async function sonSahne() {
  const t = T(), [bas, soz] = sonAd(t.son), yp = t.yapi.slice(), dus = t.son[1] === "_";
  const { sehirSahne } = await sehirYukle();
  await oynat([{ len: 7, ciz: (x, w, h, s) => { sehirSahne(x, w, h, s, yp, { kis: dus ? 1 : 0, guz: dus ? 0 : 0.8 }); if (dus) { x.fillStyle = "rgba(20,6,10,.45)"; x.fillRect(0, 0, w, h); } }, yazi: [[0.5, dus ? String(t.y) : _t("Aralık 1622.")], [2.6, bas + "."], [4.6, soz]], ses: [[0, dus ? "yel" : "story"], [2.6, "davul"]] }]);
  sonGoster();
}
function sonGoster() {
  const t = T(), [bas, soz] = sonAd(t.son), yeni = sonYaz(t.son);
  modal(bas, `<p>${esc(soz)}</p><p class="th-soz">“${esc(huy().soz)}”<small>${esc(S.p.name)}</small></p>${etkiHdr()}<p class="small">${esc(t.iz.length + _t(" karar") + " · " + t.yapi.length + _t(" eser") + " · 1574–" + t.y)}</p><p class="small">${esc(_t("Gördüğün sonlar: ") + sonSayi() + (yeni ? " · " + _t("Yeni bir son!") : ""))}</p>`, [
    { text: _t("Geçmişe dön"), main: true, keep: true, fn: geriSec }, { text: _t("Saltanatının defteri"), keep: true, fn: defter }, { text: _t("Yeni şehzade"), fn: () => hooks.yeniOyun() }, { text: _t("Ana menü"), small: true, fn: () => hooks.anaMenu() }], "", true);
}
// Geçmişe dön: büyük bir kararı seç; bu kez öteki cevap verilir ve hayat oradan sürer.
// Önce yıl, sonra o yılın büyük kararları: saltanatın başına kadar gidilebilir
const kararSatiri = x => { const k = kartOf(x), s = secim(k, x.i); return KISI[k.w].ad + ": " + s.t; };
function geriSec() {
  const L = T().iz.map((x, i) => [x, i]).filter(([x]) => x.buyuk && x.once), yil = [...new Set(L.map(([x]) => x.y))].reverse();
  modal(_t("Geçmişe dön"), `<p>${esc(_t("Hangi yıla dönmek istersin?"))}</p>`, [...yil.map(y => ({ text: String(y), keep: true, fn: () => geriYil(y, L) })), { text: _t("Geri"), small: true, fn: sonGoster }], "", true);
}
function geriYil(y, L) {
  modal(_t("Geçmişe dön") + " · " + y, `<p>${esc(_t("Bir karar seç. Bu kez başka bir cevap vereceksin."))}</p>`, [...L.filter(([x]) => x.y === y).map(([x, i]) => { const L2 = digerleri(x); return L2.length > 1 ? { text: kararSatiri(x), keep: true, fn: () => geriCevap(x, i, y, L) } : { text: kararSatiri(x), fn: () => geriDon(i, L2[0]) }; }), { text: _t("Geri"), small: true, keep: true, fn: geriSec }], "", true);
}
// verilmemiş cevaplar: kartın iki cevabı ve varsa şehzadenin kendi cevabı
const digerleri = x => [...(tahtSoz(x.id) ? [2] : []), 0, 1].filter(q => q !== x.i);
function geriCevap(x, i, y, L) {
  const k = kartOf(x);
  modal(KISI[k.w].ad + " · " + x.y, `<p>${esc(k.t)}</p>`, [...digerleri(x).map(q => ({ text: secim(k, q).t, fn: () => geriDon(i, q) })), { text: _t("Geri"), small: true, keep: true, fn: () => geriYil(y, L) }], "", true);
}
// Saltanatın defteri: verdiğin bütün kararlar yıl yıl
function defter() {
  const g = {}; for (const x of T().iz) (g[x.y] = g[x.y] || []).push(x);
  modal(_t("Saltanatının defteri"), Object.keys(g).map(y => `<h3 class="hk-h">${y}</h3><ul class="th-k">${g[y].map(x => `<li><span>${esc(kararSatiri(x))}</span></li>`).join("")}</ul>`).join(""), [{ text: _t("Geri"), main: true, keep: true, fn: sonGoster }], "", true);
}
export async function geriDon(i, cevap) {
  const t = T(), x = t.iz[i], iz = t.iz.slice(0, i); S.w.taht = { ...JSON.parse(x.once), iz };
  const g = T().is.find(q => q.id === x.id), s = uygula(g, cevap ?? digerleri(x)[0]); S.t = 0; yeniGun(); save();
  const { sehirSahne, mevsimAk } = await sehirYukle();
  await oynat([{ len: 5, ciz: (c2, w, h, u) => { sehirSahne(c2, w, h, 40 - u * 5, T().yapi, { ...mevsimAk(u, -2.5), iki: true }); }, yazi: [[0.3, _t("Yıllar geri akıyor…")], [2.4, x.y + ". " + s.t]], ses: [[0, "yel"], [2.4, "davul"]] }]);
  ac();
}

// ============================================================ eski saltanat kaydından geçiş (1.29–1.34): yıl ve devletin durumu korunur
export function cevir(g) {
  const h = g.hz, sik = v => Math.max(35, Math.min(80, Math.round(v))), o = g.c.osm, q = g.court || {};
  const y = h ? 1575 + Math.floor(Math.min(95, h.n || 0) / 2) : g.y, n = Math.max(0, DEVIR.findIndex(d => d >= y));
  kur({ n, yol: q.yol, yapi: h ? (h.yapi || []).filter(i => YAPILAR[i]) : [], d: h ? { p: sik(h.p), h: sik(h.h), o: sik(h.o), s: sik(h.s) } : { p: sik(40 + o.gold / 60), h: sik(q.nizam || 55), o: sik(q.disiplin || 55), s: sik(45 + o.pres / 2) } });
}
export const tahtOzet = d => _t("Sultan ") + (d.p.given || "Korkud") + " · " + fmtDate(Math.floor(d.t / 1440)).split(" ").slice(1).join(" ");
export const TAHT_TEST = { T, ilerle, kalan, uygula, donemKur, yillarGecsin, kartOf, sonBul, geriDon, DEVIR, kur, ac };
