// THRONE — Hayal perdesi: her akşam yemekten sonra avluda Karagöz ile Hacivat oynatılır.
// Perde arkadan kandille aydınlanır; renkli deri tasvirler perdeye yapışık oynar.
import { _t } from "./i18n.js";
import { hacivat, karagoz, gostermelik } from "./tasvir.js";
import { S, R, hooks, dayIndex, mod, isBetween, flag, setFlag, journal, addCounter, counter } from "./state.js";
import { growTrait, changeRel } from "./sim.js";
import { SCENES, makeScene, sceneExtras, openScene, withGains } from "./scenes.js";
import { daylight } from "./art.js";
import { weatherOf } from "./calendar.js";

export const PERDE_FROM = 1170, PERDE_TO = 1350;     // 19:30 – 22:30
const seen = () => flag("karagoz");
export const perdeOpen = () => isBetween(PERDE_FROM, PERDE_TO) && !seen();

// Oyunlar: mukaddime (Hacivat'ın girişi), muhavere (karşılıklı atışma), fasıl (asıl hikâye), bitiş.
// k: kim konuşuyor (h: Hacivat, k: Karagöz); a: tasvirin hareketi.
const PLAYS = [
  { name: _t("Salıncak"), lines: [
    ["h", _t("Hay Hak! Perdemize hoş geldiniz. Gel bakalım Karagöz'üm, nerelerdesin?"), "gir"],
    ["k", _t("Buradayım, buradayım! Uyuyordum, rüyamda salıncağa biniyordum."), "zipla"],
    ["h", _t("Ne güzel, Karagöz'üm. Salıncak, insana hayatın inişini çıkışını öğretir."), "egil"],
    ["k", _t("Ben inişini öğrendim, Hacivat. Kafamın üstüne indim!"), "dus"],
    ["h", _t("Ah, Karagöz! Sana ölçü, sana tedbir lazım."), "kiz"],
    ["k", _t("Tedbir mi? Ben tencere sandım, karnım aç!"), "gul"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Ters Evlenme"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, mahallede bir düğün var; sana iş buldum."), "gir"],
    ["k", _t("İş mi? Ben iş görünce yolumu değiştiririm, Hacivat."), "zipla"],
    ["h", _t("Sağdıç olacaksın; gelini gelinliğiyle, damadı damatlığıyla buluşturacaksın."), "egil"],
    ["k", _t("Kolay! Damada gelinliği giydiririm, gelini ata bindiririm."), "dus"],
    ["h", _t("Aman Karagöz, ters evlendirdin herkesi!"), "kiz"],
    ["k", _t("Ne yapayım? Bizim mahallede her şey ters: kedi köpeği kovalar, ev sahibi kiracıya kira öder!"), "zipla"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Tahmis"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, kahve dövmeyi bilir misin?"), "gir"],
    ["k", _t("Kahveyi bilmem, ama beni döverler, ondan bilirim!"), "zipla"],
    ["h", _t("Kahve Yemen'den gelir, tahmiste dövülür, fincanda içilir."), "egil"],
    ["k", _t("Bende de öyle: bir kere Yemen'e gittim, döndüm döndüm, başım döndü!"), "dus"],
    ["h", _t("Karagöz, sen her sözü ters anlarsın."), "dur"],
    ["k", _t("Sen de her sözü doğru söylersin ama kimse anlamaz, Hacivat!"), "gul"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Kanlı Nigâr"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, bu akşam kahvede bir hanende okuyacak."), "gir"],
    ["k", _t("Hanende mi? Ben hane mi, ende mi, bilmem; benim hanem dar, hendek de yok!"), "zipla"],
    ["h", _t("Ah Karagöz, hanende şarkı okuyandır."), "egil"],
    ["k", _t("O zaman ben de hanendeyim: sabahtan beri karnım şarkı söylüyor!"), "dus"],
    ["h", _t("Gel otur, dinle; belki gönlün yumuşar."), "dur"],
    ["k", _t("Gönlüm yumuşadı Hacivat, ama midem hâlâ sert!"), "gul"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Kayık"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, gel seninle karşıya kayıkla geçelim."), "gir"],
    ["k", _t("Kayık mı? Ben karada bile yürürken sendeliyorum, Hacivat!"), "gul"],
    ["h", _t("Kürekleri ahenkle çekersen kayık süzülür gider."), "egil"],
    ["k", _t("Ahenkle çektim, kürek suda kaldı, ben kıyıda!"), "dus"],
    ["h", _t("Karagöz, kayığı bağlamadan nasıl binersin?"), "kiz"],
    ["k", _t("Bağlasaydım nasıl giderdi? Sen de her şeyi bilirsin ama hiçbir yere varamazsın!"), "gul"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Hamam"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, şehre yeni bir hamam açılmış; idaresini sana verelim."), "gir"],
    ["k", _t("Hamam mı? Ben suyu görünce ıslanırım, Hacivat!"), "zipla"],
    ["h", _t("Müşteriye peştamal verirsin, tası doldurursun, bahşişini alırsın."), "egil"],
    ["k", _t("Peştamalı verdim, tası verdim; müşteri hamamı da istedi, onu da verdim!"), "gul"],
    ["h", _t("Aman Karagöz, hamamı elden mi çıkardın?"), "kiz"],
    ["k", _t("Ne yapayım, adam terlemişti; acıdım!"), "dus"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Yazıcı"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, kâtiplik öğrenmek ister misin? Kalem kılıçtan keskindir."), "gir"],
    ["k", _t("Keskin mi? O zaman ben kalemle tıraş olurum!"), "gul"],
    ["h", _t("Yazı yazacaksın: bir arzuhal, bir mektup, belki bir ferman."), "egil"],
    ["k", _t("Yazdım: \"Karnım aç, cebim boş, Hacivat bana borçlu.\" Mühürledim de!"), "zipla"],
    ["h", _t("Karagöz, ben sana ne zaman borçlandım?"), "kiz"],
    ["k", _t("Yazıya geçti bir kere, artık ferman oldu!"), "gul"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
];
const playOf = () => PLAYS[dayIndex() % PLAYS.length];

// ============================================================ çizim
// Perde kandille arkadan aydınlanır. Tasvirler deriden kesilmiş, yarı saydam boyalı; boyun ve belden
// mafsallı. Hayalî onları perdenin arkasından, ense ve sırttaki değneklerle oynatır (değneklerin gölgesi görünür).
function perde(ctx, w, h, m, st) {
  const t = performance.now() / 1000;
  ctx.fillStyle = "#120b08"; ctx.fillRect(0, 0, w, h);
  const px = w * 0.12, py = h * 0.1, pw = w * 0.76, ph = h * 0.6;
  // oymalı ahşap çerçeve
  ctx.fillStyle = "#4a2a12"; ctx.fillRect(px - w * 0.03, py - h * 0.06, pw + w * 0.06, ph + h * 0.1);
  ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = Math.max(2, w * 0.004); ctx.strokeRect(px - w * 0.018, py - h * 0.045, pw + w * 0.036, ph + h * 0.07);
  ctx.fillStyle = "#c9a24a"; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(px + pw * (i + 0.5) / 14, py - h * 0.052, w * 0.003, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#e8c27a"; ctx.font = `600 ${Math.max(10, h * 0.034)}px "Cormorant Garamond", Georgia, serif`; ctx.textAlign = "center";
  ctx.fillText(_t("✦ Hayâl-i Zıll ✦"), w / 2, py - h * 0.012);
  // perde (ayna): beyaz patiska, arkadan şamdan ışığı titrer
  const flick = 0.9 + Math.sin(t * 7) * 0.03 + Math.sin(t * 13) * 0.02;
  const g = ctx.createRadialGradient(w / 2, py + ph * 0.6, ph * 0.1, w / 2, py + ph * 0.5, pw * 0.7);
  g.addColorStop(0, `rgba(255,244,210,${flick})`); g.addColorStop(1, `rgba(205,165,95,${0.88 * flick})`);
  ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
  gostermelik(ctx, px + pw * 0.08, py + ph * 0.9, ph * 0.72, "agac"); gostermelik(ctx, px + pw * 0.88, py + ph * 0.9, ph * 0.72, "ev");
  // perdenin alt kenarı (peşte)
  ctx.fillStyle = "rgba(90,60,30,.35)"; ctx.fillRect(px, py + ph * 0.9, pw, ph * 0.1);
  // tasvirler
  const beat = st.beat || 0, line = st.line || ["h", "", "dur"];
  const since = t - (st.t0 || t), spk = line[0], act = line[2];
  const hx = px + pw * (act === "gir" && spk === "h" ? Math.min(0.34, 0.02 + since * 0.4) : act === "cik" ? Math.max(-0.2, 0.34 - since * 0.25) : 0.34);
  const kx = px + pw * (beat === 0 ? Math.max(0.66, 1.1 - since * 0.5) : 0.66);
  const base = py + ph * 0.93, s = ph * 0.82;
  const pose = who => {
    const me = spk === who, e = Math.max(0, 1 - since / 2.2);
    const mv = (act === "gir" && me && since < 1) || (who === "k" && beat === 0 && since < 1) || (act === "cik" && me);
    return { t, step: mv ? Math.sin(t * 9) : 0,
      talk: me ? Math.max(0, Math.sin(t * 11)) : 0,
      bow: me && act === "egil" ? Math.sin(Math.min(1, since * 1.5) * Math.PI) * 0.45 : 0,
      laugh: me && act === "gul" ? Math.sin(t * 16) * 0.12 * e + 0.1 * e : (!me && act === "gul" && who === "h" ? 0 : 0),
      hop: me && (act === "zipla" || act === "kiz") ? Math.abs(Math.sin(since * (act === "kiz" ? 9 : 6))) * ph * (act === "kiz" ? 0.03 : 0.08) * e : 0,
      fall: me && act === "dus" ? Math.min(1, since * 2) : 0,
      arm: me ? (act === "kiz" ? 1 : act === "gul" ? 0.6 + Math.sin(t * 8) * 0.3 : Math.sin(t * 4) * 0.5 + 0.3) : 0.1,
    };
  };
  hacivat(ctx, hx, base, s, pose("h"), py);
  karagoz(ctx, kx, base, s * 0.9, pose("k"), py);
  // seyirciler: arkadan görünen sarıklar, börkler, başörtüleri; perdenin ışığı omuzlarına vurur, arada gülüp sallanırlar
  const lg = act === "gul" || act === "dus" ? 1 : 0.25;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9 - r; i++) {
    const x = w * (0.055 + i * 0.112 + r * 0.055), q = h * (0.062 + r * 0.012), y = h * (0.9 + r * 0.075) - Math.abs(Math.sin(t * 7 + i * 1.7)) * h * 0.006 * lg, hat = (i * 5 + r * 3) % 4, rb = ["#4a2a22", "#24364a", "#2a4034", "#4a3a22", "#3a2440"][(i * 3 + r) % 5];
    const g2 = ctx.createLinearGradient(0, y - q * 0.4, 0, y + q * 1.4); g2.addColorStop(0, rb); g2.addColorStop(1, "#0c0604");
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(x - q * 1.05, y + q * 2.2); ctx.quadraticCurveTo(x - q * 1.05, y + q * 0.1, x - q * 0.3, y); ctx.lineTo(x + q * 0.3, y); ctx.quadraticCurveTo(x + q * 1.05, y + q * 0.1, x + q * 1.05, y + q * 2.2); ctx.fill();
    ctx.strokeStyle = "rgba(255,214,140,.28)"; ctx.lineWidth = Math.max(1, h * 0.003); ctx.beginPath(); ctx.moveTo(x - q * 0.95, y + q * 0.7); ctx.quadraticCurveTo(x - q * 0.8, y + q * 0.1, x - q * 0.3, y); ctx.moveTo(x + q * 0.95, y + q * 0.7); ctx.quadraticCurveTo(x + q * 0.8, y + q * 0.1, x + q * 0.3, y); ctx.stroke();
    ctx.fillStyle = "#6a4630"; ctx.beginPath(); ctx.ellipse(x, y - q * 0.36, q * 0.4, q * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    if (hat === 3) { ctx.fillStyle = "#a89c88"; ctx.beginPath(); ctx.moveTo(x - q * 0.75, y + q * 0.55); ctx.quadraticCurveTo(x - q * 0.6, y - q * 0.95, x, y - q * 0.95); ctx.quadraticCurveTo(x + q * 0.6, y - q * 0.95, x + q * 0.75, y + q * 0.55); ctx.fill(); }
    else if (hat === 1) { ctx.fillStyle = "#a89c88"; ctx.fillRect(x - q * 0.36, y - q * 1.5, q * 0.72, q); ctx.beginPath(); ctx.moveTo(x - q * 0.3, y - q * 1.45); ctx.lineTo(x + q * 0.3, y - q * 1.45); ctx.lineTo(x + q * 0.24, y - q * 0.1); ctx.lineTo(x - q * 0.24, y - q * 0.1); ctx.fillStyle = "#948874"; ctx.fill(); }
    else { ctx.fillStyle = "#b0a48e"; ctx.beginPath(); ctx.ellipse(x, y - q * 0.72, q * 0.6, q * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "rgba(60,46,30,.6)"; ctx.lineWidth = Math.max(1, h * 0.0025); for (const u of [-0.2, 0.05]) { ctx.beginPath(); ctx.moveTo(x - q * 0.55, y + q * (u - 0.7)); ctx.quadraticCurveTo(x, y + q * (u - 0.95), x + q * 0.55, y + q * (u - 0.6)); ctx.stroke(); } ctx.fillStyle = ["#6a2a22", "#2a4a3a"][i % 2]; ctx.beginPath(); ctx.ellipse(x, y - q * 1.02, q * 0.26, q * 0.16, 0, Math.PI, 0); ctx.fill(); }
  }
}
// ============================================================ sahne
SCENES.karagoz = () => {
  const play = playOf(), st = { beat: 0, line: null, t0: performance.now() / 1000 };
  let ended = false;
  const sc = makeScene({ title: _t("Karagöz oyunu · ") + play.name, life: "karagoz", draw: (ctx, w, h, m) => perde(ctx, w, h, m, st) });
  sc.canLeave = () => !sc.busy; sc.bubbleLow = true;   // baloncuk perdeyi değil seyircileri örter
  const who = k => k === "h" ? _t("Hacivat") : _t("Karagöz");
  const show = () => {
    const l = play.lines[st.beat];
    st.line = l; st.t0 = performance.now() / 1000;
    hooks.sound(l[0] === "k" ? "nareke" : "def");
    const prev = play.lines.slice(Math.max(0, st.beat - 1), st.beat).map(x => who(x[0]) + `: "${x[1]}"`);
    sc.setText((st.beat === 0 ? (["yagmur", "kar"].includes(weatherOf().id) ? _t("Yağış yüzünden Karagöz perdesi avlunun revakları altına kuruldu. Kandiller söndürülüyor; oyuncu (hayalî) perdenin arkasında hazır. Def çalıyor.\n\n") : _t("Avluda kandiller söndürülüyor. Oyuncu (hayalî) perdenin arkasında, tasvirleri oynatmaya hazır. Def çalıyor.\n\n")) : "") + prev.concat(who(l[0]) + `: "${l[1]}"`).join("\n\n"));
    const last = st.beat >= play.lines.length - 1;
    sc.setChoices(last ? [{ text: _t("Oyunu alkışla"), main: true, fn: finish }] : [
      { text: _t("Devam"), main: true, fn: next },
      { text: _t("Kalk"), small: true, fn: sc.leave },
    ]);
  };
  // Satırlar arasında saat akmaz; oyun bitince toplam yarım saat geçmiş olur.
  function next() { st.beat++; show(); }
  async function finish() {
    if (ended) return; ended = true;
    hooks.sound("alkis");
    await sc.run({ title: _t("Oyun bitiyor, seyirciler alkışlıyor"), minutes: 30, kind: "sakin", mental: -12, physical: -2, traits: { sosyal: .6, zeka: .2, sabir: .2 }, live: false, real: 1.5 });
    setFlag("karagoz"); addCounter("karagoz");
    if (counter("karagoz") === 1) journal(_t("İlk kez Karagöz oyununu izledin: ") + play.name + ".", "eglence", ["karagoz"]);
    changeRel("anne", "sevgi", 1);
    sc.setText(_t`Perdenin arkasından hayalî çıkıp eğiliyor. Seyirciler gülüyor, alkışlıyor; muhafızlardan biri hâlâ Karagöz'ün sözünü tekrarlıyor: "${play.lines[3][1].split(/[.!?]/)[0]}!"\n\nHayalî sana dönüp göz kırpıyor: "Perde bir aynadır, şehzadem. Gülen kendine güler."\n\nYarım saat su gibi geçti. Gülmek iyi geldi; zihnin dinlendi.`);
    sc.setChoices([{ text: _t("Avludan ayrıl"), fn: sc.leave }]);
  }
  sc.enter = () => { S.p.loc = "avlu"; show(); };
  return sc;
};

// Avluda seçenek ve sofradan sonra davet
sceneExtras.push((sc, place) => {
  if (place !== "avlu" || !isBetween(PERDE_FROM, PERDE_TO)) return null;
  if (seen()) return { text: _t("Karagöz oyunu"), disabled: true, reason: _t("Bu akşamın oyununu izledin. Yarın akşam yeni bir oyun var.") };
  return { text: _t("Karagöz oyununu izle: ") + playOf().name + _t(" (30 dk)"), main: true, fn: () => { sc.leave(); if (!R.scene) openScene("karagoz"); } };
});
(hooks.dailyMore = hooks.dailyMore || []).push(() => !seen() && mod() < PERDE_TO ? { id: "perde", title: _t("Karagöz oyunu: ") + playOf().name, place: "avlu", from: PERDE_FROM, to: PERDE_TO } : null);
hooks.afterDinner = () => perdeOpen() ? { text: _t("Avluya, Karagöz oyununa geç (") + playOf().name + ")", main: true } : null;
