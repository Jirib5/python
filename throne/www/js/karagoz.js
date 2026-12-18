// THRONE — Hayal perdesi: her akşam yemekten sonra avluda Karagöz ile Hacivat oynatılır.
// Perde arkadan kandille aydınlanır; renkli deri tasvirler perdeye yapışık oynar.
import { _t } from "./i18n.js";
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
    ["h", _t("Ne güzel, Karagöz'üm. Salıncak, insana hayatın inişini çıkışını öğretir."), "dur"],
    ["k", _t("Ben inişini öğrendim, Hacivat. Kafamın üstüne indim!"), "dus"],
    ["h", _t("Ah, Karagöz! Sana ölçü, sana tedbir lazım."), "dur"],
    ["k", _t("Tedbir mi? Ben tencere sandım, karnım aç!"), "zipla"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Ters Evlenme"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, mahallede bir düğün var; sana iş buldum."), "gir"],
    ["k", _t("İş mi? Ben iş görünce yolumu değiştiririm, Hacivat."), "zipla"],
    ["h", _t("Sağdıç olacaksın; gelini gelinliğiyle, damadı damatlığıyla buluşturacaksın."), "dur"],
    ["k", _t("Kolay! Damada gelinliği giydiririm, gelini ata bindiririm."), "dus"],
    ["h", _t("Aman Karagöz, ters evlendirdin herkesi!"), "dur"],
    ["k", _t("Ne yapayım? Bizim mahallede her şey ters: kedi köpeği kovalar, ev sahibi kiracıya kira öder!"), "zipla"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Tahmis"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, kahve dövmeyi bilir misin?"), "gir"],
    ["k", _t("Kahveyi bilmem, ama beni döverler, ondan bilirim!"), "zipla"],
    ["h", _t("Kahve Yemen'den gelir, tahmiste dövülür, fincanda içilir."), "dur"],
    ["k", _t("Bende de öyle: bir kere Yemen'e gittim, döndüm döndüm, başım döndü!"), "dus"],
    ["h", _t("Karagöz, sen her sözü ters anlarsın."), "dur"],
    ["k", _t("Sen de her sözü doğru söylersin ama kimse anlamaz, Hacivat!"), "zipla"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
  { name: _t("Kanlı Nigâr"), lines: [
    ["h", _t("Hay Hak! Karagöz'üm, bu akşam kahvede bir hanende okuyacak."), "gir"],
    ["k", _t("Hanende mi? Ben hane mi, ende mi, bilmem; benim hanem dar, hendek de yok!"), "zipla"],
    ["h", _t("Ah Karagöz, hanende şarkı okuyandır."), "dur"],
    ["k", _t("O zaman ben de hanendeyim: sabahtan beri karnım şarkı söylüyor!"), "dus"],
    ["h", _t("Gel otur, dinle; belki gönlün yumuşar."), "dur"],
    ["k", _t("Gönlüm yumuşadı Hacivat, ama midem hâlâ sert!"), "zipla"],
    ["h", _t("Yıktın perdeyi, eyledin viran… Varayım sahibine haber vereyim, heman!"), "cik"],
  ] },
];
const playOf = () => PLAYS[dayIndex() % PLAYS.length];

// ============================================================ çizim
function perde(ctx, w, h, m, st) {
  const t = performance.now() / 1000;
  // karanlık avlu
  ctx.fillStyle = "#120b08"; ctx.fillRect(0, 0, w, h);
  // ahşap çerçeve
  const px = w * 0.12, py = h * 0.08, pw = w * 0.76, ph = h * 0.62;
  ctx.fillStyle = "#5a3418"; ctx.fillRect(px - w * 0.03, py - h * 0.05, pw + w * 0.06, ph + h * 0.09);
  ctx.fillStyle = "#c9a24a"; ctx.font = _t`600 ${Math.max(10, h * 0.035)}px serif`; ctx.textAlign = "center";
  ctx.fillText(_t("✦ HAYAL PERDESİ ✦"), w / 2, py - h * 0.013);
  // perde: arkadan kandil ışığı, titreşir
  const flick = 0.9 + Math.sin(t * 7) * 0.03 + Math.sin(t * 13) * 0.02;
  const g = ctx.createRadialGradient(w / 2, py + ph * 0.55, ph * 0.1, w / 2, py + ph * 0.5, pw * 0.7);
  g.addColorStop(0, `rgba(255,240,200,${flick})`); g.addColorStop(1, `rgba(200,160,90,${0.85 * flick})`);
  ctx.fillStyle = g; ctx.fillRect(px, py, pw, ph);
  // göbek: perdenin alt kenarı ve tasvirlerin değnekleri
  ctx.fillStyle = "rgba(90,60,30,.35)"; ctx.fillRect(px, py + ph * 0.88, pw, ph * 0.12);
  // tasvirler
  const beat = st.beat || 0, line = st.line || ["h", "", "dur"];
  const since = t - (st.t0 || t);
  const spk = line[0];
  const hx = px + pw * (line[2] === "gir" && spk === "h" ? Math.min(0.32, 0.05 + since * 0.4) : line[2] === "cik" ? Math.max(-0.2, 0.32 - since * 0.25) : 0.32);
  const kx = px + pw * (beat === 0 ? Math.max(0.68, 1.1 - since * 0.5) : 0.68);
  const bob = s => Math.sin(t * (s ? 9 : 2)) * ph * (s ? 0.02 : 0.006);
  const jump = spk === "k" && line[2] === "zipla" ? Math.abs(Math.sin(since * 6)) * ph * 0.08 * Math.max(0, 1 - since / 2) : 0;
  const fall = spk === "k" && line[2] === "dus" ? Math.min(1, since * 2) : 0;
  hacivat(ctx, hx, py + ph * 0.92 + bob(spk === "h"), ph * 0.62, spk === "h" ? Math.sin(t * 10) : 0);
  karagoz(ctx, kx, py + ph * 0.92 + bob(spk === "k") - jump, ph * 0.62, spk === "k" ? Math.sin(t * 10) : 0, fall);
  // seyirciler: siluet sırtlar
  for (let i = 0; i < 7; i++) {
    const x = w * (0.08 + i * 0.14), y = h * 0.94 + (i % 2) * h * 0.02, r = h * 0.07;
    ctx.fillStyle = "#0a0604"; ctx.beginPath(); ctx.arc(x, y - r * 1.2, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.3, r * 0.9, r * 1.1, 0, Math.PI, 0); ctx.fill();
    if (i === 3) { ctx.fillStyle = "#2f6b55"; ctx.beginPath(); ctx.ellipse(x, y - r * 1.55, r * 0.55, r * 0.3, 0, Math.PI, 0); ctx.fill(); }
  }
}
// Renkli deri tasvir: yarı saydam boya ve koyu kontur
function hacivat(ctx, x, y, s, talk) {
  ctx.save(); ctx.globalAlpha = 0.88;
  ctx.fillStyle = "#3a6a8a"; ctx.strokeStyle = "#2a1408"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - s * 0.16, y); ctx.lineTo(x - s * 0.12, y - s * 0.55); ctx.lineTo(x + s * 0.12, y - s * 0.55); ctx.lineTo(x + s * 0.18, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e0b060"; ctx.fillRect(x - s * 0.13, y - s * 0.3, s * 0.27, s * 0.04);
  // baş (sağa bakar)
  ctx.fillStyle = "#e8b890"; ctx.beginPath(); ctx.ellipse(x + s * 0.02, y - s * 0.64, s * 0.08, s * 0.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // sivri sakal
  ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.moveTo(x - s * 0.02, y - s * 0.58); ctx.lineTo(x + s * 0.1, y - s * 0.56 + talk * s * 0.01); ctx.lineTo(x + s * 0.03, y - s * 0.43); ctx.closePath(); ctx.fill();
  // kavuk
  ctx.fillStyle = "#f4ecd8"; ctx.beginPath(); ctx.ellipse(x + s * 0.01, y - s * 0.76, s * 0.11, s * 0.06, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#8a2a2a"; ctx.fillRect(x - s * 0.03, y - s * 0.86, s * 0.07, s * 0.08);
  ctx.restore();
  rod(ctx, x, y, s);
}
function karagoz(ctx, x, y, s, talk, fall) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-fall * 1.2); ctx.globalAlpha = 0.88;
  ctx.fillStyle = "#b83a2a"; ctx.strokeStyle = "#2a1408"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-s * 0.17, 0); ctx.lineTo(-s * 0.13, -s * 0.52); ctx.lineTo(s * 0.13, -s * 0.52); ctx.lineTo(s * 0.16, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e0b060"; ctx.fillRect(-s * 0.13, -s * 0.28, s * 0.27, s * 0.04);
  // kol: konuşurken sallanır
  ctx.save(); ctx.translate(-s * 0.1, -s * 0.45); ctx.rotate(-0.6 + talk * 0.5);
  ctx.fillStyle = "#b83a2a"; ctx.fillRect(-s * 0.03, 0, s * 0.06, s * 0.22); ctx.restore();
  // yuvarlak baş, kara sakal, iri göz (sola bakar)
  ctx.fillStyle = "#e8b890"; ctx.beginPath(); ctx.arc(-s * 0.02, -s * 0.62, s * 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#14100c"; ctx.beginPath(); ctx.arc(-s * 0.02, -s * 0.55 + talk * s * 0.01, s * 0.085, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-s * 0.07, -s * 0.65, s * 0.025, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(-s * 0.075, -s * 0.65, s * 0.012, 0, Math.PI * 2); ctx.fill();
  // işlik: yayvan başlık
  ctx.fillStyle = "#2a4a2a"; ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 0.73, s * 0.13, s * 0.05, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.76); ctx.lineTo(s * 0.05, -s * 0.76); ctx.lineTo(0, -s * 0.9); ctx.closePath(); ctx.fill();
  ctx.restore();
  rod(ctx, x, y, s);
}
function rod(ctx, x, y, s) { ctx.strokeStyle = "rgba(60,40,20,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - s * 0.4); ctx.lineTo(x + s * 0.05, y + s * 0.3); ctx.stroke(); }

// ============================================================ sahne
SCENES.karagoz = () => {
  const play = playOf(), st = { beat: 0, line: null, t0: performance.now() / 1000 };
  let ended = false;
  const sc = makeScene({ title: _t("Hayal perdesi · ") + play.name, life: "karagoz", draw: (ctx, w, h, m) => perde(ctx, w, h, m, st) });
  sc.canLeave = () => !sc.busy;
  const who = k => k === "h" ? _t("Hacivat") : _t("Karagöz");
  const show = () => {
    const l = play.lines[st.beat];
    st.line = l; st.t0 = performance.now() / 1000;
    hooks.sound(l[0] === "k" ? "nareke" : "def");
    const prev = play.lines.slice(Math.max(0, st.beat - 1), st.beat).map(x => who(x[0]) + `: "${x[1]}"`);
    sc.setText((st.beat === 0 ? (["yagmur", "kar"].includes(weatherOf().id) ? _t("Yağış yüzünden perde avlunun revakları altına kuruldu. Kandiller söndürülüyor; hayalî perdenin arkasında hazır. Def çalıyor.\n\n") : _t("Avluda kandiller söndürülüyor. Hayalî perdenin arkasında, tasvirleri oynatmaya hazır. Def çalıyor.\n\n")) : "") + prev.concat(who(l[0]) + `: "${l[1]}"`).join("\n\n"));
    const last = st.beat >= play.lines.length - 1;
    sc.setChoices(last ? [{ text: _t("Oyunu alkışla"), main: true, fn: finish }] : [
      { text: _t("Devam"), main: true, fn: next },
      { text: _t("Kalk"), small: true, fn: sc.leave },
    ]);
  };
  async function next() {
    await sc.run({ title: _t("Perdeyi izliyorsun"), minutes: 4, kind: "sakin", mental: -1, physical: 0, traits: {}, live: false, real: 0.8 });
    st.beat++; show();
  }
  async function finish() {
    if (ended) return; ended = true;
    hooks.sound("alkis");
    const r = await sc.run({ title: _t("Seyirciler alkışlıyor"), minutes: 5, kind: "sakin", mental: -3, physical: 0, traits: { sosyal: .2, zeka: .1 }, live: false, real: 1 });
    setFlag("karagoz"); addCounter("karagoz");
    if (counter("karagoz") === 1) journal(_t("İlk kez hayal perdesinde Karagöz ile Hacivat'ı izledin: ") + play.name + ".", "eglence", ["karagoz"]);
    changeRel("anne", "sevgi", 1);
    sc.setText(withGains(_t`Perdenin arkasından hayalî çıkıp eğiliyor. Seyirciler gülüyor, alkışlıyor; muhafızlardan biri hâlâ Karagöz'ün sözünü tekrarlıyor: "${play.lines[3][1].split(/[.!?]/)[0]}!"\n\nHayalî sana dönüp göz kırpıyor: "Perde bir aynadır, şehzadem. Gülen kendine güler."`, r));
    sc.setChoices([{ text: _t("Avludan ayrıl"), fn: sc.leave }]);
  }
  sc.enter = () => { S.p.loc = "avlu"; show(); };
  return sc;
};

// Avluda seçenek ve sofradan sonra davet
sceneExtras.push((sc, place) => {
  if (place !== "avlu" || !isBetween(PERDE_FROM, PERDE_TO)) return null;
  if (seen()) return { text: _t("Hayal perdesi"), disabled: true, reason: _t("Bu akşamın oyununu izledin. Yarın akşam yeni bir oyun var.") };
  return { text: _t("Hayal perdesi: ") + playOf().name + _t(" (30 dk)"), main: true, fn: () => { sc.leave(); if (!R.scene) openScene("karagoz"); } };
});
(hooks.dailyMore = hooks.dailyMore || []).push(() => !seen() && mod() < PERDE_TO ? { id: "perde", title: _t("Hayal perdesi: ") + playOf().name, place: "avlu", from: PERDE_FROM, to: PERDE_TO } : null);
hooks.afterDinner = () => perdeOpen() ? { text: _t("Avluya, hayal perdesine geç (") + playOf().name + ")", main: true } : null;
