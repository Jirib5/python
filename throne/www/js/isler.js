// Divan (2.63): padişahın bütün özelliklerinin tek kapısı. Menü yok: altı adam durur, birine dokununca öne çıkar, tek cümleyle ne gerektiğini söyler; önerisi büyük, öteki işleri küçük durur.
//  Bir özellik yalnız burada, bir kez durur: Devlet, Ordu, İmar, Aile, Görevler sekmeleri ve sayfa altı şeritleri kalktı. Bakılmış işler: g.court.gz = { komut: 1 }.
//  Yeni özellik eklerken kişinin L listesine bir satır yaz: [komut, simge, ad, tek cümle, değer(g), dert(g) → söz ya da false]. Bir kişide beşten çok iş olmasın.
import { tarafAcikMi, yanSay, sozLock, SIRA } from "./taraf.js";
import { _t } from "./i18n.js";
import { esc, num1 } from "./util.js";
import { simgeSvg } from "./simge.js";
import { person } from "./life.js";
import { oval, dusey, isik } from "./mektepsayfa.js";
import { k01, yumusak, azHareket } from "./canli.js";
import { income, upkeep, armyTotal, fleetTotal, fmtN } from "./realm.js";
import { alivePashas } from "./court.js";
import { ajanda } from "./ajanda.js";
import { vekil, acik, otoSoz } from "./vekil.js";
import { hatiraSay } from "./hatira.js";

const me = g => g.c[g.player], net = g => income(g, g.player) - upkeep(g, g.player), ort = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : 50;
const halk = g => ort(Object.values((g.court.adl && g.court.adl.k) || {})), kus = g => alivePashas(g).filter(id => g.court.p[id].sad < 30).length, amb = g => g.court.mev ? g.court.mev.ambar : null;
const vaz = g => ajanda(g).vazife, yurt = g => me(g).wars.length > 0 && !(g.court.pad && g.court.pad.sefer);
const KAPI = [
  { id: "para", ad: () => _t("Defterdar"), ne: () => _t("Para ve ekmek"), kis: { robe: "#2f5a44", sash: "#e0b84c", hat: "kavuk", beard: "#6a5a4a", beardLen: 0.8, item: "" }, soz: () => _t("Hesap defterim açık, hünkârım. Neye bakalım?"), L: [
    ["finance", "kese", () => _t("Hazine"), () => _t("Vergi, gider, borç"), g => fmtN(me(g).gold), g => net(g) < 0 && _t("Hazine eriyor, hünkârım. Giderimiz gelirimizi geçti.")],
    ["mevsim", "basak", () => _t("Ambar"), () => _t("Buğday ve fiyatlar"), g => amb(g) == null ? "" : _t`${num1(amb(g))} ay`, g => amb(g) != null && amb(g) < 5 && _t("Ambar boşalıyor. Kış sert geçerse ekmek yetmez.")],
    ["eyalet", "at", () => _t("Eyaletler"), () => _t("Valiler ve gezi"), null, g => me(g).unrest > 0.25 && _t("Taşra kaynıyor, hünkârım. Bir vali işini yapmıyor.")]] },
  { id: "ordu", ad: () => _t("Yeniçeri ağası"), ne: () => _t("Asker ve gemi"), kis: { robe: "#a8282a", sash: "#e8d8a0", hat: "bork", beard: "#2a1a10", beardLen: 0.3 }, soz: () => _t("Asker emrinizi bekler, hünkârım."), L: [
    ["sefer", "kos", () => _t("Sefer"), () => _t("Orduyu yola çıkar"), null, g => yurt(g) && _t("Savaştayız ama orduya hedef göstermediniz.")],
    ["myarmies", "kilic", () => _t("Ordular"), () => _t("Asker topla ve taşı"), g => fmtN(armyTotal(g, g.player))],
    ["fleet", "gemi", () => _t("Donanma"), () => _t("Gemi yap ve onar"), g => fleetTotal(g, g.player)],
    ["tech", "ok", () => _t("Cebehane"), () => _t("Yeni silahlar")],
    ["ocak", "kazan", () => _t("Yeniçeri"), () => _t("Maaş ve talim"), g => Math.round(g.court.disiplin), g => g.court.disiplin < 35 && _t("Ocak homurdanıyor. Kazan devrilmeden gönüllerini alın.")]] },
  { id: "halk", ad: () => _t("Kazasker"), ne: () => _t("Halk ve divan"), kis: { robe: "#2c4a7a", sash: "#e8e0cc", hat: "sarik", beard: "#e4e0d8", beardLen: 1 }, soz: () => _t("Davaların çoğunu kadılar gördü. Dilerseniz birine siz bakın."), L: [
    ["halk", "terazi", () => _t("Halk"), () => _t("Davalar ve yardım"), g => Math.round(halk(g)), g => halk(g) < 35 && _t("Halk küskün, hünkârım. Kapıda dilekçe yığıldı.")],
    ["taraf", "tac", () => _t("Tarafını kur"), () => _t("Kim yanında?"), g => tarafAcikMi(g) ? yanSay(g) + "/5" : "", g => tarafAcikMi(g) && SIRA.some(k => !sozLock(g, k)) && _t("Bir güç sizi dinlemeye hazır, hünkârım. Fikrini değiştirmeden karşısına geçin.")],
    ["court", "divan", () => _t("Divan"), () => _t("Vezirler ve kanunlar"), null, g => kus(g) > 0 && _t("Vezirlerden biri size küskün. Küskün vezir tehlikelidir.")],
    ["enderun", "kitap", () => _t("Enderun"), () => _t("Genç yetiştir")]] },
  { id: "yapi", ad: () => _t("Mimarbaşı"), ne: () => _t("Şehir ve yapılar"), kis: { robe: "#8a5a24", sash: "#f0e0b8", hat: "sarik", beard: "#b8b2a6", beardLen: 0.7 }, soz: () => _t("Taş hazır, usta hazır. Ne kuralım, hünkârım?"), L: [
    ["s-imar", "cekic", () => _t("Şehir"), () => _t("Ev, dükkân ve yol kur")],
    ["hassa", "cami", () => _t("Yapılar"), () => _t("Cami, köprü, saray"), g => (g.court.pad && g.court.pad.work.length) || "", g => !!(g.court.pad && g.court.pad.work.some(w => w.stall)) && _t("Bir inşaat durdu. Ustalar para bekliyor.")],
    ["kazi", "kapi", () => _t("Büyük kazılar"), () => _t("Kanal ve köprü")],
    ["kul", "tac", () => _t("Külliyen"), () => _t("Adına cami ve çarşı")]] },
  { id: "dunya", ad: () => _t("Reisülküttab"), ne: () => _t("Dünya ve casuslar"), kis: { robe: "#4a2f66", sash: "#d8c080", hat: "kavuk", beard: "#3a2a1a", beardLen: 0.5 }, soz: () => _t("Dünyanın dört ucundan mektup var, hünkârım."), L: [
    ["rels", "harita", () => _t("Dış ilişkiler"), () => _t("Savaş ve barış"), g => me(g).wars.length || ""],
    ["elci", "mektup", () => _t("Elçiler"), () => _t("Hediye ve şenlik")],
    ["ist", "goz", () => _t("Casuslar"), () => _t("Sırlar ve ticaret yolu")]] },
  { id: "sen", ad: () => _t("Harem ağası"), ne: () => _t("Ailen ve anıların"), kis: { robe: "#c9a24a", sash: "#7a1f2b", hat: "kulah", hatColor: "#f0e8d4", beard: "" }, soz: () => _t("Aileniz sizi sordu, hünkârım."), L: [
    ["s-harem", "lale", () => _t("Aile"), () => _t("Eşin, annen, çocukların"), null, g => !!(g.court.harem && g.court.harem.huzur < 30) && _t("Haremde huzur kaçtı. Yüzünüzü görmek isterler.")],
    ["s-gorev", "onay", () => _t("Vazifeler"), () => _t("Bu yılın hedefleri"), g => vaz(g).filter(x => x.ok).length + "/" + vaz(g).length],
    ["chron", "kalem", () => _t("Vakayiname"), () => _t("Saltanatın defteri")],
    ["hatira", "sandik", () => _t("Hatıra sandığı"), () => _t("Oyunları yeniden oyna"), g => hatiraSay(g).join("/")]] },
];
const SAYFA = { hazine: "para", ambar: "para", eyalet: "para", otag: "ordu", tersane: "ordu", tophane: "ordu", ocak: "ordu", ordu: "ordu", halk: "halk", divan: "halk", taraf: "halk", enderun: "halk", devlet: "para", imar: "yapi", eser: "yapi", kazi: "yapi", kul: "yapi", arz: "dunya", elci: "dunya", ist: "dunya", harem: "sen", gorev: "sen", vaka: "sen" };
const ES = { ambar: "mevsim", "court-tam": "court", "ocak-tam": "ocak", "halk-tam": "halk", "finance-tam": "finance" };
let kapi = "", kapiAt = -9;   // önde duran kişi; boşsa altısı birden

const L = g => KAPI.map(k => ({ ...k, L: g.court.sehzade ? k.L : k.L.filter(x => x[0] !== "s-harem") }));
const hepsi = g => L(g).flatMap(k => k.L), dert = (k, g) => k.L.find(x => x[5] && x[5](g));
export const kapiSec = id => { kapi = KAPI.some(k => k.id === id) ? id : ""; kapiAt = performance.now() / 1000; };
export const kapiBul = s => { if (SAYFA[s]) kapi = SAYFA[s]; else if (s !== "isler") kapi = ""; };
export const islerSayfasi = s => s === "isler" || !!SAYFA[s];
export function isGor(g, ad) { const a = ES[ad] || ad; if (hepsi(g).some(x => x[0] === a)) (g.court.gz = g.court.gz || {})[a] = 1; }
export const islerUyari = g => !!vekil(g).yeni || KAPI.some(k => acik(g, k.id) && dert(k, g));
export const yeniKisi = g => { const k = KAPI.find(x => x.id === vekil(g).yeni); return k ? { id: k.id, ad: k.ad(), ne: k.ne() } : null; };

// yerler: resmin yüzdesi. Yatayda yan yana altı kişi, dikte iki sıra
const YAT = [[9.5, 90], [25.7, 93], [41.9, 90], [58.1, 90], [74.3, 93], [90.5, 90]], DIK = [[18, 50], [50, 52], [82, 50], [18, 93], [50, 95], [82, 93]];
export function islerHtml(g) {
  const Z = g.court.gz || {}, K = L(g), k = K.find(x => x.id === kapi);
  if (!k) return `<div class="isl"><canvas id="isl-cv" aria-hidden="true"></canvas><h2>${esc(_t("Kiminle konuşacaksın?"))}</h2>${K.map((x, i) => `<button type="button" class="isl-p${!acik(g, x.id) ? " yok" : dert(x, g) ? " dert" : ""}" style="--x:${YAT[i][0]}%;--dx:${DIK[i][0]}%;--dy:${DIK[i][1]}%" data-rw="isl-kapi" data-arg="${x.id}"><b>${esc(x.ad())}</b><small>${esc(acik(g, x.id) ? x.ne() : _t("Çağır"))}</small></button>`).join("")}</div>`;
  // öneri: önce dert, sonra hiç bakılmamış iş, yoksa ilk iş
  const E = vekil(g), d = dert(k, g), yeni = k.L.find(x => !Z[x[0]]), o = d || yeni || k.L[0], soz = d ? d[5](g) : yeni && E.hep[k.id] && k.L.some(x => Z[x[0]]) ? _t`Şuna daha hiç bakmadınız, hünkârım: ${yeni[2]()}.` : k.soz();
  const gor = E.hep[k.id] ? k.L : k.L.filter(x => x === o || x === yeni || Z[x[0]] || (x[5] && x[5](g)));   // özellikler sırayla: bakılanlar, bir yeni, bir de derdi olan
  const dug = x => { const v = x[4] ? x[4](g) : ""; return `<button type="button" class="isl-d${x === o ? " on" : ""}${x[5] && x[5](g) ? " uyar" : ""}" data-rw="${x[0]}"><i>${simgeSvg(x[1])}</i><span><b>${esc(x[2]())}</b><small>${esc(x[3]())}</small></span>${v !== "" && v != null ? `<u>${esc(String(v))}</u>` : ""}</button>`; };
  return `<div class="isl on"><canvas id="isl-cv" aria-hidden="true"></canvas><button type="button" class="isl-g" data-rw="isl-kapi" data-arg="">${simgeSvg("geri")}<span>${esc(_t("Ötekiler"))}</span></button><div class="isl-s"><p><b>${esc(k.ad())}</b>${esc(soz)}</p>${dug(o)}<div class="isl-l">${gor.filter(x => x !== o).map(dug).join("")}${gor.length < k.L.length ? `<button type="button" class="isl-d az" data-rw="isl-hep" data-arg="${k.id}"><span><b>${esc(_t("Öteki işlerin"))}</b></span><u>+${k.L.length - gor.length}</u></button>` : ""}</div><button type="button" class="isl-o" role="switch" aria-checked="${!!E.oto[k.id]}" data-rw="isl-oto" data-arg="${k.id}"><i></i><span><b>${esc(_t("Küçük işleri sen hallet"))}</b><small>${esc(otoSoz(g, k.id))}</small></span></button></div></div>`;
}

// ---------- resim: kubbeli divan odası; seçilen kişi öne yürür, ötekiler karanlıkta kalır
export function islerCiz(c, w, h, t, g) {
  const dik = h > w, P = dik ? DIK : YAT, u = yumusak(k01((performance.now() / 1000 - kapiAt) / (azHareket() ? 0.01 : 0.45))), si = KAPI.findIndex(k => k.id === kapi), zy = h * (dik ? 0.34 : 0.62);
  c.fillStyle = dusey(c, ["#241018", "#5a2430", "#7a3a38"], 0, zy); c.fillRect(0, 0, w, zy); c.fillStyle = dusey(c, ["#7a2030", "#3a0f1a"], zy, h); c.fillRect(0, zy, w, h - zy);
  const n = dik ? 3 : 5, a = w / n; for (let i = 0; i < n; i++) { const x = a * (i + 0.5), r = a * 0.36, ty = zy - h * 0.03; c.fillStyle = i % 2 ? "#2c5668" : "#17233f"; c.beginPath(); c.moveTo(x - r, ty); c.lineTo(x - r, ty - h * 0.2); c.quadraticCurveTo(x - r, ty - h * 0.37, x, ty - h * 0.46); c.quadraticCurveTo(x + r, ty - h * 0.37, x + r, ty - h * 0.2); c.lineTo(x + r, ty); c.fill(); c.strokeStyle = "#c9a24a"; c.lineWidth = 2.5; c.stroke();
    if (i % 2) { for (let q = 0; q < 12; q++) { const X = x - r * 0.72 + (q % 4) * r * 0.48, Y = ty - h * 0.05 - Math.floor(q / 4) * h * 0.075; oval(c, "#d8e4dc", X, Y, r * 0.13); oval(c, "#b0322e", X, Y, r * 0.06); } } else for (let q = 0; q < 5; q++) oval(c, "#f4f0da", x - r * 0.6 + ((q * 37) % 100) / 100 * r * 1.2, ty - h * 0.08 - ((q * 53) % 100) / 100 * h * 0.24, 1 + 0.5 * Math.sin(t * 2 + q)); }
  c.fillStyle = "#c9a24a"; c.fillRect(0, zy - 3, w, 4); for (let i = 1; i < 6; i++) { c.fillStyle = `rgba(240,200,120,${0.05 + i * 0.02})`; c.fillRect(0, zy + (h - zy) * (i / 6) ** 1.6, w, 2); }
  for (const x of [w * 0.5]) { isik(c, x, h * 0.05, Math.min(w, h) * 0.9, "255,200,120", 0.24 + 0.02 * Math.sin(t * 5)); }
  const H0 = dik ? h * 0.27 : Math.min(h * 0.56, w * 0.27), sec = si >= 0 ? u : 1 - u, L0 = KAPI.map((k, i) => i).sort((x, y) => (x === si) - (y === si) || P[x][1] - P[y][1]);
  for (const i of L0) {
    const k = KAPI[i], b = i === si, q = b ? sec : 0, tx = w * (dik ? 0.5 : 0.19), x = w * P[i][0] / 100 * (1 - q) + tx * q, by = h * (dik ? P[i][1] - 7 : P[i][1] - 13) / 100, y = by * (1 - q) + h * (dik ? 0.445 : 1.12) * q, H = H0 * (1 - q) + (dik ? h * 0.38 : h * 0.98) * q;
    if (si >= 0 && !b) { c.globalAlpha = Math.max(0, 1 - sec * 1.25); if (c.globalAlpha <= 0) { c.globalAlpha = 1; continue; } }
    const yok = si < 0 && !acik(g, k.id); if (yok) c.globalAlpha = 0.34;
    oval(c, "rgba(0,0,0,.35)", x, y, H * 0.22, H * 0.045); person(c, x, y, H, { t: t + i * 1.7, act: b && q > 0.05 && q < 0.95 ? "walk" : b ? "talk" : "stand", dir: P[i][0] > 50 && !b ? -1 : 1, seed: i * 5 + 3, ...k.kis }); c.globalAlpha = 1;
    if (si < 0 && !yok && (dert(k, g) || vekil(g).yeni === k.id)) { const Y = y - H * 1.12 + (azHareket() ? 0 : Math.sin(t * 3 + i) * 3), r = Math.max(9, H * 0.075); isik(c, x, Y, r * 3, "255,120,70", 0.6); oval(c, "#d8402a", x, Y, r); c.fillStyle = "#fff4dc"; c.font = `800 ${Math.round(r * 1.5)}px Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", x, Y + 1); c.textBaseline = "alphabetic"; }
  }
}
