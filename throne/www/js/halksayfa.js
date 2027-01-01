// Adalet Meydanı (1.98): halkın beş katmanı sarayın dış avlusunda durur, ortadaki terazi adaleti gösterir. Resmi halkart.js çizer.
// Adalet çanının ipini çekersin divan toplanır; keseyi bir topluluğa, müfettişin fenerini kadıya sürüklersin. Kurallar adalet.js'te.
import { ipucuEl } from "./el.js";
import { katman } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { ensureAdl, adlWord, LAYERS, canConvene, teftisLock, teftisCost, ihsanLock, ihsanCost } from "./adalet.js";
import { halkLock } from "./ikna.js";
import { seasonOf } from "./mevsim.js";
import { bubble } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, cik, has } from "./canli.js";
import { oval, isik } from "./mimari.js";
import * as R from "./halkart.js";

const TAU = Math.PI * 2, W = 400, H = 300;   // sayfa ölçüsü: resim bunun üç katı
const U = { m: null, el: null, soz: null, at: {}, can: 0, ogr: 0 }, ARKA = {}, uc = p => [p[0] / 3, p[1] / 3];
const YER = Object.fromEntries(Object.entries(R.YER).map(([k, p]) => [k, uc(p)])), ARD = k => YER[k][1] < 240;   // ARD: arka sıradaki topluluk
const KADI = uc(R.KADI), IP = uc(R.IP), ESYA = { kese: uc(R.KESE), fener: uc(R.FENER) }, CAN = [R.CAN[0] / 3, R.CAN[1] / 3 + 10], TER = uc(R.TERAZI);
const SIM = { reaya: "basak", esnaf: "terazi", ulema: "kitap", asker: "kilic", saray: "tac" };
const HAL = v => v >= 75 ? 3 : v >= 50 ? 2 : v >= 25 ? 1 : 0;
const REN = ["#ff8a74", "#f2b060", "#f0dc9a", "#a8e08a"];
const LAF = {
  reaya: [() => _t("Ocağımız söndü! Adalet nerede?"), () => _t("Vergi ağır, kadı sağır, padişahım."), () => _t("Şükür, ekmeğimiz var."), () => _t("Köyde türkünü söylüyoruz, padişahım!")],
  esnaf: [() => _t("Kepenkleri indiririz, bilesin!"), () => _t("Alan yok, satan yok, hünkârım."), () => _t("Çarşı yerinde, hünkârım."), () => _t("Bereket yağıyor! Siftah senden, bereket Allah'tan.")],
  ulema: [() => _t("Kitap bir yanda kaldı, hüküm bir yanda!"), () => _t("Medresenin damı akıyor, hünkârım."), () => _t("İlim yolunda yürüyoruz."), () => _t("Duamız adil padişahla.")],
  asker: [() => _t("Kazanı deviririz! Ulufe nerede?"), () => _t("Pilav soğuk, maaş geç, hünkârım."), () => _t("Emrindeyiz, hünkârım."), () => _t("Bir işaret et, dağları aşalım!")],
  saray: [() => _t("Rüzgâr dönüyor… Fısıltıları duyuyor musun?"), () => _t("Kimse yerinden emin değil, hünkârım."), () => _t("Kapınızda bekleriz, hünkârım."), () => _t("Gölgeniz üstümüzden eksilmesin!")],
};

function ad(c, yz, x, y, h, mut, sim) {   // ad levhası: solunda topluluğun simgesi, rengi o günkü hâli
  c.font = "700 11.5px Mulish, system-ui, sans-serif"; const w = c.measureText(yz).width + 28; x = clamp(x, w / 2 + U.m.sol + 4, U.m.sag - w / 2 - 4); if (mut) { c.fillStyle = "#ffe08a"; c.beginPath(); c.roundRect(x - w / 2 - 1.6, y - 9.6, w + 3.2, 19.2, 9.6); c.fill(); }
  c.fillStyle = "rgba(44,8,18,.92)"; c.beginPath(); c.roundRect(x - w / 2, y - 8, w, 16, 8); c.fill(); R.nisan(c, sim, x - w / 2 + 9, y, 6.2, REN[h]); c.fillStyle = "#fff0d0"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(yz, x - w / 2 + 20, y + 0.8);
}
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const kullan = (g, k) => k === "kese" ? !ihsanLock(g) : !teftisLock(g);
const hedef = (k, x, y) => k === "kese" ? Object.keys(YER).find(q => Math.hypot(x - YER[q][0], y - YER[q][1] + (ARD(q) ? 20 : 30)) < 40) : Math.hypot(x - KADI[0], y - KADI[1] + 18) < 40 ? "kadi" : null;

export function halkCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), A = ensureAdl(g), s = seasonOf(g.m).id, az = azHareket(), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, ton = Math.round(clamp(A.v, 0, 100) / 25); if (az) t = 1.7;
  U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) }; const E = U.el, sur = E && E.mov ? E.k : null, gec = k => (now - (U.at[k] || -9e9)) / 1000, kur = (f, k) => { f.save(); f.translate(ox, oy); f.scale(o / k, o / k); };
  katman(ARKA, c, w, h, s + ton, f => { kur(f, 3); R.meydanDur(f, s, ton); f.restore(); });
  const ce = E && E.k === "ip" ? clamp(E.y - E.y0, 0, 26) : 0, cg = gec("can"), hz = canConvene(g), KD = gec("fener"), hal = k => gec(k) < 5 ? 3 : HAL(A.k[k]), sira = ["ulema", "asker", "saray", "reaya", "esnaf"], kis = s === "kis";
  kur(c, 3);   // resmin ölçüsünde: çan, kuşlar, topluluklar, kadı, terazi
  if (hz) isik(c, R.IP[0], R.IP[1], 70, "255,226,140", 0.42 + 0.22 * Math.sin(t * 3));
  R.canCiz(c, cg < 3 ? Math.sin(cg * 9) * 0.5 * (1 - cg / 3) : ce * 0.012 + Math.sin(t * 0.8) * 0.02, ce + (hz && !E ? 1 + Math.sin(t * 2.4) * 2 : 0), !!ce, t); R.kuslar(c, A.v, t);
  for (const k of sira) { if (sur === "kese") isik(c, R.YER[k][0], R.YER[k][1] - 80, 170, "255,226,140", hedef("kese", E.x, E.y) === k ? 0.8 : 0.38); if (k === "reaya") { if (sur === "fener") isik(c, R.KADI[0], R.KADI[1] - 60, 150, "255,226,140", 0.6); R.kadiCiz(c, t, g.court.rusvet || 0, KD, az); R.teraziCiz(c, A.v, Math.sin(t * 7) * 0.09 * Math.max(0, 1 - gec("terazi") / 1.4), t); } R.grup(c, k, hal(k), t, az, kis); }
  R.hava(c, ton); if (ton < 2 || sira.some(k => !hal(k))) for (const k of sira) R.alevler(c, k, hal(k), t); c.restore();
  kur(c, 1);   // sayfa ölçüsünde: ışık halkası, akçe yağmuru, adlar, eşyalar, söz
  if (cg < 1.6) for (let i = 0; i < 3; i++) { const u = cg - i * 0.25; if (u > 0) { c.strokeStyle = `rgba(255,232,150,${Math.max(0, 0.8 - u)})`; c.lineWidth = 2; c.beginPath(); c.arc(CAN[0], CAN[1], 16 + u * 60, 0, TAU); c.stroke(); } }
  for (const k of sira) { const [x, y] = YER[k], ih = gec(k); if (ih < 3) for (let i = 0; i < 16; i++) { const u = k01(ih / 1.7 - i * 0.05); if (u > 0 && u < 1) { const X = x + (has(i * 3) - 0.5) * 74, Y = y - 92 + u * u * 90; oval(c, "#8a5a14", X, Y + 0.8, 3, 3); oval(c, "#ffd860", X, Y, 2.8, 2.8 * Math.abs(Math.cos(t * 8 + i))); } } ad(c, LAYERS.find(q => q[0] === k)[1], k === "asker" ? x + 8 : x, ARD(k) ? y - 56 : y + 13, hal(k), sur === "kese" && hedef("kese", E.x, E.y) === k, SIM[k]); }
  ad(c, `${_t("Adalet")} ${Math.round(A.v)}`, TER[0], TER[1] + 11, HAL(A.v), false, "tac");
  // eşyalar: kese sehpasında, müfettişin feneri yerde
  c.save(); c.translate(...ESYA.kese); c.scale(1 / 3, 1 / 3); R.kaide(c, 0, 0); c.restore();
  const koy = (k, x, y, b) => { c.save(); c.translate(x, y); c.scale(b / 3, b / 3); (k === "kese" ? R.kese : R.fener)(c, 0, 0, 1, t); c.restore(); };
  for (const [k, p] of Object.entries(ESYA)) { if (sur === k) continue; const ok = kullan(g, k), y = k === "kese" ? p[1] - 11.3 : p[1]; c.globalAlpha = ok ? 1 : 0.45; if (ok) isik(c, p[0], y - 9, 24, "255,226,140", 0.3 + 0.2 * Math.sin(t * 3)); koy(k, p[0], y, k === "kese" ? 0.86 : 1); c.globalAlpha = 1; }
  if (sur && ESYA[sur]) koy(sur, E.x, E.y + 9, 1.3);
  else if (!U.ogr && kullan(g, "kese")) { const u = (t * 0.35) % 1, q = cik(u), x = ESYA.kese[0] - q * 72, y = ESYA.kese[1] - 16 - Math.sin(u * Math.PI) * 26; c.globalAlpha = Math.sin(u * Math.PI); ipucuEl(c, x, y); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8, 8); c.globalAlpha = 1; }
  if (kis && !az) for (let i = 0; i < 40; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1, r = 0.9 + has(i + 2) * 1.2; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, r, r); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.hs) { cv.dataset.hs = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), G = U.m.g; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: Math.hypot(x - IP[0], y - IP[1]) < 26 ? "ip" : Object.keys(ESYA).find(k => kullan(G, k) && Math.hypot(x - ESYA[k][0], y - ESYA[k][1] + (k === "kese" ? 18 : 11)) < 25) }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 6) { E.mov = 1; U.ogr = 1; sound(E.k === "kese" ? "coin" : "wood"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m; if (E.k === "ip" && (!E.mov || E.y - E.y0 > 8)) return can(G, B); if (!E.mov) return dokun(x, y); if (!ESYA[E.k]) return; const d = hedef(E.k, x, y); if (!d) return sound("wood"); B("hk-ver", d); }); }
}
function can(g, ac) { if (!canConvene(g)) { sound("wood"); return de(200, 66, _t("Divan bu ay toplandı, hünkârım.")); } if ((performance.now() - (U.at.can || -9e9)) < 1200) return; U.at.can = performance.now(); U.cal = 1; sound("can"); titre(30); setTimeout(() => { U.cal = 0; if (document.getElementById("hs-cv")) ac("mezalim"); }, azHareket() ? 60 : 900); }   // çan çalarken ay dönmesin (halkTut)
function dokun(x, y) {
  const { g } = U.m, A = ensureAdl(g); if (Math.abs(x - KADI[0]) < 32 && y > KADI[1] - 44 && y < KADI[1] + 4) return de(KADI[0] - 20, KADI[1] - 46, g.court.rusvet > 50 ? _t("Bu altınlar mı? Şey… halamdan kaldı.") : g.court.rusvet > 20 ? _t("Hediyeyi geri çevirmek ayıp olur, hünkârım.") : _t("Defterim açık, vicdanım rahat."));
  const k = ["reaya", "esnaf", "ulema", "asker", "saray"].find(k => Math.abs(x - YER[k][0]) < (ARD(k) ? 38 : 50) && y > YER[k][1] - (ARD(k) ? 62 : 66) && y < YER[k][1] + (ARD(k) ? 6 : 24)); if (k) { const h = HAL(A.k[k]); return de(clamp(YER[k][0], 88, 312), YER[k][1] - (ARD(k) ? 64 : 70), LAF[k][h]()); }
  if (Math.abs(x - TER[0]) < 54 && y > 160 && y < 276) { U.at.terazi = performance.now(); sound("coin"); return de(200, 160, adlWord(A.v) + "."); }
  if (Math.hypot(x - CAN[0], y - CAN[1]) < 26) return can(g, U.m.ac); if (y > 170) sound("step");
}

// ============================================================ sağ taraf
const YUZ = {}; const kadiYuz = e => { if (YUZ[e]) return YUZ[e]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72); q.addColorStop(0, "#c8a45a"); q.addColorStop(1, "#4a2418"); x.fillStyle = q; x.fillRect(0, 0, 112, 112); drawTalker(x, 56, 63 + 186 * 0.605, 186, "sen", { t: 0.4, expr: e, look: { full: true, age: 60, skin: "#dcae8c", robe: "#1f2f4a", trim: "#e3c06a", inner: "#f0e6d0", hat: "orfi", beard: "#e8e4dc", beardLen: 1.1, plume: null } }); return (YUZ[e] = c.toDataURL("image/jpeg", 0.92)); };
export function halkSayfa(g) {
  const A = ensureAdl(g), v = Math.round(A.v), hz = canConvene(g), wait = Math.max(0, A.next - monthIdx(g)), il = ihsanLock(g), tl = teftisLock(g), ru = Math.round(g.court.rusvet || 0), en = LAYERS.map(q => [q, A.k[q[0]]]).sort((a, b) => a[1] - b[1])[0];
  return `<div class="im al hs"><div class="im-l"><canvas id="hs-cv" aria-label="${esc(_t("Adalet Meydanı"))}"></canvas></div><div class="im-r">
    <div class="al-k" data-bl="${esc(_t("Dava"))}" data-bi="terazi"><div class="am-k"><img src="${kadiYuz(v >= 60 ? "mutlu" : v >= 40 ? "sakin" : "endiseli")}" alt=""><div><b class="al-b">${esc(adlWord(v))}</b><p class="cz-r">${esc(hz ? wait ? _t("Çanın ipini çek, divan toplansın.") : _t("Davacılar kapıda bekliyor.") : _t("Divan bu ay toplandı."))}</p></div></div><div class="al-ds"><button type="button" class="al-d${hz ? " ana" : ""}" data-rw="mezalim"${hz ? "" : " disabled"}>${simgeSvg("terazi")}<b>${esc(_t("Divanı topla"))}</b></button><button type="button" class="al-d" data-rw="hk-ver" data-arg="konus"${halkLock(g) ? ` disabled title="${esc(halkLock(g))}"` : ""}>${simgeSvg("konus")}<b>${esc(_t("Halka konuş"))}</b></button><button type="button" class="al-d ey-df" data-rw="halk-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
    <div class="al-k" data-bl="${esc(_t("Kese dağıt"))}" data-bi="kese"><div class="ey-s">${simgeSvg("kese")}<span>${esc(il || (A.k[en[0][0]] < 50 ? _t`En dertli: ${en[0][1]}` : _t("Keseyi bir topluluğa sürükle")))}</span><u>${sayi(ihsanCost(g))}</u></div>${LAYERS.map(([k, n, d, col]) => { const x = Math.round(A.k[k]); return `<div class="hs-r${x < 25 ? " kot" : ""}" title="${esc(d)}">${simgeSvg(SIM[k])}<span>${esc(n)}</span><i style="--k:${x}%;--r:${x < 25 ? "#e0563c" : col}"></i><button type="button" data-rw="hk-ver" data-arg="${k}" aria-label="${esc(_t`Kese ver: ${n}`)}"${il ? " disabled" : ""}>${simgeSvg("kese")}</button></div>`; }).join("")}</div>
    <div class="al-k" data-bl="${esc(_t("Dava"))}" data-bi="goz"><div class="al-o${ru > 50 ? " kirik" : ""}">${simgeSvg("goz")}<span>${esc(_t("Rüşvet"))}</span><i style="--k:${ru}%"></i></div><div class="al-ds"><button type="button" class="al-d${ru > 40 && !tl ? " ana" : ""}" data-rw="hk-ver" data-arg="kadi" title="${esc(tl || _t("Rüşvet alan kadılar görevden alınır: rüşvet düşer, köylü sevinir; onları kayıran saray çevresi bozulur. Yılda bir kez."))}"${tl ? " disabled" : ""}>${simgeSvg("fener")}<b>${esc(_t("Müfettiş gönder"))}</b><u>${sayi(teftisCost(g))}</u></button></div></div>
    ${A.log.length ? `<div class="al-k" data-bl="${esc(_t("Hükümler"))}" data-bi="kitap"><b class="al-b">${esc(_t("Son hükümler"))}</b>${A.log.slice(0, 3).map(e => `<div class="ey-s">${simgeSvg("terazi")}<span>${esc(e.t)}</span><u class="${e.known ? e.d > 0 ? "hs-i" : "hs-k" : ""}">${e.known ? (e.d > 0 ? "+" : "−") + Math.abs(e.d) : "?"}</u></div>`).join("")}</div>` : ""}
  </div></div>`;
}
export const halkTut = () => !!(U.el && U.el.mov) || !!U.cal;
export const halkBirak = () => { U.el = null; U.soz = null; };
export const halkOldu = k => { U.at[k === "kadi" ? "fener" : k] = performance.now(); const [x, y] = k === "kadi" ? KADI : YER[k]; if (document.getElementById("hs-cv")) k === "kadi" ? de(x - 20, y - 46, _t("Aman hünkârım! Sayalım, eksiksiz verelim!")) : de(clamp(x, 88, 312), y - (ARD(k) ? 64 : 70), _t("Padişahım çok yaşa!")); };
window.__hs = { U, YER, KADI, IP, ESYA };
