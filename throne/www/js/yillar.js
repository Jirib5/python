// Sekiz yıl geçişi (1567–1574): yıllar akar, arkada tarih yazılır, şehzade büyür.
// Ardından tam tarih kartı, "Bu sekiz yılda…" odak seçimi ve "Sen yokken olanlar".
import { _t, isEN } from "./i18n.js";
import { TRAITS } from "./config.js";
import { drawTalker } from "./talker.js";
import { esc } from "./util.js";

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
export function applyFocus(f, traits, rels) {
  for (const tr of TRAITS) traits[tr.id] = (traits[tr.id] ?? tr.start) + focusGain(f, tr.id);
  if (f.itb && rels) rels.itibar = (rels.itibar ?? 10) + f.itb;
}

export function focusHtml(traits) {
  const head = `<p>${esc(_t("Baban tahta çıkınca küçük kardeşlerin İstanbul'a götürüldü; seni ise yaşın yettiği için lalanla birlikte Kütahya sancağına verdi. Sekiz yıl geçti. On altı yaşında bir delikanlıydın; şimdi yirmi dört yaşında bir şehzadesin. Bu yılları en çok neye verdin?"))}</p>`
    + `<p class="yl-note">${esc(_t("Seçtiğin alan daha çok büyür. Diğerleri de biraz büyür; hiçbir yeteneğin düşmez."))}</p>`;
  const cards = FOCUS.map(f => {
    const main = Object.keys(f.add || {});
    const gains = f.all ? `<span class="yl-g">${esc(_t("Bütün yetenekler"))} +${num(focusGain(f, "zeka"))}</span>`
      : main.map(id => `<span class="yl-g">${esc(tname(id))} ${Math.floor(traits[id] || 0)} → <b>${Math.floor((traits[id] || 0) + focusGain(f, id))}</b></span>`).join("")
        + `<span class="yl-g yl-o">${esc(_t("Diğerleri"))} +${num(BASE_GAIN)}</span>`;
    return `<button type="button" class="yl-c" data-odak="${f.id}"><b>${esc(f.t)}</b><small>${esc(f.s)}</small><span class="yl-gs">${gains}${f.itb ? `<span class="yl-g">${esc(_t("İtibar"))} +${f.itb}</span>` : ""}</span></button>`;
  }).join("");
  return head + `<div class="yl-cs">${cards}</div>`;
}

export function focusResultHtml(f, before, traits) {
  const rows = TRAITS.map(tr => {
    const a = Math.floor(before[tr.id] || 0), b = Math.floor(traits[tr.id] || 0), g = focusGain(f, tr.id);
    return `<li${g > BASE_GAIN + 0.01 && !f.all ? ` class="on"` : ""}><span>${esc(tr.name)}</span><b>${a} → ${b}</b><small>+${b - a}</small></li>`;
  }).join("");
  return `<p>${esc(f.r)}</p><ul class="yl-res">${rows}</ul>` + (f.itb ? `<p class="yl-note">${esc(_t("İtibarın da arttı"))} (+${f.itb}).</p>` : "");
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
// Kütahya: arkada dağlar, tepede kale, eteklerde kırmızı damlı evler ve minare, önde şehzade sarayı
function kutahya(ctx, w, h, se, t, snow) {
  const S = SEASONS[se];
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, S[0]); g.addColorStop(0.62, S[1]); g.addColorStop(1, S[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // uzak dağlar
  ctx.fillStyle = snow ? "#b9c2cc" : "rgba(110,120,140,.55)";
  ctx.beginPath(); ctx.moveTo(0, h * 0.58);
  for (let i = 0; i <= 10; i++) ctx.lineTo(w * i / 10, h * (0.44 + 0.07 * Math.sin(i * 1.7) + 0.04 * Math.cos(i * 3.1)));
  ctx.lineTo(w, h * 0.62); ctx.lineTo(0, h * 0.62); ctx.closePath(); ctx.fill();
  // kale tepesi
  const hx = w * 0.3, hy = h * 0.5;
  ctx.fillStyle = snow ? "#e8ecf0" : S[2];
  ctx.beginPath(); ctx.moveTo(hx - w * 0.3, h * 0.66); ctx.quadraticCurveTo(hx - w * 0.08, hy - h * 0.02, hx, hy); ctx.quadraticCurveTo(hx + w * 0.1, hy, hx + w * 0.32, h * 0.66); ctx.closePath(); ctx.fill();
  // Kütahya kalesi: sur tepeye oturur, burçlar surdan yükselir; dipleri öndeki yamaç sırtıyla örtülür
  const stone = snow ? "#b4a88e" : "#a89676", dark = snow ? "#968a72" : "#8a7a5e", lite = snow ? "#cfc4aa" : "#c2b08c";
  const wl = hx - w * 0.115, wr = hx + w * 0.115, wt = hy - h * 0.045, wb = hy + h * 0.07;
  ctx.fillStyle = stone; ctx.fillRect(wl, wt, wr - wl, wb - wt);
  ctx.fillStyle = dark; ctx.fillRect(wl, wt + h * 0.012, wr - wl, h * 0.004);          // taş sırası
  ctx.fillStyle = dark; for (let x = wl; x < wr - 1; x += w * 0.014) ctx.fillRect(x, wt - h * 0.012, w * 0.008, h * 0.013);   // dişler
  ctx.fillStyle = "#4a3a2a"; ctx.beginPath(); ctx.arc(hx, wt + h * 0.05, w * 0.012, Math.PI, 0); ctx.lineTo(hx + w * 0.012, wb); ctx.lineTo(hx - w * 0.012, wb); ctx.closePath(); ctx.fill();   // kapı
  const TW = [[-0.115, 0.07], [-0.06, 0.085], [0.0, 0.11], [0.06, 0.085], [0.115, 0.07]];
  TW.forEach(([dx, tall], i) => {
    const cx = hx + w * dx, tw = w * (i === 2 ? 0.034 : 0.028), top = hy - h * tall;
    ctx.fillStyle = stone; ctx.beginPath(); ctx.moveTo(cx - tw / 2, top); ctx.lineTo(cx + tw / 2, top); ctx.lineTo(cx + tw * 0.58, wb); ctx.lineTo(cx - tw * 0.58, wb); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(cx + tw * 0.12, top); ctx.lineTo(cx + tw / 2, top); ctx.lineTo(cx + tw * 0.58, wb); ctx.lineTo(cx + tw * 0.14, wb); ctx.closePath(); ctx.fill();   // gölge yüzü
    ctx.fillStyle = lite; ctx.fillRect(cx - tw * 0.62, top - h * 0.004, tw * 1.24, h * 0.008);                                    // korniş
    for (let j = 0; j < 3; j++) { ctx.fillStyle = j === 2 ? dark : stone; ctx.fillRect(cx - tw * 0.6 + j * tw * 0.45, top - h * 0.018, tw * 0.3, h * 0.015); }
    if (snow) { ctx.fillStyle = "#f4f6f8"; ctx.fillRect(cx - tw * 0.62, top - h * 0.022, tw * 1.24, h * 0.006); }
    ctx.fillStyle = "#3a2c20"; ctx.fillRect(cx - tw * 0.06, top + h * 0.02, tw * 0.12, h * 0.022);                                  // mazgal
  });
  if (snow) { ctx.fillStyle = "#f4f6f8"; ctx.fillRect(wl, wt - h * 0.014, wr - wl, h * 0.005); }
  // yamacın ön sırtı: sur ve burç diplerini toprağa gömer
  ctx.fillStyle = snow ? "#e2e7ec" : S[2];
  ctx.beginPath(); ctx.moveTo(hx - w * 0.26, h * 0.67); ctx.quadraticCurveTo(hx - w * 0.12, hy + h * 0.06, hx - w * 0.02, hy + h * 0.045);
  ctx.quadraticCurveTo(hx + w * 0.1, hy + h * 0.035, hx + w * 0.28, h * 0.67); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.08)";   // kaya lekeleri
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(hx + w * (-0.12 + i * 0.05), hy + h * (0.065 + (i % 2) * 0.02), w * 0.018, h * 0.007, 0, 0, Math.PI * 2); ctx.fill(); }
  // ova zemini: cami ve evler bunun üstüne oturur (havada durmasınlar)
  ctx.fillStyle = snow ? "#e6ebef" : S[2]; ctx.fillRect(0, h * 0.635, w, h * 0.1);
  // Ulu Cami külliyesi: avlu duvarı, harim, kubbe, minare; yanında kubbeli hücreleriyle medrese (okul)
  const mx = w * 0.6, my = h * 0.645, lead = snow ? "#e8eef2" : "#7d8a96", stn = "#d8ccb4";
  ctx.fillStyle = "#cfc2a6"; ctx.fillRect(mx - w * 0.07, my - h * 0.018, w * 0.2, h * 0.018);                       // avlu duvarı
  ctx.fillStyle = stn; ctx.fillRect(mx - w * 0.045, my - h * 0.07, w * 0.09, h * 0.07);                              // harim
  for (let i = 0; i < 4; i++) { ctx.fillStyle = "#4a3a2a"; const wx = mx - w * 0.033 + i * w * 0.022; ctx.beginPath(); ctx.arc(wx, my - h * 0.045, w * 0.004, Math.PI, 0); ctx.lineTo(wx + w * 0.004, my - h * 0.03); ctx.lineTo(wx - w * 0.004, my - h * 0.03); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = lead; ctx.beginPath(); ctx.arc(mx, my - h * 0.07, w * 0.036, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(mx - 1, my - h * 0.07 - w * 0.036 - h * 0.02, 2, h * 0.02);
  ctx.fillStyle = "#e6dcc6"; ctx.fillRect(mx + w * 0.052, my - h * 0.2, w * 0.011, h * 0.2);                         // minare
  ctx.fillStyle = "#cfc4aa"; ctx.fillRect(mx + w * 0.049, my - h * 0.15, w * 0.017, h * 0.008);                      // şerefe
  ctx.fillStyle = lead; ctx.beginPath(); ctx.moveTo(mx + w * 0.0505, my - h * 0.2); ctx.lineTo(mx + w * 0.0575, my - h * 0.25); ctx.lineTo(mx + w * 0.0645, my - h * 0.2); ctx.closePath(); ctx.fill();
  // medrese: caminin yanında, avlunun içinde; sıra sıra küçük kubbeli talebe hücreleri
  const mdx = mx + w * 0.075;
  ctx.fillStyle = "#d2c5aa"; ctx.fillRect(mdx, my - h * 0.04, w * 0.06, h * 0.04);
  for (let i = 0; i < 4; i++) { const dx = mdx + w * 0.0075 + i * w * 0.015; ctx.fillStyle = lead; ctx.beginPath(); ctx.arc(dx, my - h * 0.04, w * 0.0068, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#4a3a2a"; ctx.fillRect(dx - w * 0.002, my - h * 0.028, w * 0.004, h * 0.012); }
  // eteklerde Osmanlı evleri: taş zemin kat, üstte ahşap kat ve cumba, pencereler, kiremit dam; arkadakiler önce çizilir
  const houses = [];
  for (let i = 0; i < 19; i++) {
    const row = (i * 7) % 3, x = w * (0.02 + i * 0.052) + (row === 1 ? w * 0.012 : 0);
    if (x > mx - w * 0.08 && x < mx + w * 0.15 && row === 0) continue;   // caminin önünü kapatmasın
    houses.push({ x, y: h * (0.655 + 0.022 * row), s: w * (0.026 + 0.004 * ((i * 5) % 3)), k: i });
  }
  houses.sort((p, q) => p.y - q.y);
  for (const H of houses) {
    const { x, y, s, k } = H, gh = s * 0.42, uh = s * 0.46;
    ctx.fillStyle = "#cbbd9e"; ctx.fillRect(x, y - gh, s, gh);                                        // taş zemin kat
    ctx.fillStyle = "#5a3e26"; ctx.fillRect(x + s * 0.4, y - gh * 0.75, s * 0.2, gh * 0.75);          // kapı
    ctx.fillStyle = k % 2 ? "#efe3cc" : "#e6d6b8"; ctx.fillRect(x - s * 0.08, y - gh - uh, s * 1.16, uh);   // ahşap üst kat (taşkın)
    ctx.fillStyle = "#7a5636"; ctx.fillRect(x - s * 0.08, y - gh - s * 0.03, s * 1.16, s * 0.03);    // kat kirişi
    if (k % 3 === 0) { ctx.fillStyle = k % 2 ? "#e9dcc2" : "#dccaa8"; ctx.fillRect(x + s * 0.3, y - gh - uh - s * 0.02, s * 0.4, uh + s * 0.06); }   // cumba
    for (const fx of [0.12, 0.62]) { ctx.fillStyle = "#3a2c20"; ctx.fillRect(x + s * fx, y - gh - uh * 0.75, s * 0.18, uh * 0.45); ctx.fillStyle = "#7a5636"; ctx.fillRect(x + s * fx + s * 0.08, y - gh - uh * 0.75, s * 0.02, uh * 0.45); }
    ctx.fillStyle = snow ? "#f4f6f8" : "#a8442e"; ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - gh - uh); ctx.lineTo(x + s * 0.5, y - gh - uh - s * 0.34); ctx.lineTo(x + s * 1.2, y - gh - uh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(x - s * 0.08, y - gh - uh, s * 1.16, s * 0.025);   // saçak gölgesi
  }
  // önde şehzade sarayı: taş zemin kat ve kemerli kapı, üstte kafesli pencereli ahşap kat, iki cumba, geniş saçak
  const px = w * 0.05, py = h * 0.7, pw = w * 0.5, ph = h * 0.14;
  ctx.fillStyle = snow ? "#f2f4f6" : S[2]; ctx.fillRect(0, py + ph * 0.6, w, h);
  ctx.fillStyle = "#c9b994"; ctx.fillRect(px, py + ph * 0.5, pw, ph * 0.5);                       // taş zemin kat
  ctx.strokeStyle = "rgba(120,100,70,.35)"; ctx.lineWidth = 1; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(px, py + ph * (0.5 + k * 0.16)); ctx.lineTo(px + pw, py + ph * (0.5 + k * 0.16)); ctx.stroke(); }
  for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; const wx = px + pw * (0.07 + i * 0.12); ctx.fillStyle = "#4b3a2a"; ctx.beginPath(); ctx.moveTo(wx, py + ph * 0.92); ctx.lineTo(wx, py + ph * 0.7); ctx.arc(wx + pw * 0.02, py + ph * 0.7, pw * 0.02, Math.PI, 0); ctx.lineTo(wx + pw * 0.04, py + ph * 0.92); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#efe3c8"; ctx.fillRect(px - pw * 0.02, py, pw * 1.04, ph * 0.5);                  // ahşap üst kat (taşkın)
  ctx.fillStyle = "#7a5636"; ctx.fillRect(px - pw * 0.02, py + ph * 0.48, pw * 1.04, ph * 0.04);      // kat kirişi
  for (let i = 0; i < 12; i++) { const wx = px + pw * (0.03 + i * 0.081); ctx.fillStyle = "#3a2c20"; ctx.fillRect(wx, py + ph * 0.12, pw * 0.035, ph * 0.26); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(wx, py + ph * 0.12); ctx.lineTo(wx + pw * 0.035, py + ph * 0.38); ctx.moveTo(wx + pw * 0.035, py + ph * 0.12); ctx.lineTo(wx, py + ph * 0.38); ctx.stroke(); }
  for (const cx of [0.22, 0.78]) {                                                                    // cumbalar
    const bx = px + pw * cx - pw * 0.07; ctx.fillStyle = "#e6d6b6"; ctx.fillRect(bx, py - ph * 0.04, pw * 0.14, ph * 0.6);
    ctx.fillStyle = "#7a5636"; ctx.beginPath(); ctx.moveTo(bx, py + ph * 0.56); ctx.lineTo(bx + pw * 0.03, py + ph * 0.7); ctx.lineTo(bx + pw * 0.03, py + ph * 0.56); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx + pw * 0.14, py + ph * 0.56); ctx.lineTo(bx + pw * 0.11, py + ph * 0.7); ctx.lineTo(bx + pw * 0.11, py + ph * 0.56); ctx.fill();
    for (let k = 0; k < 3; k++) { ctx.fillStyle = "#3a2c20"; ctx.fillRect(bx + pw * (0.015 + k * 0.042), py + ph * 0.08, pw * 0.028, ph * 0.3); }
  }
  ctx.fillStyle = snow ? "#f6f8fa" : "#8e3a26"; ctx.beginPath(); ctx.moveTo(px - pw * 0.07, py - ph * 0.02); ctx.lineTo(px + pw * 0.12, py - ph * 0.44); ctx.lineTo(px + pw * 0.88, py - ph * 0.44); ctx.lineTo(px + pw * 1.07, py - ph * 0.02); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(px - pw * 0.02, py, pw * 1.04, ph * 0.04);           // saçak gölgesi
  // taç kapı
  ctx.fillStyle = "#b8a682"; ctx.fillRect(px + pw * 0.43, py + ph * 0.5, pw * 0.14, ph * 0.5);
  ctx.fillStyle = "#5a3e26"; ctx.beginPath(); ctx.moveTo(px + pw * 0.46, py + ph); ctx.lineTo(px + pw * 0.46, py + ph * 0.75); ctx.arc(px + pw * 0.5, py + ph * 0.75, pw * 0.04, Math.PI, 0); ctx.lineTo(px + pw * 0.54, py + ph); ctx.closePath(); ctx.fill();
  // parçacıklar: bahar çiçeği, güz yaprağı, kış karı
  const P = S[3];
  if (P) for (let i = 0; i < 46; i++) {
    const x = (i * 97 + t * 40 * (1 + i % 3)) % w, y = (i * 53 + t * (se === 3 ? 70 : 45)) % h;
    ctx.fillStyle = P; ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}
const princeLook = age => ({ full: true, age, beard: age > 17 ? "#4a2a16" : null, beardLen: Math.max(0, (age - 16) * 0.1), mustache: age > 16, hat: "kavuk",
  top: age > 18 ? "#7a1f2b" : "#2f6b55", robe: age > 18 ? "#7a1f2b" : "#2f6b55", fur: "#6a4a2e", plume: true });

export function drawYears(ctx, w, h, t) {
  if (t >= YEARS_END) return drawDateCard(ctx, w, h, t - YEARS_END);
  const i = Math.min(7, Math.floor(t / YEAR_LEN)), Y = YEARS[i], lt = t - i * YEAR_LEN;
  const se = Math.min(3, Math.floor(lt / YEAR_LEN * 4));
  kutahya(ctx, w, h, se, t, se === 3);
  const age = 12 + 8 * (t / YEARS_END), wide = w > h * 1.1;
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
    ctx.fillText(_t("Yirmi yaşındasın."), w / 2, h * 0.42 + Math.max(80, h * 0.14)); }
  ctx.restore();
}
