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
  // perdenin köşelerinde göstermelik (ağaç ve ev tasvirleri)
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = "#4a6a3a"; ctx.strokeStyle = "#2a1408"; ctx.lineWidth = 1.5;
  const tx = px + pw * 0.06, ty = py + ph * 0.88;
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(tx - pw * 0.006, ty - ph * 0.35, pw * 0.012, ph * 0.35);
  ctx.fillStyle = "#4a7a3a"; for (const [dx, dy, r] of [[0, -0.42, 0.07], [-0.03, -0.36, 0.05], [0.03, -0.35, 0.05]]) { ctx.beginPath(); ctx.arc(tx + pw * dx, ty + ph * dy, ph * r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  const hx0 = px + pw * 0.9; ctx.fillStyle = "#a8643a"; ctx.fillRect(hx0 - pw * 0.04, ty - ph * 0.28, pw * 0.08, ph * 0.28); ctx.strokeRect(hx0 - pw * 0.04, ty - ph * 0.28, pw * 0.08, ph * 0.28);
  ctx.fillStyle = "#7a2a2a"; ctx.beginPath(); ctx.moveTo(hx0 - pw * 0.05, ty - ph * 0.28); ctx.lineTo(hx0, ty - ph * 0.38); ctx.lineTo(hx0 + pw * 0.05, ty - ph * 0.28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f4d890"; ctx.fillRect(hx0 - pw * 0.015, ty - ph * 0.2, pw * 0.03, ph * 0.06);
  ctx.restore();
  // perdenin alt kenarı (peşte)
  ctx.fillStyle = "rgba(90,60,30,.35)"; ctx.fillRect(px, py + ph * 0.9, pw, ph * 0.1);
  // tasvirler
  const beat = st.beat || 0, line = st.line || ["h", "", "dur"];
  const since = t - (st.t0 || t), spk = line[0], act = line[2];
  const hx = px + pw * (act === "gir" && spk === "h" ? Math.min(0.34, 0.02 + since * 0.4) : act === "cik" ? Math.max(-0.2, 0.34 - since * 0.25) : 0.34);
  const kx = px + pw * (beat === 0 ? Math.max(0.66, 1.1 - since * 0.5) : 0.66);
  const base = py + ph * 0.93, s = ph * 0.66;
  const pose = who => {
    const me = spk === who, e = Math.max(0, 1 - since / 2.2);
    return {
      talk: me ? Math.max(0, Math.sin(t * 11)) : 0,
      bow: me && act === "egil" ? Math.sin(Math.min(1, since * 1.5) * Math.PI) * 0.45 : 0,
      laugh: me && act === "gul" ? Math.sin(t * 16) * 0.12 * e + 0.1 * e : (!me && act === "gul" && who === "h" ? 0 : 0),
      hop: me && (act === "zipla" || act === "kiz") ? Math.abs(Math.sin(since * (act === "kiz" ? 9 : 6))) * ph * (act === "kiz" ? 0.03 : 0.08) * e : 0,
      fall: me && act === "dus" ? Math.min(1, since * 2) : 0,
      arm: me ? (act === "kiz" ? 1 : act === "gul" ? 0.6 + Math.sin(t * 8) * 0.3 : Math.sin(t * 4) * 0.5 + 0.3) : 0.1,
    };
  };
  hacivat(ctx, hx, base, s, pose("h"), py);
  karagoz(ctx, kx, base, s, pose("k"), py);
  // seyirciler: başlar ve omuzlar, bazılarında sarık
  for (let i = 0; i < 8; i++) {
    const x = w * (0.06 + i * 0.125), y = h * 0.95 + (i % 2) * h * 0.02, r = h * 0.068;
    ctx.fillStyle = "#0a0604"; ctx.beginPath(); ctx.arc(x, y - r * 1.2, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.3, r * 0.95, r * 1.1, 0, Math.PI, 0); ctx.fill();
    if (i % 3 !== 1) { ctx.fillStyle = "#1a120c"; ctx.beginPath(); ctx.ellipse(x, y - r * 1.55, r * 0.6, r * 0.34, 0, Math.PI, 0); ctx.fill(); }
  }
}
// Değneğin gölgesi: tasvirin sırtından perdenin üstüne, hayalînin eline doğru
function rod(ctx, x, y, top, lean = -1) {
  ctx.save(); ctx.strokeStyle = "rgba(40,25,12,.22)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean * (y - top) * 0.35, top + 4); ctx.stroke();
  ctx.fillStyle = "rgba(30,18,8,.55)"; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// deri tasvirlerdeki delik süsler
function dots(ctx, pts, r) { ctx.save(); ctx.fillStyle = "rgba(255,240,200,.75)"; for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
function eye(ctx, x, y, r) {
  ctx.fillStyle = "#fffaf0"; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#14100c"; ctx.beginPath(); ctx.arc(x + r * 0.35, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
}
// Hacivat: uzun boylu, sivri sakallı, başında yüksek kavuk; sağa bakar
function hacivat(ctx, x, y, s, P, top) {
  ctx.save(); ctx.translate(x, y - P.hop); ctx.lineJoin = "round";
  ctx.globalAlpha = 0.9; ctx.strokeStyle = "#2a1408"; ctx.lineWidth = 2;
  // etek: geniş biniş, belden aşağı
  ctx.fillStyle = "#2f5f7f";
  ctx.beginPath(); ctx.moveTo(-s * 0.15, 0); ctx.lineTo(-s * 0.1, -s * 0.36); ctx.lineTo(s * 0.11, -s * 0.36); ctx.lineTo(s * 0.17, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7a2a2a"; ctx.fillRect(-s * 0.08, -s * 0.02, s * 0.07, s * 0.02); ctx.fillRect(s * 0.03, -s * 0.02, s * 0.07, s * 0.02);   // çedikler
  dots(ctx, [[-s * 0.05, -s * 0.2], [s * 0.05, -s * 0.2], [0, -s * 0.12]], s * 0.008);
  // belden mafsal: üst gövde eğilir / güler
  ctx.translate(0, -s * 0.36); ctx.rotate(P.bow + P.laugh * 0.6);
  ctx.fillStyle = "#3a7090";
  ctx.beginPath(); ctx.moveTo(-s * 0.1, 0); ctx.lineTo(-s * 0.09, -s * 0.24); ctx.quadraticCurveTo(0, -s * 0.28, s * 0.09, -s * 0.24); ctx.lineTo(s * 0.11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#d8a840"; ctx.fillRect(-s * 0.1, -s * 0.02, s * 0.21, s * 0.035);   // kuşak
  dots(ctx, [[-s * 0.03, -s * 0.15], [s * 0.04, -s * 0.15]], s * 0.008);
  // sabit kol: el göğüste, tespih
  ctx.fillStyle = "#3a7090"; ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.22); ctx.quadraticCurveTo(s * 0.12, -s * 0.15, s * 0.1, -s * 0.07); ctx.lineTo(s * 0.06, -s * 0.07); ctx.quadraticCurveTo(s * 0.07, -s * 0.15, s * 0.0, -s * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e8b890"; ctx.beginPath(); ctx.arc(s * 0.085, -s * 0.07, s * 0.022, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // boyun mafsalı
  ctx.translate(s * 0.01, -s * 0.26); ctx.rotate(P.laugh * 0.8 - P.bow * 0.2); ctx.scale(1.35, 1.35); ctx.lineWidth = 1.5;
  // yüz: uzun burun, sivri sakal
  ctx.fillStyle = "#e8b890";
  ctx.beginPath(); ctx.moveTo(-s * 0.05, 0); ctx.lineTo(-s * 0.06, -s * 0.12); ctx.quadraticCurveTo(0, -s * 0.16, s * 0.05, -s * 0.11);
  ctx.lineTo(s * 0.09, -s * 0.07); ctx.lineTo(s * 0.05, -s * 0.06); ctx.lineTo(s * 0.05, -s * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
  eye(ctx, s * 0.02, -s * 0.09, s * 0.016);
  ctx.strokeStyle = "#2a1408"; ctx.beginPath(); ctx.moveTo(-s * 0.005, -s * 0.115); ctx.lineTo(s * 0.045, -s * 0.11); ctx.stroke();   // kaş
  ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.moveTo(-s * 0.03, -s * 0.03); ctx.lineTo(s * 0.06, -s * 0.03 + P.talk * s * 0.012); ctx.lineTo(s * 0.02, s * 0.09); ctx.closePath(); ctx.fill(); ctx.stroke();   // sakal
  // yüksek kavuk: beyaz sarık sargısı, üstte kırmızı tepelik
  ctx.fillStyle = "#f4ecd8";
  ctx.beginPath(); ctx.ellipse(0, -s * 0.16, s * 0.085, s * 0.045, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.07, -s * 0.18); ctx.quadraticCurveTo(-s * 0.085, -s * 0.31, 0, -s * 0.32); ctx.quadraticCurveTo(s * 0.085, -s * 0.31, s * 0.07, -s * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(122,42,42,.7)"; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.075, -s * (0.18 + i * 0.045)); ctx.quadraticCurveTo(0, -s * (0.16 + i * 0.045), s * 0.075, -s * (0.2 + i * 0.045)); ctx.stroke(); }
  ctx.strokeStyle = "#2a1408"; ctx.fillStyle = "#9a2a2a"; ctx.beginPath(); ctx.ellipse(0, -s * 0.322, s * 0.03, s * 0.015, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  rod(ctx, x - s * 0.1 + Math.sin(P.bow) * s * 0.1, y - P.hop - s * 0.52, top, -1);
}
// Karagöz: kısa boylu, kara top sakallı, iri gözlü; başında kıvrık işlik; mafsallı uzun kolu sallanır; sola bakar
function karagoz(ctx, x, y, s, P, top) {
  ctx.save(); ctx.translate(x, y - P.hop); ctx.rotate(-P.fall * 1.25); ctx.scale(-1, 1); ctx.lineJoin = "round";
  ctx.globalAlpha = 0.9; ctx.strokeStyle = "#2a1408"; ctx.lineWidth = 2;
  // şalvar ve cepken eteği
  ctx.fillStyle = "#b83a2a";
  ctx.beginPath(); ctx.moveTo(-s * 0.16, 0); ctx.lineTo(-s * 0.12, -s * 0.3); ctx.lineTo(s * 0.12, -s * 0.3); ctx.lineTo(s * 0.15, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2a1a10"; ctx.fillRect(-s * 0.09, -s * 0.02, s * 0.07, s * 0.022); ctx.fillRect(s * 0.02, -s * 0.02, s * 0.07, s * 0.022);
  dots(ctx, [[-s * 0.06, -s * 0.16], [s * 0.06, -s * 0.16], [0, -s * 0.1]], s * 0.008);
  ctx.translate(0, -s * 0.3); ctx.rotate(P.bow + P.laugh * 0.7);
  // yeşil cepken, sarı kuşak
  ctx.fillStyle = "#3f7a3a";
  ctx.beginPath(); ctx.moveTo(-s * 0.11, 0); ctx.lineTo(-s * 0.1, -s * 0.2); ctx.quadraticCurveTo(0, -s * 0.25, s * 0.1, -s * 0.2); ctx.lineTo(s * 0.12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e0b040"; ctx.fillRect(-s * 0.11, -s * 0.03, s * 0.23, s * 0.035);
  dots(ctx, [[-s * 0.04, -s * 0.12], [s * 0.04, -s * 0.12]], s * 0.008);
  // mafsallı kol: omuzdan ve dirsekten döner (Karagöz'ün meşhur kolu)
  ctx.save(); ctx.translate(s * 0.05, -s * 0.18); ctx.rotate(-0.3 - P.arm * 1.4);
  ctx.fillStyle = "#3f7a3a"; ctx.beginPath(); ctx.roundRect(-s * 0.025, 0, s * 0.05, s * 0.12, s * 0.02); ctx.fill(); ctx.stroke();
  ctx.translate(0, s * 0.11); ctx.rotate(-0.4 - P.arm * 0.6);
  ctx.fillStyle = "#b83a2a"; ctx.beginPath(); ctx.roundRect(-s * 0.022, 0, s * 0.044, s * 0.11, s * 0.02); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e8b890"; ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.024, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.translate(s * 0.01, -s * 0.22); ctx.rotate(P.laugh - P.bow * 0.2);
  // yuvarlak yüz, kalkık burun, iri göz, kara top sakal
  ctx.fillStyle = "#e8b890"; ctx.beginPath(); ctx.arc(s * 0.01, -s * 0.07, s * 0.075, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.075, -s * 0.09); ctx.quadraticCurveTo(s * 0.115, -s * 0.07, s * 0.08, -s * 0.05); ctx.fill(); ctx.stroke();
  eye(ctx, s * 0.035, -s * 0.095, s * 0.022);
  ctx.beginPath(); ctx.moveTo(s * 0.005, -s * 0.125); ctx.lineTo(s * 0.065, -s * 0.13); ctx.stroke();
  ctx.fillStyle = "#14100c"; ctx.beginPath(); ctx.arc(s * 0.01, -s * 0.025 + P.talk * s * 0.012, s * 0.07, 0.05 * Math.PI, 0.95 * Math.PI); ctx.lineTo(s * 0.06, -s * 0.03); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c04040"; ctx.beginPath(); ctx.ellipse(s * 0.055, -s * 0.03 + P.talk * s * 0.012, s * 0.015, s * 0.006 + P.talk * s * 0.006, 0, 0, Math.PI * 2); ctx.fill();   // ağız
  // işlik: kıvrık, yüksek keçe başlık, kenarı kalkık
  ctx.fillStyle = "#c9a040";
  ctx.beginPath(); ctx.moveTo(-s * 0.07, -s * 0.12); ctx.quadraticCurveTo(-s * 0.06, -s * 0.3, s * 0.05, -s * 0.33); ctx.quadraticCurveTo(-s * 0.13, -s * 0.36, -s * 0.12, -s * 0.24);
  ctx.quadraticCurveTo(-s * 0.1, -s * 0.18, -s * 0.07, -s * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7a2a2a"; ctx.beginPath(); ctx.ellipse(0, -s * 0.13, s * 0.09, s * 0.03, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  dots(ctx, [[-s * 0.06, -s * 0.22], [-s * 0.03, -s * 0.27]], s * 0.007);
  ctx.restore();
  if (P.fall < 0.2) rod(ctx, x + s * 0.1, y - P.hop - s * 0.42, top, 1);
}

// ============================================================ sahne
SCENES.karagoz = () => {
  const play = playOf(), st = { beat: 0, line: null, t0: performance.now() / 1000 };
  let ended = false;
  const sc = makeScene({ title: _t("Karagöz oyunu · ") + play.name, life: "karagoz", draw: (ctx, w, h, m) => perde(ctx, w, h, m, st) });
  sc.canLeave = () => !sc.busy;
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
