// Sekiz yıl geçişi (1567–1574): yıllar akar, arkada tarih yazılır, şehzade büyür.
// Ardından tam tarih kartı, "Bu sekiz yılda…" odak seçimi ve "Sen yokken olanlar".
import { _t, isEN } from "./i18n.js";
import { TRAITS } from "./config.js";
import { drawTalker } from "./talker.js";
import { esc } from "./util.js";
import { H, flatHorse } from "./flat.js";
import { person } from "./life.js";
import { gallopHorse } from "./anim.js";

export const YEAR_LEN = 4.8;                 // bir yılın ekranda kalma süresi (sn)
export const YEARS_END = YEAR_LEN * 8;       // 1567…1574
export const DATE_END = YEARS_END + 4.6;     // "15 Aralık 1574" kartı

// Her yıl: tarihî olay (başlık, ayrıntı) ve Kütahya'dan bir satır
export const YEARS = [
  { y: 1567, h: _t("Yemen ayaklandı"), d: _t("Zeydi imam Mutahhar isyan etti; San'a elden çıktı. Mısır'dan asker yola çıktı."), k: _t("Kütahya'da: Lalan, divanda bir meseleyi ilk kez senin karara bağlamana izin verdi. Sesin titredi ama kimse gülmedi.") },
  { y: 1568, h: _t("Edirne Antlaşması"), d: _t("Habsburglarla sekiz yıllık barış. Avusturya her yıl otuz bin duka haraç ödeyecek."), k: _t("Kütahya'da: Annenin İstanbul'dan ilk mektubu geldi. Mührünü uzun uzun öptün.") },
  { y: 1569, h: _t("Astrahan seferi"), d: _t("Don ile İdil'i bir kanalla birleştirme denemesi başarısız oldu. İstanbul'da büyük bir yangın çıktı."), k: _t("Kütahya'da: Yörük obaları yaylaya çıkarken sen de onlarla at sürdün.") },
  { y: 1570, h: _t("Kıbrıs seferi"), d: _t("Lala Mustafa Paşa Lefkoşa'yı kuşattı ve aldı. Magosa direniyor."), k: _t("Kütahya'da: Sefere giden sipahiler şehrin içinden geçti. Avluda onları sen uğurladın.") },
  { y: 1571, h: _t("Magosa ve İnebahtı"), d: _t("Ağustosta Magosa düştü; Kıbrıs Osmanlı'nın. Ekimde İnebahtı'da donanma yakıldı."), k: _t("Kütahya'da: İnebahtı haberi geldiğinde camilerde gıyabi cenaze namazları kılındı.") },
  { y: 1572, h: _t("Bir kışta yeni donanma"), d: _t("Tersanede bir kışta yüzlerce gemi yapıldı. Sokollu Venedik elçisine: \"Siz sakalımızı tıraş ettiniz; sakal daha gür çıkar.\""), k: _t("Kütahya'da: Kütahya ormanlarından kesilen keresteler tersaneye yollandı.") },
  { y: 1573, h: _t("Venedik barışı"), d: _t("Venedik barış istedi: Kıbrıs resmen Osmanlı'nın, üstüne üç yüz bin duka tazminat."), k: _t("Kütahya'da: Sakalın çıktı. Artık kimse sana \"küçük şehzade\" demiyor.") },
  { y: 1574, h: _t("Tunus'un fethi"), d: _t("Sinan Paşa ve Kılıç Ali Paşa Halkulvadi'yi ve Tunus'u İspanya'dan aldı."), k: _t("Kütahya'da: Kış erken geldi. Aralıkta yollar karla kapandı.") },
];

// Odaklar: seçilen alan daha çok büyür; diğerleri de biraz büyür, hiçbiri düşmez.
export const BASE_GAIN = 3;   // sekiz yıl uzun bir zaman: iki günlük oyundan çok daha fazla büyütür
export const FOCUS = [
  { id: "ders", t: _t("Kitaplar ve hocalar"), s: _t("Kanunnameler, tarih, Farsça divanlar, hesap…"), add: { zeka: 4, siyasi: 4, sabir: 2.5, gozlem: 2 },
    r: _t("Sekiz yıl boyunca Kütahya'ya devrin en iyi hocaları geldi. Kanunnameleri, vakanüvislerin tarihlerini, Farsça divanları okudun. Sarayda \"ağabeyinden çok kitap okumuş şehzade\" diye anılıyorsun.") },
  { id: "talim", t: _t("Kılıç ve talim"), s: _t("Her sabah talimhane: kılıç, ok, güreş…"), add: { kuvvet: 4, dayaniklilik: 4, cesaret: 3 },
    r: _t("Her sabah talimhanedeydin. Ferhad Ağa'nın kılıcı artık seni zorlamıyor; ok atışında Kütahya'da sana denk kimse kalmadı.") },
  { id: "at", t: _t("At, av ve yollar"), s: _t("Yaylalar, av yolları, karlı geçitler…"), add: { binicilik: 4.5, dayaniklilik: 2.5, gozlem: 2.5, cesaret: 1.5 },
    r: _t("Yaylalar, av yolları, karlı geçitler… Kütahya'dan İznik'e her patikayı biliyorsun. Bir günde iki konak sürebilen nadir şehzadelerdensin.") },
  { id: "insan", t: _t("İnsanlar arasında"), s: _t("Çarşı, divan, obalar: dinlemek, ikna etmek…"), add: { sosyal: 4, ikna: 4, siyasi: 2 }, itb: 3,
    r: _t("Çarşıda, divanda, Yörük obalarında insanlarla oturdun. Bir sözle kavgayı bitirmeyi, bir ricayla kapı açtırmayı öğrendin. Kütahya'da adın iyi anılıyor.") },
  { id: "denge", t: _t("Her şeyden biraz"), s: _t("Biraz kitap, biraz kılıç, biraz at, biraz sohbet"), all: 1,
    r: _t("Biraz kitap, biraz kılıç, biraz at, biraz sohbet. Hiçbirinde en iyisi olmadın ama hiçbir kapı sana kapalı değil.") },
];
export const focusGain = (f, id) => BASE_GAIN + 2 * ((f.all || 0) + ((f.add || {})[id] || 0));
const num = v => (Math.round(v * 10) / 10).toString().replace(".", isEN ? "." : ",");
const tname = id => (TRAITS.find(x => x.id === id) || {}).name || id;

// Odağı uygula: özellikleri yerinde değiştirir (aynı nesne sarayın elinde de)
export function applyFocus(f, traits, rels, k = 1) {
  for (const tr of TRAITS) traits[tr.id] = (traits[tr.id] ?? tr.start) + focusGain(f, tr.id) * k;
  if (f.itb && rels) rels.itibar = (rels.itibar ?? 10) + f.itb * k;
}

export function focusHtml(traits, yari = 0) {
  const head = `<p>${esc(yari ? _t("1571–1574: artık yirmisini geçmiş bir şehzadesin. Bu yılları en çok neye verdin?") : _t("1567–1570: on altı yaşında sancağa çıktın, lalan yanında. Bu yılları en çok neye verdin?"))}</p>`;
  const cards = FOCUS.map(f => {
    const main = Object.keys(f.add || {});
    const gains = f.all ? `<span class="yl-g">${esc(_t("Hepsi biraz büyür"))}</span>` : main.slice(0, 3).map(id => `<span class="yl-g">${esc(tname(id))} ↑</span>`).join("");
    return `<button type="button" class="yl-c" data-odak="${f.id}"><b>${esc(f.t)}</b><small>${esc(f.s)}</small><span class="yl-gs">${gains}</span></button>`;
  }).join("");
  return head + `<div class="yl-cs">${cards}</div>`;
}

// Sekiz yılın sonu: yeteneklerin nasıl büyüdüğü tek sayfada
export function focusResultHtml(ids, before, traits) {
  const rows = TRAITS.map(tr => { const a = Math.floor(before[tr.id] || 0), b = Math.floor(traits[tr.id] || 0); return [b - a, `<li${b - a >= 7 ? ` class="on"` : ""}><span>${esc(tr.name)}</span><b>${b}</b><small>+${b - a}</small></li>`]; }).map(r => r[1]).join("");
  const uniq = [...new Set(ids)].map(id => FOCUS.find(f => f.id === id)).filter(Boolean), cnt = id => ids.filter(x => x === id).length, top = uniq.sort((a, b) => cnt(b.id) - cnt(a.id)).slice(0, ids.length > 2 ? 1 : 2);
  return top.map(f => `<p>${esc(f.r)}</p>`).join("") + `<ul class="yl-res">${rows}</ul>`;
}

// Sen yokken olanlar: insanların sekiz yılı. İlk haftadaki seçimlerin burada yankılanır.
export function awayLines(r) {
  r = r || {}; const o = r.olay || {}, L = [];
  const a = k => r[k] ?? 30;
  L.push([_t("Baban Sultan Selim"), _t("Sekiz yıl boyunca İstanbul'dan pek çıkmadı; seferleri Sokollu yönetti. Son yıllarda sağlığı bozuldu.") + " "
    + (a("baba") >= 50 ? _t("Ona yazdığın mektupların çoğuna kendi eliyle cevap verdi.") : _t("Mektuplarına cevaplar hep kâtiplerin eliyle geldi."))]);
  L.push([_t("Annen Nurbanu"), a("anne") >= 50 ? _t("Haremin en güçlü kadını oldu. Her ay bir mektup yolladı; sonuncusunda \"Oğlum, kulağın İstanbul'da olsun\" yazıyordu.")
    : _t("Haremde güçlendi ama mektupları seyrekleşti. Son yıllarda daha çok Murad'dan söz ediyor.")]);
  L.push([_t("Ağabeyin Murad"), _t("Manisa'da sancakbeyi; oğlu Mehmed sekiz yaşına geldi.") + " "
    + (a("murad") >= 50 ? _t("Sana iki kez av davetiyesi yolladı; kardeşliği unutmamış gibi.") : _t("Adamları Kütahya'da kimlerle görüştüğünü soruşturuyor."))]);
  L.push([_t("Sokollu Mehmed Paşa"), _t("Hâlâ sadrazam; devleti o yönetiyor.") + " "
    + (a("sokollu") >= 50 ? _t("Ablan İsmihan'ın aracılığıyla sana gizlice selam gönderiyor.") : _t("Sana karşı ölçülü; kimden yana olduğunu kimse bilmiyor."))]);
  L.push([_t("Ferhad Ağa"), r.yemin ? _t("Kütahya sipahisinin başına geçti. Yeminini unutmadı: \"Bir işaretinizle atlar eyerlenir, şehzadem.\"")
    : a("ferhad") >= 50 ? _t("Talimhanede yeni yiğitler yetiştiriyor; senden hâlâ \"benim şehzadem\" diye söz ediyor.")
    : _t("Talimhaneden çekildi; seni gördüğünde selamı kısa kesiyor. Aranız soğudu.")]);
  if (o.yorukCocuk) L.push([_t("Yörük çocuğu Kerem"), _t("Büyüdü; Karaca Bey'in obasında at yetiştiriyor. O gece ahırda bağışlandığını her konakta anlatıyor.")]);
  else if (o.yorukKin) L.push([_t("Yörük çocuğu Kerem"), _t("Kadıdan sopa yedi. Obası bunu unutmadı; Yörükler senin adını duyunca susuyor.")]);
  if (r.yoruk) L.push([_t("Karaca Bey"), _t("Obası her yaz Kütahya'dan geçerken sana bir tay getiriyor. Gümüş saplı bıçağı hâlâ sende.")]);
  if (o.sipahiKin) L.push([_t("Sipahi Hızır Bey"), _t("Tımarını da kinini de büyüttü. Manisa'ya, Murad'ın adamlarına mektup yazdığı konuşuluyor.")]);
  else if (o.hakaretSus) L.push([_t("Sipahi Hızır Bey"), _t("Avluda susup geçtiğin günü herkese anlattı: \"Şehzade benden çekindi.\"")]);
  else if (o.hakaretKarsilik) L.push([_t("Sipahi Hızır Bey"), _t("O günden sonra seni gördüğünde gözlerini yere indiriyor.")]);
  if (o.agop) L.push([_t("Çinici Agop Usta"), _t("Dükkânını yeniden kurdu. Kütahya çinisi artık İstanbul camilerine gidiyor; atölyesinin kapısında senin adın yazılı.")]);
  if (r.casus) L.push([_t("Kâtip Yahya"), _t("Manisa'da Murad'ın divanında. Hâlâ sana haber taşıyor; Murad bilmiyor.")]);
  if (r.adalet) L.push([_t("Kütahya halkı"), _t("Arzuhal meclisindeki hükümlerin dilden dile dolaştı. Sana \"adil şehzade\" diyorlar.")]);
  else if (o.hasta >= 3) L.push([_t("Kütahya halkı"), _t("Şifahanedeki hastaları ziyaret ettiğin unutulmadı. Hizmetkârlar senin için dua ediyor.")]);
  if (o.rusvet) L.push([_t("Çarşı"), _t("Aldığın keseler unutulmadı. Çarşıda \"şehzadenin kesesi derindir\" diye fısıldanıyor.")]);
  return L;
}
export function awayHtml(r) {
  return `<p class="yl-note">${esc(_t("Sen Kütahya'da büyürken tanıdığın insanların hayatı da aktı."))}</p>`
    + `<div class="yl-away">${awayLines(r).map(([h, t]) => `<div><b>${esc(h)}</b><p>${esc(t)}</p></div>`).join("")}</div>`;
}

// ============================================================ çizim
const SEASONS = [ // bahar, yaz, güz, kış: gök üst, gök alt, toprak, parçacık
  ["#9cc6e6", "#e6eedd", "#7a9a52", "rgba(255,220,235,.85)"],
  ["#7fb4e2", "#f3e6be", "#a8a058", null],
  ["#d2a46a", "#efd5a6", "#9a6a34", "rgba(190,90,30,.75)"],
  ["#9aa8b8", "#e4e8ee", "#dfe4ea", "rgba(255,255,255,.95)"],
];
function wrap(ctx, text, x, y, maxW, lh, dry) {
  const words = String(text).split(" "); let line = "", n = 0;
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) { if (!dry) ctx.fillText(line, x, y + n * lh); line = w; n++; } else line = test;
  }
  if (line) { if (!dry) ctx.fillText(line, x, y + n * lh); n++; }
  return n;
}
// Kütahya: kale tepesi, Ulu Cami ve medrese, mahalleler; önde şehzade konağı ve yılın olayı
const { house, mosque, castle, castleHill, cypress, tree, rnd } = H;
const HARMAN = {};   // durağan manzara: mevsim ve boya göre bir kez çizilir
function manzara(w, h, se) {
  const key = w + "|" + h + "|" + se; if (HARMAN[key]) return HARMAN[key];
  for (const k in HARMAN) if (!k.startsWith(w + "|" + h)) delete HARMAN[k];
  const c = HARMAN[key] = document.createElement("canvas"), q = Math.min(2, window.devicePixelRatio || 1); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q);
  const x = c.getContext("2d"); x.scale(q, q); const S = SEASONS[se], snow = se === 3, u = Math.min(w, h * 1.4), at = (X, f) => { x.save(); x.translate(X, 0); f(); x.restore(); };
  const g = x.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, S[0]); g.addColorStop(1, S[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const ridge = (col, y, a, sd) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo(w * i / 40, y - a * (0.6 * Math.sin(i * 0.31 + sd) + 0.4 * Math.sin(i * 0.77 + sd * 2))); x.lineTo(w, h); x.fill(); };
  ridge(snow ? "#c4ccd6" : "#9aa8b4", h * 0.47, h * 0.05, 1.2); if (snow) { x.fillStyle = "rgba(255,255,255,.4)"; }
  ridge(snow ? "#d6dde4" : se === 2 ? "#a8884e" : "#92a870", h * 0.54, h * 0.03, 3);
  at(w * 0.28, () => { castleHill(x, 0, h * 0.47, u * 0.2, h * 0.64, snow ? "#dde4ea" : se === 2 ? "#a07a44" : "#839a5c"); castle(x, 0, h * 0.47, u * 0.2, 0); });
  ridge(snow ? "#e4e9ed" : S[2], h * 0.6, h * 0.008, 2);
  const roof = snow ? "#eef2f5" : null, n = Math.ceil(w / (u * 0.075));
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const X = i * u * 0.075 + (r ? u * 0.035 : 0) + rnd(i + r * 40) * u * 0.012 - u * 0.02; if (r && X > w * 0.5 && X < w * 0.5 + u * 0.24) continue; const k = i + r * 31, y = h * (0.617 + r * 0.024) + rnd(k) * h * 0.005; if (rnd(k + 9) > 0.87) { at(X + u * 0.03, () => rnd(k) > 0.5 ? cypress(x, 0, y + h * 0.004, u * 0.09, 0) : tree(x, 0, y + h * 0.004, u * 0.028, 0)); continue; } at(X, () => house(x, k * 0.01, y, u * 0.07, u * 0.05, roof || ["#a8452f", "#b0553a", "#9a3b2e"][k % 3], snow && k % 3 === 0)); }
  at(w * 0.5 + u * 0.08, () => mosque(x, 0, h * 0.645, u * 0.17, 0));
  // medrese: avlulu, kubbeli hücreler
  const mx = w * 0.5 + u * 0.18, my = h * 0.648; x.fillStyle = "#e0d2b2"; x.fillRect(mx, my - u * 0.036, u * 0.1, u * 0.036); for (let i = 0; i < 5; i++) { const dx = mx + u * (0.01 + i * 0.02); x.fillStyle = snow ? "#e8eef2" : "#7f93a3"; x.beginPath(); x.arc(dx, my - u * 0.036, u * 0.009, Math.PI, 0); x.fill(); x.fillStyle = "#4a3a2a"; x.beginPath(); x.moveTo(dx - u * 0.005, my); x.lineTo(dx - u * 0.005, my - u * 0.014); x.quadraticCurveTo(dx, my - u * 0.026, dx + u * 0.005, my - u * 0.014); x.lineTo(dx + u * 0.005, my); x.fill(); }
  const gg = x.createLinearGradient(0, h * 0.64, 0, h); gg.addColorStop(0, snow ? "#e6ebef" : S[2]); gg.addColorStop(1, snow ? "#cdd6de" : se === 2 ? "#7a5228" : "#5f7c3c"); x.fillStyle = gg; x.fillRect(0, h * 0.655, w, h);
  x.fillStyle = snow ? "#d8dcde" : "#d6c496"; x.beginPath(); x.moveTo(0, h * 0.8); x.quadraticCurveTo(w * 0.5, h * 0.765, w, h * 0.8); x.lineTo(w, h * 0.94); x.quadraticCurveTo(w * 0.5, h * 0.9, 0, h * 0.94); x.fill();
  for (let i = 0; i < 130; i++) { const X = rnd(i) * w, y = h * (0.67 + rnd(i + 200) * 0.32); if (y > h * 0.76 && y < h * 0.94) { x.fillStyle = "rgba(110,84,44,.25)"; x.fillRect(X, y, 4, 1.6); } else { x.strokeStyle = snow ? "rgba(150,160,170,.5)" : "rgba(50,70,20,.4)"; x.lineWidth = 1; x.beginPath(); x.moveTo(X, y); x.lineTo(X - 2, y - 5); x.moveTo(X, y); x.lineTo(X + 2, y - 5); x.stroke(); if (se === 0 && i % 4 === 0) { x.fillStyle = ["#d8402e", "#f2e0ea", "#e8b83c"][i % 3]; x.beginPath(); x.arc(X, y - 5, 2, 0, 7); x.fill(); } } }
  return c;
}
const KISI = i => ({ seed: i, beard: ["#2a1a10", "#6a4a2a", "#1a100a", "#8a8078"][i % 4], beardLen: 0.3 + (i % 4) * 0.25, skin: ["#dcae8c", "#c8946c", "#e0b896"][i % 3], robe: ["#5a4a3a", "#7a2a2a", "#3a5a4a", "#6a5a2a", "#3a4a6a"][i % 5], hat: ["sarik", "takke", "sarik"][i % 3] });
// yılın olayı: ön planda yaşananlar
function olay(ctx, w, h, t, y, solda) {
  const u = Math.min(h, w * 1.1), P = (x, yy, s, o) => person(ctx, x, yy, s, { t, ...o }), X0 = solda ? 0 : 0, W = w;
  if (y === 1567) { for (let i = 0; i < 7; i++) { const s = i < 3 ? -1 : 1, x = W * (0.42 + i * 0.075) + (i > 2 ? W * 0.05 : 0); P(x, h * (0.88 + (i % 2) * 0.02), u * 0.2, { ...KISI(i), act: i === 2 || i === 3 ? "talk" : "stand", dir: -s }); } ctx.fillStyle = "#7fb0c8"; ctx.beginPath(); ctx.ellipse(W * 0.6, h * 0.905, W * 0.035, h * 0.014, 0, 0, 7); ctx.fill(); }
  else if (y === 1568) { for (let i = 0; i < 3; i++) gallopHorse(ctx, W * (0.3 + i * 0.25) + Math.sin(t * 0.4 + i) * W * 0.03, h * (0.86 + (i % 2) * 0.05), u * 0.24, t + i * 0.7, { coat: ["#5a3a22", "#2a1e18", "#8a6a4a"][i], mane: "#1a120c", tack: {}, rider: { ...KISI(i), robe: ["#6e2a1a", "#2f4a6e", "#3a5a4a"][i], trim: "#c9a24a", rank: "aga" } }); }
  else if (y === 1569) { for (let i = 0; i < 3; i++) { const x = W * (0.36 + i * 0.24), yy = h * 0.9; flatHorse(ctx, x, yy, u * 0.2, t + i, { coat: "#6a5240", mane: "#2a1e16" }); ctx.fillStyle = "#a5793f"; for (let k = 0; k < 4; k++) ctx.fillRect(x - u * 0.075, yy - u * (0.135 + k * 0.014), u * 0.15, u * 0.011); P(x + u * 0.16, yy + h * 0.01, u * 0.19, { ...KISI(i + 2), act: "walk", dir: 1 }); } }
  else if (y === 1570) { for (let i = 0; i < 5; i++) gallopHorse(ctx, ((W * (0.05 + i * 0.24) + t * W * 0.02) % (W * 1.2)) - W * 0.06, h * (0.85 + (i % 2) * 0.05), u * 0.22, t * 0.55 + i, { speed: 6, coat: ["#5a3a22", "#d8d0c4", "#2a1e18", "#8a6a4a", "#6a4a34"][i], mane: "#1a120c", tack: {}, rider: { ...KISI(i), robe: "#8a1f2b", trim: "#e3c06a", rank: "aga" } }); for (let i = 0; i < 4; i++) P(W * (0.35 + i * 0.16), h * 0.99, u * 0.2, { ...KISI(i), hat: i % 2 ? "yasmak" : "sarik", beard: i % 2 ? null : "#6a4a2a", robe: ["#6a3a5a", "#5a4a3a"][i % 2], act: "stand", dir: 1, armTo: i % 2 ? undefined : [0.2, -0.95] }); }
  else if (y === 1571) { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) P(W * (0.28 + i * 0.08) + (r ? W * 0.03 : 0), h * (0.86 + r * 0.06), u * (0.17 + r * 0.015), { ...KISI(i + r * 3), act: "stand", dir: 1, armTo: [0.06, -0.52], backTo: [0.02, -0.52], look: 0.4 }); }
  else if (y === 1572) { for (let i = 0; i < 2; i++) { const x = ((W * (0.3 + i * 0.5) + t * W * 0.015) % (W * 1.2)) - W * 0.08, yy = h * 0.9, s = u * 0.22; flatHorse(ctx, x + s * 1.1, yy, s, t + i, { coat: "#7a5a3a", mane: "#2a1e16", walk: 1 }); ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(x - s * 0.5, yy - s * 0.28); ctx.lineTo(x + s * 0.9, yy - s * 0.34); ctx.stroke(); for (let k = 0; k < 6; k++) { const ly = yy - s * (0.34 + Math.floor(k / 3) * 0.1) - (k % 3) * s * 0.004, lx = x - s * 0.52 + (k % 3) * s * 0.03; ctx.fillStyle = ["#8f6530", "#a5793f", "#7a5428"][k % 3]; ctx.fillRect(lx, ly - (k % 3) * s * 0.06, s * 0.95, s * 0.06); ctx.fillStyle = "#d8b070"; ctx.beginPath(); ctx.arc(lx, ly - (k % 3) * s * 0.06 + s * 0.03, s * 0.032, 0, 7); ctx.fill(); } for (const wx of [-0.3, 0.25]) { ctx.strokeStyle = "#4a2e16"; ctx.lineWidth = s * 0.035; ctx.beginPath(); ctx.arc(x + wx * s, yy - s * 0.13, s * 0.14, 0, 7); ctx.stroke(); ctx.lineWidth = s * 0.018; for (let a = 0; a < 4; a++) { const q = a * Math.PI / 4 + t * 0.4; ctx.beginPath(); ctx.moveTo(x + wx * s - Math.cos(q) * s * 0.13, yy - s * 0.13 - Math.sin(q) * s * 0.13); ctx.lineTo(x + wx * s + Math.cos(q) * s * 0.13, yy - s * 0.13 + Math.sin(q) * s * 0.13); ctx.stroke(); } } P(x + s * 1.9, yy, s * 0.95, { ...KISI(i), act: "walk", dir: 1 }); } }
  else if (y === 1573) { for (let i = 0; i < 6; i++) P(W * (0.34 + i * 0.12), h * (0.88 + (i % 2) * 0.03), u * 0.2, { ...KISI(i + 1), act: i % 2 ? "talk" : "stand", dir: i % 2 ? 1 : -1, armTo: i % 3 === 0 ? [0.2, -1] : undefined }); }
  else { const x = W * 0.42 + Math.sin(t * 0.2) * W * 0.05; gallopHorse(ctx, x, h * 0.9, u * 0.27, t, { coat: "#3a2620", mane: "#160e0a", tack: {}, rider: { ...KISI(2), robe: "#2c4f7c", trim: "#c9a24a", rank: "aga" } }); }
}
function kutahya(ctx, w, h, se, t, snow, yil) {
  ctx.drawImage(manzara(w, h, se), 0, 0, w, h);
  if (yil) olay(ctx, w, h, t, yil);
  const Pc = SEASONS[se][3];
  if (Pc) for (let i = 0; i < 46; i++) { const x = (i * 97 + t * 40 * (1 + i % 3)) % w, y = (i * 53 + t * (se === 3 ? 70 : 45)) % h; ctx.fillStyle = Pc; ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
}
// Divan sahnesi arka planı (sekizyil.js): yılın manzarası; mektup gecesinde rahle ve kandil
export function drawYilBg(ctx, w, h, t, o) {
  kutahya(ctx, w, h, o.se, t, o.se === 3, o.mektup ? 0 : o.y || o.yil);
  if (o.mektup) { ctx.fillStyle = "rgba(24,14,34,.55)"; ctx.fillRect(0, 0, w, h); const x = w * 0.72, y = h * 0.8, s = Math.min(w, h) * 0.36; ctx.fillStyle = "#6a4024"; ctx.beginPath(); ctx.roundRect(x - s * 0.75, y, s * 1.5, s * 0.12, 5); ctx.fill(); ctx.fillStyle = "#4a2a14"; ctx.fillRect(x - s * 0.6, y + s * 0.12, s * 0.1, h); ctx.fillRect(x + s * 0.5, y + s * 0.12, s * 0.1, h);
    ctx.save(); ctx.translate(x - s * 0.08, y - s * 0.3); ctx.rotate(-0.06); ctx.fillStyle = "#f4e8cc"; ctx.strokeStyle = "#b89a62"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-s * 0.32, -s * 0.36, s * 0.64, s * 0.7, 6); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "rgba(60,34,14,.75)"; ctx.lineWidth = 1.6; for (let i = 0; i < 7; i++) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const lx = s * (0.25 - k * 0.04), ly = -s * 0.24 + i * s * 0.075 + Math.sin(k * 2.1 + i) * s * 0.012; k ? ctx.lineTo(lx, ly) : ctx.moveTo(lx, ly); } ctx.stroke(); } ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.arc(-s * 0.18, s * 0.26, s * 0.045, 0, 7); ctx.fill(); ctx.restore();
    const cx = x + s * 0.5; ctx.fillStyle = "#c9a24a"; ctx.fillRect(cx - s * 0.07, y - s * 0.03, s * 0.14, s * 0.03); ctx.fillStyle = "#f4ead2"; ctx.fillRect(cx - s * 0.025, y - s * 0.26, s * 0.05, s * 0.23); const fl = 1 + 0.1 * Math.sin(t * 11), g = ctx.createRadialGradient(cx, y - s * 0.32, 2, cx, y - s * 0.32, s * 1.5); g.addColorStop(0, "rgba(255,206,120,.5)"); g.addColorStop(1, "rgba(255,206,120,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "#ffdc8a"; ctx.beginPath(); ctx.ellipse(cx, y - s * 0.32, s * 0.02, s * 0.055 * fl, 0, 0, 7); ctx.fill(); }
  if (o.odak) { const sz = Math.min(h * 0.85, w * 0.7); drawTalker(ctx, w * 0.5, h * 1.02, sz, "sen", { t, look: princeLook(16 + (o.yil - 1567)), expr: "dusunceli" }); }
}
// Sakal yaşa göre: 16–17 bıyık terler, 18–19 ince bıyık, 20–21 seyrek sakal, 22'den sonra yavaş yavaş uzar
const SAKAL = age => age < 18 ? { beardLen: 0 } : age < 20 ? { beardLen: 0.1, mustache: true } : age < 22 ? { beardLen: 0.24, genc: true } : { beardLen: Math.min(0.55, 0.3 + (age - 22) * 0.12) };
export const princeLook = age => ({ full: true, age, beard: age > 20 ? "#5a3018" : "#6a3a1e", ...SAKAL(age), hat: "kavuk",
  top: age > 20 ? "#7a1f2b" : "#2f6b55", robe: age > 20 ? "#7a1f2b" : "#2f6b55", fur: "#6a4a2e", plume: true });

export function drawYears(ctx, w, h, t) {
  if (t >= YEARS_END) return drawDateCard(ctx, w, h, t - YEARS_END);
  const i = Math.min(7, Math.floor(t / YEAR_LEN)), Y = YEARS[i], lt = t - i * YEAR_LEN;
  const se = Math.min(3, Math.floor(lt / YEAR_LEN * 4));
  kutahya(ctx, w, h, se, t, se === 3, Y.y);
  const age = 16 + 8 * (t / YEARS_END), wide = w > h * 1.1;
  const sz = wide ? Math.min(h * 0.72, w * 0.42) : Math.min(h * 0.46, w * 0.78);
  drawTalker(ctx, wide ? w * 0.76 : w * 0.5, h + sz * 0.03, sz, "sen", { t, look: princeLook(age), expr: "dusunceli" });
  // yazı paneli
  const fade = Math.min(1, lt / 0.45, (YEAR_LEN - lt) / 0.3 + 0.15);
  const px = wide ? w * 0.05 : w * 0.06, pw = wide ? w * 0.5 : w * 0.88, top = h * 0.06;
  const big = Math.max(30, Math.min(h * 0.11, w * 0.16, 92)), mid = Math.max(16, Math.min(h * 0.034, 26)), sm = Math.max(13, Math.min(h * 0.026, 19));
  ctx.font = sm + "px Georgia, serif"; const n1 = wrap(ctx, Y.d, 0, 0, pw, 1, true);
  ctx.font = "italic " + sm + "px Georgia, serif"; const n2 = wrap(ctx, Y.k, 0, 0, pw, 1, true);
  const boxH = big * 1.08 + mid * 1.5 + (n1 + n2) * sm * 1.3 + sm * 0.6 + 22;
  ctx.save(); ctx.fillStyle = "rgba(34,10,12,.84)"; ctx.fillRect(px - 14, top - 10, pw + 28, boxH);
  ctx.strokeStyle = "rgba(201,163,90,.7)"; ctx.lineWidth = 1.5; ctx.strokeRect(px - 10.5, top - 6.5, pw + 21, boxH - 7); ctx.restore();
  ctx.save(); ctx.globalAlpha = fade; ctx.textAlign = "left"; ctx.textBaseline = "top";
  ctx.fillStyle = "#f4e2b0"; ctx.font = "600 " + big + "px Georgia, serif"; ctx.fillText(String(Y.y), px, top);
  ctx.fillStyle = "#e8c27a"; ctx.font = "600 " + mid + "px Georgia, serif"; ctx.fillText(Y.h, px, top + big * 1.08);
  ctx.fillStyle = "#f4ecdc"; ctx.font = sm + "px Georgia, serif";
  const n = wrap(ctx, Y.d, px, top + big * 1.08 + mid * 1.5, pw, sm * 1.3);
  ctx.fillStyle = "#d8cfbd"; ctx.font = "italic " + sm + "px Georgia, serif";
  wrap(ctx, Y.k, px, top + big * 1.08 + mid * 1.5 + n * sm * 1.3 + sm * 0.6, pw, sm * 1.3);
  ctx.restore();
  // ilerleme: sekiz yıl
  ctx.save(); const dy = h * 0.965, dw = Math.min(w * 0.6, 360);
  // karlı zeminde de okunsun: altta koyu bir şerit
  ctx.fillStyle = "rgba(34,10,12,.72)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(w / 2 - dw / 2 - 24, dy - 22 - Math.max(12, sm * 0.85) - 6, dw + 48, Math.max(12, sm * 0.85) + 40, 14) : ctx.rect(w / 2 - dw / 2 - 24, dy - 40, dw + 48, 52); ctx.fill();
  for (let k = 0; k < 8; k++) { ctx.fillStyle = k < i ? "#e8c27a" : k === i ? "#fff4d6" : "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(w / 2 - dw / 2 + k * dw / 7, dy, k === i ? 5 : 3.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 0.95; ctx.fillStyle = "#f4e7cc"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.font = "italic " + Math.max(12, sm * 0.85) + "px Georgia, serif";
  ctx.fillText(_t("Geçmek için dokun"), w / 2, dy - 22); ctx.restore();
}

function drawDateCard(ctx, w, h, u) {
  // karlı Kütahya gecesi, ortada tam tarih
  kutahya(ctx, w, h, 3, YEARS_END + u, true);
  ctx.fillStyle = "rgba(12,10,24," + Math.min(0.78, 0.25 + u * 0.4) + ")"; ctx.fillRect(0, 0, w, h);
  const a = Math.min(1, u / 0.9);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4e2b0"; ctx.font = "600 " + Math.max(28, Math.min(h * 0.1, w * 0.11, 86)) + "px Georgia, serif";
  ctx.fillText(_t("15 Aralık 1574"), w / 2, h * 0.42);
  ctx.fillStyle = "#e8d2a0"; ctx.font = "italic " + Math.max(16, Math.min(h * 0.035, 26)) + "px Georgia, serif";
  ctx.fillText(_t("Kütahya · Sekiz yıl geçti"), w / 2, h * 0.42 + Math.max(44, h * 0.08));
  if (u > 1.4) { ctx.globalAlpha = Math.min(1, u - 1.4); ctx.font = Math.max(14, Math.min(h * 0.03, 22)) + "px Georgia, serif"; ctx.fillStyle = "#f4ecdc";
    ctx.fillText(_t("Yirmi dört yaşındasın."), w / 2, h * 0.42 + Math.max(80, h * 0.14)); }
  ctx.restore();
}
