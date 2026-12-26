// Hatıra sandığı (2.55): saltanatta bir kez karşına çıkan büyük oyunlar sandığa girer, istediğin zaman yeniden oynanır. Devlete zararı yoktur; yalnız ustalık kazandırır.
//  Kayıt: g.court.ht = { tur: [oynanan, kazanılan] }. Üç kez kazanan ustadır (bir kerelik şan). Her oyunun küçük resmi kendi çizimidir (masaTarif), ayrı resim dosyası yoktur.
//  Yeni bir masaOyunu eklenince LISTE'ye bir satır yaz: tur adı, başlık, açan işlev, eski kayıttan "görülmüş" ölçüsü.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { simgeSvg } from "./simge.js";
import { masaTarif } from "./elmasa.js";
import { arslanAc } from "./arslan.js";
import { golgevAc } from "./golgevezir.js";
import { mehterAc } from "./mehter.js";
import { cambazAc } from "./cambaz.js";
import { kitapAc } from "./kitapyangin.js";
import { batikAc } from "./batik.js";
import { bogazAc } from "./bogaz.js";
import { baskinAc } from "./baskin.js";
import { tezgahAc } from "./tezgah.js";
import { minyaTahtOyna } from "./minyatur.js";
import { courtFx as fx } from "./court.js";
import { logEv } from "./realm.js";

const say = v => typeof v === "number" ? v : v && v.n || 0, tz = ad => g => g.court.tzg && g.court.tzg.ok && g.court.tzg.ok[ad] ? 1 : 0;
export const LISTE = [
  { ad: "arslan", n: () => _t("Aslan gecesi"), ac: arslanAc, eski: g => say(g.court.arslan) }, { ad: "golgev", n: () => _t("Tahttaki gölge"), ac: golgevAc, eski: g => say(g.court.golgev) }, { ad: "mehter", n: () => _t("Mehter"), ac: mehterAc, eski: g => say(g.court.mehter) },
  { ad: "cambaz", n: () => _t("İp cambazı"), ac: cambazAc, eski: g => say(g.court.cambaz) },
  { ad: "kitapyangin", n: () => _t("Kütüphane yangını"), ac: kitapAc, eski: g => say(g.court.kitapyangin) },
  { ad: "batik", n: () => _t("Batık gemi"), ac: batikAc, eski: g => say(g.court.batik) }, { ad: "bogaz", n: () => _t("Boğaz topları"), ac: bogazAc, eski: g => say(g.court.bogaz) },
  { ad: "baskin", n: () => _t("Gece baskını"), ac: baskinAc, eski: g => say(g.court.baskin) }, { ad: "minya", n: () => _t("Eski minyatür"), ac: () => minyaTahtOyna(), eski: () => 0 },
  { ad: "ekmek", n: () => _t("Fırın"), ac: g => tezgahAc(g, "ekmek"), eski: tz("ekmek") }, { ad: "kuyum", n: () => _t("Kuyumcu"), ac: g => tezgahAc(g, "kuyum"), eski: tz("kuyum") },
  { ad: "deri", n: () => _t("Boyahane"), ac: g => tezgahAc(g, "deri"), eski: tz("deri") }, { ad: "cini", n: () => _t("Çini tezgâhı"), ac: g => tezgahAc(g, "cini"), eski: tz("cini") },
];
const bul = ad => LISTE.find(q => q.ad === ad);
export function ensureHt(g) { const C = g.court, H = C.ht || (C.ht = {}); for (const q of LISTE) if (!H[q.ad]) { const n = q.eski(g); if (n) H[q.ad] = [n, Math.min(3, n)]; } return H; }
// biten her masa oyunu buradan geçer; dönen söz bildirimde görünür
export function hatiraKayit(g, tur, r) {
  if (!g || !g.court || !bul(tur)) return null; const H = ensureHt(g), ilk = !H[tur], k = H[tur] || (H[tur] = [0, 0]); if (r != null) k[0]++; if (r) k[1]++;
  if (r && k[1] === 3) { fx.pres(g, 3); if (LISTE.every(q => H[q.ad] && H[q.ad][1] >= 3)) { fx.pres(g, 15); logEv(g, _t("Hezarfen padişah"), _t("Padişah bütün marifetlerde usta oldu. Buna hezarfen denir: bin hünerli."), "hukumdar", ["osm"]); return _t("Marifetlerin hepsi tamam. Artık adın Hezarfen."); } return _t`${bul(tur).n()}: ustası oldun`; }
  return ilk ? _t`Hatıra sandığına girdi: ${bul(tur).n()}` : null;
}
export const hatiraSay = g => { const H = ensureHt(g); return [LISTE.filter(q => H[q.ad]).length, LISTE.length]; };
export const hatiraOyna = (g, ad) => { const q = bul(ad); return q && ensureHt(g)[ad] ? q.ac(g) : Promise.resolve(null); };
export function hatiraHtml(g) {
  const H = ensureHt(g); return `<div class="htr">${LISTE.map(q => { const k = H[q.ad], u = k ? Math.min(3, k[1]) : 0; return `<button type="button" class="htr-k${k ? "" : " kapali"}${u > 2 ? " usta" : ""}" data-hatira="${q.ad}"${k ? "" : ` aria-disabled="true"`}><canvas width="320" height="180" aria-hidden="true"></canvas><b>${k ? esc(q.n()) : simgeSvg("kilit")}</b><i aria-label="${esc(_t`${u} yıldız`)}">${[0, 1, 2].map(i => `<s class="${i < u ? "on" : ""}">${simgeSvg("yildiz")}</s>`).join("")}</i></button>`; }).join("")}</div>`;
}
export function hatiraCiz(g, kok) {   // kartların resmi: oyunun kendi ilk karesi
  for (const b of kok.querySelectorAll("[data-hatira]")) { const q = bul(b.dataset.hatira), cv = b.querySelector("canvas"), c = cv.getContext("2d"), m = masaTarif(() => q.ac(g)); if (!m) continue;
    const O = { g, tur: m.tur, esya: m.esya, b: [640, 360], t: 0, kalan: m.sure, bit() { /* önizleme bitmez */ } }; c.save(); c.beginPath(); c.rect(0, 0, 320, 180); c.clip(); c.scale(0.5, 0.5); try { m.Y.kur(O); if (m.zemin) m.masa(c, 640, 360); O.t = 1.2; m.Y.ciz(c, O, 1.2); } catch (e) { console.warn("hatira", q.ad, e); } c.restore(); }
}
