// Sahneler: ortak iskelet, saray bahçesi, akşam sofrası; mekâna gitme.
import { cagrilar } from "./callout.js";
import { enterSound } from "./yerses.js";
import { _t, isEN } from "./i18n.js";
import { ek, bas } from "./ek.js";
import { C, CHAR, TRAITS, MOODS, PLACES } from "./config.js";
import { hurryRate, isPremium } from "./premium.js";
import { simgeSvg } from "./simge.js";
import { oyunuBirak } from "./birak.js";
import { S, R, hooks, mod, dayIndex, dayPart, isBetween, journal, flag, setFlag, counter, addCounter, hasTagToday, tahtta } from "./state.js";
import {
  perform, setLoc, changeRel, mood, isKnown, meet, availableNow, placeNow, addFatigue, growTrait,
  joinDinner, dinnerJoinReason, dinnerOpen, placeBlock, placeClosedOnly, travel, fatherAway,
} from "./sim.js";
import { $, esc, lower, num1, fmtDur, pick, dateFor, meets, needWord, weekdayNo } from "./util.js";
import { paint } from "./art.js";
import { modal, render, showTab } from "./ui.js";
import { giftsOwned, giveGift, playerLook, ITEM, tasteOf, triedTaste } from "./shop.js";
import { drawAction } from "./anim.js";
import { drawFlat } from "./flat.js";
import { SAHNE } from "./life.js";
import { yuzOf, anlatimYuz } from "./duygu.js";
import { jestBul } from "./jest.js";
import { LOOKS, drawSpeakerFlat, drawTalker, nameTag, hasTalker, talkerCanvas, MOOD_EXPR } from "./talker.js";
import { INFORMANTS, nextFrom, hasMoreFrom, learn, FACT, whoName } from "./facts.js";
import { addItibar } from "./horse.js";
import { splitNarr, formatChoice, SIDE } from "./text.js";
import { katla } from "./katla.js";
import { parseDialog, makeBubble } from "./dialog.js";
import { KISI_AD, KISI_IS } from "./kimdir.js";
import { yabYuz } from "./yabanci.js";
import { settings, animSound, sound } from "./audio.js";
import { yerCiz } from "./yerdokun.js";
import { agizSure } from "./sozsure.js";
import { simge, sikSimge } from "./simge.js";
import { kendiSimge, kendiEtiket, kendiStil } from "./kendi.js";
import { kendiSoz, kendiSec, kendiEtki } from "./huysoz.js";
import { YERSOZ } from "./yersoz.js";
import * as ANNE from "./annesofra.js";

const moodName = m => (MOODS[m] || [m])[0];
const expression = m => (MOODS[m] || [0, _t("Sakin")])[1];

// Resimde önde duran: söz kimdeyse o. Son baloncuk ekranda durdukça kişisi de durur. Adı olmayan kişi { ad } diye gelir (yabanci.js yüzünü verir)
const onde = sc => { const l = bubble.current(); return (l && l.sahne) || sc.speaker || null; };
export function drawArt() {
  const sc = R.scene; if (!sc) return; const kim = onde(sc);
  paint($("art"), (ctx, w, h) => {
    if (sc.anim) { const n = performance.now(); sc.anim.t += Math.min(0.3, (n - sc.anim.an) / 1000) * (hooks.speedMult ? hooks.speedMult() : 1); sc.anim.an = n; }   // film oyunun hızıyla akar: hızlandırınca yarıda kesilmez
    if (sc.anim && drawAction(ctx, w, h, mod(), sc.anim.id, sc.anim.t, playerLook(), sc.anim.extra)) return;
    SAHNE.sus = !!bubble.current();   // baloncuk ekrandayken gelip geçenler susar, balonları üst üste binmesin
    SAHNE.bos = !!kim && (bubble.active() || !!sc.anim) && !(sc.anim && sc.anim.id === "hediye");
    SAHNE.kim = !kim ? null : typeof kim === "string" ? kim : "?";   // öne geçen kişi arkada bir daha oturmaz; sen de karşısındasın
    if (kim) { const s = Math.min(h * 0.95, w * 0.7); SAHNE.kenar = Math.max(s * 0.33, w * 0.2) + s * 0.24; }   // drawSpeakerFlat ile aynı ölçü
    try { sc.draw(ctx, w, h, mod()); } finally { SAHNE.bos = SAHNE.sus = false; SAHNE.kenar = 0; SAHNE.kim = null; }
    if (!sc.anim) yerCiz(ctx, sc.life);
  });
  if (kim && !(sc.anim && sc.anim.id === "hediye")) speakerOn($("art"), kim);
}
// Kişinin ekrandaki adı (baloncuğun başında ve resmin altında)
const kisiAdi = id => (CHAR[id] ? CHAR[id].name : INFORMANTS[id] ? INFORMANTS[id].name : (LOOKS[id] || {}).name || KISI_AD[id] || (id === "hekim" ? _t("Hekim Mahmud Efendi") : "")).replace(/^(Şehzade|Bahçıvan|Prince|Gardener) /, "");
// Adın altında yakınlığı ya da işi: "Selim — baban", "Abdi Efendi — kütüphaneci". Adın kendisi zaten söylüyorsa ("Annen") yazılmaz.
const kimin = id => { const o = (CHAR[id] || {}).role, r = tahtta() ? "" : (o || (INFORMANTS[id] || {}).role || KISI_IS[id] || "").split(",")[0].trim(), k = x => x.toLocaleLowerCase(isEN ? "en" : "tr"); return r && !k(kisiAdi(id)).includes(k(r)) ? (o ? k(r[0]) : r[0]) + r.slice(1) : ""; };   // CHAR'ın "Baban"ı küçülür, ötekiler yazıldığı gibi kalır: "Yörük beyi", "Yusuf Usta'nın çırağı"
// Konuşulan kişiyi işin başlığından bul: "Hocana soru…", "Kethüda Hatun ile…"
const SPEAKERS = [[/Davud|[Nn]öbetçi|[Ss]entry|[Nn]ight (guard|watch)/, "davud"], [/Muhafız|[Gg]uard(?!en)/, "muhafiz"], [/Hüseyin Usta|[Aa]şçı|[Cc]ook/, "asci"], [/[Ss]eyis|Hasan|[Gg]room/, "seyis"], [/Kara Mahmud/, "mahmud"], [/Hamdi/, "hamdi"], [/[Tt]alebe|[Ss]tudents/, "talebe"], [/Attar|Musa/, "musa"], [/[Kk]ervanc|[Cc]aravan/, "kervanci"], [/[Mm]uhtesi[bp]/, "muhtesip"], [/[Hh]ekim|[Pp]hysician/, "hekim"], [/[Hh]astalar|[Pp]atients/, "hasta"], [/[Aa]rzuhal|[Dd]ilekçe|[Pp]etition/, "arzuhalci"], [/[Bb]aban(ın|la|a|dan)(?!\p{L})|[Yy]our father/u, "baba"], [/Sokollu/, "sokollu"], [/Yahya/, "yahya"], [/Hoca|[Tt]utor|[Yy]our teacher/, "hoca"], [/Annen|[Mm]other/, "anne"], [/Bahçıvan|Yusuf|[Gg]ardener/, "bostanci"], [/Ferhad/, "ferhad"], [/Kethüda|[Ss]tewardess/, "kethuda"], [/Abdi/, "abdi"], [/Bali/, "bali"], [/Ali\b/, "ali"], [/Kâti[pb]|[Cc]lerk|[Ss]cribe/, "katip"], [/Ömer/, "omer"]];
// adı geçmeyen söz o yerin sahibinindir
const YER_KISI = { mutfak: "asci", sifahane: "hekim", ahir: "seyis", kutuphane: "abdi", avlu: "muhafiz", talim: "ferhad", ders: "hoca", anne: "anne", bahce: "bostanci" };
const exprOf = id => (CHAR[id] && CHAR[id].moods ? MOOD_EXPR[mood(id)] : null) || "sakin";
// Karşındaki konuşurken senin yüzün: kötü haberde kaygılı, övgüde sevinçli, gerisinde sakin
const dinle = c => { const e = c && !c.narr ? yuzOf(c.t) : "sakin"; return { ofkeli: "endiseli", uzgun: "uzgun", endiseli: "endiseli", saskin: "supheli", supheli: "supheli", mutlu: "mutlu", gururlu: "mutlu", duygulu: "mutlu" }[e] || "sakin"; };
const yuz = id => { const y = R.scene && R.scene.yuz; return y && y.id === id ? y.e : exprOf(id); };
const speakerOf = title => { for (const [re, id] of SPEAKERS) if (re.test(title)) return id; return null; };
// Konuşanın yüzü: yanındaki anlatım onu söylüyorsa o ("hafifçe gülümsüyor"), yoksa sözün kendisi; anlatım başka birini anlatıyorsa sayılmaz
const sozYuz = (l, base) => { for (const n of [l.on, l.son]) { const k = n && speakerOf(n), y = n && (!k || !l.id || k === l.id) && anlatimYuz(n); if (y) return y; } return yuzOf(l.t, base); };
// Anlatımdaki hareket resimde de görünür (jest.js): "önlüğüyle gözünü siliyor", "ağlıyor", "sakalını sıvazlıyor". Ağlayan, aynı konuşmanın sonraki sözlerinde de yaşlı gözlüdür.
// l.jest: söz ekrana gelince başlar; l.jestSon: söz bitince (sözden sonraki anlatım)
function jestKur(dl, sahibi) {
  let agla = null; for (const l of dl) { const bak = n => { const k = n && speakerOf(n), kendi = l.me ? !k && /(?:yor|d[iıuü]|t[iıuü])(?:sun|n)?(?:[\s.,;:]|$)|\byou\b/iu.test(n || "") && /sun|you/iu.test(n) : !k || !(l.id || l.narr) || k === (l.id || sahibi); return n && kendi ? jestBul(n) : null; };
    if (l.narr) { const j = speakerOf(l.t) ? bak(l.t) : null; if (j) l.jest = j; if (j && /sil|agla|dol/.test(j.ad)) agla = { kim: sahibi, ad: j.ad === "sil" ? "dol" : j.ad }; continue; }
    l.jest = bak(l.on); l.jestSon = bak(l.son); const kim = l.me ? "ben" : l.id || l.who || sahibi; if (!l.jest && agla && agla.kim === kim) l.jest = { ad: agla.ad, bez: "mendil", surer: 1 };
    for (const j of [l.jest, l.jestSon]) if (j && /sil|agla|dol/.test(j.ad)) agla = { kim, ad: j.ad === "sil" ? "dol" : j.ad }; }
}
const jestOf = (l, now) => { if (!l || !l.at) return null; const gec = agizSure(l.t) * 0.9, u = now - l.at; return l.jestSon && u > gec ? { ...l.jestSon, q: (u - gec) / 1000 } : l.jest ? { ...l.jest, q: u / 1000 + (l.jest.surer ? 9 : 0) } : null; };
// düğmedeki yüz: yalnızca biriyle konuşma işlerinde
const yuzlu = m => {   // sorulan değil konuşulan kişi: "Ask about your father", "Babandan haber var mı diye sor" babanın yüzünü getirmez
  m = String(m).trim(); if (/^["“★]*["“]/.test(m) || !/konuş|sohbet|\bsor\b|danış|ricası var|arz et|\biste(?![\p{L}])|\btalk|chat|\bask\b|speak|request to your/iu.test(m) || /[Bb]abandan haber|^Babanın /.test(m)) return null;
  const x = m.replace(/\b(about|whether|where|how|for|of)\b.*$/, ""); return speakerOf(x) || (/Annen/.test(x) ? "anne" : /Hocan/.test(x) ? "hoca" : null);
};
function speakerOn(cv, kim) {
  const yab = kim.ad ? yabYuz(kim.ad) : null, id = yab ? "yab" : kim, ad = kim.ad || kisiAdi(kim);
  const ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sc = R.scene;
  const w = cv.width / dpr, h = cv.height / dpr, t = performance.now() / 1000;
  const cur = bubble.active() ? bubble.current() : null, meTalk = !!(cur && cur.me), now = performance.now(), sure = cur && now - cur.at < agizSure(cur.t);   // ağız sözün uzunluğu kadar oynar, yazı ekranda kalır
  const npcTalk = cur ? sure && !cur.me && !cur.narr && !(cur.yab && !cur.who) && !cur.yazi : !!(sc && (sc.anim || sc.sorSon > now));
  // Konuşmada sen de oradasın: sağ önde, konuşana dönük (biraz daha küçük, omuz üstü)
  if (cur || (sc && sc.anim)) {
    const s = Math.min(h * 0.76, w * 0.54), lk = playerLook(), px = w - Math.max(s * 0.3, w * 0.17);
    drawTalker(ctx, px, h + s * 0.05, s, "sen", { t: t + 1.3, jest: meTalk ? jestOf(cur, now) : null, talk: meTalk && sure ? 1 : 0, dir: -1, expr: meTalk ? yuzOf(cur.t) : dinle(cur), look: tahtta() ? hooks.tahtLook() : { robe: lk.robe, trim: lk.trim } });
    const fs = Math.max(12, Math.min(16, s * 0.05)); nameTag(ctx, px, h - fs * 2.1, _t("Sen"), fs);
  }
  const l = bubble.current(), soz = l && !l.me && !l.narr && !l.yazi && (cur || !sc || !sc.busy) ? l : null;   // son baloncuk dururken yüz de o sözde kalır
  drawSpeakerFlat(ctx, w, h, id, ad, { t, jest: soz ? jestOf(soz, now) : l && l.narr ? jestOf(l, now) : null, kim: yab ? "" : kimin(id), look: yab, talk: npcTalk ? 1 : 0, expr: soz ? sozYuz(soz, yuz(id)) : yuz(id), seed: ad.length, goz: sc && sc.goz && sc.goz.id === id ? sc.goz.e : null, nodT: sc && sc.nodAt ? (performance.now() - sc.nodAt) / 1000 : null, hayirT: sc && sc.hayirAt ? (performance.now() - sc.hayirAt) / 1000 : null });
}
// Animasyon sırasında sahneye dokunmak: Premium'da iş hızlanır ("fast"); ücretsiz oyunda
// reklamla hızlandırma önerisi açılır ("offer"). Hızlandırılacak bir iş yoksa "none".
export function hurryAction() {
  const sc = R.scene; if (!sc || !sc.anim || !R.spend) return "none";
  if (!isPremium() && !R.spend.adHurry) return "offer";
  const before = R.spend.rate; R.spend.rate = hurryRate(R.spend); return R.spend.rate > before ? "fast" : "none";
}
// Reklam izlendikten sonra o anki işi hızlandırır.
export function adHurry() {
  if (!R.spend) return false;
  R.spend.adHurry = true; R.spend.rate = hurryRate(R.spend); return true;
}

// Mekân sahnelerine başka modüllerin eklediği seçenekler: (sc, mekân, here) => seçenek | [seçenekler] | null
export const sceneExtras = [];
// Bir yerde aynı anda en çok iki sır görünür (2.53): önce bugün haber veren, sonra başlanmış olan. Biri bitince sıradaki çıkar. Seçenekte sir: [anahtar, biten gece]
export function sirAz(L) {
  const Q = L.filter(c => c.sir); if (Q.length < 3) return L; const p = c => (cagrilar.includes(c.sir[0]) ? 10 - cagrilar.indexOf(c.sir[0]) : 0) + (c.sir[1] ? 3 : 0);
  const al = Q.map((c, i) => [c, p(c) - i / 100]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(q => q[0]); return L.filter(c => !c.sir || al.includes(c));
}
// Haritadaki yıldızlar (2.17): hangi yerde o an oynanabilecek ★ iş var? → { yer: ["Fısıldayan kuyuya in", …] }. Oyun dakikası değişince yeniden bakılır.
let yilA = "", yilV = {};
export function yildizlar(here) {
  if (tahtta() || !S) return {}; const a = [S.t | 0, S.p.loc, S.p.name || ""].join("|"); if (a === yilA) return yilV; yilA = a; yilV = {};
  const sc = { menu() {}, leave() {}, setText() {}, setChoices() {}, after() {}, run: async () => null, choices: [], text: "", bak: true };
  // Haber kartındaki "Git" düğmesi R.kuyu = 1 gibi bir çağrı bırakır, sahne açılınca oyun kendiliğinden başlar. Harita bakarken çağrı saklanır; yoksa yolda tükenir.
  const cagri = Object.keys(R).filter(k => R[k] === 1); for (const k of cagri) R[k] = 0;
  for (const yer in PLACES) { if (PLACES[yer].hours && !isBetween(PLACES[yer].hours[0], PLACES[yer].hours[1])) continue;
    const L = []; for (const f of sceneExtras) try { const x = f(sc, yer, here); for (const c of [].concat(x || [])) if (c && !c.disabled && /^\s*★/.test(String(c.text))) L.push(c); } catch { /* bu iş yalnız sahnenin içinde sorulabilir */ }
    if (L.length) yilV[yer] = sirAz(L).map(c => String(c.text).replace(/^\s*★\s*/, "")); }
  for (const k of cagri) R[k] = 1;
  return yilV;
}
export const choiceHooks = [];   // seçenekler çizilmeden önce: (sc, liste) => liste (şehzadenin kendi sözleri, huysoz.js)
export const sceneEnterHooks = [];   // bir mekâna girilince (id) çağrılır
export const introHooks = [];   // yerin açılış yazısı gösterilmeden önce: (id, yazı) => yazı (şehzadeyi karşılayanın sözü, huyselam.js)
export const introYaz = (id, t) => { for (const f of introHooks) try { t = f(id, t) || t; } catch (e) { console.warn(e); } return t; };

// ============================================================ iskelet
// Konuşma baloncuğu ve soru ekranı (1.11.1)
// Anlatım "başını sallıyor" diyorsa resimdeki kişi de sallar: onayda aşağı yukarı, "iki yana"da sağa sola
const HAYIR_RE = /baş(?:ını|ları|larını)? (?:\p{L}+ )?(?:iki|bir) yan[ad]|\b(?:shak(?:es?|ing)|shook) (?:his|her|their) head/iu, EVET_RE = /başını (?:\p{L}+ )?salla?[ıy]|\bnod(?:s|ding|ded)?\b/iu;
function basHareketi(l) {
  const sc = R.scene, x = l.narr ? l.t : (l.on || "") + " " + (l.son || ""); if (!sc || l.me) return;
  const k = HAYIR_RE.test(x) ? "hayirAt" : EVET_RE.test(x) ? "nodAt" : null, now = performance.now(); if (k && !(sc[k] && now - sc[k] < 3000)) sc[k] = now + 250;
}
export const bubble = makeBubble(() => R.scene && R.scene.bubbleLow, basHareketi);
function askOff() { const sc = $("scene"); if (sc) sc.classList.remove("asking"); const a = $("sc-ask"); if (a) a.hidden = true; }
function askOn(q, list, isExit) {
  const acts = list.map((c, i) => [c, i]).filter(([c]) => !isExit(c));
  if (!acts.length) return;
  let a = $("sc-ask");
  if (!a) { a = document.createElement("div"); a.id = "sc-ask"; $("scene").appendChild(a); }
  const exits = list.map((c, i) => [c, i]).filter(([c]) => isExit(c));
  const bas = R.scene && R.scene.dlg && R.scene.dlg.length > 1 ? `<u class="ask-bas" role="button" tabindex="0" data-replay="1">${esc(_t("Baştan oku"))}</u>` : "";   // sorudan önce anlatılanlar (bulmacadaki sayılar) yeniden okunabilsin
  a.innerHTML = `<div class="ask-card">${q.who || bas ? `<b class="ask-who">${esc(q.who || "")}${bas}</b>` : ""}<p class="ask-q">${esc(q.t)}</p><div class="ask-ch">`
    + acts.map(([c, i]) => `<button type="button" class="b${c.main ? " main" : ""}${c.kendi ? " kendi" : ""}"${c.kendi ? kendiStil() : ""} data-choice="${i}"${c.disabled ? " disabled" : ""}>${c.kendi ? kendiSimge(c) : c.sik ? sikSimge(list, c) : simge(c.text)}<span class="ch-m">${c.kendi ? kendiEtiket(c.dk) : ""}<span class="ch-t">${formatChoice(c.text)}</span>${c.reason ? `<small class="ch-why">${esc(c.reason)}</small>` : ""}</span></button>`).join("")
    + exits.map(([c, i]) => `<button type="button" class="b exit" data-choice="${i}">${formatChoice(c.text)}</button>`).join("") + `</div></div>`;
  a.hidden = false; $("scene").classList.add("asking");
}
// Soru sahnesi: resim büyür, sağ taraf bulanıklaşır, soru ve cevaplar bulanık alanda çıkar
export function sceneAsk(sc, who, q, list) {
  sc.setChoices(list); const kim = speakerOf(String(who).split("·")[0].trim()) || sc.speaker; sc.sorSon = kim ? performance.now() + agizSure(q) : 0;
  askOn({ who, t: q }, sc.choices, c => cikisMi(c) || c.fn === sc.leave);
}
export function bastanOku() { const sc = R.scene; if (!sc || !sc.dlg) return; askOff(); $("story").classList.add("dlg-play"); bubble.start(sc.dlg, sc.dlgEnd); }
export function dialogReset() { bubble.hide(); askOff(); const st = $("story"); if (st) st.classList.remove("dlg", "dlg-play"); }
// Çıkış sözleri. "Bayram Ağa'ya bırak" (Leave it to…), "Onu yalnız bırak" (Leave him alone) ve "Saat kulesine çık" birer cevaptır, çıkış değil; ★ iş de çıkış olmaz
const EXIT_RE = /^(?:Ayrıl|Geri|Geri dön|Vazgeç|Kalk|Çık|Cancel|Never mind|Leave|Back|Go back|Get up)$|^Leave the \p{L}+(?: early)?$| and leave$|,\s(?:çık|ayrıl)$|[dt][ae]n(?: \p{L}+)?\s(?:çık|ayrıl|kalk)$/u, cikisMi = c => c.exit !== false && !!(c.exit || EXIT_RE.test(String(c.text)));
const KUME = { simdi: ["yildiz", _t("Şimdi")], konus: ["konus", _t("Konuş")], oyun: ["zar", _t("Eğlen")], pazar: ["kese", _t("Alışveriş")], is: ["el", _t("Yap")] };
const OYUN_RE = /mangala|satranç|cirit|koşusu|düello|zar at|bilmece|Karagöz|güreş|ava çık|chess|jereed|\brace|duel|dice|riddle|wrestl|go hunting|\bhunt\b/i, PAZAR_RE = /sandıklarına bak|yüklerine bak|ortak ol|tezgâh|satın al|chests|caravan.s (?:goods|loads|wares)|partner|share in|\bbuy\b/i, KONUS_RE = /konuş|sohbet|sor\b|söyle|ağlıyor|talk|chat|\bask\b|speak|crying/i;
function grupla(list, dizi, menuMu, hedef) {
  if (!menuMu || dizi.length < 7 || innerHeight > 520) return null;
  const tur = c => /^\s*★/.test(String(c.text)) || hedef(c) ? "" : c.kendi || yuzlu(c.text) || KONUS_RE.test(c.text) ? "konus" : OYUN_RE.test(c.text) ? "oyun" : PAZAR_RE.test(c.text) ? "pazar" : "is";
  let no = dizi.map(([c]) => tur(c)); const say = {}; for (const k of no) if (k) say[k] = (say[k] || 0) + 1;
  if ((say.pazar || 0) < 2) { no = no.map(k => k === "pazar" ? "is" : k); say.is = (say.is || 0) + (say.pazar || 0); delete say.pazar; }
  if ((say.oyun || 0) < 2) { no = no.map(k => k === "oyun" ? "is" : k); say.is = (say.is || 0) + (say.oyun || 0); delete say.oyun; }
  if (say.konus === 1 && !(say.oyun || say.pazar)) { no = no.map(k => k === "konus" ? "" : k); delete say.konus; }
  const yildizli = no.filter(k => !k).length; if (yildizli > 1) { no = no.map(k => k || "simdi"); say.simdi = yildizli; }   // birden çok ★ iş: kendi sekmesi (2.25)
  const ad = ["simdi", "is", "pazar", "konus", "oyun"].filter(k => say[k]); return ad.length > 1 && ad.length === Object.values(say).filter(Boolean).length ? { no, say, ad } : null;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-ku-ac]"); if (!b) return; e.stopPropagation(); hooks.sound("tik"); const k = b.dataset.kuAc; if (R.scene) R.scene.kumAc = k;
  document.querySelectorAll("#sc-choices [data-ku-ac]").forEach(x => x.setAttribute("aria-selected", x === b)); document.querySelectorAll("#sc-choices [data-ku]").forEach(x => x.classList.toggle("ku-x", x.dataset.ku !== k));
});
const kisaAd = t => String(t).replace(/^\s*★\s*/, "").replace(/\s*\([^)]*\)\s*$/, "");
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-kpn]"), c = b && R.scene && R.scene.choices[+b.dataset.kpn]; if (!c) return; e.stopPropagation(); sound("tik");
  const w = b.parentElement.querySelector(".kp-w"), ac = b.classList.contains("on"); b.parentElement.querySelectorAll(".kp-e").forEach(x => x.classList.toggle("on", x === b && !ac)); w.hidden = ac; w.textContent = c.reason || _t("Şu an olmaz."); if (!ac) w.scrollIntoView({ block: "nearest" });
});
export function makeScene(def) {
  const sc = { busy: false, choices: [], text: "", ...def };
  const eski = () => sc.acildi && R.scene !== sc;   // iş sürerken yerden çıkıldıysa geç gelen söz ve seçenekler yeni yere yazılmaz
  sc.setText = t => {
    sc.text = t; sc.sonuc = 0; if (eski()) return;
    const parts = splitNarr(t), g = $("sc-gains");
    // Konuşma mı? Sosyal bir işten sonra sözler %35'i geçerse, yoksa %60'ı geçerse anlatım gizlenir, sözler baloncukta akar
    dialogReset();
    const raw = String(t || "").split(/\n{2,}/).filter(p => !SIDE.test(p.trim()) && !/^(İpucu|Kritik|Öğrendin|Clue|Critical|Learned):/.test(p.trim())).slice(sc.tamSoz ? 0 : -4).join("\n\n");
    const kim = sc.speaker || sc.olayKim || null; sc.olayKim = null;   // olayKim: olayın son sayfasında da olayın kişisi konuşur
    const dl = settings.bubbles === false || sc.noDialog || sc.busy ? null : parseDialog(raw, kim && { id: kim, ad: kisiAdi(kim) }, sc.lastSocial ? 0.2 : 0.6, kisiAdi);
    if (dl) {
      if (sc.adas) for (const l of dl) if (sc.adas[l.id]) { l.id = sc.adas[l.id]; if (l.who) l.who = kisiAdi(l.id); }   // adaş: çarşıdaki Ali, sarayın çırağı Ali değildir
      const st = $("story"); st.classList.add("dlg", "dlg-play");
      $("sc-narr").innerHTML = `<p class="dlg-hint" data-replay="1">💬 ${esc(_t("Konuşma resimde: baloncuğa dokundukça ilerler."))} <u>${esc(_t("Baştan oku"))}</u></p>` + (dl.notes || []).map(n => `<p class="dlg-note">${esc(n)}</p>`).join("");
      if (!sc.speaker && !sc.artOn) {   // resimde duracak kişi: ilk tanıdık konuşan; kimse belli değilse o yerin sahibi
        const l = dl.find(l => l.id && hasTalker(l.id)), yer = YER_KISI[sc.life];
        if (l) sc.speaker = l.id;
        else if (yer && dl.some(l => !l.me && !l.narr && !l.yab && !l.yazi)) { sc.speaker = yer; for (const l of dl) if (!l.me && !l.narr && !l.yab && !l.yazi && !l.id) { l.id = yer; l.who = kisiAdi(yer); } }
      }
      if (sc.speaker || !sc.artOn) { let k = sc.speaker; for (const l of dl) { if (l.yab && l.who) k = { ad: l.who }; else if (l.id && hasTalker(l.id)) k = l.id; l.sahne = k; } }   // olayın kendi resmi varsa önüne kimse çizilmez
      jestKur(dl, sc.speaker && !sc.speaker.ad ? sc.speaker : null); sc.dlg = dl;
      bubble.start(dl, sc.dlgEnd = () => {
        st.classList.remove("dlg-play");
        const nr = $("sc-narr"), h = nr.querySelector(".dlg-hint");   // konuşma bitti: ipucu kalkar, "Baştan oku" kazançların yanına geçer; cevaplara yer açılır
        if (h && g && !g.hidden) { h.remove(); if (!nr.children.length) nr.innerHTML = ""; if (!g.querySelector("[data-replay]")) g.insertAdjacentHTML("beforeend", `<u class="sg-tekrar" role="button" tabindex="0" data-replay="1">${esc(_t("Baştan oku"))}</u>`); }
        const last = bubble.last(); if (sc.speaker && last && last.sahne && !last.sahne.ad) sc.speaker = last.sahne;
        if (last && !sc.noAsk && /\?\s*$/.test(last.t) && !last.me) {   // son baloncukta yalnız "Nedir?" kaldıysa sorunun kendisi de panelde dursun
          const on = dl[dl.indexOf(last) - 1], kisa = on && !on.narr && !on.me && on.who === last.who && last.t.length < 20 && (on.t + last.t).length < 140;
          askOn(kisa ? { ...last, t: on.t + " " + last.t } : last, sc.choices, isExitC);
        } else if (last && !sc.noAsk && !last.me && !last.narr && sc.choices.some(c => c.sik)) {   // şıklı bilmece soru işaretiyle bitmese de sorudur: bütünü şıkların üstünde durur
          askOn({ ...last, t: dl.filter(l => l.par === last.par && !l.narr && !l.me).map(l => l.t).join(" ") }, sc.choices, isExitC);
        }
        if (!$("scene").classList.contains("asking")) { katla(st, nr, sc.secenek, sc.sonuc, sc.cikis); st.scrollTop = 0; }   // cevaplar şimdi göründü: sığmıyorsa sıkılaşır
      });
    }
    if (!dl) $("sc-narr").innerHTML = parts.story; $("sc-narr").classList.remove("kis");
    if (g) { g.hidden = !parts.has; g.innerHTML = parts.has ? kutuBas(parts.side) + parts.side : ""; if (parts.has) { g.classList.remove("pop"); void g.offsetWidth; g.classList.add("pop"); } }
  };
  sc.addText = t => sc.setText(sc.text + t);
  const isExitC = c => cikisMi(c) || c.fn === sc.leave;
  sc.setChoices = list => {
    for (const f of choiceHooks) list = f(sc, list) || list;
    sc.choices = list; if (eski()) return;
    askOff(); sc.lastSocial = false;
    // Düzen: işler tek sütunda, açıklaması kendi içinde; çıkışlar (Ayrıl, Geri, Vazgeç…) en altta ayrı ve belirgin.
    const isExit = isExitC;
    const genis = c => c.kendi || String(c.text).length + String(c.reason || "").length * 0.8 > 72; let tekKalan = null;   // ikişer dizilen işlerden tek kalan da satırı kaplar, yanında boşluk durmaz
    const h = R.hedef, hedef = c => !!(h && h.gun && c.gun === h.gun && !c.disabled);   // "Bugün" sayfasından bu iş için gelindi
    const one = (c, i, exit, on) => `<button type="button" class="b${on ? " cs-one" : ""}${exit ? " exit" : c.small ? " s" : ""}${!exit && (hedef(c) || /^\s*★/.test(String(c.text))) ? " star" : ""}${!exit && /^\s*["“]/.test(String(c.text)) ? " uz" : ""}${!exit && genis(c) ? " gn" : ""}${c === tekKalan ? " tamsat" : ""}${c.kendi ? " kendi" : ""}"${c.kendi ? kendiStil() : ""} data-choice="${i}"${c.disabled || sc.busy ? " disabled" : ""}>`
      + (c.kendi ? kendiSimge(c) : c.sik ? sikSimge(list, c) : c.sim ? `<i class="sm-k">${simgeSvg(c.sim)}</i>` : simge(c.text, exit ? null : c.yuz || yuzlu(c.text))) + `<span class="ch-m">${c.kendi ? kendiEtiket(c.dk) : ""}<span class="ch-t">${formatChoice(c.text)}</span>`
      + (c.reason ? `<small class="ch-why">${esc(c.reason)}</small>` : "") + `</span></button>`;
    // Yer menüsünde o an önemli olan iş (★ olay, süren oyun, hikâye), sonra şehzadenin kendi sözü listenin başında durur; telefonda aşağıda kalıp kaçmasın. Sıra yalnız görünüşte değişir, numaralar aynı kalır.
    const menuMu = list.some(c => c.fn === sc.leave), sira = c => !menuMu || c.disabled ? 2 : hedef(c) || /^\s*★/.test(String(c.text)) ? 0 : c.main ? 1 : c.kendi ? 1.5 : 2;
    const hepsi = list.map((c, i) => [c, i, sira(c)]).filter(([c]) => !isExit(c)).sort((a, b) => a[2] - b[2]);
    // Şu an yapılamayan işler (2.25) sayfayı gri kutularla doldurmaz: altta küçük etiketler olur, dokununca nedeni yazar
    const kapali = menuMu && !sc.busy ? hepsi.filter(([c]) => c.disabled && !c.kendi) : [], topla = kapali.length && hepsi.length > kapali.length, dizi = topla ? hepsi.filter(x => !kapali.includes(x)) : hepsi, yarim = dizi.filter(([c]) => !genis(c)); if (yarim.length % 2) tekKalan = yarim[yarim.length - 1][0];
    // Kalabalık yer menüsü sekmelere ayrılır (2.17): Konuş, Eğlen, Yap. ★ ve "Bugün"den gelinen iş her sekmede durur.
    const kum = grupla(list, dizi, menuMu, hedef), kumAc = kum && (sc.kumAc && kum.ad.includes(sc.kumAc) ? sc.kumAc : kum.ad[0]);
    const acts = dizi.map(([c, i, s]) => one(c, i, false, s === 1)).map((t, n) => { const k = kum && kum.no[n]; return k ? t.replace('class="b', `data-ku="${k}" class="b${k !== kumAc ? " ku-x" : ""}`) : t; }), exits = [];
    list.forEach((c, i) => { if (isExit(c)) exits.push(one(c, i, true)); });
    // tek çıkış başlığın yanında durur, işlere yer kalır
    const tek = exits.length === 1 && acts.length > 0; $("sc-cik").innerHTML = tek ? exits[0] : "";
    $("sc-choices").innerHTML = (kum ? `<div class="ku-b" role="tablist">${kum.ad.map(k => `<button type="button" role="tab" data-ku-ac="${k}" aria-selected="${k === kumAc}">${simgeSvg(KUME[k][0])}<span>${esc(KUME[k][1])}</span><b>${kum.say[k]}</b></button>`).join("")}</div>` : "") + acts.join("") + (topla ? `<div class="kp-l">${kapali.map(([c, i]) => `<button type="button" class="kp-e" data-kpn="${i}">${simge(c.text, yuzlu(c.text))}<span>${esc(kisaAd(c.text))}</span></button>`).join("")}<p class="kp-w" hidden></p></div>` : "") + (exits.length && !tek ? `<div class="ch-exits">${exits.join("")}</div>` : "");
    katla($("story"), $("sc-narr"), sc.secenek = acts.length, sc.sonuc, sc.cikis = exits.length);
    // Yeni yazının başı görünsün (eskiden en alta atlıyordu; telefonda anlatım hiç görünmüyordu)
    const st = $("story"), last = $("sc-narr").lastElementChild, bz = st.getBoundingClientRect().height / st.offsetHeight || 1;
    const fits = last && (last.getBoundingClientRect().bottom - st.getBoundingClientRect().top) / bz + st.scrollTop <= st.clientHeight - 60;
    if (last && !fits && list.length) {   // her şey sığıyorsa (ya da seçenek yoksa: mini oyun) başlıktan başla; sığmıyorsa yeni yazının başına git
      const y = st.scrollTop + (last.getBoundingClientRect().top - st.getBoundingClientRect().top) / bz - 16;
      st.scrollTop = Math.max(0, Math.min(y, st.scrollHeight));
    } else st.scrollTop = 0;
  };
  // iş sürerken oyun değişirse (yeni oyun, başka kayıt) eski sahne devam etmez: kazancı yeni oyuna yazılmaz
  sc.run = async a => { const S0 = S, r = await isYap(a); return S === S0 ? r : new Promise(() => {}); };
  const isYap = async a => {
    sc.busy = true;
    if (R.idleTired) {   // bugün çok oyalandın: boş işin kazancı ve dinlendirmesi azalır
      R.idleTired = false; a = { ...a, traits: Object.fromEntries(Object.entries(a.traits || {}).map(([k, v]) => [k, v > 0 ? v * 0.3 : v])), mental: a.mental < 0 ? a.mental * 0.4 : a.mental };
    }
    if (a.anim !== "hediye") sc.yuz = null;
    const talky = a.kind === "sosyal" || /sohbet|konuş|soru|sorüyor|dinliyor|anlatıyor|chat|talk|ask|listen/i.test(a.title);
    const bul = talky ? speakerOf(a.title) : null, who = a.who || (sc.adas && sc.adas[bul]) || bul;
    sc.speaker = who && hasTalker(who) ? who : null;
    sc.lastSocial = talky || !!who;
    dialogReset();
    document.querySelectorAll("#sc-choices button, #sc-cik button").forEach(b => b.disabled = true);
    const bl = $("sc-busy");
    // Konuşma bekletmez: "konuşuyorsunuz" sahnesi oynamaz, söz baloncukta hemen çıkar
    if (talky && !a.anim && !a.mode && a.minutes <= 60) a = { ...a, hemen: true, live: false };
    if (!a.anim && a.live !== false) { // her işin canlı bir sahnesi olur
      const mode = a.mode || (sc.speaker ? "konus" : /havuz|pool/i.test(a.title) ? "havuz" : /taşı|indir|yük|carry|unload|load/i.test(a.title) ? "tasi" : a.kind === "sosyal" ? "konus" : /yürü|keşf|koş|topluyor|walk|explor|run|gather|pick/i.test(a.title) ? "yuru"
        : /yıkan|terli|bath|wash|sweat/i.test(a.title) ? "buhar" : a.kind === "zihinsel" ? "kalem" : "toz");
      a.real = a.real ? Math.min(a.real, 6) : Math.min(5, 2.5 + a.minutes / 20);   // gerçek bekleme kısa kalsın
      const dolu = !!sc.speaker;   // konuşan kişi önde çizilecekse sahnede ikinci kez ve yabancı iki kişi çizilmez
      const bg = (...q) => { SAHNE.bos = dolu; try { return sc.draw(...q); } finally { SAHNE.bos = false; } };
      a.anim = "sahne"; a.extra = { mode, bg, kisi: dolu, dur: a.real, seed: Math.floor(Math.random() * 50), place: sc.life };
    }
    if (a.anim) { sc.anim = { id: a.anim, t: 0, an: performance.now(), extra: a.extra }; a.real = Math.min(a.real || 6, a.anim === "mektup" ? 9.1 : 8); }
    bl.textContent = a.title + " (" + fmtDur(a.minutes) + ")" + (a.anim && isPremium() ? _t(" · hızlandırmak için resme dokun") : ""); bl.hidden = false;
    const stopSnd = sc.anim ? animSound(sc.anim.id, sc.anim.extra && sc.anim.extra.mode, S.p.loc, { fast: !!(sc.anim.extra && sc.anim.extra.fast), hiz: hooks.speedMult ? hooks.speedMult() : 1 }) : () => {};
    let r; try { r = await perform(a); } finally { stopSnd(); }
    if (sc.anim) { sc.anim = null; if (!eski()) drawArt(); }
    if (!eski()) bl.hidden = true; sc.busy = false;
    return r;
  };
  sc.canLeave = sc.canLeave || (() => !sc.busy);
  sc.leave = () => { if (!sc.canLeave()) return; closeScene(); };
  sc.minute = () => { drawArt(); if (sc.onMinute) sc.onMinute(); };
  return sc;
}

// Yanındaki birine heybendeki bir hediyeyi ver. who: kişi id listesi; back: menüye dönüş.
// Önce kime (birden çok kişi varsa), sonra ne vereceğini seçersin. Daha önce denediğin
// hediyenin tepkisini hatırlarsın; sevmeyeceği bir şeyi bile bile de verebilirsin.
const TASTE_MARK = { 2: " ♥", 1: " ♡", 0: "", "-1": " ✗", "-2": " ✗✗" };
const DAT = { anne: _t("Annene"), hoca: _t("Hocana"), ferhad: _t("Ferhad Ağa'ya"), bostanci: _t("Yusuf Usta'ya"), baba: _t("Babana") };
const KIME = { anne: "your mother", hoca: "your tutor", ferhad: "Ferhad Agha", bostanci: "Yusuf Usta", baba: "your father" };   // İngilizce cümle içinde
export function giftChoice(sc, who, back) {
  const gifts = giftsOwned();
  if (!gifts.length || !who.length) return null;
  const pickGift = p => {
    sc.setText(_t`${isEN ? KIME[p] : DAT[p]} ne vereceksin? Heybende şunlar var.` + (gifts.some(g => triedTaste(g.id, p) != null) ? _t("\n\n♥ bayılır · ♡ sever · ✗ sevmez (daha önce denediklerin)") : ""));
    const list = gifts.map(g => {
      const tr = triedTaste(g.id, p);
      return { text: g.name + (S.w.inv[g.id] > 1 ? " (" + S.w.inv[g.id] + ")" : "") + (tr != null ? TASTE_MARK[tr] : ""), fn: () => give(g, p) };
    });
    list.push({ text: who.length > 1 ? _t("Başka birine ver") : _t("Vazgeç"), small: true, fn: who.length > 1 ? start : () => { sc.setText(_t("Hediyeyi heybene geri koydun.")); back(); } });
    sc.setChoices(list);
  };
  const give = async (g, p) => {
    const ts = tasteOf(g.id, p), fav = ts >= 2;
    sc.setText(_t`Heybenden bir bohça çıkarıp uzatıyorsun: ${g.name}.`);
    await sc.run({ title: _t("Hediye veriyorsun"), minutes: 4, kind: "sosyal", mental: 0, physical: 0, traits: {}, anim: "hediye", real: 3.6,
      extra: { to: p, item: g.id, look: CHAR[p].look, name: CHAR[p].name.replace(/^(Şehzade|Hoca|Bahçıvan) /, ""), fav, taste: ts, face: exprOf(p),
        faceAfter: ts >= 2 ? "mutlu" : ts === 1 ? "gururlu" : ts === 0 ? "dusunceli" : ts === -1 ? "supheli" : (ITEM[g.id].dark ? "saskin" : "ofkeli"), bg: (...q) => { SAHNE.kim = p; try { return sc.draw(...q); } finally { SAHNE.kim = null; } } } });
    sc.yuz = { id: p, e: ts >= 1 ? "mutlu" : ts === 0 ? "sakin" : ts === -1 ? "supheli" : ITEM[g.id].dark ? "saskin" : "ofkeli" };   // tepkisi yüzünde kalsın
    sc.setText(giveGift(g.id, p)); back();
  };
  const start = () => {
    if (who.length === 1) return pickGift(who[0]);
    sc.setText(_t("Kime hediye vereceksin?"));
    sc.setChoices([...who.map(p => ({ text: CHAR[p].name, fn: () => pickGift(p) })), { text: _t("Vazgeç"), small: true, fn: () => { sc.setText(_t("Hediyeyi heybene geri koydun.")); back(); } }]);
  };
  return { text: _t("Hediye ver"), fn: start };
}

// Kazanç kutusunun başlığı: kayıp da varsa "Değişim", yalnız sağlık ve yorgunluk yazıyorsa "Durumun", "kazanç yok" sözü başlıksız durur
const kutuBas = side => { const b = /gain loss/.test(side) ? _t("Değişim") : /class="gain"/.test(side) ? _t("Kazandıkların") : /gain stat/.test(side) ? _t("Durumun") : ""; return b && `<span class="sg-l">${b}</span>`; };
export function gainsText(res) {
  const parts = [];
  for (const id in res.gains) {
    const g = res.gains[id], n = TRAITS.find(t => t.id === id)?.name || id;
    // Eski ve yeni değer: "Zekâ 12,0 → 12,4"; tam puan atlandıysa yıldızla "★ Zekâ 12 → 13". Düşüş yıldız almaz: "Zekâ 15,0 → 14,9"
    const cur = S.p.traits[id], pre = cur - g, a = Math.floor(pre), b = Math.floor(cur);
    if (Math.abs(g) < 0.05) continue;
    if (g > 0 && a !== b && typeof cur === "number") parts.push("★ " + n + " " + a + " → " + b);
    else if (typeof cur === "number" && num1(pre) !== num1(cur)) parts.push(n + " " + num1(pre) + " → " + num1(cur));
    else parts.push(n + (g > 0 ? " +" : " −"));
  }
  if (res.itb) parts.push(_t("İtibar ") + (res.itb > 0 ? "+" : "−") + Math.abs(res.itb));
  if (!parts.length) return res.rep === 0 ? _t("Tekrar: Bugün bunu yeterince yaptın; kazanç yok.") : "";
  let t = _t("Gelişim: ") + parts.join(", ");
  if (res.rep > 0 && res.rep < 1) t += _t(" (yarım kazanç)");
  if (res.efficiency < 0.75) t += _t(" (yorgunsun)");
  return t;
}
// Cesaret isteyen seçenek: yeterli değilse kilitli görünür ve neden kilitli olduğu yazılır.
export function brave(text, fn, need = 35) {
  const v = Math.floor(S.p.traits.cesaret || 0);
  return meets(v, need) ? { text: "⚔ " + text, fn } : { text: "⚔ " + text, fn, disabled: true, reason: needWord(_t("Cesaret"), need, v) };
}

// Bir aracıyla konuş: karakterler hakkındaki bilgiler buradan gelir.
export function informantChoice(sc, src, done, gossip) {
  const inf = INFORMANTS[src], k = "bilgi_" + src, used = flag(k);
  // Bugün zaten konuştuysan: bahşişle biraz daha konuşturabilirsin
  // Bahşişi reddeden biri gücendiyse: ertesi günlerde akçe değil, gönül alınır (ikna)
  const kirgin = (S.w.kirgin || {})[src];
  if (used && kirgin != null && !flag("bahsis_" + src)) {
    const need = ((S.w.books || {}).gulistan || 0) >= 3 ? 8 : 12, v = Math.floor(S.p.traits.ikna || 0);   // Gülistan: gönül almayı öğretir
    return {
      text: _t`${ek(inf.name, "in")} gönlünü al, özür dileyip rica et (15 dk)`, disabled: !meets(v, need),
      reason: !meets(v, need) ? needWord(_t("İkna"), need, v) + _t(" Akçeyi geri itmişti; şimdi sözüne bakacak.") : _t("Akçe değil, saygı ister."),
      fn: async () => {
        const r = await sc.run({ title: _t`${inf.name} ile konuşuyorsun`, minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { ikna: .4, sosyal: .2, sabir: .1 }, rep: "bilgi" });
        setFlag("bahsis_" + src); delete S.w.kirgin[src];
        if (inf.kirar) changeRel(inf.kirar, "saygi", 1);
        const f = nextFrom(src);
        let t = _t`"Dünkü akçe için özür dilerim, ${inf.name}. Sizi tartmadım; yanıldım."\n\n` + inf.name + _t(" bir süre susuyor, sonra yumuşuyor: \"Saygı gösteren saygı görür, şehzadem.\" ");
        if (f) { learn(f.id); t += f.say + _t("\n\nÖğrendin: ") + whoName(f.about) + ": " + f.short; } else t += pick(gossip);
        journal(_t`${inf.name} ile barıştın.`, "olay", ["bahsis"]);
        done(t, r);
      },
    };
  }
  if (used && !flag("bahsis_" + src)) {
    const cost = S.w.chapter >= 3 ? 15 : 8, poor = S.w.akce < cost;
    // Kim kabul eder, kim gücenir: "bazen" olanlar ikna ve itibarla daha kolay yumuşar
    const refuses = () => inf.bahsis === "red" || (inf.bahsis === "bazen" && Math.random() > 0.35 + ((S.w.books || {}).gulistan >= 3 ? 0.1 : 0) + ((S.p.traits.ikna || 0) + (S.w.itibar || 0)) / 200);
    return {
      text: _t`${inf.dat || ek(inf.name, "e")} bahşiş ver, biraz daha anlatsın (${cost} akçe, 10 dk)`, disabled: poor, reason: poor ? _t("Bahşiş için ") + cost + _t(" akçe gerekiyor.") : _t("Avucuna birkaç akçe sıkıştırırsan dili çözülür."),
      fn: async () => {
        if (refuses()) {
          // Gücendi: akçe geri gelir, saygı ve itibar düşer
          const r = await sc.run({ title: inf.name + _t(" akçelere bakıyor"), minutes: 5, kind: "sosyal", mental: 1, physical: 0, traits: { gozlem: .1 } });
          setFlag("bahsis_" + src); (S.w.kirgin ||= {})[src] = dayIndex();
          if (inf.kirar) changeRel(inf.kirar, "saygi", -3);
          addItibar(-1, _t("Bahşişin geri itildi:"));
          journal(inf.name + _t(" bahşişini reddetti ve gücendi."), "olay", ["bahsis"]);
          hooks.sound("hit");
          done(inf.red + (inf.kirar ? "\n\n" + _t("Saygı düştü: ") + CHAR[inf.kirar].name + " −3 · " + _t("İtibar −1") : "\n\n" + _t("İtibar −1")) + _t("\n\nYarın gönlünü alabilirsin; ama bu kez akçeyle değil."), r);
          return;
        }
        S.w.akce -= cost; hooks.sound("coin");
        const r = await sc.run({ title: _t`${inf.name} ile fısıldaşıyorsun`, minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, ikna: .15, siyasi: .2 }, rep: "bilgi" });
        setFlag("bahsis_" + src); addCounter("bahsis");
        const f = nextFrom(src);
        let t = inf.kabul ? inf.kabul + " " : inf.name + _t(" akçeleri koynuna koyup etrafına bakınıyor. ");
        if (f) { learn(f.id); t += f.say + _t("\n\nÖğrendin: ") + whoName(f.about) + ": " + f.short; }
        else t += _t("Sesini alçaltıyor: \"Bildiğim her şeyi anlattım, şehzadem. Ama bundan sonra kulağıma bir şey çalınırsa önce size gelirim.\"\n\n") + pick(gossip);
        journal(_t`${inf.dat || ek(inf.name, "e")} ${cost} akçe bahşiş verdin.`, "olay", ["bahsis"]);
        done(t, r);
      },
    };
  }
  return {
    text: _t`${inf.name} ile konuş (10 dk)`, disabled: used, reason: used ? _t("Bugün konuştunuz.") : inf.role ? bas(inf.role) + "." : "",
    fn: async () => {
      const r = await sc.run({ title: _t`${inf.name} ile konuşuyorsun`, minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, gozlem: .2 }, rep: "bilgi" });
      setFlag(k);
      const f = nextFrom(src);
      let t;
      if (f) { learn(f.id); t = f.say + _t("\n\nÖğrendin: ") + whoName(f.about) + ": " + f.short; }
      else {
        t = pick(gossip);
        const left = FACT_LEFT(src);
        if (left) t += "\n\n" + inf.name + _t(" bundan fazlasını anlatmıyor. ") + whoName(left) + _t(" ile aran ısındıkça belki daha çok şey paylaşır.");
      }
      done(t, r);
    },
  };
}
const FACT_LEFT = src => { if (!hasMoreFrom(src)) return null; const f = Object.values(FACT).find(f => f.src === src && !(S.w.facts || {})[f.id]); return f ? f.about : null; };

export const withGains = (text, res) => { const g = gainsText(res); return g ? text + "\n\n" + g : text; };

// ============================================================ boş vakit sınırı
// Havuz başında oturmak, yürümek, pencereden yıldızlara bakmak gibi işler saati hızla
// ileri sarar. Oyuncu günü bunlarla geçirmesin diye: her biri günde bir kez yapılır,
// günde en çok IDLE_MAX boş iş olur ve her birinin makul bir sebebi gerekir
// (yorgunluk ya da vakit). Kapalı seçenek sebebini her zaman yazar.
export const IDLE_MAX = 2;
const IDLE_AGAIN = {
  havuz: _t("Bugün havuz başında zaten oturdun. Aynı fıskiyeyi ikinci kez seyretmek içini daraltır."),
  yuru: _t("Bugün servilerin arasında zaten yürüdün."),
  kesif: _t("Bahçenin bugün görülecek köşelerini gezdin. Yarın başka şeyler çıkar."),
  pencere: _t("Bu gece yıldızlara yeterince baktın."),
  avlu: _t("Bugün kapıdan dışarıyı zaten izledin. Muhafızlar seni merakla süzmeye başladı."),
};
const IDLE_FULL = [
  _t("Bugün yeterince boş durdun. Hocanın sözü kulağında: \"Vakit kılıç gibidir; sen onu kesmezsen o seni keser.\""),
  _t("Hizmetkârlar \"Şehzade bugün hep boş geziyor\" diye fısıldaşmaya başladı. Bir işe koyulmanın vakti."),
  _t("Annenin sözü aklına geliyor: \"Boş duran şehzadeye şeytan iş bulur.\" Bugün yeterince oyalandın."),
];
const IDLE_NEED = {
  // oturup dinlenmek için önce yorulmak gerekir
  havuz: () => S.p.mental >= 25 || S.p.physical >= 40 ? "" : _t("Kafan dinç, bedenin dinlenmiş. Şimdi oturup fıskiye seyretmek tembellik olur. Önce bir işe koyul, yorulunca gel."),
  // yürüyüş kafayı dağıtmak içindir
  yuru: () => S.p.mental >= 18 ? "" : _t("Kafan zaten berrak. Ders ya da kitap yorunca gel."),
  // keşfe çıkmak için bacakların taşıması gerekir
  kesif: () => S.p.physical < 60 ? "" : _t("Bacakların yorgun; duvar diplerinde dolaşacak hâlin yok. Önce dinlen."),
  // yıldızlar geceleyin seyredilir
  pencere: () => mod() >= 1080 || mod() < 300 ? "" : _t("Yıldızlar ancak gece görünür."),
  // kapı ancak gündüz kalabalık olur
  avlu: () => ((hooks.kimVar && hooks.kimVar("avlu", mod())) || { acik: isBetween(390, 1170) }).acik ? "" : _t("Kapı kapalı, yol boş. İzlenecek bir şey yok."),
};
export const idleCount = () => S.w.flags.bos_n || 0;
export function idleBlock(kind) {
  if (S.w.flags["bos_" + kind]) return IDLE_AGAIN[kind];
  return IDLE_NEED[kind] ? IDLE_NEED[kind]() : "";
}
// Günde IDLE_MAX boş işten sonrası kilitlenmez; ama kazancı azalır (R.idleTired: bir sonraki sc.run)
export function idleDone(kind) { S.w.flags["bos_" + kind] = true; S.w.flags.bos_n = idleCount() + 1; }
export function idleChoice(kind, text, fn) {
  const why = idleBlock(kind), tired = !why && idleCount() >= IDLE_MAX;
  return { text, fn: () => { R.idleTired = idleCount() >= IDLE_MAX; idleDone(kind); return fn(); }, disabled: !!why,
    reason: why || (tired ? IDLE_FULL[dayIndex() % IDLE_FULL.length] + " " + _t("(Bundan bugün pek bir şey kazanmazsın.)") : "") };
}

// ============================================================ bahçe
const YUSUF_TOPICS = [
  { text: _t("Yusuf Usta toprağı avucunda ufalıyor. \"Kütahya toprağı inattır, şehzadem. Çömlekçiler bayılır ona, ben pek sevmem. Güllerim yine de açıyor, bakın.\""),
    journal: _t("Bahçıvan Yusuf Usta, Kütahya toprağından ve güllerinden bahsetti."), kind: "olay" },
  { text: _t("Yusuf Usta sesini alçaltıyor: \"Padişahımız bahar başında büyük orduyla Macar diyarına yürümüş. Yaşı ilerlemiş, yolu atla değil arabayla gidiyormuş diyorlar. Ben duyduğumu söylerim, gerisini bilmem.\""),
    journal: _t("Bahçıvandan duydun: deden padişah baharda Macaristan seferine çıkmış, yolu arabayla gidiyormuş."), kind: "duyulan" },
  { text: _t("\"Çarşıda Zigetvar diye bir kalenin adı geçiyor,\" diyor Yusuf Usta. \"Ordu orayı kuşatmış. Kale düştü mü, düşmedi mi, kimse bilmiyor.\""),
    journal: _t("Bahçıvandan duydun: ordu Zigetvar adlı bir kaleyi kuşatmış; sonucu bilinmiyor."), kind: "duyulan", tags: ["zigetvar"] },
  { text: _t("Yusuf Usta kaşlarını çatıyor: \"Kapıdaki sipahiler Sokollu Paşa'yı konuşuyor. Devletin dizgini onun elindeymiş diyorlar. Hem de sizin enişteniz! Bu işler bana büyük, şehzadem.\""),
    journal: _t("Bahçıvandan duydun: askerler, enişten Sokollu Paşa'nın devlet işlerinde çok güçlü olduğunu konuşuyor."), kind: "duyulan" },
  { text: _t("Yusuf Usta ayva ağaçlarının dibini çapalarken sana hangi meyvenin ne zaman olgunlaştığını anlatıyor. Sohbet uzayıp gidiyor."),
    journal: _t("Yusuf Usta ile meyve ağaçları üzerine sohbet ettin."), kind: "olay" },
];

const ALI = [
  _t("Çırak Ali terini siliyor: \"Usta beni sabah ezanında kaldırdı, şehzadem. Güller su istermiş.\""),
  _t("Ali kıkırdıyor: \"Dün havuza bir kurbağa düştü, Usta yarım gün onu kovaladı.\""),
];
function gardenScene() {
  let closing = false;
  const sc = makeScene({ title: _t("İç bahçe"), life: "bahce", draw: (ctx, w, h, m) => drawFlat(ctx, w, h, m, "bahce") });
  const menu = () => {
    if (closing) return;
    const talked = flag("bostanci_konustu"), avail = availableNow("bostanci");
    const reason = !avail ? hooks.yokNeden("bostanci") : talked ? _t("Bugün onunla zaten konuştun.") : "";
    sc.setChoices([
      { text: (isKnown("bostanci") ? _t("Yusuf Usta ile") : _t("Bahçıvanla")) + _t(" konuş (15 dk)"), fn: talk, disabled: !!reason, reason },
      idleChoice("kesif", _t("Bahçeyi keşfet (30 dk)"), explore),
      idleChoice("yuru", _t("Biraz yürü (15 dk)"), walk),
      isBetween(420, 1080) && !hooks.aliHal() ? informantChoice(sc, "ali", (t, r) => { sc.setText(withGains(t, r)); menu(); }, ALI) : null,
      giftChoice(sc, avail && isKnown("bostanci") ? ["bostanci"] : [], menu),
      ...gardenExtras(),
      { text: _t("Ayrıl"), fn: sc.leave, small: true },
    ].filter(Boolean));
  };
  // Karakter hikâyeleri gibi dışarıdan eklenen seçenekler (arcs.js)
  const gardenExtras = () => {
    const out = [], here = (id, loc) => placeNow(id) === loc && availableNow(id);
    for (const f of sceneExtras) { const x = f(sc, "bahce", here); if (Array.isArray(x)) out.push(...x.filter(Boolean)); else if (x) out.push(x); }
    return out;
  };
  sc.menu = menu;
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); sc.sonuc = 1; menu(); };   // bir işin sonucu: kısaysa kesilmeden görünür
  async function sit() {
    const r = await sc.run({ title: _t("Havuzun yanında oturuyorsun"), minutes: 20, kind: "sakin", mental: -3, physical: 0, traits: { sabir: .4, gozlem: .2 }, rep: "havuz" });
    let t = _t("Mermer kenara oturup fıskiyenin sesini dinliyorsun. Düşüncelerin yavaşlıyor.");
    if (fatherAway()) t += _t(" Aklın ister istemez babanın boş kalan dairesine gidiyor.");
    else if (mood("anne") === "endiseli") t += _t(" Aklına bu sabah annenin yüzündeki gölge geliyor.");
    sc.setText(withGains(t, r)); menu();
  }
  async function talk() {
    if (flag("bostanci_konustu") || !availableNow("bostanci")) { menu(); return; }
    const r = await sc.run({ title: _t("Bahçıvanla konuşuyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .5, siyasi: .1 } });
    const first = !isKnown("bostanci");
    meet("bostanci"); setFlag("bostanci_konustu");
    const topic = YUSUF_TOPICS[Math.min(counter("bostanci_sohbet"), YUSUF_TOPICS.length - 1)];
    addCounter("bostanci_sohbet");
    changeRel("bostanci", "sevgi", 2); changeRel("bostanci", "guven", 1);
    let t = first ? _t("Yaşlıca bir bahçıvan eğilerek selam veriyor: \"Ben Yusuf, şehzadem. Babanız Kütahya'ya geldiğinden beri bu bahçe benim emanetim.\"\n\n") : "";
    t += topic.text;
    journal(topic.journal, topic.kind, ["bostanci", ...(topic.tags || [])]);
    sc.setText(withGains(t, r)); menu();
  }
  async function explore() {
    const r = await sc.run({ title: _t("Bahçeyi keşfediyorsun"), minutes: 30, kind: "bedensel", mental: 1, physical: 3, traits: { gozlem: .6, zeka: .15 }, rep: "kesif" });
    let t = _t("Yollardan sapıp duvar diplerine, eski çınarın arkasına kadar yürüyorsun.");
    if (Math.random() < .5) t += "\n\n" + randomEvent();
    sc.setText(withGains(t, r)); menu();
  }
  async function walk() {
    const r = await sc.run({ title: _t("Bahçede yürüyorsun"), minutes: 15, kind: "bedensel", mental: -1, physical: 1.5, traits: { gozlem: .15 }, rep: "yuru" });
    let t = _t("Servilerin arasındaki yolda ağır ağır yürüyorsun.");
    if (Math.random() < .2) t += "\n\n" + randomEvent();
    sc.setText(withGains(t, r)); menu();
  }
  function randomEvent() {
    const o = [];
    if (placeNow("baba") === "bahce" && !flag("olay_baba")) o.push("baba");
    if (isBetween(360, 1140) && !flag("olay_hizmetkar")) o.push("hizmetkar");
    if (isBetween(360, 1170) && !flag("olay_nar")) o.push("nar");
    if (isBetween(360, 1140) && !flag("olay_turna")) o.push("turna");
    if (!isBetween(360, 1200) && !flag("olay_aga")) o.push("aga");
    if (!o.length) return _t("Bu kez dikkatini çeken bir şey olmuyor.");
    const e = o[0] === "baba" ? "baba" : pick(o);
    setFlag("olay_" + e);
    if (e === "baba") {
      setFlag("baba_bahcede"); changeRel("baba", "sevgi", 2);
      journal(_t("Bahçede babanla karşılaştın."), "aile", ["baba"]);
      const m = mood("baba");
      if (m === "dalgin") return _t("Baban gölgeliğin altında, elinde bir kâğıt. Seni görünce başıyla selam veriyor ama aklı kâğıttaki satırlarda.");
      if (m === "neseli") return _t("Baban gölgeliğin altından seni görüp el ediyor. \"Akşam sofrada görüşürüz, aslanım!\" diye sesleniyor; musahipleri gülüşüyor.");
      return _t("Baban Şehzade Selim gölgeliğin altında, iki musahibiyle oturuyor. Yanlarından geçerken elini uzatıyor: \"Bahçeyi sen de mi seversin?\" diyor ve omzunu sıvazlıyor.");
    }
    if (e === "hizmetkar") {
      journal(_t("İki hizmetkârdan duydun: Manisa'ya, ağabeyinin oğlu için hediye sandıkları hazırlanıyormuş."), "duyulan", ["mehmed"]);
      return _t("Duvar dibinde iki hizmetkâr fısıldaşıyor: Manisa'ya gidecek hediye sandıkları hazırlanıyormuş, ağabeyinizin oğlu için. Seni görünce susup işlerine dönüyorlar.");
    }
    if (e === "nar") {
      growTrait("gozlem", .3);
      journal(_t("Nar ağaçlarının meyveden eğilen dallarının ince iplerle duvara bağlandığını fark ettin."), "gozlem");
      return _t("Nar ağaçlarının dalları meyveden yere eğilmiş. Birisi onları ince iplerle duvara bağlamış ki kırılmasın. Bunu çok düşünmüş biri.");
    }
    if (e === "turna") { addFatigue(-2, 0); return _t("Gökyüzünden bir turna sürüsü geçiyor, güneye doğru. Bir süre onları izliyorsun; içine bir hafiflik geliyor."); }
    return _t("Bir harem ağası elinde fenerle geçiyor. Seni görünce eğiliyor ve geç olduğunu, odana dönmeni hatırlatıyor.");
  }
  sc.onMinute = () => {
    if (sc.busy) return;
    if (!isBetween(C.GARDEN_FROM, C.GARDEN_UNTIL) && !closing) {
      closing = true;
      sc.setText(_t("Bir harem ağası fenerle yaklaşıyor: bahçe kapıları kapanacak. Odana dönme vakti."));
      sc.setChoices([{ text: _t("Bahçeden çık"), fn: sc.leave }]);
    }
  };
  sc.enter = () => {
    setLoc("bahce"); setFlag("bahceye_cikti"); addCounter("bahce_ziyaret");
    // mevsime göre: güz (Eylül–Kasım), kış (Aralık–Şubat), bahar (Mart–Mayıs), yaz (Haziran–Ağustos)
    const mo = dateFor(dayIndex()).mo;
    const sea = mo >= 9 && mo <= 11 ? "guz" : mo === 12 || mo <= 2 ? "kis" : mo <= 5 ? "bahar" : "yaz";
    const AY = [_t("Ocak"), _t("Şubat"), _t("Mart"), _t("Nisan"), _t("Mayıs"), _t("Haziran"), _t("Temmuz"), _t("Ağustos"), _t("Eylül"), _t("Ekim"), _t("Kasım"), _t("Aralık")][mo - 1];
    const T = {
      guz: {
        sabah: AY + _t(" sabahının serinliği taşların üstünde. Bahçıvanlar çoktan işe koyulmuş; havuzun fıskiyesi sessizce şırıldıyor."),
        ogle: mo === 9 ? _t("Öğle güneşi hâlâ yakıyor. Hanımlar nar ağaçlarının gölgesinde ağır ağır yürüyor.") : _t("Öğle güneşi artık yakmıyor, ısıtıyor. Nar ağaçlarının yaprakları sararmış; yollar kuru yaprak dolu."),
        ikindi: _t("İkindi ışığı kiremitleri ve uzaktaki dağları altına boyuyor. Bahçede ayak sesleri artıyor."),
        aksam: _t("Akşam iniyor. Kandiller yakılmaya başlanmış; güz serinliği çabuk çöküyor."),
      },
      kis: {
        sabah: AY + _t(" sabahı. Havuzun kıyısı buz tutmuş, fıskiye susmuş. Bahçıvanlar gül diplerine saman seriyor."),
        ogle: _t("Kış güneşi cılız. Herkes işini çabuk bitirip içeri dönmek istiyor."),
        ikindi: _t("Gün erken kararıyor. Uzaktaki dağların başında kar var."),
        aksam: _t("Akşam iniyor. Kandiller erkenden yakılmış; soğuk taşların içine işliyor."),
      },
      bahar: {
        sabah: AY + _t(" sabahı. Erguvanlar açmış, havuzun fıskiyesi yeniden şırıldıyor. Bahçıvanlar fide dikiyor."),
        ogle: _t("Öğle güneşi tatlı. İlk açan güllerin kokusu bahçeye yayılmış."),
        ikindi: _t("İkindi ışığı uzaktaki yeşil yamaçları altına boyuyor. Kırlangıçlar saçakların altına yuva yapıyor."),
        aksam: _t("Akşam iniyor. Kandiller yakılmaya başlanmış; bahar akşamı ılık."),
      },
      yaz: {
        sabah: AY + _t(" sabahı. Gün daha yeni doğmuş ama sıcak şimdiden hissediliyor. Bahçıvanlar ağaçları erkenden suluyor."),
        ogle: _t("Öğle güneşi kavuruyor. Gölge bile sıcak; yalnız havuzun başı serin."),
        ikindi: _t("İkindi sıcağı yavaş yavaş kırılıyor. Havuzun başında serinlemeye gelenler var."),
        aksam: _t("Akşam iniyor. Kandiller yakılıyor; gündüzün sıcağından sonra serin bir yel esiyor."),
      },
    };
    const texts = T[sea];
    const part = dayPart().id;
    let t = texts[part] || _t("Gece bahçesi sessiz. Yalnızca fıskiye ve uzaktan bir bekçinin adımları duyuluyor.");
    const wx = hooks.weather ? hooks.weather() : { id: "acik" };   // günün havası koşu, cirit ve gece ekranlarıyla aynı
    const k = (hooks.kimVar && hooks.kimVar("bahce", mod())) || {};   // metin resimdekiyle aynı kişileri söyler
    if (part !== "gece" && k.baba) t = wx.id === "yagmur" ? _t("Yağmur çiseliyor. Havuzun gerisindeki gölgeliğin altında baban, iki musahibiyle yağmuru dinliyor.") : _t("İkindi serinliği. Havuzun gerisine al bir gölgelik kurulmuş; baban iki musahibiyle altında oturuyor.");
    else if (part !== "gece" && wx.id === "yagmur") t = k.bostanci ? _t("Yağmur çiseliyor. Bahçıvanlar ağaçların altına sığınmış; havuzun yüzü halka halka.") : _t("Yağmur çiseliyor. Bahçede ayak sesi yok; havuzun yüzü halka halka.");
    else if (part !== "gece" && wx.id === "kar") t = k.bostanci === "kar" ? _t("Kar yağıyor. Bahçe beyaza kesmiş; bahçıvan küreğiyle yolu açıyor.") : _t("Kar yağıyor. Bahçe beyaza kesmiş; yollarda tek bir ayak izi yok.");
    else if (k.bostanci === "yemek") t = _t("Öğle vakti. Bahçıvan nar ağacının altında çıkınını açmış, ekmeğini bölüyor.");
    else if (part !== "gece" && wx.id === "ruzgar") t += _t(" Rüzgâr ağaçların dallarını sallıyor.");
    if (part !== "gece" && part !== "aksam" && wx.id === "acik") t += YERSOZ.bahce();
    if (fatherAway() && part !== "gece") t += _t(" Babanın musahipleri bugün ortada yok.");
    sc.setText(introYaz("bahce", t));
    menu();
  };
  return sc;
}

// ============================================================ akşam sofrası
function dinnerScene() {
  let beat = 0, done = false;
  const summary = [];
  const withFather = !fatherAway();
  const chap = S.w.chapter, day = dayIndex();
  const present = withFather ? ["anne", "baba"] : ["anne"];
  const sc = makeScene({
    title: _t("Akşam sofrası"), life: "sofra",
    draw: (ctx, w, h, m) => drawFlat(ctx, w, h, m, "sofra", { anne: CHAR.anne.look, baba: withFather ? CHAR.baba.look : null }),
  });
  sc.canLeave = () => done && !sc.busy;

  const portraits = () => {
    $("sc-hdr").innerHTML = `<div class="ports">` + present.map(id =>
      _t`<div class="port"><canvas data-p="${id}" aria-hidden="true"></canvas><div><div class="gold">${esc(CHAR[id].name)}</div><div class="small">Yüz ifadesi: ${`<span class="nw">${esc(expression(mood(id)))}</span>`}</div></div></div>`).join("") + `</div>`;
    $("sc-hdr").querySelectorAll("[data-p]").forEach(cv => talkerCanvas(cv, cv.dataset.p, { expr: exprOf(cv.dataset.p), t: 2 }));
  };
  sc.refreshPortraits = portraits;
  const motherGone = () => mod() >= C.MOTHER_LEAVES || mod() < C.DAYTIME_FROM;
  const early = () => ({ text: _t("Sofradan erken kalk"), fn: leaveEarly, small: true });
  const talk = (title, traits, mental = 1) => sc.run({ title, minutes: 10, kind: "sosyal", mental, physical: 0, traits });
  const say = (t, r, sum) => { summary.push(sum); sc.setText(r ? withGains(t, r) : t); next(); };
  // Şehzadenin kendi cevabı (huycevap.js) listenin başına geçer; karşılığı bütün paragraflarıyla konuşma olarak akar
  const kendi = (ad, liste, ozet, { mental = 1, once } = {}) => kendiSoz(ad, sc, liste, { yap: async o => {
    const r = o.tr ? await talk(_t("Cevap veriyorsun"), o.tr, mental) : null;
    kendiEtki({ ...o, tr: null }); if (once) once(o);
    sc.lastSocial = true; sc.tamSoz = 1; try { say(o.r, r, ozet); } finally { sc.tamSoz = 0; }
  } });
  // Her akşam başka konular: liste her gün bir adım kayar, aynı sorular üst üste gelmez.
  const rotate = (arr, n, salt = 0) => { const a = arr.filter(Boolean); const out = []; for (let i = 0; i < Math.min(n, a.length); i++) out.push(a[(day + salt + i) % a.length]); return out; };
  const turn = (key, arr) => { const i = counter(key) % arr.length; addCounter(key); return arr[i]; };

  function next() {
    if (done) return;
    if (beat > 0 && motherGone()) { finish(_t("Saat ilerledi. Annen kalkıyor: \"Geç oldu, ben iç odaya çekiliyorum.\" Sofra toplanıyor.")); return; }
    beat++;
    if (beat === 1) sc.setChoices([
      { text: _t("Annene gününü sor"), fn: askMother },
      { text: _t("Kendi gününü anlat"), fn: tellDay },
      { text: _t("Sessizce sofrayı gözle"), fn: observe },
      day % 2 === 1 ? { text: _t("Bu akşamki yemeği sor"), fn: askFood } : null,
      early(),
    ].filter(Boolean));
    else if (beat === 2) sc.setChoices([...middle(), early()]);
    else if (beat === 3) closing();
    else finish(_t("Sofra kaldırılıyor. Annen alnından öpüp iç odaya çekiliyor."));
  }

  // ---------- ortadaki sorular: bölüme göre
  function middle() {
    if (withFather) {
      const list = rotate([
        { text: _t("Babana ordudan haber sor"), fn: askArmy },
        { text: _t("Babandan bir beyit iste"), fn: askPoem },
        counter("sofra_yegen") ? null : { text: _t("Manisa'daki yeğenini sor"), fn: askNephew },
        { text: _t("Babana sancağın işlerini sor"), fn: askDivan },
        { text: _t("Babana bugünkü avı sor"), fn: askHunt },
        { text: _t("Babana dedeni sor"), fn: askGrandpa },
      ], 3);
      if (!counter("cesur_soz")) list.push(brave(_t("\"Ben de dedemin ordusunda olmak isterim!\""), wantArmy, 30));
      return list;
    }
    if (chap >= 3) return rotate([
      { text: _t("İstanbul'daki yeni hayatı sor"), fn: askIstanbul },
      { text: _t("Babanın tahta çıkışını sor"), fn: askCulus },
      { text: _t("Dedeni an"), fn: rememberGrandpa },
      { text: _t("Ağabeyin Murad'ı sor"), fn: askHeir },
      { text: _t("Annene korkup korkmadığını sor"), fn: askFear },
    ], 3);
    // ikinci bölüm: baban yok, kimse bir şey söylemiyor
    return [
      counter("sofra_nerede") ? { text: _t("Babandan haber var mı diye sor"), fn: askNews } : { text: _t("Babanın nereye gittiğini sor"), fn: askWhere },
      ...rotate([
        counter("sofra_yegen") ? { text: _t("Ablan İsmihan'ı sor"), fn: askIsmihan } : { text: _t("Manisa'daki yeğenini sor"), fn: askNephew },
        { text: _t("Annene yanında olduğunu söyle"), fn: comfort },
        { text: _t("Sarayda neler konuşulduğunu sor"), fn: askGossip },
      ], 2),
    ];
  }

  // ---------- sofranın sonu: her akşam başka
  function closing() {
    if (!counter("sofra_gelecek_" + chap)) return futureQuestion();
    [promiseQuestion, motherStory, dilemma][day % 3]();
  }

  // ============================================================ açılış
  async function askMother() {
    const r = await talk(_t("Annenle konuşuyorsun"), { sosyal: .4 });
    const m = mood("anne"), kez = counter("sofra_anne_k"); addCounter("sofra_anne_k");
    let t;
    if (kez % 2 === 1 && kez < ANNE.GUNU.length * 2) t = ANNE.GUNU[(kez - 1) / 2];   // sakin günlerin yeni cevapları
    else if (chap === 2) t = turn("sofra_anne_n", [
      _t("Annen kâsesini bırakıyor: \"Bugün kimseyle görüşmedim. Kapımı kapattım; herkes bir şey soruyor, ben de bir şey bilmiyormuş gibi yapmaktan yoruldum.\""),
      _t("\"Bugün kethüdayla mahzeni saydık,\" diyor annen. \"Kış uzun olacak. Ne olacağı belli olmayan günlerde ambar dolu olmalı.\""),
      _t("Annen yorgun gülümsüyor: \"Bugün dua ettim, oğlum. Çok dua ettim. Gerisi Allah'ın elinde.\""),
    ]);
    else if (chap >= 3) t = turn("sofra_anne_n", [
      _t("Annen sandıkların listesine bakıyor: \"Bugün İstanbul'a götüreceklerimizi seçtim. Götüreceğini seçmek, bırakacağını seçmekten zormuş.\""),
      _t("\"Bugün sabahtan beri ziyaretçi geldi,\" diyor annen. \"Dün selam vermeyenler bugün eteğimi öpüyor. Saray böyledir, oğlum; unutma.\""),
      _t("Annen bir mektubu gösteriyor: \"Baban yazmış. Kısa; hep kısa yazar. Ama sonunda senin adın var: 'Oğlumuza söyle, dersini aksatmasın.'\""),
    ]);
    else if (m === "neseli") t = turn("sofra_anne_n", [
      _t("Annen gülümsüyor: \"Bugün İsmihan'dan mektup geldi. İstanbul'da hepsi iyiymiş, çocukları da büyüyormuş.\" Sorduğun için memnun."),
      _t("\"Bahçedeki güller ikinci kez açmış,\" diyor annen. \"Yusuf Usta'nın eli bereketli. Güz gülü, bahar gülünden daha kıymetlidir.\""),
      _t("Annen gülüyor: \"Cariyeler bugün mutfakta helvayı yaktı, kethüda hepsini sıraya dizdi. Gülmekten hesabımı şaşırdım.\""),
    ]);
    else if (m === "endiseli") t = turn("sofra_anne_n", [
      _t("Annen bir an duraksıyor: \"Sarayda konuşulan çok, oğlum. Sen dikkatli ol; kime ne söylediğine bak.\""),
      _t("\"Bugün kethüda hesaplarda bir yanlış buldu,\" diyor annen. \"Bir yanlış kendiliğinden olmaz. Birinin işine yarar.\""),
      _t("Annen tespihini çeviriyor: \"Manisa'dan mektup gecikti. Ağabeyinin yazmadığı her hafta gözüme uyku girmez.\""),
    ]);
    else t = turn("sofra_anne_n", [
      _t("Annen sakin bir sesle cevap veriyor: \"Haremin hesaplarıyla uğraştım. Her işin bir düzeni var; düzeni bozan da hep bir kişi olur.\" Bakışı sende kalıyor."),
      _t("\"Çinicilerden yeni kâseler geldi,\" diyor annen. \"Mavisi bu yıl daha koyu. Usta, kobaltı İran'dan getirtmiş.\""),
      _t("Annen eliyle sofrayı gösteriyor: \"Bu sofrada otuz kişinin emeği var, oğlum. Bir kâse çorba bile bir zincirdir.\""),
    ]);
    changeRel("anne", "sevgi", m === "memnun" ? 1 : 2); if (m === "endiseli") changeRel("anne", "guven", 1);
    say(t, r, _t("Annene gününü sordun."));
  }

  async function tellDay() {
    const r = await talk(_t("Gününü anlatıyorsun"), { sosyal: .3 });
    const did = [];
    const race = S.w.race || {};
    if (race.last === day && race.lastPlace) did.push(() => { changeRel("anne", "sevgi", 1); return race.lastPlace === 1 ? _t("At koşusunu kazandığını anlatıyorsun. Annen ellerini çırpıyor: \"Bütün Kütahya'nın gözü önünde! Ama dikkat et, düşenin ilk dostu yere düşmeyen olmaz.\"") : _t("Koşuyu anlatıyorsun: ") + race.lastPlace + _t(". gelmişsin. Annen gülümsüyor: \"Kazanmak bir kez olur, koşmak her gün. Kırat'a iyi bak.\""); });
    if (hasTagToday("kitap")) did.push(() => { changeRel("anne", "saygi", 2); return _t("Kitabını bitirdiğini anlatıyorsun. Annen başını okşuyor: \"Kitap insanın kendine bıraktığı mirastır.\""); });
    if (["arapca", "tarih", "siir"].some(l => flag("ders_" + l))) did.push(() => { const l = flag("ders_tarih") ? "tarih" : flag("ders_siir") ? _t("şiir") : _t("Arapça"); changeRel("anne", "sevgi", 1); return _t("Hocanın ") + l + _t(" dersini anlatıyorsun. Annen dikkatle dinliyor, sonra bir soru soruyor; cevabını bilince gözleri gülüyor."); });
    if (hasTagToday("talim")) did.push(() => { changeRel("anne", "saygi", 1); return _t("Talim meydanını anlatıyorsun: okları, kılıcı, Ferhad Ağa'nın bağırışlarını. Annen gülüyor: \"Ferhad'ın sesi buraya kadar geliyor zaten.\""); });
    if (hasTagToday("hediye")) did.push(() => _t("Bugün birine hediye verdiğini anlatıyorsun. Annen kaşını kaldırıyor: \"Hediye vermeyi bilen, istemeyi de bilir. Ama hediyeyi hesapla verme; kalpten ver.\""));
    if (flag("mektup_yazildi")) did.push(() => { changeRel("anne", "sevgi", 1); return _t("Mektup yazdığını söylüyorsun. Annen memnun: \"Kalemle gönül bağlanır. Mektubun cevabını bana da oku.\""); });
    if (flag("hamam")) did.push(() => _t("Hamamda yıkandığını anlatıyorsun. Annen gülüyor: \"Yüzüne renk gelmiş. Tellak Mustafa'nın eli ağırdır ama yorgunluğu alır.\""));
    if (flag("baba_bahcede") && withFather) did.push(() => { changeRel("baba", "sevgi", 1); changeRel("anne", "sevgi", 1); return _t("Bahçede babana rastladığını anlatıyorsun. Baban gülüyor: \"Gözü her yerde bu oğlanın.\" Annen ikinize bakıp memnun başını sallıyor."); });
    if (flag("bostanci_konustu")) did.push(() => { changeRel("anne", "guven", 1); return _t("Bahçıvan Yusuf Usta'yla konuştuğunu anlatıyorsun. Annen kaşını kaldırıyor: \"Bahçıvanlar çok konuşur. Dinle ama her duyduğuna inanma.\""); });
    if (flag("bahceye_cikti")) did.push(() => { changeRel("anne", "sevgi", 1); return _t("Bahçede dolaştığını anlatıyorsun. Annen \"Güz havası iyi gelir,\" diyor."); });
    const t = did.length ? did[day % did.length]() : pick([_t("Anlatacak pek bir şeyin yok. Annen hafifçe gülümsüyor: \"Yarın daha dolu geçsin.\""), _t("Bugün pek bir şey yapmadığını söylüyorsun. Annen başını sallıyor: \"Boş geçen gün geri gelmez, oğlum. Ama dinlenmek de bir iştir.\"")]);
    say(t, r, _t("Gününü anlattın."));
  }

  async function observe() {
    const r = await talk(_t("Sofrayı gözlüyorsun"), { gozlem: .6 }, .5);
    const a = lower(moodName(mood("anne")));
    let t = _t("Konuşmadan herkesi izliyorsun. Annen bu akşam ") + a + _t(" görünüyor");
    let j = _t("Sofrada gözledin: annen ") + a + _t(" görünüyordu");
    if (withFather) { const b = lower(moodName(mood("baba"))); t += _t("; baban ise ") + b; j += _t(", baban ") + b; }
    else if (chap >= 3) { t += _t(". Babanın minderine bu akşam yeni bir yastık konmuş, kimse oturmuyor"); j += _t(". Babanın yerine yeni bir yastık konmuştu"); }
    else { t += _t(". Babanın minderine kimse oturmamış"); j += _t(". Babanın yeri boştu"); }
    t += ".";
    const keen = (S.p.traits.gozlem || 0) >= 14;
    if (keen) t += " " + rotate([
      chap === 2 ? _t("Bir ara Kethüda Hatun annenin kulağına bir şey fısıldıyor; annenin yüzü bir an gölgeleniyor, sonra hemen toparlıyor.") : null,
      _t("Hizmetkârlardan biri tabağını hep annenin önüne bırakıyor, sonra geri çekiliyor. Yeni gelmiş olmalı; eli titriyor."),
      _t("Annen yemeğe neredeyse hiç dokunmuyor; ama sana bakarken ikinci kez gülümsüyor."),
      chap >= 3 ? _t("Annenin parmağında yeni bir yüzük var: İstanbul'dan gelmiş olmalı.") : null,
    ], 1, 1)[0];
    t += _t(" Annen sessizliğini fark ediyor: \"Dilini mi yuttun?\"");
    changeRel("anne", "sevgi", -1);
    journal(j + ".", "gozlem");
    say(t, r, _t("Sofrada sessizce herkesi gözledin."));
  }

  async function askFood() {
    const r = await talk(_t("Yemeği soruyorsun"), { sosyal: .2, gozlem: .1 }, .5);
    const t = turn("sofra_yemek", [
      _t("Sinide zerde var: safranlı, gül suyu kokulu tatlı pirinç. Annen \"Zerde düğün yemeğidir,\" diyor, \"ama ben her cuma pişirtirim; evin bereketi için.\""),
      _t("Bu akşam dane pilavı: kuzu etiyle pişmiş tane tane pirinç. Annen \"Pirincin çoğu Mısır'dan gelir, oğlum. Deniz yolu kapanırsa sofralar ilk önce pirinçsiz kalır,\" diyor."),
      _t("Bakır kâselerde keşkek var: dövülmüş buğdayla etin saatlerce piştiği yemek. \"Kütahya köylüleri bayramda keşkek döver,\" diyor annen. \"Sabaha kadar tokmak sesi gelir.\""),
      _t("Ayva hoşafı geliyor. Annen kâseyi sana uzatıyor: \"Ayva kışın ilacıdır. Ye ki hastalanma.\""),
      _t("Sofrada kuzu yahnisi ve mercimek çorbası var. Annen \"Mutfakta otuz kişi çalışıyor,\" diyor. \"Bir sofra kurulur, arkasındaki emeği kimse görmez.\""),
      _t("Tatlı olarak irmik helvası geliyor. Annen gülüyor: \"Helva kavrulurken mutfaktan bütün saraya koku gider. Kethüda bugün onu kimin yaktığını hâlâ arıyor.\""),
    ]);
    changeRel("anne", "sevgi", 1);
    say(t, r, _t("Akşam yemeğini sordun."));
  }

  // ============================================================ baban sofradayken
  async function askArmy() {
    const r = await talk(_t("Babana ordudan haber soruyorsun"), { siyasi: .3, sosyal: .1 });
    let t = _t("Baban kaşığını bırakıyor: \"Deden bahar başında Macar diyarına yürüdü. Ordudan haber seyrek gelir. Enişten Sokollu Paşa yanında; bu bize yeter.\"");
    t += mood("baba") === "dalgin" ? _t("\n\nSonra uzun süre susuyor. Annen konuyu değiştiriyor.") : _t("\n\nAnnen kısa bir an babana bakıyor, sonra yemeğine dönüyor.");
    if (hasTagToday("zigetvar")) t += _t("\n\nBahçıvanın sözünü ettiği Zigetvar'ı soracak oluyorsun, ama babanın yüzünü görünce vazgeçiyorsun.");
    changeRel("baba", "guven", 1); changeRel("baba", "saygi", 1);
    journal(_t("Baban anlattı: deden Sultan Süleyman baharda Macaristan seferine çıkmış; enişten Sokollu Paşa yanındaymış."), "aile", ["sefer"]);
    say(t, r, _t("Babana ordudan haber sordun."));
  }
  async function wantArmy() {
    const r = await talk(_t("Babana sefere gitmek istediğini söylüyorsun"), { cesaret: .5, siyasi: .1 });
    changeRel("baba", "saygi", 3); changeRel("anne", "guven", -1);
    addCounter("cesur_soz");
    let t = _t("Sofrada bir an kimse kıpırdamıyor. Sonra baban gülüyor, ama gözleri ciddi: \"Kılıcı tutmadan seferi isteyen çok olur, oğlum. Ferhad Ağa'ya söyle, seni bundan böyle daha sert çalıştırsın.\"");
    t += _t("\n\nAnnen kâsesini yavaşça bırakıyor: \"Sefer çocuk oyunu değil.\" Ama sesinde bir parça da gurur var.");
    journal(_t("Sofrada babana dedemin ordusunda olmak istediğimi söyledim. Baban Ferhad Ağa'nın beni daha sert çalıştırmasını istedi."), "aile", ["sefer"]);
    say(t, r, _t("Sefere gitmek istediğini söyledin."));
  }
  async function askPoem() {
    const r = await talk(_t("Babandan bir beyit istiyorsun"), { zeka: .3, sosyal: .2 });
    let t;
    if (mood("baba") === "dalgin") { t = _t("Baban gülümsüyor ama başını sallıyor: \"Bu akşam kalemim kurudu, oğlum. Başka bir gece.\""); changeRel("baba", "sevgi", 1); }
    else { t = turn("sofra_beyit", [_t("Babanın yüzü aydınlanıyor. Son yazdığı bir gazelden iki dize okuyor. Sözlerin hepsini anlamasan da sesindeki keyfi seviyorsun. Annen de gülümsüyor."), _t("Baban bir an düşünüyor, sonra bir dostunun şiirinden iki mısra okuyor: \"Şiir paylaşılınca çoğalır, oğlum. Akçe gibi değildir.\""), _t("Baban gülüyor: \"Senin için bir beyit mi? Önce sen bir beyit yaz, ben düzelteyim.\" Annen kahkahayı basıyor.")]); changeRel("baba", "sevgi", 3); }
    say(t, r, _t("Babandan bir beyit istedin."));
  }
  async function askDivan() {
    const r = await talk(_t("Babana sancağın işlerini soruyorsun"), { siyasi: .5 });
    const t = turn("sofra_divan", [
      _t("Baban sancağın işlerini anlatıyor: bir köyde köprü yıkılmış, iki köy su yüzünden kavgalı. \"Bir sancakbeyi önce suyu düşünür, sonra yolu, sonra adaleti,\" diyor. \"Susuz köyde adalet de kurur.\""),
      _t("\"Bugün bir tımar davası gördük,\" diyor baban. \"İki sipahi aynı köyü istiyor. İkisi de haklı, ikisi de haksız. Defterler olmasa kılıçlar konuşurdu.\""),
      _t("Baban kaşını kaldırıyor: \"Sancağın vergisi geçen yıldan az. Kıtlık değil, kaçak. Köylü ağır vergiden kaçarsa toprağı boş kalır, oğlum. Boş toprak da vergi vermez.\""),
    ]);
    changeRel("baba", "guven", 1);
    say(t, r, _t("Babana sancağın işlerini sordun."));
  }
  async function askHunt() {
    const r = await talk(_t("Babana avı soruyorsun"), { sosyal: .2, binicilik: .1 });
    const t = turn("sofra_av", [
      _t("Baban gözleri parlayarak anlatıyor: Porsuk kıyısında doğanı bir turnayı yakalamış. \"Doğan acele etmez, oğlum. Bekler, bekler… sonra bir anda.\""),
      _t("\"Bugün av yoktu,\" diyor baban. \"Atım topalladı, döndük. Seyis Hasan nalın gevşediğini sabah görmeliydi.\" Sonra yumuşuyor: \"Ama Hasan iyi adamdır; atına iyi bakanı da sever.\""),
      _t("Baban bir tavşanın onu nasıl atlattığını anlatıyor; annen gülmekten kâsesini bırakıyor. \"Tavşan bile bilir, oğlum: kaçan kovalandığını bilmeli.\""),
    ]);
    changeRel("baba", "sevgi", 2);
    say(t, r, _t("Babana avı sordun."));
  }
  async function askGrandpa() {
    const r = await talk(_t("Babana dedeni soruyorsun"), { siyasi: .3 });
    const t = turn("sofra_dede", [
      _t("Baban bir süre susuyor. \"Babam kolay övmez. Beni bir kez övdü, bilir misin? Bir kez.\" Kâsesini çeviriyor. \"Ne için övdüğünü hâlâ bilmiyorum.\""),
      _t("\"Deden kırk altı yıldır tahtta,\" diyor baban. \"Ben doğduğumda o zaten Sultan Süleyman'dı. Bir babanın gölgesinde büyümek… serin ama karanlıktır.\" Annen babana bakıyor; baban konuyu değiştiriyor."),
    ]);
    changeRel("baba", "guven", 1); changeRel("baba", "sevgi", 1);
    say(t, r, _t("Babana dedeni sordun."));
  }

  // ============================================================ ikinci bölüm
  async function askWhere() {
    const r = await talk(_t("Babanın nereye gittiğini soruyorsun"), { siyasi: .2, cesaret: .2 });
    addCounter("sofra_nerede"); changeRel("anne", "guven", 1);
    journal(_t("Annen babanın nereye gittiğini sofrada söylemedi; konuyu kimseyle konuşmamanı istedi."), "aile", ["sir"]);
    say(_t("Annen elini elinin üstüne koyuyor, sesini alçaltıyor: \"Bunu sofrada sorma; hizmetkârların da kulağı var. Baban dönünce her şeyi duyacaksın. O zamana kadar bu konuyu kimseyle konuşmayacaksın, anladın mı?\"") + (c().ipucu_anne ? "" : _t("\n\nBelki gündüz, dairesinde baş başayken sorsan… ama önce sana güvenmeli.")),
      r, _t("Babanın nereye gittiğini sordun; annen sofrada cevap vermedi."));
  }
  async function askNews() {
    const r = await talk(_t("Babandan haber soruyorsun"), { siyasi: .2 });
    const t = turn("sofra_haber", [
      _t("Annen başını sallıyor: \"Haber yok.\" Ama akşamüstü kethüdanın bir mektup getirdiğini görmüştün. Annen bakışını yakalayıp gülümsüyor: \"Haber yok, dedim.\""),
      _t("\"Baban sağ salim,\" diyor annen. \"Bu kadarını bil, yeter.\" Sesi bu kez daha sakin. Bir şey biliyor; ama söylemeyecek."),
      _t("Annen kaşığını bırakıyor: \"Bir sorunun cevabını beklerken sabır, cevabın kendisinden kıymetlidir.\" Gülümsüyor. \"Bunu hocan da söyler.\""),
    ]);
    changeRel("anne", "guven", .5);
    say(t, r, _t("Annene babandan haber sordun."));
  }
  async function askGossip() {
    const r = await talk(_t("Sarayda konuşulanları soruyorsun"), { siyasi: .2, gozlem: .2 });
    const k = c(), hints = [];
    if (!k.ipucu_katip) hints.push(_t("\"Kâtip Mehmed Efendi bu aralar çok dalgın,\" diyor annen. \"Bir şeyini kaybetmiş derler; selamlıkta kendi kendine söylenip duruyormuş.\""));
    if (!k.ipucu_ahir) hints.push(_t("Annen gülümsüyor: \"Seyis Hasan'ın ağzı sıkıdır. Ama atına iyi bakana yumuşar; bir de bahşişe.\""));
    if (!k.ipucu_avlu) hints.push(_t("\"Muhafızbaşı herkesi susturmuş,\" diyor annen. \"Ama gece nöbetinde gençler kalır. Gençlerin dili gece çözülür.\""));
    hints.push(_t("Annen omuz silkiyor: \"Herkes babanı konuşuyor, kimse bir şey bilmiyor. Bilmeyen çok konuşur, oğlum; bilen susar.\""));
    const t = hints[day % hints.length];
    if (hints.length > 1) journal(_t("Annen sofrada saraydaki dedikodulardan söz etti."), "duyulan", ["ipucu"]);
    say(t, r, _t("Sarayda neler konuşulduğunu sordun."));
  }
  async function askNephew() {
    const r = await talk(_t("Yeğenini soruyorsun"), { sosyal: .3 });
    addCounter("sofra_yegen");
    let t = _t("Annenin yüzü aydınlanıyor: \"Torunum Mehmed bu bahar Manisa'da doğdu. Ağabeyin artık baba; sen de amca oldun.\"");
    if (withFather) t += _t(" Baban kâsesini kaldırıyor: \"Murad'ın soyu sağlam olsun.\"");
    if (hasTagToday("mehmed")) t += _t("\n\nBahçede duyduğun hediye sandıkları demek bunun içinmiş.");
    changeRel("anne", "sevgi", 2);
    journal(_t("Annen anlattı: ağabeyin Murad'ın oğlu Mehmed bu bahar Manisa'da doğmuş; artık amcasın."), "aile", ["mehmed"]);
    say(t, r, _t("Manisa'daki yeğenini sordun."));
  }
  async function askIsmihan() {
    const r = await talk(_t("Ablanı soruyorsun"), { sosyal: .3 });
    const t = turn("sofra_ismihan", [
      _t("Annen ablanın son mektubunu anlatıyor: Sokollu Paşa'nın konağında bahçe düzenletmiş, çocuklarına hoca tutmuş. \"İsmihan akıllı kızdır,\" diyor annen. \"Paşanın yanında, ama gölgesinde değil.\""),
      _t("\"Ablan seni çok sorar,\" diyor annen. \"Ona bir mektup yaz. Kadın kısmı sarayda çok şey duyar; İsmihan'ın kulağı İstanbul'un kulağıdır.\""),
      _t("Annen gülüyor: \"İsmihan küçükken senin beşiğini sallardı; sen ağlayınca o da ağlardı. Şimdi bir paşanın hanımı. Zaman ne çabuk geçiyor.\""),
    ]);
    changeRel("anne", "sevgi", 1); changeRel("ismihan", "sevgi", 1);
    say(t, r, _t("Annene ablan İsmihan'ı sordun."));
  }
  async function comfort() {
    const r = await talk(_t("Annenle konuşuyorsun"), { sosyal: .4 });
    changeRel("anne", "sevgi", 3);
    say(turn("sofra_teselli", [
      _t("Annen yorgun bir gülümsemeyle sana bakıyor: \"Biliyorum, oğlum.\" Bir süre ikiniz de konuşmuyorsunuz; sessizlik bu kez rahatsız etmiyor."),
      _t("Annen elini tutuyor, sıkıyor. \"Sen yanımdayken bu saray o kadar büyük gelmiyor.\""),
      _t("Annenin gözleri doluyor ama gülüyor: \"Ben seni korumalıyım, sen beni değil.\" Sonra fısıldıyor: \"Ama sağ ol.\""),
    ]), r, _t("Annene yanında olduğunu söyledin."));
  }

  // ============================================================ üçüncü bölüm
  async function askIstanbul() {
    const r = await talk(_t("İstanbul'u soruyorsun"), { siyasi: .3, sosyal: .1 });
    const t = turn("sofra_ist", [
      _t("Annen Yeni Saray'ı anlatıyor: denize bakan avlular, Has Oda, Enderun'un sessiz koridorları. \"Orada her kapının bir ağası, her ağanın bir efendisi vardır. Kimin kimin adamı olduğunu öğrenmeden kimseye güvenme.\""),
      _t("\"İstanbul'da seni Enderun'un hocaları okutacak,\" diyor annen. \"Hoca Sinan Efendi'yi özleyeceksin. Ama orada ilim bir deniz; Kütahya bir çeşmeydi.\""),
      _t("Annen gülümsüyor: \"Boğaz'ı göreceksin. Bir yanı Rumeli, bir yanı Anadolu. Derler ki: 'Bu şehri tutan, dünyayı tutar.'\""),
    ]);
    changeRel("anne", "sevgi", 1);
    say(t, r, _t("İstanbul'daki yeni hayatı sordun."));
  }
  async function askCulus() {
    const r = await talk(_t("Babanın tahta çıkışını soruyorsun"), { siyasi: .5 });
    const t = turn("sofra_culus", [
      _t("Annen sesini alçaltıyor: \"Kethüdanın duyduğuna göre baban İstanbul'da vezirlerden biat aldı. Şimdi ordunun dönüş yolunu karşılamaya Belgrad'a gidecekmiş. Asker padişahını görmeden tanımaz.\""),
      _t("\"Yeniçeri cülus bahşişi ister,\" diyor annen. \"Âdettir. Vermezsen kazan kaldırır, verirsen hazine boşalır. Baban şimdi bu ikisinin arasında.\" Kâsesini bırakıyor. \"Padişahlık, oğlum, iki kötü arasında seçim yapmaktır.\""),
    ]);
    say(t, r, _t("Babanın tahta çıkışını sordun."));
  }
  async function rememberGrandpa() {
    const r = await talk(_t("Dedeni anıyorsun"), { sabir: .3, siyasi: .2 });
    changeRel("anne", "sevgi", 2);
    say(turn("sofra_kanuni", [
      _t("Annen uzun süre susuyor. \"Ölümünü kırk günden fazla sakladılar, biliyor musun? Ordu her sabah bir ölüyü padişah diye selamladı. Sokollu'nun aklı olmasa ordu dağılırdı.\" Başını sallıyor. \"Deden ölürken bile devleti düşündü; ya da devlet onu.\""),
      _t("\"Deden şiir de yazardı,\" diyor annen. \"Muhibbî takma adıyla. 'Halk içinde muteber bir nesne yok devlet gibi' diye başlar bir beyti. Devlet… Hep devlet.\""),
    ]), r, _t("Sofrada dedeni andın."));
  }
  async function askHeir() {
    const r = await talk(_t("Ağabeyini soruyorsun"), { siyasi: .3, sosyal: .2 });
    changeRel("anne", "guven", 1);
    say(turn("sofra_murad", [
      _t("Annen gururla gülümsüyor: \"Murad artık veliaht. Manisa'dan İstanbul'a, oradan tahta… Allah ömür verirse.\" Sonra sana bakıyor. \"Ona yaz. Bir kardeşin mektubu, bir vezirin sözünden çok tutar.\""),
      _t("\"Ağabeyin iyi çocuktur,\" diyor annen, ama sesi bir an titriyor. \"Ama taht insanı değiştirir. Dedeni gördüm, babanı görüyorum. Murad'ı da göreceğim.\" Konuyu kapatıyor."),
    ]), r, _t("Annene ağabeyin Murad'ı sordun."));
  }
  async function askFear() {
    const r = await talk(_t("Annene korkup korkmadığını soruyorsun"), { sosyal: .4, cesaret: .2 });
    changeRel("anne", "sevgi", 3); changeRel("anne", "guven", 2);
    journal(_t("Annene korkup korkmadığını sordun. Bir anne her gün korkarmış; ama korkusunu kimseye göstermezmiş."), "aile", ["anne"]);
    say(_t("Annen bir an şaşırıyor; kimse ona bunu sormamış belli ki. \"Korkmak mı?\" Gülümsüyor. \"Bir anne her gün korkar, oğlum. Ama korkusunu kimseye göstermez. Saray korkanı koklar.\" Elini yanağına koyuyor. \"Sen sordun ya. Yeter.\""), r, _t("Annene korkup korkmadığını sordun."));
  }

  // ============================================================ sofranın sonu
  function futureQuestion() {
    addCounter("sofra_gelecek_" + chap);
    sc.addText(withFather
      ? _t("\n\nYemeğin sonunda baban şerbet kâsesini bırakıp sana dönüyor: \"Bir gün benim yerime ağabeyin Murad geçecek. O gün sen nerede duracaksın?\" Annen sessizce seni izliyor.")
      : chap >= 3
        ? _t("\n\nYemeğin sonunda annen sana uzun uzun bakıyor: \"Baban artık padişah, ağabeyin veliaht. Bir gün Murad tahta çıkacak. O gün sen nerede duracaksın?\"")
        : _t("\n\nYemeğin sonunda annen sana uzun uzun bakıyor: \"Bir gün babanın yerine ağabeyin Murad geçecek. O gün sen nerede duracaksın?\""));
    const ad = "gelecek_" + (withFather ? "baba" : chap >= 3 ? 3 : 2);
    sc.setChoices(kendi(ad, [
      { text: _t("\"Ağabeyimin yanında.\""), fn: futureBrother },
      { text: _t("\"Kendi yolumu bulacağım.\""), fn: futureOwn },
      { text: withFather ? _t("\"Siz ne derseniz o olur.\"") : _t("\"Babamız ne derse o olur.\""), fn: futureFather },
    ], _t("Murad tahta çıkınca nerede duracağını kendi sözünle söyledin."), { once: o => { if (o.kardes) addCounter("kardes_sozu"); S.w.kardesSoz = ad; } }));
  }
  async function futureBrother() {
    const r = await talk(_t("Cevap veriyorsun"), { sosyal: .2 });
    changeRel("anne", "sevgi", 3); changeRel("anne", "sadakat", 2); addCounter("kardes_sozu"); S.w.kardesSoz = "yan";
    let t = _t("Annenin gözleri doluyor, elini elinin üstüne koyuyor.");
    if (withFather) { changeRel("baba", "saygi", 1); t = _t("Baban memnun, başını sallıyor: \"İşte kardeş dediğin.\" Annenin gözleri doluyor."); }
    say(t, r, _t("Ağabeyinin yanında duracağını söyledin."));
  }
  async function futureOwn() {
    const r = await talk(_t("Cevap veriyorsun"), { cesaret: .3 });
    changeRel("anne", "guven", -1); changeRel("anne", "saygi", 2);
    let t = _t("Annen uzun süre susuyor. \"Kendi yolun… Bu sarayda kimse yolunu yalnız bulmaz, oğlum.\"");
    if (withFather) { changeRel("baba", "saygi", 1); t = _t("Baban kahkaha atıyor: \"Kendi yolun! Dedeni bir görsen…\" Annen ise gülmüyor; sana uzun uzun bakıyor."); }
    say(t, r, _t("Kendi yolunu bulacağını söyledin."));
  }
  async function futureFather() {
    const r = await talk(_t("Cevap veriyorsun"), { siyasi: .4 });
    let t;
    if (withFather) { changeRel("baba", "saygi", 2); changeRel("anne", "saygi", 1); t = _t("Baban başını sallıyor: \"Akıllı cevap.\" Annen ise dudaklarını sıkıyor; bir şey söylemiyor."); }
    else { changeRel("anne", "saygi", 1); t = _t("Annen dudaklarını sıkıyor: \"Doğru. Ama babanın kararını da insanlar şekillendirir.\" Konuyu kapatıyor."); }
    say(t, r, _t("Kararın babana ait olduğunu söyledin."));
  }
  // Söz: ertesi akşam annen hatırlar. Tutan da tutmayan da belli olur.
  function promiseQuestion() {
    sc.addText(_t("\n\nYemeğin sonunda annen şerbetini yudumluyor: \"Yarın ne yapacaksın bakalım?\""));
    // yarın cumaysa ders yok: tutulamayacak söz verdirilmez
    const P = [["ders", _t("\"Hocamın dersine gideceğim.\"")], ["talim", _t("\"Talim meydanına çıkacağım.\"")], ["kitap", _t("\"Kitabımı okuyacağım.\"")], ["at", _t("\"Kırat'ı tımar edeceğim.\"")]].filter(([k]) => k !== "ders" || weekdayNo(day + 1) !== 4);
    const ad = ["soz_0", "soz_1"].find(a => { const o = kendiSec(a); return o && !counter("kendi_" + a) && P.some(([k]) => k === o.k); });
    sc.setChoices(kendi(ad, [
      ...P.map(([k, text]) => ({ text, fn: () => { S.w.promise = { k, day: day + 1 }; summary.push(_t("Annene yarın için söz verdin.")); sc.addText(_t("\n\nAnnen başını sallıyor: \"Söz mü?\" Gülümsüyor. \"Bakalım.\"")); next(); } })),
      { text: _t("\"Daha bilmiyorum.\""), small: true, fn: () => { sc.addText(_t("\n\n\"Günün nereye gideceğini bilmeyen, nereye gittiğini de bilmez,\" diyor annen, ama gülerek.")); next(); } },
    ], _t("Annene yarın için söz verdin."), { once: o => { addCounter("kendi_" + ad); S.w.promise = { k: o.k, day: day + 1 }; } }));
  }
  function motherStory() {
    const [text, j] = turn("sofra_hikaye", [...ANNE.HIKAYE.slice(0, 2),
      [_t("Annen gülerek Nasreddin Hoca'nın kazan fıkrasını anlatıyor: Hoca ödünç aldığı kazanı içine bir tencereyle geri verir: \"Kazanınız doğurdu.\" Sonra kazanı yine alır, vermez: \"Kazanınız öldü.\" Komşu şaşırır; Hoca: \"Doğurduğuna inandın da öldüğüne neden inanmıyorsun?\"\n\nAnnen: \"İşine geleni inanan, gelmeyeni de yutar, oğlum.\""), _t("Annen Nasreddin Hoca'nın kazan fıkrasını anlattı.")],
      [_t("Annen Nasreddin Hoca'nın kürk fıkrasını anlatıyor: eski giysiyle gittiği düğünde kimse yüzüne bakmaz; kürkünü giyip dönünce baş köşeye oturturlar. Hoca kürkünün yenini çorbaya batırır: \"Ye kürküm ye!\"\n\nAnnen: \"Saray da biraz öyledir. Sen kürke değil, içindekine bak.\""), _t("Annen Nasreddin Hoca'nın kürk fıkrasını anlattı.")],
      [_t("Annen Manisa'dan bir hikâye anlatıyor: Murad küçükken bir serçe yakalayıp kafese koymuş. Kuş üç gün ötmemiş. Murad ağlayarak kafesi açmış; kuş dala konup ötmeye başlamış.\n\n\"Bazı şeyleri tutunca kaybedersin, oğlum. Sevgi de öyle.\""), _t("Annen ağabeyin Murad'ın çocukluğundan bir hikâye anlattı.")],
      [_t("Annen haremde söylenen eski bir sözü aktarıyor: \"Saray bir bahçedir; her gül diken taşır, ama her diken gül taşımaz.\" Gülüyor. \"Ne demek istediğini yıllarca anlamadım. Şimdi her gün biraz daha anlıyorum.\""), _t("Annen haremde söylenen eski bir sözü aktardı.")],
      ...ANNE.HIKAYE.slice(2),
    ]);
    journal(j, "aile", ["anne"]);
    changeRel("anne", "sevgi", 1);
    sc.addText("\n\n" + text);
    next();
  }
  function dilemma() {
    const kac = counter("sofra_ikilem"), D = turn("sofra_ikilem", [
      { q: _t("\"Bir dostun sana yalan söylediğini anlarsan ne yaparsın?\""), a: [
        [_t("\"Yüzüne söylerim.\""), { cesaret: .3 }, _t("Annen başını sallıyor: \"Dürüst. Ama önce neden yalan söylediğini anla; bazen yalan, bir korkunun kalkanıdır.\"")],
        [_t("\"Belli etmem, onu izlerim.\""), { gozlem: .3, siyasi: .2 }, _t("Annenin gözleri parlıyor: \"Sarayda bilgi kılıçtan keskindir. Ama dikkat et: izleyen de izlenir.\"")],
        [_t("\"Affederim.\""), { sosyal: .3 }, _t("Annen gülümsüyor: \"Merhametli bir kalp. Allah korusun. Yalnız bir kez affet, iki kez değil.\"")]] },
      { q: _t("\"Bir hizmetkâr senin en sevdiğin kâseyi kırsa ne yaparsın?\""), a: [
        [_t("\"Cezasını veririm.\""), { siyasi: .2 }, _t("Annen kaşını kaldırıyor: \"Bir kâse için mi? Hizmetkâr korkudan çalışır ama sevgiden sadık kalır.\"")],
        [_t("\"Kâse kırılır; insan kırılmasın.\""), { sosyal: .3, sabir: .2 }, _t("Annen gülümsüyor: \"Eskiler de öyle der.\" Sonra ekliyor: \"Ama bir daha dikkat etmesini de söyle.\"")],
        [_t("\"Kendi kesemden yenisini aldırırım, kimseye söylemem.\""), { sabir: .3 }, _t("Annen şaşırıyor, sonra gülüyor: \"Sessiz iyilik en uzun hatırlanandır.\"")]] },
      { q: _t("\"İki ağa aynı köy için kavga etse, kime hak verirsin?\""), a: [
        [_t("\"Defterlere bakarım.\""), { siyasi: .4 }, _t("\"Akıllı cevap,\" diyor annen. \"Kanun kâğıtta yazılıdır; kâğıt yalan söylemez, ama kâğıdı yazan söyleyebilir.\"")],
        [_t("\"Köylülere sorarım.\""), { sosyal: .3, gozlem: .2 }, _t("Annen düşünüyor: \"Köylüyü dinleyen bey az bulunur. İyi bir bey olurdun.\"")],
        [_t("\"Köyü ikisine de vermem, kendime alırım.\""), { cesaret: .2 }, _t("Annen kahkahayı basıyor: \"Baban da gençken böyle konuşurdu!\" Sonra ciddileşiyor: \"Ama bu cevap düşman kazandırır, oğlum.\"")]] },
      ...ANNE.IKILEM,
    ]);
    sc.addText(_t("\n\nYemeğin sonunda annen sana bir soru soruyor: ") + D.q);
    sc.setChoices(kendi(kac < 3 ? "ikilem_" + kac : "", D.a.map(([text, traits, reply]) => ({ text, fn: async () => {
      const r = await talk(_t("Cevap veriyorsun"), traits, .5);
      changeRel("anne", "saygi", 1);
      say(reply, r, _t("Annenin sorusuna cevap verdin."));
    } })), _t("Annenin sorusuna cevap verdin."), { mental: .5, once: () => changeRel("anne", "saygi", 1) }));
  }

  function leaveEarly() {
    changeRel("anne", "sevgi", -1);
    summary.push(_t("Sofradan erken kalktın."));
    finish(_t("Müsaade isteyip kalkıyorsun. Annen başıyla izin veriyor ama yüzündeki kırgınlık gözünden kaçmıyor."));
  }
  function finish(text) {
    done = true;
    let s = withFather ? _t("Akşam sofrasında annen ve babanla oturdun.") : chap >= 3 ? _t("Akşam sofrasında annenle oturdun; baban artık İstanbul'da, tahtta.") : _t("Akşam sofrasında annenle oturdun; babanın yeri boştu.");
    if (summary.length) s += " " + summary.join(" ");
    journal(s, "aile", ["sofra"]);
    present.forEach(id => S.w.memories[id].push(s));
    sc.addText("\n\n" + text);
    addCounter("sofra_toplam");
    const kg = hooks.afterDinner && hooks.afterDinner();
    sc.setChoices([kg ? { ...kg, fn: () => { sc.leave(); if (!R.scene) openScene("karagoz"); } } : null, { text: _t("Sofradan kalk"), fn: sc.leave, small: !!kg }].filter(Boolean));
    portraits();
  }
  const c = () => S.w.counters;
  // Dün akşam verilen söz: annen unutmaz.
  function promiseCheck() {
    const pr = S.w.promise; if (!pr || pr.day !== day) return "";
    S.w.promise = null;
    const rep = S.w.rep && S.w.rep.day === day ? S.w.rep.n : {};
    const did = {
      ders: ["arapca", "tarih", "siir"].some(l => flag("ders_" + l)),
      talim: !!(rep.ok || rep.kilic || rep.kosu || rep.cirit),
      kitap: Object.keys(S.w.flags).some(f => f.startsWith("oku_")),
      at: S.w.horse.fed === day,
    }[pr.k];
    if (did) { changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1); addCounter("soz_tuttu"); summary.push(_t("Dün verdiğin sözü tuttun.")); return _t("\n\nAnnen seni görünce gülümsüyor: \"Dün akşam verdiğin sözü tutmuşsun, duydum.\" Bu küçük şey onu belli ki çok memnun etmiş."); }
    changeRel("anne", "guven", -1); summary.push(_t("Dün verdiğin sözü tutmadın."));
    return _t("\n\nAnnen kaşını kaldırıyor: \"Hani bugün ") + { ders: _t("derse gidecektin"), talim: _t("talime çıkacaktın"), kitap: _t("kitabını okuyacaktın"), at: _t("Kırat'ı tımar edecektin") }[pr.k] + _t("?\" Başka bir şey demiyor ama hatırladığı belli.");
  }

  sc.enter = () => {
    if (S.w.dinner !== "katildi" && !joinDinner()) {
      done = true; sc.setText(dinnerJoinReason()); sc.setChoices([{ text: _t("Geri dön"), fn: sc.leave }]); return;
    }
    setLoc("anne");
    portraits();
    let intro = _t("Annenin dairesinde bakır sini kurulmuş, kandiller yanıyor. Annen Nurbanu minderinde oturuyor.");
    const m = mood("anne");
    if (m === "neseli") intro += _t(" Yüzü bu akşam açık; seni görünce gülümsüyor.");
    else if (m === "endiseli") intro += _t(" Dalgın; elindeki tespihi farkında olmadan çeviriyor.");
    else intro += _t(" Dimdik oturuyor, her şeyi yerli yerinde görmek istiyor.");
    if (withFather) {
      const b = mood("baba");
      intro += _t("\n\nBaban Şehzade Selim de bu akşam sofrada. ");
      if (b === "neseli") intro += _t("Seni görünce \"Gel bakalım, aslanım,\" diyor.");
      else if (b === "dalgin") intro += _t("Aklı başka yerde; parmakları minderin püskülüyle oynuyor.");
      else intro += _t("Keyfi yerinde, hizmetkârlarla şakalaşıyor.");
    } else if (chap >= 3) intro += _t("\n\nBabanın minderi boş; o artık İstanbul'da, tahtta. Hizmetkârlar sofraya her zamankinden özenli diziliyor; sarayda yeni bir hava var.");
    else intro += _t("\n\nBabanın minderi boş. Annen onun adını hiç anmıyor; hizmetkârlar her zamankinden sessiz.");
    intro += promiseCheck();
    sc.setText(intro);
    next();
  };
  return sc;
}

// ============================================================ aç / kapat
// Mekân sahneleri places.js'te buraya eklenir.
export const SCENES = { bahce: gardenScene, yemek: dinnerScene };

// Haritadan bir yere git: gerekirse yürü, sonra sahneyi aç.
// Haritada ayrı görünen ama bir mekânın içinden girilen yerler (vaults.js): { parent, scene, block() }
export const PLACE_ALIAS = {};
export async function goTo(id) {
  const al = PLACE_ALIAS[id];
  if (al) {
    if (R.scene || R.travelling) return;
    const why = al.block() || placeBlock(al.parent);
    if (why) { hooks.toast(why, 3600); return; }
    if (S.p.loc !== al.parent) {
      R.travelling = true;
      if (R.tab !== "saray") showTab("saray");
      try { await travel(al.parent); } finally { R.travelling = false; }
    }
    openScene(al.scene);
    return;
  }
  if (R.scene || R.travelling || !PLACES[id]) return;
  const sceneId = id === "anne" && dinnerOpen() ? "yemek" : id;
  const reason = sceneId === "yemek" ? dinnerJoinReason() : placeBlock(id);
  if (reason && sceneId !== "yemek" && placeClosedOnly(id) && S.p.loc !== id) {   // kapısına kadar yürü, kapalı olduğunu orada gör
    R.travelling = true;
    if (R.tab !== "saray") showTab("saray");
    try { await travel(id); } finally { R.travelling = false; }
    modal(_t("Kapı kapalı"), PLACES[id].name + _t(" kapısına geldin ama içerisi kapalı. ") + reason);
    return;
  }
  if (reason) { hooks.toast(reason, 3600); return; }
  if (S.p.loc !== id) {
    R.travelling = true;
    if (R.tab !== "saray") showTab("saray");
    try { await travel(id); } finally { R.travelling = false; }
  }
  openScene(sceneId);
}

export function openScene(id) {
  if (R.scene || !SCENES[id]) return;
  const reason = id === "yemek" ? dinnerJoinReason() : PLACES[id] ? placeBlock(id) : "";
  if (reason) { hooks.toast(reason, 3600); return; }
  const sc = (tahtta() && hooks.tahtSahne(id)) || SCENES[id]();
  R.scene = sc; sc.acildi = 1;
  $("sc-title").textContent = sc.title; $("sc-hdr").innerHTML = ""; $("sc-busy").hidden = true;
  document.querySelectorAll(".screen").forEach(s => s.hidden = true);
  $("app").classList.add("scene-open");
  const el = $("scene"); el.hidden = false; el.classList.remove("fade"); void el.offsetWidth; el.classList.add("fade");
  if (!enterSound(id)) hooks.sound("page");
  sc.enter();
  if (!tahtta()) for (const f of sceneEnterHooks) try { f(id); } catch (e) { console.warn(e); }
  drawArt();
  render();
}

export function closeScene() {
  oyunuBirak();
  dialogReset();
  const sc = R.scene;
  R.scene = null;
  if (sc && sc.exit) sc.exit();
  if (S) addCounter("ilk_sahne");
  $("scene").hidden = true;
  $("app").classList.remove("scene-open");
  R.html = {};
  showTab(R.tab === "bugun" ? "bugun" : "saray");
}
