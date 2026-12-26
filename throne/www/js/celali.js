// Celali zinciri (0.72.0): Anadolu'da biriken bir güç.
//  Celali gücü (0-100) kargaşa, boşalan köyler (tarım), 1596 sonrası "büyük kaçgun" yıllarıyla büyür.
//  Güç 25'i geçince bir reis çıkar (tarihî sırayla Karayazıcı, Deli Hasan, Tavil Ahmed, Kalenderoğlu, Canbolatoğlu).
//  Reis varken padişah üzerine paşa gönderir ya da ona sancak verip susturur; sancak verilen reis bir buçuk yıl
//  sonra yeniden dağa çıkar. Güç 60'ı geçerse reis bir Anadolu şehrini alır. Kuyucu Murad Paşa yaşıyorsa
//  "kuyular" yolu açılır: kesin ama adaletin üstünde bir leke.
import { _t } from "./i18n.js";
import { kapali, bedel } from "./pano.js";
import { PROV } from "./world.js";
import { monthIdx, logEv, addArmy, declare, atWar } from "./realm.js";
import { courtFx as fx, scaledCost, PASHAS, alivePashas } from "./court.js";
import { esc, clamp } from "./util.js";
import { kisiAdi } from "./adlar.js";

const roll = p => Math.random() < p;
const REIS = [
  { nm: "Karayazıcı Abdülhalim", y: 1596 }, { nm: "Deli Hasan", y: 1601 }, { nm: "Tavil Ahmed", y: 1603 },
  { nm: "Kalenderoğlu Mehmed", y: 1605 }, { nm: "Canbolatoğlu Ali", y: 1606, p: "halep" },
];
const GEN = ["Kara Said", "Yularkısdı", "Cennetoğlu", "Saçlı Emir", "Kızılca Kara", "Gürcü Nebi"];
const ANA = ["ankara", "sivas", "konya", "adana", "diyarbekir", "halep"];

export function ensureCel(g) {
  const C = g.court; if (!C || !C.sehzade) return null;
  if (!C.cel) C.cel = { g: 6, r: null, used: [], killed: 0, last: -99, took: 0 };
  return C.cel;
}
export const celWord = v => v >= 60 ? _t("Anadolu yanıyor") : v >= 40 ? _t("köyler boşalıyor") : v >= 20 ? _t("yollar tekin değil") : _t("sakin");

function nextReis(g, E) {
  const h = REIS.find(r => !E.used.includes(r.nm) && g.y >= r.y && g.y <= r.y + 12);
  const nm = h ? h.nm : GEN.find(n => !E.used.includes(n)) || kisiAdi("reis", E.used);
  E.used.push(nm);
  return { nm, p: h && h.p, since: monthIdx(g), bought: 0, took: 0 };
}
function seize(g, E) {
  const R = E.r, cand = (R.p ? [R.p] : ANA).filter(p => g.owner[p] === "osm" && p !== "istanbul");
  if (!cand.length) return null;
  const p = cand[Math.floor(Math.random() * cand.length)];
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  g.owner[p] = "reb"; g.rebFrom = g.rebFrom || {}; g.rebFrom[p] = "osm";
  addArmy(g, "reb", p, 8000 + E.g * 120, { mor: 0.75 });
  R.took = 1;
  logEv(g, _t`Celaliler: ${PROV[p].name}`, _t`${R.nm} ${PROV[p].name} kalesini aldı; sekbanlar şehirde.`, "savas", ["osm", "reb"]);
  return p;
}

function appearScene(g, E) {
  const R = E.r;
  return { bg: "sefer", t: _t("Anadolu'da bir reis"), who: ["koylu", "sinan"], x: _t`Kadılardan gelen arzlar aynı adı söylüyor: ${R.nm}. Etrafında binlerce sekban, işsiz levend ve tımarsız sipahi toplanmış; köylerden zahire, kasabalardan "salgun" topluyor.`, ch: [
    { t: _t("Üzerine paşa gönder"), main: true, fx: g2 => { const r = expedition(g2); return r.text || r.err; } },
    { t: _t("Ona bir sancak ver, sustur"), fx: g2 => buy(g2) },
    { t: _t("Kadılar ve subaşılar halletsin"), fx: g2 => { E.g = clamp(E.g + 4, 0, 100); return _t("Kadılar mektup yazdı, subaşılar yola çıktı. Reis onları dinlemedi bile."); } },
  ] };
}
function buy(g) {
  const E = ensureCel(g), R = E.r; if (!R) return "";
  R.bought = monthIdx(g); E.g = clamp(E.g - 22, 0, 100); g.court.nizam = clamp(g.court.nizam - 2, 0, 100); fx.pres(g, -2);
  logEv(g, _t("Celali reisine sancak"), _t`${R.nm} sancakbeyi yapıldı.`, "saray");
  return _t`${R.nm} hil'at giydi, sancakbeyi oldu. Sekbanları şimdilik dağıldı. Ama divanda herkes biliyor: isyan eden ödüllendirildi.`;
}
// paşa seferi: en iyi sevk sahibi paşa gider; Kuyucu yaşıyorsa o gider
export function expedition(g) {
  const E = ensureCel(g), R = E.r, C = g.court, now = monthIdx(g);
  if (!R) return { err: _t("Anadolu'da şimdi bir reis yok.") };
  if (now - E.last < 6) return { err: _t("Bir sefer daha yeni döndü; ordu dinlensin.") };
  const ids = alivePashas(g);
  const ku = ids.includes("kuyucu") ? "kuyucu" : null;
  const id = ku || ids.sort((a, b) => (PASHAS[b].sevk || 0) - (PASHAS[a].sevk || 0))[0];
  if (!id) return { err: _t("Gönderecek bir paşa yok.") };
  const c = scaledCost(g, 15); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
  g.c.osm.gold -= c; E.last = now;
  const P = PASHAS[id], ch = clamp(0.3 + (P.sevk || 5) / 20 + (ku ? 0.25 : 0) - E.g / 250, 0.15, 0.92);
  if (roll(ch)) {
    E.killed++; E.g = clamp(E.g - (ku ? 45 : 30), 0, 100); fx.sad(g, id, 3); fx.unrest(g, -0.03);
    if (ku && C.adl) { C.adl.v = clamp(C.adl.v - 3, 0, 100); C.adl.k.reaya = clamp(C.adl.k.reaya - 3, 0, 100); }
    const nm = R.nm; E.r = null;
    const t = ku ? _t`Kuyucu Murad Paşa Anadolu'yu baştan başa taradı. ${nm} yakalandı; açtırılan kuyular cesetlerle doldu. Anadolu sustu, ama korkudan.` : _t`${P.short} ${nm} üzerine yürüdü; sekbanlar dağıldı, reisin başı İstanbul'a geldi.`;
    logEv(g, _t("Celali reisi yakalandı"), t, "savas");
    return { text: t };
  }
  E.g = clamp(E.g + 8, 0, 100); fx.pres(g, -2); fx.sad(g, id, -3);
  const t = _t`${P.short} ${R.nm} karşısında bozuldu. Sekbanlar zafer türküleri söylüyor; reisin adı şimdi her köyde.`;
  logEv(g, _t("Celaliler karşısında bozgun"), t, "savas");
  return { text: t };
}

export function celaliMonth(g, R) {
  const E = ensureCel(g); if (!E) return;
  const C = g.court, k = g.c.osm, now = monthIdx(g);
  const tar = C.sat && C.sat.tarim != null ? C.sat.tarim : 60;
  const grow = (k.unrest || 0) * 2.2 + (tar < 35 ? 0.35 : tar < 50 ? 0.12 : 0) + (g.y >= 1596 && g.y < 1610 ? 0.28 : 0) + (C.nizam < 35 ? 0.15 : 0) - 0.22 - (E.r && E.r.bought ? 0.1 : 0);
  E.g = clamp(E.g + grow, 0, 100);
  if (E.r) {
    if (!E.r.bought) { k.unrest = clamp(k.unrest + E.g / 6000, 0, 0.6); if (C.sat && C.sat.tarim != null) C.sat.tarim = clamp(C.sat.tarim - E.g / 1500, 0, 100); }
    // sancak verilen reis bir buçuk yıl sonra yeniden dağa çıkar
    if (E.r.bought && now - E.r.bought >= 18 && roll(0.08)) {
      E.r.bought = 0; E.g = clamp(E.g + 20, 0, 100);
      logEv(g, _t("Celali reisi yeniden dağda"), _t`Sancak verilen ${E.r.nm} yeniden dağa çıktı; sekbanları iki katına çıkmış.`, "savas");
      if (R && R.events) R.events.push({ t: _t("Celali reisi yeniden dağda"), x: _t`Sancak verdiğin ${E.r.nm} beratını yırttı. Sekbanları iki katı; bu sefer hil'at de onu durdurmaz.` });
    }
    if (!E.r.bought && !E.r.took && E.g >= 60 && roll(0.06)) { const p = seize(g, E); if (p && R && R.events) R.events.push({ t: _t`Celaliler ${PROV[p].name} kalesini aldı`, x: _t`${E.r.nm} kale kapısını açtırdı; sancakbeyi kaçtı. Anadolu'da bir şehir artık sekbanların elinde.` }); }
    // ölen ya da kendi adamlarınca öldürülen reis
    if (roll(0.006)) { logEv(g, _t("Celali reisi öldü"), _t`${E.r.nm} kendi adamlarınca öldürüldü. Sekbanlar yeni bir reis arıyor.`, "olay"); E.r = null; E.g = clamp(E.g - 10, 0, 100); }
  } else if (E.g >= 25 && R && R.events && roll(0.2)) {
    E.r = nextReis(g, E); R.events.push({ court: appearScene(g, E) });
  }
}

export function celaliHtml(g) {
  const E = ensureCel(g); if (!E || (E.g < 12 && !E.r)) return "";
  const now = monthIdx(g), R = E.r;
  const who = R ? `<p>${esc(R.bought ? _t`${R.nm}: şimdilik sancakbeyi, ama sekbanları dağılmadı.` : _t`Reis: ${R.nm}`)}</p>` : `<p>${esc(_t("Bir reis henüz çıkmadı; ama dağlarda adam toplanıyor."))}</p>`;
  const btn = R && !R.bought ? `<div class="hm-mas"><button type="button" class="b s" data-rwp="celsef:x"${kapali(now - E.last < 6 && _t("Bir sefer daha yeni döndü; ordu dinlensin."))}>${esc(_t("Üzerine paşa gönder"))}${bedel(scaledCost(g, 15))}</button><button type="button" class="b s" data-rwp="celsan:x">${esc(_t("Sancak ver"))}</button></div>` : "";
  const col = E.g >= 60 ? "#c0392b" : E.g >= 35 ? "#d8b060" : "#9db37a";
  return `<div class="rw-pal rw-cel"><b>${esc(_t("Anadolu'da Celaliler"))}</b><small>${esc(celWord(E.g))}${E.killed ? " · " + esc(_t`${E.killed} reis yakalandı`) : ""}</small><span class="rw-ps">${esc(_t("Güç"))} <span class="rw-bar"><i style="width:${Math.round(E.g)}%;background:${col}"></i></span></span>${who}${btn}</div>`;
}
export function celaliAct(g, kind) {
  if (kind === "celsef") return expedition(g);
  if (kind === "celsan") { const E = ensureCel(g); if (!E || !E.r || E.r.bought) return null; return { text: buy(g) }; }
  return null;
}
