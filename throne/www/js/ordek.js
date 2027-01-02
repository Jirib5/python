// Ordular ekranının yardımcıları (2.77): kenarda komutan portreleri, haber şeridi, küçük harita ve pusula, şehir arama, kazanma ihtimali.
// Kural harita88.js'te; burada yalnız çizim ve dokunma vardır. X: ordular.js'in verdiği işler { O, sx, sec, git, hedefAc, panel }
import { _t } from "./i18n.js";
import { sound } from "./audio.js";
import { simgeSvg } from "./simge.js";
import { PROV, PIDS, COUNTRIES } from "./world.js";
import { atWar, pasha, fmtN } from "./realm.js";
import { kfmt } from "./worldmap.js";
import { ayYaz } from "./imar.js";
import { drawTalker } from "./talker.js";
import { yuzde } from "./i18n.js";
import { PASHA_LOOK } from "./court.js";
import { haberler, ihtimal, ehven, bilinir, eskiyalar, eskAd, ganimet } from "./harita88.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const E = { X: null, h: {}, ara: false, yuz: new Map() };
const q = s => E.X.O.kok.querySelector(s);
const sade = s => String(s).toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" }[c]));
const yaz = (s, h) => { const e = q(s); if (E.h[s] !== h) { E.h[s] = h; e.innerHTML = h; return true; } return false; };

export function ekKur(X) {
  E.X = X; E.h = {}; E.ara = false; const k = X.O.kok, d = document.createElement("div"); d.className = "ok-k";
  d.innerHTML = `<div class="ok-por" role="group" aria-label="${esc(_t("Komutanlar"))}"></div><div class="ok-hab" role="status"></div><div class="ok-kose"><button type="button" class="ok-ara-d" data-ek="ara" aria-label="${esc(_t("Şehir ara"))}" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button><div class="ok-mini"><canvas width="264" height="176" role="img" aria-label="${esc(_t("Küçük harita"))}"></canvas><button type="button" class="ok-pus" data-ek="kuzey" aria-label="${esc(_t("Kuzeye dön"))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#2a0a13" stroke="#d8a748" stroke-width="2"/><g><path d="M20 5l5 15h-10z" fill="#e0523a"/><path d="M20 35l5-15h-10z" fill="#f6dd96"/></g></svg></button></div></div><div class="ok-ara" hidden><input type="search" maxlength="30" autocomplete="off" enterkeyhint="search" placeholder="${esc(_t("Şehir ara"))}" aria-label="${esc(_t("Şehir ara"))}"><div class="ok-bul" role="listbox"></div></div>`;
  k.append(...d.children); const sg = { signal: X.O.ac.signal };
  k.addEventListener("click", e => { const b = e.target.closest("[data-ek]"); if (!b) return; e.stopPropagation(); sound("click"); is(b.dataset.ek, b.dataset.arg); }, sg);
  const c = q(".ok-mini canvas"); c.addEventListener("click", e => { const r = c.getBoundingClientRect(); X.git((e.clientX - r.left) / r.width * 160 - 80, (e.clientY - r.top) / r.height * 139.1 - 69.55); }, sg);
  const i = q(".ok-ara input"); i.addEventListener("input", bul, sg); i.addEventListener("keydown", e => { if (e.key === "Enter") { const b = q(".ok-bul button"); if (b) b.click(); } else if (e.key === "Escape") { e.stopPropagation(); araKapat(); } }, sg);
}
function araKapat() { E.ara = false; q(".ok-ara").hidden = true; q(".ok-ara-d").setAttribute("aria-expanded", "false"); q(".ok-ara input").value = ""; }
function bul() {
  const g = E.X.O.g, v = sade(q(".ok-ara input").value.trim()), L = PIDS.filter(p => bilinir(g, p) && (!v ? g.owner[p] === g.player && PROV[p].inc > 9 : sade(PROV[p].name).includes(v))).sort((a, b) => (v ? sade(PROV[b].name).startsWith(v) - sade(PROV[a].name).startsWith(v) : 0) || PROV[b].inc - PROV[a].inc).slice(0, 6);
  q(".ok-bul").innerHTML = L.map(p => `<button type="button" role="option" data-ek="sehir" data-arg="${p}"><i style="background:${(COUNTRIES[g.owner[p]] || COUNTRIES.reb).col}"></i>${esc(PROV[p].name)}</button>`).join("") || `<p>${esc(_t("Böyle bir şehir bilinmiyor."))}</p>`;
}
function is(k, arg) {
  const X = E.X;
  if (k === "ara") { if (E.ara) return araKapat(); E.ara = true; q(".ok-ara").hidden = false; q(".ok-ara-d").setAttribute("aria-expanded", "true"); bul(); q(".ok-ara input").focus({ preventScroll: true }); return; }
  if (k === "sehir") { araKapat(); return X.sec({ p: arg }, true); }
  if (k === "kuzey") return X.kuzey();
  if (k === "ordu") { const a = X.O.g.armies.find(x => x.id === +arg); if (a) { X.sec({ p: a.p }, true); X.O.tik = new Set([a.id]); X.panel(); } return; }
  if (k === "ehven") { const h = ehven(X.O.g); if (h) { const a = X.O.g.armies.find(x => x.id === h.id); X.sec({ p: a.p }); X.hedefAc([a.id], h.p); } return; }
  if (k === "haber") return X.sec({ p: arg }, true);
}

// ---- portreler: sefere komuta eden paşalar, yoksa en kalabalık ordular
function yuz(id, cv) {
  let u = E.yuz.get(id); if (!u) { u = document.createElement("canvas"); u.width = u.height = 112; const c = u.getContext("2d"), z = c.createRadialGradient(56, 40, 4, 56, 56, 80); z.addColorStop(0, "#3f8f88"); z.addColorStop(1, "#123f3d"); c.fillStyle = z; c.fillRect(0, 0, 112, 112); drawTalker(c, 56, 112 * 2.05, 112 * 2.6, "sen", { t: 1.2, look: PASHA_LOOK(id) }); E.yuz.set(id, u); }
  cv.getContext("2d").drawImage(u, 0, 0);
}
function portre() {
  const O = E.X.O, g = O.g, L = g.armies.filter(a => a.o === g.player && !a.ship).sort((a, b) => !!b.gen - !!a.gen || b.n - a.n).slice(0, 4), komutan = a => a.gen && (a.gen === "sultan" || pasha(g, a.gen)) ? a.gen : "";
  const h = L.map(a => { const k = komutan(a), yol = a.path.length, kus = g.siege[a.p] && g.siege[a.p].by === g.player, hal = kus ? _t("Kuşatıyor") : yol ? _t("Yolda") : _t("Bekliyor"); return `<button type="button" class="ok-p${O.sec && O.sec.p === a.p && O.tik.has(a.id) ? " on" : ""}" data-ek="ordu" data-arg="${a.id}" aria-label="${esc(PROV[a.p].name)}, ${esc(hal)}, ${fmtN(a.n)}">${k ? `<canvas width="112" height="112" data-k="${k}"></canvas>` : `<span>${simgeSvg("kilic")}</span>`}<i class="${kus ? "k" : yol ? "y" : ""}">${simgeSvg(kus ? "kilic" : yol ? "ayak" : "kalkan")}</i><b>${kfmt(a.n)}</b></button>`; }).join("");
  if (yaz(".ok-por", h)) q(".ok-por").querySelectorAll("canvas").forEach(c => yuz(c.dataset.k, c));
}

// ---- haber şeridi: en çok iki haber, dokununca oraya gider
function haber() {
  const g = E.X.O.g, ad = c => (COUNTRIES[c] || COUNTRIES.reb).short, S = { kusatma: ["kilic", "k", h => _t`${PROV[h.p].name} kuşatma altında`], dusman: ["ayak", "k", h => _t`${ad(h.ulke)} ordusu ${PROV[h.p].name} üstüne yürüyor: ${ayYaz(h.ay)}`], eskiya: ["goz", "s", h => _t`${PROV[h.p].name} yakınında eşkıya: ${fmtN(h.n)}`], "esk+": ["yildiz", "i", h => _t`${PROV[h.p].name}: eşkıya dağıldı, +${h.v} bin altın`], "esk-": ["kilic", "k", h => _t`${PROV[h.p].name}: eşkıya dayandı`], kesif: ["goz", "i", h => _t`Keşif kolu döndü: ${h.v} yeni şehir`] };
  yaz(".ok-hab", haberler(g).slice(0, 2).map(h => { const [ic, c, f] = S[h.k]; return `<button type="button" class="${c}" data-ek="haber" data-arg="${h.p}">${simgeSvg(ic)}<span>${esc(f(h))}</span></button>`; }).join(""));
}

// ---- küçük harita: sahip boyalı zemin, kendi orduların, düşman, eşkıya ve görüş çerçevesi
function mini() {
  const O = E.X.O, s = O.s, c = q(".ok-mini canvas"); if (!s || !s.boya || !c.clientWidth) return; const x = c.getContext("2d"), W = c.width, H = c.height, g = O.g, nx = X => (X + 80) / 160 * W, ny = Z => (Z + 69.55) / 139.1 * H;
  x.fillStyle = "#14585a"; x.fillRect(0, 0, W, H); x.drawImage(s.boya, 0, 0, W, H);
  x.fillStyle = "#e9dfc6d8"; for (const p of PIDS) if (!bilinir(g, p)) { const [a, b] = E.X.sx(p); x.beginPath(); x.ellipse(nx(a), ny(b), 11, 9, 0, 0, 7); x.fill(); }
  for (const y of O.tas) { const b = y.o === g.player; if (!b && (!atWar(g, g.player, y.o) || !bilinir(g, y.p))) continue; x.fillStyle = b ? "#ffe07a" : "#ff4a2a"; x.strokeStyle = "#2a0a13"; x.lineWidth = 1.5; x.beginPath(); x.arc(nx(y.x), ny(y.z), b ? 4.5 : 3.8, 0, 7); x.fill(); x.stroke(); }
  for (const e of eskiyalar(g)) { const [a, b] = E.X.sx(e.p); x.fillStyle = "#1c1210"; x.fillRect(nx(a) - 3.5, ny(b) - 3.5, 7, 7); }
  const v = s.s.hd, w = v.uzak * 0.62, h = w * s.s.h / Math.max(1, s.s.w) * 1.25; x.save(); x.translate(nx(v.x), ny(v.z)); x.rotate(-(v.yon || 0)); x.strokeStyle = "#fff6d8"; x.lineWidth = 2.5; x.strokeRect(-w / 160 * W, -h / 139.1 * H, w * 2 / 160 * W, h * 2 / 139.1 * H); x.restore();
  q(".ok-pus g").style.transform = `rotate(${((v.yon || 0) * 180 / Math.PI).toFixed(1)}deg)`;
}
export function ekTazele() { if (!E.X) return; portre(); haber(); }
export function ekKare() { if (E.X) { mini(); portre(); } }
export function ekKapat() { E.X = null; E.h = {}; }

// ---- kazanma ihtimali çubuğu (hedef kartında)
export function ihtimalHtml(g, L, p) {
  const r = ihtimal(g, L, p); if (r.t === "yol") return ""; const y = r.k == null ? null : Math.round(r.k * 100), c = y == null ? "" : y >= 65 ? "i" : y >= 40 ? "o" : "k";
  return `<div class="ok-iht ${c}">${y == null ? "" : `<div><span>${simgeSvg("kilic")}${esc(_t("Kazanma ihtimali"))}</span><b>${yuzde(y)}</b><i style="--d:${y}%"></i></div>`}${r.t === "kusatma" ? `<small>${simgeSvg("kalkan")}${esc(r.ay == null ? _t("Kuşatma için en az bin asker gerekir.") : r.ay > 24 ? _t("Bu orduyla kale çok zor düşer.") : _t`Kuşatma yaklaşık ${ayYaz(r.ay)}`)}</small>` : ""}</div>`;
}
export function ehvenHtml(g) { const h = ehven(g); return h ? `<button type="button" class="ok-ehv" data-ek="ehven">${simgeSvg("yildiz")}<span><small>${esc(_t("En kolay sınır şehri"))}</small><b>${esc(PROV[h.p].name)}</b></span><em>${yuzde(Math.round(h.k * 100))}</em></button>` : ""; }
export function eskiyaHtml(g, p) { const e = eskiyalar(g).find(x => x.p === p); return e ? `<div class="ok-esk">${simgeSvg("goz")}<span><b>${esc(eskAd(e))}</b><small>${fmtN(e.n)} · ${esc(_t("Ganimet"))} ${ganimet(e)}</small></span></div>` : ""; }
