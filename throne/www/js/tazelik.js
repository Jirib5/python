// Tazelik (2.37): uzun saltanatta aynı sahne aynı sözle önüne dönüp durmasın.
//  gordu: oyuncunun açtığı her sahne (başlık + anlatının başı) kaç kez ve en son ne zaman görüldüyse yazılır; seçtiği yol da.
//  tazele (ay sonu): yakında görülmüş sahneyi sadrazam geçen seferki buyruğunla görür ve tek satırla haber verir; kalanlar en az görülenden başlar;
//  sakin kalan aya kapıdan yeni biri gelir (kapihalki.js). Kayıt: g.court.tz = { sahne: [kaç kez, son ay, seçilen yol] }.
import { _t } from "./i18n.js";
import { donusKapi, choiceLock, scaledCost } from "./court.js";
import { sadrazama } from "./sade.js";
import { kapidan } from "./kapihalki.js";
import { cagSahne, cagVakti } from "./cag3.js";

const ay = g => g.y * 12 + g.m, ARA = [9, 18, 30], ARA_OYUN = [2, 4, 7];   // kaç yıl sonra yeniden sorulur: bir kez görüldüyse, iki kez, daha çok; elle oynanan işler daha sık gelir
const OZEL = ["kacis", "zehir", "sulh", "top", "delil"], HEP = new Set(["celali", "kayip", "kriz", "makam", "hanedan", "karne", "hafiza"]);
const oz = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const kok = s => oz(String(s.t) + "|" + String(s.x || "").replace(/[\d.,●○]+/g, "").slice(0, 260));
const Z = g => g.court.tz || (g.court.tz = {});

export function gordu(g, s) {
  if (!g || !g.court || !s || s.tzk || !(s.ch || []).length) return; const k = s.tzk = kok(s), z = Z(g)[k];
  Z(g)[k] = [(z ? z[0] : 0) + 1, ay(g), z ? z[2] : ""];
}
const eski = donusKapi.yaz;
donusKapi.yaz = (g, s, c, ok) => { if (eski) eski(g, s, c, ok); const z = s && s.tzk && g.court && Z(g)[s.tzk]; if (z) z[2] = oz(c.t); };

const bayat = (g, s, src) => {
  if (s.sor || s.gel || s.donus || s.film || s.dead || s.rescue || s.acil || s.geri || s.mezalim || HEP.has(src) || (s.who || []).includes("murad")) return null;
  if ((s.ch || []).length < 2 || s.ch.some(c => OZEL.some(o => c[o]))) return null;
  const z = Z(g)[kok(s)]; return z && ay(g) - z[1] < (s.ch.some(c => c.oyun) ? ARA_OYUN : ARA)[Math.min(z[0], 3) - 1] * (cagVakti(g) ? 18 : 12) ? z : null;
};
// Sadrazamın uygulayacağı yol: geçen seferki seçimin, yoksa asıl ya da bedelsiz yol. Zarlı, kilitli ve pahalı yol sessizce yürütülmez; hepsi öyleyse iş yine sana sorulur
const buyruk = (g, s, on) => {
  const L = s.ch.filter(c => !c.oyun && c.chance == null && !choiceLock(g, c) && !(c.cost && g.c.osm.gold < scaledCost(g, c.cost) * 3));
  return L.find(c => oz(c.t) === on) || L.find(c => c.main) || L.find(c => !c.cost) || L[0];
};
const agir = e => { const s = e.court; return s && (s.dead || s.rescue || s.acil || s.sor || s.geri || s.golge || s.film || s.donus || s.gel || e.src === "kayip" || e.src === "celali" || e.src === "kriz"); };
export function tazele(g, R) {
  const C = g.court; if (!C || C.dead || C.collapsed || !R || !R.events || g.player !== "osm") return;
  const kal = [], bit = [];
  for (const e of R.events) {
    const z = e.court && bayat(g, e.court, e.src), c = z && buyruk(g, e.court, z[2]); if (!c) { kal.push(e); continue; }
    c.vezir = 1;
    const r = sadrazama(g, { s: e.court, k: e.src }); if (r) R.tzSon = r; bit.push(e.court.t);
  }
  const n = e => e.court ? (Z(g)[kok(e.court)] || [0])[0] : 0;
  R.events = kal.sort((a, b) => n(a) - n(b));
  if (bit.length) (R.satir = R.satir || []).push(_t`Sadrazam eski buyruğunla gördü: ${bit.slice(0, 3).join(", ")}`);
  const son = C.kapiAy || (C.kapiAy = ay(g) + 14);   // ilk yıl saray zaten dolu
  // bu ay hiç yeni sahne yoksa kapı çalınır: gelen, ayın öteki sıradan işlerinin önüne geçer
  // 1660'tan sonra yedi ayda bir yeni devrin sahnesi öne geçer (cag3.js); can, taht ve toprak işi olan aya girmez
  const cag = cagVakti(g) && ay(g) >= (C.cagAy || 0) && !R.events.some(agir) && cagSahne(g);
  if (cag) { C.cagAy = ay(g) + 7; R.events.unshift({ court: cag, src: "cag" }); }
  else if (!R.events.some(e => e.court && !n(e)) && ay(g) - son >= (cagVakti(g) ? 2 : 3)) { C.kapiAy = ay(g); R.events.unshift({ court: kapidan(g), src: "kapi" }); }
  if (g.m === 0) for (const k in C.tz) if (ay(g) - C.tz[k][1] > 540) delete C.tz[k];
}
