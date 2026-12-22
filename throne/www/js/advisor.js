// Danışmanın tek cümlesi (1.15): uzun öğütler yerine ilgili paşanın yüzü ve tek satır.
// Yalnız padişahlıkta, sarayda; her ay bir kez bakılır, aynı öğüt üç ay içinde tekrarlanmaz.
import { _t } from "./i18n.js";
import { REALM_TEST } from "./realmui.js";
import { income, upkeep, fleetTotal } from "./realm.js";
import { drawTalker } from "./talker.js";
import { cruiseSeason } from "./padisah.js";
import { PASHA_LOOK, whoName } from "./court.js";

const YER = { hazine: "finance", nizam: "halk", ocak: "ocak", isyan: "eyalet", donanma: "fleet", bolluk: "hassa" };   // dokununca açılan pencere
const said = {};
let lastM = null, box = null, hideT = 0;
const LOOK = { defterdar: { full: true, age: 52, skin: "#e6bc98", robe: "#2e4a5a", trim: "#d8c080", inner: "#efe4cc", hat: "kavuk", top: "#f4ede0", beard: "#6a6058", beardLen: 0.45, fur: "#5a4a3a" } };
const lookOf = who => LOOK[who] || PASHA_LOOK(who === "agha" ? "yeniceri" : who);
function tips(G) {
  const k = G.c.osm, C = G.court, out = [];
  const net = income(G, "osm") - upkeep(G, "osm");
  if (net < 0 && k.gold > 0) { const n = Math.max(1, Math.floor(k.gold / -net)); if (n <= 6) out.push(["hazine", "defterdar", _t("Defterdar"), n === 1 ? _t("Hazine bir ay daha zor dayanır, padişahım.") : _t`Hazine ${n} ay daha dayanır, padişahım.`, "endiseli"]); }
  if (C && C.nizam < 35) out.push(["nizam", C.sadr, null, _t("Nizam sarsılıyor, padişahım. Halk adalet bekliyor."), "endiseli"]);
  if (C && C.disiplin < 35) out.push(["ocak", "agha", _t("Yeniçeri ağası"), _t("Kışlada homurtu var, padişahım."), "supheli"]);
  if (k.unrest > 0.25) out.push(["isyan", C && C.sadr, null, _t("Taşrada huzursuzluk büyüyor."), "endiseli"]);
  if (C && C.kaptan && fleetTotal(G, "osm") >= 60 && cruiseSeason(G) && !(C.pad && C.pad.cruise) && !(k.wars && k.wars.length)) out.push(["donanma", C.kaptan, null, _t("Donanma hazır, emrini bekliyoruz."), "gururlu"]);
  if (net > 0 && k.gold > income(G, "osm") * 12) out.push(["bolluk", "defterdar", _t("Defterdar"), _t("Hazine dolu. Bir vakıf ya da sefer düşünebilirsin."), "mutlu"]);
  return out;
}
function show(G, [key, who, label, line, expr]) {
  if (!box) {
    box = document.createElement("div"); box.id = "advisor"; box.setAttribute("role", "status");
    box.innerHTML = `<canvas width="64" height="64"></canvas><div><b></b><span></span></div><em aria-hidden="true">›</em>`;
    box.addEventListener("click", () => { box.classList.remove("in"); const md = document.getElementById("modal"); if (box.dataset.act && md.hidden && REALM_TEST.G && !REALM_TEST.courtActive()) REALM_TEST.act(box.dataset.act); });
    document.body.appendChild(box);
  }
  box.dataset.act = YER[key] || "";
  const name = label || (who && whoName(G, who)) || "";
  box.querySelector("b").textContent = name;
  box.querySelector("span").textContent = line;
  const cv = box.querySelector("canvas"), ctx = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = 64 * dpr; cv.height = 64 * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, "#4a1420"); g.addColorStop(1, "#1d0609"); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  drawTalker(ctx, 32, 136, 168, "sen", { t: 1, expr, look: lookOf(who) });
  box.classList.remove("in"); void box.offsetWidth; box.classList.add("in");
  clearTimeout(hideT); hideT = setTimeout(() => box.classList.remove("in"), 7000);
  said[key] = G.y * 12 + G.m;
}
setInterval(() => {
  const G = REALM_TEST.G;
  if (!G || G.over || G.player !== "osm" || !G.c || !G.c.osm) { lastM = null; return; }
  const m = G.y * 12 + G.m;
  if (lastM == null) { lastM = m; return; }
  if (m === lastM) return;
  const realm = document.getElementById("realm"), court = document.getElementById("rw-court"), md = document.getElementById("modal"), co = document.getElementById("callout");
  if (!realm || realm.hidden || !realm.classList.contains("rw-palace")) { lastM = m; return; }
  if ((court && !court.hidden) || (md && !md.hidden) || (co && !co.hidden)) return;   // sahne bitince söyler
  lastM = m;
  const t = tips(G).find(x => said[x[0]] == null || m - said[x[0]] >= 3);
  if (t) show(G, t);
}, 500);
