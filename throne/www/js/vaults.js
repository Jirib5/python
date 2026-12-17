// Sarayın kilitli yapıları: Hazine Dairesi, Mahzen ve Gözlemevi.
// Haritada baştan siluet olarak görünürler (kilit ve "???"); koşul sağlanınca
// parıltı ve kilit sesiyle açılırlar. Her biri bir mekânın içinden girilir.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R, hooks, mod, dayIndex, isBetween, journal } from "./state.js";
import { changeRel, minuteListeners, placeNow, availableNow } from "./sim.js";
import { SCENES, PLACE_ALIAS, openScene, makeScene, sceneExtras, withGains, drawArt } from "./scenes.js";
import { MAP_EXTRAS } from "./map.js";
import { modal } from "./ui.js";
import { esc } from "./util.js";
import { todayIssue, divanDay, DIVAN_TO, divanState } from "./divan.js";
import { isKnown } from "./sim.js";

export const V = () => {
  const v = S.w.vault ||= {};
  v.open ||= {}; v.flash ||= {};
  return v;
};
const T = id => Math.floor(S.p.traits[id] || 0);
const c = () => S.w.counters;
const rel = (id, dim) => (S.w.rels[id] || {})[dim] || 0;
const week = () => Math.floor(dayIndex() / 7);
const note = (title, text, kind = "gold") => { if (hooks.notice) hooks.notice(title, text, kind); else hooks.toast(title); };

// ============================================================ yapılar
// x,y,w,h harita birimleri (1000×620); tower: daire (cx,cy,r)
export const VAULTS = {
  hazine: {
    name: _t("Hazine Dairesi"), short: _t("Hazine"), parent: "baba", x: 770, y: 263, w: 166, h: 34,
    info: _t("Selamlığın arkasında kalın duvarlı, kubbeli taş oda: sancağın defterleri, eski padişahların mektupları, mühürlü sandıklar. Kapısında bostancı nöbet tutar."),
    hint: _t("Sessiz sarayın sırrını kendi başına çözen şehzadeye açılır."),
    unlock: () => !!c().tahmin_dogru,
  },
};
const isOpen = id => !!V().open[id];

// ---------- haritada çizim
function lockIcon(ctx, x, y, s) {
  ctx.fillStyle = "#ecd08c"; ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = s * 0.22;
  ctx.beginPath(); ctx.arc(x, y - s * 0.35, s * 0.42, Math.PI, 0); ctx.stroke();
  ctx.fillRect(x - s * 0.6, y - s * 0.35, s * 1.2, s * 0.95);
  ctx.fillStyle = "#2a0810"; ctx.beginPath(); ctx.arc(x, y + 0.05 * s, s * 0.16, 0, Math.PI * 2); ctx.fill();
}
function tag(ctx, text, cx, cy, on) {
  ctx.font = "600 20px Marcellus, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tw = ctx.measureText(text).width + 18;
  ctx.fillStyle = on ? "rgba(236,208,140,.95)" : "rgba(28,6,10,.78)";
  const x = cx - tw / 2, y = cy - 14, w = tw, h = 28, r = 8;
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
  ctx.fillStyle = on ? "#2a0810" : "#f4e8cc"; ctx.fillText(text, cx, cy + 1);
}
const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function glow(ctx, id, cx, cy, r) {
  const t0 = V().flash[id]; if (!t0) return;
  const age = (performance.now() - t0) / 1000;
  if (age > 6) { delete V().flash[id]; return; }
  const a = Math.max(0, 1 - age / 6) * (0.6 + 0.4 * Math.sin(age * 6));
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  g.addColorStop(0, `rgba(255,230,150,${0.85 * a})`); g.addColorStop(1, "rgba(255,230,150,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + age; ctx.fillStyle = `rgba(255,245,200,${a})`; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * r * 0.7, cy + Math.sin(an) * r * 0.5, 2.5, 0, Math.PI * 2); ctx.fill(); }
}
const DRAW = {
  hazine(ctx, b, k, open) {
    const { x, y, w, h } = b;
    if (!open) {
      ctx.fillStyle = "rgba(24,16,22,.78)"; ctx.fillRect(x, y + 8, w, h - 8);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + w * (i + 0.5) / 3, y + 9, 13, Math.PI, 0); ctx.fill(); }
      return;
    }
    ctx.fillStyle = sh("#b9b09c", k); ctx.fillRect(x, y + 8, w, h - 8);
    ctx.strokeStyle = sh("#7c705a", k); ctx.lineWidth = 2; ctx.strokeRect(x, y + 8, w, h - 8);
    ctx.fillStyle = sh("#8c9096", k);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + w * (i + 0.5) / 3, y + 9, 13, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = sh("#5a3a22", k); ctx.fillRect(x + 6, y + 14, 10, h - 14);   // demir kapı
  },
};
for (const id in VAULTS) {
  const b = VAULTS[id];
  MAP_EXTRAS.push({
    id, visible: () => !!S,
    hit: (x, y) => x >= b.x && x <= b.x + b.w && y >= b.y - 6 && y <= b.y + b.h,
    draw(ctx, k, o) {
      const open = isOpen(id), cx = b.x + b.w / 2, cy = b.y + b.h / 2 + 4;
      glow(ctx, id, cx, cy, 90);
      DRAW[id](ctx, b, k, open);
      if (o.sel === id) { ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(b.x - 5, b.y - 6, b.w + 10, b.h + 11); ctx.setLineDash([]); }
      if (open) tag(ctx, b.short, cx, cy + 2, o.sel === id);
      else { tag(ctx, "   ???", cx, cy + 2, o.sel === id); lockIcon(ctx, cx - 22, cy + 2, 9); }
    },
  });
}

// ---------- harita paneli ve çipler
hooks.extraChips = sel => Object.keys(VAULTS).map(id =>
  `<button type="button" class="chip vchip${isOpen(id) ? "" : " locked"}${id === sel ? " on" : ""}" data-act="sel" data-arg="${id}">${isOpen(id) ? esc(VAULTS[id].short) : "🔒 ???"}</button>`).join("");
hooks.extraPanel = id => {
  const b = VAULTS[id]; if (!b) return "";
  if (!isOpen(id)) return `<h2>🔒 ???</h2><p class="muted">${esc(_t("Kapısı kilitli bir yapı. Kimse ne olduğunu söylemiyor."))}</p><p class="small">${esc(b.hint)}</p>`;
  const why = PLACE_ALIAS[id].block();
  return `<h2>${esc(b.name)}</h2><p class="muted">${esc(b.info)}</p><p class="small">${esc(PLACES[b.parent].name + _t(" üzerinden girilir."))}${b.extra ? " " + esc(b.extra()) : ""}</p>`
    + `<div class="row"><button type="button" class="b${why ? "" : " main"}" data-act="go" data-arg="${id}"${why || R.travelling ? " disabled" : ""}>${esc(S.p.loc === b.parent ? _t("İçeri gir") : _t("Git"))}</button></div>`
    + (why ? `<p class="warn">${esc(why)}</p>` : "");
};

// ---------- açılma
minuteListeners.push(() => {
  if (!S) return;
  for (const id in VAULTS) {
    if (isOpen(id) || !VAULTS[id].unlock()) continue;
    V().open[id] = dayIndex(); V().flash[id] = performance.now();
    hooks.sound("kilit");
    note(_t("Yeni yer açıldı: ") + VAULTS[id].name, VAULTS[id].opened);
    journal(_t("Sarayda yeni bir kapı sana açıldı: ") + VAULTS[id].name + ".", "olay", ["kesif"]);
    R.html.saray = null; R.html.chips = null;
  }
});

// Bağlı olduğu mekândayken doğrudan geçiş: "Hazine Dairesi'ne geç"
sceneExtras.push((sc, place) => Object.keys(VAULTS).filter(id => isOpen(id) && VAULTS[id].parent === place).map(id => {
  const why = PLACE_ALIAS[id].block();
  return { text: VAULTS[id].go, disabled: !!why, reason: why || VAULTS[id].goWhy, fn: () => { sc.leave(); setTimeout(() => openScene(id), 60); } };
}));

// ---------- sahne iskeleti
function vaultScene(id, def) {
  const b = VAULTS[id];
  const sc = makeScene({ title: b.name, life: b.parent, draw: (ctx, w, h, m) => def.draw(ctx, w, h, m), ...def });
  sc.menu = () => { const list = def.choices().filter(Boolean); list.push({ text: _t("Ayrıl"), fn: sc.leave, small: true }); sc.setChoices(list); };
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); sc.menu(); };
  sc.enter = () => { sc.setText(def.intro()); sc.menu(); };
  return sc;
}
// sahne çizimi için küçük yardımcılar
function lamp(ctx, x, y, r, t) {
  const f = 1 + 0.06 * Math.sin(t * 7) + 0.04 * Math.sin(t * 13);
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * f);
  g.addColorStop(0, "rgba(255,210,120,.55)"); g.addColorStop(1, "rgba(255,210,120,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * f, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.ellipse(x, y, 3, 6 * f, 0, 0, Math.PI * 2); ctx.fill();
}

// ============================================================ 1. Hazine Dairesi
VAULTS.hazine.go = _t("Hazine Dairesi'ne geç");
VAULTS.hazine.goWhy = _t("Selamlığın arkasındaki demir kapı.");
VAULTS.hazine.opened = _t("Babanın sırrını kendi başına çözdüğünü duyan annen, kethüdaya bir şey fısıldadı. Artık selamlığın arkasındaki hazine kapısı sana da açılabilir; yeter ki bostancı Yusuf Usta seni içeri almak istesin.");
const HZ_NEED = 50, HZ_WEEK = 2;
const HZ = () => { const v = V(); v.hz ||= { docs: [], wk: -1, n: 0, reads: 0 }; return v.hz; };
const yusufHere = () => placeNow("bostanci") === "bahce" && availableNow("bostanci");
const hzLeft = () => { const h = HZ(); return h.wk === week() ? Math.max(0, HZ_WEEK - h.n) : HZ_WEEK; };
VAULTS.hazine.extra = () => _t("Bu hafta kalan ziyaret: ") + hzLeft() + "/" + HZ_WEEK + ".";
PLACE_ALIAS.hazine = {
  parent: "baba", scene: "hazine",
  block() {
    if (!isOpen("hazine")) return _t("Kapı kilitli.");
    if (!yusufHere()) return _t("Hazinenin anahtarı bostancı Yusuf Usta'da; o şimdi sarayda değil. Gündüz gel (05:30–17:00).");
    if (rel("bostanci", "sadakat") < HZ_NEED) return _t("Yusuf Usta başını eğiyor: \"Anahtar bana emanet, şehzadem. Kusura bakmayın.\" Sana sadakati ") + Math.round(rel("bostanci", "sadakat")) + "/" + HZ_NEED + _t(". Bahçede ona yardım ederek gönlünü kazanabilirsin.");
    return "";
  },
};

// Eski belgeler: her okuma birini ortaya çıkarır. Çoğu siyasî bilgi verir; demir anahtar ileride bir kapıyı açar.
const DOCS = [
  { id: "ceyiz", t: _t("Germiyan çeyiz defteri (1381)"), x: _t("Sararmış bir defter. Germiyanoğlu Süleyman Şah, kızı Devlet Hatun'u Yıldırım Bayezid'e verirken Kütahya'yı da çeyiz olarak vermiş. Şehrin o günkü gelirleri tek tek yazılı: bağlar, değirmenler, hamamlar. Bu saray bir düğün hediyesiymiş.") },
  { id: "yakub", t: _t("II. Yakub Bey'in vasiyeti"), x: _t("Son Germiyan beyi II. Yakub Bey'in vasiyetinin bir sureti. Oğlu olmayan bey, beyliğini Sultan II. Murad'a bırakmış. Kan dökülmeden el değiştiren bir ülke; satırları iki kez okuyorsun.") },
  { id: "tahrir", t: _t("Kütahya sancağının tahrir defteri"), x: _t("Köy köy hane sayıları, tımarlar, vakıflar, bacların miktarı. Divanda avarızın neden hane sayısına göre bölündüğünü şimdi daha iyi anlıyorsun: her şey bu defterde yazılı.") },
  { id: "caldiran", t: _t("Çaldıran fetihnamesi (1514)"), x: _t("Yavuz Sultan Selim'in Çaldıran zaferini sancaklara bildiren fetihnamenin bir sureti. Toplar, arabalar, kaçan Şah İsmail… Altında Kütahya sancakbeyinin, 'okundu' notu ve mührü var.") },
  { id: "bayezid", t: _t("Amcan Şehzade Bayezid'in mektup müsveddesi"), x: _t("Amcan Bayezid de bir zamanlar bu sarayda sancakbeyiymiş. Babasına yazdığı bir mektubun müsveddesi: satırların arası kırgınlık dolu, bazı kelimelerin üstü çizilmiş. Sonunu biliyorsun. Kâğıdı yavaşça katlıyorsun.") },
  { id: "piri", t: _t("Pîrî Reis'in bir harita sureti"), x: _t("Ceylan derisine çizilmiş bir kıyı haritası: Ege'nin adaları, limanlar, sığlıklar, rüzgâr gülleri. Köşesinde Pîrî Reis'in adı. Denizi hiç görmemiş biri için bile, kıyıların ne kadar değerli olduğu belli.") },
  { id: "matrakci", t: _t("Matrakçı Nasuh'un menzil resimleri"), x: _t("Irakeyn seferinin menzillerini gösteren renkli resimlerin birkaç yaprağı: şehirler, köprüler, kervansaraylar, yollar. Ordu bir şehirden ötekine böyle yürüyormuş; her menzilde bir konak, her konakta bir hesap.") },
  { id: "venedik", t: _t("Venedik balyosunun mektubu"), x: _t("İtalyanca yazılmış, yanına Türkçesi eklenmiş bir mektup. Balyos, buğday fiyatlarını ve Akdeniz'deki korsanları soruyor; satır aralarında Venedik'in en çok neyden korktuğu belli: ticaret yollarının kapanmasından.") },
  { id: "darphane", t: _t("Darphane defteri"), x: _t("Akçenin kaç dirhem gümüşle basıldığını gösteren bir defter. Kenarda bir not: 'Ayar düşerse çarşı önce duyar, asker sonra.' Bir akçenin içinde bir devletin sağlığı saklıymış.") },
  { id: "cem", t: _t("Cem Sultan'ın gazeli"), x: _t("Taht kavgasını kaybedip gurbette ölen Cem Sultan'ın bir gazelinin sureti. Bu dünyanın mülkünün kimseye kalmadığını yazmış. Kâğıdın kenarı yıpranmış; çok okunmuş belli.") },
  { id: "berat", t: _t("Bir tımar beratı"), x: _t("Padişahın tuğrasıyla bir sipahiye verilmiş tımar beratı: hangi köyün öşrünü alacağı, savaşta kaç cebelü getireceği. Tuğranın kıvrımlarına uzun uzun bakıyorsun. Bir kâğıt parçası bir ailenin geçimi."), },
  { id: "anahtar", t: _t("Mühürlü sandıktaki demir anahtar"), key: true, x: _t("Köşedeki küçük sandığın dibinde, bir kese ve bir not arasında paslı bir demir anahtar. Üstünde eski bir Germiyan mührü var. Not tek satır: 'Aşağıdaki kapı için. Kimseye.' Anahtarı kuşağına sokuyorsun.") },
];
const doc = id => DOCS.find(d => d.id === id);

function drawHazine(ctx, w, h, m) {
  const t = performance.now() / 1000;
  ctx.fillStyle = "#1c1612"; ctx.fillRect(0, 0, w, h);
  // kemerli taş duvar
  const bw = w / 9;
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
    const x = i * bw + (j % 2 ? bw / 2 : 0) - bw / 2, y = j * h / 10;
    ctx.fillStyle = (i + j) % 3 ? "#3b3128" : "#352b23"; ctx.fillRect(x + 1, y + 1, bw - 2, h / 10 - 2);
  }
  ctx.fillStyle = "#14100d"; ctx.beginPath(); ctx.moveTo(w * 0.3, h); ctx.lineTo(w * 0.3, h * 0.42); ctx.arc(w * 0.5, h * 0.42, w * 0.2, Math.PI, 0); ctx.lineTo(w * 0.7, h); ctx.fill();
  // raflar ve defterler
  for (const sx of [w * 0.04, w * 0.76]) {
    ctx.fillStyle = "#5a3a22"; for (let k = 0; k < 4; k++) ctx.fillRect(sx, h * (0.2 + k * 0.18), w * 0.2, 6);
    for (let k = 0; k < 4; k++) for (let n = 0; n < 7; n++) {
      ctx.fillStyle = ["#7a2a20", "#3a4a6a", "#6a5a2a", "#4a2a3a"][(n + k) % 4];
      ctx.fillRect(sx + 4 + n * w * 0.027, h * (0.2 + k * 0.18) - 22 - (n % 3) * 3, w * 0.022, 22 + (n % 3) * 3);
    }
  }
  // sandıklar
  const chest = (x, y, s, gold) => {
    ctx.fillStyle = "#5c3b1e"; ctx.fillRect(x, y, s * 1.6, s);
    ctx.fillStyle = "#4a2f17"; ctx.beginPath(); ctx.ellipse(x + s * 0.8, y, s * 0.8, s * 0.32, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(x, y + s * 0.1, s * 1.6, 4); ctx.fillRect(x + s * 0.72, y + s * 0.2, s * 0.16, s * 0.3);
    if (gold) for (let i = 0; i < 6; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = `rgba(255,220,120,${a})`; ctx.beginPath(); ctx.arc(x + 8 + i * s * 0.25, y - 4 - (i % 2) * 4, 3, 0, Math.PI * 2); ctx.fill(); }
  };
  chest(w * 0.33, h * 0.78, h * 0.12, true); chest(w * 0.52, h * 0.8, h * 0.1, false); chest(w * 0.12, h * 0.86, h * 0.09, false);
  // rahle ve açık defter
  ctx.fillStyle = "#6b4a2a"; ctx.fillRect(w * 0.42, h * 0.62, w * 0.16, h * 0.04);
  ctx.fillStyle = "#e9dcb8"; ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.61); ctx.lineTo(w * 0.5, h * 0.6); ctx.lineTo(w * 0.58, h * 0.61); ctx.lineTo(w * 0.58, h * 0.56); ctx.lineTo(w * 0.5, h * 0.55); ctx.lineTo(w * 0.42, h * 0.56); ctx.fill();
  lamp(ctx, w * 0.5, h * 0.3, h * 0.45, t);
}

SCENES.hazine = () => {
  const h = HZ();
  const sc = vaultScene("hazine", {
    draw: drawHazine,
    intro: () => {
      const first = !h.in; h.in = (h.in || 0) + 1;
      if (first) { changeRel("bostanci", "guven", 2); return _t("Yusuf Usta anahtar destesini şıkırdatıyor, ağır demir kapıyı omzuyla itiyor. \"Bostancılar hem bahçıvandır hem muhafız, şehzadem. Bu kapının anahtarını bana babanız verdi.\" Sesini alçaltıyor: \"Size güveniyorum. Ne gördüyseniz burada kalsın.\"\n\nİçerisi serin ve sessiz. Raflarda yüzlerce defter, köşelerde mühürlü sandıklar; kandilin ışığında altın tozları parlıyor."); }
      return _t("Yusuf Usta kapıyı açıp eşikte bekliyor. Defterlerin, mumun ve eski kâğıdın kokusu.") + (hzLeft() ? "" : _t("\n\nBu hafta yeterince oyalandın; Yusuf Usta huzursuz. Haftaya yine gel."));
    },
    choices: () => {
      const left = hzLeft(), dv = divanDay() && mod() < DIVAN_TO && divanState().went !== dayIndex() && !!todayIssue().bias;
      return [
        { text: _t("Eski belgeleri karıştır (30 dk)"), fn: read, main: !!left, disabled: !left, reason: left ? _t("Bu hafta kalan: ") + left + "/" + HZ_WEEK + (dv ? _t(" · Divan sabahı: kâtibin taslakları da burada.") : "") : _t("Haftada iki kez. Yusuf Usta kapıyı fazla açık tutmak istemiyor.") },
        h.docs.length ? { text: _t("Bulduğun belgeleri yeniden oku"), fn: list, small: true } : null,
      ];
    },
  });
  async function read() {
    const hh = HZ();
    if (hh.wk !== week()) { hh.wk = week(); hh.n = 0; }
    hh.n++; hh.reads++;
    // divan sabahı: kâtibin taslak defteri bugünkü meselenin gizli tarafını gösterir
    const d = divanState(), it = divanDay() && mod() < DIVAN_TO && d.went !== dayIndex() ? todayIssue() : null;
    if (it && it.bias && d.heardId !== it.id && Math.random() < 0.6) {
      const r = await sc.run({ title: _t("Kâtibin taslaklarını okuyorsun"), minutes: 30, kind: "zihinsel", mental: 4, physical: 0, traits: { siyasi: .5, gozlem: .3 }, rep: "hazine" });
      d.heardId = it.id;
      journal(_t("Hazinede kâtibin taslak defterini okudun: ") + it.t + " — " + it.bias.t, "duyulan", ["siyaset", "sir"]);
      return sc.after(_t("Rahlenin üstünde kâtip Mehmed Efendi'nin bu sabahki divan için hazırladığı taslaklar duruyor. Gündem: ") + it.t + _t(".\n\nKenara küçük harflerle düşülmüş bir not gözüne çarpıyor: ") + it.bias.t + _t("\n\nBunu divanda ortaya dökebilirsin."), r);
    }
    const pool = DOCS.filter(x => !hh.docs.includes(x.id) && (!x.key || hh.docs.length >= 3));
    const dc = pool.length ? (pool.find(x => x.key && hh.docs.length >= 4) || pool[Math.floor(Math.random() * pool.length)]) : null;
    const r = await sc.run({ title: _t("Eski belgeleri karıştırıyorsun"), minutes: 30, kind: "zihinsel", mental: 4, physical: 0, traits: dc && !dc.key ? { siyasi: 1, sabir: .2 } : { sabir: .3, gozlem: .2 } });
    if (!dc) return sc.after(_t("Bütün sandıkları, bütün rafları gördün. Yine de eski kâğıtların arasında oturmak iyi geliyor; bazı satırları yeniden okuyorsun."), r);
    hh.docs.push(dc.id);
    if (dc.key) V().anahtar = 1;
    journal(_t("Hazinede bir belge buldun: ") + dc.t + ".", "olay", ["hazine"]);
    sc.after(dc.t + "\n\n" + dc.x, r);
  }
  function list() {
    const hh = HZ();
    modal(_t("Hazinede bulduğun belgeler"), hh.docs.map(id => doc(id)).filter(Boolean).map(d => `<h4>${esc(d.t)}</h4><p>${esc(d.x)}</p>`).join(""), [{ text: _t("Kapat"), main: true }], "", true);
  }
  return sc;
};

// Bahçede Yusuf Usta'ya yardım: sadakatini kazanmanın yolu (hazine açılınca görünür)
sceneExtras.push((sc, place, here) => {
  if (place !== "bahce" || !isOpen("hazine") || !here("bostanci", "bahce") || rel("bostanci", "sadakat") >= 80) return null;
  const done = V().yardim === dayIndex();
  return { text: isKnown("bostanci") ? _t("Yusuf Usta'ya fidan dikmede yardım et (30 dk)") : _t("Bahçıvana fidan dikmede yardım et (30 dk)"), disabled: done, reason: done ? _t("Bugün yeterince yardım ettin.") : _t("Sadakati: ") + Math.round(rel("bostanci", "sadakat")) + "/" + HZ_NEED + _t(" (hazinenin anahtarı onda)"),
    fn: async () => {
      V().yardim = dayIndex();
      const r = await sc.run({ title: _t("Yusuf Usta'yla fidan dikiyorsun"), minutes: 30, kind: "bedensel", mental: 0, physical: 8, traits: { dayaniklilik: .2, sabir: .2 }, who: "bostanci" });
      changeRel("bostanci", "sadakat", 6); changeRel("bostanci", "sevgi", 1);
      const s = Math.round(rel("bostanci", "sadakat"));
      sc.after((s >= HZ_NEED ? _t("Yusuf Usta toprağı avucuyla bastırıyor, sonra kuşağındaki anahtar destesine dokunuyor: \"Şehzadem, ellerinizi toprağa sokmaktan çekinmediniz. Hazinenin kapısı size açık; yeter ki haftada bir ikiden fazla gelmeyin.\"")
        : _t("Çukurları birlikte kazıyorsunuz. Yusuf Usta her fidanın kökünü suya batırıp toprağa öyle koyuyor. \"Ağaç da insan gibidir, şehzadem: önce kök, sonra dal.\" Sana biraz daha ısınıyor.")) + _t("\n\nYusuf Usta'nın sadakati: ") + s + "/" + HZ_NEED, r);
    } };
});

export const vaultOpen = isOpen;
