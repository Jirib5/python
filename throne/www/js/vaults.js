// Sarayın kilitli yapıları: Hazine Dairesi, Mahzen ve Gözlemevi.
// Haritada baştan siluet olarak görünürler (kilit ve "???"); koşul sağlanınca
// parıltı ve kilit sesiyle açılırlar. Her biri bir mekânın içinden girilir.
import { _t } from "./i18n.js";
import { PLACES, BOOKS } from "./config.js";
import { S, R, hooks, mod, dayIndex, journal, tahtta } from "./state.js";
import { changeRel, minuteListeners, placeNow, availableNow, growTrait, fatherAway, isKnown } from "./sim.js";
import { earn } from "./shop.js";
import { SCENES, PLACE_ALIAS, openScene, makeScene, sceneExtras, withGains } from "./scenes.js";
import { MAP_EXTRAS } from "./map.js";
import { modal } from "./ui.js";
import { esc } from "./util.js";
import { todayIssue, divanDay, DIVAN_TO, divanState } from "./divan.js";
import { hijri, HMONTHS, upcoming } from "./calendar.js";

export const V = () => {
  const v = S.w.vault ||= {};
  v.open ||= {}; v.flash ||= {};
  return v;
};
const T = id => Math.floor(S.p.traits[id] || 0);
const c = () => S.w.counters;
const rel = (id, dim) => (S.w.rels[id] || {})[dim] || 0;
const week = () => Math.floor(dayIndex() / 7);
const growTraitV = (id, v) => growTrait(id, v);
const earnV = (n, why) => earn(n, why);
// sc.run sonucuna sonradan kazanılanları ekle (kazanç satırında görünsün)
const mergeGains = (r, g) => { r = r || { gains: {} }; r.gains = r.gains || {}; for (const k in g) r.gains[k] = (r.gains[k] || 0) + (g[k] || 0); return r; };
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
  mahzen: {
    name: _t("Mahzen"), short: _t("Mahzen"), parent: "avlu", x: 74, y: 420, w: 118, h: 56,
    info: _t("Dış avlunun köşesinde, külhanın arkasındaki taş kapak: aşağıda kemerli bir mahzen ve sarayın altından üç yöne giden dar tüneller."),
    hint: _t("Saraydaki kulağın izini sonuna kadar süren şehzadeye açılır."),
    unlock: () => ((((S.w.arcs || {}).casus) || {}).st || 0) >= 4,
  },
  gozlemevi: {
    name: _t("Müneccim kulesi"), short: _t("Müneccim kulesi"), parent: "oda", x: 12, y: 12, w: 50, h: 50, tagDx: 40,
    info: _t("Odanın üstündeki köşe burcu: kubbesinde bir yarık, içinde eski bir usturlab, rubu tahtası ve tozlu bir müneccim defteri."),
    hint: _t("Kütüphanedeki bütün kitapları bitiren ve aklı keskin bir şehzadeye açılır."),
    unlock: () => BOOKS.every(b => (S.w.books[b.id] || 0) >= b.days) && T("zeka") >= 25,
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
  ctx.font = "600 20px Cormorant Garamond, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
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
  gozlemevi(ctx, b, k, open) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    ctx.fillStyle = open ? sh("#c2b08a", k) : "rgba(24,16,22,.78)";
    ctx.beginPath(); ctx.arc(cx, cy, b.w / 2, 0, Math.PI * 2); ctx.fill();
    if (!open) return;
    ctx.strokeStyle = sh("#7c6a4c", k); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = sh("#5f7d8c", k); ctx.beginPath(); ctx.arc(cx, cy, b.w / 2 - 8, 0, Math.PI * 2); ctx.fill();   // kurşun kubbe
    ctx.strokeStyle = sh("#1c2630", k); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 6, cy - 12); ctx.lineTo(cx + 10, cy + 6); ctx.stroke();   // gözlem yarığı
  },
  mahzen(ctx, b, k, open) {
    const { x, y, w, h } = b, cx = x + w / 2, cy = y + h / 2;
    ctx.fillStyle = open ? sh("#a8946f", k) : "rgba(24,16,22,.7)";
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    if (!open) return;
    ctx.fillStyle = sh("#2a1e16", k); ctx.fillRect(cx - 24, cy - 14, 48, 28);
    ctx.fillStyle = sh("#6b5a44", k); for (let i = 0; i < 4; i++) ctx.fillRect(cx - 20 + i * 3, cy - 10 + i * 6, 40 - i * 6, 4);   // basamaklar
    ctx.fillStyle = sh("#7a5634", k); ctx.save(); ctx.translate(cx - 24, cy - 14); ctx.rotate(-0.5); ctx.fillRect(0, -6, 48, 6); ctx.restore();   // açık kapak
  },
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
    id, visible: () => !!S && !tahtta(),
    hit: (x, y) => x >= b.x && x <= b.x + b.w && y >= b.y - 6 && y <= b.y + b.h,
    draw(ctx, k, o) {
      const open = isOpen(id), cx = b.x + b.w / 2, cy = b.y + b.h / 2 + 4;
      glow(ctx, id, cx, cy, 90);
      DRAW[id](ctx, b, k, open);
      if (o.sel === id) { ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(b.x - 5, b.y - 6, b.w + 10, b.h + 11); ctx.setLineDash([]); }
      const tx = cx + (b.tagDx || 0);   // köşe burcunun etiketi haritanın kenarından taşmasın
      if (open) tag(ctx, b.short, tx, cy + 2, o.sel === id);
      else { tag(ctx, "   ???", tx, cy + 2, o.sel === id); lockIcon(ctx, tx - 22, cy + 2, 9); }
    },
  });
}

// ---------- harita paneli ve çipler
hooks.extraChips = sel => tahtta() ? "" : Object.keys(VAULTS).map(id =>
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
  sc.menu = () => { const list = def.choices().filter(Boolean);
    for (const f of sceneExtras) { const x = f(sc, id, () => false); if (Array.isArray(x)) list.push(...x.filter(Boolean)); else if (x) list.push(x); }
    list.push({ text: _t("Ayrıl"), fn: sc.leave, small: true }); sc.setChoices(list); };
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); sc.sonuc = 1; sc.menu(); };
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

// Eski belgeler: her okuma birini ortaya çıkarır. Çoğu siyasi bilgi verir; demir anahtar ileride bir kapıyı açar.
const DOCS = [
  { id: "ceyiz", t: _t("Germiyan çeyiz defteri (1381)"), x: _t("Sararmış bir defter. Germiyanoğlu Süleyman Şah, kızı Devlet Hatun'u Yıldırım Bayezid'e verirken Kütahya'yı da çeyiz olarak vermiş. Şehrin o günkü gelirleri tek tek yazılı: bağlar, değirmenler, hamamlar. Bu saray bir düğün hediyesiymiş.") },
  { id: "yakub", t: _t("II. Yakub Bey'in vasiyeti"), x: _t("Son Germiyan beyi II. Yakub Bey'in vasiyetinin bir sureti. Oğlu olmayan bey, beyliğini Sultan II. Murad'a bırakmış. Kan dökülmeden el değiştiren bir ülke; satırları iki kez okuyorsun.") },
  { id: "tahrir", t: _t("Kütahya sancağının tahrir defteri"), x: _t("Köy köy hane sayıları, tımarlar, vakıflar, bacların miktarı. Divanda avarızın neden hane sayısına göre bölündüğünü şimdi daha iyi anlıyorsun: her şey bu defterde yazılı.") },
  { id: "caldiran", t: _t("Çaldıran fetihnamesi (1514)"), x: _t("Yavuz Sultan Selim'in Çaldıran zaferini sancaklara bildiren fetihnamenin bir sureti. Toplar, arabalar, kaçan Şah İsmail… Altında Kütahya sancakbeyinin, 'okundu' notu ve mührü var.") },
  { id: "bayezid", t: _t("Amcan Şehzade Bayezid'in mektup müsveddesi"), x: _t("Amcan Bayezid de bir zamanlar bu sarayda sancakbeyiymiş. Babasına yazdığı bir mektubun müsveddesi: satırların arası kırgınlık dolu, bazı kelimelerin üstü çizilmiş. Sonunu biliyorsun. Kâğıdı yavaşça katlıyorsun.") },
  { id: "piri", t: _t("Piri Reis'in bir harita sureti"), x: _t("Ceylan derisine çizilmiş bir kıyı haritası: Ege'nin adaları, limanlar, sığlıklar, rüzgâr gülleri. Köşesinde Piri Reis'in adı. Denizi hiç görmemiş biri için bile, kıyıların ne kadar değerli olduğu belli.") },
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

// ============================================================ 2. Mahzen ve tüneller
VAULTS.mahzen.go = _t("Mahzene in");
VAULTS.mahzen.goWhy = _t("Külhanın arkasındaki taş kapak.");
VAULTS.mahzen.opened = _t("Kâtibin çırağının mektupları nasıl dışarı çıkardığını araştırırken külhanın arkasında, otların arasında eski bir taş kapak buldun. Altında aşağı inen basamaklar var. Bu sarayın altında bir şehir daha varmış.");
const MZ = () => { const v = V(); v.mz ||= { muhbir: 0, kacis: 0, oda: 0, yakal: 0, day: -1, used: {} }; return v.mz; };
const MZ_RISK = 0.15;
PLACE_ALIAS.mahzen = { parent: "avlu", scene: "mahzen", block: () => isOpen("mahzen") ? "" : _t("Kapak kilitli.") };
const usedToday = k => MZ().used[k] === dayIndex();

// Şehirdeki muhbir Kör Hasan'ın haberleri: her biri küçük bir bilgi ve kazanç
const INTEL = [
  { t: _t("Kör Hasan, çarşıdaki kasapların narha karşı gizlice anlaştığını söylüyor. Bir dahaki divanda et narhı açılırsa kimin kimi tuttuğunu artık biliyorsun."), tr: { siyasi: .4 } },
  { t: _t("Kör Hasan, Uşak yolundaki hanlarda yabancı atlıların konakladığını anlatıyor: \"Ne tüccara benziyorlar ne askere.\" Yolları gözleyen bir göz daha kazanmış oldun."), tr: { gozlem: .4 } },
  { t: _t("Kör Hasan, Manisa'dan gelen bir kervancının ağzından dökülenleri aktarıyor: ağabeyinin sarayında kimin sözünün geçtiği, kimin gözden düştüğü."), tr: { siyasi: .5 } },
  { t: _t("Kör Hasan, kadı mahkemesinde bir şahidin para karşılığı yalan söylediğini fısıldıyor. Adını vermiyor; ama böyle şeylerin nasıl döndüğünü öğreniyorsun."), tr: { gozlem: .3, siyasi: .2 } },
  { t: _t("Kör Hasan, çinicilerin İznik'ten usta kaçırmaya çalıştığını anlatıp gülüyor. Şehrin ekmeği de kavgası da çarşıda."), tr: { sosyal: .3, siyasi: .2 } },
  { t: _t("Kör Hasan, Yörük obalarının bu yıl kışlağa erken ineceğini, otlakların kuru olduğunu söylüyor. Köylerle obalar arasında yine kavga çıkabilir."), tr: { siyasi: .3, gozlem: .2 } },
  { t: _t("Kör Hasan, bir sipahinin tımar köyünden iki kat öşür aldığını duymuş. \"Köylü susar, şehzadem; ama unutmaz.\""), tr: { siyasi: .3, sabir: .2 } },
  { t: _t("Kör Hasan sana bir şey öğretiyor: kalabalıkta kimseye bakmadan herkesi görmek. \"Göz, şehzadem, bakmadan da görür.\""), tr: { gozlem: .5 } },
];

function drawMahzen(ctx, w, h, m) {
  const t = performance.now() / 1000;
  ctx.fillStyle = "#120e0c"; ctx.fillRect(0, 0, w, h);
  // taş tonoz
  for (let j = 0; j < 9; j++) for (let i = 0; i < 11; i++) {
    const x = i * w / 10 + (j % 2 ? w / 20 : 0) - w / 20, y = j * h / 9;
    ctx.fillStyle = (i * 7 + j * 3) % 4 ? "#2c2420" : "#26201c"; ctx.fillRect(x + 1, y + 1, w / 10 - 2, h / 9 - 2);
  }
  // üç tünel ağzı
  const open3 = MZ().oda || V().anahtar;
  [[0.2, _t("I")], [0.5, _t("II")], [0.8, _t("III")]].forEach(([fx, n], i) => {
    const cx = w * fx, top = h * 0.36, rw = w * 0.11;
    ctx.fillStyle = "#050404"; ctx.beginPath(); ctx.moveTo(cx - rw, h * 0.86); ctx.lineTo(cx - rw, top); ctx.arc(cx, top, rw, Math.PI, 0); ctx.lineTo(cx + rw, h * 0.86); ctx.fill();
    ctx.strokeStyle = "#4a3e34"; ctx.lineWidth = 6; ctx.stroke();
    if (i === 2 && !MZ().oda) { ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 4; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * rw * 0.38, top - rw * 0.8); ctx.lineTo(cx + k * rw * 0.38, h * 0.86); ctx.stroke(); } }
    ctx.fillStyle = "#c9b48a"; ctx.font = `600 ${Math.round(h * 0.05)}px Cormorant Garamond, Georgia, serif`; ctx.textAlign = "center"; ctx.fillText(n, cx, top - rw - 12);
  });
  ctx.fillStyle = "#1c1714"; ctx.fillRect(0, h * 0.86, w, h * 0.14);
  // meşale
  for (const fx of [0.35, 0.65]) {
    ctx.fillStyle = "#4a2f17"; ctx.fillRect(w * fx - 3, h * 0.3, 6, h * 0.12);
    lamp(ctx, w * fx, h * 0.28, h * 0.32, t + fx * 5);
  }
}

SCENES.mahzen = () => {
  const z = MZ();
  const sc = vaultScene("mahzen", {
    draw: drawMahzen,
    intro: () => {
      const first = !z.in; z.in = (z.in || 0) + 1;
      return (first ? _t("Kapağı kaldırıp kandili aşağı uzatıyorsun. Kırk basamak; sonra serin, nemli bir mahzen. Duvarda kimsenin hatırlamadığı bir zamandan kalma üç kemer var: her biri karanlığa açılan bir tünel. Üçüncüsünün önünde paslı demir parmaklıklar.")
        : _t("Mahzenin serin karanlığı. Meşaleler cızırdıyor; üç tünelin ağzından hafif bir rüzgâr esiyor."))
        + _t("\n\nBuraya her inişinde biri seni görebilir.");
    },
    choices: () => {
      const T1 = usedToday("t1"), T2 = usedToday("t2"), T3 = usedToday("t3");
      return [
        { text: _t("Birinci tünel: şehre, Kör Hasan'la buluş (45 dk)"), fn: tunnel1, disabled: T1, reason: T1 ? _t("Kör Hasan'la bugün zaten buluştun.") : _t("Uzun Çarşı'nın altındaki bir hanın mahzenine çıkar. Şehirden haber alırsın.") },
        { text: z.kacis ? _t("İkinci tünel: kaçış yolunu yokla (30 dk)") : _t("İkinci tünel: nereye çıktığını keşfet (60 dk)"), fn: tunnel2, disabled: T2, reason: T2 ? _t("Bugün bu yolu zaten yürüdün.") : z.kacis ? _t("Surların dışına, Porsuk kıyısına çıkan gizli yol. Bilmen gereken tek şey: işler kötüye giderse buradan kaçılır.") : _t("Rüzgâr bu tünelden geliyor.") },
        z.oda ? { text: _t("Üçüncü tünel: gizli odada otur (30 dk)"), fn: room, disabled: T3, reason: T3 ? _t("Bugün burada yeterince kaldın.") : _t("Sessizlik zihnini dinlendirir.") }
          : { text: _t("Üçüncü tünel: demir parmaklıklı kapı"), fn: room, disabled: !V().anahtar, reason: V().anahtar ? _t("Hazinede bulduğun demir anahtar bu kilide uyabilir.") : _t("Paslı, ağır bir kilit. Anahtarı olmadan açılmaz. Sarayın eski sandıklarından birinde olabilir.") },
      ];
    },
  });
  // %15 fark edilme: korku +10, güven −5 (baba ya da annen)
  function caught() {
    if (Math.random() >= MZ_RISK) return null;
    const who = fatherAway() ? "anne" : "baba";
    changeRel(who, "korku", 10); changeRel(who, "guven", -5); MZ().yakal++;
    journal(who === "baba" ? _t("Mahzene inerken babanın adamlarından biri seni gördü. Baban öğrendi.") : _t("Mahzene inerken annenin kalfası seni gördü. Annen öğrendi."), "olay", ["mahzen"]);
    return who === "baba" ? _t("Tünelin ağzına vardığında arkandan bir ses: babanın çuhadarı! Seni selamlığa götürüyor. Baban uzun uzun bakıyor: \"Bu sarayın altında ne işin var, oğlum? Bilmediğim yolları bilen şehzade, bir gün bana da yol gösterir mi?\" Gözlerinde öfkeden çok şüphe var.\n\nBabanın sana güveni azaldı; senden çekinmeye başladı.")
      : _t("Basamakları inerken yukarıdan bir fener: annenin kalfası! Akşam annen seni yanına çağırıyor, sesi titriyor: \"Mahzende ne arıyorsun? O tüneller ölüme de gider, oğlum. Bir daha duymayayım.\"\n\nAnnenin sana güveni azaldı; senin için korkuyor.");
  }
  async function tunnel1() {
    MZ().used.t1 = dayIndex();
    const r = await sc.run({ title: _t("Karanlık tünelde şehre yürüyorsun"), minutes: 45, kind: "zihinsel", mental: 4, physical: 4, traits: { cesaret: .2 } });
    const cg = caught(); if (cg) return sc.after(cg, r);
    const z = MZ(); z.muhbir++;
    // divan sabahıysa Kör Hasan bugünkü meselenin gizli tarafını bilir
    const d = divanState(), it = divanDay() && mod() < DIVAN_TO && d.went !== dayIndex() ? todayIssue() : null;
    let t, tr;
    if (it && it.bias && d.heardId !== it.id) { d.heardId = it.id; t = _t("Kör Hasan çarşıda her şeyi duyar: bugünkü divanda ") + it.t + _t(" konuşulacakmış. Sesini alçaltıyor: ") + it.bias.t; tr = { siyasi: .4, gozlem: .2 }; }
    else { const x = INTEL[(z.muhbir * 3 + dayIndex()) % INTEL.length]; t = x.t; tr = x.tr; }
    const g = {}; for (const k in tr) g[k] = growTraitV(k, tr[k]);
    journal(_t("Mahzenden şehre inip muhbir Kör Hasan'la buluştun."), "duyulan", ["mahzen", "sir"]);
    sc.after(_t("Tünel Uzun Çarşı'nın altındaki eski bir hanın mahzenine çıkıyor. Köşede, gözünde bez olan bir adam bekliyor: Kör Hasan. Adı öyle; ama şehirde ondan iyi gören yok.\n\n") + t
      + (z.muhbir === 3 ? _t("\n\nÜçüncü buluşmanızda Kör Hasan elini göğsüne koyuyor: \"Artık şehirde sizin kulaklarınızım, şehzadem. Ne olursa önce siz duyacaksınız.\" (Taht kavgasında suikast yolu kolaylaşır.)") : ""), mergeGains(r, g));
  }
  async function tunnel2() {
    const z = MZ(); z.used.t2 = dayIndex();
    if (!z.kacis) {
      const r = await sc.run({ title: _t("İkinci tünelde ilerliyorsun"), minutes: 60, kind: "bedensel", mental: 3, physical: 10, traits: { dayaniklilik: .3, cesaret: .3, gozlem: .2 } });
      const cg = caught(); if (cg) return sc.after(cg, r);
      z.kacis = 1;
      journal(_t("Mahzendeki ikinci tünelin surların dışına, Porsuk kıyısına çıktığını keşfettin: gizli bir kaçış yolu."), "gozlem", ["mahzen", "sir", "taht"]);
      return sc.after(_t("Tünel daralıyor, eğiliyorsun, sonra dizlerinin üstünde ilerliyorsun. Bir saat sonra yüzüne serin bir rüzgâr çarpıyor: sazlıkların arasından Porsuk çayı görünüyor. Surların dışındasın. Kimse seni görmedi.\n\nBunu kimseye söylemeyeceksin. Bir gün kaçmak gerekirse, bir şehzadenin ölmüş gibi görünüp kaybolabileceği yol bu. (Taht kavgasında ölü taklidi yolu kolaylaşır.)"), r);
    }
    const r = await sc.run({ title: _t("Kaçış yolunu yokluyorsun"), minutes: 30, kind: "bedensel", mental: 2, physical: 6, traits: { dayaniklilik: .25, sabir: .15 } });
    const cg = caught(); if (cg) return sc.after(cg, r);
    sc.after(_t("Tüneli baştan sona yürüyorsun. Düşen bir taşı yana çekiyor, sazlıktaki çıkışın üstünü yeniden örtüyorsun. Yol hazır."), r);
  }
  async function room() {
    const z = MZ();
    if (!z.oda) {
      if (!V().anahtar) return sc.menu();
      z.used.t3 = dayIndex();
      const r = await sc.run({ title: _t("Paslı kilidi açıyorsun"), minutes: 40, kind: "zihinsel", mental: 3, physical: 3, traits: { cesaret: 1, siyasi: 2, gozlem: .3 } });
      const cg = caught(); if (cg) return sc.after(cg, r);
      z.oda = 1; earnV(80, _t("Germiyan sikkeleri:"));
      journal(_t("Mahzenin üçüncü tünelinde Germiyan beylerinden kalma gizli bir oda buldun: II. Yakub Bey'in odası."), "olay", ["mahzen", "sir"]);
      return sc.after(_t("Anahtar zorlanarak dönüyor. Parmaklıklar gıcırdayarak açılıyor; dar bir geçidin sonunda küçük, çinili bir oda. Duvarlarda Germiyan'ın mavi-beyaz çinileri, bir rahlenin üstünde tozlu bir divan, bir köşede kınında eski bir kılıç ve küçük bir sandık.\n\nRahlede bir isim: II. Yakub Bey. Son Germiyan beyi, beyliğini kan dökmeden Osmanlı'ya bırakan adam, bu odada şairleriyle otururmuş. Sandıkta eski Germiyan sikkeleri var; kılıcın kabzasında bir yazı: \"Kılıç kınında durdukça devlet yaşar.\"\n\nBurayı kimseye söylemiyorsun. Bu oda artık senin."), r);
    }
    z.used.t3 = dayIndex();
    const r = await sc.run({ title: _t("Gizli odada oturuyorsun"), minutes: 30, kind: "sakin", mental: -10, physical: 0, traits: { sabir: .3, siyasi: .1 } });
    sc.after(_t("Çinilerin arasında, Yakub Bey'in rahlesinin başında oturuyorsun. Yukarıdaki saraydan tek ses gelmiyor. Düşüncelerin yavaş yavaş duruluyor."), r);
  }
  return sc;
};

// ============================================================ 3. Gözlemevi
// Odanın üstündeki köşe burcu. Gece yıldız okuma (haftada bir), her gün takvim hesabı,
// müneccimin on sayfalık defteri (günde bir sayfa) ve dolunay gecelerinde nadir ay tutulması.
VAULTS.gozlemevi.go = _t("Müneccim kulesine çık");
VAULTS.gozlemevi.goWhy = _t("Odanın köşesindeki dar merdiven burca çıkar.");
VAULTS.gozlemevi.opened = _t("Son kitabı kapattığında Hoca Sinan Efendi gülümsedi: \"Kitapların bittiyse gökyüzünü oku.\" Odanın köşesindeki kilitli kapının anahtarını verdi: yukarıda, Germiyan beylerinin müneccimlerinden kalma eski bir müneccim kulesi varmış.");
const GZ = () => { const v = V(); v.gz ||= { pages: 0, pday: -1, star: -1, calc: -1, calcN: 0, ecl: -1, eclMonth: "", eclSeen: -1, stars: 0, in: 0 }; return v.gz; };
PLACE_ALIAS.gozlemevi = { parent: "oda", scene: "gozlemevi", block: () => isOpen("gozlemevi") ? "" : _t("Kapı kilitli.") };
const night = () => mod() >= 1200 || mod() < 240;
// ay tutulması gecesi: o günün 21:00'inden ertesi gün 02:00'ye
const eclNight = () => { const g = GZ(); return g.ecl >= 0 && ((dayIndex() === g.ecl && mod() >= 1260) || (dayIndex() === g.ecl + 1 && mod() < 120)); };
const MOON = d => d <= 2 || d >= 28 ? _t("yeni ay") : d <= 6 ? _t("hilal") : d <= 9 ? _t("ilk dördün") : d <= 12 ? _t("şişkin ay") : d <= 16 ? _t("dolunay") : d <= 20 ? _t("küçülen ay") : d <= 23 ? _t("son dördün") : _t("eski hilal");

// Yıldız okuma: belirsiz, kimsenin geleceğini söylemeyen yorumlar
const STARS = [
  _t("Merih kızıl, Akrep burcunda. Eski müneccimler bunu kavgaya yorar; kimin kavgası olduğunu yıldız söylemez."),
  _t("Zühre parlak, ufka yakın. Müneccimin defterinde: \"Zühre parladığında sözler tatlı, niyetler gizli olur.\""),
  _t("Ülker tam başının üstünde; yedi yıldızını tek tek sayıyorsun. Çiftçiler Ülker doğunca ekin eker. Senin ekinin ne?"),
  _t("Kutup Yıldızı yerinden kıpırdamıyor; ötekiler onun etrafında dönüyor. Bir hükümdar da böyle mi olmalı, yoksa dönen gökyüzü mü?"),
  _t("Zuhal ağır ağır yürüyor. Defterde: \"Zuhal sabrın yıldızıdır; acele eden onun yolunu bekleyemez.\""),
  _t("Batıdan doğuya kayan bir yıldız gökyüzünü çiziyor. Halk bunu bir haberin habercisi sayar; müneccim ise yalnızca \"gök taşı\" diye yazmış."),
  _t("Müşteri, yani Jüpiter, Yay burcuna girmiş. Defterde: \"Müşteri bahtın yıldızıdır; ama baht, hazırlığı olana güler.\""),
  _t("Samanyolu ince bir tül gibi gökyüzünü ikiye bölüyor. Sınırsız gibi duran şeyin de bir yolu var."),
];
// Müneccimin defteri: her sayfada bir soru; ipucu sayfanın içinde
const PAGES = [
  { q: _t("Birinci sayfa: \"Kamerî ay ne zaman başlar? Ne güneşe bak ne takvime; batıya, akşamın ilk ışığına bak.\""), a: [_t("Akşam hilal görülünce"), _t("Güneş doğarken"), _t("Gece yarısında")] },
  { q: _t("İkinci sayfa: \"Güneş yılı üç yüz altmış beş gün; kamerî yıl üç yüz elli dört. Ramazan her yıl kaç gün öne gelir?\""), a: [_t("On bir gün"), _t("Beş gün"), _t("Otuz gün")] },
  { q: _t("Üçüncü sayfa: \"Yedi Kardeş'in (Büyükayı) kepçesinin ucundaki iki yıldızı çizgiyle uzat; seni kıpırdamayan yıldıza götürür.\" O yıldız hangisi?"), a: [_t("Kutup Yıldızı"), _t("Zühre"), _t("Ülker")] },
  { q: _t("Dördüncü sayfa: \"Uluğ Bey'in zîci benim kitabımdır; rasathanesi Timur'un başkentindeydi.\" Hangi şehir?"), a: [_t("Semerkant"), _t("Bağdat"), _t("Tebriz")] },
  { q: _t("Beşinci sayfa: \"Uluğ Bey'in talebesi Ali Kuşçu, İstanbul'u alan padişahın davetiyle Ayasofya'da ders verdi.\" Hangi padişah?"), a: [_t("Fatih Sultan Mehmed"), _t("Yavuz Sultan Selim"), _t("Kanuni Sultan Süleyman")] },
  { q: _t("Altıncı sayfa: \"Ay kendi ışığıyla değil, güneşin ışığıyla parlar. Yer, ikisinin arasına girince ne olur?\""), a: [_t("Ay tutulur"), _t("Güneş tutulur"), _t("Yeni ay doğar")] },
  { q: _t("Yedinci sayfa: \"Bu pirinç levhanın halkasından tutup asarsın; alidadla yıldızın yüksekliğini ölçer, gecenin saatini bulursun.\" Bu alet hangisi?"), a: [_t("Usturlab"), _t("Kum saati"), _t("Pusula")] },
  { q: _t("Sekizinci sayfa: \"Camilerin yanında bir oda vardır; orada oturan, güneşin gölgesinden namaz vakitlerini hesaplar.\" Ona ne denir?"), a: [_t("Muvakkit"), _t("Müezzin"), _t("Kadı")] },
  { q: _t("Dokuzuncu sayfa: \"Dolunay her gece değil; kamerî ayın ortasında olur.\" Kamerî ayın kaçıncı gecesi?"), a: [_t("On dördüncü gecesi"), _t("Birinci gecesi"), _t("Yirmi yedinci gecesi")] },
  { q: _t("Onuncu sayfa: \"Kırk yıl göğe baktım, şehzadem. Öğrendiğim şu: yıldızlar yolu gösterir, yürüyen insandır.\" Müneccim son sayfada ne der?"), a: [_t("Yıldız yol gösterir, hükmü insan verir"), _t("Her şey yıldızlarda yazılıdır"), _t("Yıldızlara bakmak boşunadır")] },
];

function drawGozlemevi(ctx, w, h, m) {
  const t = performance.now() / 1000, n = night(), ecl = eclNight();
  ctx.fillStyle = "#1a1410"; ctx.fillRect(0, 0, w, h);
  // kubbe yarığından görünen gök
  const sx = w * 0.3, sw = w * 0.4, sy = 0, shh = h * 0.55;
  const sky = ctx.createLinearGradient(0, 0, 0, shh);
  if (n) { sky.addColorStop(0, "#060a1e"); sky.addColorStop(1, "#16204a"); } else { sky.addColorStop(0, "#6a9cc8"); sky.addColorStop(1, "#c8dcec"); }
  ctx.fillStyle = sky; ctx.fillRect(sx, sy, sw, shh);
  if (n) {
    for (let i = 0; i < 46; i++) {
      const x = sx + ((i * 97) % 1000) / 1000 * sw, y = ((i * 61) % 1000) / 1000 * shh;
      ctx.fillStyle = `rgba(255,250,230,${0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i))})`; ctx.fillRect(x, y, i % 5 ? 2 : 3, i % 5 ? 2 : 3);
    }
    const mx = sx + sw * 0.68, my = shh * 0.32, mr = h * 0.06;
    if (ecl) {
      ctx.fillStyle = "#8a2a1a"; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 2.4); g.addColorStop(0, "rgba(180,60,30,.35)"); g.addColorStop(1, "rgba(180,60,30,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr * 2.4, 0, Math.PI * 2); ctx.fill();
    } else {
      const d = hijri().d, ph = Math.cos(d / 29.5 * Math.PI * 2);   // 1: yeni ay, -1: dolunay
      ctx.fillStyle = "#f4ecd0"; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      if (ph > -0.9) { ctx.fillStyle = "#0b1230"; ctx.beginPath(); ctx.arc(mx + mr * (1 - ph) * (d > 15 ? 1 : -1), my, mr, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  // taş duvar ve kubbe kenarı
  ctx.fillStyle = "#3a3026"; ctx.fillRect(0, 0, sx, shh); ctx.fillRect(sx + sw, 0, w - sx - sw, shh);
  ctx.fillStyle = "#2e261e"; ctx.fillRect(0, shh, w, h - shh);
  ctx.strokeStyle = "#5a4a36"; ctx.lineWidth = 6; ctx.strokeRect(sx, -4, sw, shh + 4);
  // büyük rubu tahtası (çeyrek daire)
  ctx.strokeStyle = "#b08a4a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.9); ctx.lineTo(w * 0.08, h * 0.45); ctx.arc(w * 0.08, h * 0.9, h * 0.45, -Math.PI / 2, 0); ctx.lineTo(w * 0.08, h * 0.9); ctx.stroke();
  for (let i = 1; i < 9; i++) { const a = -Math.PI / 2 + i * Math.PI / 18; ctx.beginPath(); ctx.moveTo(w * 0.08 + Math.cos(a) * h * 0.4, h * 0.9 + Math.sin(a) * h * 0.4); ctx.lineTo(w * 0.08 + Math.cos(a) * h * 0.45, h * 0.9 + Math.sin(a) * h * 0.45); ctx.stroke(); }
  // masa, usturlab ve defter
  ctx.fillStyle = "#5a3a22"; ctx.fillRect(w * 0.55, h * 0.78, w * 0.36, h * 0.04); ctx.fillRect(w * 0.58, h * 0.82, 8, h * 0.16); ctx.fillRect(w * 0.87, h * 0.82, 8, h * 0.16);
  const ux = w * 0.67, uy = h * 0.7, ur = h * 0.07;
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.arc(ux, uy, ur, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7a5a24"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ux, uy, ur * 0.7, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(ux, uy); ctx.rotate(t * 0.2); ctx.beginPath(); ctx.moveTo(-ur, 0); ctx.lineTo(ur, 0); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.arc(ux, uy - ur - 6, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#e9dcb8"; ctx.fillRect(w * 0.76, h * 0.74, w * 0.11, h * 0.04);
  ctx.fillStyle = "#7a2a20"; ctx.fillRect(w * 0.76, h * 0.775, w * 0.11, 4);
  if (n) lamp(ctx, w * 0.9, h * 0.68, h * 0.3, t);
}

SCENES.gozlemevi = () => {
  const g = GZ();
  const sc = vaultScene("gozlemevi", {
    draw: drawGozlemevi,
    intro: () => {
      const first = !g.in; g.in++;
      const base = first ? _t("Dar, döner bir merdivenden burca çıkıyorsun. Kubbenin bir yanında uzun bir yarık; içeride pirinç bir usturlab, duvara çakılı büyük bir rubu tahtası ve masada deri kaplı bir defter. Kapağında solmuş bir yazı: \"Müneccimin defteri. Okuyan çözsün.\"")
        : night() ? _t("Kubbenin yarığından gece göğü görünüyor. Usturlabın pirinci kandilin ışığında parlıyor.") : _t("Gündüz yarıktan yalnızca mavi bir şerit görünüyor. Yıldızlar için gece gelmek gerek; ama hesap gündüz de yapılır.");
      return base + (eclNight() ? _t("\n\nAy kızıla dönmüş, kararıyor! Aşağıda şehirde davullar çalınıyor, birileri havaya tüfek atıyor: halk tutulmayı kötü bir şeye yoruyor.") : "");
    },
    choices: () => {
      const wk = g.star === week(), today = g.calc === dayIndex(), pday = g.pday === dayIndex(), done = g.pages >= PAGES.length;
      return [
        eclNight() && g.eclSeen !== g.ecl ? { text: _t("Ay tutulmasını sonuna kadar izle (90 dk)"), fn: eclipse, main: true, reason: _t("Kırk yılda bir görülen bir şey değil; ama her gece de olmaz.") } : null,
        { text: _t("Yıldızları oku (60 dk)"), fn: stars, disabled: wk || !night(), reason: wk ? _t("Bu hafta yıldızları okudun; gök bir haftada pek değişmez.") : !night() ? _t("Yıldızlar gece görünür (20:00–04:00).") : _t("Haftada bir. Gözlem gelişir.") },
        { text: _t("Takvimi hesapla (30 dk)"), fn: calc, disabled: today, reason: today ? _t("Bugünün hesabını yaptın.") : _t("Ayın evresini ve yeni ayın ne zaman doğacağını hesapla.") },
        done ? null : { text: _t("Müneccimin defteri: ") + (g.pages + 1) + "/" + PAGES.length + _t(". sayfa (45 dk)"), fn: page, disabled: pday, reason: pday ? _t("Bugün bir sayfaya oturdun; yarın yine gel.") : _t("Her gün bir sayfa. Cevap sayfanın içinde saklı.") },
        g.pages ? { text: _t("Çözdüğün sayfaları yeniden oku"), fn: list, small: true } : null,
      ];
    },
  });
  async function stars() {
    g.star = week(); g.stars++;
    const r = await sc.run({ title: _t("Yıldızları okuyorsun"), minutes: 60, kind: "zihinsel", mental: 3, physical: 0, traits: { gozlem: 1, zeka: .3, sabir: .2 } });
    journal(_t("Müneccim kulesinde yıldızları okudun."), "gozlem", ["gozlemevi"]);
    sc.after(STARS[(g.stars * 5 + week()) % STARS.length], r);
  }
  async function calc() {
    g.calc = dayIndex(); g.calcN++;
    const r = await sc.run({ title: _t("Takvimi hesaplıyorsun"), minutes: 30, kind: "zihinsel", mental: 3, physical: 0, traits: { zeka: .3, sabir: .2 } });
    const h = hijri(), len = h.m === 12 ? 30 : h.m % 2 ? 30 : 29, toNew = len - h.d + 1, nx = upcoming(1)[0];
    let t = _t("Rubu tahtasıyla güneşin yüksekliğini ölçüp cetveli açıyorsun. Bugün ") + h.d + " " + HMONTHS[h.m - 1] + " " + h.y + _t(". Ay: ") + MOON(h.d) + _t(". Yeni ay (") + HMONTHS[h.m % 12] + _t(") yaklaşık ") + toNew + _t(" gün sonra doğacak.");
    if (nx) t += _t(" Sıradaki mübarek gün: ") + nx.name + " (" + (nx.in === 1 ? _t("yarın") : nx.in + _t(" gün sonra")) + ").";
    if (g.ecl > dayIndex() || g.ecl === dayIndex() && mod() < 1260) t += _t("\n\nHesabın bir şey daha söylüyor: dolunay gecesi Ay, Yer'in gölgesine girecek. ") + (g.ecl === dayIndex() ? _t("Bu gece") : _t("Yarın gece")) + _t(" ay tutulacak!");
    R.html.bugun = null;
    sc.after(t, r);
  }
  async function page() {
    const i = g.pages, P = PAGES[i];
    // seçenekleri sayfaya göre karıştır; zekâ yüksekse bir yanlış şık elenir
    const order = [0, 1, 2].sort((a, b) => ((a * 7 + i * 3) % 5) - ((b * 7 + i * 3) % 5));
    const strike = T("zeka") >= 32 + i ? order.find(k => k !== 0) : -1;
    sc.setText(P.q);
    sc.setChoices([...order.map(k => ({ text: P.a[k], disabled: k === strike, reason: k === strike ? _t("Aklın bunun olamayacağını söylüyor.") : "", fn: () => answer(k === 0) })),
      { text: _t("Şimdilik bırak"), fn: sc.menu, small: true }]);
  }
  async function answer(ok) {
    g.pday = dayIndex();
    const r = await sc.run({ title: _t("Müneccimin defterini çözüyorsun"), minutes: 45, kind: "zihinsel", mental: 5, physical: 0, traits: ok ? { zeka: .4, gozlem: .3 } : { sabir: .3 } });
    if (!ok) return sc.after(_t("Hesap tutmuyor. Sayfanın kenarına bir şey karalayıp siliyorsun; müneccimin yazısına bir kez daha bakmak gerek. Yarın yeniden dene."), r);
    g.pages++;
    if (g.pages < PAGES.length) return sc.after(_t("Doğru! Sayfanın altındaki küçük işaret seni bir sonraki sayfaya götürüyor. Çözülen sayfa: ") + g.pages + "/" + PAGES.length + ".", r);
    const gg = { siyasi: growTraitV("siyasi", 5), zeka: growTraitV("zeka", 1) };
    journal(_t("Müneccimin defterinin on sayfasını da çözdün. Hoca Sinan Efendi sana şaka yollu \"Müneccimbaşı\" demeye başladı."), "olay", ["gozlemevi"]);
    changeRel("hoca", "saygi", 4);
    sc.after(_t("Son sayfanın arkasında, ince bir yazıyla bir not: \"Bunu okuyan, gökyüzünü benden iyi bilir artık. Ama asıl hüküm yerde verilir: sabırla, adaletle, hesabı bilerek. Yıldızlara bakan çok; onları okuyup yine de kendi yolunu yürüyen az.\"\n\nDefteri kapatıyorsun. Hoca Sinan Efendi bunu duyunca gülüyor: \"Artık sana Müneccimbaşı demek gerek.\""), mergeGains(r, gg));
  }
  async function eclipse() {
    g.eclSeen = g.ecl;
    const r = await sc.run({ title: _t("Ay tutulmasını izliyorsun"), minutes: 90, kind: "zihinsel", mental: 2, physical: 2, traits: { gozlem: 1 } });
    const gg = { cesaret: growTraitV("cesaret", 3) };
    journal(_t("Müneccim kulesinden bir ay tutulmasını sonuna kadar izledin. Herkes korkarken sen yerinden kıpırdamadın."), "olay", ["gozlemevi", "gok"]);
    sc.after(_t("Yer'in gölgesi Ay'ın üstüne yavaş yavaş kayıyor. Ay önce bakır, sonra kan rengine dönüyor. Aşağıda davullar, dualar, tüfek sesleri; saray halkı \"kötülük geliyor\" diye fısıldaşıyor. Sen müneccimin defterindeki satırı hatırlıyorsun: \"Ay kendi ışığıyla parlamaz.\" Korkacak bir şey yok; yalnızca bir gölge.\n\nBir saat sonra Ay'ın kenarında ince bir ak çizgi beliriyor. Gölge çekiliyor. Herkes korkarken sen yerinden kıpırdamadın."), mergeGains(r, gg));
  }
  function list() {
    modal(_t("Müneccimin defteri"), PAGES.slice(0, g.pages).map(P => `<p>${esc(P.q)}</p><p class="small"><b>${esc(P.a[0])}</b></p>`).join(""), [{ text: _t("Kapat"), main: true }], "", true);
  }
  return sc;
};

// Ay tutulması: kamerî ayın 14. gecesi (13. gün sabahı belirlenir), açılmış gözlemevi varsa yarı yarıya (≈ 60 gecede bir)
minuteListeners.push(() => {
  if (!S || !isOpen("gozlemevi")) return;
  const g = GZ(), h = hijri(), mkey = h.y + "-" + h.m;
  if (mod() === 360 && h.d === 13 && g.eclMonth !== mkey) {
    g.eclMonth = mkey;
    if (Math.random() < 0.5) g.ecl = dayIndex() + 1;
  }
  if (mod() === 1200 && g.ecl === dayIndex()) {
    hooks.sound("chime");
    note(_t("Bu gece ay tutulacak"), g.calc >= dayIndex() - 3 ? _t("Hesabın doğru çıktı: dolunay bu gece Yer'in gölgesine girecek. 21:00'den sonra müneccim kulesine çık.") : _t("Muvakkithaneden haber geldi: bu gece ay tutulacak. Müneccim kulesinden en iyi 21:00'den sonra görünür."), "news");
  }
});

// Bugün sekmesindeki takvim kartına gözlemevi hesabı
hooks.calendarNote = () => {
  if (!S || !isOpen("gozlemevi") || GZ().calc !== dayIndex()) return "";
  const h = hijri();
  return "✦ " + _t("Müneccim kulesi hesabı: ") + MOON(h.d) + (GZ().ecl >= dayIndex() ? _t(" · ay tutulması yakında") : "");
};
