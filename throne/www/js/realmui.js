// Cihan arayüzü: devlet seçimi, harita etkileşimi, paneller, aylık tur akışı, olaylar ve cülus.
import { COUNTRIES, CID, PROV, PIDS, MONTHS_TR } from "./world.js";
import {
  G, setG, newRealm, loadRealm, saveRealm, endMonth, buildGeo, GEO, landPath, seaPath, nodeXY, pxy,
  orderMove, orderSail, recruit, buildShips, fortify, splitArmy, mergeHere, diplo, answerCall, applyEvent, makePeace,
  income, upkeep, incomeBase, finance, shipCost, armyTotal, fleetTotal, mpMax, power, atWar, allied, dateStr, monthIdx, fmtN, warScore, ownedBy, hasRealmSave,
  tradeWith, spied, neighbors, intentOf,
} from "./realm.js";
import { showIhsan, checkNisan, showNisan } from "./rewards.js";
import { drawWorld, hitTest, cam, clampCam, focusOn, screenToWorld, provAt, kfmt, soldier, banner, galley } from "./worldmap.js";
import { drawBattle, BATTLE_LEN } from "./battle.js";
import { drawTalker } from "./talker.js";
import { person } from "./life.js";
import { $, esc, clamp } from "./util.js";
import { modal, closeModal, toast } from "./ui.js";
import { sound } from "./audio.js";
import { newCourt, courtMonth, successionScene, PASHAS, alivePashas, armyOfPasha, pashaAge, setOffice, dismiss, execute, assignGen, appointScene,
  ensureCourt, culusScene, nizamWord, bribe, inspect, borrow, repay, build, buildCost, techCost, techLock, upgradeTech, trainFleet, bribeGarrison, setPolicy, POLICIES, scaledCost } from "./court.js";
import { SECTORS, compliance, BUILDINGS, BUILDING, TECHS } from "./devlet.js";
import { showCourt, courtActive, drawCourtFrame } from "./courtui.js";

const U = {
  open: false, mode: "play", pick: null, sel: null, target: null, hover: null, preview: null,
  anim: null, battleQ: [], battle: null, busy: false, auto: false, t0: performance.now(), onClose: null, montage: null,
};
const el = id => $(id);
const cv = () => el("rw-map");

// ============================================================ giriş/çıkış
export function openRealm(o = {}) {
  buildGeo();
  U.open = true; U.onClose = o.onClose || null;
  el("realm").hidden = false;
  document.documentElement.classList.add("realm-on");
  if (o.mode === "continue") { if (!loadRealm()) { toast("Kayıt bulunamadı."); return showPick(); } ensureCourt(G); startPlay(); setTimeout(() => { if (U.open && $("modal").hidden) showIhsan("cihan"); }, 1200); }
  else if (o.mode === "sehzade") startMontage(o.name || "Şehzade", o.traits, o.rels);
  else showPick();
  if (!U.loop) { U.loop = true; requestAnimationFrame(loop); }
}
export function closeRealm() {
  if (G && U.mode === "play") saveRealm();
  U.open = false; U.auto = false;
  el("realm").hidden = true;
  document.documentElement.classList.remove("realm-on");
  if (U.onClose) U.onClose();
}
export const realmOpen = () => U.open;
export { hasRealmSave };

// ============================================================ devlet seçimi
function showPick() {
  U.mode = "pick";
  if (!G || G.turn > 0 || U.pickTemp !== true) { setG(newRealm("osm")); U.pickTemp = true; }
  el("rw-pick").hidden = false; el("rw-ui").hidden = true;
  const list = CID.filter(c => COUNTRIES[c].play);
  el("rw-plist").innerHTML = list.map(c => {
    const k = COUNTRIES[c];
    const soon = c !== "osm";
    return `<button type="button" class="rw-pc${soon ? " soon" : ""}" data-pc="${c}" style="--c:${k.col}"><i></i><b>${esc(k.short)}</b><small>${esc(k.title)} ${esc(k.ruler[0])}</small><em>${soon ? "Yakında" : esc(k.diff || "")}</em></button>`;
  }).join("");
  pickCountry(U.pick || "osm");
}
function pickCountry(c) {
  U.pick = c;
  const k = COUNTRIES[c], g = G;
  for (const b of el("rw-plist").querySelectorAll(".rw-pc")) b.classList.toggle("on", b.dataset.pc === c);
  const ps = ownedBy(g, c), inc = incomeBase(g, c), arm = armyTotal(g, c), fl = fleetTotal(g, c);
  const wars = g.c[c].wars.map(x => COUNTRIES[x].short), allies = g.c[c].allies.map(x => COUNTRIES[x].short);
  el("rw-pinfo").innerHTML = `<h2 style="--c:${k.col}">${esc(k.name)}</h2>
    <p class="rw-ruler">${esc(k.title)} <b>${esc(k.ruler[0])}</b> · ${1566 - k.ruler[1]} yaşında · Zorluk: ${esc(k.diff || "-")}</p>
    <p>${esc(k.blurb || "")}</p>
    <div class="rw-stats"><span><b>${ps.length}</b> şehir</span><span><b>${Math.round(inc)}</b> bin altın/ay</span><span><b>${kfmt(arm)}</b> asker</span><span><b>${fl}</b> gemi</span></div>
    ${wars.length ? `<p class="rw-war">Savaşta: ${esc(wars.join(", "))}</p>` : ""}${allies.length ? `<p class="rw-ally">Müttefik: ${esc(allies.join(", "))}</p>` : ""}
    <h3>Seni bekleyen tarih</h3><ul class="rw-dates">${(k.dates || []).map(d => `<li>${esc(d)}</li>`).join("")}</ul>
    ${c === "osm" ? `<p class="rw-tip">Divan, paşalar, kardeş meselesi ve kurtarılabilir vezirler bu devlette.</p>` : `<p class="rw-war">Bu devlet yakında oynanabilir olacak. Şimdilik Osmanlı'yı derinleştiriyoruz.</p>`}
    <div class="rw-acts"><button type="button" class="b main" data-rw="start"${c === "osm" ? "" : " disabled"}>${esc(k.short)} ile başla</button><button type="button" class="b s" data-rw="back">Geri</button></div>`;
  const cap = PROV[k.cap]; if (cap) cam.tx = [cap.x, cap.y, 0.75];
  sound("click");
}
function startPick() {
  const c = U.pick || "osm";
  if (c !== "osm") return;
  setG(newRealm(c)); U.pickTemp = false;
  G.court = newCourt(G);
  G.c.osm.gold = Math.round(incomeBase(G, "osm") * 4);    // hazine kanunî günlerden kalma ama sanıldığı kadar dolu değil
  startPlay(true);
}
function startPlay(fresh) {
  U.mode = "play"; U.sel = null; U.target = null;
  el("rw-pick").hidden = true; el("rw-ui").hidden = false;
  const cap = PROV[COUNTRIES[G.player].cap] || PROV[ownedBy(G, G.player)[0]];
  if (cap) cam.tx = [cap.x, cap.y, 1.0];
  renderAll();
  if (fresh) {
    const k = COUNTRIES[G.player], c = G.c[G.player];
    story(G.mode === "sehzade" ? "Cülûs-ı Hümâyun" : k.name,
      G.mode === "sehzade"
        ? "Aralık 1574. Baban Sultan Selim vefat etti. Tarih bu kez başka türlü aktı: Divan ve yeniçeriler Kütahya'da büyüyen şehzadeyi tahta çağırdı.\n\nArtık padişahsın. Hazine, ordular ve donanma senin emrinde; Venedik barışı yeni imzalandı, Tunus yeni alındı. Doğuda Safevî tahtı sarsılıyor, kuzeyde Moskova güçleniyor.\n\nHaritada bir orduya ya da donanmaya dokun, sonra hedef göster. Bir şehre dokunup asker topla, gemi yap, kaleni güçlendir. Hazır olduğunda 'Ay geçir'e bas."
        : dateStr() + ". " + k.title + " " + c.ruler[0] + " tahtta.\n\n" + (k.blurb || "") + "\n\nHaritada bir orduya ya da donanmaya dokun, sonra gideceği yeri göster. Bir şehre dokunarak asker toplayabilir, gemi yapabilir, kaleyi güçlendirebilirsin. Diğer devletlerle savaş, barış ve ittifak için onların toprağına dokun. Hazır olduğunda 'Ay geçir'e bas; ordular yürür, donanmalar yelken açar, tarih akar.",
        G.mode !== "sehzade" && G.player === "osm" && G.court ? [{ text: "Devam", main: true, fn: () => showCourt(culusScene(), G, () => { renderAll(); saveRealm(); }) }] : null);
  }
  saveRealm();
}

// ============================================================ cülus (şehzade yolu)
function startMontage(name, traits, rels) {
  U.mode = "montage"; el("rw-pick").hidden = true; el("rw-ui").hidden = true;
  setG(newRealm("osm", { mode: "sehzade", rulerName: "Sultan " + name }));
  G.court = newCourt(G, { traits: traits || null, rels: rels || null });
  G.c.osm.gold = Math.round(incomeBase(G, "osm") * 3);
  U.montage = { t0: performance.now(), name, traits, rels, crisis: 0 };
  el("rw-battle").hidden = false;
}
// Taht kavgası: yıllar akışının sonunda, cülustan önce
function succession() {
  const M = U.montage; M.crisis = 1;
  showCourt(successionScene(M.traits, M.rels), G, r => {
    if (r.crowned) {
      G.court.murad = r.muradAlive === "esir" ? { st: "esir", ten: 0 } : r.muradAlive ? { st: "ilk", ten: 0 } : { st: "olu", ten: 0 };
      M.crisis = 2; M.t0 = performance.now() - 5200;
      return;
    }
    // oyun sonu: yeniden dene ya da çık
    story(r.exile ? "Sürgün" : r.spared ? "Kafeste bir ömür" : "Kanun işledi", (r.text || "") + "\n\nTarih bu kez seni yazmadı. Ama hikâye yeniden denenebilir: Kütahya'daki o geceye dön.", [
      { text: "O geceye dön, yeniden dene", main: true, fn: () => { closeModal(); M.crisis = 0; M.t0 = performance.now() - 5000; } },
      { text: "Ana menüye çık", fn: () => { closeModal(); U.montage = null; el("rw-battle").hidden = true; closeRealm(); } }]);
  });
}
function drawMontage(ctx, w, h, t) {
  // 0–5 sn: yıllar akar, şehzade büyür · 5–11 sn: cülus töreni
  if (t < 5.2) {
    const k = t / 5.2, year = Math.min(1574, 1566 + Math.floor(k * 9));
    const seasons = [["#e9d39a", "#b9a46a"], ["#cfe0b0", "#8aa860"], ["#e8c48a", "#b07a3a"], ["#dfe6ee", "#b8c4cc"]];
    const s = seasons[Math.floor(t * 1.6) % 4];
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // akan yaprak/kar
    for (let i = 0; i < 40; i++) { const x = (i * 97 + t * 60 * (1 + i % 3)) % w, y = (i * 53 + t * 90) % h; ctx.fillStyle = Math.floor(t * 1.6) % 4 === 3 ? "rgba(255,255,255,.8)" : "rgba(180,90,40,.5)"; ctx.beginPath(); ctx.arc(x, y, 2 + i % 3, 0, Math.PI * 2); ctx.fill(); }
    const age = 12 + k * 8;
    const look = { full: true, age, beard: age > 17 ? "#4a2a16" : null, beardLen: Math.max(0, (age - 16) * 0.1), mustache: age > 16, hat: "kavuk", top: age > 18 ? "#7a1f2b" : "#2f6b55", robe: age > 18 ? "#7a1f2b" : "#2f6b55", fur: "#6a4a2e", plume: true };
    const sz = Math.min(h * 0.75, w * 0.6) * (0.85 + k * 0.15);
    drawTalker(ctx, w / 2, h + sz * 0.03, sz, "sen", { t, look, expr: "dusunceli" });
    ctx.textAlign = "center"; ctx.fillStyle = "rgba(40,16,10,.85)"; ctx.font = "600 " + Math.max(28, h * 0.09) + "px Georgia, serif"; ctx.fillText(String(year), w / 2, h * 0.16);
    ctx.font = "italic " + Math.max(14, h * 0.03) + "px Georgia, serif";
    const notes = ["Kütahya'da güzler, kışlar geçti…", "Kılıç talimi, kitaplar, uzun akşam sofraları…", "Baban İstanbul'da hüküm sürdü; sen büyüdün.", "1574 kışı: İstanbul'dan bir ulak geldi."];
    ctx.fillText(notes[Math.min(3, Math.floor(k * 4))], w / 2, h * 0.16 + Math.max(24, h * 0.05));
    return;
  }
  const u = t - 5.2;
  // taht odası: kırmızı halı, altın taht, eğilen vezirler
  ctx.fillStyle = "#4a1a16"; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#6e2a22"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(w * (0.08 + i * 0.14), h * 0.3, w * 0.06, Math.PI, 0); ctx.lineTo(w * (0.14 + i * 0.14), h * 0.62); ctx.lineTo(w * (0.02 + i * 0.14), h * 0.62); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#3a6a8a"; for (let i = 0; i < 7; i++) { ctx.fillRect(w * (0.05 + i * 0.14), h * 0.32, w * 0.06, h * 0.16); }
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(0, h * 0.62, w, h * 0.02);
  ctx.fillStyle = "#8a1f22"; ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.64); ctx.lineTo(w * 0.58, h * 0.64); ctx.lineTo(w * 0.75, h); ctx.lineTo(w * 0.25, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5a2a1a"; ctx.fillRect(0, h * 0.64, w * 0.25, h); ctx.fillRect(w * 0.75, h * 0.64, w * 0.25, h);
  ctx.beginPath(); ctx.moveTo(0, h * 0.64); ctx.lineTo(w * 0.42, h * 0.64); ctx.lineTo(w * 0.25, h); ctx.lineTo(0, h); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w, h * 0.64); ctx.lineTo(w * 0.58, h * 0.64); ctx.lineTo(w * 0.75, h); ctx.lineTo(w, h); ctx.fill();
  // taht
  const tx = w / 2, ty = h * 0.66, ts = h * 0.28;
  ctx.fillStyle = "#d9b26a"; ctx.fillRect(tx - ts * 0.55, ty - ts * 0.9, ts * 1.1, ts * 0.9);
  ctx.fillStyle = "#b8923a"; ctx.beginPath(); ctx.moveTo(tx - ts * 0.65, ty - ts * 0.9); ctx.lineTo(tx, ty - ts * 1.35); ctx.lineTo(tx + ts * 0.65, ty - ts * 0.9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a1f22"; ctx.fillRect(tx - ts * 0.42, ty - ts * 0.7, ts * 0.84, ts * 0.55);
  // padişah tahta oturur
  const look = { full: true, age: 20, beard: "#4a2a16", beardLen: 0.45, mustache: true, hat: "kavuk", top: "#f4ede0", robe: "#7a1f2b", trim: "#e8c27a", fur: "#e8e0d0", plume: true };
  drawTalker(ctx, tx, ty - ts * 0.05, ts * 1.25, "sen", { t: u, look, expr: u > 3 ? "gururlu" : "dusunceli" });
  // vezirler eğilir
  for (let i = 0; i < 4; i++) {
    const side = i < 2 ? -1 : 1, x = tx + side * w * (0.22 + (i % 2) * 0.1), y = h * (0.86 + (i % 2) * 0.06);
    person(ctx, x, y, h * 0.22, { t: u * (u > 1.5 ? 1 : 0), act: u > 1.5 ? "bend" : "stand", dir: -side, robe: ["#3d5a44", "#2c4f7c", "#6a3a22", "#4a2c5a"][i], hat: "sarik" });
  }
  ctx.textAlign = "center";
  const a = Math.min(1, u / 1.2);
  ctx.globalAlpha = a; ctx.fillStyle = "#f4e2b0"; ctx.font = "600 " + Math.max(26, h * 0.075) + "px Georgia, serif";
  ctx.fillText("Cülûs-ı Hümâyun", w / 2, h * 0.13);
  ctx.font = "italic " + Math.max(15, h * 0.035) + "px Georgia, serif"; ctx.fillStyle = "#e8d2a0";
  ctx.fillText(G.c.osm.ruler[0] + " · Aralık 1574", w / 2, h * 0.13 + Math.max(26, h * 0.055));
  if (u > 2.5) { ctx.globalAlpha = Math.min(1, (u - 2.5)); ctx.font = Math.max(15, h * 0.032) + "px Georgia, serif"; ctx.fillStyle = "#f4e7cc"; ctx.fillText("\"Padişahım, devletinle bin yaşa!\"", w / 2, h * 0.27); }
  if (u > 4.5) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(u * 3); ctx.font = "italic " + Math.max(13, h * 0.026) + "px Georgia, serif"; ctx.fillText("Devam etmek için dokun", w / 2, h * 0.96); }
  ctx.globalAlpha = 1;
}
function endMontage() {
  U.montage = null; el("rw-battle").hidden = true;
  startPlay(true);
}

// ============================================================ döngü
function fit(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [ctx, r.width, r.height];
}
function loop(now) {
  if (!U.open) { U.loop = false; return; }
  requestAnimationFrame(loop);
  const t = (now - U.t0) / 1000;
  if (courtActive()) { drawCourtFrame(now); return; }
  if (U.montage) {
    const mt = Math.max(0, (now - U.montage.t0) / 1000);
    if (mt >= 5.2 && !U.montage.crisis && $("modal").hidden) { succession(); return; }
    if (U.montage.crisis === 1 || (mt >= 5.2 && U.montage.crisis !== 2)) return;
    const [ctx, w, h] = fit(el("rw-battle")); drawMontage(ctx, w, h, mt); return;
  }
  if (U.battle) {
    const [ctx, w, h] = fit(el("rw-battle")); const bt = (now - U.battle.t0) / 1000;
    drawBattle(ctx, w, h, U.battle.b, Math.max(0, Math.min(bt, (BATTLE_LEN[U.battle.b.kind] || 6) + 3)));
    if (U.battle.b.kind === "siege" && bt > BATTLE_LEN.siege) nextBattle();
    return;
  }
  if (!G) return;
  const [ctx, w, h] = fit(cv());
  if (cam.tx) { const [x, y, z] = cam.tx; cam.x += (x - cam.x) * 0.12; cam.y += (y - cam.y) * 0.12; cam.z += (z - cam.z) * 0.12; if (Math.abs(x - cam.x) < 1 && Math.abs(z - cam.z) < 0.005) cam.tx = null; }
  if (U.anim) { U.anim.k = Math.min(1, (now - U.anim.t0) / U.anim.dur); }
  drawWorld(ctx, w, h, G, { t, anim: U.anim, sel: U.sel, hover: U.hover, preview: U.preview, pickHi: U.mode === "pick" ? U.pick : null, noLabels: false });
  if (U.anim && U.anim.k >= 1) { const a = U.anim; U.anim = null; afterAnim(a); }
}

// ============================================================ tur akışı
function nextMonth() {
  if (U.busy || U.mode !== "play") return;
  U.busy = true; U.target = null; U.preview = null; setHint("");
  sound("page");
  U.snap = snapshot();
  const res = endMonth(G);
  if (G.court) courtMonth(G, res);
  U.res = res;
  U.anim = { t0: performance.now(), dur: res.moves.length || res.battles.length ? 1500 : 500, k: 0, moves: res.moves, battles: res.battles, conquests: res.conquests };
  renderTop();
}
function afterAnim(a) {
  const res = U.res;
  // oyuncunun savaşları ve büyük tarihî savaşlar sahnelenir
  const me = G.player;
  U.battleQ = [];
  for (const b of res.battles) if (b.A.o === me || b.B.o === me || b.league || b.armada) U.battleQ.push(b);
  for (const c of res.conquests) if (c.to === me || c.from === me) {
    U.battleQ.push({ kind: "siege", p: c.p, from: c.from, to: c.to, lost: c.from === me });
    toast((c.to === me ? "Fetih: " : "Kayıp: ") + PROV[c.p].name + (c.to === me && c.loot ? " (+" + c.loot + " bin altın ganimet)" : ""));
  }
  if (U.battleQ.length && U.auto && res.battles.some(b => b.A.o === me || b.B.o === me)) U.auto = false;
  nextBattle();
  void a;
}
function nextBattle() {
  const b = U.battleQ.shift();
  if (b) { U.battle = { b, t0: performance.now() }; el("rw-battle").hidden = false; sound(b.kind === "naval" ? "clang" : b.kind === "siege" ? "chime" : "hit"); return; }
  U.battle = null; el("rw-battle").hidden = true;
  processEvents();
}
function processEvents() {
  const res = U.res, q = [];
  for (const e of res.events) if (!e.quiet) q.push({ ev: e });
  for (const a of res.asks) q.push({ ask: a });
  U.evQ = q;
  for (const f of res.falls) if (f.c === G.player) { q.unshift({ over: true }); }
  nextEvent();
}
function nextEvent() {
  const it = U.evQ && U.evQ.shift();
  if (!it) { finishTurn(); return; }
  if (U.auto && (it.ask || (it.ev && (it.ev.ask || it.ev.war || it.ev.ruler)))) U.auto = false;
  if (it.over) { story("Devletin yıkıldı", "Son şehrin de düştü. " + COUNTRIES[G.player].name + " tarih sahnesinden çekildi.\n\nYeni bir devletle yeniden başlayabilirsin.", [{ text: "Devlet seç", main: true, fn: () => { closeModal(); showPick(); } }]); return; }
  if (it.ev && it.ev.court) { if (U.auto) U.auto = false; return showCourt(it.ev.court, G, () => { renderAll(); saveRealm(); setTimeout(nextEvent, 150); }); }
  if (it.ev) return eventModal(it.ev);
  return askModal(it.ask);
}
function finishTurn() {
  U.busy = false;
  saveRealm(); renderAll();
  if (G.court && G.court.collapsed && !G.court.overShown) { G.court.overShown = 1; story("Bir devrin sonu", "Devlet senin elinde çöktü. Tarih kitapları bu yılları 'büyük karışıklık' diye yazacak.\n\nYeniden başlayıp bu kez devleti kurtarmayı deneyebilirsin.", [{ text: "Yeniden başla", main: true, fn: () => { closeModal(); U.pickTemp = false; showPick(); } }, { text: "Haritaya bak", fn: () => closeModal() }]); return; }
  if (G.y === 1600 && G.m === 11 && !G.endShown) { G.endShown = true; endSummary(); return; }
  checkNisan();
  if (U.snap) { U.lastReport = { sn: U.snap, res: U.res }; if (!U.auto && reportOn()) showReport(U.snap, U.res); }
  if (U.auto) setTimeout(() => { if (U.auto && !U.busy && U.open && U.mode === "play") nextMonth(); }, 700);
}
function eventModal(e) {
  const pl = G.player, n = COUNTRIES;
  if (e.ask === "war") {
    const foe = e.war[1];
    return story(e.t, e.x + "\n\nTarih bu yolu yazdı. Ama karar senin.", [
      { text: "Savaşa gir (" + n[foe].short + ")", main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      { text: "Barışı koru", fn: () => { applyEvent(G, e, e.idx, "no"); doneEv(); } }]);
  }
  if (e.ask === "peace") {
    const other = e.peace[0] === pl ? e.peace[1] : e.peace[0];
    return story(e.t, n[other].name + " barış istiyor.\n\n" + e.x, [
      { text: "Barışı kabul et", main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      { text: "Savaş sürsün", fn: () => doneEv() }]);
  }
  if (e.ask === "annex") {
    return story(e.t, e.x, [{ text: pl === "isp" ? "Portekiz tacını al" : "Direneceğiz", main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      ...(pl === "isp" ? [{ text: "Vazgeç", fn: () => doneEv() }] : [])]);
  }
  if (e.ask === "league") {
    return story(e.t, e.x + "\n\nPapa seni de bu ittifaka çağırıyor.", [
      { text: "Kutsal İttifak'a katıl", main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      { text: "Uzak dur", fn: () => doneEv() }]);
  }
  return story(e.t, e.x, [{ text: "Devam", main: true, fn: () => doneEv() }]);
}
function doneEv() { closeModal(); renderAll(); setTimeout(nextEvent, 150); }
function askModal(a) {
  const n = COUNTRIES;
  if (a.kind === "call") {
    return story("Müttefikin yardım istiyor", n[a.enemy].name + ", müttefikin " + n[a.ally].name + "'na savaş açtı. Elçisi senden yardım bekliyor.", [
      { text: "Savaşa katıl", main: true, fn: () => { answerCall(G, true, a.ally, a.enemy); doneEv(); } },
      { text: "Reddet (ittifak bozulur)", fn: () => { answerCall(G, false, a.ally, a.enemy); doneEv(); } }]);
  }
  if (a.kind === "peaceOffer") {
    if (!atWar(G, G.player, a.from)) return doneEv();
    const tr = a.tribute && G.c[a.from].gold > 30 ? Math.round(G.c[a.from].gold * 0.3) : 0;
    return story(n[a.from].short + " barış istiyor", n[a.from].name + " elçisi huzurunda. Savaş onlar için kötü gidiyor; barış istiyorlar." + (tr ? " Barış için " + tr + " bin altın tazminat öneriyorlar." : "") + "\n\nBarışta ele geçirdiğin şehirler sende kalır.", [
      { text: "Barışı kabul et", main: true, fn: () => { makePeace(G, G.player, a.from); if (tr) { G.c[a.from].gold -= tr; G.c[G.player].gold += tr; } doneEv(); } },
      { text: "Savaş sürsün", fn: () => doneEv() }]);
  }
  doneEv();
}
function endSummary() {
  const s = G.stats, k = COUNTRIES[G.player];
  const nz = G.court ? G.court.nizam : null;
  const verdict = nz == null ? "" : nz >= 70 ? "DEVLETİ KURTARDIN. Tarihin 'gerileme' dediği yıllarda Osmanlı senin elinde yeniden toparlandı. Nizam: " + Math.round(nz) + ".\n\n" : nz >= 45 ? "Devleti ayakta tuttun. Fırtına dinmedi ama gemi batmadı. Nizam: " + Math.round(nz) + ".\n\n" : "Devlet çöküşün eşiğinde. Yeni padişahı zor yıllar bekliyor. Nizam: " + Math.round(nz) + ".\n\n";
  story("1600: Bir asrın sonu", verdict + `${k.name} yeni yüzyıla girdi.\n\nKazanılan meydan savaşı: ${s.won}\nKaybedilen: ${s.lost}\nDeniz zaferi: ${s.navWon}\nFethedilen şehir: ${s.taken}\nKaybedilen şehir: ${s.lostP}\nŞehir sayısı: ${ownedBy(G, G.player).length}\nŞan: ${Math.round(G.c[G.player].pres)}\n\nİstersen hükmetmeye devam edebilirsin; tarih burada bitmiyor.`, [{ text: "Devam", main: true, fn: () => { closeModal(); } }]);
}
function story(title, body, acts) {
  modal(title, body.split(/\n\n+/).map(p => "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>").join(""), acts || [{ text: "Devam", main: true }], "", true);
  $("modal").classList.add("story");
  sound("story");
}

// ============================================================ panel ve üst çubuk
const pct = v => Math.round(v * 100) + "%";
function renderAll() { renderTop(); renderSide(); renderNews(); }
function renderTop() {
  if (!G || U.mode !== "play") return;
  const c = G.c[G.player], k = COUNTRIES[G.player];
  const inc = income(G, G.player), up = upkeep(G, G.player), net = inc - up;
  el("rw-flag").style.background = k.col;
  el("rw-cname").textContent = k.short;
  el("rw-ruler").textContent = k.title + " " + c.ruler[0];
  el("rw-date").textContent = dateStr();
  el("rw-gold").innerHTML = `<b>${fmtN(c.gold)}</b><small class="${net >= 0 ? "ok" : "bad"}">${net >= 0 ? "+" : ""}${Math.round(net)}/ay</small>`;
  el("rw-men").innerHTML = `<b>${kfmt(armyTotal(G, G.player))}</b><small>kaynak ${kfmt(c.mp)}</small>`;
  el("rw-ships").innerHTML = `<b>${fleetTotal(G, G.player)}</b><small>gemi</small>`;
  const nz = el("rw-niz"); nz.hidden = !G.court;
  if (G.court) { const v = G.court.nizam; nz.className = "rw-stat rw-niz" + (v < 25 ? " crit" : v < 40 ? " warn" : ""); el("rw-nizv").innerHTML = `<b>${Math.round(v)}</b><small>${nizamWord(v)}</small>`; }
  el("rw-next").disabled = U.busy;
  el("rw-auto").classList.toggle("on", U.auto);
}
function chips(list, cls) { return list.map(x => `<button type="button" class="rw-chip ${cls}" data-rwc="${x}" style="--c:${COUNTRIES[x].col}">${esc(COUNTRIES[x].short)}</button>`).join(""); }
function bar(v, col) { return `<span class="rw-bar"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%;background:${col}"></i></span>`; }
function btn(text, act, arg = "", o = {}) { return `<button type="button" class="b s${o.main ? " main" : ""}" data-rw="${act}" data-arg="${esc(arg)}"${o.disabled ? " disabled" : ""}>${esc(text)}</button>`; }
function renderSide() {
  if (!G || U.mode !== "play") return;
  const s = U.sel, pl = G.player, me = G.c[pl];
  let html = "";
  if (s && s.a) {
    const a = G.armies.find(x => x.id === s.a);
    if (!a) { U.sel = null; return renderSide(); }
    const k = COUNTRIES[a.o], mine = a.o === pl;
    const fleetHere = mine && GEOport(a.p) && G.fleets.find(f => f.o === pl && f.p === a.p && !f.path);
    html = `<h3 style="--c:${k.col}">${mine ? "Ordun" : esc(k.short) + " ordusu"}</h3>
      <p class="rw-big">${fmtN(a.n)} asker</p>
      <p>Moral ${bar(a.mor, "#d9b26a")}</p>
      ${genLine(a, mine)}
      <p>Yer: <b>${esc(PROV[a.p].name)}</b>${a.path.length ? " → " + esc(PROV[a.path[a.path.length - 1]].name) : ""}</p>
      ${G.siege[a.p] && G.siege[a.p].by === a.o ? `<p>Kuşatma: ${bar(G.siege[a.p].prog, k.col)}</p>` : ""}
      ${mine ? `<div class="rw-acts">${btn("Yürüt", "move", a.id, { main: true })}${fleetHere ? btn("Gemiyle taşı", "ship", a.id) : ""}${btn("Böl", "split", a.id, { disabled: a.n < 2000 })}${btn("Birleştir", "merge", a.id)}${a.path.length ? btn("Dur", "stop", a.id) : ""}</div>
      <p class="rw-tip">Yürüt'e bas, sonra haritada gideceği şehre dokun. Düşman şehrine giren ordu kuşatma başlatır.</p>` : ""}`;
  } else if (s && s.f) {
    const f = G.fleets.find(x => x.id === s.f);
    if (!f) { U.sel = null; return renderSide(); }
    const k = COUNTRIES[f.o], mine = f.o === pl;
    html = `<h3 style="--c:${k.col}">${mine ? "Donanman" : esc(k.short) + " donanması"}</h3>
      <p class="rw-big">${f.n} kadırga</p><p>Moral ${bar(f.mor, "#d9b26a")}</p>
      <p>${f.path ? "Yolda → <b>" + esc(PROV[f.path.to].name) + "</b>" : "Limanda: <b>" + esc(PROV[f.p].name) + "</b>"}${f.carry.length ? " · gemide asker var" : ""}</p>
      ${mine ? `<div class="rw-acts">${f.path ? btn("Geri çağır", "fstop", f.id) : btn("Yelken aç", "sail", f.id, { main: true })}${!f.path && f.n >= 10 ? btn("Böl", "fsplit", f.id) : ""}${G.court && !f.path ? btn("Talim (" + scaledCost(G, f.n / 40) + ")", "ftrain", f.id, { disabled: (f.xp || 0) >= 1 }) : ""}</div>${G.court ? `<p>Talim ${bar(f.xp || 0, "#7fa6c9")}</p>` : ""}<p class="rw-tip">Düşman donanmasıyla aynı yere varan donanma savaşır. Orduyu taşımak için ordunun panelinden 'Gemiyle taşı'yı seç.</p>` : ""}`;
  } else if (s && s.p) {
    const p = s.p, pr = PROV[p], o = G.owner[p], k = COUNTRIES[o], mine = o === pl;
    const here = G.armies.filter(a => a.p === p && !a.ship), sg = G.siege[p];
    html = `<h3 style="--c:${k.col}">${esc(pr.name)}</h3>
      <p>${mine ? "Senin şehrin" : `<button type="button" class="rw-chip" data-rwc="${o}" style="--c:${k.col}">${esc(k.short)}</button>`} · gelir <b>${pr.inc}</b> bin altın/ay · kale ${"■".repeat(G.fort[p])}${"□".repeat(Math.max(0, 4 - G.fort[p]))}${GEOport(p) ? " · liman" : ""}</p>
      ${sg ? `<p>Kuşatma (${esc(COUNTRIES[sg.by].short)}): ${bar(sg.prog, COUNTRIES[sg.by].col)}</p>` : ""}
      ${here.length ? `<p>Burada: ${here.map(a => `<button type="button" class="rw-chip" data-rwa="${a.id}" style="--c:${COUNTRIES[a.o].col}">${esc(COUNTRIES[a.o].short)} ${kfmt(a.n)}</button>`).join(" ")}</p>` : ""}
      ${mine ? `<div class="rw-acts">${btn("1.000 asker (6)", "rec", p + ":1000")}${btn("5.000 asker (30)", "rec", p + ":5000")}${btn("10.000 asker (60)", "rec", p + ":10000")}
        ${GEOport(p) ? btn("10 kadırga (" + Math.round(shipCost(G, pl, p) * 10) + ")", "ships", p + ":10") : ""}${btn("Kaleyi güçlendir (" + 30 * (G.fort[p] + 1) + ")", "fort", p, { disabled: G.fort[p] >= 4 })}</div>
        <p class="rw-tip">Fiyatlar bin altın. Asker kaynağın: ${fmtN(me.mp)}.</p>${G.court ? imarHtml(p) : ""}` : ""}
      ${!mine && G.court && sg && sg.by === pl ? `<div class="rw-acts">${btn("Dizdara rüşvet teklif et (" + scaledCost(G, 4 + G.fort[p] * 3) + ")", "garrison", p, { disabled: !!sg.bribed })}</div><p class="rw-tip">Kesesini alan dizdar bir gece kapıyı açık bırakabilir. Kale ne kadar güçlüyse o kadar zor.</p>` : ""}`;
  } else if (s && s.c && s.c !== pl) {
    html = countryPanel(s.c);
  } else {
    const inc = income(G, pl), up = upkeep(G, pl), k = COUNTRIES[pl];
    html = `<h3 style="--c:${k.col}">${esc(k.name)}</h3>
      <p>${esc(k.title)} <b>${esc(me.ruler[0])}</b> · ${G.y - me.ruler[1]} yaşında</p>
      <p>Gelir <b>${Math.round(inc)}</b> · gider <b>${Math.round(up)}</b> (bin altın/ay)</p>
      <p>${ownedBy(G, pl).length} şehir · şan <b>${Math.round(me.pres)}</b>${me.unrest > 0.02 ? " · huzursuzluk " + pct(me.unrest) : ""}</p>
      ${me.wars.length ? `<p class="rw-war">Savaşta: ${chips(me.wars, "war")}</p>` : "<p>Barış içindesin.</p>"}
      ${me.allies.length ? `<p class="rw-ally">Müttefikler: ${chips(me.allies, "ally")}</p>` : ""}
      ${G.tributes.filter(t => t.to === pl || t.from === pl).map(t => `<p class="rw-tip">${t.to === pl ? esc(COUNTRIES[t.from].short) + " sana yılda " + t.amt + " bin altın haraç ödüyor." : esc(COUNTRIES[t.to].short) + "'a yılda " + t.amt + " bin altın ödüyorsun."}</p>`).join("")}
      ${G.court ? courtSummary() : ""}
      <div class="rw-acts">${G.court ? btn("Divân-ı Hümâyun", "court", "", { main: true }) + btn("Hazine ve vergiler", "finance") + btn("Ordu ve donanma", "tech") : ""}${btn("Dış ilişkiler", "rels")}${btn("Vakayiname", "chron")}${btn("Ordularım", "myarmies")}${U.lastReport ? btn("Son arz", "report") : ""}</div>
      <p class="rw-tip">Bir orduya, donanmaya ya da şehre dokun. Başka bir devletle konuşmak için onun toprağına dokun.</p>`;
  }
  el("rw-side").innerHTML = html;
}
function countryPanel(c) {
  const pl = G.player, k = COUNTRIES[c], C = G.c[c], rel = Math.round(C.rel[pl] || 0);
  const war = atWar(G, pl, c), al = allied(G, pl, c);
  const ratio = power(G, c) / Math.max(1, power(G, pl));
  const relW = rel > 50 ? "dost" : rel > 15 ? "sıcak" : rel > -15 ? "mesafeli" : rel > -50 ? "soğuk" : "düşmanca";
  const sc = war ? warScore(G, pl, c) : 0;
  return `<h3 style="--c:${k.col}">${esc(k.name)}</h3>
    <p>${esc(k.title)} <b>${esc(C.ruler[0])}</b> · ${G.y - C.ruler[1]} yaşında</p>
    <p>${ownedBy(G, c).length} şehir · ${kfmt(armyTotal(G, c))} asker · ${fleetTotal(G, c)} gemi</p>
    <p>Güç: senin ${ratio > 1.3 ? "üstünde" : ratio < 0.75 ? "altında" : "dengi"} · İlişki: <b>${relW}</b> (${rel})</p>
    ${war ? `<p class="rw-war">Seninle savaşta · savaş durumu: ${sc > 2 ? "üstünsün" : sc < -2 ? "zor durumdasın" : "dengede"}</p>` : al ? `<p class="rw-ally">Müttefikin</p>` : ""}
    ${c === "reb" ? "" : intelHtml(c)}
    ${C.wars.length ? `<p>Savaştığı: ${chips(C.wars, "war")}</p>` : ""}${C.allies.length ? `<p>Müttefikleri: ${chips(C.allies, "ally")}</p>` : ""}
    ${c === "reb" ? "" : `<div class="rw-acts">${war ? btn("Barış teklif et", "peace", c, { main: true }) + btn("Haraç iste", "tribute", c) : btn("Savaş ilan et", "war", c) + (al ? "" : btn("İttifak öner", "ally", c)) + btn("Elçi ve hediye (25)", "gift", c) + (tradeWith(G, pl, c) ? "" : btn("Ticaret antlaşması", "trade", c))}${btn("Casus gönder (10)", "spy", c)}</div>`}`;
}
const GEOport = p => !!GEO.isPort[p];
// ---------- imar
function imarHtml(p) {
  const have = G.court.bld[p] || {};
  const built = BUILDINGS.filter(b => have[b.id]);
  const can = BUILDINGS.filter(b => !have[b.id] && (!b.port || GEOport(p)));
  return `<div class="rw-imar"><b>İmar</b>${built.length ? `<p class="rw-blt">${built.map(b => `<span title="${esc(b.info)}">${bicon(b.id)} ${esc(b.name)}</span>`).join("")}</p>` : `<p class="rw-tip">Burada henüz padişah eliyle yapılmış bir eser yok.</p>`}
    <div class="rw-bl">${can.map(b => `<button type="button" class="rw-bb" data-rw="build" data-arg="${p}:${b.id}" title="${esc(b.info)}"${G.c[G.player].gold < buildCost(G, b.id) ? " disabled" : ""}>${bicon(b.id)}<span>${esc(b.name)}<small>${buildCost(G, b.id)} · ${esc(b.info)}</small></span></button>`).join("")}</div></div>`;
}
const BI = { cami: "🕌", medrese: "📜", imaret: "🍲", kervansaray: "🐪", bedesten: "🏬", kisla: "⚔", tersane: "⚓", tophane: "💥", kopru: "🌉" };
const bicon = id => `<i class="rw-bi">${BI[id] || "■"}</i>`;
// ---------- hazine
function sparkSvg(hist, key, col, w = 520, h = 90) {
  if (hist.length < 2) return `<p class="rw-tip">Grafik için birkaç ay geçmeli.</p>`;
  const vals = hist.map(x => x[key]), mn = Math.min(0, ...vals), mx = Math.max(1, ...vals);
  const pts = vals.map((v, i) => [i / (vals.length - 1) * w, h - 6 - (v - mn) / (mx - mn || 1) * (h - 12)]);
  const d = pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
  const z = mn < 0 ? `<line x1="0" x2="${w}" y1="${(h - 6 - (0 - mn) / (mx - mn) * (h - 12)).toFixed(1)}" y2="${(h - 6 - (0 - mn) / (mx - mn) * (h - 12)).toFixed(1)}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4"/>` : "";
  return `<svg class="rw-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${z}<path d="${d} L${w} ${h} L0 ${h} Z" fill="${col}" opacity=".14"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>`;
}
// Aynı pencere yeniden çizilince kaydırma yeri korunur
function keepScroll(title, fn) {
  const box = $("modal").querySelector(".box");
  const y = !$("modal").hidden && $("m-title").textContent === title ? box.scrollTop : 0;
  fn(); box.scrollTop = y;
}
function financeModal() { keepScroll("Hazine ve devlet idaresi", financeModal0); }
function financeModal0() {
  const C = ensureCourt(G), F = finance(G), k = G.c[G.player];
  const exp = upkeep(G, G.player), army = exp - F.saray - F.faiz - F.ulufe;
  const meter = (name, v, good, tip) => `<div class="rw-meter" title="${esc(tip)}"><span>${name}</span>${bar(v / 100, good ? (v >= 50 ? "#9db37a" : "#d9a04a") : (v <= 35 ? "#9db37a" : "#c0392b"))}<b>${Math.round(v)}</b></div>`;
  const taxes = SECTORS.map(([id, name, share, def, info]) => {
    const r = C.tax[id], sat = C.sat[id], row = F.rows.find(x => x.id === id);
    return `<div class="rw-tax"><div class="rw-taxh"><b>${esc(name)}</b><span class="rw-taxv" id="tv-${id}">%${r}</span></div>
      <input type="range" min="0" max="${def * 3}" step="1" value="${r}" data-tax="${id}" aria-label="${esc(name)} oranı">
      <div class="rw-taxs"><span>Getiri <b id="ty-${id}">${row.v.toFixed(1)}</b>/ay</span><span>Halkın memnuniyeti ${bar(sat / 100, sat >= 55 ? "#9db37a" : sat >= 30 ? "#d9a04a" : "#c0392b")} <b>${Math.round(sat)}</b></span></div>
      <small>${esc(info)} Olağan oran %${def}.</small></div>`;
  }).join("");
  const pols = Object.entries(POLICIES).map(([key, P]) => `<div class="rw-pol"><b>${esc(P.name)}</b><div>${P.opts.map(([v, n, info]) => `<button type="button" class="rw-chip${C.pol[key] === v ? " on" : ""}" data-pol="${key}:${v}" title="${esc(info)}">${esc(n)}</button>`).join("")}</div><small>${esc(P.opts.find(o => o[0] === C.pol[key])[2])}</small></div>`).join("");
  const rep = C.report && C.report.i >= monthIdxNow() - 1 ? `<p class="rw-report">${esc(C.report.text)}</p>` : "";
  modal("Hazine ve devlet idaresi", `<div class="rw-fin">
    <div class="rw-fgrid">
      <div class="rw-fcol"><h4>Devletin hâli</h4>
        ${meter("Nizam", C.nizam, true, "Devletin düzeni. Sıfıra inerse devlet çöker.")}
        ${meter("Rüşvet", C.rusvet, false, "Rüşvet vergilerin bir kısmını yer, nizamı bozar. Medrese ve denetim azaltır.")}
        ${meter("Ocak disiplini", C.disiplin, true, "Yeniçerinin disiplini. Düşerse zorbalık başlar.")}
        ${meter("Huzursuzluk", k.unrest * 100 * 1.6, false, "Halkın huzursuzluğu geliri azaltır.")}
        <p class="rw-tip">Çağın yükü her ay devleti biraz aşındırır: fiyatlar yükselir, rüşvet yayılır, ocak bozulur. Sen tutmazsan devlet çöker.</p></div>
      <div class="rw-fcol"><h4>Geçen ayın hesabı <small>(bin altın)</small></h4>
        <table class="rw-ft"><tr><td>Vergiler</td><td>+${F.taxes.toFixed(1)}</td></tr>${F.bld ? `<tr><td>Kervansaray, bedesten, köprü</td><td>+${F.bld.toFixed(1)}</td></tr>` : ""}${F.bonus || F.trade ? `<tr><td>Ticaret anlaşmaları</td><td>+${(F.bonus + (F.trade || 0)).toFixed(1)}</td></tr>` : ""}
        <tr class="bad"><td>Rüşvetin yediği</td><td>−${F.leakLoss.toFixed(1)}</td></tr>
        <tr><td>Ordu ve donanma</td><td>−${army.toFixed(1)}</td></tr><tr><td>Kapıkulu ulufesi ve maaşlar</td><td>−${F.ulufe.toFixed(1)}</td></tr><tr><td>Saray masrafı</td><td>−${F.saray.toFixed(1)}</td></tr>${C.debt ? `<tr><td>Borç faizi</td><td>−${F.faiz.toFixed(1)}</td></tr>` : ""}
        <tr class="sum"><td>Net</td><td>${(F.total - exp) >= 0 ? "+" : ""}${(F.total - exp).toFixed(1)}</td></tr></table>
        <p>Hazine: <b>${fmtN(k.gold)}</b> · Borç: <b>${fmtN(C.debt)}</b> · Fiyatlar 1566'ya göre: <b>%${Math.round((F.enf - 1) * 100)} pahalı</b></p>
        <div class="rw-acts"><button type="button" class="b s" data-fin="inspect">Muhtesibe çarşı denetimi emret (${scaledCost(G, 2)})</button><button type="button" class="b s" data-fin="borrow">Galata sarraflarından borç al</button>${C.debt ? `<button type="button" class="b s" data-fin="repay">Borç öde</button>` : ""}</div>${rep}</div>
    </div>
    <h4>Hazine <small>son ${C.hist.length} ay</small></h4>${sparkSvg(C.hist, "gold", "#e8c27a")}
    <h4>Nizam</h4>${sparkSvg(C.hist, "nizam", "#9db37a")}
    <h4>Vergiler <small>kaydırarak oranı belirle; memnuniyet her ay yavaşça yeni orana göre değişir</small></h4><div class="rw-taxes">${taxes}</div>
    <h4>Düzen</h4><div class="rw-pols">${pols}</div></div>`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm");
  $("modal").classList.add("wide");
}
const monthIdxNow = () => G.y * 12 + G.m;
function techModal() { keepScroll("Ordu ve donanma", techModal0); }
function techModal0() {
  const C = ensureCourt(G);
  const rows = TECHS.map(t => {
    const lv = C.tech[t.id] || 0, lock = techLock(G, t.id), cost = techCost(G, t.id);
    return `<div class="rw-tech"><div><b>${esc(t.name)}</b> <span class="rw-stars">${"★".repeat(lv)}${"☆".repeat(t.max - lv)}</span><small>${lv ? esc(t.levels[lv - 1]) : "Henüz yok"}${lv < t.max ? " → " + esc(t.levels[lv]) : ""}</small><p>${esc(t.info)}</p></div>
      <button type="button" class="b s${lock ? "" : " main"}" data-tech="${t.id}"${lock || G.c[G.player].gold < cost ? " disabled" : ""}>${lock ? esc(lock) : "Geliştir (" + cost + ")"}</button></div>`;
  }).join("");
  const tops = Object.keys(C.bld).filter(p => C.bld[p].tophane && G.owner[p] === G.player).map(p => PROV[p].name).join(", ") || "yok";
  const ters = Object.keys(C.bld).filter(p => C.bld[p].tersane && G.owner[p] === G.player).map(p => PROV[p].name).join(", ") || "yok";
  modal("Ordu ve donanma", `<p class="rw-tip">Her devletin silahı kendi çağına göredir. 16. yüzyılda savaş karada ve denizde yapılır; gökyüzü henüz kimsenin değil. Teknolojiyi açmak için akçe ve doğru yapılar gerekir.</p>
    <p>Tophaneler: <b>${esc(tops)}</b> · Tersaneler: <b>${esc(ters)}</b></p><div class="rw-techs">${rows}</div>
    <p class="rw-tip">Donanmayı talim ettirmek için tersanesi olan bir limandaki donanmana dokun. Yeni tersane ve tophaneyi şehir panelindeki İmar bölümünden yaptırabilirsin.</p>`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm");
}
const pname = id => id === "sultan" ? "Padişah (bizzat)" : PASHAS[id] ? PASHAS[id].short : id;
function genLine(a, mine) {
  if (!G.court || (!mine && a.gen !== "murad")) return "";
  if (a.gen === "murad") return `<p class="rw-war">Başında: <b>Şehzade Murad</b></p>`;
  const P = a.gen && G.court.p[a.gen];
  return `<p class="rw-gen">Serdar: ${P && P.alive ? `<b>${esc(pname(a.gen))}</b> <span class="rw-stars">${"★".repeat(Math.round(P.sevk / 2))}</span>` : "<i>yok</i>"} ${btn(P && P.alive ? "Değiştir" : "Serdar ata", "gen", a.id)}</p>`;
}
function courtSummary() {
  const C = G.court, sd = C.sadr && C.p[C.sadr] && C.p[C.sadr].alive ? PASHAS[C.sadr].short : "boş", kp = C.kaptan && C.p[C.kaptan] && C.p[C.kaptan].alive ? PASHAS[C.kaptan].short : "boş";
  const M = C.murad, mt = !M ? "" : { manisa: "Manisa'da", surgun: "Kefe'de sürgün", kafes: "sarayda gözetimde", isyan: "isyanda!", olu: "", bekle: "", ilk: "", esir: "esir", yakalandi: "esir" }[M.st];
  return `<p class="rw-court">Sadrazam <b>${esc(sd)}</b> · Kaptan-ı derya <b>${esc(kp)}</b>${mt ? ` · Murad: <b>${esc(mt)}</b>` : ""}</p>`;
}
function courtModal() { keepScroll("Divân-ı Hümâyun", courtModal0); }
function courtModal0() {
  const C = G.court;
  const rows = alivePashas(G).map(id => {
    const P = C.p[id], d = PASHAS[id], A = armyOfPasha(G, id);
    const off = C.sadr === id ? "Sadrazam" : C.kaptan === id ? "Kaptan-ı derya" : "Vezir";
    const sadW = P.sad >= 70 ? "sadık" : P.sad >= 45 ? "güvenilir" : P.sad >= 25 ? "soğuk" : "tehlikeli";
    return `<div class="rw-pasha${P.sad < 25 ? " bad" : ""}"><div><b>${esc(d.name)}</b><small>${esc(off)} · ${pashaAge(G, id)} yaşında${P.saved ? " · <i>kurtardığın can</i>" : ""}${P.hoca ? " · <i>eski talim hocan</i>" : ""}</small>
      <p>${esc(d.bio)}</p>
      <span class="rw-ps">Sevk ${P.sevk} · Siyaset ${P.siyaset} · Deniz ${P.deniz} · Sadakat ${bar(P.sad / 100, P.sad < 25 ? "#c0392b" : "#9db37a")} <em>${sadW}</em></span>
      <span class="rw-ps">${A ? "Ordu: " + esc(PROV[A.p].name) + " (" + kfmt(A.n) + ")" : "İstanbul'da"}</span></div>
      <div class="rw-pacts"><button type="button" class="b s" data-rwp="bahsis:${id}">Bahşiş ver (${scaledCost(G, 10)})</button>${C.sadr !== id ? `<button type="button" class="b s" data-rwp="sadr:${id}">Sadrazam yap</button>` : ""}${C.kaptan !== id ? `<button type="button" class="b s" data-rwp="kaptan:${id}">Kaptan-ı derya yap</button>` : ""}${C.sadr === id || C.kaptan === id ? `<button type="button" class="b s" data-rwp="azl:${id}">Azlet</button>` : ""}<button type="button" class="b s danger" data-rwp="katl:${id}">Siyaseten katl</button></div></div>`;
  }).join("");
  const dead = Object.keys(PASHAS).filter(id => !C.p[id].alive).map(id => esc(PASHAS[id].short) + " (" + esc(C.p[id].cause || "") + ")").join(", ");
  modal("Divân-ı Hümâyun", `<p class="rw-tip">Sadrazamın siyaset becerisi hazine gelirini, kaptan-ı deryanın deniz becerisi bütün donanmanı güçlendirir. Serdarlar ordularına sevk becerisi kadar güç katar. Sadakati düşen paşa ordusuyla isyan edebilir.</p><div class="rw-pashas">${rows}</div>${dead ? `<p class="rw-tip">Ölenler: ${dead}</p>` : ""}`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm");
}
function genModal(aid) {
  const C = G.court, a = G.armies.find(x => x.id === aid); if (!a) return;
  const ids = [...(C.p.sultan && C.p.sultan.alive ? ["sultan"] : []), ...alivePashas(G)];
  const rows = ids.map(id => { const P = C.p[id], A = armyOfPasha(G, id); return `<button type="button" class="rw-row" data-rwg="${aid}:${id}"><b>${esc(pname(id))}</b><span>sevk ${P.sevk}</span><span>${id === "sultan" ? "moral +" : "sadakat " + Math.round(P.sad)}</span><em>${A ? (A.id === aid ? "burada" : esc(PROV[A.p].name)) : ""}</em></button>`; }).join("");
  modal("Serdar seç", `<p class="rw-tip">Serdarın sevk becerisi meydan savaşında ve kuşatmada güç katar. Padişah bizzat sefere çıkarsa askerin morali yükselir; ama bozgunda yaralanabilir.</p><div class="rw-table">${rows}</div>`, [{ text: "Vazgeç" }], "", true); $("modal").classList.add("rwm");
}
function courtAct(kind, id) {
  if (kind === "sadr" || kind === "kaptan") { setOffice(G, kind, id); toast(PASHAS[id].short + (kind === "sadr" ? " sadrazam oldu." : " kaptan-ı derya oldu.")); sound("chime"); }
  if (kind === "bahsis") { const e = bribe(G, id); if (e) { toast(e); sound("hit"); } else { toast(PASHAS[id].short + " keseyi aldı. Sadakati arttı; rüşvet de."); sound("coin"); } }
  if (kind === "azl") { dismiss(G, id); toast(PASHAS[id].short + " azledildi."); sound("page"); }
  if (kind === "katl") {
    return modal("Siyaseten katl?", PASHAS[id].name + " idam edilecek ve malına el konulacak. Diğer paşalar korkuya kapılır; sadakatleri düşer.", [
      { text: "Emri ver", main: true, fn: () => { const loot = execute(G, id); toast(PASHAS[id].short + " idam edildi. Hazineye " + loot + " bin altın."); sound("hit"); saveRealm(); renderAll(); courtModal(); } },
      { text: "Vazgeç", small: true, fn: () => courtModal() }]);
  }
  saveRealm(); renderAll(); courtModal();
}
function renderNews() {
  if (!G) return;
  const L = G.log.slice(-4).reverse();
  el("rw-news").innerHTML = L.map(e => `<p class="k-${e.k}"><span>${MONTHS_TR[e.m].slice(0, 3)} ${e.y}</span> ${esc(e.t)}</p>`).join("");
}
function setHint(t) { const h = el("rw-hint"); h.hidden = !t; if (t) h.innerHTML = esc(t) + ` <button type="button" class="b s" data-rw="cancel">İptal</button>`; }

function statesModal() {
  const rows = CID.filter(c => G.c[c].alive && c !== "reb").sort((a, b) => power(G, b) - power(G, a)).map(c => {
    const k = COUNTRIES[c], C = G.c[c];
    const st = c === G.player ? "sen" : atWar(G, G.player, c) ? "savaş" : allied(G, G.player, c) ? "müttefik" : "";
    return `<button type="button" class="rw-row" data-rwc="${c}" style="--c:${k.col}"><i></i><b>${esc(k.short)}</b><span>${ownedBy(G, c).length} şehir</span><span>${kfmt(armyTotal(G, c))}</span><span>${fleetTotal(G, c)} gemi</span><em>${st}</em></button>`;
  }).join("");
  modal("Devletler", `<div class="rw-table">${rows}</div>`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm");
}
function chronModal() {
  const rows = G.log.slice().reverse().slice(0, 80).map(e => `<div class="rw-ch k-${e.k}"><span>${MONTHS_TR[e.m]} ${e.y}</span><b>${esc(e.t)}</b><p>${esc(e.x)}</p></div>`).join("");
  modal("Vakayiname", `<div class="rw-chron">${rows}</div>`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm");
}
function myArmiesModal() {
  const rows = G.armies.filter(a => a.o === G.player).map(a => `<button type="button" class="rw-row" data-rwa="${a.id}" style="--c:${COUNTRIES[a.o].col}"><i></i><b>${esc(PROV[a.p].name)}</b><span>${fmtN(a.n)} asker</span><span>moral ${pct(a.mor)}</span><em>${a.path.length ? "yolda" : a.ship ? "gemide" : ""}</em></button>`).join("")
    + G.fleets.filter(f => f.o === G.player).map(f => `<button type="button" class="rw-row" data-rwf="${f.id}" style="--c:${COUNTRIES[f.o].col}"><i></i><b>${esc(PROV[f.p].name)}</b><span>${f.n} kadırga</span><span>moral ${pct(f.mor)}</span><em>${f.path ? "denizde" : ""}</em></button>`).join("");
  modal("Ordular ve donanmalar", `<div class="rw-table">${rows || "<p>Hiç ordun yok. Bir şehrine dokunup asker topla.</p>"}</div>`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm");
}

// ============================================================ dış ilişkiler
const relWordOf = rel => rel > 50 ? "dost" : rel > 15 ? "sıcak" : rel > -15 ? "mesafeli" : rel > -50 ? "soğuk" : "düşmanca";
const yearOf = idx => Math.floor(idx / 12);
// Elçinin bildiği (herkes görür) ve casusun öğrendiği (yalnızca casus varken)
function intelHtml(c) {
  const pl = G.player, C = G.c[c], it = intentOf(G, c), spy = spied(G, c);
  const tr = tradeWith(G, pl, c), truce = (C.truce[pl] || 0) > monthIdx(G);
  const tags = [];
  if (tr) tags.push("Ticaret antlaşması: ayda +" + tr.amt + " (" + yearOf(tr.until) + "'e dek)");
  if (truce) tags.push("Ateşkes " + yearOf(C.truce[pl]) + "'e dek");
  let h = tags.length ? `<p class="rw-tip">${esc(tags.join(" · "))}</p>` : "";
  if (spy) h += `<p class="rw-spy">Casusun diyor ki: <b>${esc(it.t)}</b>. Hazinesi ${fmtN(C.gold)} bin altın, asker kaynağı ${kfmt(C.mp)}.${C.wars.length ? " Şu an " + C.wars.map(w => COUNTRIES[w].short).join(", ") + " ile savaşta." : ""}</p>`;
  else if (it.k === "threat") h += `<p class="rw-warn">Sınırda bir hareketlilik var. Ne düşündüğünü öğrenmek için casus gönder.</p>`;
  return h;
}
function relationsModal() { keepScroll("Dış ilişkiler", relationsModal0); }
function relationsModal0() {
  const pl = G.player, nb = neighbors(G, pl);
  const alive = CID.filter(c => c !== pl && c !== "reb" && G.c[c].alive).sort((a, b) => power(G, b) - power(G, a));
  const grp = [["Müttefiklerin", []], ["Savaşta olduğun devletler", []], ["Komşuların", []], ["Uzak devletler", []]];
  for (const c of alive) grp[allied(G, pl, c) ? 0 : atWar(G, pl, c) ? 1 : nb.has(c) ? 2 : 3][1].push(c);
  const b = (text, k, c, o = {}) => `<button type="button" class="b s${o.main ? " main" : ""}" data-rwd="${k}:${c}"${o.disabled ? " disabled" : ""}>${esc(text)}</button>`;
  const row = c => {
    const k = COUNTRIES[c], C = G.c[c], rel = Math.round(C.rel[pl] || 0), ratio = power(G, c) / Math.max(1, power(G, pl));
    const war = atWar(G, pl, c), al = allied(G, pl, c), tr = tradeWith(G, pl, c);
    const acts = war ? b("Barış teklif et", "peace", c, { main: true }) + b("Haraç iste", "tribute", c)
      : b("Elçi ve hediye (25)", "gift", c) + (tr ? "" : b("Ticaret antlaşması", "trade", c, { disabled: rel < 20 })) + (al ? "" : b("İttifak öner", "ally", c)) + b("Savaş ilan et", "war", c);
    return `<div class="rw-rel" style="--c:${k.col}"><div class="rw-relh"><button type="button" class="rw-chip" data-rwc="${c}" style="--c:${k.col}">${esc(k.short)}</button>`
      + `<span>${esc(k.title)} ${esc(C.ruler[0])}</span><span class="rw-relp">${ratio > 1.3 ? "Senden güçlü" : ratio < 0.75 ? "Senden zayıf" : "Dengin"}</span></div>`
      + `<div class="rw-relb"><span>İlişki</span>${bar((rel + 100) / 200, rel > 15 ? "#9db37a" : rel > -15 ? "#d9b26a" : "#c0392b")}<b>${relWordOf(rel)} (${rel})</b></div>`
      + intelHtml(c) + `<div class="rw-acts">${acts}${b("Casus gönder (10)", "spy", c)}</div></div>`;
  };
  const html = `<p class="rw-tip">Elçi ve hediye ilişkiyi ısıtır. İlişki 20'yi geçince ticaret antlaşması yapılabilir: iki taraf da her ay kazanır, savaş çıkarsa bozulur. Casus bir yıl boyunca o devletin hazinesini, ordusunu ve sana karşı gerçek niyetini gösterir.</p>`
    + grp.filter(g => g[1].length).map(([t, list]) => `<h4>${esc(t)} <small>${list.length}</small></h4>${list.map(row).join("")}`).join("");
  modal("Dış ilişkiler", `<div class="rpx">${html}</div>`, [{ text: "Kapat" }], "", true); $("modal").classList.add("rwm", "wide");
}
function relAct(k, c) {
  const run = () => { const r = diplo(G, k, G.player, c); toast(r.text); sound(r.ok ? "chime" : "hit"); checkNisan(); renderAll(); saveRealm(); relationsModal(); };
  if (k === "war") return modal(COUNTRIES[c].short + " ile savaş?", "Savaş ilan edersen müttefikleri de sana karşı girebilir." + (allied(G, G.player, c) ? " Müttefikine ihanet şanını lekeler." : "") + (tradeWith(G, G.player, c) ? " Ticaret antlaşman bozulur." : ""), [{ text: "Savaş ilan et", main: true, fn: run }, { text: "Vazgeç", small: true, fn: relationsModal }]);
  run();
}

// ============================================================ defterdarın aylık arzı
const REPORT_KEY = "throne-rapor";
const reportOn = () => { try { return localStorage.getItem(REPORT_KEY) !== "0"; } catch (e) { return true; } };
const setReportOn = v => { try { localStorage.setItem(REPORT_KEY, v ? "1" : "0"); } catch (e) {} };
function snapshot() {
  const pl = G.player, k = G.c[pl], C = G.court;
  return { m: G.m, y: G.y, gold: k.gold, pres: k.pres, unrest: k.unrest, army: armyTotal(G, pl), fleet: fleetTotal(G, pl), cities: ownedBy(G, pl).length,
    nizam: C ? C.nizam : null, sat: C ? { ...C.sat } : null, sad: C ? Object.fromEntries(Object.entries(C.p).map(([id, P]) => [id, P.sad])) : {},
    rel: Object.fromEntries(CID.filter(c => c !== pl && c !== "reb" && G.c[c].alive).map(c => [c, G.c[c].rel[pl] || 0])),
    wars: [...k.wars], allies: [...k.allies], lastLog: G.log[G.log.length - 1] || null, inc: income(G, pl), up: upkeep(G, pl) };
}
function showReport(sn, res, again = false) {
  const pl = G.player, k = G.c[pl], C = G.court, now = snapshot();
  const dlt = (a, b, f = v => fmtN(v), good = 1) => { const x = b - a, cls = Math.abs(x) < 0.05 ? "" : (x * good > 0 ? "ok" : "bad"); return `<em class="${cls}">${x > 0.04 ? "+" : x < -0.04 ? "−" : "±"}${f(Math.abs(x))}</em>`; };
  const box = (name, v, d) => `<div class="rp-box"><small>${name}</small><b>${v}</b>${d}</div>`;
  let h = `<p class="rp-lead">${pl === "osm" ? "Defterdar Efendi defterini açıyor" : "Hazinedarın defterini açıyor"}: "<b>${MONTHS_TR[sn.m]} ${sn.y}</b> ayının hesabı şöyledir."</p><div class="rp-grid">`
    + box("Hazine", fmtN(now.gold), dlt(sn.gold, now.gold))
    + (C ? box("Nizam", Math.round(now.nizam), dlt(sn.nizam, now.nizam, v => v.toFixed(1))) : "")
    + box("Ordu", kfmt(now.army), dlt(sn.army, now.army, v => kfmt(v)))
    + box("Donanma", now.fleet, dlt(sn.fleet, now.fleet, v => Math.round(v)))
    + box("Şehir", now.cities, dlt(sn.cities, now.cities, v => Math.round(v)))
    + box("Şan", Math.round(k.pres), dlt(sn.pres, k.pres, v => v.toFixed(0))) + `</div>`;
  // bu ay olanlar
  const li = [], base0 = incomeBase(G, pl);
  li.push(["", "Gelir " + now.inc.toFixed(1) + " · gider " + now.up.toFixed(1) + " · net " + (now.inc - now.up >= 0 ? "+" : "−") + Math.abs(now.inc - now.up).toFixed(1) + " bin altın/ay"]);
  const extra = (now.gold - sn.gold) - (sn.inc - sn.up);
  if (!again && Math.abs(extra) >= Math.max(5, base0 * 0.5)) li.push(extra < 0 ? ["bad", "Olağan dışı harcama: −" + fmtN(-extra) + " bin altın (divan kararları, olaylar, bahşişler)"] : ["ok", "Olağan dışı gelir: +" + fmtN(extra) + " bin altın (ganimet, tazminat, olaylar)"]);
  if (res) {
    for (const c of res.conquests || []) { if (c.to === pl) li.push(["ok", "Fetih: " + PROV[c.p].name]); else if (c.from === pl) li.push(["bad", "Kayıp: " + PROV[c.p].name]); }
    let w = 0, l = 0; for (const b of res.battles || []) { if (b.A.o === pl) (b.win === "A" ? w++ : l++); else if (b.B.o === pl) (b.win === "B" ? w++ : l++); }
    if (w || l) li.push([w >= l ? "ok" : "bad", "Meydan savaşları: " + w + " zafer, " + l + " yenilgi"]);
  }
  for (const c of now.wars) if (!sn.wars.includes(c)) li.push(["bad", COUNTRIES[c].short + " ile savaş başladı"]);
  for (const c of sn.wars) if (!now.wars.includes(c) && G.c[c] && G.c[c].alive) li.push(["ok", COUNTRIES[c].short + " ile barış yapıldı"]);
  for (const c of now.allies) if (!sn.allies.includes(c)) li.push(["ok", COUNTRIES[c].short + " ile ittifak kuruldu"]);
  for (const c of sn.allies) if (!now.allies.includes(c)) li.push(["bad", COUNTRIES[c].short + " ittifakı bozuldu"]);
  const start = sn.lastLog ? G.log.indexOf(sn.lastLog) + 1 : 0;
  const evs = G.log.slice(Math.max(0, start)).filter(e => !/^(Savaş|Barış|Ticaret):/.test(e.t)).slice(-5);
  for (const e of evs) li.push(["", e.t]);
  h += `<h4>Bu ay</h4><ul class="rp-list">${li.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join("")}</ul>` + (li.length <= 1 ? `<p class="rw-tip">Sakin bir ay geçti.</p>` : "");
  // halk
  if (C) {
    const sx = SECTORS.filter(s => Math.abs(now.sat[s[0]] - sn.sat[s[0]]) >= 1).map(s => `<li class="${now.sat[s[0]] > sn.sat[s[0]] ? "ok" : "bad"}">${esc(s[1].replace(/ \(.*\)$/, ""))}: ${Math.round(sn.sat[s[0]])} → ${Math.round(now.sat[s[0]])}</li>`);
    if (Math.abs(now.unrest - sn.unrest) >= 0.01) sx.push(`<li class="${now.unrest > sn.unrest ? "bad" : "ok"}">Huzursuzluk: %${Math.round(sn.unrest * 160)} → %${Math.round(now.unrest * 160)}</li>`);
    if (sx.length) h += `<h4>Halkın memnuniyeti</h4><ul class="rp-list">${sx.join("")}</ul>`;
  }
  // dış ilişkiler
  const rx = Object.keys(now.rel).filter(c => sn.rel[c] != null && Math.abs(now.rel[c] - sn.rel[c]) >= 5).sort((a, b) => Math.abs(now.rel[b] - sn.rel[b]) - Math.abs(now.rel[a] - sn.rel[a])).slice(0, 5)
    .map(c => `<li class="${now.rel[c] > sn.rel[c] ? "ok" : "bad"}">${esc(COUNTRIES[c].short)}: ${relWordOf(sn.rel[c])} → ${relWordOf(now.rel[c])} (${now.rel[c] > sn.rel[c] ? "+" : "−"}${Math.round(Math.abs(now.rel[c] - sn.rel[c]))})</li>`);
  const threats = Object.keys(now.rel).filter(c => intentOf(G, c).k === "threat" && spied(G, c));
  for (const c of threats) rx.push(`<li class="bad">Casusun uyarıyor: ${esc(COUNTRIES[c].short)} sana saldırmaya hazırlanıyor olabilir.</li>`);
  if (rx.length) h += `<h4>Dış ilişkiler</h4><ul class="rp-list">${rx.join("")}</ul>`;
  // divan
  if (C) {
    const px = Object.keys(C.p).filter(id => PASHAS[id] && C.p[id].alive && C.p[id].up && !C.p[id].sultan).map(id => [id, C.p[id].sad, sn.sad[id]])
      .filter(([, s, s0]) => s < 30 || (s0 != null && s0 - s >= 8)).slice(0, 3)
      .map(([id, s, s0]) => `<li class="bad">${esc(PASHAS[id].short)}: ${s < 30 ? "hoşnutsuz (sadakat " + Math.round(s) + ")" : "gönlü kırıldı (" + Math.round(s0) + " → " + Math.round(s) + ")"}</li>`);
    if (px.length) h += `<h4>Divan</h4><ul class="rp-list">${px.join("")}</ul>`;
  }
  // defterdarın tavsiyesi ve bir karar
  const net = income(G, pl) - upkeep(G, pl), base = incomeBase(G, pl), opts = [];
  let advice;
  const pay = (cost, f, msg) => () => { if (k.gold < cost) { toast("Hazine yetmiyor (" + cost + " bin altın)."); sound("hit"); return; } k.gold -= cost; f(); toast(msg); sound("chime"); renderAll(); saveRealm(); };
  if (again) advice = "Bu arz geçen ayın kaydıdır.";
  else if (C && (net < 0 || k.gold < 0)) {
    advice = `"Hazine ayda ${Math.abs(net).toFixed(1)} bin altın açık veriyor. Böyle giderse ulufe gecikir; ulufesi geciken yeniçeri kazan kaldırır."`;
    if (C.pol.saray !== "tasarruf") opts.push({ text: "Saray masrafını kıs", fn: () => { setPolicy(G, "saray", "tasarruf"); toast("Saray mutfağı ve ahırı yarıya indirildi."); sound("click"); renderAll(); saveRealm(); } });
    opts.push({ text: "Galata sarraflarından borç al", fn: () => { const e = borrow(G); toast(e || "Borç alındı; faizi her ay hazineden düşecek."); sound(e ? "hit" : "coin"); renderAll(); saveRealm(); } });
    opts.push({ text: "Akçenin ayarını düşür (tağşiş)", fn: () => { const gain = Math.round(base * 2.5); k.gold += gain; C.nizam -= 4; C.rusvet = clamp(C.rusvet + 2, 0, 100); for (const s of SECTORS) C.sat[s[0]] = clamp(C.sat[s[0]] - 5, 0, 100); k.unrest = Math.min(0.6, k.unrest + 0.03); C.flags.tagsis = monthIdx(G); toast("Darphane daha hafif akçe basıyor: +" + gain + " bin altın. Esnaf ve asker bunu unutmayacak."); sound("coin"); renderAll(); saveRealm(); } });
  } else if (C && (k.unrest > 0.1 || C.nizam < 40)) {
    const af = Math.max(5, Math.round(base * 0.6)), vk = scaledCost(G, 12);
    advice = `"Hazine ayakta, ama reaya huzursuz. Bir hayır işi ya da vergi affı gönülleri yumuşatır."`;
    opts.push({ text: "Bir yıllık vergi affı ilan et (" + af + ")", fn: pay(af, () => { k.unrest = Math.max(0, k.unrest - 0.04); for (const s of SECTORS) C.sat[s[0]] = clamp(C.sat[s[0]] + 6, 0, 100); C.nizam += 1; }, "Ferman okundu: yoksul köylerin vergisi bağışlandı. Köy meydanlarında dua ediliyor.") });
    opts.push({ text: "Vakıf kur: aşevi ve çeşme (" + vk + ")", fn: pay(vk, () => { C.nizam += 2; k.unrest = Math.max(0, k.unrest - 0.02); k.pres += 2; }, "Aşevinin kazanları kaynamaya başladı; çeşmenin kitabesine adın yazıldı.") });
  } else if (C && net > 0 && k.gold > base * 6) {
    const vk = scaledCost(G, 12), bh = scaledCost(G, 10);
    advice = `"Hazine dolu. Bu bolluğu iyi kullanmak gerek; para durdukça rüşvetçinin iştahı kabarır."`;
    opts.push({ text: "Vakıf kur: medrese ve aşevi (" + vk + ")", fn: pay(vk, () => { C.nizam += 2; C.rusvet = clamp(C.rusvet - 1.5, 0, 100); k.pres += 3; }, "Yeni medresenin temeli atıldı. Ulema memnun.") });
    opts.push({ text: "Kapıkuluna bahşiş dağıt (" + bh + ")", fn: pay(bh, () => { C.disiplin = clamp(C.disiplin + 6, 0, 100); for (const id in C.p) if (C.p[id].alive) C.p[id].sad = clamp(C.p[id].sad + 2, 0, 100); }, "Ocakta bahşiş dağıtıldı; kazanlar sevinçle çalındı.") });
  } else advice = net < 0 ? `"Hazine ayda ${Math.abs(net).toFixed(1)} bin altın açık veriyor. Ordunu küçültmeli ya da yeni gelir bulmalısın."` : `"Hesaplar dengede. Bu ay ayrıca bir tedbire gerek görmüyorum."`;
  h += `<h4>Defterdarın tavsiyesi</h4><p class="rp-adv">${esc(advice)}</p>`;
  if (opts.length) h += `<p class="rw-tip">İstersen bir tedbir seç; seçmezsen hiçbir şey değişmez.</p>`;
  modal("Defterdar'ın arzı", `<div class="rpx">${h}</div>`, [...opts, { text: opts.length ? "Bir şey yapma" : "Tamam", main: !opts.length, small: !!opts.length }], "", true);
  $("modal").classList.add("rwm");
}

// ============================================================ eylemler
function act(name, arg) {
  const pl = G.player;
  const err = m => { if (m) { toast(m); sound("hit"); } else sound("coin"); };
  if (name === "start") return startPick();
  if (name === "back") { closeRealm(); return; }
  if (name === "next") return nextMonth();
  if (name === "auto") { U.auto = !U.auto; renderTop(); if (U.auto) nextMonth(); return; }
  if (name === "menu") return menu();
  if (name === "cancel") { U.target = null; U.preview = null; setHint(""); return; }
  if (name === "move") { U.target = { kind: "move", id: +arg }; setHint("Ordunun gideceği şehre dokun."); return; }
  if (name === "ship") { U.target = { kind: "ship", id: +arg }; setHint("Ordunun çıkarma yapacağı kıyı şehrine dokun."); return; }
  if (name === "sail") { U.target = { kind: "sail", id: +arg }; setHint("Donanmanın gideceği limana dokun."); return; }
  if (name === "split") { splitArmy(G, +arg); renderSide(); return; }
  if (name === "merge") { mergeHere(G, +arg); renderSide(); return; }
  if (name === "stop") { const a = G.armies.find(x => x.id === +arg); if (a) a.path = []; renderSide(); return; }
  if (name === "fstop") { const f = G.fleets.find(x => x.id === +arg); if (f && f.path) { f.path = null; if (f.at != null) { /* en yakın kendi limanına */ } } renderSide(); return; }
  if (name === "fsplit") { const f = G.fleets.find(x => x.id === +arg); if (f) { const h = Math.floor(f.n / 2); f.n -= h; G.fleets.push({ ...f, id: G.seq++, n: h, carry: [], path: null }); } renderSide(); return; }
  if (name === "rec") { const [p, n] = arg.split(":"); err(recruit(G, pl, p, +n)); renderAll(); return; }
  if (name === "ships") { const [p, n] = arg.split(":"); err(buildShips(G, pl, p, +n)); renderAll(); return; }
  if (name === "fort") { err(fortify(G, pl, arg)); renderAll(); return; }
  if (name === "rels") return relationsModal();
  if (name === "report") return U.lastReport ? showReport(U.lastReport.sn, U.lastReport.res, true) : null;
  if (["war", "peace", "ally", "gift", "tribute", "trade", "spy"].includes(name)) {
    const go = () => { const r = diplo(G, name, pl, arg); toast(r.text); sound(r.ok ? "chime" : "hit"); renderAll(); saveRealm(); };
    if (name === "war") return modal(COUNTRIES[arg].short + " ile savaş?", "Savaş ilan edersen müttefikleri de sana karşı girebilir." + (allied(G, pl, arg) ? " Müttefikine ihanet şanını lekeler." : ""), [{ text: "Savaş ilan et", main: true, fn: go }, { text: "Vazgeç", small: true }]);
    return go();
  }
  if (name === "states") return statesModal();
  if (name === "chron") return chronModal();
  if (name === "myarmies") return myArmiesModal();
  if (name === "court") return courtModal();
  if (name === "finance") return G.court ? financeModal() : null;
  if (name === "tech") return techModal();
  if (name === "build") { const [p, id] = arg.split(":"); err(build(G, p, id)); renderAll(); saveRealm(); return; }
  if (name === "ftrain") { const f = G.fleets.find(x => x.id === +arg); err(trainFleet(G, f)); renderAll(); saveRealm(); return; }
  if (name === "garrison") { const r = bribeGarrison(G, arg); toast(r.err || r.text); sound(r.err ? "hit" : "coin"); renderAll(); saveRealm(); return; }
  if (name === "gen") return genModal(+arg);
}
function menu() {
  modal("Cihan", "Oyun her ayın sonunda kendini kaydeder.", [
    { text: "Haritaya dön", main: true },
    { text: "Aylık arz: " + (reportOn() ? "Açık" : "Kapalı"), fn: () => { setReportOn(!reportOn()); menu(); } },
    { text: "Günlük ihsan", fn: () => showIhsan("cihan", true) },
    { text: "Nişanlar", fn: showNisan },
    { text: "Ana menüye çık", fn: () => closeRealm() },
    { text: "Yeni devlet seç", small: true, fn: () => modal("Yeni oyun?", "Şu anki Cihan kaydın silinir.", [{ text: "Evet, yeni devlet seç", main: true, fn: () => { closeModal(); U.pickTemp = false; showPick(); } }, { text: "Vazgeç", small: true }]) },
  ]);
}
function select(s) {
  U.sel = s; sound("click");
  if (s && s.a) { const a = G.armies.find(x => x.id === s.a); if (a) cam.tx = [PROV[a.p].x, PROV[a.p].y, Math.max(cam.z, 1.0)]; }
  if (s && s.f) { const f = G.fleets.find(x => x.id === s.f); if (f && !f.path) cam.tx = [PROV[f.p].x, PROV[f.p].y, Math.max(cam.z, 1.0)]; }
  renderSide();
  el("rw-side").classList.add("open");
}
function clickWorld(sx, sy) {
  const c = cv(), r = c.getBoundingClientRect(), w = r.width, h = r.height;
  if (U.mode === "pick") {
    const [wx, wy] = screenToWorld(w, h, sx, sy); const p = provAt(wx, wy);
    if (p && COUNTRIES[G.owner[p]].play) pickCountry(G.owner[p]);
    return;
  }
  if (U.busy) return;
  if (U.target) {
    const [wx, wy] = screenToWorld(w, h, sx, sy);
    const hit = hitTest(w, h, G, sx, sy);
    const p = (hit && hit.p) || provAt(wx, wy) || nearestPort(wx, wy);
    if (!p) return;
    const T = U.target;
    let e = null;
    if (T.kind === "move") e = orderMove(G, T.id, p);
    else if (T.kind === "sail") e = GEO.isPort[p] ? orderSail(G, T.id, p) : "Donanma yalnızca limanlara gidebilir.";
    else if (T.kind === "ship") {
      const a = G.armies.find(x => x.id === T.id), f = a && G.fleets.find(x => x.o === G.player && x.p === a.p && !x.path);
      e = !f ? "Bu limanda boş donanman yok." : !GEO.isPort[p] ? "Çıkarma için bir kıyı şehri seç." : orderSail(G, f.id, p, [a.id]);
    }
    if (e) { toast(e); sound("hit"); return; }
    sound("bow"); U.target = null; U.preview = null; setHint(""); renderSide();
    return;
  }
  const hit = hitTest(w, h, G, sx, sy);
  if (!hit) { select(null); return; }
  if (hit.p && G.owner[hit.p] !== G.player && !G.armies.some(a => a.p === hit.p)) { select({ p: hit.p }); return; }
  select(hit);
}
function nearestPort(wx, wy) { let best = null, bd = 60; for (const p of PIDS) if (GEO.isPort[p]) { const d = Math.hypot(PROV[p].x - wx, PROV[p].y - wy); if (d < bd) { bd = d; best = p; } } return best; }
function hoverWorld(sx, sy) {
  if (U.mode !== "play" || !U.target) { U.preview = null; return; }
  const c = cv(), r = c.getBoundingClientRect();
  const [wx, wy] = screenToWorld(r.width, r.height, sx, sy);
  const p = provAt(wx, wy) || nearestPort(wx, wy);
  if (!p || p === U.hoverP) return;
  U.hoverP = p; U.hover = p;
  const T = U.target;
  if (T.kind === "move") { const a = G.armies.find(x => x.id === T.id); const path = a && landPath(G, a.p, p, a.o); U.preview = path ? path.map(pxy) : null; }
  else { const f = T.kind === "sail" ? G.fleets.find(x => x.id === T.id) : (() => { const a = G.armies.find(x => x.id === T.id); return a && G.fleets.find(x => x.o === G.player && x.p === a.p); })(); const sp = f && GEO.isPort[p] && seaPath(f.p, p); U.preview = sp ? sp.nodes.map(nodeXY) : null; }
}

// ============================================================ giriş olayları
export function initRealmUI() {
  const root = el("realm");
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-rw]"); if (b) { e.stopPropagation(); act(b.dataset.rw, b.dataset.arg); return; }
    const pc = e.target.closest("[data-pc]"); if (pc) { pickCountry(pc.dataset.pc); return; }
    const ch = e.target.closest("[data-rwc]"); if (ch && U.mode === "play") { select({ c: ch.dataset.rwc }); return; }
    const ca = e.target.closest("[data-rwa]"); if (ca) { select({ a: +ca.dataset.rwa }); return; }
  });
  el("m-body").addEventListener("click", e => {
    if (!U.open) return;
    const ch = e.target.closest("[data-rwc]"); if (ch) { closeModal(); select({ c: ch.dataset.rwc }); return; }
    const ca = e.target.closest("[data-rwa]"); if (ca) { closeModal(); select({ a: +ca.dataset.rwa }); return; }
    const cf = e.target.closest("[data-rwf]"); if (cf) { closeModal(); select({ f: +cf.dataset.rwf }); return; }
    const cp = e.target.closest("[data-rwp]"); if (cp) { const [k, id] = cp.dataset.rwp.split(":"); courtAct(k, id); return; }
    const fi = e.target.closest("[data-fin]"); if (fi) {
      const k = fi.dataset.fin;
      if (k === "inspect") { const r = inspect(G); toast(r.err || "Denetim yapıldı."); sound(r.err ? "hit" : "coin"); }
      else { const e2 = k === "borrow" ? borrow(G) : repay(G); if (e2) { toast(e2); sound("hit"); } else sound("coin"); }
      saveRealm(); renderAll(); financeModal(); return;
    }
    const po = e.target.closest("[data-pol]"); if (po) { const [k, v] = po.dataset.pol.split(":"); setPolicy(G, k, v); sound("click"); saveRealm(); financeModal(); return; }
    const te = e.target.closest("[data-tech]"); if (te && !te.disabled) { const e2 = upgradeTech(G, te.dataset.tech); if (e2) { toast(e2); sound("hit"); } else { sound("chime"); toast("Yeni teknoloji: " + TECHS.find(t => t.id === te.dataset.tech).name); } saveRealm(); renderAll(); techModal(); return; }
    const dp = e.target.closest("[data-rwd]"); if (dp) { const [k, c] = dp.dataset.rwd.split(":"); relAct(k, c); return; }
    const cg = e.target.closest("[data-rwg]"); if (cg) { const [aid, id] = cg.dataset.rwg.split(":"); assignGen(G, +aid, id); closeModal(); sound("chime"); saveRealm(); renderSide(); return; }
  });
  el("m-body").addEventListener("input", e => {
    const r = e.target.closest("[data-tax]"); if (!r || !U.open || !G || !G.court) return;
    G.court.tax[r.dataset.tax] = +r.value;
    const F = finance(G);
    for (const row of F.rows) { const y = $("ty-" + row.id); if (y) y.textContent = row.v.toFixed(1); }
    const v = $("tv-" + r.dataset.tax); if (v) v.textContent = "%" + r.value;
    renderTop();
  });
  el("m-body").addEventListener("change", e => { if (e.target.closest("[data-tax]") && G) saveRealm(); });
  el("rw-battle").addEventListener("click", () => {
    if (U.montage) { if ((performance.now() - U.montage.t0) / 1000 > 7.5) endMontage(); else U.montage.t0 -= 2500; return; }
    if (!U.battle) return;
    const L = BATTLE_LEN[U.battle.b.kind] || 6, bt = (performance.now() - U.battle.t0) / 1000;
    if (bt < L - 0.5) U.battle.t0 = performance.now() - (L - 0.4) * 1000; else nextBattle();
  });
  // harita: sürükle, yakınlaştır, dokun
  const c = cv(); const ptrs = new Map(); let drag = null, pinch = null;
  c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); cam.tx = null;
    if (ptrs.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: cam.x, cy: cam.y, moved: false };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; drag = null; } });
  c.addEventListener("pointermove", e => {
    if (!ptrs.has(e.pointerId)) { hoverWorld(e.offsetX, e.offsetY); return; }
    ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; cam.z = pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d; return; }
    if (drag) { const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true; if (drag.moved) { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; } }
    hoverWorld(e.offsetX, e.offsetY);
  });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (drag && !drag.moved && e.type === "pointerup") clickWorld(e.offsetX, e.offsetY); if (!ptrs.size) drag = null; };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  c.addEventListener("wheel", e => {
    e.preventDefault(); cam.tx = null;
    const r = c.getBoundingClientRect(), [wx, wy] = screenToWorld(r.width, r.height, e.offsetX, e.offsetY);
    cam.z *= Math.exp(-e.deltaY * 0.0015); clampCam(r.width, r.height);
    const [nx, ny] = screenToWorld(r.width, r.height, e.offsetX, e.offsetY); cam.x += wx - nx; cam.y += wy - ny;
  }, { passive: false });
  el("rw-zin").addEventListener("click", () => { cam.tx = [cam.x, cam.y, cam.z * 1.35]; });
  el("rw-zout").addEventListener("click", () => { cam.tx = [cam.x, cam.y, cam.z / 1.35]; });
  window.addEventListener("keydown", e => {
    if (!U.open || U.mode !== "play" || !$("modal").hidden || courtActive()) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nextMonth(); }
    if (e.key === "Escape") { if (U.target) act("cancel"); else select(null); }
  });
}
// Deneme kancaları
export const REALM_TEST = { U, act, nextMonth, select, clickWorld, get G() { return G; }, courtActive };
void focusOn; void soldier; void banner; void galley; void monthIdx;
