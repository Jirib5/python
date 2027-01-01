// Bağlı beylikler ve Kırım (0.69.0)
//  Eflak, Boğdan ve Erdel: voyvodayı (Erdel'de kralı) padişah atar. Her birinin sadakati vardır;
//   sadakat yıllık haracı ve baş kaldırma ihtimalini belirler. Voyvodalık el değiştirince Fener'den,
//   boyarlardan ve beyzadelerden üç aday gelir: peşkeşi bol olanın sadakati azdır.
//  1594 kışında Eflak'ta Mihal Voyvoda kancası: voyvodanın sadakati düşükse tarih kendini tekrar eder.
//  Kırım: hanın gönlü hediyeyle alınır; savaşta akıncı istenebilir (Han düşmana kendi de savaş açar).
import { _t } from "./i18n.js";
import { devlet } from "./ek.js";
import { kapali, bedel } from "./pano.js";
import { PROV, COUNTRIES } from "./world.js";
import { monthIdx, logEv, addArmy, declare, atWar } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
export const TB = {
  eflak: { t: () => _t("Eflak voyvodası"), har: 6, base: 55 },
  bogdan: { t: () => _t("Boğdan voyvodası"), har: 4, base: 55 },
  erdel: { t: () => _t("Erdel kralı"), har: 3, base: 45 },
};
// tarihî ilk beyler (oyunun başladığı yıla göre)
const HIST = {
  eflak: [[1566, "Genç Petru"], [1568, "Alexandru Mircea"], [1577, "Mihnea"], [1593, "Mihal"], [1601, "Radu Șerban"]],
  bogdan: [[1566, "Alexandru Lăpușneanu"], [1568, "Bogdan Lăpușneanu"], [1572, "İvan Voyvoda"], [1574, "Topal Petru"], [1595, "İeremia Movilă"]],
  erdel: [[1566, "Yanoş Jigmond"], [1571, "İştvan Batori"], [1576, "Kristof Batori"], [1581, "Jigmond Batori"], [1605, "Bocskai İştvan"], [1613, "Bethlen Gabor"]],
};
const NAMES = {
  eflak: ["Radu", "Vlad", "Mircea", "Petru", "Alexandru", "Gavril", "Șerban"],
  bogdan: ["İeremia", "Ştefan", "Simion", "Gaşpar", "Konstantin", "Radu"],
  erdel: ["Gabor", "Andraş", "Mozeş", "Ferenc", "Mihal", "İştvan"],
};
const histNm = (k, y) => { let n = HIST[k][0][1]; for (const [yy, nm] of HIST[k]) if (y >= yy) n = nm; return n; };
const mine = (g, k) => g.owner[k] === "osm";

export function ensureTb(g) {
  const C = g.court; if (!C || !C.sehzade) return null;
  if (!C.tb) {
    C.tb = { v: {}, hanSad: 60, akin: -99, hed: -99, mihai: 0, next: monthIdx(g) + 6 };
    for (const k of Object.keys(TB)) C.tb.v[k] = { nm: histNm(k, g.y), sad: TB[k].base + Math.round((Math.random() - 0.5) * 10), since: g.y, hil: -99 };
  }
  return C.tb;
}
export const sadWord = s => s >= 70 ? _t("sadık") : s >= 45 ? _t("itaatkâr") : s >= 25 ? _t("gönülsüz") : _t("başkaldırmaya hazır");

function rebel(g, p, nm) {
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  g.owner[p] = "reb"; g.rebFrom = g.rebFrom || {}; g.rebFrom[p] = "osm";
  addArmy(g, "reb", p, 12000, { mor: 0.8 });
  logEv(g, PROV[p].name + _t(" baş kaldırdı"), nm + _t(" İstanbul'a haraç göndermeyi kesti ve kılıcını çekti."), "savas", ["osm", "reb"]);
}

// ---------- voyvodalık el değiştirince: üç aday
function appointScene(g, k, why) {
  const T = ensureTb(g), pool = NAMES[k].filter(n => n !== T.v[k].nm), pick = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0] || "Radu";
  const a = pick(), b = pick(), c = pick();
  const set = (nm, sad, gold, rus) => g2 => { T.v[k] = { nm, sad, since: g2.y, hil: -99, paid: T.v[k].paid, noHar: T.v[k].noHar }; if (gold) fx.gold(g2, gold); if (rus) g2.court.rusvet = clamp((g2.court.rusvet || 0) + rus, 0, 100); };
  return { bg: "divan", t: TB[k].t() + _t(": yeni bey"), who: ["sokollu", "elci"], x: why + _t("\n\nDivana üç aday geldi. Beylik kime verilirse, haracı da sadakati de onunla gelir."), ch: [
    { t: _t`Beyzade ${_t(a)}: eski hanedandan, peşkeşi az`, main: true, fx: g2 => { set(a, 72, 0, 0)(g2); return _t`${_t(a)} İstanbul'da hil'at giydi. Boyarlar onu tanıyor; Bükreş'te ve Yaş'ta bayram.`; } },
    { t: _t`Fenerli ${_t(b)}: kesesi dolu, sözü bol`, fx: g2 => { set(b, 38, 25, 3)(g2); return _t`${_t(b)} peşkeşi sarraf eliyle saydı. Hazine doldu; ama boyarlar onu yabancı sayıyor, haracı da halktan iki kat toplayacak.`; } },
    { t: _t`Boyarların adayı ${_t(c)}`, fx: g2 => { set(c, 55, 8, 0)(g2); return _t`${_t(c)} boyarların sevgilisi. Peşkeşi orta, sözü sağlam görünüyor.`; } },
  ] };
}

function mihaiScene(g) {
  const T = ensureTb(g);
  return { bg: "sefer", t: _t("Eflak'ta kanlı kış"), who: ["sinan", "cavus"], x: _t`Kasım 1594. Eflak voyvodası ${_t(T.v.eflak.nm)} Bükreş'te Osmanlı alacaklılarını ve yeniçeri muhafızlarını kılıçtan geçirdi; Tuna boyundaki kaleler kuşatılıyor. Boğdan ve Erdel onunla anlaşmış.`, ch: [
    { t: _t("Koca Sinan Paşa'yı Tuna'ya gönder"), cost: 30, chance: g2 => clamp(0.45 + ((g2.court.disiplin || 55) - 50) / 150, 0.25, 0.75), main: true, fx: (g2, ok) => { if (ok) { T.v.eflak.sad = 45; fx.pres(g2, 3); return _t("Sinan Paşa Tuna'yı geçti; voyvoda dağlara çekildi. Eflak yeniden haraç yolluyor, ama bu iş bitmedi."); } rebel(g2, "eflak", _t(T.v.eflak.nm)); fx.pres(g2, -4); return _t("Ordu Yergöğü köprüsünde bozuldu. Eflak elden çıktı."); } },
    { t: _t("Beyliğini tanı, haracı bağışla"), fx: g2 => { T.v.eflak.sad = 50; T.v.eflak.noHar = g2.y + 3; fx.pres(g2, -3); return _t("Ahidname yenilendi: voyvoda üç yıl haraç vermeyecek. İstanbul'da bu barışa 'yenilgi' diyenler var."); } },
  ] };
}

export function tabiMonth(g, R) {
  const T = ensureTb(g); if (!T) return;
  const now = monthIdx(g), k0 = g.c.osm, har = [];
  for (const k of Object.keys(TB)) {
    const V = T.v[k]; if (!mine(g, k)) continue;
    // sadakat yavaşça beyin doğasına döner; devletin şanı ve kargaşa onu iter
    const tgt = TB[k].base + (V.since === g.y ? 5 : 0) + clamp((k0.pres || 0) / 20, -10, 10) - (k0.unrest || 0) * 30 - (atWar(g, "osm", "hab") ? 6 : 0);
    V.sad = clamp(V.sad + (tgt - V.sad) * 0.02, 0, 100);
    if (g.m === 0 && V.paid !== g.y) {   // Ocak: yıllık haraç
      V.paid = g.y;
      if (V.noHar && g.y < V.noHar) continue;
      if (V.sad >= 25) { const h = Math.round(TB[k].har * (0.6 + V.sad / 125)); fx.gold(g, h); har.push([PROV[k].name, h]); }
      else logEv(g, _t("Haraç gelmedi"), _t`${PROV[k].name} beyi bu yıl haracı göndermedi.`, "ekonomi");
    }
    // nadiren bey ölür ya da boyarlar onu devirir
    if (R && R.events && now >= T.next && roll(0.004)) { T.next = now + 8; R.events.push({ court: appointScene(g, k, _t`${PROV[k].name} beyi ${_t(V.nm)} öldü; beylik boş kaldı.`) }); }
    // gönülsüz bey baş kaldırabilir
    if (V.sad < 22 && roll(0.015)) {
      if (R && R.events) R.events.push({ court: { bg: "sefer", t: _t`${PROV[k].name} baş kaldırıyor`, who: ["cavus"], x: _t`${_t(V.nm)} haracı kesti; boyarlar kalelere asker yığıyor.`, ch: [
        { t: _t("Hil'at ve af gönder"), cost: 12, chance: 0.6, fx: (g2, ok) => { if (ok) { V.sad = 40; return _t("Bey hil'ati giydi ve haracı yolladı. Ama bu bir ateşkes, barış değil."); } rebel(g2, k, _t(V.nm)); return _t("Hil'ati geri yolladı. Beylik isyanda."); } },
        { t: _t("Görevden al, yerine yenisini ata"), main: true, fx: g2 => ({ text: _t("Görevden alma fermanı yola çıktı. Divan yeni bey arıyor."), next: appointScene(g2, k, _t`${_t(V.nm)} görevden alındı.`) }) },
      ] } });
      else rebel(g, k, _t(V.nm));
      V.sad = 30;
    }
  }
  if (har.length) logEv(g, _t("Haraç geldi"), _t`Yıllık haraç İstanbul'a ulaştı: ${har.map(x => x[0] + " " + x[1]).join(", ")}; toplam ${har.reduce((a, x) => a + x[1], 0)} bin altın.`, "ekonomi");
  // Mihal Voyvoda: tarihin Kasım 1594'ü
  if (!T.mihai && (g.y > 1594 || (g.y === 1594 && g.m >= 10)) && mine(g, "eflak")) {
    T.mihai = 1;
    if (T.v.eflak.sad < 55 && R && R.events) R.events.push({ court: mihaiScene(g) });
    else logEv(g, _t("Eflak sakin"), _t`Tarihte bu kış Eflak baş kaldırmıştı. Ama ${_t(T.v.eflak.nm)} sadık kaldı; Tuna boyunda bayraklar yerinde.`, "olay");
  }
  // Kırım hanının gönlü: hediye, akıncı ve devletin şanıyla oynar
  T.hanSad = clamp(T.hanSad + (60 - T.hanSad) * 0.015, 0, 100);
}

export function tabiAct(g, kind, k) {
  const T = ensureTb(g); if (!T) return null; const now = monthIdx(g);
  if (kind === "thil") {
    const V = T.v[k]; if (!V || !mine(g, k)) return null;
    if (now - V.hil < 12) return { err: _t("Bu beye yılda bir hil'at gönderilir.") };
    const c = scaledCost(g, 5); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= c; V.hil = now; V.sad = clamp(V.sad + 10, 0, 100);
    return { text: _t`${_t(V.nm)} hil'ati divanında giydi; boyarlar padişahın adını andı.` };
  }
  if (kind === "tazl") {
    const V = T.v[k]; if (!V || !mine(g, k)) return null;
    return { scene: appointScene(g, k, _t`${_t(V.nm)} görevden alındı; İstanbul'a çağrıldı.`) };
  }
  if (kind === "hhed") {
    if (now - T.hed < 12) return { err: _t("Hana yılda bir hediye gider.") };
    const c = scaledCost(g, 8); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= c; T.hed = now; T.hanSad = clamp(T.hanSad + 12, 0, 100); fx.rel(g, "kir", 8);
    return { text: _t("Samur kürk, murassa kılıç ve kese Bahçesaray'a ulaştı. Han memnun.") };
  }
  if (kind === "akin") {
    const foe = ["mos", "leh", "hab", "saf"].find(c => atWar(g, "osm", c) && g.c[c].alive);
    if (!g.c.kir.alive || !g.c.osm.allies.includes("kir")) return { err: _t("Kırım hanı bugün senin müttefikin değil.") };
    if (!foe) return { err: _t("Akıncı istemek için bir düşmanla savaşta olmalısın.") };
    if (now - T.akin < 12) return { err: _t("Han bu yıl zaten akına çıktı.") };
    if (T.hanSad < 35) return { err: _t("Han gönülsüz; önce gönlünü al.") };
    T.akin = now; T.hanSad = clamp(T.hanSad - 15, 0, 100);
    if (!atWar(g, "kir", foe)) declare(g, "kir", foe, true);
    const p = g.owner.orkapi === "kir" ? "orkapi" : g.owner.bahcesaray === "kir" ? "bahcesaray" : null;
    if (p) addArmy(g, "kir", p, 15000 + Math.round(T.hanSad * 100), { mor: 0.85 });
    logEv(g, _t("Kırım akını"), _t`Han atlılarını ${devlet(COUNTRIES[foe].short)} üzerine sürdü.`, "savas", ["kir", foe]);
    return { text: _t`Han, ${devlet(COUNTRIES[foe].short)} üzerine akına çıktı. Bozkırın atlıları yolda.` };
  }
  return null;
}

export function tabiHtml(g) {
  const T = ensureTb(g); if (!T) return "";
  const now = monthIdx(g);
  const rows = Object.keys(TB).filter(k => mine(g, k)).map(k => {
    const V = T.v[k], har = V.noHar && g.y < V.noHar ? _t("haraç bağışlandı") : _t`haraç ${Math.round(TB[k].har * (0.6 + V.sad / 125))} bin`;
    return `<div class="mk-r"><b>${esc(TB[k].t())}</b><span>${esc(_t(V.nm))}</span><small>${esc(sadWord(V.sad))} · ${esc(har)}</small><span class="tb-b"><button type="button" class="b s" data-rwp="thil:${k}"${kapali(now - V.hil < 12 && _t("Yılda bir hil'at yeter."))}>${esc(_t("Hil'at"))}${bedel(scaledCost(g, 5))}</button><button type="button" class="b s" data-rwp="tazl:${k}">${esc(_t("Görevden al"))}</button></span></div>`;
  }).join("");
  const kir = g.c.kir && g.c.kir.alive ? `<div class="mk-r"><b>${esc(_t("Kırım hanı"))}</b><span>${esc(g.c.kir.ruler[0])}</span><small>${esc(sadWord(T.hanSad))}${g.c.osm.allies.includes("kir") ? "" : " · " + esc(_t("ittifak yok"))}</small><span class="tb-b"><button type="button" class="b s" data-rwp="hhed:x"${kapali(now - T.hed < 12 && _t("Han'a yılda bir hediye gider."))}>${esc(_t("Hediye"))}${bedel(scaledCost(g, 8))}</button><button type="button" class="b s" data-rwp="akin:x"${kapali(now - T.akin < 12 && _t("Han bu yıl atlılarını zaten yolladı."))}>${esc(_t("Akıncı iste"))}</button></span></div>` : "";
  if (!rows && !kir) return "";
  return `<div class="rw-pal rw-mk rw-tb"><b>${esc(_t("Bağlı beylikler"))}</b><small>${esc(_t("Eflak, Boğdan, Erdel ve Kırım"))}</small>${rows}${kir}</div>`;
}
