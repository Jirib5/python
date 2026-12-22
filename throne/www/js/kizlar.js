// Kızlarağası (Darüssaade Ağası), 0.92: haremin kapısını tutan Habeş ağa.
//  Haremden haber getirir (fesadı azaltır), hediyeyle gönlü alınır. 1587'den sonra Haremeyn vakıflarının
//  yönetimi ona verilebilir: harem sakinleşir, ama ağanın nüfuzu ve rüşvet büyür. Fazla güçlenen ağa
//  Mısır'a sürülür; yerine yenisi gelir.
// Durum G.court.kiz; aylık iş kizlarMonth, panel kizlarHtml (Harem penceresinin altı), eylemler kizAct.
import { _t } from "./i18n.js";
import { kapali, satir, bedel } from "./pano.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { clamp, esc } from "./util.js";

const roll = p => Math.random() < p;
const AGALAR = [() => _t("Habeşî Mehmed Ağa"), () => _t("Abdürrezzak Ağa"), () => _t("Osman Ağa"), () => _t("Mustafa Ağa"), () => _t("Süleyman Ağa"), () => _t("Hacı Mustafa Ağa")];

export function kiz(g) {
  const C = g.court; if (!C) return null;
  if (!C.kiz) C.kiz = { n: 0, nufuz: 30, sad: 55, vakif: 0, haber: -99, hed: -99, guc: -99 };
  return C.kiz;
}
// başka olaylarda ağa sürülünce yenisi gelir
export function kizSurgun(g) { const K = g.court && g.court.kiz; if (K) { K.n++; K.nufuz = 28; K.sad = 50; K.vakif = K.vakif ? 1 : 0; } }
export const kizName = K => (AGALAR[K.n % AGALAR.length] || AGALAR[0])();
const huzur = (g, v) => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur + v, 0, 100); };
const plot = (g, v) => { const C = g.court; if (C.plot != null) C.plot = clamp(C.plot + v, 0, 100); };

export function kizlarMonth(g, R) {
  const C = g.court; if (!C || !C.harem) return;
  const K = kiz(g), t = monthIdx(g);
  if (K.vakif) { K.nufuz = clamp(K.nufuz + 0.45, 0, 100); huzur(g, 0.2); if (K.nufuz > 60 && C.rusvet != null) C.rusvet = clamp(C.rusvet + 0.06, 0, 100); }
  else K.nufuz = clamp(K.nufuz - 0.1, 15, 100);
  K.sad = clamp(K.sad + (50 - K.sad) * 0.01, 0, 100);
  if (K.sad >= 60) plot(g, -0.3);
  if (K.nufuz >= 75 && t - K.guc >= 36 && roll(0.12)) { K.guc = t; R && R.events && R.events.push({ court: gucScene(g) }); }
}

// Ağa fazla güçlendi: sürgün, göz yumma ya da Valide ile dizginleme
function gucScene(g) {
  const K = kiz(g), V = g.court.harem && g.court.harem.valide, n = kizName(K);
  return {
    bg: "divan", t: _t("Kızlarağası'nın gücü"), who: ["kizlaragasi"],
    x: _t`${n} artık haremle divan arasındaki her kâğıdı görüyor. Vakıf mütevellileri ondan berat alıyor, vezirler kapısında bekliyor. Sadrazam, ağanın padişahtan önce haber aldığından yakınıyor.`,
    adv: [["kizlaragasi", _t("Hünkârım, bu kapıda ne olursa sizin için olur. Ben yalnızca kuluyum.")]],
    ch: [
      { t: _t("Mısır'a sürgün et, yerine yenisi gelsin"), fx: g2 => { K.n++; K.nufuz = 28; K.sad = 50; huzur(g2, -6); fx.pres(g2, 2); logEv(g2, _t("Kızlarağası sürüldü"), _t`${n} Mısır'a sürüldü. Harem kapısını artık ${kizName(K)} tutuyor.`, "olay", ["osm"]); return _t`${n} bir gece kayığa bindirilip İskenderiye yoluna çıkarıldı. Harem kapısını artık ${kizName(K)} tutuyor.`; } },
      ...(V && V.alive ? [{ t: _t("Valide Sultan'la birlikte dizginle"), main: true, fx: g2 => { K.nufuz = clamp(K.nufuz - 22, 0, 100); K.sad = clamp(K.sad - 8, 0, 100); V.nufuz = clamp(V.nufuz + 5, 0, 100); return _t("Valide Sultan ağayı odasına çağırdı. Vakıf beratları artık onun mührüyle çıkıyor; ağa susmayı öğrendi."); } }] : []),
      { t: _t("Göz yum, harem sakin kalsın"), fx: g2 => { huzur(g2, 3); if (g2.court.rusvet != null) g2.court.rusvet = clamp(g2.court.rusvet + 3, 0, 100); return _t("Ağa yerinde kaldı. Harem sessiz, ama kapısının önündeki kese kuyruğu uzuyor."); } },
    ],
  };
}

// 1587: Haremeyn evkafının nezareti
export function vakifScene(g) {
  const K = kiz(g), n = kizName(K);
  return {
    bg: "divan", t: _t("Haremeyn vakıfları"), who: ["kizlaragasi", "defteremin"],
    x: _t("Mekke ve Medine'ye giden vakıfların hesabı karışık: köyler, hamamlar, dükkânlar, her yıl surre alayıyla giden altın. Şimdiye dek Babüssaade Ağası bakıyordu. Valide Sultan bu işin harem kapısındaki ağaya verilmesini istiyor.") + "\n\n" + _t`${n} bu yükü almaya hazır.`,
    adv: [["kizlaragasi", _t("Haremeyn'in hizmeti en büyük şereftir, hünkârım. Kuşku duymayın.")], ["defteremin", _t("Bu vakıflar Mısır'dan Rumeli'ye yayılır. Kimin elindeyse, gücü de onun olur.")]],
    ch: [
      { t: _t("Vakıflar Kızlarağası'na verilsin"), main: true, fx: g2 => { K.vakif = 1; K.nufuz = clamp(K.nufuz + 15, 0, 100); K.sad = clamp(K.sad + 10, 0, 100); huzur(g2, 6); return _t("Ferman yazıldı: Haremeyn evkafının nezareti artık Darüssaade Ağası'nda. Harem bayram ediyor; ağanın kapısı hiç boş kalmayacak."); } },
      { t: _t("Babüssaade Ağası'nda kalsın"), fx: g2 => { K.sad = clamp(K.sad - 10, 0, 100); huzur(g2, -3); return _t("Eski düzen sürdü. Kızlarağası eğilip çekildi; Valide'nin dudakları büzüldü."); } },
      { t: _t("Defterdara bağla, artanı hazineye"), fx: g2 => { fx.gold(g2, 12); K.sad = clamp(K.sad - 14, 0, 100); huzur(g2, -5); return _t("Vakıfların fazlası Hazine'ye yazıldı. Defterdar memnun; haremde ise padişahın cimriliği konuşuluyor."); } },
    ],
  };
}

export function kizAct(g, kind) {
  const K = kiz(g), t = monthIdx(g); if (!K) return {};
  if (kind === "kizhaber") {
    if (t - K.haber < 3) return { err: _t("Ağa daha yeni haber getirdi.") };
    K.haber = t; const C = g.court, p = C.plot ?? 0, H = C.harem;
    const good = K.sad >= 45; if (good) plot(g, -4);
    const lines = [];
    lines.push(p >= 45 ? _t("Ağa fısıldadı: saray çevresinde gece toplantıları yapılıyor, bazı ağaların kesesi kabarık.") : p >= 25 ? _t("Ağa, bazı odalarda padişahın adının fazlaca anıldığını söyledi; henüz bir iş yok.") : _t("Ağa haremden ve saraydan iyi haberler getirdi: kapılar sessiz."));
    if (H && H.haseki && H.haseki.alive && H.valide && H.valide.alive && Math.abs(H.haseki.nufuz - H.valide.nufuz) < 15) lines.push(_t("Valide ile Haseki arasında soğukluk var; cariyeler iki tarafa ayrılmış."));
    if (!good) lines.push(_t("Ama ağanın gözleri kaçamak; her şeyi anlatmadığı belli."));
    return { text: lines.join(" ") };
  }
  if (kind === "kizhediye") {
    if (t - K.hed < 6) return { err: _t("Ağaya yakın zamanda hediye verildi.") };
    const c = scaledCost(g, 4); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= c; K.hed = t; K.sad = clamp(K.sad + 12, 0, 100); K.nufuz = clamp(K.nufuz + 2, 0, 100);
    return { text: _t`${kizName(K)} samur kürkü giydi, el etek öptü.` };
  }
  return {};
}

const bar = (v, col) => `<span class="rw-bar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>`;
export function kizlarHtml(g) {
  const K = kiz(g); if (!K || !g.court.harem) return "";
  const t = monthIdx(g), hc = t - K.haber < 3, dc = t - K.hed < 6;
  return `<div class="hk-ks"><div class="hk-k"><b>${esc(kizName(K))}</b><span>${esc(_t("Kızlarağası (Darüssaade Ağası)"))}${K.vakif ? " · " + esc(_t("Haremeyn vakıfları onda")) : ""}</span>
    <span>${esc(_t("Nüfuz"))} ${bar(K.nufuz, K.nufuz >= 70 ? "#c0392b" : "#b48ac9")}</span><span>${esc(_t("Sadakat"))} ${bar(K.sad, K.sad < 35 ? "#c0392b" : "#9db37a")}</span></div></div>
    <div class="pn-satlar">${satir("👂", _t("Haremden haber al"), _t("Sarayda ne konuşulduğunu öğrenirsin"), `<button type="button" class="b s" data-hrm="kizhaber:0"${kapali(hc && _t("Ağa daha yeni haber getirdi."))}>${esc(_t("Haber al"))}</button>`, _t("Sadık ağa fesadı da biraz söndürür. Üç ayda bir."))}${satir("🧥", _t("Samur kürk hediye et"), _t("Ağanın sadakati artar"), `<button type="button" class="b s" data-hrm="kizhediye:0"${kapali(dc && _t("Ağaya yakın zamanda hediye verildi."))}>${esc(_t("Hediye et"))}${bedel(scaledCost(g, 4))}</button>`, _t("Altı ayda bir."))}</div>
    <p class="rw-tip">${esc(_t("Sadık bir ağa saraydaki fesadı her ay biraz söndürür. Nüfuzu çok artan ağa vezirlerle yarışır."))}</p>`;
}
