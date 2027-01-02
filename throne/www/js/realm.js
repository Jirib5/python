// Cihan simülasyonu: aylık tur, ekonomi, ordular, donanmalar, kuşatmalar, diplomasi, yapay zekâ, tarih.
import { silahGuc } from "./atolye.js";
import { _t, DATE_LOC } from "./i18n.js";
import { ek, bas, devlet, sifat, onu, ondalik } from "./ek.js";
import { SECTORS, compliance, BUILDING } from "./devlet.js";
import { WW, WH, P, COUNTRIES, CID, PROV, PIDS, LAND, HOLES, SEA_PTS, EXTRA_LINKS, NO_LINKS, EVENTS, SUCCESSION, START_WARS, START_ALLIES, START_ARMIES, MONTHS_TR } from "./world.js";

export const REALM_KEY = "throne_realm_v1";
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const pxy = id => [PROV[id].x, PROV[id].y];

// ============================================================ coğrafya (bir kez kurulur)
export const GEO = { ready: false, mask: null, mw: 0, mh: 0, adj: {}, seaN: [], seaAdj: [], portNode: {}, isPort: {} };
const MS = 4;   // maske ölçeği (dünya birimi / piksel)
export function landAt(x, y) {
  const i = Math.floor(x / MS), j = Math.floor(y / MS);
  if (i < 0 || j < 0 || i >= GEO.mw || j >= GEO.mh) return false;
  return GEO.mask[j * GEO.mw + i] === 1;
}
export function tracePoly(ctx, poly, s = 1) { ctx.moveTo(poly[0][0] * s, poly[0][1] * s); for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0] * s, poly[i][1] * s); ctx.closePath(); }
function frac(a, b, f, t0 = 0, t1 = 1, n = 24) {
  let k = 0, c = 0;
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; c++; if (f(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) k++; }
  return k / c;
}
export function buildGeo() {
  if (GEO.ready) return;
  const mw = Math.ceil(WW / MS), mh = Math.ceil(WH / MS);
  const cv = document.createElement("canvas"); cv.width = mw; cv.height = mh;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, mw, mh);
  ctx.fillStyle = "#fff"; ctx.beginPath(); tracePoly(ctx, LAND[0], 1 / MS); for (const h of HOLES) tracePoly(ctx, h, 1 / MS); ctx.fill("evenodd");
  ctx.beginPath(); for (let i = 1; i < LAND.length; i++) tracePoly(ctx, LAND[i], 1 / MS); ctx.fill();
  // Cebelitarık boğazı açık kalsın
  ctx.fillStyle = "#000"; ctx.beginPath(); const g1 = P(-5.75, 36.05), g2 = P(-5.45, 35.92); ctx.moveTo(g1[0] / MS - 1, g1[1] / MS); ctx.lineTo(g2[0] / MS + 1, g2[1] / MS); ctx.lineWidth = 2; ctx.strokeStyle = "#000"; ctx.stroke();
  const d = ctx.getImageData(0, 0, mw, mh).data, mask = new Uint8Array(mw * mh);
  for (let i = 0; i < mw * mh; i++) mask[i] = d[i * 4] > 127 ? 1 : 0;
  Object.assign(GEO, { mask, mw, mh });
  // ---- kara komşulukları: Gabriel grafiği + karadan geçiş
  const adj = {}; PIDS.forEach(id => adj[id] = new Set());
  const pts = PIDS.map(pxy);
  for (let i = 0; i < PIDS.length; i++) for (let j = i + 1; j < PIDS.length; j++) {
    const a = pts[i], b = pts[j], dd = dist(a, b);
    if (dd > 240) continue;
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = dd / 2;
    let ok = true;
    for (let k = 0; k < PIDS.length && ok; k++) if (k !== i && k !== j && dist(pts[k], m) < r * 0.98) ok = false;
    if (!ok) continue;
    if (frac(a, b, landAt) < 0.82) continue;
    adj[PIDS[i]].add(PIDS[j]); adj[PIDS[j]].add(PIDS[i]);
  }
  for (const [a, b] of EXTRA_LINKS) { adj[a].add(b); adj[b].add(a); }
  for (const [a, b] of NO_LINKS) { adj[a].delete(b); adj[b].delete(a); }
  for (const id of PIDS) GEO.adj[id] = [...adj[id]];
  // ---- deniz grafiği
  const sea = (x, y) => !landAt(x, y);
  const nodes = SEA_PTS.map(p => ({ x: p[0], y: p[1], port: null }));
  const N0 = nodes.length;
  for (const id of PIDS) if (PROV[id].ports.length) { GEO.portNode[id] = nodes.length; GEO.isPort[id] = true; nodes.push({ x: PROV[id].x, y: PROV[id].y, port: id }); }
  const sadj = nodes.map(() => []);
  const link = (i, j) => { const w = dist([nodes[i].x, nodes[i].y], [nodes[j].x, nodes[j].y]); sadj[i].push([j, w]); sadj[j].push([i, w]); };
  for (let i = 0; i < N0; i++) for (let j = i + 1; j < N0; j++) {
    const a = [nodes[i].x, nodes[i].y], b = [nodes[j].x, nodes[j].y];
    if (dist(a, b) > 300) continue;
    if (frac(a, b, sea, 0.04, 0.96) >= 0.93) link(i, j);
  }
  for (let p = N0; p < nodes.length; p++) {
    const a = [nodes[p].x, nodes[p].y];
    const c = [];
    for (let i = 0; i < N0; i++) { const b = [nodes[i].x, nodes[i].y], dd = dist(a, b); if (dd < 230) c.push([i, dd, frac(a, b, sea, 0.3, 1)]); }
    c.sort((u, v) => u[1] - v[1]);
    let n = 0;
    for (const [i, , f] of c) if (f >= 0.8 && n < 3) { link(p, i); n++; }
    if (!n && c.length) link(p, c[0][0]);
  }
  GEO.seaN = nodes; GEO.seaAdj = sadj;
  GEO.ready = true;
}

// En kısa deniz yolu (düğüm dizisi) ve uzunluğu
export function seaPath(fromPid, toPid) {
  const s = GEO.portNode[fromPid], t = GEO.portNode[toPid];
  if (s == null || t == null) return null;
  const n = GEO.seaN.length, D = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n);
  D[s] = 0;
  for (;;) {
    let u = -1, best = Infinity;
    for (let i = 0; i < n; i++) if (!done[i] && D[i] < best) { best = D[i]; u = i; }
    if (u < 0 || u === t) break;
    done[u] = 1;
    for (const [v, w] of GEO.seaAdj[u]) {
      if (GEO.seaN[v].port && v !== t) continue;      // başka limana uğramadan geç
      if (D[u] + w < D[v]) { D[v] = D[u] + w; prev[v] = u; }
    }
  }
  if (!isFinite(D[t])) return null;
  const path = []; for (let u = t; u >= 0; u = prev[u]) path.unshift(u);
  return { nodes: path, len: D[t] };
}
export const nodeXY = i => [GEO.seaN[i].x, GEO.seaN[i].y];

// Kara yolu: düşman ilinden geçen yol, her düşman şehrinde kuşatma için durur.
export function landPath(G, from, to, who) {
  if (from === to) return [from];
  const prev = { [from]: null }, D = { [from]: 0 }, open = [from];
  while (open.length) {
    open.sort((a, b) => D[a] - D[b]);
    const u = open.shift();
    if (u === to) break;
    for (const v of GEO.adj[u]) {
      const w = dist(pxy(u), pxy(v)) + (hostileTo(G, who, G.owner[v]) ? 60 + G.fort[v] * 40 : 0);   // düşman kaleleri yolu uzatır
      if (D[v] == null || D[u] + w < D[v]) { D[v] = D[u] + w; prev[v] = u; if (!open.includes(v)) open.push(v); }
    }
  }
  if (D[to] == null) return null;
  const path = []; for (let u = to; u != null; u = prev[u]) path.unshift(u);
  return path;
}

// ============================================================ durum
export let G = null;
export const setG = g => { G = g; };
export const C = id => G.c[id];
export const atWar = (G, a, b) => a !== b && !!G.c[a] && G.c[a].wars.includes(b);
export const hostileTo = (G, a, b) => atWar(G, a, b);
export const allied = (G, a, b) => !!G.c[a] && G.c[a].allies.includes(b);
export const dateStr = (g = G) => MONTHS_TR[g.m] + " " + g.y;
export const monthIdx = (g = G) => g.y * 12 + g.m;
const RELIG = { osm: "sunni", kir: "sunni", fas: "sunni", ozb: "sunni", saf: "shia", ing: "prot", isk: "prot", isv: "prot", dan: "prot", fel: "prot", alm: "prot", mos: "orth", reb: "x" };
const relig = c => RELIG[c] || "cath";

export function newRealm(player, o = {}) {
  buildGeo();
  const g = { v: 1, y: 1566, m: 8, player, mode: o.mode || "free", seq: 1, turn: 0, c: {}, owner: {}, fort: {}, siege: {}, armies: [], fleets: [], log: [], evDone: {}, sucDone: {}, tributes: [], ends: [], stats: { won: 0, lost: 0, taken: 0, lostP: 0, navWon: 0 }, sel: null };
  for (const id of CID) {
    const k = COUNTRIES[id];
    g.c[id] = { gold: 0, mp: 0, pres: 0, unrest: 0, unrestT: 0, alive: false, ruler: [...k.ruler], wars: [], allies: [], rel: {}, truce: {}, warStart: {} };
  }
  for (const id of PIDS) { g.owner[id] = PROV[id].owner; g.fort[id] = PROV[id].fort; g.c[PROV[id].owner].alive = true; }
  for (const id of CID) {
    const c = g.c[id]; if (!c.alive) continue;
    const inc = incomeBase(g, id);
    c.gold = Math.round(inc * 6); c.mp = Math.round(inc * 500);
    for (const j of CID) c.rel[j] = 0;
  }
  for (const a of CID) for (const b of CID) if (a !== b) {
    const ra = relig(a), rb = relig(b);
    g.c[a].rel[b] = ra === rb ? 10 : (ra === "sunni" && rb === "shia") || (rb === "sunni" && ra === "shia") ? -35 : ((ra === "sunni" || ra === "shia") !== (rb === "sunni" || rb === "shia")) ? -20 : -8;
  }
  for (const [a, b] of START_WARS) declare(g, a, b, true);
  for (const [a, b] of START_ALLIES) ally(g, a, b);
  for (const id of CID) {
    for (const [p, n] of START_ARMIES[id] || []) addArmy(g, id, p, n);
    for (const [p, n] of START_ARMIES[id + "F"] || []) addFleet(g, id, p, n);
  }
  if (o.mode === "sehzade") {
    g.c.osm.ruler = [o.rulerName || _t("Sultan Şehzade"), 1550];
    fastForward(g, 1574, 11);
  }
  G = g;
  logEv(g, _t("Başlangıç"), startText(g), "olay");
  return g;
}
function startText(g) {
  const k = COUNTRIES[g.player], c = g.c[g.player];
  return _t`${dateStr(g)}. ${bas(devlet(k.name))} seninle. ${onu(k.title, c.ruler[0]) + c.ruler[0]} tahtta.`;
}
// Şehzade yolu: 1566'dan seçilen tarihe kadar tarihî sonuçları sessizce uygula.
function fastForward(g, y, m) {
  for (let i = 0; i < EVENTS.length; i++) {
    const e = EVENTS[i];
    if (e.y * 12 + e.m - 1 > y * 12 + m) continue;
    g.evDone[i] = 1;
    for (const [p, to] of e.cede || []) if (g.owner[p] !== to) setOwner(g, p, to);
    if (e.peace) makePeace(g, e.peace[0], e.peace[1], true);
    if (e.annex) annex(g, e.annex[0], e.annex[1]);
    if (e.y === 1572 && e.m === 4) { setOwner(g, "amsterdam", "fel"); g.c.fel.alive = true; }
  }
  // 1574: Kıbrıs ve Tunus fethedildi; savaşlar barışla bitti
  setOwner(g, "kibris", "osm"); setOwner(g, "tunus", "osm");
  for (const s of SUCCESSION) if (s[0] * 12 + s[1] - 1 <= y * 12 + m) { if (s[2] !== "osm") g.c[s[2]].ruler = [s[3], s[4]]; g.sucDone[s.slice(0, 3).join("|")] = 1; }
  for (const id of CID) g.c[id].wars = g.c[id].wars.filter(w => ["isp-fel", "fel-isp"].includes(id + "-" + w));
  g.armies = g.armies.filter(a => g.owner[a.p] === a.o);
  g.y = y; g.m = m;
  for (const id of CID) if (g.c[id].alive) g.c[id].gold += Math.round(incomeBase(g, id) * 10);
}

// ---------- yardımcılar
export const ownedBy = (g, c) => PIDS.filter(p => g.owner[p] === c);
export function incomeBase(g, c) { let s = 0; for (const p of PIDS) if (g.owner[p] === c && !(g.siege[p] && g.siege[p].prog > 0.3)) s += PROV[p].inc; return s; }
// ---------- Divan etkileri (court.js'in tuttuğu g.court verisi)
export const pasha = (g, id) => { const P = g.court && id && g.court.p[id]; return P && P.alive ? P : null; };
export const genSevk = (g, a) => { const P = pasha(g, a.gen); return P ? P.sevk : 0; };
export function courtIncMul(g, c) {
  if (!g.court || c !== g.player) return 1;
  const S = pasha(g, g.court.sadr);
  const D = g.court.mk && g.court.mk.def;   // defterdar (makam.js): hüneri geliri artırır, rüşveti eksiltir
  const dm = D ? (D.hb - 5) * 0.008 - (D.dur < 30 ? 0.03 : D.dur < 50 ? 0.01 : 0) : 0;
  return 1 + (S ? (S.siyaset - 5) * 0.012 : -0.05) + dm + (hooksR.eyIncMul ? hooksR.eyIncMul(g) : 0) + (hooksR.tarafMul ? hooksR.tarafMul(g) : 0);
}
// Oyuncu devletinin gelir dökümü: vergi kalemleri, imar yapıları, rüşvetin yediği pay.
const TAHRIR = 0.24;
export function finance(g) {
  const C = g.court, k = g.c[g.player];
  const base = incomeBase(g, g.player) * (1 - Math.min(0.5, k.unrest)) * courtIncMul(g, g.player) * (1 + (C.drMul || 0));   // saray daireleri: darphane, tahrir, ayar, iltizam (daire.js)
  const leak = 1 - Math.min(0.35, (C.rusvet || 0) / 260);
  const rows = SECTORS.map(([id, , share, def]) => { const r = C.tax[id]; return { id, v: base * share * (r / def) * compliance(r, def) * leak }; });
  let bld = 0;
  for (const p in C.bld) if (g.owner[p] === g.player) for (const b in C.bld[p]) { const f = BUILDING[b] && BUILDING[b].fx; if (f && f.inc) bld += PROV[p].inc * f.inc * (1 - Math.min(0.5, k.unrest)); }
  bld += (C.imarInc || 0) * (1 - Math.min(0.5, k.unrest));   // İmar Dairesi'nin mahalleleri, dükkânları, tarlaları (imar.js)
  // fiyat devrimi: Amerika gümüşü akçenin değerini eritir; maaşlar her yıl biraz daha pahalı
  const enf = C.mev ? C.mev.fiyat : 1 + Math.max(0, g.y - 1566) * 0.022;
  // tahrir: vergiler de fiyatların peşinden gider ama hep geriden (1.19). Artışın yaklaşık dörtte biri hazineye döner; gerisini maaşlar yer.
  const tahrir = 1 + (enf - 1) * TAHRIR;
  for (const r of rows) r.v *= tahrir;
  const taxes = rows.reduce((t, r) => t + r.v, 0);
  const pol = C.pol || {};
  const saray = incomeBase(g, g.player) * 0.08 * (pol.saray === "satafat" ? 1.8 : pol.saray === "tasarruf" ? 0.55 : 1);
  const ulufe = incomeBase(g, g.player) * 0.26 * enf * (pol.timar === "kul" ? 1.12 : 1) * ((C.esame || 0) > monthIdx(g) ? 0.8 : 1);   // esame: ölülerin maaşı kesilince (court.js esameYap)
  const faiz = (C.debt || 0) * 0.015;
  const dolu = Math.max(0, k.gold - incomeBase(g, g.player) * 14) * 0.03;   // dolu kasanın bekçisi, taşınması, fazla akçeyle artan masraf (2.46)
  const trade = tradeIncome(g, g.player);
  return { dolu, rows, bld, bonus: C.bonus || 0, trade, taxes, leakLoss: taxes / leak - taxes, saray, ulufe, enf, faiz, tahrir, total: taxes + bld + (C.bonus || 0) + trade };
}
const playerCourt = (g, c) => g.court && c === g.player && g.court.tax;
export function income(g, c) {
  const k = g.c[c];
  let inc = playerCourt(g, c) ? finance(g).total : incomeBase(g, c) * (1 - Math.min(0.5, k.unrest)) + tradeIncome(g, c);
  if (playerCourt(g, c) && g.court.g88 && g.court.g88.dev) inc += incomeBase(g, c) * (g.court.g88.dev.b.altin || 0);   // araştırma, çağ, açık limanlar (cihan.js)
  for (const t of g.tributes) if (!t.once) { if (t.to === c) inc += t.amt / 12; if (t.from === c) inc -= t.amt / 12; }
  return inc;
}
export function upkeep(g, c) {
  let u = 0;
  for (const a of g.armies) if (a.o === c) u += a.n / 1000 * 0.8;
  for (const f of g.fleets) if (f.o === c) u += f.n * 0.22;
  if (playerCourt(g, c)) { const F = finance(g); u += F.saray + F.ulufe + F.faiz + F.dolu; }
  return u;
}
export const armyTotal = (g, c) => g.armies.reduce((s, a) => s + (a.o === c ? a.n : 0), 0);
export const fleetTotal = (g, c) => g.fleets.reduce((s, f) => s + (f.o === c ? f.n : 0), 0);
export const bldCount = (g, c, id) => { if (!g.court || c !== g.player) return 0; let n = 0; for (const p in g.court.bld) if (g.owner[p] === c && g.court.bld[p][id]) n++; return n; };
export const tech = (g, c, id) => g.court && c === g.player && g.court.tech ? g.court.tech[id] || 0 : 0;
export const techG = (g, c, id) => tech(g, c, id) + (g.court && c === g.player ? silahGuc(g, id) + (g.court.g88 && g.court.g88.dev && g.court.g88.dev.b[id] || 0) : 0);   // savaş gücü: basamak + yapılan silahlar (atolye.js)
export const mpMax = (g, c) => Math.round(incomeBase(g, c) * 900 + 5000 + bldCount(g, c, "kisla") * 6000);
export const power = (g, c) => armyTotal(g, c) + fleetTotal(g, c) * 150 + incomeBase(g, c) * 120;

export function addArmy(g, o, p, n, extra = {}) {
  const a = { id: g.seq++, o, p, n: Math.round(n), mor: 0.8, path: [], ...extra };
  g.armies.push(a); return a;
}
export function addFleet(g, o, p, n, extra = {}) {
  const f = { id: g.seq++, o, p, n: Math.round(n), mor: 0.8, path: null, carry: [], ...extra };
  g.fleets.push(f); return f;
}
export function logEv(g, t, x, k = "olay", who = []) { g.log.push({ y: g.y, m: g.m, t, x, k, who }); if (g.log.length > 300) g.log.shift(); }
export function setOwner(g, p, to) {
  const from = g.owner[p];
  g.owner[p] = to; delete g.siege[p];
  if (g.c[to]) g.c[to].alive = true;
  if (from && from !== to && g.c[from] && !PIDS.some(q => g.owner[q] === from)) destroy(g, from, to);
}
function destroy(g, c, by) {
  const k = g.c[c]; if (!k.alive) return;
  k.alive = false;
  for (const o of CID) { g.c[o].wars = g.c[o].wars.filter(x => x !== c); g.c[o].allies = g.c[o].allies.filter(x => x !== c); }
  k.wars = []; k.allies = [];
  g.armies = g.armies.filter(a => a.o !== c); g.fleets = g.fleets.filter(f => f.o !== c);
  if (by && g.c[by]) g.c[by].pres += 40;
  logEv(g, _t`${devlet(COUNTRIES[c].short)} yıkıldı`, bas(devlet(COUNTRIES[c].name)) + _t(" tarih sahnesinden çekildi.") + (by ? _t` Son toprakları ${devlet(COUNTRIES[by].short)} eline geçti.` : ""), "buyuk", [c, by]);
  g._fx && g._fx.push({ kind: "fall", c, by });
}
export function declare(g, a, b, silent = false) {
  if (!g.c[a] || !g.c[b] || a === b || atWar(g, a, b)) return false;
  g.c[a].allies = g.c[a].allies.filter(x => x !== b); g.c[b].allies = g.c[b].allies.filter(x => x !== a);
  g.c[a].wars.push(b); g.c[b].wars.push(a);
  g.c[a].warStart[b] = g.c[b].warStart[a] = monthIdx(g);
  g.c[a].rel[b] = Math.min(g.c[a].rel[b], -60); g.c[b].rel[a] = Math.min(g.c[b].rel[a], -70);
  if (g.trade) g.trade = g.trade.filter(t => !((t.a === a && t.b === b) || (t.a === b && t.b === a)));
  if (!silent) logEv(g, _t("Savaş: ") + COUNTRIES[a].short + " – " + COUNTRIES[b].short, _t`${bas(devlet(COUNTRIES[a].name))}, ${ek(devlet(COUNTRIES[b].name), "e")} savaş ilan etti.`, "savas", [a, b]);
  return true;
}
export function makePeace(g, a, b, silent = false) {
  if (!atWar(g, a, b)) return false;
  g.c[a].wars = g.c[a].wars.filter(x => x !== b); g.c[b].wars = g.c[b].wars.filter(x => x !== a);
  g.c[a].truce[b] = g.c[b].truce[a] = monthIdx(g) + 24;
  g.c[a].rel[b] += 30; g.c[b].rel[a] += 30;
  for (const p of PIDS) { const s = g.siege[p]; if (s && ((s.by === a && g.owner[p] === b) || (s.by === b && g.owner[p] === a))) delete g.siege[p]; }
  // yabancı topraktaki ordular evine döner
  for (const ar of g.armies) if ((ar.o === a && g.owner[ar.p] === b) || (ar.o === b && g.owner[ar.p] === a)) sendHome(g, ar);
  if (!silent) logEv(g, _t("Barış: ") + COUNTRIES[a].short + " – " + COUNTRIES[b].short, bas(devlet(COUNTRIES[a].name)) + _t(" ile ") + devlet(COUNTRIES[b].name) + _t(" barış yaptı. Ele geçirilen topraklar yeni sahiplerinde kaldı."), "baris", [a, b]);
  return true;
}
export function ally(g, a, b) {
  if (atWar(g, a, b) || allied(g, a, b) || a === b) return;
  g.c[a].allies.push(b); g.c[b].allies.push(a);
  g.c[a].rel[b] = Math.max(g.c[a].rel[b], 50); g.c[b].rel[a] = Math.max(g.c[b].rel[a], 50);
}
function annex(g, c, by) {
  for (const p of PIDS) if (g.owner[p] === c) g.owner[p] = by;
  for (const a of g.armies) if (a.o === c) a.o = by;
  for (const f of g.fleets) if (f.o === c) f.o = by;
  g.c[by].gold += Math.max(0, g.c[c].gold);
  destroy(g, c, null);
}
function sendHome(g, ar) {
  let best = null, bd = Infinity;
  for (const p of PIDS) if (g.owner[p] === ar.o) { const d = dist(pxy(p), pxy(ar.p)); if (d < bd) { bd = d; best = p; } }
  if (best) { const path = landPath(g, ar.p, best, ar.o); ar.path = path ? path.slice(1) : []; if (!path) { ar.p = best; ar.path = []; } }
}

// ============================================================ oyuncu emirleri
export function orderMove(g, aid, to) {
  const a = g.armies.find(x => x.id === aid); if (!a) return _t("Ordu bulunamadı.");
  const path = landPath(g, a.p, to, a.o);
  if (!path) return _t("Oraya karadan yol yok. Gemiyle taşımayı dene.");
  a.path = path.slice(1); a.ship = null;
  return null;
}
export function orderSail(g, fid, to, carryIds = []) {
  const f = g.fleets.find(x => x.id === fid); if (!f) return _t("Donanma bulunamadı.");
  const sp = seaPath(f.p, to); if (!sp) return _t("Bu limana deniz yolu yok.");
  f.path = { to, nodes: sp.nodes, len: sp.len, done: 0 };
  f.carry = carryIds.filter(id => { const a = g.armies.find(x => x.id === id); return a && a.p === f.p && a.o === f.o; });
  for (const id of f.carry) { const a = g.armies.find(x => x.id === id); a.path = []; a.ship = f.id; }
  return null;
}
// Donanmayı geri çağırır: çıktığı limana döner, içindeki ordu da karaya iner
export function recallFleet(g, fid) {
  const f = g.fleets.find(x => x.id === fid); if (!f || !f.path) return;
  f.path = null; f.at = null;
  for (const id of f.carry || []) { const a = g.armies.find(x => x.id === id); if (a) { a.p = f.p; a.ship = null; a.path = []; } }
  f.carry = [];
}
export function recruit(g, c, p, n) {
  const k = g.c[c], cost = n / 1000 * 6;
  if (k.gold < cost) return _t("Hazine yetmiyor (") + Math.ceil(cost) + _t(" bin altın gerek).");
  if (k.mp < n) return _t("Yeterli asker kaynağı yok.");
  if (g.siege[p]) return _t("Kuşatma altındaki şehirde asker toplanamaz.");
  k.gold -= cost; k.mp -= n;
  const here = g.armies.find(a => a.o === c && a.p === p && !a.path.length && !a.ship);
  if (here) { here.mor = (here.mor * here.n + 0.6 * n) / (here.n + n); if (here.kg) here.kg *= here.n / (here.n + n); here.n += n; } else addArmy(g, c, p, n, { mor: 0.6 });
  return null;
}
export const shipCost = (g, c, p) => 2.5 * (g.court && c === g.player && g.court.bld[p] && g.court.bld[p].tersane ? 0.65 : 1);
export function buildShips(g, c, p, n) {
  const k = g.c[c], cost = n * shipCost(g, c, p);
  if (!GEO.isPort[p]) return _t("Bu şehrin limanı yok.");
  if (k.gold < cost) return _t("Hazine yetmiyor (") + Math.ceil(cost) + _t(" bin altın gerek).");
  k.gold -= cost;
  const here = g.fleets.find(f => f.o === c && f.p === p && !f.path);
  if (here) here.n += n; else addFleet(g, c, p, n, { mor: 0.7 });
  return null;
}
export function fortify(g, c, p) {
  const lv = g.fort[p], cost = 30 * (lv + 1);
  if (lv >= 4) return _t("Kale en güçlü hâlinde.");
  if (g.c[c].gold < cost) return _t("Hazine yetmiyor (") + cost + _t(" bin altın gerek).");
  g.c[c].gold -= cost; g.fort[p] = lv + 1; return null;
}
export function splitArmy(g, aid) {
  const a = g.armies.find(x => x.id === aid); if (!a || a.n < 2000) return null;
  const h = Math.floor(a.n / 2); a.n -= h; return addArmy(g, a.o, a.p, h, a.mix ? { mor: a.mor, gen: null, kg: a.kg || 0, mix: { ...a.mix } } : { mor: a.mor, gen: null });
}
export function mergeHere(g, aid) {
  const a = g.armies.find(x => x.id === aid); if (!a) return;
  for (const b of g.armies.filter(x => x !== a && x.o === a.o && x.p === a.p && !x.ship)) { if ((a.mix || b.mix) && hooksR.blend) a.mix = hooksR.blend(a.mix, a.n, b.mix, b.n); a.mor = (a.mor * a.n + b.mor * b.n) / (a.n + b.n); if (a.kg || b.kg) a.kg = ((a.kg || 0) * a.n + (b.kg || 0) * b.n) / (a.n + b.n); a.n += b.n; b.n = 0; if (b.gen && !a.gen) a.gen = b.gen; if (b.yrd && !a.yrd) a.yrd = b.yrd; }
  g.armies = g.armies.filter(x => x.n > 0);
}
// Barış terazisi (sulh.js): istenebilecek sınır şehri ve imzalanan sulhun yazılması
export function sulhSehir(g, c) {
  const pl = g.player, L = PIDS.filter(p => g.owner[p] === c); if (L.length < 3) return null;
  return L.filter(p => !PROV[p].cap && GEO.adj[p].some(q => g.owner[q] === pl)).sort((a, b) => ((g.siege[b] || {}).by === pl) - ((g.siege[a] || {}).by === pl) || (g.fort[a] || 0) - (g.fort[b] || 0))[0] || null;
}
export function sulhYaz(g, c, r) {
  const pl = g.player, A = g.c[pl], B = g.c[c], ad = COUNTRIES[c].short, L = [];
  if (r.sehir && g.owner[r.sehir] === c) { setOwner(g, r.sehir, pl); g.stats.taken = (g.stats.taken || 0) + 1; L.push(PROV[r.sehir].name); logEv(g, PROV[r.sehir].name + _t(" barışla alındı"), _t`${PROV[r.sehir].name} barış masasında devletin oldu.`, "fetih", [pl, c]); }
  makePeace(g, pl, c);
  if (r.altin) { A.gold += r.altin; B.gold = Math.max(0, B.gold - r.altin); L.push("+" + fmtN(r.altin) + _t(" bin altın")); }
  if (r.hediye) { A.gold -= r.hediye; B.gold += r.hediye; L.push("−" + fmtN(r.hediye) + _t(" bin altın")); }
  if (r.harac) { g.tributes.push({ from: c, to: pl, amt: r.harac, until: monthIdx(g) + 120 }); L.push(_t`yılda ${fmtN(r.harac)} bin haraç`); }
  if (r.esir) { A.unrest = Math.max(0, A.unrest - 0.02); L.push(_t("esirler döndü")); }
  A.pres += 2 + (r.esir ? 2 : 0) + (r.sehir ? 4 : 0) + (r.harac ? 3 : 0) - (r.hediye ? 4 : 0);
  return _t`${ad} ile barış imzalandı.` + (L.length ? " " + L.join(" · ") : "");
}
// Diplomasi — dönüş: {ok, text}
export function diplo(g, kind, a, b) {
  const A = g.c[a], B = g.c[b], NB = COUNTRIES[b].short;
  if (kind === "war") {
    if (allied(g, a, b)) { A.allies = A.allies.filter(x => x !== b); B.allies = B.allies.filter(x => x !== a); A.pres -= 20; }
    if ((A.truce[b] || 0) > monthIdx(g)) A.pres -= 15;
    declare(g, a, b);
    callAllies(g, b, a);
    callAllies(g, a, b, true);
    return { ok: true, text: _t`${devlet(NB)} ile savaştasın.` };
  }
  if (kind === "peace") {
    const sc = warScore(g, b, a);   // b'nin gözünden
    const tired = monthIdx(g) - (B.warStart[a] || 0) > 18;
    const ok = sc < -1 || (sc <= 1 && tired && Math.random() < 0.6) || power(g, b) < power(g, a) * 0.45;
    if (!ok) { A.rel[b] -= 5; return { ok: false, text: bas(devlet(NB)) + _t(" barışı reddetti. Önce sahada üstünlük kurmalısın.") }; }
    makePeace(g, a, b);
    if (sc < -3 && B.gold > 50) { const t = Math.round(B.gold * 0.3); B.gold -= t; A.gold += t; return { ok: true, text: bas(devlet(NB)) + _t(" barışı kabul etti ve ") + t + _t(" bin altın savaş tazminatı ödedi.") }; }
    return { ok: true, text: bas(devlet(NB)) + _t(" barışı kabul etti. Fethettiğin yerler senin.") };
  }
  if (kind === "ally") {
    const enemies = A.wars.filter(x => B.wars.includes(x)).length;
    const ok = B.rel[a] > 35 || (enemies && B.rel[a] > 0) || (B.rel[a] > 15 && power(g, a) > power(g, b) * 1.5);
    if (!ok) return { ok: false, text: bas(devlet(NB)) + _t(" ittifak teklifini nazikçe geri çevirdi. (İlişkiyi geliştir.)") };
    ally(g, a, b); if (a === g.player) g.stats.ally = (g.stats.ally || 0) + 1;
    return { ok: true, text: _t`${devlet(NB)} ile ittifak kuruldu.` };
  }
  if (kind === "trade") {
    if (atWar(g, a, b)) return { ok: false, text: _t("Savaştığın devletle ticaret olmaz.") };
    if (tradeWith(g, a, b)) return { ok: false, text: _t`${devlet(NB)} ile zaten bir ticaret antlaşman var.` };
    if ((B.rel[a] || 0) < 20) return { ok: false, text: bas(devlet(NB)) + _t(" tüccarlarına kapılarını açmaya yanaşmıyor. (İlişki en az 20 olmalı; önce elçi gönder.)") };
    const amt = Math.max(0.4, Math.round((incomeBase(g, a) + incomeBase(g, b)) * 0.015 * 10) / 10);
    (g.trade = g.trade || []).push({ a, b, amt, until: monthIdx(g) + 120 });
    B.rel[a] = Math.min(100, B.rel[a] + 6); A.rel[b] = Math.min(100, A.rel[b] + 6);
    if (a === g.player) g.stats.trade = (g.stats.trade || 0) + 1;
    logEv(g, _t("Ticaret: ") + COUNTRIES[a].short + " – " + NB, bas(devlet(COUNTRIES[a].name)) + _t(" ile ") + devlet(COUNTRIES[b].name) + _t(" on yıllık bir ticaret antlaşması imzaladı."), "olay", [a, b]);
    return { ok: true, text: _t`${devlet(NB)} ile on yıllık ticaret antlaşması imzalandı: iki taraf da ayda ${ondalik(amt)} bin altın kazanır.` };
  }
  if (kind === "spy") {
    if (A.gold < 10) return { ok: false, text: _t("Hazine yetmiyor (10 bin altın).") };
    A.gold -= 10;
    if (Math.random() < 0.25) { B.rel[a] = (B.rel[a] || 0) - 12; return { ok: false, text: _t`Casusun ${devlet(NB)} sarayında yakalandı. İlişkiler soğudu.` }; }
    (g.spy = g.spy || {})[b] = monthIdx(g) + 12;
    return { ok: true, text: _t`Casusun ${devlet(NB)} sarayına sızdı. Bir yıl boyunca gizli işlerini öğreneceksin (devletin paneline bak).` };
  }
  if (kind === "gift") {
    if (A.gold < 25) return { ok: false, text: _t("Hazine yetmiyor.") };
    A.gold -= 25; B.rel[a] = Math.min(100, B.rel[a] + 18); A.rel[b] = Math.min(100, A.rel[b] + 6);
    return { ok: true, text: _t("Elçin hediyelerle ") + devlet(NB) + _t(" sarayına ulaştı. İlişkiler ısınıyor.") };
  }
  if (kind === "tribute") {
    const sc = warScore(g, b, a);
    if (sc > -2 && power(g, b) > power(g, a) * 0.5) return { ok: false, text: bas(devlet(NB)) + _t(" haraç talebini küçümsedi.") };
    makePeace(g, a, b);
    const amt = Math.max(10, Math.round(incomeBase(g, b) * 2));
    g.tributes.push({ from: b, to: a, amt, until: monthIdx(g) + 120 });
    return { ok: true, text: bas(devlet(NB)) + _t(" barış karşılığında her yıl ") + amt + _t(" bin altın haraç ödemeyi kabul etti.") };
  }
  return { ok: false, text: "" };
}
// ---------- ticaret ve istihbarat
export const tradeWith = (g, a, b) => (g.trade || []).find(t => (t.a === a && t.b === b) || (t.a === b && t.b === a));
export function tradeIncome(g, c) {
  let s = 0; const now = monthIdx(g);
  for (const t of g.trade || []) if ((t.a === c || t.b === c) && t.until > now && g.c[t.a === c ? t.b : t.a].alive) s += t.amt;
  return s;
}
export const spied = (g, c) => ((g.spy || {})[c] || 0) > monthIdx(g);
export function neighbors(g, c) {
  const nb = new Set();
  for (const p of PIDS) if (g.owner[p] === c) for (const q of GEO.adj[p] || []) if (g.owner[q] !== c) nb.add(g.owner[q]);
  return nb;
}
// Bir devletin sana karşı niyeti. Casus yoksa yalnızca elçinin gördüğü kadarı bilinir.
export function intentOf(g, c, to = g.player) {
  const A = g.c[c]; if (!A || !A.alive) return { k: "none", t: "" };
  if (atWar(g, c, to)) return { k: "war", t: _t("Seninle savaşta") };
  if (allied(g, c, to)) return { k: "ally", t: _t("Müttefikin: çağırınca yardıma gelir") };
  const rel = A.rel[to] || 0, ratio = power(g, c) / Math.max(1, power(g, to));
  const nb = neighbors(g, c).has(to), truce = (A.truce[to] || 0) > monthIdx(g);
  if (nb && rel < -15 && ratio > 1.9 && !truce) return { k: "threat", t: A.wars.length ? _t("Sana diş biliyor; şimdilik başka bir savaşla meşgul") : _t("Sana saldırmaya hazırlanıyor olabilir!") };
  if (rel < -15) return { k: "hostile", t: ratio < 0.8 ? _t("Seni sevmiyor ama gücünden çekiniyor") : _t("Seni sevmiyor") };
  if (rel > 40) return { k: "friendly", t: _t("Dostça: ittifaka ve ticarete açık") };
  if (rel >= 20) return { k: "warm", t: _t("Sıcak: ticarete açık") };
  return { k: "wary", t: _t("Temkinli") };
}

// Savaş skoru: c'nin d'ye karşı durumu (alınan il − kaybedilen il + savaş başarıları)
export function warScore(g, c, d) {
  const w = (g.c[c].ws || {})[d] || 0;
  return w;
}
function addScore(g, c, d, v) { const A = g.c[c]; A.ws = A.ws || {}; A.ws[d] = (A.ws[d] || 0) + v; const B = g.c[d]; B.ws = B.ws || {}; B.ws[c] = (B.ws[c] || 0) - v; }
function callAllies(g, target, attacker, offensive = false) {
  for (const al of [...g.c[target].allies]) {
    if (al === attacker || atWar(g, al, attacker)) continue;
    if (al === g.player) { g._ask && g._ask.push({ kind: "call", ally: target, enemy: attacker }); continue; }
    if (Math.random() < (offensive ? 0.35 : 0.8)) { declare(g, al, attacker); }
  }
}
export function answerCall(g, yes, allyC, enemy) {
  if (yes) { declare(g, g.player, enemy); return; }
  g.c[g.player].allies = g.c[g.player].allies.filter(x => x !== allyC); g.c[allyC].allies = g.c[allyC].allies.filter(x => x !== g.player);
  g.c[allyC].rel[g.player] -= 40; g.c[g.player].pres -= 10;
}

// ============================================================ tur
// Dönüş: { moves:[{kind:'army'|'fleet', id, o, pts:[[x,y]...]}], battles:[...], sieges:[...], conquests:[...], events:[...], asks:[...] }
export function endMonth(g) {
  const R = { moves: [], battles: [], conquests: [], events: [], asks: [], falls: [] };
  g._fx = R.falls; g._ask = R.asks;
  aiTurn(g);
  // ---- hareket: ordular
  for (const a of g.armies) {
    if (a.ship || !a.path.length) continue;
    if (hostileTo(g, a.o, g.owner[a.p]) && g.siege[a.p] && g.siege[a.p].by === a.o) continue;   // önce kuşatmayı bitir, sonra yola devam
    const pts = [pxy(a.p)]; let budget = 210 * (a.o === "kir" || a.o === "ozb" ? 1.5 : 1) + (g.court && a.o === g.player && (g.court.bld[a.p] || {}).kopru ? 80 : 0), steps = 0;
    while (a.path.length) {
      const nx = a.path[0], d = dist(pxy(a.p), pxy(nx));
      if (steps > 0 && d > budget) break;
      budget -= d; steps++;
      a.path.shift(); a.p = nx; pts.push(pxy(nx));
      if (hostileTo(g, a.o, g.owner[nx]) || g.armies.some(b => b.p === nx && atWar(g, a.o, b.o))) break;
    }
    if (pts.length > 1) R.moves.push({ kind: "army", id: a.id, o: a.o, pts });
  }
  // ---- hareket: donanmalar (taşınan ordularla)
  for (const f of g.fleets) {
    if (!f.path) continue;
    const P0 = f.path, pts = [];
    let budget = 520;
    const nodes = P0.nodes;
    let idx = P0.done; pts.push(nodeXY(nodes[idx]));
    while (idx < nodes.length - 1) {
      const d = dist(nodeXY(nodes[idx]), nodeXY(nodes[idx + 1]));
      if (d > budget && pts.length > 1) break;
      budget -= d; idx++; pts.push(nodeXY(nodes[idx]));
    }
    P0.done = idx;
    f.at = nodes[idx];
    const carried = f.carry.length;
    if (idx >= nodes.length - 1) {
      f.p = P0.to; f.path = null; f.at = null;
      for (const id of f.carry) { const a = g.armies.find(x => x.id === id); if (a) { a.p = f.p; a.ship = null; } }
      f.carry = [];
    }
    R.moves.push({ kind: "fleet", id: f.id, o: f.o, pts, carry: carried });
  }
  // ---- deniz savaşları: aynı limanda ya da yakın denizde karşılaşan düşman donanmalar
  const fpos = f => f.path ? nodeXY(f.at != null ? f.at : f.path.nodes[f.path.done]) : pxy(f.p);
  for (let i = 0; i < g.fleets.length; i++) for (let j = i + 1; j < g.fleets.length; j++) {
    const A = g.fleets[i], B = g.fleets[j];
    if (A.n <= 0 || B.n <= 0 || !atWar(g, A.o, B.o)) continue;
    if (dist(fpos(A), fpos(B)) > 75) continue;
    R.battles.push(navalBattle(g, A, B));
  }
  g.fleets = g.fleets.filter(f => f.n > 0);
  // ---- kara savaşları
  const byP = {};
  for (const a of g.armies) if (!a.ship && a.n > 0) (byP[a.p] = byP[a.p] || []).push(a);
  for (const p in byP) {
    let list = byP[p];
    for (let guard = 0; guard < 4; guard++) {
      const owners = [...new Set(list.filter(a => a.n > 0).map(a => a.o))];
      let pair = null;
      for (const x of owners) for (const y of owners) if (!pair && x < y && atWar(g, x, y)) pair = [x, y];
      if (!pair) break;
      const sideA = list.filter(a => a.n > 0 && (a.o === pair[0] || allied(g, a.o, pair[0])) && atWar(g, a.o, pair[1]));
      const sideB = list.filter(a => a.n > 0 && (a.o === pair[1] || allied(g, a.o, pair[1])) && atWar(g, a.o, pair[0]));
      R.battles.push(landBattle(g, p, sideA, sideB));
      list = list.filter(a => a.n > 0 && a.p === p);
    }
  }
  g.armies = g.armies.filter(a => a.n >= 200);
  // ---- kuşatmalar
  for (const p of PIDS) {
    const own = g.owner[p];
    const here = g.armies.filter(a => a.p === p && !a.ship);
    const besiegers = here.filter(a => atWar(g, a.o, own));
    const defenders = here.filter(a => a.o === own || allied(g, a.o, own));
    const s = g.siege[p];
    if (!besiegers.length || defenders.length) { if (s) { s.prog -= 0.25; if (s.prog <= 0) delete g.siege[p]; } continue; }
    const lead = besiegers.sort((a, b) => b.n - a.n)[0], n = besiegers.reduce((t, a) => t + a.n, 0);
    if (n < 1000) continue;
    const cur = g.siege[p] && g.siege[p].by === lead.o ? g.siege[p] : (g.siege[p] = { by: lead.o, prog: 0, start: monthIdx(g) });
    const fort = g.fort[p] + (PROV[p].cap ? 1 : 0);
    cur.prog += Math.min(0.55 - fort * 0.08, n / (6000 + fort * fort * 9000)) * rnd(0.5, 1.1) * (1 + 0.04 * genSevk(g, lead) + 0.12 * techG(g, lead.o, "top")) * (hooksR.siegeMul ? hooksR.siegeMul(g, besiegers) : 1);
    for (const a of besiegers) a.n = Math.round(a.n * 0.98);   // kuşatma salgını ve kayıplar
    if (fort === 0) cur.prog += 0.25;
    if (cur.prog >= 1) {
      const loot = Math.round(PROV[p].inc * 3);
      g.c[lead.o].gold += loot; g.c[lead.o].pres += 3 + PROV[p].inc / 3;
      addScore(g, lead.o, own, 2 + (PROV[p].cap ? 3 : 0));
      if (lead.o === g.player) g.stats.taken++;
      if (own === g.player) g.stats.lostP++;
      R.conquests.push({ p, from: own, to: lead.o, loot });
      logEv(g, PROV[p].name + _t(" düştü"), _t`${PROV[p].name} ${devlet(COUNTRIES[lead.o].short)} eline geçti` + (own ? _t` (${devlet(COUNTRIES[own].short)} elinden)` : "") + ".", "fetih", [lead.o, own]);
      // başkent düşerse: başkent başka yere taşınır, büyük moral kaybı
      if (lead.o === "reb") { g.rebFrom = g.rebFrom || {}; g.rebFrom[p] = own; }
      setOwner(g, p, lead.o);
      if (g.c[own] && g.c[own].alive && PROV[p].cap) { g.c[own].unrest += 0.15; g.c[own].unrestT = 24; }
    }
  }
  // ---- ekonomi
  for (const id of CID) {
    const k = g.c[id]; if (!k.alive) continue;
    const inc = income(g, id), up = upkeep(g, id);
    k.gold += inc - up;
    k.lastInc = inc; k.lastUp = up;
    k.mp = Math.min(mpMax(g, id), k.mp + mpMax(g, id) * 0.025);
    if (k.gold < 0) { for (const a of g.armies) if (a.o === id) { a.n *= 0.96; a.mor = Math.max(0.2, a.mor - 0.05); } k.pres -= 1; }
    for (const a of g.armies) if (a.o === id) a.mor = Math.min(1, a.mor + (g.owner[a.p] === id ? 0.06 : 0.02));
    for (const f of g.fleets) if (f.o === id) f.mor = Math.min(1, f.mor + 0.05 + 0.02 * tech(g, id, "bahriye"));
    if (k.unrestT > 0) k.unrestT--; else k.unrest = Math.max(0, k.unrest - 0.01);
    for (const o of CID) if (k.rel[o] != null && !atWar(g, id, o)) k.rel[o] += (k.allies.includes(o) ? 0.4 : 0) - Math.sign(k.rel[o]) * 0.15;
    for (const o of CID) if (k.rel[o] > 100) k.rel[o] = 100; else if (k.rel[o] < -100) k.rel[o] = -100;   // yakınlık yüzde ölçülür; elli yıllık dostlukta da yüzü geçmez
  }
  for (const t of g.tributes) if (t.once && !t.paid) { g.c[t.from].gold -= t.amt; g.c[t.to].gold += t.amt; t.paid = true; }
  g.tributes = g.tributes.filter(t => !(t.once && t.paid) && (!t.until || t.until > monthIdx(g)) && g.c[t.from].alive && g.c[t.to].alive);
  // ---- takvim
  g.m++; if (g.m > 11) { g.m = 0; g.y++; }
  g.turn++;
  // ---- planlı barışlar, tarih
  for (const e of g.ends) if (!e.done && monthIdx(g) >= e.at) { e.done = true; if (e.a !== g.player && e.b !== g.player) makePeace(g, e.a, e.b); else if (atWar(g, e.a, e.b)) R.asks.push({ kind: "peaceOffer", from: e.a === g.player ? e.b : e.a }); }
  history(g, R);
  aiPeace(g, R);
  g._fx = null; g._ask = null;
  return R;
}

// ---------- savaş hesapları
const CULT_ATK = { osm: 1.12, saf: 1.05, eu: 1.0, rus: 0.95, tatar: 0.9, fas: 0.95, reb: 0.7 };
const cultOf = c => COUNTRIES[c] ? COUNTRIES[c].cult : "eu";
// Ordu listesinin p'deki meydan gücü; def: p'nin sahibi yanında savunuyor (kale payı). Zar payı landBattle'da eklenir.
export const orduGuc = (g, L, def, p) => L.reduce((t, a) => t + a.n * (0.55 + 0.45 * Math.min(1, a.mor + (a.gen === "sultan" ? 0.15 : 0))) * (CULT_ATK[cultOf(a.o)] || 1) * (1 + 0.025 * genSevk(g, a) + 0.05 * techG(g, a.o, "top") + 0.04 * techG(g, a.o, "tufek")) * (hooksR.armyMul ? hooksR.armyMul(g, a) : 1), 0) * (def ? 1 + 0.08 * g.fort[p] : 1);
function landBattle(g, p, A, B) {
  const sum = L => L.reduce((t, a) => t + a.n, 0);
  const str = (L, def) => orduGuc(g, L, def, p) * rnd(0.8, 1.2);
  const ownerSide = A.some(a => a.o === g.owner[p]) ? "A" : B.some(a => a.o === g.owner[p]) ? "B" : "";
  const sA = str(A, ownerSide === "A"), sB = str(B, ownerSide === "B");
  const aWin = sA >= sB, W = aWin ? A : B, L = aWin ? B : A, r = Math.min(sA, sB) / Math.max(sA, sB);
  const nA0 = sum(A), nB0 = sum(B), eski = [...A, ...B].map(a => ({ a, n: a.n, mor: a.mor, p: a.p, path: a.path }));
  const ky = a => hooksR.kayip ? hooksR.kayip(g, a) : 1;   // zırh, silah ve komutan kaybı azaltır
  for (const a of W) { a.n = Math.round(a.n * (1 - rnd(0.06, 0.14) * (0.4 + r) * ky(a))); a.mor = Math.min(1, a.mor + 0.1); }
  for (const a of L) { a.n = Math.round(a.n * (1 - (rnd(0.25, 0.4) + (1 - r) * 0.25) * ky(a))); a.mor = Math.max(0.1, a.mor - 0.35); }
  geriCek(g, p, L);
  const wo = W[0].o, lo = L[0].o;
  addScore(g, wo, lo, 1 + (Math.max(nA0, nB0) > 40000 ? 1 : 0));
  g.c[wo].pres += 2; g.c[lo].pres -= 1;
  const res = { kind: "land", p, A: { o: A[0].o, n0: nA0, n1: sum(A) }, B: { o: B[0].o, n0: nB0, n1: sum(B) }, win: aWin ? "A" : "B",
    gens: { A: A.filter(a => a.gen).map(a => a.gen), B: B.filter(a => a.gen).map(a => a.gen) }, ids: { A: A.map(a => a.id), B: B.map(a => a.id) } };
  if (res.A.o === g.player || res.B.o === g.player || A.some(a => a.o === g.player) || B.some(a => a.o === g.player)) {
    const pw = (aWin ? A : B).some(a => a.o === g.player); if (pw) g.stats.won++; else { g.stats.lost++; g.c[g.player].pres -= 4; }   // kaybedilen meydan savaşı şanı götürür
  }
  const big = Math.max(nA0, nB0) >= 30000;
  if (big || res.A.o === g.player || res.B.o === g.player) logEv(g, _t`${PROV[p].name} meydan savaşı`, _t`${PROV[p].name}: ${sifat(COUNTRIES[wo].short)} ordusu ${sifat(COUNTRIES[lo].short)} ordusunu yendi. Kayıplar: ${fmtN(nA0 - res.A.n1)} / ${fmtN(nB0 - res.B.n1)}.`, "savas", [wo, lo]);
  res.geri = { A, B, eski, oran: sA / sB, log: g.log && g.log.slice(-1).find(e => e.t === _t`${PROV[p].name} meydan savaşı`) };
  return res;
}
// yenilen geri çekilir
export function geriCek(g, p, L) {
  for (const a of L) {
    if (a.n < 1500) { a.n = 0; continue; }
    const opts = GEO.adj[p].filter(q => !atWar(g, a.o, g.owner[q]) && !g.armies.some(b => b.p === q && b.n > 0 && atWar(g, a.o, b.o)));
    if (!opts.length) { a.n = Math.round(a.n * 0.4); continue; }
    opts.sort((x, y) => (g.owner[y] === a.o) - (g.owner[x] === a.o));
    a.p = opts[0]; a.path = [];
  }
}
// Kareli meydanda (meydan.js) oynanan savaşın sonucunu orduya ve saltanata yazar; s oyuncunun tarafı
export function savasYaz(g, b, s, r) {
  const G0 = b.geri, d = s === "A" ? "B" : "A", ben = G0[s], dus = G0[d], pl = g.player, kazandi = b.win === s, sum = L => L.reduce((t, a) => t + a.n, 0), sik = v => Math.max(0.1, Math.min(1, v));
  for (const e of G0.eski) { const a = e.a; a.n = e.n; a.mor = e.mor; a.p = e.p; a.path = e.path; if (!g.armies.includes(a)) g.armies.push(a); }
  for (const a of ben) { a.n = Math.round(a.n * (1 - r.benK * (hooksR.kayip ? hooksR.kayip(g, a) : 1))); a.mor = sik(a.mor + (r.kaz ? 0.12 : -0.3)); }
  for (const a of dus) { a.n = Math.round(a.n * (1 - r.dusK)); a.mor = sik(a.mor + (r.kaz ? -0.35 : 0.1)); }
  geriCek(g, b.p, r.kaz ? dus : ben);
  const S = g.siege && g.siege[b.p]; if (S && (r.kaz ? dus : ben).some(a => a.o === S.by)) delete g.siege[b.p];
  if (kazandi !== r.kaz) {
    const w = r.kaz ? b[s].o : b[d].o, l = r.kaz ? b[d].o : b[s].o;
    addScore(g, w, l, 2 + 2 * (Math.max(b.A.n0, b.B.n0) > 40000 ? 1 : 0)); g.c[w].pres += 3; g.c[l].pres -= 3;
    const q = r.kaz ? 1 : -1; g.stats.won += q; g.stats.lost -= q; g.c[pl].pres += 4 * q; b.win = r.kaz ? s : d;
    if (g.log && G0.log) g.log = g.log.filter(e => e !== G0.log);
    logEv(g, _t`${PROV[b.p].name} meydan savaşı`, _t`${PROV[b.p].name}: ${sifat(COUNTRIES[w].short)} ordusu ${sifat(COUNTRIES[l].short)} ordusunu yendi.`, "savas", [w, l]);
  }
  g.armies = g.armies.filter(a => a.n >= 200); b.A.n1 = sum(G0.A); b.B.n1 = sum(G0.B); b.oynandi = true; if (hooksR.savasSonu) hooksR.savasSonu(g, b);
}
function navalBattle(g, A, B) {
  const kap = g.court ? pasha(g, g.court.kaptan) : null;
  const str = f => f.n * (0.5 + 0.5 * f.mor) * (kap && f.o === g.player ? 1 + kap.deniz * 0.03 : 1) * (1 + 0.06 * techG(g, f.o, "tersane") + 0.04 * tech(g, f.o, "bahriye") + (f.xp || 0) * 0.2) * (f.league ? 1.35 : 1) * (f.armada ? 0.55 : 1) * (hooksR.fleetMul ? hooksR.fleetMul(g, f) : 1) * rnd(0.75, 1.25);
  const sA = str(A), sB = str(B), aWin = sA >= sB, W = aWin ? A : B, L = aWin ? B : A, r = Math.min(sA, sB) / Math.max(sA, sB);
  const n0A = A.n, n0B = B.n, eski = [A, B].map(f => ({ f, n: f.n, mor: f.mor, p: f.p, at: f.at, path: f.path && { ...f.path }, carry: [...(f.carry || [])], ord: (f.carry || []).map(id => g.armies.find(x => x.id === id)).filter(Boolean).map(a => ({ a, n: a.n, p: a.p, ship: a.ship })) }));
  W.n = Math.round(W.n * (1 - rnd(0.05, 0.15) * (0.5 + r))); W.mor = Math.min(1, W.mor + 0.1);
  L.n = Math.round(L.n * (1 - rnd(0.35, 0.6) - (1 - r) * 0.3)); L.mor = 0.2;
  // gemideki askerler de kaybedilir
  for (const f of [A, B]) {
    const lostFrac = 1 - f.n / (f === A ? n0A : n0B);
    for (const id of f.carry || []) { const a = g.armies.find(x => x.id === id); if (a) a.n = Math.round(a.n * (1 - lostFrac)); }
  }
  filoCek(g, L);
  addScore(g, W.o, L.o, 2);
  const yerAd = nearestPortName(eski[0].path ? nodeXY(eski[0].path.nodes[eski[0].path.done]) : pxy(eski[0].p));
  if (W.o === g.player) g.stats.navWon++;
  g.c[W.o].pres += 3; g.c[L.o].pres -= L.o === g.player ? 4 : 1;   // batan donanma şanı götürür
  const where = yerAd;
  const res = { kind: "naval", p: where.id, A: { o: A.o, n0: n0A, n1: A.n }, B: { o: B.o, n0: n0B, n1: B.n }, win: aWin ? "A" : "B", league: !!(A.league || B.league), armada: !!(A.armada || B.armada) };
  logEv(g, _t`${where.name} deniz savaşı`, _t`${sifat(COUNTRIES[W.o].short)} donanması ${where.name} açıklarında ${sifat(COUNTRIES[L.o].short)} donanmasını yendi. Batan gemiler: ${n0A - A.n} / ${n0B - B.n}.`, "savas", [W.o, L.o]);
  res.geri = { A, B, eski, oran: sA / sB, log: g.log && g.log.slice(-1).find(e => e.t === _t`${where.name} deniz savaşı`) };
  return res;
}
// yenilen donanma: beş gemiden azsa dağılır, yoldaysa en yakın kendi limanına döner
function filoCek(g, L) {
  if (L.n < 5) { for (const id of L.carry || []) { const a = g.armies.find(x => x.id === id); if (a) a.n = 0; } L.n = 0; return; }
  if (!L.path) return;
  let best = null, bd = Infinity;
  for (const p of PIDS) if (GEO.isPort[p] && g.owner[p] === L.o) { const sp = seaPath(L.path.to, p); if (sp && sp.len < bd) { bd = sp.len; best = p; } }
  if (best) { L.path = null; L.p = best; for (const id of L.carry) { const a = g.armies.find(x => x.id === id); if (a) { a.p = best; a.ship = null; } } L.carry = []; }
}
// Kareli denizde (meydan.js) oynanan savaşın sonucunu donanmaya ve saltanata yazar; s oyuncunun tarafı
export function denizYaz(g, b, s, r) {
  const G0 = b.geri, d = s === "A" ? "B" : "A", ben = G0[s], dus = G0[d], kazandi = b.win === s, sik = v => Math.max(0.1, Math.min(1, v));
  for (const e of G0.eski) {
    const f = e.f, k = f === ben ? r.benK : r.dusK; f.p = e.p; f.at = e.at; f.path = e.path; f.carry = e.carry.slice(); f.n = Math.round(e.n * (1 - k)); f.mor = sik(e.mor + ((f === ben) === r.kaz ? 0.1 : -0.5)); if (!g.fleets.includes(f)) g.fleets.push(f);
    for (const o of e.ord) { o.a.n = Math.round(o.n * (1 - k)); o.a.p = o.p; o.a.ship = o.ship; if (!g.armies.includes(o.a)) g.armies.push(o.a); }
  }
  filoCek(g, r.kaz ? dus : ben);
  if (kazandi !== r.kaz) {
    const w = r.kaz ? ben.o : dus.o, l = r.kaz ? dus.o : ben.o, q = r.kaz ? 1 : -1, ad = PROV[b.p].name;
    addScore(g, w, l, 4); g.stats.navWon = Math.max(0, g.stats.navWon + q); g.c[ben.o].pres += 7 * q; g.c[dus.o].pres -= 4 * q; b.win = r.kaz ? s : d;
    if (g.log && G0.log) g.log = g.log.filter(e => e !== G0.log);
    logEv(g, _t`${ad} deniz savaşı`, _t`${ad} açıkları: ${sifat(COUNTRIES[w].short)} donanması ${sifat(COUNTRIES[l].short)} donanmasını yendi.`, "savas", [w, l]);
  }
  g.fleets = g.fleets.filter(f => f.n > 0); g.armies = g.armies.filter(a => a.n >= 200); b[s].n1 = ben.n; b[d].n1 = dus.n; b.oynandi = true;
}
function nearestPortName(xy) { let best = null, bd = Infinity; for (const p of PIDS) if (GEO.isPort[p]) { const d = dist(pxy(p), xy); if (d < bd) { bd = d; best = p; } } return PROV[best]; }
export const fmtN = n => Math.round(n).toLocaleString(DATE_LOC);

// ============================================================ yapay zekâ
function aiTurn(g) {
  for (const c of CID) {
    const k = g.c[c]; if (!k.alive || c === g.player || c === "reb") continue;
    const inc = incomeBase(g, c), atw = k.wars.length > 0;
    // asker toplama
    const target = inc * (atw ? 420 : 260);
    const have = armyTotal(g, c);
    if (have < target && k.gold > 25) {
      const n = Math.max(0, Math.min(Math.round((k.gold * (atw ? 0.5 : 0.25)) / 6) * 1000, k.mp * 0.6, target - have));
      if (n >= 2000) {
        const where = frontCity(g, c) || COUNTRIES[c].cap;
        if (g.owner[where] === c && !g.siege[where]) recruit(g, c, where, Math.round(n / 1000) * 1000);
      }
    }
    // hazine taşarsa: sınır kalelerini güçlendir, yoksa israf
    if (k.gold > inc * 30) {
      const fc = frontCity(g, c) || PIDS.find(p => g.owner[p] === c && g.fort[p] < 3);
      if (fc && g.fort[fc] < 4) fortify(g, c, fc);
      else k.gold -= k.gold * 0.02;
    }
    // donanma
    const fl = fleetTotal(g, c), ports = PIDS.filter(p => g.owner[p] === c && GEO.isPort[p]);
    const navalFoe = k.wars.some(e => fleetTotal(g, e) > 0);
    if (ports.length && fl < inc * (navalFoe ? 0.7 : 0.35) && k.gold > 80) {
      const p = g.fleets.find(f => f.o === c && !f.path) ? g.fleets.find(f => f.o === c && !f.path).p : ports.sort((a, b) => PROV[b].inc - PROV[a].inc)[0];
      buildShips(g, c, p, Math.min(30, Math.floor(k.gold * 0.25 / 2.5)));
    }
    // ordular
    for (const a of g.armies.filter(x => x.o === c && !x.ship)) {
      if (a.path.length) continue;
      if (!atw) { if (g.owner[a.p] !== c && !allied(g, c, g.owner[a.p])) sendHome(g, a); continue; }
      if (g.siege[a.p] && g.siege[a.p].by === c) continue;    // kuşatmayı sürdür
      const t = pickTarget(g, a);
      if (t) { const path = landPath(g, a.p, t, c); if (path) { a.path = path.slice(1); continue; } }
      // karadan ulaşılamıyorsa: gemiyle çıkarma
      aiNaval(g, a);
    }
    // donanmalar: zayıf düşman donanmasına saldır
    if (atw) for (const f of g.fleets.filter(x => x.o === c && !x.path && !x.carry.length)) {
      let best = null, bs = Infinity;
      for (const e of g.fleets) if (atWar(g, c, e.o) && !e.path && f.n >= e.n * 0.9) { const sp = seaPath(f.p, e.p); if (sp && sp.len < bs) { bs = sp.len; best = e; } }
      if (best && bs < 1400) orderSail(g, f.id, best.p);
    }
  }
  // isyancılar yerinde kalır
  if (g.court && g.player === "osm") guardTurn(g);
}
// Padişahlıkta harita yok: oyuncunun seferde olmayan orduları kendi topraklarını kendileri savunur.
//  Kuşatılan ya da düşman ordusu girmiş kendi şehrine en yakın, yeterince güçlü ordu yürür; başkente yakın
//  düşman varsa bir ordu başkente çekilir; yabancı topraktaki boşta ordu (savaş yoksa) evine döner.
function guardTurn(g) {
  const c = g.player, k = g.c[c], P = g.court.pad, inSefer = new Set(P && P.sefer ? P.sefer.ids || [] : []);
  const mine = g.armies.filter(a => a.o === c && !a.ship && !inSefer.has(a.id));
  if (!k.wars.length) { for (const a of mine) if (!a.path.length && g.owner[a.p] !== c && !allied(g, c, g.owner[a.p])) sendHome(g, a); return; }
  const foeAt = p => g.armies.filter(b => b.p === p && atWar(g, c, b.o)).reduce((t, b) => t + b.n, 0);
  // tehdit altındaki kendi şehirleri: kuşatma ya da içinde düşman ordusu; ayrıca düşmanın aldığı eski şehirlerimiz
  const threats = [];
  for (const p of PIDS) {
    const o = g.owner[p], f = foeAt(p);
    if (o === c && (f > 0 || (g.siege[p] && atWar(g, c, g.siege[p].by)))) threats.push({ p, f, w: PROV[p].inc + (PROV[p].cap ? 40 : 0) + (p === "istanbul" ? 100 : 0) });
    else if (atWar(g, c, o) && g.rebFrom && g.rebFrom[p] === c) threats.push({ p, f, w: PROV[p].inc * 0.6 });
  }
  threats.sort((a, b) => b.w - a.w);
  const busy = new Set();
  for (const T of threats) {
    let best = null, bd = Infinity;
    for (const a of mine) {
      if (busy.has(a.id) || a.n < Math.max(3000, T.f * 0.9)) continue;
      if (a.path.length && a.path[a.path.length - 1] === T.p) { best = a; bd = 0; break; }
      if (g.siege[a.p] && g.siege[a.p].by === c) continue;
      const d = dist(pxy(a.p), pxy(T.p)); if (d < 760 && d < bd) { bd = d; best = a; }
    }
    if (!best) continue;
    busy.add(best.id);
    if (best.p === T.p || (best.path.length && best.path[best.path.length - 1] === T.p)) continue;
    const path = landPath(g, best.p, T.p, c); if (path) best.path = path.slice(1);
  }
  // başkent: yakında düşman varsa ve içinde ordu yoksa en yakın boştaki ordu gelsin
  const cap = COUNTRIES[c].cap;
  if (g.owner[cap] === c && !mine.some(a => a.p === cap || (a.path.length && a.path[a.path.length - 1] === cap))) {
    const near = g.armies.some(b => atWar(g, c, b.o) && dist(pxy(b.p), pxy(cap)) < 420);
    if (near) {
      const a = mine.filter(x => !busy.has(x.id) && !x.path.length && x.n >= 5000).sort((x, y) => dist(pxy(x.p), pxy(cap)) - dist(pxy(y.p), pxy(cap)))[0];
      if (a) { const path = landPath(g, a.p, cap, c); if (path) { a.path = path.slice(1); busy.add(a.id); } }
    }
  }
}
function frontCity(g, c) {
  let best = null, bd = Infinity;
  const enemies = g.c[c].wars;
  if (!enemies.length) return null;
  for (const p of PIDS) if (g.owner[p] === c && !g.siege[p]) for (const q of PIDS) if (enemies.includes(g.owner[q])) { const d = dist(pxy(p), pxy(q)); if (d < bd) { bd = d; best = p; } }
  return best;
}
function pickTarget(g, a) {
  const c = a.o; let best = null, bs = Infinity;
  // yalnız kendi toprağına yakın şehirler: Fransa Kafkasya'da kale almaz
  const home = c === g.player ? null : PIDS.filter(q => g.owner[q] === c).map(pxy);
  for (const p of PIDS) {
    const o = g.owner[p];
    if (!atWar(g, c, o)) continue;
    const d = dist(pxy(a.p), pxy(p));
    if (d > 900) continue;
    if (home && home.length) { const xy = pxy(p); if (!home.some(h => dist(h, xy) <= 500)) continue; }
    const def = g.armies.filter(b => b.p === p && (b.o === o || allied(g, b.o, o))).reduce((t, b) => t + b.n, 0);
    if (def > a.n * 1.15) continue;
    const s = d * (1 + g.fort[p] * 0.15) - PROV[p].inc * 8 - (PROV[p].cap ? 120 : 0) + def / 400;
    if (s < bs) { bs = s; best = p; }
  }
  // tehlikedeki kendi şehrine dön
  for (const p of PIDS) if (g.owner[p] === c && g.siege[p]) { const d = dist(pxy(a.p), pxy(p)); if (d < 500 && d * 0.6 < bs) { bs = d * 0.6; best = p; } }
  return best;
}
function aiNaval(g, a) {
  const c = a.o;
  const f = g.fleets.find(x => x.o === c && x.p === a.p && !x.path && x.n >= 15);
  if (f) {
    let best = null, bd = Infinity;
    for (const p of PIDS) if (GEO.isPort[p] && atWar(g, c, g.owner[p])) {
      const def = g.armies.filter(b => b.p === p && b.o === g.owner[p]).reduce((t, b) => t + b.n, 0);
      if (def > a.n) continue;
      const sp = seaPath(a.p, p); if (sp && sp.len < bd && sp.len < 1500) { bd = sp.len; best = p; }
    }
    if (best) { orderSail(g, f.id, best, [a.id]); return; }
  }
  // limanda donanma yoksa: en yakın kendi limanına git, donanmayı oraya çağır
  if (!GEO.isPort[a.p]) {
    let best = null, bd = Infinity;
    for (const p of PIDS) if (g.owner[p] === c && GEO.isPort[p]) { const d = dist(pxy(a.p), pxy(p)); if (d < bd) { bd = d; best = p; } }
    if (best && bd < 600) { const path = landPath(g, a.p, best, c); if (path) a.path = path.slice(1); }
  } else {
    const idle = g.fleets.find(x => x.o === c && !x.path && !x.carry.length && x.p !== a.p);
    if (idle && Math.random() < 0.5) orderSail(g, idle.id, a.p);
  }
}
function aiPeace(g, R) {
  for (const a of CID) for (const b of g.c[a].wars) {
    if (a > b) continue;
    const len = monthIdx(g) - (g.c[a].warStart[b] || 0);
    if (a === "reb" || b === "reb") continue;
    const pl = a === g.player ? a : b === g.player ? b : null;
    const sc = warScore(g, a, b);
    if (!pl) {
      if (len > 8 && (Math.abs(sc) >= 5 && Math.random() < 0.35 || Math.random() < 0.05 + len / 400)) makePeace(g, a, b);
    } else {
      const ai = pl === a ? b : a, sAI = warScore(g, ai, pl);
      if (len > 6 && sAI <= -4 && Math.random() < 0.25 && !R.asks.some(x => x.kind === "peaceOffer")) R.asks.push({ kind: "peaceOffer", from: ai, tribute: sAI <= -8 });
    }
  }
  // isyancıların elindeki şehir zamanla eski sahibine döner (uzlaşma)
  for (const p of PIDS) if (g.owner[p] === "reb") {
    g.rebT = g.rebT || {}; g.rebT[p] = (g.rebT[p] || 0) + 1;
    const back = (g.rebFrom || {})[p];
    if (g.rebT[p] > 16 && back && g.c[back].alive && Math.random() < 0.15) {
      g.owner[p] = back; delete g.rebT[p]; g.armies = g.armies.filter(a => !(a.o === "reb" && a.p === p));
      logEv(g, PROV[p].name + _t(" yatıştı"), _t`${PROV[p].name} isyancıları af karşılığında silah bıraktı; şehir yeniden ${sifat(COUNTRIES[back].short)} idaresinde.`, "olay", [back]);
    }
  }
  // isyancılar: bir süre sonra dağılır
  for (const e of [...g.c.reb.wars]) if (!g.armies.some(x => x.o === "reb") && !PIDS.some(p => g.owner[p] === "reb")) makePeace(g, "reb", e, true);
  // yapay zekâ savaş ilanları (seyrek)
  if (Math.random() < 0.05) {
    const a = CID[Math.floor(Math.random() * CID.length)];
    const A = g.c[a];
    if (A.alive && a !== g.player && !["reb", "fel"].includes(a) && A.wars.length === 0) {
      const nb = new Set(); for (const p of PIDS) if (g.owner[p] === a) for (const q of GEO.adj[p]) if (g.owner[q] !== a) nb.add(g.owner[q]);
      for (const b of nb) {
        if (!g.c[b] || !g.c[b].alive || b === "reb" || allied(g, a, b) || (A.truce[b] || 0) > monthIdx(g)) continue;
        if (A.rel[b] < -15 && power(g, a) > power(g, b) * 1.9 && Math.random() < 0.25) {
          declare(g, a, b); callAllies(g, b, a);
          if (b === g.player) R.events.push({ t: bas(devlet(COUNTRIES[a].short)) + _t(" savaş ilan etti!"), x: bas(devlet(COUNTRIES[a].name)) + _t(" sınırlarına asker yığdı ve savaş ilan etti. Ordularını topla."), who: [a, b], war: true });
          break;
        }
      }
    }
  }
}

// ============================================================ tarih
const api = g => ({
  revolt(p, n, owner) { const o = owner || g.owner[p]; if (o === g.player || !g.c[o].alive) { } declare(g, "reb", g.owner[p], true); g.c.reb.alive = true; addArmy(g, "reb", p, n, { mor: 0.7 }); },
  unrest(c, amt, months) { g.c[c].unrest += amt; g.c[c].unrestT = months; },
  boost(c, gold) { g.c[c].gold += gold; g.c[c].pres += 5; },
  loot(v, t, gold) { const x = Math.min(gold, Math.max(0, g.c[v].gold)); g.c[v].gold -= gold; g.c[t].gold += x; g.c[v].unrest += 0.05; g.c[v].unrestT = 12; },
  smash(c, f) { for (const a of g.armies) if (a.o === c) a.n = Math.round(a.n * (1 - f)); g.armies = g.armies.filter(a => a.n >= 200); },
  secede(p, nc, from, n) { if (g.owner[p] !== from) return; setOwner(g, p, nc); g.fort[p] = Math.max(g.fort[p], 3); g.c[nc].ruler = [...COUNTRIES[nc].ruler]; for (const j of CID) g.c[nc].rel[j] = g.c[nc].rel[j] || 0; declare(g, nc, from); addArmy(g, nc, p, n, { mor: 0.9 }); g.c[nc].gold = 80; g.c[nc].mp = 20000; },
});
function nearestOwn(g, c, p, port = false) {
  if (g.owner[p] === c && (!port || GEO.isPort[p])) return p;
  let best = null, bd = Infinity;
  for (const q of PIDS) if (g.owner[q] === c && (!port || GEO.isPort[q])) { const d = dist(pxy(q), pxy(p)); if (d < bd) { bd = d; best = q; } }
  return best;
}
// Tarih oyun başlayana kadar gerçektir; ondan sonra kurgu. Olaylar kayabilir, olmayabilir;
// kimin savaşacağı ilişkilere ve güce, kimin toprak alacağı gerçek savaşlara bağlıdır.
const roll = p => Math.random() < p;
function fictionFate(g, e) {
  const pl = g.player, aw = (a, b) => g.c[a] && g.c[b] && atWar(g, a, b);
  if (e.peace) return aw(e.peace[0], e.peace[1]);
  if (e.cede) return e.cede.every(([p, to]) => g.owner[p] !== to && aw(g.owner[p], to) && (to !== pl || power(g, pl) > power(g, g.owner[p]) * 0.8) && g.owner[p] !== pl) && roll(0.75);
  if (e.annex) return e.annex.every(c => g.c[c] && g.c[c].alive) && !e.annex.includes(pl) && roll(0.7);
  if (e.war) {
    const [a, d] = e.war; if (a === pl) return true;
    if (allied(g, a, d)) return false;
    let p = Math.max(0.2, Math.min(0.9, 0.6 - ((g.c[a].rel[d] || 0) / 150)));
    if (d === pl && power(g, pl) > power(g, a) * 1.5) p *= 0.5;
    return roll(p);
  }
  return roll(e.fx ? 0.7 : 0.85);
}
function history(g, R) {
  const now = monthIdx(g);
  if (g.histStart == null) g.histStart = now - 1;
  if (!g.drift) g.drift = {};
  // hükümdarlar: başlangıçtan sonra ölüm tarihleri kayar (anahtar dilden bağımsız: eski kayıtların uzun anahtarı kısaltılır)
  if (!g.sucK) { g.sucK = 1; for (const o of [g.sucDone, g.drift]) for (const k of Object.keys(o)) { const q = k.split("|"); if (q.length > 3) { o[q.slice(0, 3).join("|")] = o[k]; delete o[k]; } } }
  for (const s of SUCCESSION) {
    const key = s.slice(0, 3).join("|"), base = s[0] * 12 + s[1] - 1; if (g.sucDone[key] || base > now) continue;
    if (base > g.histStart) { if (g.drift[key] == null) g.drift[key] = Math.floor(Math.random() * 31); if (base + g.drift[key] > now) continue; }
    g.sucDone[key] = 1;
    const c = s[2]; if (!g.c[c] || !g.c[c].alive) continue;
    if (c === g.player && g.mode === "sehzade") continue;
    g.c[c].ruler = [s[3], s[4]];
    logEv(g, COUNTRIES[c].short + ": " + s[3], s[5], "hukumdar", [c]);
    if (c === g.player) R.events.push({ t: _t("Yeni ") + COUNTRIES[c].title.toLowerCase() + ": " + s[3], x: s[5] + _t("\n\nArtık devletin dümeninde o var; sen de onun gözü ve aklısın."), who: [c], ruler: true });
  }
  // olaylar
  for (let i = 0; i < EVENTS.length; i++) {
    const e = EVENTS[i], base = e.y * 12 + e.m - 1; if (g.evDone[i] || base > now) continue;
    const fiction = base > g.histStart;
    if (fiction && !(e.war && e.war[0] === g.player)) { if (g.drift[i] == null) g.drift[i] = Math.floor(Math.random() * 11); if (base + g.drift[i] > now) continue; }
    g.evDone[i] = 1;
    if (e.who.some(c => c !== "fel" && g.c[c] && !g.c[c].alive)) continue;
    if (e.who[0] === "fel" && !g.c.fel.alive) continue;
    const mine = e.who.includes(g.player);
    if (fiction && !fictionFate(g, e)) {
      if (!e.peace && (mine || e.who.some(c => allied(g, c, g.player) || atWar(g, c, g.player)) || e.lepanto || e.armada)) logEv(g, _t("Tarih başka aktı"), _t`Gerçek tarihte ${MONTHS_TR[e.m - 1]} ${e.y}: "${e.t}". Bu dünyada olmadı.`, "tarih", e.who);
      continue;
    }
    const agg = e.who[0], def = e.who[1];
    if (e.war && mine && agg === g.player) { R.events.push({ ...e, idx: i, ask: "war" }); continue; }
    if (e.peace && mine && atWar(g, e.peace[0], e.peace[1])) { R.events.push({ ...e, idx: i, ask: "peace" }); continue; }
    if (e.annex && mine) { R.events.push({ ...e, idx: i, ask: "annex" }); continue; }
    if (e.league && ["isp", "ven", "pap"].includes(g.player)) { R.events.push({ ...e, idx: i, ask: "league" }); continue; }
    applyEvent(g, e, i);
    const shown = mine || e.who.some(c => allied(g, c, g.player) || atWar(g, c, g.player)) || e.lepanto || e.armada || e.cede;
    logEv(g, e.t, e.x, "tarih", e.who);
    R.events.push({ ...e, idx: i, info: true, quiet: !shown });
  }
}
export function applyEvent(g, e, i, choice = "yes") {
  const A = api(g);
  const pl = g.player;
  if (e.war && choice === "yes") {
    if (!atWar(g, e.war[0], e.war[1])) { declare(g, e.war[0], e.war[1], true); callAllies(g, e.war[1], e.war[0]); }
    for (const [p, c, n] of e.spawn || []) { const where = c === pl ? nearestOwn(g, c, p) : p; if (where) addArmy(g, c, where, c === pl ? n * 0.6 : n, { mor: 0.9 }); }
    for (const [p, c, n] of e.fleet || []) { const where = nearestOwn(g, c, p, true) || p; if (where && c !== pl) addFleet(g, c, where, n, { mor: 0.9 }); else if (where) addFleet(g, c, where, Math.round(n * 0.5), { mor: 0.9 }); }
    for (const [x, y] of e.ally || []) if (!atWar(g, x, e.war[1])) { if (x !== pl) declare(g, x, e.war[1], true); }
    if (e.end) g.ends.push({ a: e.war[0], b: e.war[1], at: e.end[0] * 12 + e.end[1] - 1 });
  }
  if (e.war && choice === "no") { g.c[e.war[0]].pres -= 5; }
  if (e.peace && (choice === "yes" || !e.who.includes(pl))) makePeace(g, e.peace[0], e.peace[1]);
  if (e.cede && (choice === "yes")) for (const [p, to] of e.cede) {
    const from = g.owner[p];
    if (from === to || !e.who.includes(from)) continue;
    if ((from === pl || to === pl) && !e.peace) continue;      // oyuncunun toprağı savaşla el değiştirir
    if ((from === pl || to === pl) && choice !== "yes") continue;
    setOwner(g, p, to);
    for (const a of g.armies) if (a.p === p && a.o === from) sendHome(g, a);
  }
  if (e.tribute && choice === "yes") { const [f, t, amt, once] = e.tribute; if (g.c[f].alive && g.c[t].alive) g.tributes.push({ from: f, to: t, amt, once: !!once, until: monthIdx(g) + 96 }); }
  if (e.rel) { const [a, b, v] = e.rel; g.c[a].rel[b] += v; g.c[b].rel[a] += v; }
  if (e.fx && choice === "yes") e.fx(g, A);
  if (e.league && choice === "yes") {
    for (const c of ["isp", "ven", "pap"]) for (const d of ["isp", "ven", "pap"]) if (c < d && g.c[c].alive && g.c[d].alive) ally(g, c, d);
    if (atWar(g, "osm", "ven") || g.player === "ven") for (const c of ["isp", "pap"]) if (g.c[c].alive && !atWar(g, c, "osm") && (c !== pl || choice === "yes")) declare(g, c, "osm");
  }
  if (e.lepanto && atWar(g, "osm", "ven")) {
    const leagueFleet = addFleet(g, "isp", "sicilya", pl === "osm" ? 190 : 210, { mor: 1, league: true });
    let target = null, tn = 0;
    for (const f of g.fleets) if (f.o === "osm" && f.n > tn && seaPath("sicilya", f.p)) { tn = f.n; target = f; }
    if (target) orderSail(g, leagueFleet.id, target.p);
  }
  if (e.armada && g.c.isp.alive && pl !== "isp") {
    const f = g.fleets.find(x => x.o === "isp" && x.p === "galicya"); if (f) { f.armada = true; const t = g.fleets.find(x => x.o === "ing"); orderSail(g, f.id, t ? t.p : "plymouth"); }
  }
  if (e.annex && choice === "yes") { const [c, by] = e.annex; if (g.c[c].alive && g.c[by].alive) { if (c === pl) { declare(g, by, c); addArmy(g, by, nearestOwn(g, by, "madrid") || "madrid", 40000); } else annex(g, c, by); } }
  void i;
}

// ============================================================ kayıt
export const hooksR = { migrate: null, isPort: p => !!GEO.isPort[p] };
export function saveRealm() { if (!G) return; try { localStorage.setItem(REALM_KEY, JSON.stringify(G)); } catch (e) {} }
export function loadRealm() {
  try { const raw = localStorage.getItem(REALM_KEY); if (!raw) return null; const g = JSON.parse(raw); if (!g || g.v !== 1) return null; if (!g.court && hooksR.migrate) hooksR.migrate(g); buildGeo(); G = g; return g; } catch (e) { return null; }
}
// kayıt yuvaları (0.70.0): canlı kayıt REALM_KEY'de; üç yuvaya kopyası alınır ve oradan geri yüklenir
const slotKeyR = i => "throne_realm_slot_" + i;
export function realmSlotInfo(i) {
  try { const raw = localStorage.getItem(slotKeyR(i)); if (!raw) return null; const g = JSON.parse(raw); if (!g || g.v !== 1) return null;
    return { y: g.y, m: g.m, ruler: g.c && g.c[g.player] ? g.c[g.player].ruler[0] : "", player: g.player, at: g.savedAt || 0, mode: g.mode }; } catch (e) { return null; }
}
export function saveRealmSlot(i) { if (!G) return false; try { G.savedAt = Date.now(); localStorage.setItem(slotKeyR(i), JSON.stringify(G)); return true; } catch (e) { return false; } }
export function realmSlotRaw(i) { try { return localStorage.getItem(slotKeyR(i)); } catch (e) { return null; } }
export function putRealmRaw(raw) { try { localStorage.setItem(REALM_KEY, raw); return true; } catch (e) { return false; } }
export function delRealmSlot(i) { try { localStorage.removeItem(slotKeyR(i)); } catch (e) {} }
export const hasRealmSave = () => { try { return !!localStorage.getItem(REALM_KEY); } catch (e) { return false; } };
