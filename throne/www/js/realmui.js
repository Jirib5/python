import { simgeSvg } from "./simge.js";
import { ogutKoy } from "./ogut.js";
import { azHareket } from "./canli.js";
import { aksamYaz } from "./aksam.js";
// Cihan arayüzü: harita etkileşimi, paneller, aylık tur akışı, olaylar ve cülus.
import { hooks, dayPart } from "./state.js";
import { sayfaSes, girisIsit } from "./giris.js";
import { isSupporter } from "./premium.js";
import { _t, yuzde, DATE_LOC, isEN } from "./i18n.js";
import { ek, bas, devlet, sifat, unvan, onu, tekKisi } from "./ek.js";
import { COUNTRIES, CID, PROV, PIDS, MONTHS_TR } from "./world.js";
import { logEv,
  G, setG, newRealm, loadRealm, saveRealm, endMonth, buildGeo, GEO, landPath, seaPath, nodeXY, pxy,
  orderMove, recallFleet, orderSail, recruit, buildShips, fortify, splitArmy, mergeHere, diplo, answerCall, applyEvent, makePeace,
  REALM_KEY, income, upkeep, incomeBase, finance, shipCost, armyTotal, fleetTotal, power, atWar, allied, dateStr, monthIdx, fmtN, warScore, ownedBy, hasRealmSave,
  tradeWith, spied, neighbors, intentOf,
} from "./realm.js";
import { realmSlotInfo, saveRealmSlot, realmSlotRaw, putRealmRaw } from "./realm.js";
import { vazifeMonth, vazifeHtml } from "./vazife.js";
import { ajanda, ajandaHtml } from "./ajanda.js";
import { karoBasla, karoZemin, karoVar } from "./karo.js";
import { elCekilince } from "./elde.js";
import { yavasKademe } from "./akici.js";
import { bekleyen, yildizVar, isAl, aylikIsler, bekleyenYaslan, hepsiniBirak, cokIs, cokIsYaz, bugunHtml, gorevHtml, sarayYan } from "./sade.js";
import { makamMonth, makamHtml, makamAct } from "./makam.js";
import { ahvalMonth, ahvalHtml, ahvalAct, tebdilScene, narhSirasi, narhBasla } from "./ahval.js";
import { meclisMonth, meclisHtml, meclisAct } from "./meclis.js";
import { saltMonth, saltHtml, saltAct, kayipScene } from "./saltanat.js";
import { sarayMonth, sarayHtml, sarayAct } from "./saray2.js";
import { harpMonth, harpHtml, harpAct } from "./harp.js";
import { ikmalMonth, ikmalHtml, topYaz } from "./ikmal.js";
import { karneMonth } from "./karne.js";
import { gelenekIsle } from "./gelenek.js";
import { hafizaMonth, hafizaHtml } from "./hafiza.js";
import { ilimMonth, ilimHtml, ilimAct } from "./ilim.js";
import { yoklamaMonth, yoklamaHtml, ensureYk } from "./yoklama.js";
import { donanmaMonth, donanmaHtml, govHtml, navMul, donanmaAct } from "./donanma.js";
import { krizMonth, krizHtml } from "./kriz.js";
import { ahdMonth, ahdHtml, ahdEpilogue } from "./ahd.js";
import { ensureEy, eyaletMonth, eyaletAct, reported, eyName, eyIcon, KN as EYKN, FERMAN, eyInc, eySummary } from "./eyalet.js";
import { uzakMonth, uzakHtml, uzakAct } from "./uzak.js";
import { kulMonth, kulSayfa, kulCiz, kulVer, kulBirak } from "./kulsayfa.js";
import { kaziMonth, kaziSayfa, kaziCiz, kaziTut, kaziBirak, kaziSec, kaziBasla, kaziAc, kaziOldu } from "./kazi.js";
import { daireMonth, openDaire, daireState, nakEpilogue } from "./daire.js";
import "./kaos2.js";
import { dolapAc, dolapOn } from "./eskisir.js";
import { yuzle } from "./yuzler.js";   // sık dönen işlerin yeni hâlleri
import "./donus.js";   // yıllar sonra geri dönen kararlar
import { kararAni, tarihAni, anlar, gecmisEkran } from "./gecmis.js";
import { masrafBekcisi, sonKarti, sonBul, SONLAR } from "./son.js";
import { gidisat, izMonth } from "./iz.js";
import { gunMonth, gunHtml, gunAct } from "./gun.js";
import { tabiMonth, tabiHtml, tabiAct } from "./tabi.js";
import { seyirMonth, seyirHtml } from "./seyir.js";
import { celaliMonth, celaliHtml, celaliAct } from "./celali.js";
import { canContinue, continueDynasty, dynLine } from "./hanedan.js";
import { imarMonth, openImar, duzBasla } from "./imar.js";
import { devranMonth } from "./devran.js";
import { imarSayfa, imarCiz, imarIs } from "./imarsayfa.js";
import { tophaneSayfa, tophaneCiz, tophaneTut, tophaneBirak, tophaneSec, tophaneOldu, atolyeOldu, silahOldu } from "./tophanesayfa.js";
import { geceCiz, bekciDokun } from "./saraygece.js";
import { arzSayfa, arzCiz, arzTut, arzBirak, arzSec, arzOldu } from "./arzsayfa.js";
import { otagSayfa, otagCiz, otagTut, otagBirak, otagHedef, otagSecim, otagSultan, otagOrdu, otagOldu, otagDe } from "./otagsayfa.js";
import { vakaSayfa, vakaCiz, vakaTut, vakaBirak, vakaYil, vakaSec, vakaOldu, yaldizla } from "./vakasayfa.js";
import { valiSayfa, valiCiz, valiTut, valiBirak, valiOldu, valiSec, eyaletler } from "./valisayfa.js";
import { tersaneSayfa, tersaneCiz, tersaneTut, tersaneBirak, tersaneOldu, tersaneGit, tersaneLiman, tersaneler } from "./tersanesayfa.js";
import { mektepSayfa, mektepCiz, mektepTut, mektepBirak, mektepOldu, mektepSec, mektepBak } from "./mektepsayfa.js";
import { halkSayfa, halkCiz, halkTut, halkBirak, halkOldu } from "./halksayfa.js";
import { elciSayfa, elciCiz, elciTut, elciBirak, elciOldu, unvanSoz } from "./elcisayfa.js";
import { ambarSayfa, ambarCiz, ambarTut, ambarBirak, ambarOldu, ambarKus } from "./ambarsayfa.js";
import { gizliSayfa, gizliCiz, gizliTut, gizliBirak, gizliSec, gizliKon } from "./gizlioda.js";
import { kubbeSayfa, kubbeCiz, kubbeTut, kubbeBirak, kubbeIs } from "./kubbealti.js";
import { kislaSayfa, kislaCiz, kislaTut, kislaBirak, kislaTepki, kislaIs } from "./kisla.js";
import { tarafMonth, kilit, kilitSoz, sozSahne, bahOde, dinle, R as tarafR, KUDRET } from "./taraf.js";
import { tarafSayfa, tarafCiz, tarafSec, tarafBirak, tarafAc } from "./tarafsayfa.js";
import { iknaMonth, ocakKonus, halkKonus, pasaKonus, HUY_IS } from "./ikna.js";
import { kasaSayfa, kasaCiz, kasaKaydir, kasaTut, kasaIs } from "./kasa.js";
import { aileSayfa, aileCiz, aileIs, aileOyun, aileSevin, aileBirak } from "./aile.js";
import { kaosMonth } from "./kaos.js";
import { kanunMonth, kanunHtml, kanunArzHtml, kanunAct } from "./kanun.js";
import { openTaht } from "./tahtodasi.js";
import { fasilHazir, fasilAc, fasilOn, fasilKapat } from "./fasil.js";
import { baskiMonth, yilHazir, raporAc, cokusAc, raporOn, raporKapat } from "./rapor.js";
import { dumenAc, dumenOn, dumenKapat, dumenVar } from "./dumen.js";
import { narhAc, narhOn, narhKapat, narhYaz } from "./narh.js";
import { lagimAc, lagimOn, lagimKapat, lagimVar } from "./lagim.js";
import { kanatAc, kanatOn, kanatKapat, kanatVar, kanatBedel } from "./kanat.js";
import { tutulmaAc, tutulmaOn, tutulmaKapat } from "./tutulma.js";
import { baskinAc, baskinYaz } from "./baskin.js";
import { bogazAc, bogazYaz } from "./bogaz.js";
import { hatiraKayit, hatiraOyna, hatiraHtml, hatiraCiz } from "./hatira.js";
import { masaBagla } from "./elmasa.js";
import { cambazAc, cambazYaz } from "./cambaz.js";
import { kitapAc, kitapYaz } from "./kitapyangin.js";
import { mehterAc, mehterYaz } from "./mehter.js";
import { islerHtml, islerUyari, islerSayfasi, isGor, kapiSec, kapiBul, islerCiz } from "./isler.js";
import { vekilMonth, kisiCagir, otoCevir, hepsiniAc } from "./vekil.js";
import { eserCiz, eserSayfa, eserSec, eserTas } from "./eser.js";
import { davaAc } from "./dava.js";
import { davaBagla } from "./courtui.js";
import { arslanAc, arslanYaz } from "./arslan.js";
import { golgeMonth, golgevAc, golgevYaz } from "./golgevezir.js";
import { batikAc, batikYaz, tuncSoz } from "./batik.js";
import { harmanAc, harmanOn, harmanKapat } from "./harman.js";
import { yanginAc, yanginOn, yanginKapat } from "./cibali.js";
import { kacisAc, kacisOn, kacisKapat, kacisYaz } from "./kacis.js";
import { ZANAAT, tezgahAc, tezgahYaz } from "./tezgah.js";
import { yillikAc, yillikYaz } from "./yillik.js";
import { karaOyna, karaTaht } from "./karamektup.js";
import { minyaTahtOyna, minyaTaht } from "./minyatur.js";
import { delilAc, delilOn, delilKapat } from "./delil.js";
import { zehirAc, zehirOn, zehirKapat, zehirYaz } from "./zehir.js";
import { sarnicAc, sarnicOn, sarnicKapat, sarnicVar, sarnicMonth, lanetIade } from "./yerebatan.js";
import { casusAc, casusOn, casusKapat, casusVar } from "./casus.js";
import { mahyaAc, mahyaOn, mahyaKapat, mahyaVar } from "./mahya.js";
import { fisekAc, fisekVar, fisekNiye } from "./fisek.js";
import { surekAc, surekOn, surekKapat, surekVar } from "./surek.js";
import { ihsanEt, daireCiz } from "./canlidaire.js";
import { sulhAc, sulhOn, sulhKapat } from "./sulh.js";
import { kusatUygun, kusatAc, kusatYaz, kusatKapat } from "./kusatma.js";
import { meydanUygun, meydanBilgi, meydanAc, meydanKapat } from "./meydan.js";
import { savasYaz, denizYaz } from "./realm.js";
import { harita88Ay } from "./harita88.js";
import { padisahKim, SEHZADE } from "./sehzadeler.js";
import { torenMonth, filmOynat } from "./toren.js";
import { sakin } from "./katman.js";
import { sahneCiz, yankiKur, yankiAl } from "./tahtsahne.js";
import { muhurBak, muhurBas, muhurIsi } from "./muhur.js";
import { anOdul, anlarHtml, anlarCiz, anSay, AN_SAY } from "./anlar.js";
import { olc, kararPuan, etkiGoster } from "./karar.js";
import { dokun, sahneYer, odaGez, odaOn, odaKapat } from "./dokun.js";
import { showIhsan, checkNisan, showNisan } from "./rewards.js";
import { payitahtAy } from "./payitaht.js";
import { ucAcik } from "./ucyukle.js";
import { payitahtAc, payitahtAcik, payitahtKapat } from "./payitahtsayfa.js";
import { ordugahAy } from "./ordugah.js";
import { yatakAy } from "./yatak.js";
import { cihanAy } from "./cihan.js";
import { cihanAc, cihanAcik, cihanKapat } from "./cihansayfa.js";
import { kusamAc, kusamAcik, kusamKapat } from "./kusamsayfa.js";
import { kusamAy } from "./kusam.js";
import { menzilAc, menzilAcik, menzilKapat } from "./menzilsayfa.js";
import { menzilAy, gunBak, satir as gorevAl, sayilar } from "./menzil.js";
import { ordugahAc, ordugahAcik, ordugahKapat } from "./ordugahsayfa.js";
import { haritaTazele, haritaAc, haritaKapat, haritaAcik, haritaHiz, haritaAy } from "./cihanharita.js";
import { drawWorld, hitTest, cam, clampCam, focusOn, screenToWorld, provAt, kfmt, soldier, banner, galley } from "./worldmap.js";
import { BATTLE_LEN } from "./battle.js";
import { savasAc, savasKapat, savasKare, savasSurdu } from "./savasyuz.js";
import { drawTalker } from "./talker.js";
import { callout, calloutOpen } from "./callout.js";
import { startTutorial, tutorialOn, SALTANAT } from "./ogretici.js";
import { $, esc, clamp, firstSentence, num1, sayi, fmtTime } from "./util.js";
import { modal, closeModal, toast } from "./ui.js";
import { kelimeListe } from "./kelime.js";
import { tamEkranVar, tamEkranda, tamEkranAc, tamEkranKapat } from "./yon.js";
import { yanDiz, bolgeBar } from "./yandiz.js";
import { kapali, satir, ring, stat, tile, tiles, strip, hub, autoHub, hubClick, hubSet, mbar, empty, goodCol, badCol, applyTips, toggleTips, tipsOn, bedel } from "./pano.js";
import { sound, sfx } from "./audio.js";
import { cagAy } from "./cag2.js";
import { yarAy, yaradilis } from "./yaradilis.js";
import { defterAy } from "./defter.js";
import { newCourt, courtMonth, yolHazirlik, yolBedeli, PASHAS, alivePashas, armyOfPasha, pashaAge, setOffice, dismiss, execute, assignGen,
  afterScene, ensureCourt, whoName, PASHA_LOOK, exprOf, niyetLine, reignYear, reignMonths, sultanAge, TRAIT_TR, culusScene, nizamWord, epilogue, hasIhsan, newHas, drill, drillCost, bribe, inspect, borrow, repay, esameYap, build, buildCost, techCost, techLock, upgradeTech, atolyeBuyut, atolyeBedel, silahYap, korukBas, trainFleet, bribeGarrison, setPolicy, POLICIES, scaledCost } from "./court.js";
import { SECTORS, BUILDINGS, TECHS } from "./devlet.js";
import { topAc, topOn, topKapat } from "./kusat.js";
import { sulhBagla, topBagla, zehirBagla, delilBagla, kacisBagla, oyunBagla, showCourt, courtActive, courtSahne, drawCourtFrame } from "./courtui.js";
import { adaletMonth, halkHtml, canConvene, conveneNow, teftis, ihsan, ensureAdl, LAYERS } from "./adalet.js";
import { haremMonth, haremHtml, haremAct, ensureHarem, valAd } from "./harem.js";
import { kizlarMonth, kizlarHtml, kizAct, kiz, kizName } from "./kizlar.js";
import { ocakMonth, ocakHtml, ocakAct, ensureOcak } from "./ocak.js";
import { enderunMonth, enderunHtml, enderunAct, ensureEnd } from "./enderun.js";
import { elciMonth, elciHtml, elciAct, ensureElc } from "./elci.js";
import { mevsimMonth, mevsimHtml, mevsimAct, seasonLabel, ensureMev, ambarCap } from "./mevsim.js";
import { sifreMonth, sifreAc, sifreYaz, sifreVar } from "./sifre.js";
import { istMonth, istHtml, istAct, ensureIst } from "./istihbarat.js";
import { bolumle } from "./bolum.js";
import { bulAc } from "./bulucu.js";
import { rehberAc, rehberGor, rehberBak, rehberAdim } from "./sarayrehber.js";
import { tazele } from "./tazelik.js";
import { gemiIkon, HALLS, playerLook } from "./sarayview.js";
import { yakinlas, yakKaydir, yakSavur, yakDur, yakOdak, yakOran, avluCiz, avluResim, avluSekme, avluBirak, hallAt, avluIci, AVLU } from "./avlu.js";
import { tatBasla, tatBitti, tatOyunda } from "./tatbikat.js";
import { evSay, EV_SAY, evOdul, evlerHtml, evlerCiz } from "./evan.js";
import { avCiz, avSoz, avTut, avSay, AV_SAY, avOdul, avlarHtml, avlarCiz } from "./avluan.js";
import { UNITS, canRecruit, unitCost, recruitType, armyMul, SHIPS, fleetMul, isYard, slipways, shipOrderCost, shipMonths, shipLock, orderShips, seferCost, spyNet, seferTargets, seferArmies, startSefer, seferEl, cruiseCost, cruiseSeason, cruiseFleets, startCruise, PROJ, PROJ_BY, padEpilogue, projLock, projCost, startProj, ensurePad, padisahMonth, archOf, MAX_WORKS, monthName, cekicVur } from "./padisah.js";
import { seasonOf } from "./mevsim.js";
import { drawCulus } from "./culusart.js";
import { buyut } from "./yillar.js";
import { atlama, gerilimKapat, YOLLAR } from "./gerilim.js";
import { depoBosalt } from "./filmkit.js";
import { gundemYuz } from "./varyant2.js";
import { HANGI, ATOLYE, atolyeEksik, katAd } from "./atolye.js";
import { KANCA as KANCA_ } from "./court.js";
KANCA_.yuz = gundemYuz;

const U = {
  open: false, mode: "play", sel: null, target: null, hover: null, preview: null,
  anim: null, battleQ: [], battle: null, busy: false, auto: false, t0: performance.now(), onClose: null, montage: null,
};
const el = id => $(id);
const cv = () => el("rw-map");

// ============================================================ giriş/çıkış
export function openRealm(o = {}) {
  buildGeo();
  U.open = true; U.onClose = o.onClose || null; setTimeout(() => girisIsit(1), 2500);
  // üst çubuk telefonda iki satıra kırılabilir: sağ panel onun gerçek yüksekliğinin altından başlasın ("Ay geçir"i örtmesin)
  if (!U.topObs && window.ResizeObserver) { U.topObs = new ResizeObserver(() => { const t = el("rw-top"); if (t) el("realm").style.setProperty("--rwtop", t.offsetHeight + "px"); }); U.topObs.observe(el("rw-top")); }
  const tz = $("toasts"); if (tz) tz.innerHTML = "";   // şehzade oyunundan kalan bildirimler
  el("realm").hidden = false;
  document.documentElement.classList.add("realm-on");
  el("realm").classList.toggle("rw-viewing", o.mode === "view");
  if (o.mode === "view") { showView(); if (!U.loop) { U.loop = true; requestAnimationFrame(loop); } return; }
  if (o.mode === "continue") { if (!loadRealm()) { toast(_t("Kayıt bulunamadı.")); return closeRealm(); } ensureCourt(G); startPlay(); if (!o.sessiz) setTimeout(() => { if (U.open && $("modal").hidden) showIhsan("cihan"); }, 1200); }
  else if (o.mode === "sehzade") startMontage(o);
  else return closeRealm();
  if (!U.loop) { U.loop = true; requestAnimationFrame(loop); }
}
// Yalnızca bakmak için dünya haritası (şehzade yılları). İleride padişahlıkla birlikte gelişecek.
function showView() {
  U.mode = "view"; U.sel = null; U.target = null; el("realm").classList.remove("rw-palace");
  setG(newRealm("osm"));
  el("rw-ui").hidden = false; el("rw-side").classList.remove("open");
  el("rw-vtitle").textContent = _t("Dünya · Eylül 1566");
  const P = PROV.istanbul; cam.tx = [P.x, P.y, 0.8];
  el("rw-vinfo").textContent = _t("Bir şehre dokun: adı ve kimin elinde olduğu görünür.");
}
// barış terazisi: zaman durur, sonuç aynı yerden yazılır
function sulhMasa(c, teklif, bit) {
  const g0 = G, mesgul = U.busy; U.busy = true;   // ay işlenirken gelindiyse ay işlenmeye devam eder
  closeModal();
  sulhAc(G, c, teklif).then(r => { if (G !== g0) return; U.busy = mesgul; if (!U.open) return; if (r) checkNisan(); saveRealm(); renderAll(); if (r) { sound(r.ok ? "chime" : "hit"); setTimeout(() => U.open && toast(r.text, 5200), 150); } if (bit) bit(r); });
}
sulhBagla((c, bit) => U.open ? sulhMasa(c, true, bit) : bit());
function topMasa(p, bit) {
  const g0 = G, mesgul = U.busy; U.busy = true;
  topAc(p, G.fort[p] || 0).then(r => { if (G !== g0) return; U.busy = mesgul; if (!U.open) return; const m = topYaz(G, p, r); saveRealm(); renderAll(); setTimeout(() => U.open && toast(m, 4600), 150); if (bit) bit(r); });
}
const OYUN = { kara: g => karaOyna(4, { taht: 1 }).then(r => { if (g !== G || !U.open) return; const m = karaTaht(g, r); setTimeout(() => U.open && toast(m, 5200), 150); }), minya: g => minyaTahtOyna().then(r => { if (g !== G || !U.open) return; const m = minyaTaht(g, r); setTimeout(() => U.open && toast(m, 5200), 150); }), tutulma: tutulmaAc, yangin: yanginAc, harman: harmanAc };
OYUN.baskin = g => baskinAc(g).then(r => { if (g !== G || !U.open) return; const m = baskinYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.bogaz = g => bogazAc(g).then(r => { if (g !== G || !U.open) return; const m = bogazYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.batik = g => batikAc(g).then(r => { if (g !== G || !U.open) return; const m = batikYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.golgev = g => golgevAc(g).then(r => { if (g !== G || !U.open) return; const m = golgevYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.arslan = g => arslanAc(g).then(r => { if (g !== G || !U.open) return; const m = arslanYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.mehter = g => mehterAc(g).then(r => { if (g !== G || !U.open) return; const m = mehterYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.kitapyangin = g => kitapAc(g).then(r => { if (g !== G || !U.open) return; const m = kitapYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
OYUN.cambaz = g => cambazAc(g).then(r => { if (g !== G || !U.open) return; const m = cambazYaz(g, r); setTimeout(() => U.open && toast(m, 5200), 150); });
for (const ad in ZANAAT) OYUN["tezgah-" + ad] = g => tezgahAc(g, ad).then(r => { if (g !== G || !U.open) return; const m = tezgahYaz(g, ad, r); setTimeout(() => U.open && toast(m, 5200), 150); });
oyunBagla((ad, bit) => {
  const oy = ad.startsWith("yil-") ? g => yillikAc(g, ad.slice(4)).then(r => { if (g !== G || !U.open) return; const m = yillikYaz(g, ad.slice(4), r); setTimeout(() => U.open && toast(m, 5200), 150); }) : OYUN[ad];
  if (!U.open || !oy) return bit(); const g0 = G, mesgul = U.busy; U.busy = true;
  oy(G).then(() => { if (G !== g0) return; U.busy = mesgul; if (!U.open) return; saveRealm(); renderAll(); bit(); });
});
masaBagla((tur, r) => { if (!G || !U.open) return; const s = hatiraKayit(G, tur, r); if (s) setTimeout(() => U.open && toast(s, 4200), hatOyun ? 500 : 5600); });   // sahnede önce olayın sözü okunur
let hatOyun = 0;
function hatiraModal() {
  modal(_t("Hatıra sandığı"), `<div class="pn">${hatiraHtml(G)}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm", "wide"); const kok = $("m-body"); hatiraCiz(G, kok);
  kok.querySelector(".htr").onclick = e => { const b = e.target.closest("[data-hatira]"); if (!b) return; e.stopPropagation(); if (b.classList.contains("kapali")) { sound("kilit"); return toast(_t("Bunu önce saltanatında yaşamalısın.")); }
    const g0 = G, mesgul = U.busy; U.busy = true; hatOyun = 1; closeModal(); hatiraOyna(G, b.dataset.hatira).then(() => { hatOyun = 0; if (G !== g0) return; U.busy = mesgul; if (!U.open) return; saveRealm(); renderAll(); hatiraModal(); }); };
}
kacisBagla(bit => {
  if (!U.open) return bit(); const g0 = G, mesgul = U.busy; U.busy = true;
  kacisAc().then(ok => { if (G !== g0) return; U.busy = mesgul; if (!U.open) return; const m = kacisYaz(G, ok); saveRealm(); renderAll(); if (m) setTimeout(() => U.open && toast(m, 5200), 150); bit(); });
});
delilBagla((id, bit) => { if (!U.open || !G) return bit(null); delilAc(G, id).then(bit); });
zehirBagla((sus, bit) => {
  if (!U.open) return bit(); const g0 = G, mesgul = U.busy; U.busy = true;
  zehirAc(G).then(r => { if (G !== g0) return; U.busy = mesgul; if (!U.open) return; const z = zehirYaz(G, r); saveRealm(); renderAll(); if (z.died || z.kurtuldu || !sus || !G.court.p[sus] || !G.court.p[sus].alive) return bit(z); showCourt(afterScene(G, sus), G, () => { saveRealm(); renderAll(); bit(z); }); });
});
topBagla((p, bit) => U.open ? topMasa(p, bit) : bit());
export function closeRealm() { odaKapat(); sulhKapat(); topKapat(); surekKapat(); mahyaKapat(); casusKapat(); sarnicKapat(); zehirKapat(); delilKapat(); kacisKapat(); tutulmaKapat(); harmanKapat(); kanatKapat(); dumenKapat(); lagimKapat(); narhKapat(); yanginKapat(); raporKapat(); fasilKapat(); meydanKapat(); kusatKapat(); savasKapat(); U.battle = null; haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat(); isleriKapat(); document.documentElement.classList.remove("saltanat");
  if (G && U.mode === "play") saveRealm();
  U.open = false; U.auto = false;
  el("realm").hidden = true;
  document.documentElement.classList.remove("realm-on");
  if (U.onClose) U.onClose();
}
export { hasRealmSave };
// Bekleyen işler kayda yazılamaz: oyundan çıkarken sadrazam karara bağlar, sonra kaydedilir
function isleriKapat() { if (!G || U.mode !== "play" || !G.court || G.over || U.busy || !(bekleyen(G).l.length + bekleyen(G).sira.length)) return; const r = hepsiniBirak(G, true); if (r && r.died) return; saveRealm(); }
window.addEventListener("pagehide", isleriKapat);
// Devlet yıkıldı ya da çöktü: Cihan kaydını sil, ana menüye dön (yeni oyun oradan başlar)
function endRealm() {
  closeModal();
  U.mode = "ended"; U.sel = null; U.target = null;
  try { localStorage.removeItem(REALM_KEY); } catch (e) {}
  closeRealm();
}

// Cülus (1.15): uzun metin yerine kısa duyurular; her biri tek cümle, haritada o yönü gösteren küçük bir çizim
function culusIntro() {
  sound("story");
  callout({ kind: "gold", kicker: _t("Tahta Çıkış"), title: _t("Artık padişahsın."), text: culusLine() });
  if (G.court && G.court.yolBedel) callout({ kind: "new", kicker: _t("Seçtiğin yol"), title: (YOLLAR[G.court.yol] || YOLLAR.sadakat).ad(), text: G.court.yolBedel });
  const reh = () => { if (!U.open || U.mode !== "play") return; if (calloutOpen() || !$("modal").hidden || courtActive()) return setTimeout(reh, 400); if (U.sek !== "bugun") sayfaAc("bugun"); startTutorial({ adimlar: SALTANAT(), kisi: "sokollu", ad: whoName(G, "sokollu") }); };
  setTimeout(reh, 500);   // cülus duyurusu kapanınca sadrazam üç yeri gösterir
}
// Cülus metni: tahta hangi yoldan çıkıldığını söyler
function culusLine() {
  const Y = {
    zehir: _t("Murad bir sabah uyanmadı; hekimler \"Allah'ın takdiri\" dedi. Divan seni tahta çağırdı."),
    yeniceri: _t("At Meydanı'nda kazanlar kalktı. Yeniçeriler Murad'ı bir köşke kapattı, seni tahta çıkardı."),
    sokollu: _t("Sokollu divanda tek bir cümle söyledi. Murad bir köşke kapatıldı; sen çağrıldın."),
    sadakat: _t("Ağabeyine sadık kaldın. Murad bir kış hastalığında öldü; ölüm döşeğinde devleti sana emanet etti."),
  };
  const y = G.court && G.court.yol;
  return _t("Baban Sultan Selim Aralık 1574'te vefat etti. Tarih bu kez başka türlü aktı. ") + (Y[y] || _t("Divan ve yeniçeriler Kütahya'da büyüyen şehzadeyi tahta çağırdı."));
}
function startPlay(fresh) {
  U.mode = "play"; U.sel = null; U.target = null; U.sek = "bugun"; U.ozet = "";
  document.documentElement.classList.add("saltanat");
  el("realm").classList.add("rw-palace"); el("rw-side").classList.remove("open");
  if (G.court) ensurePad(G);
  el("rw-ui").hidden = false;
  const cap = PROV[COUNTRIES[G.player].cap] || PROV[ownedBy(G, G.player)[0]];
  if (cap) cam.tx = [cap.x, cap.y, 1.0];
  renderAll();
  if (fresh) {
    const k = COUNTRIES[G.player], c = G.c[G.player];
    if (G.mode === "sehzade") culusIntro();
    else story(k.name, dateStr() + ". " + onu(k.title, c.ruler[0]) + c.ruler[0] + _t(" tahtta.\n\n") + (k.blurb || "") + _t("\n\nDevlet saraydan yönetilir. Bir daireye dokun: ordularını sefere gönder, şehirlerinde asker topla, donanmanı donat. Diğer devletlerle savaş, barış ve ittifak için Arz Odası'na git. Zaman kendiliğinden akar: her ay ordular yürür, donanmalar yelken açar. Soldaki panelden zamanı durdurabilir ya da hızlandırabilirsin."),
        G.player === "osm" && G.court ? [{ text: _t("Devam"), main: true, fn: () => showCourt(culusScene(), G, () => { renderAll(); saveRealm(); }) }] : null);
  }
  saveRealm();
}

// Tahtta kendi şehzaden mi oturuyor? Resimlerde onun yüzü çizilir; tahta oğlun ya da tarihteki bir padişah geçmişse genel padişah yüzü (sehzadeler.js)
padisahKim.sor = () => { if (!G || G.mode !== "sehzade") return null; const r = G.c.osm.ruler, ad = String(r[0]).split(" ").pop(); return r[1] === 1550 && SEHZADE[ad] ? { ad, yas: sultanAge(G) } : null; };
// ============================================================ cülus (şehzade yolu)
// Soru sorulmaz: sekiz yıl ve taht gecesi sinema gibi akar (gerilim.js), sonunda biat töreni, sonra saltanat.
function startMontage(o) {
  const name = o.name || _t("Şehzade"), traits = o.traits || {}, rels = o.rels || {}, yol = o.yol || "sadakat";
  U.mode = "montage"; el("rw-ui").hidden = true;
  const hazir = yolHazirlik(traits, rels, o.uyum || 0)[yol];
  buyut(traits, rels);   // sekiz yıl: en güçlü iki yanı daha çok büyür
  setG(newRealm("osm", { mode: "sehzade", rulerName: _t("Sultan ") + name }));
  G.court = newCourt(G, { traits, rels }); G.cag = o.cag || 0; if (o.kara) G.court.kara = o.kara; if (o.minya) G.court.minya = o.minya; if (o.sirlar) G.court.sirlar = o.sirlar; if (o.annS) G.court.annS = o.annS;
  G.c.osm.gold = Math.round(incomeBase(G, "osm") * 3);
  const M = U.montage = { t0: 0, tac: false };
  el("rw-battle").hidden = false;
  atlama({ yol }).then(() => {
    if (U.montage !== M) return;
    const b = yolBedeli(G, yol, hazir);
    Object.assign(G.court, { yol, culus: monthIdx(G), murad: b.murad, yolBedel: b.text });
    M.tac = true; M.t0 = performance.now(); sound("story");
  });
}
function drawMontage(ctx, w, h, u) {
  // Saadet Kapısı önünde biat: altın Bayram tahtı, sırayla etek öpen vezirler, saf tutmuş yeniçeriler
  drawCulus(ctx, w, h, u, G.c.osm.ruler[0], id => whoName(G, id));
  // başlık üstte, söz ve dokunma yazısı altta: ikisi de karanlık şeridin üstünde okunur, tahtı örtmez; sığmayan söz küçülür
  const serit = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(20,6,8,${a})`); g.addColorStop(1, `rgba(20,6,8,${b})`); ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0)); };
  serit(0, h * 0.3, 0.9, 0); serit(h, h * 0.72, 0.9, 0);
  const yaz = (soz, y, px, bic, aile, renk, a) => { if (a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = renk; ctx.font = `${bic} ${px}px ${aile}, Georgia, serif`; const en = ctx.measureText(soz).width; if (en > w * 0.92) ctx.font = `${bic} ${px * w * 0.92 / en}px ${aile}, Georgia, serif`; ctx.fillText(soz, w / 2, y); };
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.shadowColor = "rgba(10,2,4,.9)"; ctx.shadowBlur = 8;
  const a = u / 1.2, b1 = Math.min(w * 0.1, Math.max(26, h * 0.075)), y1 = Math.max(b1 * 1.25, h * 0.1);
  yaz(_t("Tahta Çıkış"), y1, b1, "600", "Cormorant Garamond", "#f4e2b0", a);
  yaz(G.c.osm.ruler[0] + _t(" · Aralık 1574"), y1 + Math.max(23, h * 0.05), Math.min(w * 0.05, Math.max(15, h * 0.035)), "italic", "Spectral", "#e8d2a0", a);
  yaz(_t("\"Padişahım, devletinle bin yaşa!\""), h - Math.max(46, h * 0.085), Math.min(w * 0.06, Math.max(17, h * 0.038)), "500", "Spectral", "#fbf0d8", u - 2.5);
  if (u > 4.5) yaz(_t("Devam etmek için dokun"), h - Math.max(18, h * 0.03), Math.max(13, h * 0.022), "italic", "Spectral", "#e8d2a0", 0.6 + 0.35 * Math.sin(u * 3));
  ctx.restore();
  if (u < 0.8) { ctx.fillStyle = `rgba(0,0,0,${1 - u / 0.8})`; ctx.fillRect(0, 0, w, h); }
}
function endMontage() {
  gerilimKapat(); depoBosalt(); U.montage = null; el("rw-battle").hidden = true;
  startPlay(true);
}
// ============================================================ döngü
// pencere açıkken sayfa resmi durur; ama hiç çizilmemiş yeni resim arkada kapkara kalmasın diye bir kez çizilir
const cizilir = c => $("modal").hidden || (c.width === 300 && c.height === 150);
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
    if (!U.montage.tac) return;   // gerilim.js kendi tuvalinde oynuyor
    const [ctx, w, h] = fit(el("rw-battle")); drawMontage(ctx, w, h, Math.max(0, (now - U.montage.t0) / 1000)); return;
  }
  if (U.battle) {
    const [ctx, w, h] = fit(el("rw-battle")), B = U.battle;
    // savaşın ortasında anlık karar (1.15): oyuncunun meydan savaşında an donar, iki kısa seçenek
    const don = B.b.kind === "land" && B.dec !== "done" && B.bt > 2.6 && battleSide(B.b); if (don && !B.dec) { B.dec = "wait"; battleChoice(B); }
    const bt = savasKare(B, now, ctx, w, h, don);
    if (B.b.kind === "siege" && bt > BATTLE_LEN.siege) nextBattle();
    return;
  }
  if (!G) return;
  if (U.mode === "play") {
    if (haritaAcik() || payitahtAcik() || ordugahAcik() || cihanAcik() || (kusamAcik() || menzilAcik())) { palaceTick(now); return ayBitti(now); }   // harita her yeri örter: arkadaki saray boşuna çizilmesin
    if (now - (U.sonCiz || 0) < (yavasKademe() ? 44 : 29) && sakin(now)) return ayBitti(now);   // kimse dokunmuyorsa saniyede 30 kare
    U.sonCiz = now;
    if (U.sek === "saray") { const dc = document.getElementById("sd-daire"), oda = dc && !odaOn() && cizilir(dc), sira = oda && yavasKademe() ? (U.cift = !U.cift) : null;   // yavaş telefonda saray ile oda sırayla çizilir
      if (sira !== true) { const [ctx, w, h] = fit(cv()); drawPalaceNow(ctx, w, h, t, now); } if (oda && sira !== false) { const [c2, w2, h2] = fit(dc); daireCiz(c2, w2, h2, t, dc.dataset.d, U.tepki && U.tepki.id === dc.dataset.d ? U.tepki : null, now, G); } return; }
    palaceTick(now);
    const hc = document.getElementById("sd-hero"); if (hc && U.sek === "bugun" && cizilir(hc) && G.court) { const [ctx, w, h] = fit(hc); sahneCiz(hc, ctx, w, h, t, G, { ac: odaAc, is: sahneIs, an: anOldu, akis: FLOW.on && !flowBlocked(), dk: U.anim ? GUN1 : saatDk() }); }
    const ic = document.getElementById("im-cv"); if (ic && U.sek === "imar" && cizilir(ic) && G.court) { const [ctx, w, h] = fit(ic); imarCiz(ic, ctx, w, h, t, G, act); }
    for (const [id, sk, fn] of [["tf-cv", "tophane", tophaneCiz], ["ot-cv", "otag", otagCiz], ["vk-cv", "vaka", vakaCiz], ["az-cv", "arz", arzCiz], ["kz-cv", "kazi", kaziCiz], ["kul-cv", "kul", kulCiz], ["esr-cv", "eser", eserCiz], ["tr-cv", "taraf", tarafCiz]]) { const k = U.sek === sk && document.getElementById(id); if (k && cizilir(k) && G.court) { const [ctx, w, h] = fit(k); fn(k, ctx, w, h, t, G, act); } }
    const vl = document.getElementById("vl-cv"); if (vl && U.sek === "eyalet" && cizilir(vl) && G.court) { const [ctx, w, h] = fit(vl); valiCiz(vl, ctx, w, h, t, G, act); }
    const tc = document.getElementById("ts-cv"); if (tc && U.sek === "tersane" && cizilir(tc) && G.court) { const [ctx, w, h] = fit(tc); tersaneCiz(tc, ctx, w, h, t, G, act); }
    const nd = document.getElementById("nd-cv"); if (nd && U.sek === "enderun" && cizilir(nd) && G.court) { const [ctx, w, h] = fit(nd); mektepCiz(nd, ctx, w, h, t, G, act); }
    const hs = document.getElementById("hs-cv"); if (hs && U.sek === "halk" && cizilir(hs) && G.court) { const [ctx, w, h] = fit(hs); halkCiz(hs, ctx, w, h, t, G, act); }
    const ey = document.getElementById("ey-cv"); if (ey && U.sek === "elci" && cizilir(ey) && G.court) { const [ctx, w, h] = fit(ey); elciCiz(ey, ctx, w, h, t, G, act); }
    const am = document.getElementById("am-cv"); if (am && U.sek === "ambar" && cizilir(am) && G.court) { const [ctx, w, h] = fit(am); ambarCiz(am, ctx, w, h, t, G, act); }
    const gz = document.getElementById("cz-cv"); if (gz && U.sek === "ist" && cizilir(gz) && G.court) { const [ctx, w, h] = fit(gz); gizliCiz(gz, ctx, w, h, t, G, act); }
    const kb = document.getElementById("kb-cv"); if (kb && U.sek === "divan" && cizilir(kb) && G.court) { const [ctx, w, h] = fit(kb); kubbeCiz(kb, ctx, w, h, t, G, act); }
    const kl = document.getElementById("kl-cv"); if (kl && U.sek === "ocak" && cizilir(kl) && G.court) { const [ctx, w, h] = fit(kl); kislaCiz(kl, ctx, w, h, t, G, act); }
    const il = document.getElementById("isl-cv"); if (il && U.sek === "isler" && cizilir(il) && G.court) { const [ctx, w, h] = fit(il); islerCiz(ctx, w, h, t, G); }
    const ks = document.getElementById("ks-cv"); if (ks && U.sek === "hazine" && cizilir(ks) && G.court) { const [ctx, w, h] = fit(ks); kasaCiz(ks, ctx, w, h, t, G, act); }
    const al = document.getElementById("al-cv"); if (al && U.sek === "harem" && cizilir(al) && G.court) { const [ctx, w, h] = fit(al); aileCiz(al, ctx, w, h, t, G, act); }
    ayBitti(now); return;
  }
  const [ctx, w, h] = fit(cv());
  if (cam.tx) { const [x, y, z] = cam.tx; cam.x += (x - cam.x) * 0.12; cam.y += (y - cam.y) * 0.12; cam.z += (z - cam.z) * 0.12; if (Math.abs(x - cam.x) < 1 && Math.abs(z - cam.z) < 0.005) cam.tx = null; }
  if (U.anim) { U.anim.k = Math.min(1, (now - U.anim.t0) / U.anim.dur); }
  drawWorld(ctx, w, h, G, { t, anim: U.anim, sel: U.sel, hover: U.hover, preview: U.preview, noLabels: false });
  if (U.anim && U.anim.k >= 1) { const a = U.anim; U.anim = null; afterAnim(a); }
}

// Padişahlık sahnesi: harita yerine saray. Ay geçişi gece-şafak olarak görünür.
function palaceTop() { if (yeniDuzen()) return 4; const tp = el("rw-top"), rl = el("realm"); return tp && rl && tp.offsetParent ? tp.getBoundingClientRect().bottom - rl.getBoundingClientRect().top + 4 : 6; }
// 0.91: sol yan panel; saray onun sağına sığar (dar ekranda panel altta durur)
function palaceLeft() { if (yeniDuzen()) return 0; const nv = el("rw-nav"), rl = el("realm"); if (!nv || !rl || !nv.offsetParent) return 0; const r = nv.getBoundingClientRect(); return r.height > r.width ? r.right - rl.getBoundingClientRect().left + 4 : 0; }
function palaceBadges() {
  const pl = G.player, me = G.c[pl], C = G.court, B = {};
  if (me.wars.length) B.selam = { t: "⚔", c: "#8a1c14", l: _t("Savaş") };
  if (income(G, pl) - upkeep(G, pl) < 0) B.hazine = { t: "!", l: _t("Hazine azalıyor") };
  if (C) {
    if (C.plot >= 45 || alivePashas(G).some(id => C.p[id].sad < 30)) B.divan = { t: "!", l: _t("Divan bekliyor") };
    if (canConvene(G) && G.court.adl.v < 40) B.adalet = { t: "!", c: "#b0802a", l: _t("Dava var") };
    if (C.disiplin < 35) B.ocak = { t: "!", l: _t("Ocak kızgın") };
    if (C.nizam < 25) B.hazine = { t: "!", l: _t("Düzen düşük") };
    if (C.pad && C.pad.work.some(w => w.stall)) B.hassa = { t: "!", l: _t("İş durdu") };
    if (C.pad && C.pad.yard.some(o => o.left <= 1)) B.tersane = { t: "⚓", c: "#2f6f8f", l: _t("Gemi hazır") };
    if (C.pad && C.pad.cruise) B.tersane = { t: "⛵", c: "#2f6f8f", l: _t("Donanma denizde") };
    if (C.pad && C.pad.sefer) B.selam = { t: "⚑", c: "#8a1c14", l: _t("Sefer") };
    if (C.harem && C.harem.huzur != null && C.harem.huzur < 30) B.harem = { t: "!", l: _t("Harem huzursuz") };
  }
  return B;
}
const yeniDuzen = () => document.documentElement.classList.contains("saltanat");
function palaceTick(now) {
  if (U.anim) U.anim.k = Math.min(1, (now - U.anim.t0) / U.anim.dur);
  if (!U.bdg || now - U.bdgT > 600) { U.bdg = palaceBadges(); U.bdgT = now; }
}
const ayBitti = now => { if (U.anim && U.anim.k >= 1) { const a = U.anim; U.anim = null; afterAnim(a); } };
function drawPalaceNow(ctx, w, h, t, now) {
  palaceTick(now);
  const pl = G.player, me = G.c[pl], L = playerLook(G);
  avluCiz(ctx, w, h, {
    t, k: U.anim ? U.anim.k : null, hover: U.hoverHall, badges: U.bdg, season: U.mv && U.anim && U.anim.k < 0.5 ? U.mv.eski : seasonOf(G.m).id, yuru: U.yuru,
    mevsimYeni: U.mv ? ({ kis: _t("Kış geldi"), bahar: _t("Bahar geldi"), yaz: _t("Yaz geldi"), guz: _t("Güz geldi") })[seasonOf(G.m).id] : "",
    savrul: U.mv && !azHareket() ? Math.min(1, Math.max(0, (now - U.mv.at - 900) / 800)) * Math.max(0, 1 - Math.max(0, now - U.mv.at - 6500) / 2500) : 0,
    war: me.wars.length > 0, men: armyTotal(G, pl), ships: fleetTotal(G, pl), gold: me.gold, nizam: G.court ? G.court.nizam : null,
    col: L.col, cult: L.cult, nightText: dateStr(), pad: palaceExtras(), dr: G.court ? daireState(G) : {}, sec: U.daire, dokunus: U.dokunus,
    an: G.court && !U.anim ? (c, tt, W, av) => avCiz(c, tt, G, W, av, !flowBlocked()) : null, soz: avSoz,
  });
  geceCiz(ctx, w, h, t, aksamIsigi(ctx, w, h) || 0);
  ayBitti(now);
}
// Sahneye: süren ve biten yapılar, kızaktaki gemiler, ordunun ve donanmanın terkibi
function palaceExtras() {
  const C = G.court, pl = G.player;
  const P = C && C.pad, mx = { yen: 0, sip: 0, top: 0, aza: 0 }, fx = { kad: 0, bas: 0, mav: 0, kal: 0 };
  let n = 0, fn = 0;
  for (const a of G.armies) if (a.o === pl && a.mix) { n += a.n; for (const k in mx) mx[k] += (a.mix[k] || 0) * a.n; }
  for (const f of G.fleets) if (f.o === pl && f.mix) { fn += f.n; for (const k in fx) fx[k] += (f.mix[k] || 0) * f.n; }
  for (const k in mx) mx[k] = n ? mx[k] / n : 0; for (const k in fx) fx[k] = fn ? fx[k] / fn : 0;
  const A = C && C.adl, M = C && C.mev;
  const crowd = !!(A && (A.title === "zalim" || A.k.reaya < 30)), veba = !!(M && M.iklim && M.iklim.id === "veba" && monthIdx(G) - M.iklim.at <= 2);
  return { crowd, veba, done: P ? P.done : {}, work: P ? P.work.map(w => ({ id: w.id, prog: w.prog, stall: !!w.stall })) : [], yard: P ? P.yard.filter(o => o.p === "istanbul").map(o => ({ id: o.id, k: 1 - o.left / o.tot })) : [], mix: mx, fmix: fx, winter: G.m >= 10 || G.m <= 2, sefer: !!(P && P.sefer), cruise: !!(P && P.cruise) };
}
// ---------- ordu: birlik sınıfları
const UCOL = { yen: "#e9e1cf", sip: "#c0392b", top: "#7a7f86", aza: "#a0784a" };
function unitMixHtml(a) {
  const m = a.mix, mul = armyMul(G, a), wint = G.m >= 10 || G.m <= 2;
  const rows = UNITS.map(u => `<span><small><i class="rw-ud" style="background:${UCOL[u.id]}"></i>${esc(u.n())}</small><b>${fmtN(Math.round(a.n * (m[u.id] || 0) / 100) * 100)}</b></span>`).join("");
  const bar = `<div class="rw-ubar">${UNITS.map(u => `<i style="width:${((m[u.id] || 0) * 100).toFixed(1)}%;background:${UCOL[u.id]}" title="${esc(u.n())}"></i>`).join("")}</div>`;
  const d = G.court.disiplin, dw = d >= 70 ? _t("talimli") : d >= 45 ? _t("idare eder") : d >= 28 ? _t("gevşek") : _t("zorba");
  return `<div class="rw-mix">${bar}${rows}<p class="rw-tip">${esc(_t("Savaş gücü"))}: <b>×${mul.toFixed(2)}</b> · ${esc(_t("Ocak disiplini"))}: <b>${esc(dw)}</b>${wint && m.sip > 0.15 ? "<br>" + esc(_t("Kış: tımarlı sipahilerin çoğu tımarına döndü, ordu zayıf.")) : ""}</p></div>`;
}
function recruitHtml(p) {
  const pl = G.player, me = G.c[pl];
  const rows = UNITS.map(u => {
    const lock = canRecruit(G, p, u.id), c1 = unitCost(G, u.id, 1000), c5 = unitCost(G, u.id, 5000);
    return `<div class="rw-urow" title="${esc(u.info())}"><span><i class="rw-ud" style="background:${UCOL[u.id]}"></i><b>${esc(u.n())}</b><small>${lock ? esc(lock) : esc(_t("güç")) + " " + u.w.toFixed(2) + " · " + c1 + esc(_t(" / bin kişi"))}</small></span>
      <button type="button" class="b s" data-rw="urec" data-arg="${p}:${u.id}:1000"${kapali(lock || (me.gold < c1 ? _t("Hazine yetmiyor.") : ""))}>+1.000</button><button type="button" class="b s" data-rw="urec" data-arg="${p}:${u.id}:5000"${kapali(lock || (me.gold < c5 ? _t("Hazine yetmiyor.") : ""))}>+5.000</button></div>`;
  }).join("");
  return `<div class="rw-urecs"><b>${esc(_t("Asker yaz"))}</b>${rows}</div>`;
}
// ---------- Büyük Sefer
function seferBox() {
  const P = ensurePad(G), S = P.sefer, me = G.c[G.player];
  if (S) {
    const alive = S.ids.map(id => G.armies.find(a => a.id === id)).filter(Boolean), n = alive.reduce((t, a) => t + a.n, 0), sg = G.siege[S.p];
    return `<div class="rw-sefer on"><b>⚑ ${esc(_t("Büyük Sefer"))}: ${esc(PROV[S.p].name)}</b><small>${esc(COUNTRIES[S.foe].short)} · ${monthIdx(G) - S.start} ${esc(_t("aydır seferde"))} · ${fmtN(n)} ${esc(_t("asker"))}${S.sultan ? " · " + esc(_t("Padişah ordunun başında")) : ""}</small>${ikmalHtml(G)}${sg && sg.by === G.player ? `<p>${esc(_t("Kuşatma"))} ${bar(sg.prog, "#c0392b")}</p>` : ""}</div>`;
  }
  const last = P.last ? `<small>${esc(_t("Son sefer"))}: ${esc(PROV[P.last.p].name)} · ${esc(P.last.ok ? _t("zafer") : _t("sonuçsuz"))}</small>` : "";
  if (!me.wars.length) return `<div class="rw-sefer"><b>${esc(_t("Büyük Sefer"))}</b><small>${esc(_t("Kimseyle savaşta değilsin. Sefer için önce Arz Odası'ndan savaş ilan etmelisin."))}</small>${last}<button type="button" class="b s" data-rw="rels">${esc(_t("Dış ilişkiler"))} ▸</button></div>`;
  return `<div class="rw-sefer"><b>${esc(_t("Büyük Sefer"))}</b><small class="rw-tip">${esc(_t("Ordularını tek bir hedefe topluca yürüt. Sefer bahşişi:"))} ${seferCost(G)}</small>${last}<button type="button" class="b s main" data-rw="sefer">${esc(_t("Sefer hazırla"))}${bedel(seferCost(G))}</button></div>`;
}
// Haritadaki düşman şehrine sefer açılabilir mi (savaş sürüyor, başka sefer yok, karadan yol var)
const seferAcilir = p => !ensurePad(G).sefer && atWar(G, G.player, G.owner[p]) && seferArmies(G).some(a => landPath(G, a.p, p, G.player));
function seferModal(p) {
  const me = G.c[G.player];
  if (!p) {
    const T = seferTargets(G);
    const rows = T.map(t => `<button type="button" class="pn-tg" data-rw="sefer" data-arg="${t.p}" style="--c:${COUNTRIES[t.foe].col}"><i></i><b>${esc(PROV[t.p].name)}</b><small>${esc(COUNTRIES[t.foe].short)}</small><span><em title="${esc(_t("konak"))}">🐎 ${t.d}</em><em title="${esc(_t("kale"))}">🏰 ${G.fort[t.p]}</em>${spyNet(G, t.foe) ? `<em class="spy" title="${esc(_t("casus haritası"))}">🗺</em>` : ""}</span></button>`).join("");
    const foes = [...new Set(T.map(t => t.foe))];
    const head = strip(stat("🎯", T.length, _t("Hedef şehir")) + stat("⚔", foes.length, _t("Düşman")) + stat("💰", seferCost(G), _t("Sefer bahşişi"))
      + `<p class="rw-tip">${esc(_t("Düşman şehirleri İstanbul'a yakınlığına göre sıralı. Kalesi güçlü şehir uzun kuşatma ister; topçu getir."))} ${esc(_t("O sarayda casus ağın güçlüyse (2. seviye) kale planları elindedir; kuşatma daha çabuk biter."))}</p>`);
    return modal(_t("Sefer: hedef"), `<div class="pn">${head}${rows ? `<div class="pn-tgs">${rows}</div>` : empty("🏰", _t("Karadan ulaşılabilecek düşman şehri yok."))}</div>`, [{ text: _t("Vazgeç") }], "", true), $("modal").classList.add("rwm");
  }
  const arm = seferArmies(G).map(a => { const path = landPath(G, a.p, p, G.player); return { a, d: path ? path.length : 99 }; }).filter(x => x.d < 99).sort((x, y) => x.d - y.d);
  const list = arm.map(({ a, d }) => `<label class="rw-chk pn-sa"><input type="checkbox" data-sa="${a.id}" data-n="${a.n}"${d <= 10 ? " checked" : ""}><b>${esc(PROV[a.p].name)}</b><span><em>⚔ ${kfmt(a.n)}</em><em title="${esc(_t("güç"))}">💪 ×${armyMul(G, a).toFixed(2)}</em><em title="${esc(_t("konak"))}">🐎 ${d}</em></span></label>`).join("");
  const tot0 = arm.filter(x => x.d <= 10).reduce((t, x) => t + x.a.n, 0), fort = G.fort[p], foe = G.owner[p];
  const can = me.gold >= seferCost(G);
  const head = strip(`<div class="pn-stat"><i>⚔</i><b id="sf-tot">${kfmt(tot0)}</b><small>${esc(_t("Seçilen asker"))}</small></div>` + stat("🏰", fort, _t("Kale")) + (foe && COUNTRIES[foe] ? stat("🚩", esc(COUNTRIES[foe].short), _t("Düşman")) : "") + stat("💰", seferCost(G), _t("Sefer bahşişi"))
    + `<p class="rw-tip">${esc(_t("Hangi ordular katılsın? Seçilenler hedefe yürür, moralleri yükselir; ocağa sefer bahşişi dağıtılır."))}</p>`);
  modal(_t("Büyük Sefer: ") + PROV[p].name, `<div class="pn">${head}<div class="rw-chks sf-arm">${list || empty("⚔", _t("Sefere çıkacak (3.000'den büyük, kendi toprağında) ordun yok."))}</div></div>
    <label class="rw-chk sultan"><input type="checkbox" id="sf-sultan"><b>${esc(_t("Padişah bizzat sefere çıksın"))}</b><span>${esc(_t("Askerin morali yükselir; ama başkentte padişah yokken düzen her ay biraz düşer."))}</span></label>`,
    [{ text: _t("Tuğları dik") + " (" + seferCost(G) + ")", main: true, disabled: !can || !list, reason: !list ? _t("Hedefe yürüyecek bir ordu yok.") : !can ? _t("Hazine yetmiyor.") : "", fn: () => {
      const ids = [...document.querySelectorAll("#m-body [data-sa]")].filter(x => x.checked).map(x => +x.dataset.sa), sul = !!($("sf-sultan") && $("sf-sultan").checked);
      const e = startSefer(G, p, ids, sul); closeModal(); if (e) { toast(e); sound("hit"); return; } sound("chime"); toast(_t("Tuğlar dikildi: sefer başladı.")); saveRealm(); renderAll(); haritaTazele(); } },
     { text: _t("Vazgeç"), small: true }], "", true);
  $("modal").classList.add("rwm");
  const box = document.querySelector("#m-body .sf-arm");
  if (box) box.addEventListener("change", () => { const n = [...box.querySelectorAll("[data-sa]")].filter(x => x.checked).reduce((t, x) => t + +x.dataset.n, 0); const o = $("sf-tot"); if (o) o.textContent = kfmt(n); });
}
// ---------- donanma: yaz seferi
function cruiseBox() {
  const P = ensurePad(G), Q = P.cruise;
  if (Q) return `<div class="rw-sefer on sea"><b>⛵ ${esc(_t("Donanma seferde"))}</b><small>${Q.f.n} ${esc(_t("gemi"))} · ${Q.left} ${esc(_t("ay kaldı"))} · ${esc(_t("ganimet"))} ${Q.loot} · ${esc(_t("esir gemi"))} ${Q.took} · ${esc(_t("kayıp"))} ${Q.lost}</small></div>`;
  const L = P.lastCruise ? `<small>${esc(_t("Son sefer"))}: ${esc(_t("ganimet"))} ${P.lastCruise.loot} · ${esc(_t("esir gemi"))} ${P.lastCruise.took} · ${esc(_t("kayıp"))} ${P.lastCruise.lost}</small>` : "";
  if (!cruiseSeason(G)) return `<div class="rw-sefer sea"><b>${esc(_t("Akdeniz seferi"))}</b><small>${esc(_t("Donanma Nisan ile Ağustos arasında denize çıkar; kışın limanda bekler."))}</small>${L}</div>`;
  const fl = cruiseFleets(G).map(f => `<button type="button" class="b s main" data-rw="cruise" data-arg="${f.id}">${esc(PROV[f.p].name)}: ${f.n} ${esc(_t("gemi"))}</button>`).join(" ");
  return `<div class="rw-sefer sea"><b>${esc(_t("Akdeniz seferi"))}</b><small class="rw-tip">${esc(_t("Üç ay sürer: tüccar gemisi ve ganimet; fırtına ve düşman donanması da çıkabilir. Kaptan Paşa'nın deniz becerisi önemlidir. Erzak:"))} ${cruiseCost(G)}</small><small class="rw-tip">${esc(_t("Donanma denizdeyken korsan tehdidi azalır; kazanılan her deniz savaşı korsanı daha da sindirir."))}</small><small>⏳ 3 · 💰 ${cruiseCost(G)}</small>${L}<div class="rw-acts">${fl || esc(_t("En az 20 gemilik, limanda bekleyen bir donanma gerekir."))}</div></div>`;
}
// ---------- donanma: gemi türleri ve tersane
const SCOL = { kad: "#8a5a32", bas: "#c8a24a", mav: "#6a4426", kal: "#3e5a74" };
function fleetMixHtml(f) {
  const m = f.mix || { kad: 1 };
  const bar = `<div class="rw-ubar">${SHIPS.map(s => `<i style="width:${((m[s.id] || 0) * 100).toFixed(1)}%;background:${SCOL[s.id]}"></i>`).join("")}</div>`;
  const rows = SHIPS.filter(s => (m[s.id] || 0) > 0.001).map(s => `<span><small><i class="rw-ud" style="background:${SCOL[s.id]}"></i>${esc(s.n())}</small><b>${Math.round(f.n * m[s.id])}</b></span>`).join("");
  return `<div class="rw-mix">${bar}${rows}<p class="rw-tip">${esc(_t("Deniz gücü"))}: <b>×${(fleetMul(G, f) * navMul(G, f)).toFixed(2)}</b>${govHtml(G, f)}${isYard(G, f.p) && !f.path ? ` · <button type="button" class="b s" data-rw="yard" data-arg="${f.p}">${esc(_t("Tersane"))}</button>` : ""}</p></div>`;
}
const SICON = { get kad() { return gemiIkon("kad"); }, get bas() { return gemiIkon("bas"); }, get mav() { return gemiIkon("mav"); }, get kal() { return gemiIkon("kal"); } };
function yardHtml(p) {
  const P = ensurePad(G), q = P.yard.filter(o => o.p === p), cap = slipways(G, p), me = G.c[G.player];
  const slots = Array.from({ length: cap }, (_, i) => { const o = q[i]; return o ? `<div class="pn-slip on" title="${o.left} ${esc(_t("ay kaldı"))}"><i>${SICON[o.id] || "⛵"}</i><b>${o.n}</b>${mbar((1 - o.left / o.tot) * 100, "#c8a24a")}<small>⏳ ${o.left}</small></div>` : `<div class="pn-slip"><i>▭</i><small>${esc(_t("boş kızak"))}</small></div>`; }).join("");
  const opts = SHIPS.map(s => {
    const lock = shipLock(G, s.id) || (q.length >= cap ? _t("Bütün kızaklar dolu.") : null), cost = shipOrderCost(G, p, s.id);
    return `<div class="pn-ship${lock ? " lock" : ""}" title="${esc(lock || s.info())}" style="--sc:${SCOL[s.id]}"><i>${SICON[s.id] || "⛵"}</i><b>${s.batch} ${esc(s.n())}</b><small>⏳ ${shipMonths(G, s.id)} ${esc(_t("ay"))}</small><button type="button" class="b s${lock ? "" : " main"}" data-rw="yorder" data-arg="${p}:${s.id}"${kapali(lock || (me.gold < cost ? _t("Hazine yetmiyor.") : ""))}>${lock ? "🔒" : esc(_t("Ismarla")) + bedel(cost)}</button></div>`;
  }).join("");
  return `<h4>🏗 ${esc(PROV[p].name)} <small>${q.length}/${cap}</small></h4><div class="pn-slips">${slots}</div><div class="pn-ships">${opts}</div>`;
}
function yardModal(p) {
  if (!G.court || !isYard(G, p)) return;
  modal(_t("Tersane"), `<p class="rw-tip">${esc(_t("Gemiler kızakta yapılır ve süresi dolunca limandaki donanmaya katılır. Fiyatlar bin altın, siparişte peşin ödenir."))}</p>${yardHtml(p)}`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
}
// ---------- Hassa Mimarları
const PJI = { selimiye: "🕌", kirkcesme: "🚰", darussifa: "⚕", tophane: "💥", kasimpasa: "⚓", yeniodalar: "⚔", harem: "🌙", yenicami: "🕌", selatin: "🕌" };
function hassaModal() {
  const P = ensurePad(G), me = G.c[G.player], A = archOf(G);
  const work = P.work.map(w => {
    const X = PROJ_BY[w.id], left = Math.max(0, w.mo - Math.round(w.prog * w.mo)), pct = Math.round(w.prog * 100);
    const st = w.stall ? `<small class="pn-bad">⛔ ${esc(w.why === "foe" ? _t("İş durdu: şehir düşman elinde.") : _t("İş durdu: hazine gündeliği ödeyemiyor."))}</small>`
      : `<small>⏳ ${left} ${esc(_t("ay kaldı"))} · ${esc(_t("kalan bedel"))}${bedel(Math.round(w.rest))}</small>`;
    return `<div class="pn-pj on">${ring(pct, w.stall ? "#d0574a" : "#c8a24a", PJI[X.id] || "🏛", "", { val: yuzde(pct) })}<div><b>${esc(X.n())}</b>${st}<small class="rw-tip">${esc(X.info())}</small></div></div>`;
  }).join("");
  const done = PROJ.filter(X => P.done[X.id] != null).map(X => `<div class="pn-pj done"><i>${PJI[X.id] || "🏛"}</i><div><b>${esc(X.n())}</b><small>✓ ${esc(monthName(P.done[X.id]))} ${Math.floor(P.done[X.id] / 12)}</small><small class="rw-tip">${esc(X.info())}</small></div></div>`).join("");
  const free = P.work.length < MAX_WORKS;
  const rest = PROJ.filter(X => P.done[X.id] == null && !P.work.some(w => w.id === X.id)).map(X => {
    const lock = projLock(G, X.id), cost = projCost(G, X.id), first = Math.round(cost * 0.3);
    return `<div class="pn-pj${lock ? " off" : ""}"><i>${PJI[X.id] || "🏛"}</i><div><b>${esc(X.n())}</b><span class="pn-pjm"><em>${esc(_t("toplam"))}${bedel(cost)}</em><em>${esc(_t("peşin"))}${bedel(first)}</em><em>⏳ ${Math.round(X.mo * A.mul)} ${esc(_t("ay"))}</em></span><small>${esc(X.info())}</small>${lock ? `<small class="pn-lock">🔒 ${esc(lock)}</small>` : ""}</div><button type="button" class="pn-ib${lock ? "" : " main"}" data-rw="proj" data-arg="${X.id}"${kapali(lock || (!free ? _t("Aynı anda en çok iki büyük yapı yürür.") : me.gold < first ? _t("Hazine yetmiyor.") : "")) || ` title="${esc(_t("Temel at"))}"`}>🧱<span>${esc(_t("Temel at"))}</span></button></div>`;
  }).join("");
  const head = strip(stat("👷", esc(A.n()), _t("Mimarbaşı"), "", A.d()) + stat("🏗", `${P.work.length}/${MAX_WORKS}`, _t("Süren iş")) + stat("✓", Object.keys(P.done).length, _t("Biten eser")) + stat("💰", fmtN(me.gold), _t("Hazine"))
    + `<p class="rw-tip">${esc(_t("Aynı anda en çok iki büyük yapı yürür. Temelde bedelin üçte biri, kalanı her ay taksitle ödenir; hazine boşsa iş durur."))}</p>`);
  modal(_t("Hassa Mimarları"), `<div class="pn">${head}${hub("hassa", [
    ...!work && rest ? [] : [{ id: "is", icon: "🏗", label: _t("Süren işler"), badge: P.work.length || "", html: work || empty("🏗", _t("Şu an yürüyen bir yapı yok. Büyük yapılar sekmesinden temel at.")) }],
    { id: "yap", icon: "🏛", label: _t("Büyük yapılar"), html: rest ? `<div class="pn-pjs">${rest}</div>` : empty("🏛", _t("Yapılacak büyük eser kalmadı.")) },
    { id: "bit", icon: "✓", label: _t("Biten eserler"), badge: Object.keys(P.done).length || "", html: done ? `<div class="pn-pjs">${done}</div>` : empty("✓", _t("Henüz bitmiş bir büyük eser yok.")) },
    { id: "def", icon: "📒", label: _t("İmar defteri"), html: imarDefter() }])}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm"); ogutKoy(G, _t("Hassa Mimarları"));
}
const IMAD = { cami: () => _t("Cami"), imaret: () => _t("İmaret"), kervansaray: () => isEN ? "Inn" : "Han", bedesten: () => _t("Bedesten"), kopru: () => _t("Köprü") };
// her şehirde hangi yapılar var: tek bakışta, şehre tıklayınca inşa paneli açılır
function imarDefter() {
  const B = G.court.bld || {}, pl = G.player;
  const head = `<div class="rw-imt h"><b></b>${BUILDINGS.map(x => `<span title="${esc(x.name)}"><i>${BI[x.id] || "■"}</i><small>${esc(IMAD[x.id] ? IMAD[x.id]() : x.name)}</small></span>`).join("")}</div>`;
  const rows = ownedBy(G, pl).sort((a, b) => PROV[b].inc - PROV[a].inc).map(p => {
    const h = B[p] || {}, n = BUILDINGS.filter(x => h[x.id]).length;
    return `<button type="button" class="rw-imt" data-rwpv="${p}"><b>${esc(PROV[p].name)} <small>${n}</small></b>${BUILDINGS.map(x => `<span class="${h[x.id] ? "y" : ""}">${h[x.id] ? "■" : (x.port && !GEO.isPort[p] ? "" : "·")}</span>`).join("")}</button>`;
  }).join("");
  return `<p class="pn-not ince">${esc(_t("■ yapı var, · yapı yok. Şehre dokun: inşa paneli açılır."))}</p><div class="rw-imts">${head}${rows}</div>`;
}
// paşanın ölüm sebebi kayıtta Türkçe kod olarak durur; ekranda çevrilir
const causeWord = c => ({ "şehit": _t("şehit"), "yaşlılık": _t("yaşlılık"), "idam": _t("idam"), "firar": _t("firar"), "sürgün": _t("sürgün") })[c] || c || "";
function clickPalace(sx, sy) {
  if (U.busy) return;
  const bk = bekciDokun(sx, sy, G); if (bk) { sound(bk.kazanc ? "chime" : "tap"); if (bk.kazanc) { toast(_t("Uyanık hünkâr: Düzen +1")); renderAll(); saveRealm(); } return; }
  if (G.court && avTut(G, ...avluIci(sx, sy), avOldu)) return;
  const D = hallAt(sx, sy); if (!D) return; if (U.daire === D.id) return openHall(D); U.daire = D.id; U.dokunus = { id: D.id, t: performance.now() }; sound("click"); renderSayfa();
}
function openHall(H) {
  if (!sayfaSes(H.id)) sound("click");
  const needCourt = ["court", "halk", "harem", "ocak", "mevsim", "elci", "ist", "finance", "hassa"];
  if (!G.court && needCourt.includes(H.act)) { toast(_t("Bu daire yalnızca Osmanlı sarayında açılır.")); return; }
  if (H.act === "harem" && !G.court.sehzade) { toast(_t("Harem kapıları bu saltanatta kapalı.")); return; }
  if (H.lock && G.court) { openDaire(G, H.id, { onChange: () => { U.bdg = null; renderTop(); } }); return; }
  if (H.lock) { modal(H.n(), H.i() + "\n\n" + _t("Bu daire henüz kurulmadı; kapısı mühürlü. İleride açılacak."), [{ text: _t("Tamam"), main: true }]); return; }
  if (!G.court && (H.act === "hasoda" || H.act === "imar")) { toast(_t("Bu daire yalnızca Osmanlı sarayında açılır.")); return; }
  act(H.act);
}
function closeSide() { U.sel = null; el("rw-side").classList.remove("open"); }

// ============================================================ tur akışı
// Sarayın aylık işleyişi: bütün alt sistemler sırayla
// Her sahne hangi alt sistemden geldiğini taşır (e.src); sadelik.js sıradan işleri buna göre sadrazama bırakır
davaBagla(davaAc);
const ISLER = { menzil: menzilAy, cihan: cihanAy, kusam: kusamAy, taraf: tarafMonth, ikna: iknaMonth, golge: golgeMonth, vekil: vekilMonth, sarnic: sarnicMonth, court: courtMonth, iz: izMonth, adalet: adaletMonth, harem: haremMonth, kizlar: kizlarMonth, ocak: ocakMonth, mevsim: mevsimMonth, elci: elciMonth, ist: istMonth, sifre: sifreMonth, padisah: padisahMonth, enderun: enderunMonth, makam: makamMonth, ahval: ahvalMonth, vazife: vazifeMonth, gun: gunMonth, tabi: tabiMonth, seyir: seyirMonth, celali: celaliMonth, imar: imarMonth, kaos: kaosMonth, uzak: uzakMonth, kazi: kaziMonth, kul: kulMonth, daire: daireMonth, kanun: kanunMonth, meclis: meclisMonth, salt: saltMonth, saray: sarayMonth, harp: harpMonth, eyalet: eyaletMonth, ahd: ahdMonth, kriz: krizMonth, ikmal: ikmalMonth, donanma: donanmaMonth, yoklama: yoklamaMonth, ilim: ilimMonth, karne: karneMonth, hafiza: hafizaMonth, toren: torenMonth, baski: baskiMonth, devran: devranMonth, harita88: harita88Ay, payitaht: payitahtAy, ordugah: ordugahAy, yatak: yatakAy };
// Bir ayda beşten çok sahne üst üste binmez (2.34): fazlası gelecek ayın önüne alınır. Yeni padişah gelirse eski bekleyenler düşer.
const BEKLE = new WeakMap();
function ayBol(g, res) {
  const B = BEKLE.get(g), q = B && B.c === (g.court && g.court.culus) ? B.q : []; let n = res.events.filter(e => e.court).length;
  while (q.length && n < 4) { res.events.push(q.shift()); n++; }
  for (let i = res.events.length - 1; i >= 0 && n > 5; i--) if (res.events[i].court && res.events[i].src) { q.push(res.events.splice(i, 1)[0]); n--; }
  if (g.court) BEKLE.set(g, { c: g.court.culus, q });
}
function ayIsle(g, res) {
  for (const k in ISLER) { ISLER[k](g, res); for (const e of res.events) if (e.court && !e.src) e.src = k; }
  gelenekIsle(g, res); cagAy(g, res); yarAy(g, res); defterAy(g, res); for (const e of res.events) if (e.court) yuzle(g, e.court); tazele(g, res);
  ayBol(g, res);
  if (g.court && g.court.nizam != null) g.court.nizam = clamp(g.court.nizam, 0, 100); if (g.c.osm.pres < -100) g.c.osm.pres = -100;
}
function nextMonth() {
  if (U.busy || U.mode !== "play") return;
  if (G.over) return reignEnd();
  if (G.court && yildizVar(G)) return yildizGoster();
  if (G.court) { const r = bekleyenYaslan(G); if (r && r.died) return reignEnd(); }
  U.busy = true; U.target = null; U.preview = null; setHint("");
  sound("page");
  U.snap = snapshot();
  const mv0 = seasonOf(G.m);
  const res = endMonth(G), mb = meydanUygun(G, res, monthIdx(G));
  if (!mb) {
    const kb = kusatUygun(G), g1 = G; if (!kb) return ayDevam(res, mv0); G.court.meydan = monthIdx(G); if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat();
    return kusatAc(kb).then(r => { if (G !== g1 || !U.open) return; if (r) kusatYaz(G, kb, r); ayDevam(res, mv0); });
  }
  // büyük kara savaşı: sonuç divana yansımadan önce oyuncu meydana inebilir
  let I; try { I = meydanBilgi(G, mb); } catch (e) { console.error(e); return ayDevam(res, mv0); }   // meydan kurulamazsa ay yine döner
  const g0 = G; G.court.meydan = monthIdx(G); if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat();   // savaş kendi sahnesinde; iki 3B sahne aynı anda açık kalmaz
  meydanAc(I).then(r => { if (G !== g0 || !U.open) return; if (r) (I.deniz ? denizYaz : savasYaz)(G, mb, I.s, r); if (r && r.para) G.c[G.player].gold -= r.para; if (r && r.gan) G.c[G.player].gold += r.gan; ayDevam(res, mv0); });
}
function ayDevam(res, mv0) {
  if (G.court) ayIsle(G, res);
  U.res = res;
  U.anim = { t0: performance.now(), dur: haritaAcik() ? 2600 : U.auto || azHareket() || U.sek !== "saray" ? 600 : seasonOf(G.m).id !== mv0.id ? 2300 : 1600, k: 0, moves: res.moves, battles: res.battles, conquests: res.conquests };
  const benim = (tur, id) => (tur === "army" ? G.armies : G.fleets).some(x => x.id === id && x.o === G.player);
  U.sonAy = { g: G, ad: `${MONTHS_TR[U.snap.m]} ${U.snap.y}`, moves: res.moves, battles: res.battles, conquests: res.conquests };   // cihan haritası geçen ayı buradan oynatır
  haritaAy(U.sonAy);
  U.yuru = { ordu: res.moves.some(m => m.kind === "army" && benim("army", m.id)), donanma: res.moves.some(m => m.kind === "fleet" && benim("fleet", m.id)), fetih: res.conquests.some(c => c.to === G.player) };
  U.mv = seasonOf(G.m).id !== mv0.id ? { eski: mv0.id, at: performance.now() } : null;
  renderTop();
}
function afterAnim(a) {
  const res = U.res;
  // oyuncunun savaşları ve büyük tarihî savaşlar sahnelenir
  const me = G.player;
  U.battleQ = [];
  for (const b of res.battles) if (!b.oynandi && (b.A.o === me || b.B.o === me || b.league || b.armada)) U.battleQ.push(b);
  for (const c of res.conquests) if (c.to === me || c.from === me) {
    U.battleQ.push({ kind: "siege", p: c.p, from: c.from, to: c.to, lost: c.from === me });
    toast((c.to === me ? _t("Fetih: ") : _t("Kayıp: ")) + PROV[c.p].name + (c.to === me && c.loot ? " (+" + c.loot + _t(" bin altın ganimet)") : ""));
  }
  if (U.battleQ.length && U.auto && res.battles.some(b => b.A.o === me || b.B.o === me)) U.auto = false;
  nextBattle();
  void a;
}
// Anlık karar: sonuç belli olmaya başlarken kumandan sorar. Seçim ordunun son hâlini değiştirir.
const battleSide = b => !G ? null : b.A && b.A.o === G.player ? "A" : b.B && b.B.o === G.player ? "B" : null;
function battleChoice(B) {
  const b = B.b, me = battleSide(b), won = b.win === me, ids = b.ids || { A: [], B: [] };
  const mine = (ids[me] || []).map(id => G.armies.find(a => a.id === id)).filter(Boolean);
  const foe = (ids[me === "A" ? "B" : "A"] || []).map(id => G.armies.find(a => a.id === id)).filter(Boolean);
  const k = G.c[G.player];
  const opts = won ? [
    { t: _t("🐎 Kaçanı kovala"), fn: () => { for (const a of foe) a.n = Math.round(a.n * 0.78); if (Math.random() < 0.2) { for (const a of mine) a.n = Math.round(a.n * 0.92); return [_t("Pusu!"), yuzde("−8")]; } k.pres += 2; return [_t("Düşman dağıldı"), "👑 +2"]; } },
    { t: _t("🛡 Mevziyi tut"), fn: () => { for (const a of mine) a.mor = Math.min(1, a.mor + 0.12); return [_t("Ordu dinlendi"), "💪 " + yuzde("+12")]; } },
  ] : [
    { t: _t("🚩 Düzenli geri çekil"), fn: () => { for (const a of mine) a.n = Math.round(a.n * 1.1); return [_t("Saflar bozulmadı"), yuzde("+10")]; } },
    { t: _t("⚔ Son hücum"), fn: () => { if (Math.random() < 0.35) { for (const a of foe) a.n = Math.round(a.n * 0.8); k.pres += 3; return [_t("Düşman sarsıldı"), "👑 +3"]; } for (const a of mine) a.n = Math.round(a.n * 0.85); return [_t("Hücum kırıldı"), yuzde("−15")]; } },
  ];
  let d = document.getElementById("rw-bdec");
  if (!d) { d = document.createElement("div"); d.id = "rw-bdec"; el("realm").appendChild(d); }
  d.innerHTML = `<p>${esc(won ? _t("Düşman saflarında gedik açıldı!") : _t("Sağ kol çöküyor!"))}</p><div>${opts.map((o, i) => `<button type="button" class="b${i === 0 ? " main" : ""}" data-bd="${i}">${esc(o.t)}</button>`).join("")}</div>`;
  d.hidden = false; sfx(won ? "yuksel" : "dus");
  d.onclick = e => {
    const x = e.target.closest("[data-bd]"); if (!x) return;
    const [msg, num] = opts[+x.dataset.bd].fn();
    d.innerHTML = `<p class="bd-res">${esc(msg)} <b>${esc(num)}</b></p>`;
    B.dec = "done"; setTimeout(() => { d.hidden = true; }, 1600);
  };
}
// dokununca sona atlar, sonda dokununca sıradakine geçer
function savasGec() {
  const B = U.battle; if (!B || B.dec === "wait") return; const L = BATTLE_LEN[B.b.kind] || 6; if (B.bt < L - 0.5) { B.bt = L - 0.4; B.dur = false; } else nextBattle();
}
function nextBattle() {
  { const d = document.getElementById("rw-bdec"); if (d) d.hidden = true; }
  if (U.battle && U.battle.b && G) {   // biten savaşın sonucu kulaktan: kös ve zurna ya da bozgun
    const b0 = U.battle.b, pl = G.player, mine = b0.A && b0.A.o === pl ? "A" : b0.B && b0.B.o === pl ? "B" : null;
    if (mine && b0.win) sfx(b0.win === mine ? "zafer" : "bozgun");
  }
  const b = U.battleQ.shift();
  if (b) { if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat(); U.battle = savasAc(el("rw-battle"), b, G ? G.m : 5, savasGec); el("rw-battle").hidden = false; sound(b.kind === "naval" ? "clang" : b.kind === "siege" ? "chime" : "hit"); return; }
  U.battle = null; savasKapat(); el("rw-battle").hidden = true;
  processEvents();
}
function processEvents() {
  const res = U.res, q = [], sah = [], hab = [];
  if (G.court) for (const c of res.conquests || []) if (c.from === G.player && c.to !== G.player) sah.push({ s: kayipScene(G, PROV[c.p].name, c.to), k: "kayip" });
  for (const e of res.events) {
    if (e.quiet) continue;
    if (e.court) sah.push({ s: e.court, k: e.src }); else if (e.ask) q.push({ ev: e }); else hab.push("📜 " + e.t);   // karar istemeyen tarih olayı tek satırlık haberdir
  }
  if (G.court) { const r = aylikIsler(G, sah); hab.unshift(...r.haber); if ((r.son && r.son.died) || (res.tzSon && res.tzSon.died)) return reignEnd(); }
  for (const x of res.satir || []) hab.push("📜 " + x);   // "her yıl böyle olsun" denen işler sessizce değil, tek satırla yürür
  for (const x of hab.slice(0, 2)) toast(x, 3400);
  for (const a of res.asks) q.push({ ask: a });
  U.evQ = q;
  for (const f of res.falls) if (f.c === G.player) { q.unshift({ over: true }); }
  nextEvent();
}
function nextEvent() {
  const it = U.evQ && U.evQ.shift();
  if (!it) { finishTurn(); return; }
  if (U.auto && (it.ask || (it.ev && (it.ev.ask || it.ev.war || it.ev.ruler)))) U.auto = false;
  if (it.over) { story(_t("Devletin yıkıldı"), _t("Son şehrin de düştü. ") + COUNTRIES[G.player].name + _t(" tarih sahnesinden çekildi.\n\nAna menüden yeni bir oyuna başlayabilirsin."), [{ text: _t("Ana menüye dön"), main: true, fn: endRealm }]); return; }
  if (it.ev && it.ev.court) { if (U.auto) U.auto = false; return showCourt(it.ev.court, G, r => { if (r && r.died) return reignEnd(); if (G.court.collapsed) U.evQ = []; renderAll(); saveRealm(); setTimeout(nextEvent, 150); }); }
  if (it.ev) return eventModal(it.ev);
  return askModal(it.ask);
}
// Taht odasındaki eşyaya ve bekleyene dokunma
// payitahtta bir yapının içine girilince açılan oda
const GIRIS = { saray: "saray", kisla: "ordugah", talimhane: "ordugah", ahir: "kusam:ahir", demirhane: "kusam:silah", tophane: "ordugah", sifahane: "ordugah:sifa", medrese: "enderun", carsi: "finance", ambar: "mevsim", ev: "halk", sur: "harita" };
const odaAc = id => { if (U.busy) return; if (id === "taht") return act("hasoda"); if (id === "harem" && G.court.sehzade) return act("s-harem"); act(id); };
// Has Oda'nın anları (2.13.0): dokunulan küçük olay; sonuncusunda kutlama
function anOldu(ilk, hep) {
  saveRealm(); renderUst(); muhurla(); if (!ilk) return;
  if (hep) { sound("nareke"); logEv(G, _t("Has Oda'nın bütün anlarını yaşadın.")); toast(_t`Has Oda'nın ${AN_SAY} anı tamam! Şan +8, altın +${anOdul(G)}`, 5200); } else toast(_t`Yeni an: ${anSay(G)}/${AN_SAY}`);
}
function avOldu(ilk, hep) {
  saveRealm(); renderUst(); muhurla(); if (!ilk) return;
  if (hep) { sound("nareke"); logEv(G, _t("Sarayın avlularındaki bütün anları yaşadın.")); toast(_t`Avluların ${AV_SAY} anı tamam! Şan +8, altın +${avOdul(G)}`, 5200); } else toast(_t`Avluda yeni an: ${avSay(G)}/${AV_SAY}`);
}
function evOldu(ilk, hep) {
  saveRealm(); renderUst(); muhurla(); if (!ilk) return;
  if (hep) { sound("nareke"); logEv(G, _t("Aile odasındaki bütün anları yaşadın.")); toast(_t`Aile odasının ${EV_SAY} anı tamam! Ev şenlendi, altın +${evOdul(G)}`, 5200); } else toast(_t`Ailede yeni an: ${evSay(G)}/${EV_SAY}`);
}
function anlarModal() {
  modal(_t("Sarayın anları"), `<div class="pn">${hub("anlar", [{ id: "oda", icon: "👑", label: _t("Has Oda"), badge: `${anSay(G)}/${AN_SAY}`, html: anlarHtml(G) }, { id: "avlu", icon: "🏛", label: _t("Avlular"), badge: `${avSay(G)}/${AV_SAY}`, html: avlarHtml(G, av => AVLU.find(a => a.id === av).ad()) }, { id: "ev", icon: "🏠", label: _t("Aile"), badge: `${evSay(G)}/${EV_SAY}`, html: evlerHtml(G) }])}</div>`, [{ text: _t("Kapat"), main: true }], "", true); $("modal").classList.add("rwm"); anlarCiz($("modal"), G); avlarCiz($("modal"), G, avluResim); evlerCiz($("modal"), G);
}
function sahneIs(k, yanki) {
  if (U.busy || courtActive() || U.sek !== "bugun" || !$("modal").hidden) return;
  if (yanki) { const a = olc(G), m = yankiAl(G); if (m) { etkiGoster(a, olc(G)); toast(m, 4600); saveRealm(); renderAll(); } return; }
  const i = bekleyen(G).l.indexOf(k); if (i >= 0) huzuraAl(i);
}
function huzuraAl(i) {
  if (U.busy || courtActive()) return; const it = isAl(G, i); if (!it) return renderSayfa();
  if (!$("modal").hidden) closeModal();
  let once = null, sec = null;
  if (it.s.film) U.busy = true;   // ara sahne oynarken zaman ve öteki düğmeler bekler
  filmOynat(it.s.film, G, it.s).then(() => { if (it.s.film) U.busy = false; if (!U.open) return;
  showCourt(it.s, G, r => { if (sec && sec.film) filmOynat(sec.film, G, it.s); if (once && it.y && !(r && r.died) && !it.s.dead && !it.s.rescue) yankiKur(G, it.s.t, kararPuan(once, olc(G))); if ((r && r.died) || (G.court.collapsed && !G.over)) return reignEnd(); saveRealm(); renderAll(); }, (s, c) => { kararAni(G, it, s, c); once = olc(G); sec = c; }); });
}
function finishTurn() {
  U.busy = false;
  saveRealm(); renderAll();
  if (G.court && G.court.collapsed && !G.over) { U.auto = false; return reignEnd(); }   // 1.17: çöküş gerçek bir sondur; padişah hal' edilmiştir
  if (G.y === 1600 && G.m === 11 && !G.endShown) { G.endShown = true; endSummary(); return; }
  checkNisan();
  if (U.snap) {
    U.lastReport = { sn: U.snap, res: U.res };
    if (!U.auto && reportWorth(U.snap)) { U.ozet = ozetSatiri(U.snap); }
    else U.ozet = "";
  }
  const yr = G.court && yilHazir(G); const fs = yr && fasilHazir(G); if (yr && !U.auto) { const g0 = G; raporAc(G, yr).then(() => { if (!fs || G !== g0 || !U.open || U.mode !== "play") return; saveRealm(); fasilAc(fs).then(r => { if (r === "cik" && G === g0 && U.open) menuAct("exit"); }); }); }   // yıl başında tek ekranlık rapor
  if (G.court && yildizVar(G)) { U.auto = false; if ($("modal").hidden) elCekilince(() => U.open && U.mode === "play" && G && G.court && U.sek !== "bugun" && yildizVar(G) && $("modal").hidden && !courtActive(), () => sayfaAc("bugun")); }
  renderSayfa();
  if (U.auto) setTimeout(() => { if (U.auto && !U.busy && U.open && U.mode === "play") nextMonth(); }, 700);
}
function eventModal(e) {
  const pl = G.player, n = COUNTRIES;
  if (e.ask === "war") {
    const foe = e.war[1];
    return story(e.t, e.x + _t("\n\nTarih bu yolu yazdı. Ama karar senin."), [
      { text: _t("Savaşa gir (") + devlet(n[foe].short) + ")", main: true, fn: () => { tarihAni(G, { i: "⚔", t: e.t, a: _t("Savaşa gir"), b: _t("Barışı koru") }, () => applyEvent(G, e, e.idx, "no")); applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      { text: _t("Barışı koru"), fn: () => { tarihAni(G, { i: "⚔", t: e.t, a: _t("Barışı koru"), b: _t("Savaşa gir") }, () => applyEvent(G, e, e.idx, "yes")); applyEvent(G, e, e.idx, "no"); doneEv(); } }]);
  }
  if (e.ask === "peace") {
    const other = e.peace[0] === pl ? e.peace[1] : e.peace[0];
    return story(e.t, bas(devlet(n[other].name)) + _t(" barış istiyor.\n\n") + e.x, [
      { text: _t("Barışı kabul et"), main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      { text: _t("Savaş sürsün"), fn: () => doneEv() }]);
  }
  if (e.ask === "annex") {
    return story(e.t, e.x, [{ text: pl === "isp" ? _t("Portekiz tacını al") : _t("Direneceğiz"), main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      ...(pl === "isp" ? [{ text: _t("Vazgeç"), fn: () => doneEv() }] : [])]);
  }
  if (e.ask === "league") {
    return story(e.t, e.x + _t("\n\nPapa seni de bu ittifaka çağırıyor."), [
      { text: _t("Kutsal İttifak'a katıl"), main: true, fn: () => { applyEvent(G, e, e.idx, "yes"); doneEv(); } },
      { text: _t("Uzak dur"), fn: () => doneEv() }]);
  }
  return story(e.t, e.x, [{ text: _t("Devam"), main: true, fn: () => doneEv() }]);
}
function doneEv() { closeModal(); renderAll(); setTimeout(nextEvent, 150); }
function askModal(a) {
  const n = COUNTRIES;
  if (a.kind === "call") {
    return story(_t("Müttefikin yardım istiyor"), _t`${bas(devlet(n[a.enemy].name))}, müttefikin ${ek(devlet(n[a.ally].name), "e")} savaş açtı. Elçisi senden yardım bekliyor.`, [
      { text: _t("Savaşa katıl"), main: true, fn: () => { answerCall(G, true, a.ally, a.enemy); doneEv(); } },
      { text: _t("Reddet (ittifak bozulur)"), fn: () => { answerCall(G, false, a.ally, a.enemy); doneEv(); } }]);
  }
  if (a.kind === "peaceOffer") {
    if (!atWar(G, G.player, a.from)) return doneEv();
    if (G.court && G.court.sehzade) return story(bas(devlet(n[a.from].short)) + _t(" barış istiyor"), _t`${devlet(n[a.from].name)} elçisi kapıda. Savaş onları yordu.`, [
      { text: "⚖ " + _t("Pazarlığa otur"), main: true, fn: () => sulhMasa(a.from, true, doneEv) },
      { text: _t("Savaş sürsün"), fn: () => doneEv() }]);
    const tr = a.tribute && G.c[a.from].gold > 30 ? Math.round(G.c[a.from].gold * 0.3) : 0;
    return story(bas(devlet(n[a.from].short)) + _t(" barış istiyor"), _t`${devlet(n[a.from].name)} elçisi huzurunda. Savaş onlar için kötü gidiyor; barış istiyorlar.` + (tr ? _t(" Barış için ") + tr + _t(" bin altın tazminat öneriyorlar.") : "") + _t("\n\nBarışta ele geçirdiğin şehirler sende kalır."), [
      { text: _t("Barışı kabul et"), main: true, fn: () => { makePeace(G, G.player, a.from); if (tr) { G.c[a.from].gold -= tr; G.c[G.player].gold += tr; } doneEv(); } },
      { text: _t("Savaş sürsün"), fn: () => doneEv() }]);
  }
  doneEv();
}
function endSummary() {
  const s = G.stats, k = COUNTRIES[G.player];
  const nz = G.court ? G.court.nizam : null;
  const verdict = nz == null ? "" : nz >= 70 ? _t("DEVLETİ KURTARDIN. Tarihin 'gerileme' dediği yıllarda Osmanlı senin elinde yeniden toparlandı. Düzen: ") + Math.round(nz) + ".\n\n" : nz >= 45 ? _t("Devleti ayakta tuttun. Fırtına dinmedi ama gemi batmadı. Düzen: ") + Math.round(nz) + ".\n\n" : _t("Devlet çöküşün eşiğinde. Önünde zor yıllar var. Düzen: ") + Math.round(nz) + ".\n\n";
  story(_t("1600: Bir asrın sonu"), verdict + _t`${k.name} yeni yüzyıla girdi.\n\nKazanılan meydan savaşı: ${s.won}\nKaybedilen: ${s.lost}\nDeniz zaferi: ${s.navWon}\nFethedilen şehir: ${s.taken}\nKaybedilen şehir: ${s.lostP}\nŞehir sayısı: ${ownedBy(G, G.player).length}\nŞan: ${Math.round(G.c[G.player].pres)}\n\nSaltanatın sürüyor. Senden sonra da hanedanın sürecek.`, [{ text: _t("Devam"), main: true, fn: () => { closeModal(); } }]);
}
// Geçmişe dön: seçilen anın öteki dünyası yüklenir, saltanat oradan sürer
function gecmiseDon() {
  clearTimeout(U.kartT); if (!anlar(G).length) return;
  gecmisEkran(G, (raw, x) => { const oc = U.onClose; U.onClose = null; closeModal(); el("rw-battle").hidden = true; closeRealm(); putRealmRaw(raw); openRealm({ mode: "continue", onClose: oc, sessiz: true }); U.ozet = ""; sayfaAc("bugun"); toast(`${x.y} · ${x.b}`, 4200); }, () => { if ($("modal").hidden) reignEnd(); });
}
const sonIsleri = () => [...(gecmisVar() ? [["⏳ " + _t("Geçmişe dön"), gecmiseDon]] : []), [_t("Başka bir şehzadeyle yeniden başla"), yeniSehzade]];
const gecmisVar = () => !!(G && G.court && anlar(G).length);
function yeniSehzade() { closeModal(); U.montage = null; el("rw-battle").hidden = true; closeRealm(); if (hooks.yeniOyun) hooks.yeniOyun(); }
// Padişahın ölümü: saltanatın son sözü (iyi ya da kötü)
function reignEnd() {
  if (G.court && G.court.collapsed && G.court.cokAt !== monthIdx(G)) {   // önce çöküş sahnesi ve sebepleri, sonra sonsöz
    G.court.cokAt = monthIdx(G); G.over = 1; U.auto = false; U.busy = true; const g = G;
    filmOynat("coktu", G).then(() => U.open && G === g ? cokusAc(G) : 0).then(() => { if (U.open && G === g) reignEnd(); }); return;
  }
  G.over = 1; U.auto = false; U.busy = false; U.evQ = []; saveRealm(); renderAll(); checkNisan();
  const E = epilogue(G), pe = padEpilogue(G), ne = nakEpilogue(G); if (ne) pe.push(ne); pe.push(...ahdEpilogue(G));
  if (pe.length) E.text = E.parts.slice(0, 1).concat(pe, E.parts.slice(1)).join("\n\n");
  // Oyun sonu: destekçiler listesi (mağaza sürümünde sunucudan gelir; burada bu cihazın destekçisi)
  const heir = canContinue(G), dl = dynLine(G);
  if (dl && !heir) E.text += "\n\n" + dl;
  if (heir) E.text += "\n\n" + _t`Taht şimdi Şehzade ${heir.name} için bekliyor.`;
  const sup = isSupporter() ? _t("\n\nEmperia'yı destekleyenler\n✦ ") + ((G.c[G.player].ruler || [])[0] || _t("Kurucu destekçi")) + _t(" · kurucu destekçi\nDesteğin için teşekkürler.") : "";
  const S = SONLAR[sonBul(G)];   // her son kendi adıyla ve kendi sözüyle açılır
  story(S[0] + " " + S[1], S[2] + "\n\n" + E.text + sup, [
    ...(heir ? [{ text: _t`Hanedanla devam et: Sultan ${heir.name}`, main: true, fn: () => { closeModal(); const sc = continueDynasty(G, G.court.collapsed ? { hal: 1 } : {}); G.over = 0; U.busy = false; renderAll(); saveRealm(); if (sc) showCourt(sc, G, () => { renderAll(); saveRealm(); }); } }] : []),
    ...(gecmisVar() ? [{ text: "⏳ " + _t("Geçmişe dön"), main: !heir, fn: () => gecmiseDon() }] : []),
    { text: _t("Ana menüye dön"), main: !heir && !gecmisVar(), fn: () => { closeModal(); closeRealm(); } },
    { text: _t("Saltanat kartım"), keep: true, fn: () => sonKarti(G, sonIsleri()) },
    { text: _t("Haritaya son bir kez bak"), fn: () => closeModal() }]);
  // kart biraz sonra gelir; o arada oyuncu hanedanla devam ettiyse ya da menüye döndüyse yeni saltanatın üstüne açılmaz
  clearTimeout(U.kartT); U.kartT = setTimeout(() => { if (G && G.over && U.open && !$("modal").hidden) sonKarti(G, sonIsleri()); }, 1400);
}
function story(title, body, acts) {
  const P = ps => ps.map(p => "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>").join(""), all = firstSentence(body.split(/\n\n+/));
  modal(title, P(all.slice(0, 1)) + (all.length > 1 ? `<details class="rwc-more"><summary>${esc(_t("Ayrıntı"))}</summary>${P(all.slice(1))}</details>` : ""), acts || [{ text: _t("Devam"), main: true }], "", true);
  $("modal").classList.add("story");
  sound("story");
}

// ============================================================ panel ve üst çubuk
const pct = v => yuzde(Math.round(v * 100));
const binFmt = n => n >= 1000 ? Math.round(n / 1000) + " " + _t("bin") : String(Math.round(n));
function renderAll() { renderTop(); renderSide(); renderNews(); topVar(); if (!U.busy) muhurla(); }
// telefonda üst çubuk iki satıra iner; haber ve ipucu şeridi onun hemen altından başlasın
addEventListener("resize", () => topVar());
function topVar() { const tp = el("rw-top"), rl = el("realm"); if (tp && rl && tp.offsetParent) rl.style.setProperty("--rwtop", Math.round(tp.getBoundingClientRect().bottom - rl.getBoundingClientRect().top + 6) + "px"); }
function renderTop() {
  if (!G || U.mode !== "play") return;
  const c = G.c[G.player], k = COUNTRIES[G.player];
  const inc = income(G, G.player), up = upkeep(G, G.player), net = inc - up;
  el("rw-flag").style.background = k.col;
  el("rw-cname").textContent = k.short;
  el("rw-ruler").textContent = onu(k.title, c.ruler[0]) + c.ruler[0] + (G.court && G.court.sehzade ? _t` · ${reignYear(G)}. yıl` : "");
  el("rw-date").textContent = dateStr() + (G.court ? " · " + seasonLabel(G) : "");
  el("rw-gold").innerHTML = `<b>${fmtN(c.gold)}</b><small>${_t("bin altın")}</small><small class="${net >= 0 ? "ok" : "bad"}">${net >= 0 ? "+" : "−"}${fmtN(Math.abs(net))}/ay</small>`;
  el("rw-men").innerHTML = `<b>${binFmt(armyTotal(G, G.player))}</b><small>${_t("kaynak")} ${kfmt(c.mp)}</small>`;
  el("rw-ships").innerHTML = `<b>${fleetTotal(G, G.player)}</b><small>${_t("gemi")}</small>`;
  const nz = el("rw-niz"); nz.hidden = !G.court;
  if (G.court) { const v = G.court.nizam; nz.className = "rw-stat rw-niz" + (v < 25 ? " crit" : v < 40 ? " warn" : ""); el("rw-nizv").innerHTML = `<b>${Math.round(v)}</b><small>${nizamWord(v)}</small>`; }
  const rg = el("rw-reign"), on = !!(G.court && G.court.sehzade); rg.hidden = !on;
  if (on) { const m = reignMonths(G), y = Math.floor(m / 12);
    el("rw-reignv").innerHTML = `<b>${!m ? _t("İlk ay") : (y ? _t`${y} yıl` : "") + (y && m % 12 ? " " : "") + (m % 12 ? _t`${m % 12} ay` : "")}</b><small>${esc(_t`Hanedanın ${((G.court.dyn || []).length || 0) + 1}. padişahı`)}</small>${(gd => gd ? `<small class="rw-gid ${gd[2]}">${gd[0]} ${esc(gd[1])}</small>` : "")(gidisat(G))}${niyetLine(G) ? `<small class="rw-niyet">${esc(niyetLine(G))}</small>` : ""}`; }
  renderNav();
}
// ------------------------------------------------------------ 0.91: saray yan paneli ve akan zaman
// "Ay geçir" yok: ay kendiliğinden döner. Pencere, divan sahnesi ya da yan bilgi açıkken zaman durur.
// 2.4: her ay bir gün gibi yaşanır. Sağ üstteki saat 07:00'den 22:00'ye yürür, gece olunca ay döner. Bir ayın gerçek süresi: FLOW.ay (ms).
const FLOW = { on: true, ay: 84000 }, GUN0 = 420, GUN1 = 1320;   // 1.57: durdurma ve hız düğmesi yok; zaman şehzadelikteki gibi kendiliğinden akar
let flowT = 0, flowLast = 0, flowG = null;
const saatDk = () => GUN0 + Math.floor(Math.min(1, flowT / FLOW.ay) * (GUN1 - GUN0) / 5) * 5;
function saatYaz(bekler) {
  const b = document.querySelector("#rw-ust .su-saat"); if (!b) return; const m = U.anim ? 0 : saatDk(), s = U.anim ? "🌙" : fmtTime(m), p = U.anim ? _t("Gece") : bekler ? _t("Saat bekliyor") : dayPart(m).name;
  if (b.firstChild.textContent !== s) b.firstChild.textContent = s; if (b.lastChild.textContent !== p) b.lastChild.textContent = p; b.classList.toggle("bek", !!bekler && !U.anim);
}
// akşam olunca saray turuncuya, sonra laciverde döner
function aksamIsigi(ctx, w, h) {
  if (!G.court) return; const m = U.anim ? GUN1 : saatDk(), son = U.anim ? Math.max(0, 1 - U.anim.k * 3) : 1, a = clamp((m - 1020) / 120, 0, 1) * clamp((1290 - m) / 90, 0, 1), g = clamp((m - 1140) / 180, 0, 1) * son;
  if (a > 0) { const q = ctx.createLinearGradient(0, 0, 0, h); q.addColorStop(0, `rgba(255,130,50,${0.3 * a})`); q.addColorStop(1, `rgba(190,60,60,${0.12 * a})`); ctx.fillStyle = q; ctx.fillRect(0, 0, w, h); }
  if (g > 0) { ctx.fillStyle = `rgba(12,14,48,${0.56 * g})`; ctx.fillRect(0, 0, w, h); }
  return g;
}
const NAV_ICO = {
  kusam: '<path d="M5 20h14M6 17h12l1.500-9-4.500 3-3-6-3 6-4.500-3zM12 5V2.500"/>',
  cihan: '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  ordugah: '<path d="M12 4 3 20h18zM12 4V2h4M9 20l3-7 3 7"/>',
  payitaht: '<path d="M3 20h18M5 20v-8h5v8M10 20V9a4 4 0 0 1 8 0v11M14 5V3M7.500 12V9.500M14 20v-4"/>',
  home: '<path d="M3 20V9l3-2 3 2V5l3-2 3 2v4l3-2 3 2v11z"/><path d="M10 20v-4h4v4"/>',
  state: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
  finance: '<ellipse cx="12" cy="7" rx="8" ry="3"/><path d="M4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7"/><path d="M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5"/>',
  myarmies: '<path d="M4 4l11 11M20 4L9 15"/><path d="M13 17l4-4M11 17l-4-4"/><path d="M5 20l3-3M19 20l-3-3"/>',
  fleet: '<path d="M3 16h18l-3 4H6z"/><path d="M12 3v13"/><path d="M12 4l7 9h-7"/>',
  harita: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  harem: '<path d="M15 4a8 8 0 1 0 5.5 12.5A6.5 6.5 0 0 1 15 4z"/><path d="M18.5 6.5l.6 1.4 1.4.2-1 1 .3 1.4-1.3-.7-1.3.7.3-1.4-1-1 1.4-.2z"/>',
  court: '<path d="M4 20h16M6 20v-7M18 20v-7M10 20v-4h4v4"/><path d="M5 13h14"/><path d="M6 13a6 6 0 0 1 12 0"/><path d="M12 7V4"/>',
  chron: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
// Şehzade ekranıyla aynı düzen: üst çubuk, solda sekmeler, ortada sayfa
const SEK = { bugun: 1, gorev: 1, saray: 1, imar: 1, harem: 1, hazine: 1, ocak: 1, divan: 1, ist: 1, ambar: 1, elci: 1, halk: 1, enderun: 1, tersane: 1, eyalet: 1, tophane: 1, otag: 1, vaka: 1, arz: 1, kazi: 1, kul: 1, eser: 1, isler: 1, taraf: 1 };
Object.assign(NAV_ICO, {
  bugun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  imar: '<path d="M3 21h11M5 21V11l4-3 4 3v10M8 21v-5h2v5"/><path d="M19 21V4M19 5h-9M12 5v3M16 21h5M19 8l-3-3"/>',
  gorev: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12l2 2 4-4M9 17h6"/>',
  aile: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M14 20c0-3 1-5 3-5s4 2 4 5"/>',
});
const ico = (d, c = "") => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ""}>${d}</svg>`;
// ★ iş varken: yazı yerine kartın kendisi parlar
function yildizGoster() { sayfaAc("bugun"); sound("tik"); const l = document.querySelector("#rw-sayfa li.star"); if (l) { l.classList.remove("sd-parla"); void l.offsetWidth; l.classList.add("sd-parla"); l.scrollIntoView({ block: "nearest" }); } }
function sayfaAc(s) {
  rehberGor(G, s); if (U.sek !== s) sayfaSes(s);
  if (!$("modal").hidden) closeModal(); aileBirak(); kislaBirak(); kubbeBirak(); gizliBirak(); ambarBirak(); elciBirak(); halkBirak(); mektepBirak(); tersaneBirak(); valiBirak(); tophaneBirak(); otagBirak(); vakaBirak(); arzBirak(); kaziBirak(); kulBirak(); tarafBirak();
  if (s === "devlet" || s === "ordu") { s = "isler"; kapiSec(""); } if (s === "isler" && U.sek === "isler") kapiSec(""); else kapiBul(s);
  el("rw-side").classList.remove("open"); U.sel = null; U.sek = s; U.navOn = s;
  if (s === "saray" && !U.daire) U.daire = "divan";
  const y = el("rw-sayfa"); if (y) { y.dataset.h = ""; y.scrollTop = 0; }
  renderSayfa(); navTick(true);
}
function renderSayfa() {
  const y = el("rw-sayfa"); if (!y || !G || !G.court || U.mode !== "play") return;
  const s = U.sek || "bugun"; if ((s === "hazine" && kasaTut()) || (s === "ocak" && kislaTut()) || (s === "divan" && kubbeTut()) || (s === "ist" && gizliTut()) || (s === "ambar" && ambarTut()) || (s === "elci" && elciTut()) || (s === "halk" && halkTut()) || (s === "enderun" && mektepTut()) || (s === "tersane" && tersaneTut()) || (s === "eyalet" && valiTut()) || (s === "tophane" && tophaneTut()) || (s === "otag" && otagTut()) || (s === "vaka" && vakaTut()) || (s === "arz" && arzTut()) || (s === "kazi" && kaziTut())) return;   // vergi kaydırılırken sayfa yenilenmesin
  el("realm").dataset.sek = s; el("realm").dataset.kl = Object.keys(KUDRET).filter(k => kilit(G, k)).join(" "); y.className = "sd-" + s + (y.classList.contains("bl-r") && y.classList.contains("sd-" + s) ? " bl-r" : "");   // sekme düzeni (bolum.js) aynı sayfa yeniden çizilince silinmesin
  const ic = s === "bugun" ? bugunHtml(G, U.ozet) : s === "taraf" ? tarafSayfa(G) : s === "gorev" ? gorevHtml(G) : s === "imar" ? imarSayfa(G) : s === "harem" ? aileSayfa(G) : s === "hazine" ? kasaSayfa(G) : s === "ocak" ? kislaSayfa(G) : s === "divan" ? kubbeSayfa(G) : s === "ist" ? gizliSayfa(G) : s === "ambar" ? ambarSayfa(G) : s === "elci" ? elciSayfa(G) : s === "halk" ? halkSayfa(G) : s === "enderun" ? mektepSayfa(G) : s === "tersane" ? tersaneSayfa(G) : s === "vaka" ? vakaSayfa(G) : s === "tophane" ? tophaneSayfa(G) : s === "otag" ? otagSayfa(G) : s === "kazi" ? kaziSayfa(G) : s === "kul" ? kulSayfa(G) : s === "arz" ? arzSayfa(G, intelHtml) : s === "eyalet" ? (eyaletler(G).length ? valiSayfa(G) : bugunHtml(G, U.ozet)) : s === "eser" ? eserSayfa(G) : s === "isler" ? islerHtml(G) : sarayYan(G, U.daire, U.bdg || {});
  const h = s === "bugun" ? `<div class="today"><div class="today-l"><figure class="hero"><canvas id="sd-hero"></canvas><figcaption>${esc(seasonLabel(G))}. ${esc(_t("Has Oda."))}</figcaption>${madalya()}</figure></div><div class="cards">${ic}</div></div>` : ic;
  { let av = document.getElementById("rw-avlu"); if (!av) { av = document.createElement("div"); av.id = "rw-avlu"; av.setAttribute("role", "tablist"); cv().after(av); } const m = s === "saray" ? avluSekme(U.daire, U.bdg || {}) : ""; if (av.dataset.h !== m) { av.dataset.h = m; av.innerHTML = m; } }
  if (y.dataset.h === h) return; y.dataset.h = h;
  const c = s === "bugun" && y.querySelector(".cards"); if (c) { c.innerHTML = ic; y.querySelector("figcaption").textContent = seasonLabel(G) + ". " + _t("Has Oda."); karoBasla(y); return; }   // resim yeniden kurulmasın
  const cp = y.querySelector(".chips"), st = y.scrollTop, cs = cp ? cp.scrollTop : 0; y.innerHTML = h; y.scrollTop = st; const cp2 = y.querySelector(".chips"); if (cp2) cp2.scrollTop = cs; bolumle(y, s, () => karoBasla(y)); karoBasla(y);
}
// 2.83: tek görev satırı; dokununca yapılacağı yere götürür
function gorevSatir() {
  if (G.player !== "osm" || !G.court) return ""; try { const yeni = gunBak(G); if (yeni) toast(_t`Günün işi tamam: ${yeni}`); const x = gorevAl(G, rehberAdim(G)[1]); return `<button type="button" class="su-gs${x.hazir ? " haz" : ""}" data-gs="${esc(x.git)}">${simgeSvg(x.ic)}<span>${esc(x.ad)}</span>${x.n > 1 ? `<b>${x.v}/${x.n}</b>` : ""}<em>›</em></button>`; } catch (e) { console.error("görev satırı:", e); return ""; }
}
// resmin altındaki yuvarlak düğmeler: sayı, bekleyen ödülü gösterir
function madalya() {
  if (G.player !== "osm" || !G.court) return ""; const N = sayilar(G); return `<div class="mdl">${[["bolum", "kitap", _t("Hikâye")], ["gun", "sandik", _t("Sandıklar")], ["senlik", "lale", _t("Şenlik")], ["zafer", "bayrak", _t("Zafer")]].map(([k, ic, ad]) => `<button type="button" data-gs="menzil:${k}"><i>${simgeSvg(ic)}${N[k] ? `<em>${N[k]}</em>` : ""}</i><span>${esc(ad)}</span></button>`).join("")}</div>`;
}
function renderUst() {
  const u = el("rw-ust"); if (!u) return; const C = G.court, c = G.c[G.player], net = income(G, G.player) - upkeep(G, G.player);
  const st = (ad, v, cls = "") => `<div class="${cls}">${esc(ad)}<b>${v}</b></div>`, br = yildizVar(G);
  const h = `<div class="su-ay">${esc(MONTHS_TR[G.m])}</div><div class="su-y"><b>${G.y}</b><span>${br ? "★ " + esc(_t("Karar bekliyor")) : esc(seasonLabel(G)) + (C.sehzade ? " · " + esc(_t`${reignYear(G)}. yıl`) : "")}</span></div>
    ${gorevSatir()}<div class="su-st">${st(_t("Düzen"), Math.round(C.nizam), C.nizam < 35 ? "bad" : "")}</div>
    <i class="su-kir"></i>
    <button type="button" class="su-b su-p" data-rw="finance" aria-label="${esc(_t("Hazine"))}"><i></i><b>${fmtN(c.gold)}</b><em class="${net < 0 ? "bad" : "ok"}">${net >= 0 ? "+" : "−"}${fmtN(Math.abs(Math.round(net)))}</em></button>
    <div class="su-saat" role="timer" aria-label="${esc(_t("Saat"))}"><b></b><span></span></div>
    <button type="button" class="su-b" data-rw="menu" aria-label="${esc(_t("Menü"))}">${ico('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>
    <div class="rn-bar"><i></i></div>`;
  if (u.dataset.h === h) return;
  const es = U.ustAltin; u.dataset.h = h; u.innerHTML = h; saatYaz(flowBlocked()); U.ustAltin = Math.round(c.gold);
  if (es != null && es !== U.ustAltin) u.querySelector(".su-p").classList.add("su-deg");
}
function renderNav() {
  const nv = el("rw-nav"); if (!nv) return;
  if (!G || U.mode !== "play" || !G.court || !el("realm").classList.contains("rw-palace")) { nv.innerHTML = ""; return; }
  const b = (id, label) => `<button type="button" class="rn-b" data-rw="${SEK[id] ? "s-" + id : id}" data-nav="${id}">${ico(NAV_ICO[id === "isler" ? "court" : id === "saray" ? "home" : id])}<span>${esc(label)}</span></button>`;
  const h = b("bugun", _t("Bugün")) + b("saray", _t("Saray")) + (G.player === "osm" ? b("payitaht", _t("Payitaht")) + b("ordugah", _t("Ordugâh")) + b("cihan", _t("Devlet")) + b("kusam", _t("Padişah")) : "") + b("harita", _t("Harita")) + b("isler", _t("Divan"));
  if (nv.dataset.h !== h) { nv.dataset.h = h; nv.innerHTML = h; }
  renderUst(); renderSayfa();
  navTick(true);
}
function flowBlocked() {
  return !U.open || U.mode !== "play" || !G || G.over || U.busy || U.anim || odaOn() || raporOn() || fasilOn() || dolapOn() || sulhOn() || topOn() || casusOn() || sarnicOn() || zehirOn() || delilOn() || kacisOn() || tutulmaOn() || harmanOn() || kanatOn() || dumenOn() || lagimOn() || narhOn() || yanginOn() || aileOyun() || kasaTut() || kislaTut() || kubbeTut() || gizliTut() || ambarTut() || elciTut() || halkTut() || mektepTut() || tersaneTut() || valiTut() || tophaneTut() || otagTut() || tatOyunda() || vakaTut() || arzTut() || kaziTut() || mahyaOn() || surekOn() || !el("realm").classList.contains("rw-palace")
    || yildizVar(G) || tutorialOn() || calloutOpen() || !$("modal").hidden || courtActive() || (haritaAcik() && !haritaHiz()) || el("rw-side").classList.contains("open") || !el("rw-battle").hidden || document.visibilityState === "hidden";
}
function ajandaModal() {
  modal(_t("Yapılacaklar"), ajandaHtml(G), [{ text: _t("Kapat"), main: true }], "", true); $("modal").classList.add("rwm");
}
function navTick(only) {
  const now = performance.now(), dt = flowLast ? Math.min(1000, now - flowLast) : 0; flowLast = now;
  const nv = el("rw-nav"); if (!nv || !nv.firstChild) return;
  if (flowG !== G) { flowG = G; flowT = clamp(G && G.saat || 0, 0, 0.98) * FLOW.ay; }   // kayıttan dönünce saat kaldığı yerden yürür
  const blocked = flowBlocked();
  if (!only && FLOW.on && !blocked) { flowT += dt * (haritaAcik() ? haritaHiz() : payitahtAcik() || ordugahAcik() || cihanAcik() || (kusamAcik() || menzilAcik()) || U.sek === "bugun" || U.sek === "saray" ? 1 : 0.4);   // 2.68: başka sayfada iş yaparken ay ağırdan alır
    if (flowT >= FLOW.ay) { flowT = 0; nextMonth(); } }
  if (G) G.saat = Math.round(flowT / FLOW.ay * 1000) / 1000; saatYaz(!FLOW.on || blocked); aksamYaz(el("rw-sayfa"), U.anim ? GUN1 : saatDk(), U.anim ? Math.max(0, 1 - U.anim.k * 1.4) : 1);
  const ub = el("rw-ust"), bar = ub && ub.querySelector(".rn-bar i"); if (bar) bar.style.width = (Math.min(1, flowT / FLOW.ay) * 100).toFixed(1) + "%";
  if (ub) ub.classList.toggle("paused", !FLOW.on || blocked);
  const open = el("rw-side").classList.contains("open") || !$("modal").hidden, on0 = open ? U.navOn || U.sek : U.sek, on = islerSayfasi(on0) ? "isler" : on0;
  if (G && G.court && now - (U.rhT || 0) > 700) { U.rhT = now; if (!U.busy && !courtActive() && !calloutOpen() && !tutorialOn() && rehberBak(G)) { saveRealm(); renderTop(); if (U.sek === "bugun") renderSayfa(); } }
  const DOT = { bugun: U.sek !== "bugun" && G && bekleyen(G).l.length, isler: G && G.court && islerUyari(G) };
  for (const x of nv.querySelectorAll(".rn-b")) { x.classList.toggle("on", x.dataset.nav === on); x.classList.toggle("geri", x.dataset.nav === "isler" && on === "isler" && U.sek !== "isler"); x.classList.toggle("dot", !!DOT[x.dataset.nav]); }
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
    const k = COUNTRIES[a.o], mine = a.o === pl, sg = G.siege[a.p];
    const fleetHere = mine && GEOport(a.p) && G.fleets.find(f => f.o === pl && f.p === a.p && !f.path);
    const st = a.path.length ? ["🚶", _t("yolda")] : a.ship ? ["⛵", _t("gemide")] : sg && sg.by === a.o ? ["🔥", _t("kuşatıyor")] : ["⛺", _t("ordugâhta")];
    html = `<h3 style="--c:${k.col}">${mine ? esc(_t("Ordun")) : esc(_t`${sifat(k.short)} ordusu`)}</h3>
      <div class="pn-mini">${stat("⚔", kfmt(a.n), _t("Asker"), "gold")}${ring(a.mor * 100, goodCol(a.mor * 100), "💪", _t("Moral"), { cls: "sm" })}${stat(st[0], esc(st[1]), _t("Durum"))}</div>
      <p class="pn-where">📍 <b>${esc(PROV[a.p].name)}</b>${a.path.length ? " → 🎯 <b>" + esc(PROV[a.path[a.path.length - 1]].name) + "</b>" : ""}</p>
      ${sg && sg.by === a.o ? `<p class="pn-where">🔥 ${mbar(sg.prog * 100, k.col)} ${pct(sg.prog)}</p>` : ""}
      ${genLine(a, mine)}
      ${mine ? armyMix(a) : ""}
      ${mine ? tiles(tile("🚶", _t("Yürüt"), `data-rw="move" data-arg="${a.id}"`, { main: true }) + (fleetHere ? tile("⛵", _t("Gemiyle taşı"), `data-rw="ship" data-arg="${a.id}"`) : "") + tile("✂", _t("Böl"), `data-rw="split" data-arg="${a.id}"`, { disabled: a.n < 2000, neden: _t("Bölmek için en az 2.000 asker gerekir.") }) + tile("🔗", _t("Birleştir"), `data-rw="merge" data-arg="${a.id}"`) + (a.path.length ? tile("✋", _t("Dur"), `data-rw="stop" data-arg="${a.id}"`) : ""), "side")
      + `<p class="rw-tip">${esc(_t("Yürüt'e bas ve listeden gideceği şehri seç. Düşman şehrine giren ordu kuşatma başlatır."))}</p>` : ""}`;
  } else if (s && s.f) {
    const f = G.fleets.find(x => x.id === s.f);
    if (!f) { U.sel = null; return renderSide(); }
    const k = COUNTRIES[f.o], mine = f.o === pl;
    html = `<h3 style="--c:${k.col}">${mine ? esc(_t("Donanman")) : esc(_t`${sifat(k.short)} donanması`)}</h3>
      <div class="pn-mini">${stat("⛵", f.n, _t("Gemi"), "gold")}${ring(f.mor * 100, goodCol(f.mor * 100), "💪", _t("Moral"), { cls: "sm" })}${G.court ? ring((f.xp || 0) * 100, "#7fa6c9", "🎯", _t("Talim"), { cls: "sm" }) : ""}</div>
      <p class="pn-where">${f.path ? "🌊 → <b>" + esc(PROV[f.path.to].name) + "</b>" : "⚓ <b>" + esc(PROV[f.p].name) + "</b>"}${f.carry.length ? " · 🛡 " + esc(_t("gemide asker var")) : ""}</p>
      ${mine ? tiles((f.path ? tile("↩", _t("Geri çağır"), `data-rw="fstop" data-arg="${f.id}"`) : tile("⛵", _t("Yelken aç"), `data-rw="sail" data-arg="${f.id}"`, { main: true })) + (!f.path && f.n >= 10 ? tile("✂", _t("Böl"), `data-rw="fsplit" data-arg="${f.id}"`) : "") + (G.court && !f.path ? tile("🎯", _t("Talim"), `data-rw="ftrain" data-arg="${f.id}"`, { cost: scaledCost(G, f.n / 40), disabled: (f.xp || 0) >= 1, neden: _t("Mürettebat en iyi hâlinde.") }) : ""), "side")
      + `<p class="rw-tip">${esc(_t("Düşman donanmasıyla aynı yere varan donanma savaşır. Orduyu taşımak için ordunun panelinden 'Gemiyle taşı'yı seç."))}</p>` : ""}`;
  } else if (s && s.p) {
    const p = s.p, pr = PROV[p], o = G.owner[p], k = COUNTRIES[o], mine = o === pl;
    const here = G.armies.filter(a => a.p === p && !a.ship), sg = G.siege[p];
    const fort = `<span class="pn-fort2">${"■".repeat(G.fort[p])}${"□".repeat(Math.max(0, 4 - G.fort[p]))}</span>`;
    html = `<h3 style="--c:${k.col}">${GEOport(p) ? "⚓ " : "🏰 "}${esc(pr.name)}</h3>
      <div class="pn-mini">${stat("💰", pr.inc, _t("Gelir"), "gold")}${stat("🏰", fort, _t("Kale"))}${mine ? stat("👥", kfmt(me.mp), _t("Asker kaynağı")) : `<button type="button" class="rw-chip" data-rwc="${o}" style="--c:${k.col}">${esc(k.short)}</button>`}</div>
      ${sg ? `<p class="pn-where">🔥 ${esc(COUNTRIES[sg.by].short)} ${mbar(sg.prog * 100, COUNTRIES[sg.by].col)} ${pct(sg.prog)}</p>` : ""}
      ${here.length ? `<p class="pn-where">⚔ ${here.map(a => `<button type="button" class="rw-chip" data-rwa="${a.id}" style="--c:${COUNTRIES[a.o].col}">${esc(COUNTRIES[a.o].short)} ${kfmt(a.n)}</button>`).join(" ")}</p>` : ""}
      ${mine ? tiles((G.court ? "" : tile("🛡", "1.000", `data-rw="rec" data-arg="${p}:1000"`, { cost: 6 }) + tile("🛡", "5.000", `data-rw="rec" data-arg="${p}:5000"`, { cost: 30 }) + tile("🛡", "10.000", `data-rw="rec" data-arg="${p}:10000"`, { cost: 60 }))
        + (GEOport(p) ? (G.court && isYard(G, p) ? tile("🏗", _t("Tersane"), `data-rw="yard" data-arg="${p}"`, { main: true, title: _t("Tersaneye gemi ısmarla") }) : tile("⛵", _t("10 kadırga"), `data-rw="ships" data-arg="${p}:10"`, { cost: Math.round(shipCost(G, pl, p) * 10) })) : "")
        + tile("🏰", _t("Kale"), `data-rw="fort" data-arg="${p}"`, { cost: 30 * (G.fort[p] + 1), disabled: G.fort[p] >= 4, neden: _t("Kale en güçlü hâlinde."), title: _t("Kaleyi güçlendir") }), "side")
        + (G.court ? hub("city", [{ id: "ask", icon: "🛡", label: _t("Asker yaz"), html: recruitHtml(p) }, { id: "imar", icon: "🏗", label: _t("İmar"), html: imarHtml(p) }]) : "") : ""}
      ${!mine && G.court && sg && sg.by === pl ? tiles(tile("🗝", _t("Dizdara rüşvet"), `data-rw="garrison" data-arg="${p}"`, { cost: scaledCost(G, 4 + G.fort[p] * 3), disabled: !!sg.bribed, neden: _t("Dizdar bu kuşatmada bir kez denendi."), title: _t("Dizdara rüşvet teklif et") }), "side") + `<p class="rw-tip">${esc(_t("Kesesini alan dizdar bir gece kapıyı açık bırakabilir. Kale ne kadar güçlüyse o kadar zor."))}</p>` : ""}`;
  } else if (s && s.c && s.c !== pl) {
    html = countryPanel(s.c);
  } else {
    const inc = income(G, pl), up = upkeep(G, pl), k = COUNTRIES[pl], C = G.court;
    const trib = G.tributes.filter(t => t.to === pl || t.from === pl).map(t => t.to === pl ? `<span class="pn-trb ok" title="${esc(_t`${devlet(COUNTRIES[t.from].short)} sana yılda ${t.amt} bin altın haraç ödüyor.`)}">💰 ${esc(COUNTRIES[t.from].short)} +${t.amt}</span>` : `<span class="pn-trb bad" title="${esc(_t`${ek(devlet(COUNTRIES[t.to].short), "e")} yılda ${t.amt} bin altın ödüyorsun.`)}">💰 ${esc(COUNTRIES[t.to].short)} −${t.amt}</span>`).join("");
    const sd = C && C.sadr && C.p[C.sadr] && C.p[C.sadr].alive ? PASHAS[C.sadr].short : "—", kp = C && C.kaptan && C.p[C.kaptan] && C.p[C.kaptan].alive ? PASHAS[C.kaptan].short : "—";
    html = `<h3 style="--c:${k.col}">${esc(k.name)}</h3>
      <p class="pn-ruler">👑 ${esc(onu(k.title, me.ruler[0]))}<b>${esc(me.ruler[0])}</b> · ${esc(_t`${G.y - me.ruler[1]} yaşında`)}</p>
      <div class="pn-mini">${stat("⬆", Math.round(inc), _t("Gelir"), "ok")}${stat("⬇", Math.round(up), _t("Gider"), "bad")}${stat("🏰", ownedBy(G, pl).length, _t("Şehir"))}${stat("⭐", Math.round(me.pres), _t("Şan"), "gold")}${me.unrest > 0.02 ? stat("🔥", pct(me.unrest), _t("Huzursuzluk"), "bad") : ""}${C ? stat("⚖", Math.round(C.nizam), _t("Düzen")) : ""}</div>
      <div class="pn-dip">${me.wars.length ? `<span title="${esc(_t("Savaşta"))}">⚔ ${chips(me.wars, "war")}</span>` : `<span class="pn-peace">🕊 ${esc(_t("Barış içindesin."))}</span>`}${me.allies.length ? `<span title="${esc(_t("Müttefikler"))}">🤝 ${chips(me.allies, "ally")}</span>` : ""}${trib}</div>
      ${C ? `<div class="pn-mini two">${stat("📜", esc(sd), _t("Sadrazam"))}${stat("⚓", esc(kp), _t("Kaptan Paşa"))}</div>` : ""}
      ${tiles((C ? tile("🏛", _t("Divan"), `data-rw="court"`, { main: true, title: _t("Divan") }) + tile("⚖", _t("Halk"), `data-rw="halk"`, { title: _t("Halk ve adalet") }) + (C.sehzade ? tile("🌹", _t("Harem"), `data-rw="harem"`, { title: _t("Harem ve hanedan") }) : "") + tile("🛡", _t("Yeniçeri"), `data-rw="ocak"`, { title: _t("Ocak ve ulema") }) + tile("🌾", _t("Ambar"), `data-rw="mevsim"`, { title: _t("Mevsim ve ambar") }) + tile("🕊", _t("Elçiler"), `data-rw="elci"`, { title: _t("Elçiler ve bayramlar") }) + tile("🗝", _t("İstihbarat"), `data-rw="ist"`, { title: _t("İstihbarat ve ticaret") }) + tile("🗺", _t("Eyaletler"), `data-rw="eyalet"`, { title: _t("Eyaletler ve beylerbeyileri") }) + tile("💰", _t("Hazine"), `data-rw="finance"`, { title: _t("Hazine ve vergiler") }) + tile("⚙", _t("Teknoloji"), `data-rw="tech"`, { title: _t("Ordu ve donanma") }) : "")
        + tile("🌍", _t("Dış ilişkiler"), `data-rw="rels"`) + tile("📖", _t("Tarih defteri"), `data-rw="chron"`) + tile("⚔", _t("Ordularım"), `data-rw="myarmies"`) + (U.lastReport ? tile("📨", _t("Son rapor"), `data-rw="report"`) : ""), "side")}
      <p class="rw-tip">${esc(_t("Saraydaki dairelere dokun. Başka bir devletle konuşmak için Arz Odası'na git."))}</p>`;
  }
  if (G.court && s && s.f) { const f = G.fleets.find(x => x.id === s.f); if (f && f.o === pl) html += fleetMixHtml(f); }
  el("rw-side").innerHTML = `<button type="button" class="rw-x" data-rw="sideclose" aria-label="${esc(_t("Kapat"))}">×</button>` + html;
}
function countryPanel(c) {
  const pl = G.player, k = COUNTRIES[c], C = G.c[c], rel = Math.round(C.rel[pl] || 0);
  const war = atWar(G, pl, c), al = allied(G, pl, c);
  const ratio = power(G, c) / Math.max(1, power(G, pl));
  const sc = war ? warScore(G, pl, c) : 0;
  const pw = ratio > 1.3 ? ["💪", _t("Senden güçlü"), "bad"] : ratio < 0.75 ? ["🪶", _t("Senden zayıf"), "ok"] : ["⚖", _t("Dengin"), ""];
  const sb = (ic, label, title, k2, o = {}) => tile(ic, label, `data-rw="${k2}" data-arg="${c}"`, Object.assign({ title }, o));
  return `<h3 style="--c:${k.col}">${esc(k.name)}</h3>
    <p class="pn-ruler">👑 ${esc(onu(k.title, C.ruler[0]))}<b>${esc(C.ruler[0])}</b>${tekKisi(C.ruler[0]) ? " · " + esc(_t`${G.y - C.ruler[1]} yaşında`) : ""}</p>
    <div class="pn-mini">${stat("🏰", ownedBy(G, c).length, _t("Şehir"))}${stat("⚔", kfmt(armyTotal(G, c)), _t("Asker"))}${stat("⛵", fleetTotal(G, c), _t("Gemi"))}${stat(pw[0], "", pw[1], pw[2])}${c === "reb" ? "" : ring((rel + 100) / 2, rel > 15 ? "#9db37a" : rel > -15 ? "#d9b26a" : "#d0574a", rel > 15 ? "😊" : rel > -15 ? "😐" : "😠", relWordOf(rel), { cls: "sm", val: rel })}</div>
    ${war ? `<p class="pn-where pn-warb">⚔ ${esc(_t("Seninle savaşta"))} · ${sc > 2 ? "📈 " + esc(_t("üstünsün")) : sc < -2 ? "📉 " + esc(_t("zor durumdasın")) : "⚖ " + esc(_t("dengede"))}</p>` : al ? `<p class="pn-where pn-allyb">🤝 ${esc(_t("Müttefikin"))}</p>` : ""}
    ${c === "reb" ? "" : intelHtml(c)}
    ${C.wars.length || C.allies.length ? `<div class="pn-dip">${C.wars.length ? `<span title="${esc(_t("Savaşta"))}">⚔ ${chips(C.wars, "war")}</span>` : ""}${C.allies.length ? `<span title="${esc(_t("Müttefikler"))}">🤝 ${chips(C.allies, "ally")}</span>` : ""}</div>` : ""}
    ${c === "reb" ? "" : tiles((war ? sb("🕊", _t("Barış"), _t("Barış teklif et"), "peace", { main: true }) + sb("💰", _t("Haraç"), _t("Haraç iste"), "tribute")
      : sb("🎁", _t("Hediye"), _t("Elçi ve hediye (25)"), "gift", { cost: 25 }) + (tradeWith(G, pl, c) ? "" : sb("⚓", _t("Ticaret"), _t("Ticaret antlaşması"), "trade")) + (al ? "" : sb("🤝", _t("İttifak"), _t("İttifak öner"), "ally")) + sb("⚔", _t("Savaş"), _t("Savaş ilan et"), "war", { cls: "exit" }))
      + sb("🕵", _t("Casus"), _t("Casus gönder (10)"), "spy", { cost: 10 }), "side")}`;
}
const GEOport = p => !!GEO.isPort[p];
// ---------- imar
function imarHtml(p) {
  const have = G.court.bld[p] || {};
  const built = BUILDINGS.filter(b => have[b.id]);
  const can = BUILDINGS.filter(b => !have[b.id] && (!b.port || GEOport(p)));
  return _t`<div class="rw-imar"><b>İmar</b>${built.length ? `<p class="rw-blt">${built.map(b => `<span title="${esc(b.info)}">${bicon(b.id)} ${esc(b.name)}</span>`).join("")}</p>` : _t`<p class="rw-tip">Burada henüz padişah eliyle yapılmış bir eser yok.</p>`}
    <div class="rw-bl">${can.map(b => `<button type="button" class="rw-bb" data-rw="build" data-arg="${p}:${b.id}" title="${esc(G.c[G.player].gold < buildCost(G, b.id) ? _t("Hazine yetmiyor.") : b.info)}"${G.c[G.player].gold < buildCost(G, b.id) ? " disabled" : ""}>${bicon(b.id)}<span>${esc(b.name)}<small>${buildCost(G, b.id)} · ${esc(b.info)}</small></span></button>`).join("")}</div></div>`;
}
const BI = { cami: "🕌", medrese: "📜", imaret: "🍲", kervansaray: "🐪", bedesten: "🏬", kisla: "⚔", tersane: "⚓", tophane: "💥", kopru: "🌉" };
const bicon = id => `<i class="rw-bi">${BI[id] || "■"}</i>`;
// ---------- hazine
function sparkSvg(hist, key, col, w = 520, h = 90) {
  if (hist.length < 2) return _t`<p class="rw-tip">Grafik için birkaç ay geçmeli.</p>`;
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
  fn(); ogutKoy(G, title); karoZemin($("m-body"), U.karo && U.karo[0] === title ? U.karo[1] : ""); box.scrollTop = y;
}
function ocakBas(e) {
  const b = e.target.closest("[data-ock]"); if (!b) return false; const d = b.dataset.ock, i = d.indexOf(":"), k = d.slice(0, i); if (k === "kanun" && kilitli("kanun")) return true; if (k === "kulliye" && kilitli("eser")) return true; const r = k === "konus" ? { scene: ocakKonus(G) } : ocakAct(G, k, d.slice(i + 1)); if (r.scene) { closeModal(); sound("chime"); showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); return true; }
  if (r.err || r.text) toast(r.err || r.text); sound(r.err ? "hit" : "chime"); saveRealm(); renderAll(); if (!$("modal").hidden) ocakModal(); else if (!r.err) kislaTepki(k); return true;
}
function maliBas(e) {   // hazine düğmeleri: hem sayfada hem defter penceresinde
  const fi = e.target.closest("[data-fin]"), po = e.target.closest("[data-pol]"); if (!fi && !po) return false; const son = () => { saveRealm(); renderAll(); if (!$("modal").hidden) financeModal(); };
  if (fi) { const k = fi.dataset.fin; if (k === "inspect") { const r = inspect(G); toast(r.err || r.text); sound(r.err ? "hit" : "coin"); } else { const e2 = k === "borrow" ? borrow(G) : k === "esame" ? (toast(esameYap(G) || ""), null) : repay(G); if (e2) { toast(e2); sound("hit"); } else sound("coin"); } }
  else { const [k, v] = po.dataset.pol.split(":"); if (k !== "saray" && G.court.pol[k] !== v && kilitli("kanun")) return true; setPolicy(G, k, v); sound("click"); }
  son(); return true;
}
function vergiKay(e) {
  const r = e.target.closest("[data-tax]"); if (!r || !U.open || !G || !G.court) return; rehberGor(G, "vergi"); { const v0 = tarafR(G).v0[r.dataset.tax] ?? G.court.tax[r.dataset.tax], ust = Math.max(v0, G.court.tax[r.dataset.tax]); if (+r.value > ust && kilit(G, "vergi")) { r.value = ust; if (performance.now() - (U.vrT || 0) > 2600) { U.vrT = performance.now(); sound("hit"); toast(KUDRET.vergi.red(), 3600); } } } G.court.tax[r.dataset.tax] = +r.value; const F = finance(G);
  for (const row of F.rows) { const y = $("ty-" + row.id); if (y) y.textContent = num1(row.v); } const v = $("tv-" + r.dataset.tax); if (v) v.textContent = yuzde(r.value); kasaKaydir(G, r.dataset.tax); renderTop();
}
function financeModal() { keepScroll(_t("Hazine ve devlet idaresi"), financeModal0); }
function financeModal0() {
  const C = ensureCourt(G), F = finance(G), k = G.c[G.player];
  const exp = upkeep(G, G.player), army = exp - F.saray - F.faiz - F.ulufe - F.dolu, net = F.total - exp, unr = k.unrest * 100 * 1.6;
  const sg = v => (v >= 0 ? "+" : "−") + num1(Math.abs(v));
  const head = strip(ring(C.nizam, goodCol(C.nizam), "⚖", _t("Düzen"), { tip: _t("Devletin düzeni. Sıfıra inerse devlet çöker.") })
    + ring(C.rusvet, badCol(C.rusvet), "🤝", _t("Rüşvet"), { tip: _t("Rüşvet vergilerin bir kısmını yer, düzeni bozar. Medrese ve denetim azaltır.") })
    + ring(C.disiplin, goodCol(C.disiplin), "🛡", _t("Disiplin"), { tip: _t("Yeniçerinin disiplini. Düşerse zorbalık başlar.") })
    + ring(unr, badCol(unr), "🔥", _t("Huzursuzluk"), { tip: _t("Halkın huzursuzluğu geliri azaltır.") })
    + `<span class="pn-sep"></span>`
    + stat("💰", fmtN(k.gold), _t("Hazine"), "gold") + stat(net >= 0 ? "📈" : "📉", sg(net), _t("Aylık net"), net >= 0 ? "ok" : "bad")
    + stat("🏦", fmtN(C.debt), _t("Borç"), C.debt ? "bad" : "") + stat("🏷", yuzde(Math.round((F.enf - 1) * 100)), _t("Pahalılık"), "", _t("Fiyatlar 1566'ya göre bu kadar pahalı.")));
  const inc = [["🌾", _t("Vergiler"), F.taxes + F.leakLoss, "#d8b060"], ["🐪", _t("Kervansaray, bedesten, köprü"), F.bld || 0, "#b48a52"], ["⚓", _t("Ticaret anlaşmaları"), (F.bonus || 0) + (F.trade || 0), "#7fa6c9"]];
  const out = [["🫳", _t("Rüşvetin yediği"), F.leakLoss, "#c0392b"], ["⚔", _t("Ordu ve donanma"), army, "#a05a3a"], ["🛡", _t("Kapıkulu ulufesi ve maaşlar"), F.ulufe, "#c97a5a"], ["👑", _t("Saray masrafı"), F.saray, "#b48ac9"], ["🏦", _t("Borç faizi"), F.faiz || 0, "#8a6a9a"], ["🪙", _t("Dolu kasanın masrafı"), F.dolu, "#b8923a"]];
  const tin = inc.reduce((t, r) => t + r[2], 0), tout = out.reduce((t, r) => t + r[2], 0), mx = Math.max(tin, tout, 1);
  const flow = (rows, tot, cls, ic, lab) => `<div class="pn-flow ${cls}"><span class="pn-fl" title="${esc(lab)}">${ic}<b>${fmtN(tot)}</b></span><div class="pn-fbar" style="width:${(tot / mx * 100).toFixed(1)}%">${rows.filter(r => r[2] > 0.05).map(r => `<i style="flex:${r[2].toFixed(2)};background:${r[3]}" title="${esc(r[1])}: ${num1(r[2])}"><span>${r[0]}</span></i>`).join("")}</div></div>`;
  const legend = rows => rows.filter(r => r[2] > 0.05).map(r => `<span title="${esc(r[1])}"><i style="background:${r[3]}"></i>${r[0]} ${esc(r[1])} <b>${num1(r[2])}</b></span>`).join("");
  const rep = C.report && C.report.i >= monthIdxNow() - 1 ? `<p class="rw-report">${esc(C.report.text)}</p>` : "";
  const acts = tiles(tile("🔍", _t("Çarşı denetimi"), `data-fin="inspect"`, { cost: scaledCost(G, 2), title: _t("Muhtesibe çarşı denetimi emret") })
    + tile("🏦", _t("Borç al"), `data-fin="borrow"`, { title: _t("Galata sarraflarından borç al") })
    + (C.debt ? tile("↩", _t("Borç öde"), `data-fin="repay"`) : "")
    + tile("🏗", _t("Hassa Mimarları"), `data-rw="hassa"`) + tile("⚙", _t("Teknoloji"), `data-rw="tech"`));
  const taxes = SECTORS.map(([id, name, share, def, info]) => {
    const r = C.tax[id], sat = C.sat[id], row = F.rows.find(x => x.id === id);
    return `<div class="rw-tax" title="${esc(info)}"><div class="rw-taxh"><b>${esc(name)}</b><span class="rw-taxv" id="tv-${id}">${yuzde(r)}</span></div>
      <input type="range" min="0" max="${def * 3}" step="1" value="${r}" data-tax="${id}" aria-label="${esc(name)}" style="--def:${(def / (def * 3) * 100).toFixed(1)}%">
      <div class="rw-taxs"><span>${esc(_t("Getiri"))} <b id="ty-${id}">${num1(row.v)}</b></span><span>${esc(_t("Memnuniyet"))} ${mbar(sat, sat >= 55 ? "#9db37a" : sat >= 30 ? "#d9a04a" : "#c0392b")} <b>${Math.round(sat)}</b></span><span class="pn-def">${esc(_t("olağan"))} ${yuzde(def)}</span></div></div>`;
  }).join("");
  const pols = Object.entries(POLICIES).map(([key, P]) => `<div class="rw-pol"><b>${esc(P.name)}</b><div>${P.opts.map(([v, n, info]) => `<button type="button" class="rw-chip${C.pol[key] === v ? " on" : ""}" data-pol="${key}:${v}" title="${esc(info)}">${esc(n)}</button>`).join("")}</div><small>${esc(P.opts.find(o => o[0] === C.pol[key])[2])}</small></div>`).join("");
  const ozet = `<div class="pn-money">${flow(inc, tin, "in", "⬆", _t("Gelir"))}${flow(out, tout, "out", "⬇", _t("Gider"))}<div class="pn-leg">${legend(inc)}</div><div class="pn-leg">${legend(out)}</div></div>` + acts + rep
    + `<p class="rw-tip">${esc(_t("Çağın yükü her ay devleti biraz aşındırır: fiyatlar yükselir, rüşvet yayılır, ocak bozulur. Sen tutmazsan devlet çöker."))}</p>`;
  const body = head + hub("fin", [
      { id: "ozet", icon: "💰", label: _t("Özet"), html: ozet },
      { id: "vergi", icon: "⚖", label: _t("Vergiler"), html: `<p class="rw-tip">${esc(_t("Kaydırarak oranı belirle; memnuniyet her ay yavaşça yeni orana göre değişir."))}</p><div class="rw-taxes">${taxes}</div>` },
      { id: "duzen", icon: "📜", label: _t("Düzen"), html: `<div class="rw-pols">${pols}</div>` },
      { id: "gidis", icon: "📈", label: _t("Gidişat"), html: C.hist.length < 3 ? empty("📈", _t("Grafik için birkaç ay geçmeli.")) : `<div class="pn-charts"><div><h4>💰 ${esc(_t("Hazine"))}</h4>${sparkSvg(C.hist, "gold", "#e8c27a")}</div><div><h4>⚖ ${esc(_t("Düzen"))}</h4>${sparkSvg(C.hist, "nizam", "#9db37a")}</div></div>` },
    ]);
  modal(_t("Hazine ve devlet idaresi"), `<div class="rw-fin pn">${body}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
  $("modal").classList.add("wide");
}
const monthIdxNow = () => G.y * 12 + G.m;
function techHtml() {
  const C = ensureCourt(G);
  const tops = Object.keys(C.bld).filter(p => C.bld[p].tophane && G.owner[p] === G.player).length;
  const ters = Object.keys(C.bld).filter(p => C.bld[p].tersane && G.owner[p] === G.player).length;
  const TI = { top: "💥", tufek: "🔫", tersane: "⚓", bahriye: "⛵" };
  const rows = TECHS.map(t => {
    const lv = C.tech[t.id] || 0, lock = techLock(G, t.id), cost = techCost(G, t.id), max = lv >= t.max;
    return `<div class="pn-tech${max ? " max" : ""}" title="${esc(t.info)}"><i>${TI[t.id] || "⚙"}</i><div><b>${esc(t.name)}</b><span class="pn-lv">${Array.from({ length: t.max }, (_, i) => `<u class="${i < lv ? "on" : ""}"></u>`).join("")}</span><small>${lv ? esc(t.levels[lv - 1]) : esc(_t("Henüz yok"))}${lv < t.max ? " → " + esc(t.levels[lv]) : ""}</small></div>
      ${max ? `<em class="pn-ok">✓</em>` : atolyeEksik(G, t.id) ? `<button type="button" class="b s main" data-atb="${HANGI[t.id]}"${kapali(G.c[G.player].gold < atolyeBedel(G, HANGI[t.id]) ? _t("Hazine yetmiyor.") : "")}>${esc(ATOLYE[HANGI[t.id]].buyut()) + bedel(atolyeBedel(G, HANGI[t.id]))}</button>` : `<button type="button" class="b s${lock ? "" : " main"}" data-tech="${t.id}"${kapali(lock || (G.c[G.player].gold < cost ? _t("Hazine yetmiyor.") : ""))}>${lock ? "🔒" : esc(_t("Geliştir")) + bedel(cost)}</button>`}</div>`;
  }).join("");
  return `<div class="pn-row2">${stat("💥", tops, _t("Tophane"))}${stat("⚓", ters, _t("Tersane"))}</div><p class="rw-tip">${esc(_t("Yeni basamak için akçe ve büyütülmüş atölye gerekir: fırını, kızağı ve harita odasını Tophane sayfasından büyütürsün. Yeni tersane ve tophaneyi şehir panelindeki İmar bölümünden yaptırabilirsin."))}</p><div class="pn-techs">${rows}</div>`;
}
function techModal() { keepScroll(_t("Ordu ve donanma"), techModal0); }
function techModal0() {
  modal(_t("Ordu ve donanma"), `<div class="pn">${strip(stat("⚙", Object.values(ensureCourt(G).tech).reduce((t, v) => t + v, 0), _t("Teknoloji")) + stat("💰", fmtN(G.c[G.player].gold), _t("Hazine"), "gold"))}${techHtml()}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
}
// Ordu kartı, şehir kartı: büyük sayı + çubuk + durum simgesi
function armyCard(a) {
  const st = a.path.length ? ["🚶", _t("yolda")] : a.ship ? ["⛵", _t("gemide")] : G.siege[a.p] && G.siege[a.p].by === a.o ? ["🔥", _t("kuşatıyor")] : ["⛺", _t("ordugâhta")];
  const gen = G.court && a.gen && G.court.p[a.gen] && G.court.p[a.gen].alive ? pname(a.gen) : a.gen === "murad" ? _t("Şehzade Murad") : "";
  return `<button type="button" class="pn-card" data-rwa="${a.id}" style="--c:${COUNTRIES[a.o].col}" title="${esc(st[1])}"><i class="pn-ci">⚔</i><b>${esc(PROV[a.p].name)}</b><strong>${kfmt(a.n)}</strong><span class="pn-cm">${esc(_t("Moral"))} ${mbar(a.mor * 100, a.mor < 0.4 ? "#d0574a" : "#d9b26a")}</span><em>${st[0]}</em>${gen ? `<small>🎖 ${esc(gen)}</small>` : ""}</button>`;
}
function fleetCard(f) {
  return `<button type="button" class="pn-card sea" data-rwf="${f.id}" style="--c:${COUNTRIES[f.o].col}"><i class="pn-ci">⛵</i><b>${esc(PROV[f.p].name)}</b><strong>${f.n} <small>${esc(_t("gemi"))}</small></strong><span class="pn-cm">${esc(_t("Moral"))} ${mbar(f.mor * 100, "#7fa6c9")}</span><em>${f.path ? "🌊" : "⚓"}</em>${G.court ? `<small>${esc(_t("Talim"))} ${mbar((f.xp || 0) * 100, "#9db37a")}</small>` : ""}</button>`;
}
function cityCard(p, extra = "") {
  const sg = G.siege[p], o = G.owner[p];
  return `<button type="button" class="pn-card city" data-rwpv="${p}" style="--c:${COUNTRIES[o].col}"><i class="pn-ci">${GEOport(p) ? "⚓" : "🏰"}</i><b>${esc(PROV[p].name)}</b><strong>💰 ${PROV[p].inc}</strong><span class="pn-fort"><small>${esc(_t("Kale"))}</small> ${"■".repeat(G.fort[p])}${"□".repeat(Math.max(0, 4 - G.fort[p]))}</span><em>${sg ? "🔥" : ""}</em>${extra}</button>`;
}
const pname = id => id === "sultan" ? _t("Padişah (bizzat)") : PASHAS[id] ? PASHAS[id].short : id;
// Ordunun terkibi (gösterim): kapıkulu, tımarlı sipahi, topçu, azap. Ocak disiplini kapıkulunun hâlini söyler.
function armyMix(a) {
  if (!G.court || G.player !== "osm") return "";
  if (a.mix) return unitMixHtml(a);
  const C = G.court, sp = C.pol && C.pol.timar === "sipahi" ? 0.5 : 0.4, kk = 0.24 + (C.pol && C.pol.devsirme === "agir" ? 0.06 : C.pol && C.pol.devsirme === "az" ? -0.06 : 0), tp = 0.04 + ((C.tech && C.tech.top) || 1) * 0.01;
  const parts = [[_t("Yeniçeri ve kapıkulu"), kk], [_t("Tımarlı sipahi"), sp], [_t("Topçu ve cebeci"), tp], [_t("Azap ve levend"), Math.max(0.05, 1 - kk - sp - tp)]];
  const d = C.disiplin, dw = d >= 70 ? _t("talimli") : d >= 45 ? _t("idare eder") : d >= 28 ? _t("gevşek") : _t("zorba");
  return `<div class="rw-mix">${parts.map(([n, f]) => `<span><small>${esc(n)}</small><b>${fmtN(Math.round(a.n * f / 100) * 100)}</b></span>`).join("")}<p class="rw-tip">${esc(_t("Ocak disiplini"))}: <b>${esc(dw)}</b></p></div>`;
}
function genLine(a, mine) {
  if (!G.court || (!mine && a.gen !== "murad")) return "";
  if (a.gen === "murad") return _t`<p class="rw-war">Başında: <b>Şehzade Murad</b></p>`;
  const P = a.gen && G.court.p[a.gen];
  return _t`<p class="rw-gen">Serdar: ${P && P.alive ? `<b>${esc(pname(a.gen))}</b> <span class="rw-stars">${"★".repeat(Math.round(P.sevk / 2))}</span>` : `<i>${esc(_t("yok"))}</i>`} ${btn(P && P.alive ? _t("Değiştir") : _t("Serdar ata"), "gen", a.id)}</p>`;
}
function courtSummary() {
  const C = G.court, sd = C.sadr && C.p[C.sadr] && C.p[C.sadr].alive ? PASHAS[C.sadr].short : _t("boş"), kp = C.kaptan && C.p[C.kaptan] && C.p[C.kaptan].alive ? PASHAS[C.kaptan].short : _t("boş");
  const M = C.murad, mt = !M ? "" : { manisa: _t("Manisa'da"), surgun: _t("Kefe'de sürgün"), kafes: _t("sarayda gözetimde"), isyan: _t("isyanda!"), olu: "", bekle: "", ilk: "", esir: _t("esir"), yakalandi: _t("esir") }[M.st];
  return _t`<p class="rw-court">Sadrazam <b>${esc(sd)}</b> · Kaptan Paşa <b>${esc(kp)}</b>${mt ? _t` · Murad: <b>${esc(mt)}</b>` : ""}</p>`;
}
function haremBas(hm) { const d = hm.dataset.hrm, i = d.indexOf(":"), k = d.slice(0, i), id = d.slice(i + 1); const r = k.startsWith("kiz") ? kizAct(G, k, id) : haremAct(G, k, id); if (r.err || r.text) toast(r.err || r.text); sound(r.err ? "hit" : "chime"); saveRealm(); renderAll(); if (!$("modal").hidden) haremModal(); else if (!r.err && ["ziyaret", "name", "kizhediye"].includes(k)) aileSevin(k === "name" ? "c" + id : k === "ziyaret" ? id : "aga"); }
function haremModal() { keepScroll(_t("Harem ve hanedan"), haremModal0); }
function haremModal0() {
  const H = ensureHarem(G); if (!H) return;
  const V = H.valide, S = H.haseki, K = kiz(G), live = H.kids.filter(k => k.alive), heir = live.find(k => k.id === H.veliaht);
  const head = strip(ring(H.huzur, goodCol(H.huzur), "🌹", _t("Haremin huzuru"))
    + (V.alive ? ring(V.sev, goodCol(V.sev), "👵", _t("Valide"), { tip: valAd(H) + " · " + _t("Gönlü") }) : "")
    + (S && S.alive ? ring(S.sev, goodCol(S.sev), "💐", _t("Haseki"), { tip: _t`Haseki ${S.name}` + " · " + _t("Gönlü") }) : "")
    + (K ? ring(K.nufuz, badCol(K.nufuz), "🗝", _t("Kızlarağası"), { tip: kizName(K) + " · " + _t("Nüfuz") }) : "") + `<span class="pn-sep"></span>`
    + stat("👶", live.length, _t("Çocuk")) + stat("🤴", live.filter(k => k.g === "e").length, _t("Şehzade")) + (heir ? stat("👑", esc(heir.name), _t("Veliaht"), "gold") : ""));
  modal(_t("Harem ve hanedan"), `<div class="pn">${head}${hub("harem", [
    { id: "har", icon: "🌹", label: _t("Harem"), html: haremHtml(G, "ust") },
    { id: "han", icon: "👶", label: _t("Hanedan"), badge: live.length || "", html: haremHtml(G, "kids") },
    { id: "kap", icon: "🗝", label: _t("Harem kapısı"), html: kizlarHtml(G) },
  ])}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
}
// Alt pencereler: üstte göstergeler, altta başlıklardan üretilen sekmeler (pano.js autoHub)
function subModal(title, head, body, key, icons, acts) {
  keepScroll(title, () => { modal(title, `<div class="pn">${head}${autoHub(key, body, icons)}</div>`, acts || [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm"); });
}
const LICON = { reaya: "🌾", esnaf: "🏪", ulema: "📿", asker: "🛡", saray: "🏰" };
function halkModal() {
  const A = ensureAdl(G), wait = Math.max(0, A.next - monthIdx(G));
  const head = strip(ring(A.v, goodCol(A.v), "⚖", _t("Adalet")) + `<span class="pn-sep"></span>` + LAYERS.map(([k, n]) => ring(A.k[k], goodCol(A.k[k]), LICON[k], n)).join("") + `<span class="pn-sep"></span>` + stat("⏳", wait ? _t`${wait} ay` : _t("bu ay"), _t("Adalet Divanı"), "", _t("Halkın şikâyetlerinin dinleneceği sıradaki divan")));
  subModal(_t("Halk ve adalet"), head, halkHtml(G), "halk", [["Adalet", "⚖"], ["Halkın gönlü", "🫂"], ["Son hükümler", "📜"], ["Kadı teftişi", "🔍"]]); yanDiz($("m-body"), "halk");
}
function ocakModal() {
  const O = ensureOcak(G), C = G.court, U = C.ulema, nx = Math.max(0, O.next - monthIdx(G));
  const head = strip(stat("🛡", kfmt(O.mevcud), _t("Nefer"), "gold") + ring(O.moral, goodCol(O.moral), "🔥", _t("Moral")) + ring(C.disiplin, goodCol(C.disiplin), "⚔", _t("Disiplin")) + ring(U.rel, goodCol(U.rel), "📿", _t("Ulema"))
    + stat("💰", nx ? _t`${nx} ay` : _t("bu ay"), _t("Ulufeye kalan"), O.gecik ? "bad" : "", _t("Sıradaki asker maaşı")) + stat("🔫", O.tufek + "/3", _t("Tüfek talimi")) + (() => { const Y = ensureYk(G); return stat("📜", yuzde(Math.round(Y.esame)), _t("Sahte kayıt"), Y.esame >= 16 ? "bad" : "", _t("Tahmini sahte nefer: defterde yazılı ama gerçekte olmayan asker. Rüşvet ve gevşek disiplinle büyür, ulufeyi boşa harcatır.")); })());
  subModal(_t("Ocak ve ulema"), head, ocakHtml(G), "ocak", [["Yeniçeri Ocağı", "🛡"], ["Ulema", "📿"], ["Kanunname", "📜"], ["Sultan külliyesi", "🕌"]]); yanDiz($("m-body"), "ocak");
}
function mevsimBas(k) {
  const eski = !$("modal").hidden, r = mevsimAct(G, k); if (r.err || r.text) toast(r.err || r.text); sound(r.err ? "hit" : k === "misir" ? "yel" : k === "tagsis" ? "coin" : "chime"); if (!r.err) ambarOldu(k); saveRealm(); renderAll(); if (eski) mevsimModal();
}
function mevsimModal() {
  const M = ensureMev(G), S = seasonOf(G.m), cap = ambarCap(M), SI = { kis: "❄", bahar: "🌱", yaz: "☀", guz: "🍂" };
  const head = strip(stat(SI[S.id] || "🌦", esc(S.t), _t("Mevsim"), "gold") + ring(M.ambar / cap * 100, goodCol(M.ambar / cap * 100), "🌾", _t("Devlet ambarı"), { val: Math.round(M.ambar * 10) })
    + ring(M.ayar, M.ayar >= 90 ? "#9db37a" : M.ayar >= 75 ? "#d9a04a" : "#d0574a", "🪙", _t("Akçenin ayarı")) + stat("🏷", "×" + M.fiyat.toFixed(2), _t("Fiyatlar")));
  subModal(_t("Mevsim ve ambar"), head, mevsimHtml(G), "mev", [["#0", SI[S.id] || "🌦"], ["Devlet ambarı", "🌾"], ["Akçe ve fiyatlar", "🪙"], ["Son olaylar", "📜"]]);
}
function elciBas(k) {   // düğme ya da sürüklenen figür
  const eski = !$("modal").hidden, c = k.startsWith("gonder:") ? k.slice(7) : "", v = c && G.c.osm.rel[c] || 0, r = elciAct(G, k);
  if (r.scene) { closeModal(); sound("chime"); return showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); }
  const f = Math.round((G.c.osm.rel[c] || 0) - v); if (!r.err && c) elciOldu(G, k, f); if (r.err || (r.text && (eski || U.sek !== "elci"))) toast(r.err || r.text); sound(r.err ? "hit" : c ? "nal" : "chime"); saveRealm(); renderAll(); if (eski) elciModal();
}
function elciModal() {
  const E = ensureElc(G), me = G.c[G.player];
  const head = strip(stat("⭐", Math.round(me.pres), _t("Şan"), "gold") + stat("🏅", Object.keys(E.unv).filter(k => E.unv[k]).length, _t("Unvanlar")) + stat("🤝", me.allies.length, _t("Müttefikler")) + stat("⚔", me.wars.length, _t("Savaşta"), me.wars.length ? "bad" : ""));
  subModal(_t("Elçiler ve bayramlar"), head, elciHtml(G), "elci", [["Bayramlar", "🌙"], ["Yabancı elçiler", "🕊"], ["Unvanlar", "🏅"]]);
}
function istBas(k) {   // düğme ya da haritaya bırakılan figür; pencere yalnız pencereden basılınca yenilenir
  if (k.startsWith("ag:") && kilitli("casus")) return; const eski = !$("modal").hidden, r = istAct(G, k); if (r.err || r.text) toast(r.err || r.text); sound(r.err ? "hit" : k.startsWith("fesat") ? "ates" : "chime"); if (!r.err && k.startsWith("ag:")) gizliKon(k.slice(3)); saveRealm(); renderAll(); if (eski) istModal();
}
function istModal() {
  const I = ensureIst(G), nets = Object.keys(I.net).filter(k => I.net[k]).length;
  const head = strip(ring(I.kor, badCol(I.kor), "☠", _t("Korsan tehdidi")) + stat("🕵", nets, _t("Casus ağları")) + stat("👁", I.haf || 0, _t("Hafiyeler")) + (I.gelir ? stat("🐪", Math.round(I.gelir), _t("Ticaret"), "ok") : ""));
  subModal(_t("İstihbarat ve ticaret"), head, istHtml(G), "ist", [["Ticaret yolları", "🐪"], ["Akdeniz'de korsanlar", "☠"], ["İstihbarat", "🕵"], ["Son raporlar", "📨"], ["Son işler", "📜"]]);
}
// ------------------------------------------------------------ 0.98: eyaletler ve beylerbeyileri
const EYKI = { duz: "⚖", gel: "💰", sik: "📣", bag: "🤝" };
const eyCol = (k, v) => k === "sik" ? badCol(v) : goodCol(v);
function eyCard(id) {
  const x = G.court.ey.e[id], r = reported(G, id), y = Math.max(0, Math.floor((monthIdx(G) - x.v.since) / 12));
  const bars = ["duz", "gel", "sik", "bag"].map(k => `<em title="${esc(EYKN[k]())} ${r[k]}">${EYKI[k]}${mbar(r[k], eyCol(k, r[k]))}</em>`).join("");
  const badge = (x.sal ? `<span>🏦 ${esc(_t("salyane"))}</span>` : "") + (x.fer ? `<span>📜 ${esc(FERMAN[x.fer.t].t())}</span>` : "") + (x.sk >= 7 ? `<span class="bad">📣 ${esc(_t("şikâyet birikiyor"))}</span>` : "");
  return `<button type="button" class="pn-ey${x.sal ? " sal" : ""}" data-eyd="${id}"><i>${eyIcon(id)}</i><b>${esc(eyName(id))}</b><small>${esc(unvan(x.v.nm))} · ${esc(y ? _t`${y} yıl` : _t("yeni atandı"))}</small><span class="pn-ey4">${bars}</span><u title="${esc(r.src === "muf" ? _t("Müfettişin defteri") : _t("Valinin kendi raporu"))}">${r.src === "muf" ? "🔍" : "📜"}</u>${badge ? `<span class="pn-eyb">${badge}</span>` : ""}</button>`;
}
function eyaletModal() {
  keepScroll(_t("Eyaletler"), () => {
    const E = ensureEy(G), ids = Object.keys(E.e), S = eySummary(G), now = monthIdx(G);
    const head = strip(stat("🗺", ids.length, _t("Eyalet"), "gold") + (S ? ring(S.duz, goodCol(S.duz), "⚖", _t("Düzen (arz)")) + stat("🏦", S.sal, _t("Salyaneli")) + stat("📣", S.sk, _t("En çok şikâyet"), S.sk >= 7 ? "bad" : "") : "")
      + stat("🐎", E.sey ? (E.sey.to === "edirne" ? _t("Edirne") : _t("Bursa")) : now - E.seyAt < 24 ? _t`${24 - (now - E.seyAt)} ay` : _t("hazır"), _t("Seyahat"), E.sey ? "ok" : "", _t("Padişahın eyalet seyahati. İki yılda bir.")));
    const cards = ids.length ? `<div class="pn-leg ey">${["duz", "gel", "sik", "bag"].map(k => `<span>${EYKI[k]} ${esc(EYKN[k]())}</span>`).join("")}<span>📜 ${esc(_t("Valinin kendi raporu"))}</span><span>🔍 ${esc(_t("Müfettişin defteri"))}</span></div><div class="pn-eys">${ids.map(eyCard).join("")}</div>` : empty("🗺", _t("Elinde büyük bir eyalet kalmadı."));
    const tip = `<p class="rw-tip">${esc(_t("Rakamlar valinin kendi raporudur (📜); dürüst olmayan vali eyaleti olduğundan iyi gösterir. Müfettiş gönderirsen ya da seyahate çıkarsan bir yıl boyunca gerçeği görürsün (🔍)."))}</p>`;
    const fer = ids.filter(id => E.e[id].fer).map(id => `<div class="rw-row"><b>${eyIcon(id)} ${esc(eyName(id))}</b><span>${FERMAN[E.e[id].fer.t].ic} ${esc(FERMAN[E.e[id].fer.t].t())}</span><em>${esc(_t`${Math.max(0, E.e[id].fer.due - now)} ay`)}</em></div>`).join("") + Object.keys(E.mufGo || {}).map(id => `<div class="rw-row"><b>${eyIcon(id)} ${esc(eyName(id))}</b><span>🔍 ${esc(_t("Müfettiş"))}</span><em>${esc(_t`${Math.max(0, E.mufGo[id] - now)} ay`)}</em></div>`).join("");
    const WHY = { azl: _t("görevden alındı"), musadere: _t("mala el koyma"), isyan: _t("isyan etti"), olum: _t("vefat etti") };
    const sic = (E.hist || []).slice().reverse().slice(0, 12).map(h => `<div class="rw-row"><b>${esc(unvan(h.nm))}</b><span>${eyIcon(h.e)} ${esc(eyName(h.e))} · ${esc(_t`${Math.max(1, Math.round(h.ay / 12))} yıl`)}</span><span style="color:${goodCol(h.duz)}">⚖ ${h.duz}</span><em>${esc(WHY[h.why] || "")}</em></div>`).join("");
    const seyN = E.sey ? _t("Padişah zaten yolda.") : now - E.seyAt < 24 ? _t`Yeni seyahat için ${24 - (now - E.seyAt)} ay var.` : G.court.pad && G.court.pad.sefer ? _t("Sefer sürerken seyahate çıkılmaz.") : "";
    const sey = (to, ad, ey) => satir("🐎", ad, ey, `<button type="button" class="b s main" data-ey="sey:${to}"${kapali(seyN)}>${esc(_t("Yola çık"))}${bedel(scaledCost(G, 6))}</button>`);
    const seyH = `<div class="pn-satlar">${sey("edirne", _t("Edirne'ye seyahat"), _t("Rumeli ve Budin'i görürsün"))}${sey("bursa", _t("Bursa'ya seyahat"), _t("Anadolu ve Şam'ı görürsün"))}</div><p class="pn-not">${esc(E.sey ? _t`Padişah yolda: ${E.sey.to === "edirne" ? _t("Edirne") : _t("Bursa")}. ${Math.max(0, E.sey.back - now)} ay sonra dönecek.` : _t("Üç ay sürer. O eyaletlerde düzen ve bağlılık artar, şikâyet azalır; bir yıl boyunca gerçek hâllerini görürsün. Ama padişah uzaktayken sarayda fesat büyür."))}</p>`;
    const body = hub("ey", [
      { id: "ey", icon: "🗺", label: _t("Eyaletler"), html: cards + tip },
      { id: "yol", icon: "📜", label: _t("Yoldaki fermanlar"), badge: ids.filter(id => E.e[id].fer).length || "", html: fer || empty("📜", _t("Yolda ferman ya da müfettiş yok.")) },
      { id: "sey", icon: "🐎", label: _t("Seyahat"), html: seyH },
      { id: "sic", icon: "📚", label: _t("Valilerin sicili"), html: sic || empty("📚", _t("Henüz görevden ayrılan vali yok.")) },
    ]);
    modal(_t("Eyaletler"), `<div class="pn">${head}${body}</div>`, [{ text: _t("Kapat") }], "", true);
    $("modal").classList.add("rwm");
  });
}
function eyDetail(id) {
  const E = ensureEy(G), x = E.e[id]; if (!x) return eyaletModal();
  const r = reported(G, id), now = monthIdx(G), y = Math.max(0, Math.floor((now - x.v.since) / 12)), seen = r.src === "muf";
  const KIND = { kul: _t("kapıkulu"), yerli: _t("yerli bey"), peskes: _t("peşkeşle gelen"), eski: _t("eski vali") };
  const head = strip(["duz", "gel", "sik", "bag"].map(k => ring(r[k], eyCol(k, r[k]), EYKI[k], EYKN[k]())).join("") + `<span class="pn-sep"></span>` + stat(seen ? "🔍" : "📜", seen ? _t("Defter") : _t("Arz"), _t("Kaynak"), seen ? "ok" : "", seen ? _t`${x.seen - now} ay daha` : ""));
  const pb = (ic, t, k, o = {}) => `<button type="button" class="pn-ib${o.danger ? " danger" : ""}" data-ey="${k}:${id}" ${kapali(o.dis) || ` title="${esc(o.tip || t)}"`}>${ic}<span>${esc(t)}</span>${o.c ? bedel(o.c) : ""}</button>`;
  const info = `<div class="rw-pal"><b>👳 ${esc(unvan(x.v.nm))}</b><small>${esc([_t`${eyName(id)} beylerbeyi`, KIND[x.v.kind] || "", y ? _t`${y} yıldır görevde` : _t("yeni atandı")].filter(Boolean).join(" · "))}</small>`
    + `<p>${esc(_t("Hüner"))} ${x.v.hb}/10 · ${esc(_t("Dürüstlük"))} ${seen && !x.bribed ? Math.round(x.v.dur) : "?"} · ${esc(_t("Gelir payı"))} 💰 ${eyInc(G, id)}${x.sal ? " · " + esc(_t("salyaneli")) : ""}</p>`
    + `<p class="rw-tip">${esc(y >= 5 ? _t("Uzun süredir görevde: eyaleti iyi tanıyor, ama İstanbul'a bağlılığı yavaşça azalıyor.") : _t("Görevde yerleşiyor; her yıl eyaleti biraz daha iyi tanıyacak."))}</p>`
    + `<span class="rw-ps">📣 ${esc(_t("Şikâyet defteri"))} ${mbar(Math.min(100, x.sk * 10), badCol(x.sk * 10))} <em>${Math.round(x.sk)}/10</em></span></div>`;
  const acts = tiles(pb("🧥", _t("Hil'at gönder"), "hil", { c: scaledCost(G, 3), dis: now - x.hilAt < 12 && _t("Bu valiye bu yıl hil'at gitti."), tip: _t("Bağlılığı artırır. Yılda bir.") })
    + pb("🔍", _t("Müfettiş gönder"), "muf", { c: scaledCost(G, 3), dis: E.mufGo && E.mufGo[id] ? _t("Müfettiş zaten yolda.") : now - x.mufAt < 12 && _t("Bu eyalete bu yıl müfettiş gitti."), tip: _t("İki ay sonra gerçek karne gelir; bir yıl görünür kalır.") })
    + pb("🏦", x.sal ? _t("Hazineye bağla") : _t("Salyaneli yap"), "sal", { tip: _t("Salyaneli eyaletin gelirinin bir kısmı eyalette kalır: düzen ve bağlılık artar, hazineye az gelir.") })
    + pb("✖", _t("Görevden al"), "azl", { danger: 1, dis: now - x.azlAt < 6 && _t("Vali daha yeni atandı.") }), "side");
  const fer = `<h3 class="hk-h">📜 ${esc(_t("Ferman gönder"))}</h3>` + (x.fer ? `<p>${esc(_t`${FERMAN[x.fer.t].t()} fermanı yolda: ${Math.max(0, x.fer.due - now)} ay.`)}</p>` : tiles(Object.keys(FERMAN).map(k => pb(FERMAN[k].ic, FERMAN[k].t(), k, { c: scaledCost(G, FERMAN[k].cost), tip: FERMAN[k].d() })).join(""), "side") + `<p class="rw-tip">${esc(_t("Ferman bir iki ayda varır. Valinin bağlılığı ne kadar azsa sürüncemede kalma ihtimali o kadar çok."))}</p>`);
  keepScroll(_t`${eyName(id)} eyaleti`, () => { modal(_t`${eyName(id)} eyaleti`, `<div class="pn">${head}${info}${acts}${fer}</div>`, [{ text: "↩ " + _t("Eyaletler"), fn: () => eyaletModal() }, { text: _t("Kapat") }], "", true); $("modal").classList.add("rwm", "eyt"); });
}
function eyTasHtml() {
  const S = eySummary(G); if (!S) return "";
  return `<div class="rw-pal"><b>🗺 ${esc(_t("Eyaletler ve beylerbeyileri"))}</b><small>${esc(_t`${S.n} eyalet · ortalama düzen ${S.duz} (valilerin raporu) · ${S.sal} salyaneli`)}</small><button type="button" class="b s" data-rw="eyalet">${esc(_t("Eyaletleri aç"))}</button></div>`;
}
function enderunModal() {
  const E = ensureEnd(G);
  const head = strip(stat("🎓", E.pupils.length, _t("İç oğlanları"), "gold") + stat("🏛", E.grads.length, _t("Yetişen vezirler")) + stat("⏳", _t`${Math.max(0, E.next - monthIdx(G))} ay`, _t("Yeni oğlanlar"), "", _t("Yeni devşirme oğlanların gelişi")));
  subModal(_t("Enderun Mektebi"), head, enderunHtml(G), "end", [["Enderun Mektebi", "🏫"], ["İç oğlanları", "🎓"], ["Enderun'dan yetişen vezirler", "🏛"]]);
}
function courtModal() { keepScroll(_t("Divan"), courtModal0); }
function pashaCard(id) {
  const C = G.court, P = C.p[id], d = PASHAS[id], A = armyOfPasha(G, id);
  const off = C.sadr === id ? ["📜", _t("Sadrazam")] : C.kaptan === id ? ["⚓", _t("Kaptan Paşa")] : ["⚖", _t("Vezir")];
  const ini = (d.short || d.name).replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü]+/, "").charAt(0);
  const hue = [...id].reduce((t, ch) => t + ch.charCodeAt(0), 0) * 37 % 360;
  const pb = (k, t, act, o = {}) => `<button type="button" class="pn-ib${o.danger ? " danger" : ""}" data-rwp="${act}:${id}" title="${esc(t)}">${k}<span>${esc(o.l || t)}</span>${o.c ? bedel(o.c) : ""}</button>`;
  return `<div class="pn-pasha${P.sad < 25 ? " bad" : ""}" title="${esc(d.bio)}">
    <div class="pn-pav" style="--h:${hue}"><canvas class="pn-face" data-pface="${id}" aria-hidden="true"></canvas><em title="${esc(off[1])}">${off[0]}</em></div>
    <div class="pn-pai"><b>${esc(d.name)}</b><small>${esc(off[1])} · ${esc(_t`${pashaAge(G, id)} yaşında`)}${P.saved ? " · 🤝" : ""}${P.hoca ? " · 🎓" : ""}</small>
      <span class="pn-sk"><span>${esc(_t("Sevk"))} <b>${P.sevk}</b></span><span>${esc(_t("Siyaset"))} <b>${P.siyaset}</b></span><span>${esc(_t("Deniz"))} <b>${P.deniz}</b></span><span title="${esc(A ? _t("Ordu: ") + PROV[A.p].name : _t("İstanbul'da"))}">${A ? "⚔ " + esc(PROV[A.p].name) + " · " + kfmt(A.n) : "📍 " + esc(_t("İstanbul"))}</span></span>${bondRow(P)}</div>
    ${ring(P.sad, P.sad < 25 ? "#d0574a" : P.sad < 45 ? "#d9a04a" : "#9db37a", "❤", _t("Sadakat"), { cls: "sm" })}
    <div class="pn-pacts">${pb("🎁", _t("Bahşiş ver"), "bahsis", { l: _t("Bahşiş"), c: scaledCost(G, 10) })}${C.sadr !== id ? pb("📜", _t("Sadrazam yap"), "sadr", { l: _t("Sadrazam") }) : ""}${C.kaptan !== id ? pb("⚓", _t("Kaptan Paşa yap"), "kaptan", { l: _t("Kaptan") }) : ""}${C.sadr === id || C.kaptan === id ? pb("⬇", _t("Görevden al"), "azl") : ""}${pb("☠", _t("İdam"), "katl", { danger: true, l: _t("Katl") })}</div></div>`;
}
function courtModal0() {
  const C = G.court, H = C.has, d = Math.round(C.disiplin);
  const sd = C.sadr && C.p[C.sadr] && C.p[C.sadr].alive ? PASHAS[C.sadr].short : "—", kp = C.kaptan && C.p[C.kaptan] && C.p[C.kaptan].alive ? PASHAS[C.kaptan].short : "—";
  const head = strip(stat("👑", esc(G.c.osm.ruler[0]), _t`${sultanAge(G)} yaşında · saltanatın ${reignYear(G)}. yılı`, "gold")
    + stat("📜", esc(sd), _t("Sadrazam")) + stat("⚓", esc(kp), _t("Kaptan Paşa")) + `<span class="pn-sep"></span>`
    + (H && H.alive ? ring(H.sad, goodCol(H.sad), "🛡", _t("Has oda")) : ring(0, "#d0574a", "🛡", _t("Has oda boş")))
    + ring(d, goodCol(d), "🛡", _t("Disiplin")) + (C.plot != null ? ring(C.plot, badCol(C.plot), "🗡", _t("Fesat"), { tip: _t("Saraydaki gizli fısıltılar ve suikast tehlikesi.") }) : ""));
  const rows = alivePashas(G).map(pashaCard).join("");
  const dead = Object.keys(PASHAS).filter(id => C.p[id] && !C.p[id].alive && C.p[id].cause !== "emekli").slice(-12).map(id => `<span title="${esc(causeWord(C.p[id].cause))}">🪦 ${esc(PASHAS[id].short)}</span>`).join("");
  const P = palaceParts();
  modal(_t("Divan"), `<div class="pn">${head}${hub("divan", [
    { id: "pad", icon: "👑", label: _t("Padişah"), html: P.pad },
    { id: "vez", icon: "📜", label: _t("Vezirler"), badge: alivePashas(G).length, html: _t`<p class="rw-tip">Sadrazamın siyaset becerisi hazine gelirini, Kaptan Paşa'nın deniz becerisi bütün donanmanı güçlendirir. Serdarlar ordularına sevk becerisi kadar güç katar. Sadakati düşen paşa ordusuyla isyan edebilir.</p>` + `<div class="pn-pashas">${rows}</div>${dead ? `<p class="pn-dead">${dead}</p>` : ""}` + P.makam },
    { id: "tas", icon: "🗺", label: _t("Taşra"), html: P.tas },
    { id: "mec", icon: "🕌", label: _t("Meclis"), badge: C.kn && C.kn.arz.length + (C.kn.sal && !C.kn.sal.kar ? 1 : 0), html: P.mec },
    { id: "sar", icon: "🏰", label: _t("Saray"), html: P.sar },
  ])}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm", "wide");
  yanDiz($("m-body"), "divan"); paintFaces();
}
// Vezir kartlarında yüz: sadakat ifadeden okunur
function paintFaces() {
  document.querySelectorAll("#modal canvas[data-pface]").forEach(cv => {
    const id = cv.dataset.pface, dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth || 48, h = cv.clientHeight || 48;
    cv.width = w * dpr; cv.height = h * dpr; const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawTalker(ctx, w / 2, h * 2.05, h * 2.6, "sen", { t: 1.2, look: PASHA_LOOK(id), expr: exprOf(G, id) || "dusunceli" });
  });
}
// Güven, saygı, sevgi: sadakat bu üçünden beslenir
function bondRow(P) {
  if (P.guv == null) return "";
  const B = [[_t("Güven"), P.guv, "#7fa6c9", _t("Sözüne ve verdiğin makama inanır. Görevden alma ve idam düşürür.")], [_t("Saygı"), P.say, "#d8b060", _t("Gücünü tanır. Zafer ve sert kararlar yükseltir; bozgun düşürür.")], [_t("Sevgi"), P.sev, "#c97a8a", _t("Sana gönülden bağlıdır. Bahşiş ve iyilik yükseltir.")]];
  return `<span class="rw-bonds">${B.map(([n, v, c, tip]) => `<span title="${esc(tip)}"><small>${esc(n)}</small>${bar(v / 100, c)}</span>`).join("")}</span>`;
}
// Has oda ve Ocak: padişahın canı ve yeniçerinin hâli
function palaceParts() {
  const C = G.court, H = C.has, box = h => h ? `<div class="rw-palace">${h}</div>` : "";
  let pad = "";
  if (C.sehzade && C.traits) {
    const keys = ["zeka", "gozlem", "sabir", "cesaret", "kuvvet", "siyasi", "ikna", "sosyal"].filter(k => C.traits[k] != null);
    const TI = { zeka: "🧠", gozlem: "👁", sabir: "⏳", cesaret: "🦁", kuvvet: "💪", siyasi: "🏛", ikna: "🗣", sosyal: "🤝" };
    const rows = keys.map(k => { const v = Math.round(C.traits[k]), dd = Math.round((C.tgain || {})[k] || 0); return `<span class="pn-trt"><i>${TI[k] || "•"}</i><small>${esc(TRAIT_TR[k] || k)}</small>${mbar(v, "#d9b26a")}<b>${v}</b>${dd ? `<em class="${dd > 0 ? "ok" : "bad"}">${dd > 0 ? "+" : ""}${dd}</em>` : ""}${HUY_IS[k] ? `<u>${esc(HUY_IS[k]())}</u>` : ""}</span>`; }).join("");
    pad += `<div class="rw-pal pn-sul"><b>👑 ${esc(G.c.osm.ruler[0])}</b><small>${esc(_t`${sultanAge(G)} yaşında · saltanatın ${reignYear(G)}. yılı`)}</small>${yaradilis(G) ? `<p class="rw-tip"><b>${esc(yaradilis(G)[1])}.</b> ${esc(yaradilis(G)[2])}</p>` : ""}<div class="pn-trts">${rows}</div><p class="rw-tip">${esc(_t("Adil hükümler zekâyı ve gözlemi, seferler cesareti, elçilikler iknayı geliştirir; divan tecrübesi her ay birikir. Yaş ilerledikçe kuvvet azalır."))}</p></div>`;
  }
  pad += gunHtml(G) + vazifeHtml(G) + seyirHtml(G);
  let sar = sarayHtml(G);
  if (H && H.alive) {
    const w = H.sad >= 70 ? _t("canını verir") : H.sad >= 45 ? _t("sadık") : _t("gönülsüz");
    const plot = H.sad >= 50 ? (C.plot >= 45 ? _t("Sarayda tehlikeli fısıltılar var.") : C.plot >= 25 ? _t("Bazı paşalar gizli gizli görüşüyor.") : _t("Saray sakin.")) : _t("Has odabaşı sana pek bir şey anlatmıyor.");
    sar += `<div class="rw-pal"><b>🛡 ${esc(H.name)}</b><small>${_t("Has odabaşı · canının bekçisi")}</small><span class="rw-ps">${_t("Sadakat")} ${bar(H.sad / 100, H.sad < 40 ? "#c0392b" : "#9db37a")} <em>${esc(w)}</em></span><p>${esc(plot)}${C.guard > 0 ? esc(_t(" Muhafız iki katı.")) : ""}</p><button type="button" class="b s" data-rwp="hasihsan:x">${esc(_t("İhsan ver"))}${bedel(scaledCost(G, 4))}</button></div>`;
  } else sar += `<div class="rw-pal bad"><b>🛡 ${esc(_t("Has oda boş"))}</b><p>${esc(_t("Kapında seni koruyacak güvendiğin bir adam yok."))}</p><button type="button" class="b s" data-rwp="hasyeni:x">${esc(_t("Yeni has odabaşı seç"))}</button></div>`;
  const d = Math.round(C.disiplin), dw = d >= 70 ? _t("talimli ve itaatkâr") : d >= 45 ? _t("idare eder") : d >= 28 ? _t("gevşek") : _t("zorbalık kapıda");
  const can = C.done.drill == null || monthIdx(G) - C.done.drill >= 2;
  sar += `<div class="rw-pal"><b>🛡 ${esc(_t("Yeniçeri Ocağı"))}</b><small>${esc(_t("Kapıkulu askerinin hâli"))}</small><span class="rw-ps">${_t("Disiplin")} ${bar(d / 100, d < 35 ? "#c0392b" : "#d8b060")} <em>${esc(dw)}</em></span><p class="rw-tip">${esc(_t("Talim disiplini artırır, askerin moralini biraz yükseltir. İki ayda bir yapılabilir."))}</p><button type="button" class="b s" data-rwp="talim:x"${kapali(can ? "" : _t("Talim iki ayda bir yapılır."))}>⚔ ${esc(_t("Talim yaptır"))} (${sayi(drillCost(G))})</button></div>`;
  sar += harpHtml(G);
  return { pad: box(ahdHtml(G) + krizHtml(G) + yoklamaHtml(G) + hafizaHtml(G) + pad), makam: box(makamHtml(G)), tas: box(eyTasHtml() + tabiHtml(G) + celaliHtml(G) + ahvalHtml(G) + uzakHtml(G)), mec: box(kanunArzHtml(G) + meclisHtml(G) + saltHtml(G) + kanunHtml(G) + ilimHtml(G)), sar: box(sar) };
}
function genModal(aid) {
  const C = G.court, a = G.armies.find(x => x.id === aid); if (!a) return;
  const ids = [...(C.p.sultan && C.p.sultan.alive ? ["sultan"] : []), ...alivePashas(G)];
  const iyi = Math.max(...ids.filter(id => id !== "sultan").map(id => C.p[id].sevk));
  const rows = ids.map(id => { const P = C.p[id], A = armyOfPasha(G, id), pad = id === "sultan", bu = A && A.id === aid, d = Math.round(P.sad); return `<button type="button" class="srd-k${bu ? " on" : ""}" data-rwg="${aid}:${id}"><span class="srd-f"><canvas data-pface="${id}" aria-hidden="true"></canvas></span><span class="srd-m"><b>${esc(pname(id))}</b><i class="srd-g" aria-label="${esc(_t("sevk"))} ${P.sevk}">${Array.from({ length: 10 }, (_, k) => `<u${k < P.sevk ? ' class="d"' : ""}></u>`).join("")}</i><small>${bu ? "✓ " + esc(_t("Bu ordunun başında")) : A ? "⚔ " + esc(PROV[A.p].name) : pad ? esc(_t("Asker coşar")) : `${esc(_t("Sadakat"))} <em class="${d < 40 ? "bad" : ""}">${d}</em>`}</small></span>${!pad && P.sevk === iyi ? `<strong>${esc(_t("En iyi"))}</strong>` : ""}</button>`; }).join("");
  modal(_t("Serdar seç"), _t`<p class="rw-tip">Serdarın sevk becerisi meydan savaşında ve kuşatmada güç katar. Padişah bizzat sefere çıkarsa askerin morali yükselir; ama bozgunda yaralanabilir.</p><div class="srd">${rows}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm"); paintFaces();
}
// Tarafını kur (2.69): yanında yeterli güç yoksa emir yürümez; neden yürümediğini ve ne gerektiğini söyler
function kilitli(k) {
  const L = kilit(G, k); if (!L) return false; sound("hit");
  modal(_t("Emrin yürümedi"), "", [{ text: _t("Tarafını kur"), main: true, fn: () => act("taraf", L.eksik[0] || "") }, { text: _t("Kapat"), small: true }], `<div class="klt">${simgeSvg("kilit")}<p>${esc(L.red)}</p><p class="klt-g">${esc(kilitSoz(G, L))}</p></div>`);
  return true;
}
const bosMu = m => { const id = G.court[m]; return !(id && G.court.p[id] && G.court.p[id].alive); };   // boş makam her zaman doldurulur
function courtAct(kind, id) {
  if (((kind === "sadr" || kind === "kaptan") && !bosMu(kind) || kind === "azl" || kind === "mkazl") && kilitli("atama") || kind === "katl" && kilitli("katl") || kind === "kanun" && kilitli("kanun")) return renderSayfa();
  const eski = !$("modal").hidden, don = () => { if (eski) courtModal(); };   // sayfadan basıldıysa eski pencere açılmaz
  if (kind === "hasihsan") { const e = hasIhsan(G); toast(e || _t("Has odabaşı ihsanı aldı; sadakati arttı.")); sound(e ? "hit" : "coin"); }
  if (kind === "hasyeni") { newHas(G); toast(_t`${G.court.has.name} has odabaşı oldu.`); sound("chime"); }
  if (kind === "talim") { const e = drill(G); toast(e || _t("At Meydanı'nda talim yapıldı. Ocağın disiplini arttı.")); sound(e ? "hit" : "chime"); }
  if (kind === "sadr" || kind === "kaptan") { setOffice(G, kind, id); toast(PASHAS[id].short + (kind === "sadr" ? _t(" sadrazam oldu.") : _t(" Kaptan Paşa oldu."))); sound("chime"); }
  if (kind === "bahsis") { const e = bribe(G, id); if (e) { toast(e); sound("hit"); } else { toast(PASHAS[id].short + _t(" keseyi aldı. Sadakati arttı; rüşvet de.")); sound("coin"); } }
  if (kind === "tebdil" && narhSirasi(G)) { const g0 = G; closeModal(); U.busy = true; filmOynat("tebdil", G, { bg: "sehir", who: [] }).then(() => { if (G !== g0 || !U.open) { U.busy = false; return; } narhBasla(G); return narhAc(G, { yaz: r => narhYaz(G, r) }); }).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return; }
  if (kind === "tebdil") { const r = tebdilScene(G); if (r.err) { toast(r.err); sound("hit"); } else { closeModal(); U.busy = true; filmOynat("tebdil", G, r.scene).then(() => { U.busy = false; if (U.open) showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); }); return; } }
  if (kind === "konus") { const s = pasaKonus(G, id); if (!s) return; closeModal(); sound("chime"); return showCourt(s, G, () => { renderAll(); saveRealm(); }); }
  if (kind === "gun") { const n = gunAct(G, id); if (n) { toast(_t("Günlerin artık şöyle geçecek: ") + n); sound("page"); } }
  if (kind === "thil" || kind === "tazl" || kind === "hhed" || kind === "akin") { const r = tabiAct(G, kind, id); if (r && r.scene) { closeModal(); showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); return; } if (r) { toast(r.err || r.text); sound(r.err ? "hit" : "page"); } }
  if (kind === "celsef" || kind === "celsan") { const r = celaliAct(G, kind); if (r) { toast(r.err || r.text); sound(r.err ? "hit" : "page"); } }
  if (["muk", "bez", "ocak", "elci", "senlik"].includes(kind)) {
    if (kind === "elci" && id === "sel") { const sel = document.querySelector(".mc-to"); id = sel ? sel.value : ""; }
    const r = meclisAct(G, kind, id);
    if (r && r.scene) { closeModal(); showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); return; }
    if (r) { toast(r.err || r.text); sound(r.err ? "hit" : kind === "ocak" ? "coin" : "page"); }
  }
  if (["cuma", "tahrir", "perhiz", "esref"].includes(kind)) {
    const r = saltAct(G, kind, id);
    if (r && r.scene) { closeModal(); showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); return; }
    if (r) { toast(r.err || r.text); sound(r.err ? "hit" : kind === "tahrir" ? "coin" : "page"); }
  }
  if (["aga", "ver", "kosk", "portre"].includes(kind)) { const r = sarayAct(G, kind, id); if (r) { toast(r.err || r.text); sound(r.err ? "hit" : kind === "kosk" ? "coin" : "page"); } }
  if (kind === "tatar" || kind === "drag") { const r = harpAct(G, kind, id); if (r) { toast(r.err || r.text); sound(r.err ? "hit" : kind === "tatar" ? "coin" : "page"); } }
  if (kind === "zor" || kind === "mo") { const r = uzakAct(G, kind, id); if (r) { toast(r.err || r.text); sound(r.err ? "hit" : "page"); } }
  if (kind === "ilim") { const r = ilimAct(G, id); toast(r.err || r.text); sound(r.err ? "hit" : "chime"); }
  if (["kanun", "arz", "hint", "karantina"].includes(kind)) { const r = kanunAct(G, kind, id); if (r) { toast(r.err || r.text); sound(r.err ? "hit" : kind === "hint" ? "coin" : "page"); } }
  if (kind === "kapat") { const r = ahvalAct(G, kind); toast(r.err || r.text); sound(r.err ? "hit" : "page"); }
  if (kind === "mkazl") { const t = makamAct(G, kind, id); if (t) { toast(t); sound("page"); } }
  if (kind === "azl") { dismiss(G, id); toast(PASHAS[id].short + _t(" görevden alındı.")); sound("page"); }
  if (kind === "katl") {
    return modal(_t("İdam?"), PASHAS[id].name + _t(" idam edilecek ve malına el konulacak. Diğer paşalar korkuya kapılır; sadakatleri düşer."), [
      { text: _t("Emri ver"), main: true, fn: () => { const loot = execute(G, id); toast(PASHAS[id].short + _t(" idam edildi. Hazineye ") + loot + _t(" bin altın.")); sound("hit"); saveRealm(); renderAll(); don(); } },
      { text: _t("Vazgeç"), small: true, fn: don }]);
  }
  saveRealm(); renderAll(); don();
}
function renderNews() {
  if (!G) return;
  const L = G.log.slice(-4).reverse();
  el("rw-news").innerHTML = L.map(e => `<p class="k-${e.k}"><span>${MONTHS_TR[e.m].slice(0, 3)} ${e.y}</span> ${esc(e.t)}</p>`).join("");
}
function setHint(t) { const h = el("rw-hint"); h.hidden = !t; if (t) h.innerHTML = esc(t) + _t` <button type="button" class="b s" data-rw="cancel">İptal</button>`; }

function statesModal() {
  const enG = Math.max(1, ...CID.filter(c => G.c[c].alive && c !== "reb").map(c => power(G, c)));
  const rows = CID.filter(c => G.c[c].alive && c !== "reb").sort((a, b) => power(G, b) - power(G, a)).map(c => {
    const k = COUNTRIES[c], C = G.c[c];
    const st = c === G.player ? _t("sen") : atWar(G, G.player, c) ? _t("savaş") : allied(G, G.player, c) ? _t("müttefik") : "";
    const hal = c === G.player ? "ben" : atWar(G, G.player, c) ? "harp" : allied(G, G.player, c) ? "dost" : "";
    return `<button type="button" class="srd-k dvt ${hal}" data-rwc="${c}" style="--c:${k.col}"><span class="dvt-b" aria-hidden="true">${esc(k.short.charAt(0))}</span><span class="srd-m"><b>${esc(k.short)}</b><i class="dvt-g" aria-hidden="true"><u style="width:${Math.max(3, Math.round(power(G, c) / enG * 100))}%"></u></i><small>${simgeSvg("kapi")}${ownedBy(G, c).length} ${simgeSvg("kilic")}${kfmt(armyTotal(G, c))} ${simgeSvg("gemi")}${fleetTotal(G, c)}</small></span>${st ? `<strong>${esc(st)}</strong>` : ""}</button>`;
  }).join("");
  modal(_t("Devletler"), `<div class="srd dvl">${rows}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
}
const KIND = { savas: ["⚔", () => _t("Savaş")], fetih: ["🏴", () => _t("Fetih")], baris: ["🕊", () => _t("Barış")], hukumdar: ["👑", () => _t("Hanedan")], saray: ["🏰", () => _t("Saray")], ekonomi: ["💰", () => _t("Hazine")], buyuk: ["🌟", () => _t("Büyük olay")], olay: ["📜", () => _t("Olay")] };
function chronModal() {
  const L = G.log.slice().reverse().slice(0, 120), kOf = e => KIND[e.k] ? e.k : "olay";
  const list = arr => { let y = null; return `<div class="pn-tl">` + arr.map(e => { const k = KIND[kOf(e)], yh = e.y !== y ? `<div class="pn-ty">${(y = e.y)}</div>` : ""; return yh + `<details class="pn-ev k-${kOf(e)}"><summary><i>${k[0]}</i><span>${esc(MONTHS_TR[e.m].slice(0, 3))}</span><b>${esc(e.t)}</b></summary>${e.x ? `<p>${esc(e.x)}</p>` : ""}</details>`; }).join("") + `</div>`; };
  const kinds = Object.keys(KIND).filter(k => L.some(e => kOf(e) === k));
  const cnt = k => L.filter(e => kOf(e) === k).length;
  const head = strip(Object.keys(KIND).filter(k => k !== "olay").map(k => stat(KIND[k][0], G.log.filter(e => e.k === k).length, KIND[k][1]())).join(""));
  modal(_t("Tarih defteri"), `<div class="pn">${head}${hub("chron", [{ id: "all", icon: "📖", label: _t("Hepsi"), html: L.length ? list(L) : empty("📖", _t("Henüz kayda geçen bir şey yok.")) },
    ...kinds.map(k => ({ id: k, icon: KIND[k][0], label: KIND[k][1](), badge: cnt(k), html: list(L.filter(e => kOf(e) === k)) }))])}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
}
function myArmiesModal() {
  const pl = G.player, me = G.c[pl], arms = G.armies.filter(a => a.o === pl), tot = arms.reduce((t, a) => t + a.n, 0);
  const cities = ownedBy(G, pl).sort((a, b) => PROV[b].inc - PROV[a].inc);
  const sieges = Object.keys(G.siege).filter(p => G.siege[p] && G.siege[p].by === pl);
  const head = strip(stat("⚔", kfmt(tot), _t("Asker"), "gold") + stat("🛡", arms.length, _t("Ordu")) + stat("👥", kfmt(me.mp), _t("Asker kaynağı"))
    + (G.court ? `<span class="pn-sep"></span>` + ring(G.court.disiplin, goodCol(G.court.disiplin), "🛡", _t("Disiplin")) : "") + (me.wars.length ? `<span class="pn-wars" title="${esc(_t("Savaşta"))}">⚔ ${chips(me.wars, "war")}</span>` : ""));
  const sg = sieges.map(p => cityCard(p, `<small>🔥 ${mbar(G.siege[p].prog * 100, "#c0392b")} ${pct(G.siege[p].prog)}</small>`)).join("");
  modal(_t("Ordular"), `<div class="pn">${head}${hub("ordu", [
    { id: "ord", icon: "⚔", label: _t("Ordular"), badge: arms.length || "", html: arms.length ? `<div class="pn-cards">${arms.map(armyCard).join("")}</div>` : empty("⛺", _t("Hiç ordun yok. Bir şehrine dokunup asker topla.")) },
    { id: "kus", icon: "🔥", label: _t("Kuşatmalar"), badge: sieges.length, html: sg ? `<div class="pn-cards">${sg}</div>` : "" },
    { id: "seh", icon: "🏰", label: _t("Şehirler"), badge: cities.length, html: `<p class="rw-tip">${esc(_t("Bir şehre dokun: asker topla, gemi yap, kaleyi güçlendir."))}</p><div class="pn-cards">${cities.map(p => cityCard(p)).join("")}</div>` },
  ])}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm");
}
// ============================================================ dış ilişkiler
const relWordOf = rel => rel > 50 ? _t("dost") : rel > 15 ? _t("sıcak") : rel > -15 ? _t("mesafeli") : rel > -50 ? _t("soğuk") : _t("düşmanca");
const yearOf = idx => Math.floor(idx / 12);
// Elçinin bildiği (herkes görür) ve casusun öğrendiği (yalnızca casus varken)
function intelHtml(c) {
  const pl = G.player, C = G.c[c], it = intentOf(G, c), spy = spied(G, c);
  const tr = tradeWith(G, pl, c), truce = (C.truce[pl] || 0) > monthIdx(G);
  const tags = [];
  if (tr) tags.push("⚓ " + _t`Ticaret antlaşması: ayda +${num1(tr.amt)} (${ek(yearOf(tr.until), "e")} dek)`);
  if (truce) tags.push("🏳 " + _t`Ateşkes ${ek(yearOf(C.truce[pl]), "e")} dek`);
  let h = tags.length ? `<p class="pn-tags">${tags.map(t => `<span>${esc(t)}</span>`).join("")}</p>` : "";
  if (spy) h += _t`<p class="rw-spy">Casusun diyor ki: <b>${esc(it.t)}</b>. Hazinesi ${fmtN(C.gold)} bin altın, asker kaynağı ${kfmt(C.mp)}.${C.wars.length ? _t(" Şu an ") + C.wars.map(w => devlet(COUNTRIES[w].short)).join(", ") + _t(" ile savaşta.") : ""}</p>`;
  else if (it.k === "threat") h += _t`<p class="rw-warn">Sınırda bir hareketlilik var. Ne düşündüğünü öğrenmek için casus gönder.</p>`;
  return h;
}
function relationsModal() { keepScroll(_t("Dış ilişkiler"), relationsModal0); }
function relationsModal0() {
  const pl = G.player, nb = neighbors(G, pl), me = G.c[pl];
  const alive = CID.filter(c => c !== pl && c !== "reb" && G.c[c].alive).sort((a, b) => power(G, b) - power(G, a));
  const grp = [["ali", "🤝", _t("Müttefikler"), []], ["war", "⚔", _t("Savaşta"), []], ["kom", "🏘", _t("Komşular"), []], ["uz", "🌍", _t("Uzak devletler"), []]];
  for (const c of alive) grp[allied(G, pl, c) ? 0 : atWar(G, pl, c) ? 1 : nb.has(c) ? 2 : 3][3].push(c);
  const b = (ic, short, title, k, c, o = {}) => `<button type="button" class="pn-ib${o.main ? " main" : ""}${o.danger ? " danger" : ""}" data-rwd="${k}:${c}"${o.disabled ? " disabled" : ""} title="${esc(o.disabled && o.neden || title)}">${ic}<span>${esc(short)}${o.bd ? bedel(o.bd) : ""}</span></button>`;
  const row = c => {
    const k = COUNTRIES[c], C = G.c[c], rel = Math.round(C.rel[pl] || 0), ratio = power(G, c) / Math.max(1, power(G, pl));
    const war = atWar(G, pl, c), al = allied(G, pl, c), tr = tradeWith(G, pl, c);
    const acts = war ? b("🕊", _t("Barış"), _t("Barış teklif et"), "peace", c, { main: true }) + b("💰", _t("Haraç"), _t("Haraç iste"), "tribute", c)
      : b("🎁", _t("Hediye"), _t("Elçi ve hediye (25)"), "gift", c, { bd: 25 }) + (tr ? "" : b("⚓", _t("Ticaret"), _t("Ticaret antlaşması"), "trade", c, { disabled: rel < 20, neden: _t`Ticaret için ilişki en az 20 olmalı (şimdi ${rel}). Önce hediye gönder.` })) + (al ? "" : b("🤝", _t("İttifak"), _t("İttifak öner"), "ally", c)) + b("⚔", _t("Savaş"), _t("Savaş ilan et"), "war", c, { danger: true });
    const pw = ratio > 1.3 ? ["💪", _t("Senden güçlü"), "bad"] : ratio < 0.75 ? ["🪶", _t("Senden zayıf"), "ok"] : ["⚖", _t("Dengin"), ""];
    return `<div class="rw-rel pn-rel" style="--c:${k.col}"><div class="pn-relh"><button type="button" class="pn-flag" data-rwc="${c}" style="--c:${k.col}" title="${esc(k.name)}">${esc(k.short.charAt(0))}</button>`
      + `<div><b>${esc(k.short)}</b><small>${esc(onu(k.title, C.ruler[0]) + C.ruler[0])}</small></div><span class="pn-pw ${pw[2]}"><i>${pw[0]}</i><small>${esc(pw[1])}</small></span>`
      + ring((rel + 100) / 2, rel > 15 ? "#9db37a" : rel > -15 ? "#d9b26a" : "#d0574a", rel > 15 ? "😊" : rel > -15 ? "😐" : "😠", relWordOf(rel), { cls: "sm", val: rel }) + `</div>`
      + intelHtml(c) + `<div class="pn-pacts">${acts}${b("🕵", _t("Casus"), _t("Casus gönder (10)"), "spy", c, { bd: 10 })}</div></div>`;
  };
  const head = strip(stat("🤝", grp[0][3].length, _t("Müttefik")) + stat("⚔", grp[1][3].length, _t("Savaş"), grp[1][3].length ? "bad" : "") + stat("🏘", grp[2][3].length, _t("Komşu")) + stat("🌍", grp[3][3].length, _t("Uzak")) + stat("⭐", Math.round(me.pres), _t("Şan"), "gold"));
  const html = _t`<p class="rw-tip">Elçi ve hediye ilişkiyi ısıtır. İlişki 20'yi geçince ticaret antlaşması yapılabilir: iki taraf da her ay kazanır, savaş çıkarsa bozulur. Casus bir yıl boyunca o devletin hazinesini, ordusunu ve sana karşı gerçek niyetini gösterir.</p>`
    + hub("rel", grp.filter(g => g[3].length).map(([id, ic, t, list]) => ({ id, icon: ic, label: t, badge: list.length, html: `<div class="pn-rels">${list.map(row).join("")}</div>` })));
  modal(_t("Dış ilişkiler"), `<div class="rpx pn">${head}${html}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm", "wide"); yanDiz($("m-body"), "rel");
}
// 3B atlasın düğmeleri (atlas.js): yeni kural yok, sayfalardaki aynı emirler çağrılır
function atlasYap(a) {
  if (a === "hasat") return mevsimBas("insa");
  if (a === "sur") { const e = fortify(G, G.player, COUNTRIES.osm.cap); if (e) { toast(e); return sound("hit"); } sound("chime"); }
  if (a === "saray") { if (!duzBasla(G, "saray")) return sound("hit"); sound("wood"); toast(_t("Temel atıldı. Ustalar iş başında.")); }
  saveRealm(); renderAll();
}
// Sefer haritasının okudukları: saat, ordunun bileşimi, serdarı
const haritaZaman = () => ({ saat: U.anim ? _t("Gece") : fmtTime(saatDk()), oran: U.anim ? 1 : Math.min(1, flowT / FLOW.ay), ortu: courtActive() });
const haritaBilesim = a => a.mix ? UNITS.map(u => [u.n(), a.mix[u.id] || 0, UCOL[u.id]]) : [];
const haritaSerdar = a => a.gen === "murad" ? _t("Şehzade Murad") : a.gen && G.court && G.court.p[a.gen] && G.court.p[a.gen].alive ? pname(a.gen) : "";
function atlasDis(k, c) {
  const bit = () => { checkNisan(); saveRealm(); renderAll(); haritaTazele(); }, run = () => { const r = diplo(G, k, G.player, c); closeModal(); toast(r.text); sound(r.ok ? "chime" : "hit"); bit(); };
  if (k === "war" && kilitli("sefer")) return;
  if (k === "war") return modal(_t`${devlet(COUNTRIES[c].short)} ile savaş?`, _t("Savaş ilan edersen müttefikleri de sana karşı girebilir.") + (allied(G, G.player, c) ? _t(" Müttefikine ihanet şanını lekeler.") : "") + (tradeWith(G, G.player, c) ? _t(" Ticaret antlaşman bozulur.") : ""), [{ text: _t("Savaş ilan et"), main: true, fn: run }, { text: _t("Vazgeç"), small: true }]);
  if (k === "peace" && G.court.sehzade) return sulhMasa(c, false, bit);
  run();
}
function relAct(k, c, sayfa) {   // sayfa: Arz Odası'ndan geldi; elçi küreden gider, liste açılmaz
  const geri = () => sayfa ? renderSayfa() : relationsModal();
  const run = () => { const r = diplo(G, k, G.player, c); toast(r.text); if (sayfa) { sound("nal"); arzOldu(G, k, c, r.ok); } else sound(r.ok ? "chime" : "hit"); checkNisan(); renderAll(); saveRealm(); geri(); };
  if (k === "war" && kilitli("sefer") || k === "spy" && kilitli("casus")) return;
  if (k === "war") return modal(_t`${devlet(COUNTRIES[c].short)} ile savaş?`, _t("Savaş ilan edersen müttefikleri de sana karşı girebilir.") + (allied(G, G.player, c) ? _t(" Müttefikine ihanet şanını lekeler.") : "") + (tradeWith(G, G.player, c) ? _t(" Ticaret antlaşman bozulur.") : ""), [{ text: _t("Savaş ilan et"), main: true, fn: run }, { text: _t("Vazgeç"), small: true, fn: geri }]);
  if (k === "peace" && G.court && G.court.sehzade) return sulhMasa(c, false, r => { if (sayfa) { arzOldu(G, k, c, !!(r && r.ok)); return renderSayfa(); } return r && r.ok ? 0 : relationsModal(); });
  run();
}

// ============================================================ defterdarın aylık arzı
function snapshot() {
  const pl = G.player, k = G.c[pl], C = G.court;
  return { m: G.m, y: G.y, gold: k.gold, pres: k.pres, unrest: k.unrest, army: armyTotal(G, pl), fleet: fleetTotal(G, pl), cities: ownedBy(G, pl).length,
    nizam: C ? C.nizam : null, sat: C ? { ...C.sat } : null, sad: C ? Object.fromEntries(Object.entries(C.p).map(([id, P]) => [id, P.sad])) : {},
    rel: Object.fromEntries(CID.filter(c => c !== pl && c !== "reb" && G.c[c].alive).map(c => [c, G.c[c].rel[pl] || 0])),
    wars: [...k.wars], allies: [...k.allies], lastLog: G.log[G.log.length - 1] || null, inc: income(G, pl), up: upkeep(G, pl) };
}
// Arz her ay zorla açılmaz: yalnız bir şey değiştiğinde, her Ocak'ta ve saltanatın ilk üç ayında.
function reportWorth(sn) {
  const pl = G.player, k = G.c[pl], C = G.court;
  if (G.m === 0 || !U.reports || U.reports < 3) { U.reports = (U.reports || 0) + 1; return true; }
  const net = income(G, pl) - upkeep(G, pl), base = incomeBase(G, pl);
  // süren dertler (açık, küskün vezir) her ay pencere açmaz: ilk ayında, sonra üç ayda bir
  const dert = (net < 0 || k.gold < 0 ? "h" : "") + (C ? Object.keys(C.p).filter(id => C.p[id].alive && sn.sad[id] != null && C.p[id].sad < 30).sort().join() : "");
  const yeni = [...new Set(dert.split(","))].some(x => x && !(U.dert || "").split(",").includes(x)); U.dert = dert;
  if (!dert) U.dertAy = null; else if (yeni || U.dertAy == null || monthIdx(G) - U.dertAy >= 3) { U.dertAy = monthIdx(G); return true; }
  const extra = (k.gold - sn.gold) - (sn.inc - sn.up);
  if (Math.abs(extra) >= Math.max(5, base * 0.8)) return true;
  if (C && sn.nizam != null && Math.abs(C.nizam - sn.nizam) >= 2) return true;
  if (ownedBy(G, pl).length !== sn.cities) return true;
  if (k.wars.length !== sn.wars.length || k.allies.length !== sn.allies.length) return true;
  if (C && Object.keys(C.p).some(id => C.p[id].alive && sn.sad[id] != null && sn.sad[id] - C.p[id].sad >= 8)) return true;
  return false;
}
// Ayın özeti: "Bugün"ün üstünde tek satır simge; dokununca tam arz açılır
function ozetSatiri(sn) {
  const pl = G.player, k = G.c[pl], C = G.court, p = [`<b>${esc(MONTHS_TR[sn.m])}</b>`];
  const f = (i, a, b, en = 1) => { const d = Math.round(b - a); if (Math.abs(d) >= en) p.push(`<span class="${d < 0 ? "bad" : "ok"}">${i} ${d < 0 ? "−" : "+"}${fmtN(Math.abs(d))}</span>`); };
  f("🪙", sn.gold, k.gold); if (C && sn.nizam != null) f("⚖", sn.nizam, C.nizam); f("👑", sn.pres, k.pres); f("🏰", sn.cities, ownedBy(G, pl).length); f("⚔", sn.army, armyTotal(G, pl), 1500);
  return p.length > 1 ? p.join("") : "";
}
function showReport(sn, res, again = false) {
  const pl = G.player, k = G.c[pl], C = G.court, now = snapshot();
  const dlt = (a, b, f = v => fmtN(v), good = 1) => { const x = b - a, cls = Math.abs(x) < 0.05 ? "" : (x * good > 0 ? "ok" : "bad"); return `<em class="${cls}">${x > 0.04 ? "+" : x < -0.04 ? "−" : "±"}${f(Math.abs(x))}</em>`; };
  const box = (name, v, d, ic) => `<div class="rp-box"><i>${ic}</i><small>${name}</small><b>${v}</b>${d}</div>`;
  let h = _t`<p class="rp-lead">${pl === "osm" ? _t("Defterdar Efendi defterini açıyor") : _t("Hazinedarın defterini açıyor")}: "<b>${MONTHS_TR[sn.m]} ${sn.y}</b> ayının hesabı şöyledir."</p><div class="rp-grid">`
    + box(_t("Hazine"), fmtN(now.gold), dlt(sn.gold, now.gold), "💰")
    + (C ? box(_t("Düzen"), Math.round(now.nizam), dlt(sn.nizam, now.nizam, num1), "⚖") : "")
    + box(_t("Ordu"), kfmt(now.army), dlt(sn.army, now.army, v => kfmt(v)), "⚔")
    + box(_t("Donanma"), now.fleet, dlt(sn.fleet, now.fleet, v => Math.round(v)), "⛵")
    + box(_t("Şehir"), now.cities, dlt(sn.cities, now.cities, v => Math.round(v)), "🏰")
    + box(_t("Şan"), Math.round(k.pres), dlt(sn.pres, k.pres, v => v.toFixed(0)), "🌟") + `</div>`;
  // bu ay olanlar
  const li = [], base0 = incomeBase(G, pl);
  li.push(["", _t("Gelir ") + num1(now.inc) + _t(" · gider ") + num1(now.up) + _t(" · net ") + (now.inc - now.up >= 0 ? "+" : "−") + num1(Math.abs(now.inc - now.up)) + _t(" bin altın/ay")]);
  const extra = (now.gold - sn.gold) - (sn.inc - sn.up);
  if (!again && Math.abs(extra) >= Math.max(5, base0 * 0.5)) li.push(extra < 0 ? ["bad", _t("Olağan dışı harcama: −") + fmtN(-extra) + _t(" bin altın (divan kararları, olaylar, bahşişler)")] : ["ok", _t("Olağan dışı gelir: +") + fmtN(extra) + _t(" bin altın (ganimet, tazminat, olaylar)")]);
  if (res) {
    for (const c of res.conquests || []) { if (c.to === pl) li.push(["ok", _t("Fetih: ") + PROV[c.p].name]); else if (c.from === pl) li.push(["bad", _t("Kayıp: ") + PROV[c.p].name]); }
    let w = 0, l = 0; for (const b of res.battles || []) { if (b.A.o === pl) (b.win === "A" ? w++ : l++); else if (b.B.o === pl) (b.win === "B" ? w++ : l++); }
    if (w || l) li.push([w >= l ? "ok" : "bad", _t`Meydan savaşları: ${w} zafer, ${l} yenilgi`]);
  }
  for (const c of now.wars) if (!sn.wars.includes(c)) li.push(["bad", _t`${devlet(COUNTRIES[c].short)} ile savaş başladı`]);
  for (const c of sn.wars) if (!now.wars.includes(c) && G.c[c] && G.c[c].alive) li.push(["ok", _t`${devlet(COUNTRIES[c].short)} ile barış yapıldı`]);
  for (const c of now.allies) if (!sn.allies.includes(c)) li.push(["ok", _t`${devlet(COUNTRIES[c].short)} ile ittifak kuruldu`]);
  for (const c of sn.allies) if (!now.allies.includes(c)) li.push(["bad", _t`${devlet(COUNTRIES[c].short)} ittifakı bozuldu`]);
  const start = sn.lastLog ? G.log.indexOf(sn.lastLog) + 1 : 0;
  const evs = G.log.slice(Math.max(0, start)).filter(e => !/^(Savaş|Barış|Ticaret|War|Peace|Trade):/.test(e.t)).slice(-5);
  for (const e of evs) li.push(["", e.t]);
  h += _t`<h4>Bu ay</h4><ul class="rp-list">${li.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join("")}</ul>` + (li.length <= 1 ? _t`<p class="rw-tip">Sakin bir ay geçti.</p>` : "");
  // halk
  if (C) {
    const sx = SECTORS.filter(s => Math.abs(now.sat[s[0]] - sn.sat[s[0]]) >= 1).map(s => `<li class="${now.sat[s[0]] > sn.sat[s[0]] ? "ok" : "bad"}">${esc(s[1].replace(/ \(.*\)$/, ""))}: ${Math.round(sn.sat[s[0]])} → ${Math.round(now.sat[s[0]])}</li>`);
    if (Math.abs(now.unrest - sn.unrest) >= 0.01) sx.push(_t`<li class="${now.unrest > sn.unrest ? "bad" : "ok"}">Huzursuzluk: %${Math.round(sn.unrest * 160)} → %${Math.round(now.unrest * 160)}</li>`);
    if (sx.length) h += _t`<h4>Halkın memnuniyeti</h4><ul class="rp-list">${sx.join("")}</ul>`;
  }
  // dış ilişkiler
  const rx = Object.keys(now.rel).filter(c => sn.rel[c] != null && Math.abs(now.rel[c] - sn.rel[c]) >= 5).sort((a, b) => Math.abs(now.rel[b] - sn.rel[b]) - Math.abs(now.rel[a] - sn.rel[a])).slice(0, 5)
    .map(c => `<li class="${now.rel[c] > sn.rel[c] ? "ok" : "bad"}">${esc(COUNTRIES[c].short)}: ${relWordOf(sn.rel[c])} → ${relWordOf(now.rel[c])} (${now.rel[c] > sn.rel[c] ? "+" : "−"}${Math.round(Math.abs(now.rel[c] - sn.rel[c]))})</li>`);
  const threats = Object.keys(now.rel).filter(c => intentOf(G, c).k === "threat" && spied(G, c));
  for (const c of threats) rx.push(_t`<li class="bad">Casusun uyarıyor: ${esc(devlet(COUNTRIES[c].short))} sana saldırmaya hazırlanıyor olabilir.</li>`);
  if (rx.length) h += _t`<h4>Dış ilişkiler</h4><ul class="rp-list">${rx.join("")}</ul>`;
  // divan
  if (C) {
    const px = Object.keys(C.p).filter(id => PASHAS[id] && C.p[id].alive && C.p[id].up && !C.p[id].sultan).map(id => [id, C.p[id].sad, sn.sad[id]])
      .filter(([, s, s0]) => s < 30 || (s0 != null && s0 - s >= 8)).slice(0, 3)
      .map(([id, s, s0]) => `<li class="bad">${esc(PASHAS[id].short)}: ${s < 30 ? _t("hoşnutsuz (sadakat ") + Math.round(s) + ")" : _t("gönlü kırıldı (") + Math.round(s0) + " → " + Math.round(s) + ")"}</li>`);
    if (px.length) h += _t`<h4>Divan</h4><ul class="rp-list">${px.join("")}</ul>`;
  }
  // defterdarın tavsiyesi ve bir karar
  const net = income(G, pl) - upkeep(G, pl), base = incomeBase(G, pl), opts = [];
  let advice;
  const pay = (cost, f, msg) => () => { if (k.gold < cost) { toast(_t("Hazine yetmiyor (") + cost + _t(" bin altın).")); sound("hit"); return; } k.gold -= cost; f(); toast(msg); sound("chime"); renderAll(); saveRealm(); };
  if (again) advice = _t("Bu rapor geçen ayın kaydıdır.");
  else if (C && (net < 0 || k.gold < 0)) {
    advice = _t`"Hazine ayda ${num1(Math.abs(net))} bin altın açık veriyor. Böyle giderse ulufe gecikir; ulufesi geciken yeniçeri kazan kaldırır."`;
    if (C.pol.saray !== "tasarruf") opts.push({ text: _t("Saray masrafını kıs"), fn: () => { setPolicy(G, "saray", "tasarruf"); toast(_t("Saray mutfağı ve ahırı yarıya indirildi.")); sound("click"); renderAll(); saveRealm(); } });
    opts.push({ text: _t("Galata sarraflarından borç al"), fn: () => { const e = borrow(G); toast(e || _t("Borç alındı; faizi her ay hazineden düşecek.")); sound(e ? "hit" : "coin"); renderAll(); saveRealm(); } });
    opts.push({ text: _t("Akçenin ayarını düşür"), fn: () => { const gain = Math.round(base * 2.5); k.gold += gain; C.nizam -= 4; C.rusvet = clamp(C.rusvet + 2, 0, 100); for (const s of SECTORS) C.sat[s[0]] = clamp(C.sat[s[0]] - 5, 0, 100); k.unrest = Math.min(0.6, k.unrest + 0.03); C.flags.tagsis = monthIdx(G); toast(_t("Darphane daha hafif akçe basıyor: +") + gain + _t(" bin altın. Esnaf ve asker bunu unutmayacak.")); sound("coin"); renderAll(); saveRealm(); } });
  } else if (C && (k.unrest > 0.1 || C.nizam < 40)) {
    const af = Math.max(5, Math.round(base * 0.6)), vk = scaledCost(G, 12);
    advice = _t`"Hazine ayakta, ama köylü huzursuz. Bir hayır işi ya da vergi affı gönülleri yumuşatır."`;
    opts.push({ text: _t("Bir yıllık vergi affı ilan et (") + af + ")", fn: pay(af, () => { k.unrest = Math.max(0, k.unrest - 0.04); for (const s of SECTORS) C.sat[s[0]] = clamp(C.sat[s[0]] + 6, 0, 100); C.nizam += 1; }, _t("Ferman okundu: yoksul köylerin vergisi bağışlandı. Köy meydanlarında dua ediliyor.")) });
    opts.push({ text: _t("Vakıf kur: aşevi ve çeşme (") + vk + ")", fn: pay(vk, () => { C.nizam += 2; k.unrest = Math.max(0, k.unrest - 0.02); k.pres += 2; }, _t("Aşevinin kazanları kaynamaya başladı; çeşmenin kitabesine adın yazıldı.")) });
  } else if (C && net > 0 && k.gold > base * 6) {
    const vk = scaledCost(G, 12), bh = scaledCost(G, 10);
    advice = _t`"Hazine dolu. Bu bolluğu iyi kullanmak gerek; para durdukça rüşvetçinin iştahı kabarır."`;
    opts.push({ text: _t("Vakıf kur: medrese ve aşevi (") + vk + ")", fn: pay(vk, () => { C.nizam += 2; C.rusvet = clamp(C.rusvet - 1.5, 0, 100); k.pres += 3; }, _t("Yeni medresenin temeli atıldı. Ulema memnun.")) });
    opts.push({ text: _t("Kapıkuluna bahşiş dağıt (") + bh + ")", fn: pay(bh, () => { C.disiplin = clamp(C.disiplin + 6, 0, 100); for (const id in C.p) if (C.p[id].alive) C.p[id].sad = clamp(C.p[id].sad + 2, 0, 100); }, _t("Ocakta bahşiş dağıtıldı; kazanlar sevinçle çalındı.")) });
  } else if (net < 0) advice = _t`"Hazine ayda ${num1(Math.abs(net))} bin altın açık veriyor. Ordunu küçültmeli ya da yeni gelir bulmalısın."`;
  else if (!again && extra < 0 && -extra >= Math.max(5, base0 * 0.5)) advice = _t`"Düzenli gelir gideri karşılıyor; ama bu ay hazineden ${fmtN(-extra)} bin altın fazladan çıktı. Böyle birkaç ay daha giderse kese boşalır, padişahım."`;
  else advice = _t`"Hesaplar dengede. Bu ay ayrıca bir tedbire gerek görmüyorum."`;
  h += _t`<h4>Defterdarın tavsiyesi</h4><p class="rp-adv">${esc(advice)}</p>`;
  if (opts.length) h += _t`<p class="rw-tip">İstersen bir tedbir seç; seçmezsen hiçbir şey değişmez.</p>`;
  modal(_t("Defterdar'ın raporu"), `<div class="rpx">${h}</div>`, [...opts, { text: opts.length ? _t("Bir şey yapma") : _t("Tamam"), main: !opts.length, small: !!opts.length }], "", true);
  $("modal").classList.add("rwm");
}

// ============================================================ eylemler
function act(name, arg) {
  const iz = muhurIsi(name) && G && G.court ? JSON.stringify([G.court, G.c.osm.gold, G.fleets]) : "", s = act1(name, arg); rehberGor(G, name);
  if (G && G.court && (!iz || iz !== JSON.stringify([G.court, G.c.osm.gold, G.fleets]))) muhurla(iz ? name : ""); return s;   // tutmayan iş (para yok, sırası değil) mühür getirmez
}
function muhurla(is) { if (U.mode !== "play" || !G || G.over) return; const r = muhurBak(G, is); if (!r) return; muhurBas(G, r); saveRealm(); renderUst(); renderSayfa(); }
function act1(name, arg) {
  const r = act0(name, arg), m = $("modal"); if (!m.hidden && m.classList.contains("rwm") && karoVar(name) && !m.querySelector(".kr-z")) { U.karo = [$("m-title").textContent, name]; karoZemin($("m-body"), name); }
  return r;
}
// "yer:sekme" yazılı hedefe götürür (görev satırı, bölüm hedefleri, günün işleri)
function gitYer(y) { const [a, b] = String(y).split(":"); if (a === "bugun") { if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat(); } return act(a, b); }
function act0(name, arg) {
  const pl = G.player;
  const err = m => { if (m) { toast(m); sound("hit"); } else sound("coin"); };
  if (name === "next") { if (courtActive()) return; flowT = 0; return nextMonth(); }
  if (name === "menu") return menu();
  if (name === "rehber") { sound("page"); return rehberAc(G, act); }
  if (name === "bul") { sound("click"); return bulAc(act); }
  if (G && G.court) isGor(G, name);
  if (name === "isl-ac") { kapiSec(arg); kisiCagir(G, arg); saveRealm(); sound("kapi"); U.sek = ""; sayfaAc("isler"); kapiSec(arg); return renderAll(); }
  if (name === "isl-oto") { const on = otoCevir(G, arg); sound(on ? "tamam" : "tik"); saveRealm(); return renderSayfa(); }
  if (name === "isl-hep") { hepsiniAc(G, arg); sound("page"); return renderSayfa(); }
  if (name === "isl-kapi") { if (arg) kisiCagir(G, arg); kapiSec(arg); sound("tik"); return renderSayfa(); }
  if (name.startsWith("s-")) { sound("click"); return sayfaAc(name.slice(2)); }
  if (name === "home") return sayfaAc("bugun");
  if (name === "tebdil") { if (!U.busy && !courtActive()) courtAct("tebdil", "x"); return; }
  if (name === "lanet") { const m = lanetIade(G); if (m) { sound("coin"); toast(m, 4600); saveRealm(); renderAll(); } return; }
  if (name === "lagim") {
    if (U.busy || courtActive() || !lagimVar(G)) return; const g0 = G; U.busy = true; closeModal();
    lagimAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "dumen") {
    if (U.busy || courtActive() || !dumenVar(G)) return; const g0 = G; U.busy = true; closeModal();
    dumenAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "kanat") {
    if (U.busy || courtActive() || !kanatVar(G) || G.c.osm.gold < kanatBedel(G)) return; const g0 = G; U.busy = true; closeModal();
    kanatAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "sarnic") {
    if (U.busy || courtActive() || !sarnicVar(G)) return; const g0 = G; U.busy = true; closeModal();
    sarnicAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "casus") {
    if (U.busy || courtActive() || !casusVar(G)) return; const g0 = G; U.busy = true; closeModal();
    casusAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "fisek") {
    const n = fisekNiye(G); if (n) { toast(n); sound("hit"); return; } if (U.busy || courtActive() || !fisekVar(G)) return; const g0 = G; U.busy = true; closeModal();
    fisekAc(G).then(r => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); if (r) callout({ kind: r.iyi ? "gold" : "new", kicker: _t("Fişek gecesi"), title: _t`Gökte ${r.n} şekil açtı`, text: r.e }); }); return;
  }
  if (name === "mahya") {
    if (U.busy || courtActive() || !mahyaVar(G)) return; const g0 = G; U.busy = true; closeModal();
    mahyaAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "surek") {
    if (U.busy || courtActive() || !surekVar(G)) return; const g0 = G; U.busy = true; closeModal();
    surekAc(G).then(() => { if (G !== g0) return; U.busy = false; if (!U.open) return; saveRealm(); renderAll(); }); return;
  }
  if (name === "birak") { const r = hepsiniBirak(G, false); sound("page"); if (r && r.died) return reignEnd(); toast(_t("Sadrazam işleri aldı.")); saveRealm(); return renderAll(); }
  if (name === "ajanda") return G.court ? ajandaModal() : null;
  if (name === "harita") { payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat(); } if (name === "harita") return haritaAc(G, U.sonAy && U.sonAy.g === G ? U.sonAy : null, { hedef: orderTarget, kaydet: () => { saveRealm(); renderSide(); }, sefer: p => act("sefer", p), seferVar: p => seferAcilir(p), yap: atlasYap, dis: atlasDis, dk: saatDk, zaman: haritaZaman, bilesim: haritaBilesim, serdar: haritaSerdar });
  if (name === "cancel") { U.target = null; U.preview = null; setHint(""); return; }
  if (name === "move" || name === "ship" || name === "sail") return targetModal(name, +arg);
  if (name === "sideclose") return closeSide();
  if (name === "state") { return sayfaAc("devlet"); }
  if (name === "fleet") { if (!G.court || !el("realm").classList.contains("rw-palace") || !tersaneler(G).length) return fleetModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("tersane"); }
  if (name === "fleet-tam") return fleetModal();
  if (name === "tn-ver") {
    const [k, v] = String(arg).split(":"); if (k === "git") { tersaneGit(v); sound("step"); return renderSayfa(); }
    if (k === "yap" || k === "sefer") { const e = k === "yap" ? orderShips(G, tersaneLiman(G), v) : startCruise(G, +v); if (e) { toast(e); return sound("hit"); } sound(k === "yap" ? "wood2" : "alkis"); tersaneOldu(k, +v); }
    else if (k === "cekic") { if (!cekicVur(G, ensurePad(G).yard[+v])) return; sound("chime"); tersaneOldu(k); toast(_t("Senin çekicinle iş hızlandı: bir ay erken bitecek.")); }
    else { const r = donanmaAct(G, arg); if (r.err) { toast(r.err); return sound("hit"); } if (!r.text) return; sound({ kalafat: "altin", kereste: "wood2", kur: "step" }[k]); tersaneOldu(k); }
    saveRealm(); return renderAll();
  }
  if (name === "urec") { const [p, id, n] = arg.split(":"); err(recruitType(G, p, id, +n)); renderAll(); saveRealm(); return; }
  if (name === "yard") return yardModal(arg);
  if (name === "yorder") { const [p, id] = arg.split(":"); const e = orderShips(G, p, id); err(e); if (!e) toast(_t("Sipariş kızağa kondu.")); renderAll(); saveRealm(); return yardModal(p); }
  if (name === "sefer") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return seferModal(arg); if (arg) otagHedef(G, arg); if (haritaAcik()) haritaKapat(); return sayfaAc("otag"); }
  if (name === "sefer-tam") return seferModal(arg);
  if (name === "tat-bas") { tatBasla(G); return renderSayfa(); }
  if (name === "tat-bit") { toast(tatBitti(G, +arg), 4600); saveRealm(); return renderUst(); }
  if (name === "tat-son") return renderSayfa();
  if (name === "ot-ver") {
    const [k, v] = String(arg).split(":"); if (k === "hedef") { otagHedef(G, v); return renderSayfa(); } if (k === "sultan") { otagSultan(); sound("nal"); return renderSayfa(); } if (k === "ordu") { otagOrdu(G, +v); sound("tap"); return renderSayfa(); }
    if (k === "yol") { const { ids, sul } = otagSecim(G); if (!ids.length) { toast(_t("Önce bir ordu seç.")); return sound("hit"); } const e = startSefer(G, v, ids, sul); if (e) { toast(e); return sound("hit"); } sound("davul"); toast(_t("Tuğlar dikildi: sefer başladı.")); }
    else { const e = seferEl(G, k); if (e) { sound("hit"); return otagDe(e); } sound(k === "kafile" ? "nal" : "ates"); otagOldu(k); }
    saveRealm(); return renderAll();
  }
  if (name === "cruise") { const e = startCruise(G, +arg); err(e); if (!e) toast(_t("Donanma denize açıldı.")); renderAll(); saveRealm(); return fleetModal(); }
  if (name === "hassa") { if (!G.court || !el("realm").classList.contains("rw-palace")) return G.court ? hassaModal() : null; if (!$("modal").hidden) closeModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("eser"); }
  if (name === "hassa-tam") return hassaModal();
  if (name === "gorev") return sayfaAc("gorev");
  if (name === "esr-sec") { eserSec(arg); sound("page"); return renderSayfa(); }
  if (name === "esr-tas") { if (eserTas(G, arg)) { sound("stone"); toast(_t("Taş yerine oturdu: iş bir ay kısaldı.")); saveRealm(); renderAll(); } return; }
  if (name === "proj" && kilitli("eser")) return; if (name === "proj") { const e = startProj(G, arg); err(e); if (!e) { toast(_t("Temel atıldı: ") + PROJ_BY[arg].n()); hubSet("hassa", "is"); } renderAll(); saveRealm(); if (U.sek === "eser" && $("modal").hidden) { if (!e) sound("stone"); return; } return keepScroll(_t("Hassa Mimarları"), hassaModal); }
  if (name === "split") { splitArmy(G, +arg); renderSide(); return; }
  if (name === "merge") { mergeHere(G, +arg); renderSide(); return; }
  if (name === "stop") { const a = G.armies.find(x => x.id === +arg); if (a) a.path = []; renderSide(); return; }
  if (name === "fstop") { recallFleet(G, +arg); saveRealm(); renderSide(); return; }
  if (name === "fsplit") { const f = G.fleets.find(x => x.id === +arg); if (f) { const h = Math.floor(f.n / 2); f.n -= h; G.fleets.push({ ...f, id: G.seq++, n: h, carry: [], path: null }); } renderSide(); return; }
  if (name === "rec") { const [p, n] = arg.split(":"); err(recruit(G, pl, p, +n)); renderAll(); return; }
  if (name === "ships") { const [p, n] = arg.split(":"); err(buildShips(G, pl, p, +n)); renderAll(); return; }
  if (name === "fort") { err(fortify(G, pl, arg)); renderAll(); return; }
  if (name === "rels") { if (!G.court || !el("realm").classList.contains("rw-palace")) return relationsModal(); if (G.player === "osm" && ucAcik()) return act("cihan", "devlet"); if (haritaAcik()) haritaKapat(); return sayfaAc("arz"); }
  if (name === "rels-tam") return relationsModal();
  if (name === "arz-ver") { const [k, c] = String(arg).split(":"); if (k === "sec") { arzSec(c); return renderSayfa(); } return relAct(k, c, true); }
  if (name === "report") return U.lastReport ? showReport(U.lastReport.sn, U.lastReport.res, true) : null;
  if (["war", "peace", "ally", "gift", "tribute", "trade", "spy"].includes(name)) {
    const go = () => { const r = diplo(G, name, pl, arg); toast(r.text); sound(r.ok ? "chime" : "hit"); renderAll(); saveRealm(); };
    if (name === "war" && kilitli("sefer") || name === "spy" && kilitli("casus")) return;
    if (name === "war") return modal(_t`${devlet(COUNTRIES[arg].short)} ile savaş?`, _t("Savaş ilan edersen müttefikleri de sana karşı girebilir.") + (allied(G, pl, arg) ? _t(" Müttefikine ihanet şanını lekeler.") : ""), [{ text: _t("Savaş ilan et"), main: true, fn: go }, { text: _t("Vazgeç"), small: true }]);
    if (name === "peace" && G.court && G.court.sehzade) return sulhMasa(arg, false);
    return go();
  }
  if (name === "states") return statesModal();
  if (name === "saray") return sayfaAc("saray");
  if (name === "anlar") return anlarModal();
  if (name === "chron") { if (!G.court || !el("realm").classList.contains("rw-palace")) return chronModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("vaka"); }
  if (name === "chron-tam") return chronModal();
  if (name === "kazi") { if (!G.court || !el("realm").classList.contains("rw-palace")) return; if (!$("modal").hidden) closeModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("kazi"); }
  if (name === "al-an") return evOldu(arg[0] === "1", arg[2] === "1");
  if (name === "kul") { if (!G.court || !el("realm").classList.contains("rw-palace")) return; if (!$("modal").hidden) closeModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("kul"); }
  if (name === "kul-ver" && String(arg).startsWith("temel:") && kilitli("eser")) return; if (name === "kul-ver") { const r = kulVer(G, arg); if (r.ses) sound(r.ses); if (r.soz) toast(r.soz); if (r.bekle) return; if (!r.yaz) return renderSayfa(); saveRealm(); return renderAll(); }
  if (name === "kz-ver") {
    const [k, id] = String(arg).split(":"); if (k === "sec") { kaziSec(id); sound("page"); return renderSayfa(); }
    if (k === "kaz") { const e = kaziBasla(G, id); if (e) { toast(e); return sound("hit"); } sound("coin"); for (let i = 0; i < 6; i++) setTimeout(() => sound(i % 2 ? "stone" : "pick"), 200 + i * 170); }
    if (k === "ac") { if (!kaziAc(G, id)) return; kaziOldu(id); sound("kapi"); setTimeout(() => sound("gorev"), 900); setTimeout(() => sound("horn"), 2600); }
    saveRealm(); return renderAll();
  }
  if (name === "vk-ver") {
    const [k, v] = String(arg).split(":"); if (k === "yil") { vakaYil(+v); sound("page"); return renderSayfa(); } if (k === "sec") { vakaSec(G, +v); sound("tap"); return renderSayfa(); }
    const e = yaldizla(G, +v); if (e) { toast(e); return sound("hit"); } sound("altin"); vakaOldu(G, +v); toast(_t("Yaldızlandı. Şanın arttı.")); saveRealm(); return renderAll();
  }
  if (name === "myarmies") return myArmiesModal();
  if (name === "court") { if (!el("realm").classList.contains("rw-palace") || !alivePashas(G).length) return courtModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("divan"); }
  if (name === "taraf") { if (!G.court) return null; if (haritaAcik()) haritaKapat(); if (arg) tarafAc(arg); return sayfaAc("taraf"); }
  if (name === "trf-sec") { tarafSec(G, arg); if (U.sek !== "taraf") return sayfaAc("taraf"); return renderSayfa(); }
  if (name === "trf-soz") { const s = sozSahne(G, arg); if (!s || courtActive()) return; sound("chime"); return showCourt(s, G, () => { renderAll(); saveRealm(); }); }
  if (name === "trf-bah") { const e = bahOde(G); if (e) { toast(e); return sound("hit"); } sound("altin"); toast(_t("Bahşiş tamam. Kazanların yanında bu akşam senin adın geçecek.")); saveRealm(); return renderAll(); }
  if (name === "trf-din") { const r = dinle(G); toast(r.err || r.text, 4600); sound(r.err ? "hit" : r.ok ? "tamam" : "page"); saveRealm(); return renderAll(); }
  if (name === "court-tam") { if (arg) hubSet("divan", arg); return courtModal(); }
  if (name === "kb-ver") { const i = arg.indexOf(":"); return courtAct(arg.slice(0, i), arg.slice(i + 1)); }
  if (name.startsWith("kb-")) { const m = kubbeIs(G, name, arg); if (m) { toast(m); sound("nefes"); saveRealm(); } return renderAll(); }
  if (name === "halk") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return halkModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("halk"); }
  if (name === "halk-tam") return halkModal();
  if (name === "hk-ver" && arg === "konus") { sound("chime"); return showCourt(halkKonus(G), G, () => { renderAll(); saveRealm(); }); }
  if (name === "hk-ver") { const r = arg === "kadi" ? teftis(G) : ihsan(G, arg); if (r.err) { toast(r.err); return sound("hit"); } sound(arg === "kadi" ? "kapi" : "altin"); halkOldu(arg); toast(r.text); saveRealm(); return renderAll(); }
  if (name === "harem") { if (!G.court) return null; if (!G.court.sehzade || !el("realm").classList.contains("rw-palace")) return haremModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("harem"); }
  if (name === "al-bitti") { toast(arg); sfx("altin"); saveRealm(); renderAll(); return; }
  if (name.startsWith("al-")) { if (aileIs(G, name, arg)) renderSayfa(); return; }
  if (name === "ocak") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return ocakModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("ocak"); }
  if (name === "ocak-tam") return ocakModal();
  if (name === "kl-an") { const m = kislaIs(G, name, arg); if (arg.hep) sfx("altin"); if (m) toast(m); saveRealm(); return renderAll(); }
  if (name === "kl-corba") { const m = kislaIs(G, name); sfx("altin"); if (m) toast(m); saveRealm(); renderAll(); return; }
  if (name === "enderun") { if (!G.court || !G.court.sehzade) return chronModal(); if (!el("realm").classList.contains("rw-palace")) return enderunModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("enderun"); }
  if (name === "enderun-tam") return enderunModal();
  if (name === "mk-ver") {
    const [k, id, d] = String(arg).split(":"); if (k === "sec") { mektepSec(+id); return renderSayfa(); } if (k === "bak") { mektepBak(+id); sound("page"); return renderSayfa(); }
    const p0 = ensureEnd(G).pupils.find(p => String(p.id) === id), p = p0 && { ...p0 }, r = enderunAct(G, k, id + (d ? ":" + d : "")); if (r.err) { toast(r.err); return sound("hit"); } if (!r.text) return;
    sound({ foc: "step", has: "altin", cikar: "alkis", ihsan: "altin", aferin: "chime", sina: "page", al: "alkis" }[k]); mektepOldu(k, p || +id, d); if (k === "cikar" || k === "ihsan") toast(r.text); saveRealm(); return renderAll();
  }
  if (name === "mevsim" || name === "ambar") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return mevsimModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("ambar"); }
  if (name === "mevsim-tam") return G.court ? mevsimModal() : null;
  if (name === "am-ver") return mevsimBas(arg);
  if (name === "am-kus") { const s = ambarKus(G); if (s) { toast(s); saveRealm(); renderAll(); } return; }
  if (name === "elci") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return elciModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("elci"); }
  if (name === "elci-tam") return elciModal();
  if (name === "el-ver") return elciBas(arg);
  if (name === "el-un") { sound("tap"); return toast(unvanSoz(G, arg)); }
  if (name === "ist") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return istModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("ist"); }
  if (name === "ist-tam") return istModal();
  if (name === "cz-sec") { gizliSec(arg); renderSayfa(); const k = document.querySelector(".cz .al-k"); if (k) k.scrollIntoView({ block: "nearest" }); return; }
  if (name === "cz-oku") { if (arg) saveRealm(); return renderAll(); }
  if (name === "cz-ver") return istBas(arg);
  if (name === "sifre") { if (!sifreVar(G) || U.busy) return; const g0 = G; U.busy = true; return sifreAc(G).then(r => { if (G !== g0) return; U.busy = false; if (!U.open) return; const z = sifreYaz(G, r); saveRealm(); renderAll(); if (z.scene) showCourt(z.scene, G, () => { renderAll(); saveRealm(); }); else if (z.text) toast(z.text, 5200); }); }
  if (name === "eyalet") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace") || !eyaletler(G).length) return eyaletModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("eyalet"); }
  if (name === "eyalet-tam") return eyaletModal();
  if (name === "vl-ver") {
    const [k, id] = String(arg).split(":"); if (k === "sec") { valiSec(id); return renderSayfa(); }
    const r = eyaletAct(G, k, id); if (r.scene) { sound("chime"); return showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); } if (r.err) { toast(r.err); return sound("hit"); } if (!r.text) return;
    sound({ dinle: "chime", hil: "altin", sal: "altin" }[k] || "nal"); valiOldu(k, id, r.text); if (k === "sey") toast(_t("Alay yola çıktı.")); saveRealm(); return renderAll();
  }
  if (name === "dn") { const r = donanmaAct(G, arg); toast(r.err || r.text); sound(r.err ? "hit" : "chime"); saveRealm(); renderAll(); return fleetModal(); }
  if (name === "teftis") { const r = teftis(G); toast(r.err || r.text); sound(r.err ? "hit" : "chime"); saveRealm(); renderAll(); return halkModal(); }
  if (name === "mezalim") { const sc = conveneNow(G); if (!sc) return; closeModal(); return showCourt(sc, G, () => { renderAll(); saveRealm(); }); }
  if (name === "finance") { if (!G.court) return null; if (!el("realm").classList.contains("rw-palace")) return financeModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("hazine"); }
  if (name === "finance-tam") return financeModal();
  if (name.startsWith("ks-")) { const m = kasaIs(G, name); if (m) { toast(m); sound("altin"); saveRealm(); renderAll(); } return; }
  if (name === "tech") { if (!G.court || !el("realm").classList.contains("rw-palace")) return techModal(); if (haritaAcik()) haritaKapat(); return sayfaAc("tophane"); }
  if (name === "tech-tam") return techModal();
  if (name === "tf-ver") {
    const [k, v] = String(arg).split(":"); if (k === "sec") { tophaneSec(v); return renderSayfa(); } if (k === "koruk") { if (korukBas(G)) { sound("ates"); tophaneOldu(k); } }
    else if (k === "buyut" || k === "silah") { const e = k === "buyut" ? atolyeBuyut(G, v) : silahYap(G, v); if (e) { toast(e); return sound("hit"); } sound(k === "buyut" ? "ates" : "clang"); k === "buyut" ? atolyeOldu(v) : silahOldu(v); }
    else { const e = upgradeTech(G, k); if (e) { toast(e); return sound("hit"); } sound("clang"); tophaneOldu(k); }
    saveRealm(); return renderAll();
  }
  if (name === "build") { const [p, id] = arg.split(":"); err(build(G, p, id)); renderAll(); saveRealm(); return; }
  if (name === "ftrain") { const f = G.fleets.find(x => x.id === +arg); err(trainFleet(G, f)); renderAll(); saveRealm(); return; }
  if (name === "garrison") { const r = bribeGarrison(G, arg); toast(r.err || r.text); sound(r.err ? "hit" : "coin"); renderAll(); saveRealm(); return; }
  if (name === "gen") return genModal(+arg);
  if (name.startsWith("im-")) { if (G.court && imarIs(G, name, arg)) { renderTop(); renderNav(); saveRealm(); } return; }
  if (name === "ordugah") { if (!G.court || G.player !== "osm") return null; if (!ucAcik()) { toast(_t("Ordugâh 3B ile açılır. Ayarlardan 3B görünümü aç.")); return act("s-ocak"); } if (haritaAcik()) haritaKapat(); payitahtKapat(); cihanKapat(); kusamKapat(); menzilKapat(); return ordugahAc(el("realm"), G, { zaman: haritaZaman, kaydet: () => { saveRealm(); renderTop(); }, cik: () => renderAll(), mevsim: { kis: "kis", bahar: "bahar", yaz: "yaz", guz: "guz" }[seasonOf(G.m).id] || "yaz" }, ["asker", "kom", "ordu", "sifa", "gures"].includes(arg) ? arg : "asker", () => toast(_t("Ordugâh açılamadı. Kışla sayfası kullanılabilir."))); }
  if (name === "kusam") { if (!G.court || G.player !== "osm") return null; if (!ucAcik()) { toast(_t("Kuşam odası 3B ile açılır. Ayarlardan 3B görünümü aç.")); return null; } if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); menzilKapat(); return kusamAc(el("realm"), G, { zaman: haritaZaman, kaydet: () => { saveRealm(); renderTop(); }, cik: () => renderAll(), git: y => act(y === "payitaht" ? "payitaht" : "tech"), mevsim: { kis: "kis", bahar: "bahar", yaz: "yaz", guz: "guz" }[seasonOf(G.m).id] || "yaz" }, ["giy", "silah", "ahir", "yoldas", "yuz", "gez"].includes(arg) ? arg : "", () => toast(_t("Kuşam odası açılamadı."))); }
  if (name === "menzil") { if (!G.court || G.player !== "osm") return null; if (!ucAcik()) { toast(_t("Saltanat yolu 3B ile açılır. Ayarlardan 3B görünümü aç.")); return null; } if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); return menzilAc(el("realm"), G, { zaman: haritaZaman, kaydet: () => { saveRealm(); renderTop(); }, cik: () => renderAll(), git: gitYer, mevsim: { kis: "kis", bahar: "bahar", yaz: "yaz", guz: "guz" }[seasonOf(G.m).id] || "yaz" }, arg, () => toast(_t("Saltanat yolu açılamadı."))); }
  if (name === "cihan") { if (!G.court || G.player !== "osm") return null; if (!ucAcik()) { toast(_t("Devlet salonu 3B ile açılır. Ayarlardan 3B görünümü aç.")); return relationsModal(); } if (haritaAcik()) haritaKapat(); payitahtKapat(); ordugahKapat(); kusamKapat(); menzilKapat(); return cihanAc(el("realm"), G, { zaman: haritaZaman, kaydet: () => { saveRealm(); renderTop(); }, cik: () => renderAll(), mevsim: { kis: "kis", bahar: "bahar", yaz: "yaz", guz: "guz" }[seasonOf(G.m).id] || "yaz" }, ["devlet", "meclis", "vali", "ilim", "cag", "tak", "kesif"].includes(arg) ? arg : "devlet", () => toast(_t("Devlet salonu açılamadı. Divan sayfaları kullanılabilir."))); }
  if (name === "payitaht") { if (!G.court || G.player !== "osm") return null; if (!ucAcik()) { toast(_t("Payitaht 3B ile açılır. Ayarlardan 3B görünümü aç.")); return act("s-imar"); } if (haritaAcik()) haritaKapat(); ordugahKapat(); cihanKapat(); kusamKapat(); menzilKapat(); return payitahtAc(el("realm"), G, { zaman: haritaZaman, kaydet: () => { saveRealm(); renderTop(); }, cik: () => renderAll(), girilir: t => !!GIRIS[t], gir: t => act(...GIRIS[t].split(":")), mevsim: { kis: "kis", bahar: "bahar", yaz: "yaz", guz: "guz" }[seasonOf(G.m).id] || "yaz" }, () => toast(_t("Payitaht açılamadı. Saraydaki İmar sayfası kullanılabilir."))); }
  if (name === "imar") return G.court ? openImar(G, { onClose: () => { renderAll(); renderNav(); saveRealm(); }, onChange: () => { renderTop(); saveRealm(); } }) : null;
  if (name === "hatira") return G.court ? hatiraModal() : null;
  if (name === "tunc") return toast(tuncSoz(G, saatDk()), 5200);
  if (name === "dolap") return G.court ? dolapAc(G) : null;
  if (name === "hasoda") return G.court ? openTaht(G, { go: id => { if (id === "dolap") { dolapAc(G); return; } if (id === "harem" && !G.court.sehzade) { toast(_t("Harem kapıları bu saltanatta kapalı.")); return; } act(id); }, onClose: () => renderAll(), dk: saatDk() }) : null;
}
function menu() {
  const tp = tipsOn();
  modal(_t("Menü"), `<div class="pn">${tiles(tile("⚙", _t("Ayarlar"), `data-mn="ayar"`) + tile("💾", _t("Kayıt yuvaları"), `data-mn="slots"`)
    + tile("📜", cokIs() ? _t("Huzura gelen iş: çok") : _t("Huzura gelen iş: az"), `data-mn="isler"`, { cls: cokIs() ? "on" : "" })
    + tile("ⓘ", tp ? _t("Açıklamalar: açık") : _t("Açıklamalar: kapalı"), `data-mn="tips"`, { cls: tp ? "on" : "", title: _t("Açıklamaları göster ya da gizle") })
    + tile("🧭", _t("Saray rehberi"), `data-mn="rehber"`) + tile("🔍", _t("Bul"), `data-mn="bul"`) + tile("📖", _t("Eski kelimeler"), `data-mn="kelime"`)
    + tile("🎁", _t("Günlük ihsan"), `data-mn="ihsan"`) + tile("🏅", _t("Nişanlar"), `data-mn="nisan"`)
    + (tamEkranVar() ? tile("⛶", tamEkranda() ? _t("Tam ekrandan çık") : _t("Tam ekran"), `data-mn="tam"`) : "") + tile("🚪", _t("Ana menüye çık"), `data-mn="exit"`, { cls: "exit" }), "big")}
    <p class="pn-note">💾 ${esc(_t("Oyun her ayın sonunda kendini kaydeder."))}</p></div>`, [{ text: _t("Kapat"), small: true }], "", true);
  $("modal").classList.add("rwm");
}
function menuAct(k) {
  if (k === "ayar") return hooks.ayarlar && hooks.ayarlar();
  if (k === "slots") return slotMenu();
  if (k === "tam") { closeModal(); if (tamEkranda()) tamEkranKapat(); else tamEkranAc().then(s => { if (!s) toast(_t("Bu görünümde tam ekran açılamadı.")); }); return; }
  if (k === "isler") { cokIsYaz(!cokIs()); return menu(); }
  if (k === "tips") { toggleTips(); return menu(); }
  if (k === "rehber") { closeModal(); return act("rehber"); }
  if (k === "bul") { closeModal(); return act("bul"); }
  if (k === "kelime") return kelimeListe();
  if (k === "ihsan") return showIhsan("cihan", true);
  if (k === "nisan") return showNisan();
  if (k === "exit") {
    if (G && G.court && yildizVar(G)) return modal(_t("Karar bekliyor"), _t("★ iş bekliyor. Çıkarsan kararı sadrazam verir."), [
      { text: _t("Kararımı vereyim"), main: true, fn: () => sayfaAc("bugun") }, { text: _t("Sadrazama bırak, çık"), fn: () => { closeModal(); closeRealm(); } }]);
    closeModal(); return closeRealm();
  }
}
// üç kayıt yuvası: oyunun bir anını sakla, sonra oradan devam et
function slotDesc(i) {
  const s = realmSlotInfo(i); if (!s) return _t("boş");
  const d = s.at ? new Date(s.at) : null;
  return `${s.ruler} · ${MONTHS_TR[s.m]} ${s.y}${d ? ` · ${d.toLocaleDateString(DATE_LOC, { day: "numeric", month: "short", year: "numeric" })}` : ""}`;
}
function slotMenu() {
  const acts = [];
  for (const i of [1, 2, 3]) {
    acts.push({ text: _t`${i}. yuvaya kaydet` + " (" + slotDesc(i) + ")", fn: () => { if (U.mode !== "play") { toast(_t("Şimdi kaydedilemez.")); return; } if (G.court && yildizVar(G)) return yildizGoster(); toast(saveRealmSlot(i) ? _t`${i}. yuvaya kaydedildi.` : _t("Kayıt yapılamadı.")); sound("page"); slotMenu(); } });
    if (realmSlotInfo(i)) acts.push({ text: _t`${i}. yuvadan yükle`, fn: () => loadSlot(i) });
  }
  acts.push({ text: _t("Geri"), main: true, fn: menu });
  modal(_t("Kayıt yuvaları"), _t("Oyun her ay kendini kaydeder. Yuvalar o anın ayrı bir kopyasıdır: yüklersen şimdiki oyun o yuvadaki ana döner."), acts);
}
function loadSlot(i) {
  const raw = realmSlotRaw(i); if (!raw) return;
  modal(_t("Yuvadan yükle"), _t`Oyun ${i}. yuvadaki ana döner. Şimdiki oyunu bir yuvaya kaydetmediysen ondan geriye bir şey kalmaz.`, [
    { text: _t("Yükle"), main: true, fn: () => { const oc = U.onClose; U.onClose = null; closeModal(); closeRealm(); putRealmRaw(raw); openRealm({ mode: "continue", onClose: oc }); } },
    { text: _t("Vazgeç"), fn: slotMenu },
  ]);
}
function select(s, open) {
  U.sel = s; sound("click");
  if (!s && !open) { closeSide(); return; }
  if (s && s.a) { const a = G.armies.find(x => x.id === s.a); if (a) cam.tx = [PROV[a.p].x, PROV[a.p].y, Math.max(cam.z, 1.0)]; }
  if (s && s.f) { const f = G.fleets.find(x => x.id === s.f); if (f && !f.path) cam.tx = [PROV[f.p].x, PROV[f.p].y, Math.max(cam.z, 1.0)]; }
  renderSide();
  el("rw-side").classList.add("open");
}
function clickWorld(sx, sy) {
  const c = cv(), r = c.getBoundingClientRect(), w = r.width, h = r.height;
  if (U.mode === "view") {
    const [wx, wy] = screenToWorld(w, h, sx, sy); const p = provAt(wx, wy);
    if (p) { const k = COUNTRIES[G.owner[p]]; el("rw-vinfo").textContent = PROV[p].name + " · " + (k ? k.name : ""); }
    return;
  }
  if (U.busy) return;
  if (U.target) {
    const [wx, wy] = screenToWorld(w, h, sx, sy);
    const hit = hitTest(w, h, G, sx, sy);
    const p = (hit && hit.p) || provAt(wx, wy) || nearestPort(wx, wy);
    if (!p) return;
    const e = orderTarget(U.target, p);
    if (e) { toast(e); sound("hit"); return; }
    sound("bow"); U.target = null; U.preview = null; setHint(""); renderSide();
    return;
  }
  const hit = hitTest(w, h, G, sx, sy);
  if (!hit) { select(null); return; }
  if (hit.p && G.owner[hit.p] !== G.player && !G.armies.some(a => a.p === hit.p)) { select({ p: hit.p }); return; }
  select(hit);
}
function orderTarget(T, p) {
    let e = null;
    if (T.kind === "move") e = orderMove(G, T.id, p);
    else if (T.kind === "sail") e = GEO.isPort[p] ? orderSail(G, T.id, p) : _t("Donanma yalnızca limanlara gidebilir.");
    else if (T.kind === "ship") {
      const a = G.armies.find(x => x.id === T.id), f = a && G.fleets.find(x => x.o === G.player && x.p === a.p && !x.path);
      e = !f ? _t("Bu limanda boş donanman yok.") : !GEO.isPort[p] ? _t("Çıkarma için bir kıyı şehri seç.") : orderSail(G, f.id, p, [a.id]);
    }
    return e;
}
// Haritasız hedef seçimi: gidilebilecek şehirler listesi, önce düşman şehirleri
function targetModal(kind, id) {
  const pl = G.player;
  let from, list = [];
  if (kind === "move") {
    const a = G.armies.find(x => x.id === id); if (!a) return; from = a.p;
    for (const p of PIDS) if (p !== a.p) { const path = landPath(G, a.p, p, a.o); if (path && path.length) list.push({ p, d: path.length }); }
  } else {
    const f = kind === "sail" ? G.fleets.find(x => x.id === id) : (() => { const a = G.armies.find(x => x.id === id); return a && G.fleets.find(x => x.o === pl && x.p === a.p && !x.path); })();
    if (!f) { toast(_t("Bu limanda boş donanman yok.")); sound("hit"); return; }
    from = f.p;
    for (const p of PIDS) if (p !== f.p && GEO.isPort[p]) { const sp = seaPath(f.p, p); if (sp) list.push({ p, d: sp.nodes.length }); }
  }
  const rank = p => { const o = G.owner[p]; return o !== pl && atWar(G, pl, o) ? 0 : o === pl ? 1 : allied(G, pl, o) ? 2 : 3; };
  list.sort((x, y) => rank(x.p) - rank(y.p) || x.d - y.d);
  list = list.slice(0, 60);
  const tag = p => { const o = G.owner[p]; return o === pl ? _t("senin") : atWar(G, pl, o) ? _t("düşman") : allied(G, pl, o) ? _t("müttefik") : ""; };
  const kart = ({ p, d }) => { const o = G.owner[p], k = COUNTRIES[o], hal = ["harp", "ben", "dost", ""][rank(p)]; return `<button type="button" class="srd-k dvt ${hal}" data-rwt="${kind}:${id}:${p}" style="--c:${k.col}"><span class="dvt-b" aria-hidden="true">${esc(k.short.charAt(0))}</span><span class="srd-m"><b>${esc(PROV[p].name)}</b><small>${o === pl ? "" : esc(k.short) + " · "}${d} ${esc(_t("konak"))}</small></span>${tag(p) ? `<strong>${esc(tag(p))}</strong>` : ""}</button>`; };
  const rows = [0, 1, 2, 3].map(r => list.filter(x => rank(x.p) === r)).filter(L => L.length).map(L => `<div class="srd">${L.map(kart).join("")}</div>`).join("");
  const title = kind === "move" ? _t("Sefer: nereye?") : kind === "sail" ? _t("Donanma: hangi limana?") : _t("Çıkarma: hangi kıyıya?");
  const tip = (kind === "move" ? _t("Ordu bu şehre yürür. Düşman şehrine giren ordu kuşatma başlatır.") : _t("Gemiler yalnızca limanlara gider.")) + " " + _t("Çıkış yeri: ") + PROV[from].name + ".";
  modal(title, `<p class="rw-tip">${esc(tip)}</p><div class="dvt-l">${rows || esc(_t("Gidilecek bir yer yok."))}</div>`, [{ text: _t("Vazgeç") }], "", true); $("modal").classList.add("rwm");
}
// Tersane: donanmalar ve gemi yapılabilecek limanlar
function fleetModal() {
  const pl = G.player, fls = G.fleets.filter(f => f.o === pl), tot = fls.reduce((t, f) => t + f.n, 0);
  const ports = ownedBy(G, pl).filter(p => GEO.isPort[p]), yp = G.court ? ownedBy(G, pl).filter(p => isYard(G, p)) : [];
  const P = G.court ? ensurePad(G) : null, used = P ? P.yard.filter(o => G.owner[o.p] === pl).length : 0, cap = yp.reduce((t, p) => t + slipways(G, p), 0);
  const sea = G.court ? cruiseSeason(G) : true;
  const head = strip(stat("⛵", tot, _t("Gemi"), "gold") + stat("⚓", fls.length, isEN ? (fls.length === 1 ? "Fleet" : "Fleets") : _t("Donanma")) + stat("🏝", ports.length, _t("Liman"))
    + (G.court ? stat("🏗", used + "/" + cap, _t("Kızak")) + stat(sea ? "🌊" : "❄", sea ? _t("Açık") : _t("Kapalı"), _t("Deniz mevsimi"), sea ? "ok" : "", _t("Donanma Nisan ile Ağustos arasında denize çıkar; kışın limanda bekler.")) : ""));
  const portCards = ports.map(p => cityCard(p, G.court ? "" : `<small>10 ⛵ ${Math.round(shipCost(G, pl, p) * 10)}</small>`)).join("");
  modal(_t("Tersane"), `<div class="pn">${head}${hub("fleet", [
    G.court ? { id: "dur", icon: "⛵", label: _t("Sefer ve durum"), html: cruiseBox() + donanmaHtml(G) } : null,
    { id: "don", icon: "⚓", label: _t("Donanmalar"), badge: fls.length || "", html: fls.length ? `<div class="pn-cards">${fls.map(fleetCard).join("")}</div>` : empty("⚓", _t("Denizde hiç gemin yok.")) },
    yp.length ? { id: "ter", icon: "🏗", label: _t("Tersane"), badge: used ? used + "/" + cap : "", html: `<p class="rw-tip">${esc(_t("Gemiler kızakta yapılır ve süresi dolunca limandaki donanmaya katılır. Fiyatlar bin altın, siparişte peşin ödenir."))}</p>` + yp.map(p => yardHtml(p)).join("") } : null,
    { id: "lim", icon: "🏝", label: _t("Limanlar"), badge: ports.length, html: ports.length ? `<p class="rw-tip">${esc(_t("Bir limana dokun: orada gemi yapabilir, kaleyi güçlendirebilirsin."))}</p><div class="pn-cards">${portCards}</div>` : empty("🏝", _t("Hiç limanın yok.")) },
  ])}</div>`, [{ text: _t("Kapat") }], "", true); $("modal").classList.add("rwm"); bolgeBar($("m-body"), "liman"); ogutKoy(G, _t("Tersane"));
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
  setInterval(() => navTick(false), 200); masrafBekcisi(() => U.open && U.mode === "play" ? G : null);
  applyTips();
  const pnClick = e => { const hb = e.target.closest("[data-hub]"); if (hb) { e.stopPropagation(); hubClick(hb); sound("click"); return true; } const tp = e.target.closest("[data-tips]"); if (tp) { e.stopPropagation(); toggleTips(); return true; } return false; };
  root.addEventListener("click", e => {
    const hm = e.target.closest("[data-hrm]"); if (hm) return haremBas(hm); if (maliBas(e) || ocakBas(e)) return;
    const mq = e.target.closest("[data-mev]"); if (mq) return mevsimBas(mq.dataset.mev);
    const eq = e.target.closest("[data-elc]"); if (eq) return elciBas(eq.dataset.elc);
    const iq = e.target.closest("[data-ist]"); if (iq) return istBas(iq.dataset.ist);
    const rp = e.target.closest("[data-rwp]"); if (rp) { const [k, id] = rp.dataset.rwp.split(":"); return courtAct(k, id); }
    if (pnClick(e)) return;
    const is = e.target.closest("[data-is]"); if (is) return huzuraAl(+is.dataset.is);
    const se = e.target.closest("[data-sec]"); if (se) { U.daire = se.dataset.sec; yakOdak(U.daire); sound("click"); return renderSayfa(); }
    const sir = r => { toast(r.hep ? _t("Sarayın bütün sırlarını buldun: şan +10") : _t("Bir sır buldun: şan +1"), 3600); saveRealm(); muhurla(); };
    const od = e.target.closest("[data-odk]"); if (od) return odaGez(G, od.dataset.odk, sir, () => { if (U.open && G) renderAll(); });
    if (e.target.id === "sd-daire") { const r = dokun(G, e.target.dataset.d, ...sahneYer(e.target, e)); if (r) { sir(r); setTimeout(() => toast("🗝 " + r.sir, 6000), 300); } return; }
    const ig = e.target.closest("[data-ihs]"); if (ig) {
      if (U.busy || courtActive()) return; const [tur, id] = ig.dataset.ihs.split(":"), a = olc(G), m = ihsanEt(G, id, tur); if (!m) return;
      U.tepki = { id, tur, at: performance.now() }; sound(tur === "ihsan" ? "altin" : "hit"); if (tur === "gazap") sfx("dus"); etkiGoster(a, olc(G)); toast(m, 4200); saveRealm(); renderAll(); return;
    }
    const da = e.target.closest("[data-daire]"); if (da) { const H = HALLS.find(h => h.id === da.dataset.daire); return H && !U.busy ? openHall(H) : null; }
    const gs = e.target.closest("[data-gs]"); if (gs && G) { e.stopPropagation(); gitYer(gs.dataset.gs); return; }
    const b = e.target.closest("[data-rw]"); if (b) { e.stopPropagation(); if (b.dataset.rw === "vclose") { closeRealm(); return; } if (b.dataset.nav) { U.navOn = b.dataset.nav; if (!$("modal").hidden) closeModal(); el("rw-side").classList.remove("open"); U.sel = null; } act(b.dataset.rw, b.dataset.arg); navTick(true); return; }
    const ch = e.target.closest("[data-rwc]"); if (ch && U.mode === "play") { select({ c: ch.dataset.rwc }); return; }
    const ca = e.target.closest("[data-rwa]"); if (ca) { select({ a: +ca.dataset.rwa }); return; }
    const cf = e.target.closest("[data-rwf]"); if (cf) { select({ f: +cf.dataset.rwf }); return; }
  });
  el("m-body").addEventListener("click", e => {
    if (!U.open) return;
    if (pnClick(e)) return;
    const aj = e.target.closest("[data-aj]"); if (aj) { sound("click"); closeModal(); act(aj.dataset.aj); return; }
    const mn = e.target.closest("[data-mn]"); if (mn) { sound("click"); menuAct(mn.dataset.mn); return; }
    const rb = e.target.closest("[data-rw]"); if (rb) { act(rb.dataset.rw, rb.dataset.arg); return; }
    const ch = e.target.closest("[data-rwc]"); if (ch) { closeModal(); select({ c: ch.dataset.rwc }); return; }
    const ca = e.target.closest("[data-rwa]"); if (ca) { closeModal(); select({ a: +ca.dataset.rwa }); return; }
    const cf = e.target.closest("[data-rwf]"); if (cf) { closeModal(); select({ f: +cf.dataset.rwf }); return; }
    const cpv = e.target.closest("[data-rwpv]"); if (cpv) { closeModal(); select({ p: cpv.dataset.rwpv }); return; }
    const ct = e.target.closest("[data-rwt]"); if (ct) { const [k, id, p] = ct.dataset.rwt.split(":"); const er = orderTarget({ kind: k, id: +id }, p); if (er) { toast(er); sound("hit"); return; } closeModal(); sound("bow"); toast(_t("Emir verildi: ") + PROV[p].name); saveRealm(); renderSide(); return; }
    const eyd = e.target.closest("[data-eyd]"); if (eyd) { sound("page"); eyDetail(eyd.dataset.eyd); return; }
    const ey_ = e.target.closest("[data-ey]"); if (ey_) { const [k, id] = ey_.dataset.ey.split(":"); const r = eyaletAct(G, k, id); if (r.scene) { closeModal(); sound("chime"); return showCourt(r.scene, G, () => { renderAll(); saveRealm(); }); } toast(r.err || r.text); sound(r.err ? "hit" : "chime"); saveRealm(); renderAll(); if (k === "sey") eyaletModal(); else eyDetail(id); return; }
    const cp = e.target.closest("[data-rwp]"); if (cp) { const [k, id] = cp.dataset.rwp.split(":"); courtAct(k, id); return; }
    const el_ = e.target.closest("[data-elc]"); if (el_) { elciBas(el_.dataset.elc); return; }
    const is_ = e.target.closest("[data-ist]"); if (is_) { istBas(is_.dataset.ist); return; }
    const mv_ = e.target.closest("[data-mev]"); if (mv_) { mevsimBas(mv_.dataset.mev); return; }
    const en_ = e.target.closest("[data-end]"); if (en_) { const d = en_.dataset.end, i = d.indexOf(":"); const r = enderunAct(G, d.slice(0, i), d.slice(i + 1)); if (r.err || r.text) toast(r.err || r.text); sound(r.err ? "hit" : "chime"); saveRealm(); renderAll(); enderunModal(); return; }
    if (ocakBas(e)) return;
    const hm = e.target.closest("[data-hrm]"); if (hm) return haremBas(hm);
    if (maliBas(e)) return;
    const ab = e.target.closest("[data-atb]"); if (ab && !ab.disabled) { const e2 = atolyeBuyut(G, ab.dataset.atb); if (e2) { toast(e2); sound("hit"); } else { sound("chime"); toast(_t`${ATOLYE[ab.dataset.atb].n()} büyüdü: ${katAd(G, ab.dataset.atb)}`); } saveRealm(); renderAll(); techModal(); return; }
    const te = e.target.closest("[data-tech]"); if (te && !te.disabled) { const e2 = upgradeTech(G, te.dataset.tech); if (e2) { toast(e2); sound("hit"); } else { sound("chime"); toast(_t("Yeni teknoloji: ") + TECHS.find(t => t.id === te.dataset.tech).name); } saveRealm(); renderAll(); techModal(); return; }
    const dp = e.target.closest("[data-rwd]"); if (dp) { const [k, c] = dp.dataset.rwd.split(":"); relAct(k, c); return; }
    const cg = e.target.closest("[data-rwg]"); if (cg) { const [aid, id] = cg.dataset.rwg.split(":"); assignGen(G, +aid, id); closeModal(); sound("chime"); saveRealm(); renderSide(); return; }
  });
  for (const q of [root, el("m-body")]) q.addEventListener("input", vergiKay);
  root.addEventListener("pointerdown", e => { if (e.target.closest("[data-tax]")) kasaTut(1); }); for (const q of ["pointerup", "pointercancel"]) addEventListener(q, () => { if (kasaTut()) { kasaTut(0); saveRealm(); } });
  root.addEventListener("change", e => { if (e.target.closest("[data-tax]") && G) saveRealm(); });
  el("m-body").addEventListener("change", e => { if (e.target.closest("[data-tax]") && G) saveRealm(); });
  el("rw-battle").addEventListener("click", () => {
    if (U.montage) { const M = U.montage; if (!M.tac) return; if (performance.now() - M.t0 > 2300) endMontage(); else M.t0 -= 2500; return; }
    if (!U.battle || U.battle.dec === "wait") return;
    if (savasSurdu()) return;   // kamerayı kaydıran parmak savaşı geçmez
    savasGec();
  });
  // harita: sürükle, yakınlaştır, dokun
  const c = cv(); const ptrs = new Map(); let drag = null, pinch = null;
  // saray: sürükle gez, iki parmakla ya da çift dokunuşla yakınlaş
  const orta = () => { const [a, b] = [...ptrs.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))]; };
  let sy = null, ciftT = 0;
  const syBas = e => { c.setPointerCapture(e.pointerId); yakDur(); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); if (ptrs.size === 1) sy = { yol: 0, vx: 0, vy: 0, t: performance.now() }; else if (sy) { sy.yol = 99; sy.vx = sy.vy = 0; sy.o = orta(); } };
  const syGit = e => {
    const p = ptrs.get(e.pointerId);
    if (!p || !sy) { const H = hallAt(e.offsetX, e.offsetY); U.hoverHall = H && e.pointerType === "mouse" ? H.id : null; c.style.cursor = H ? "pointer" : yakOran() > 1.01 ? "grab" : "default"; return; }
    const dx = e.offsetX - p[0], dy = e.offsetY - p[1]; ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (ptrs.size === 2) { const o = orta(); if (sy.o) { yakKaydir(o[0] - sy.o[0], o[1] - sy.o[1]); yakinlas(o[2] / sy.o[2], o[0], o[1]); } sy.o = o; return; }
    if (ptrs.size > 2) return;
    sy.yol += Math.hypot(dx, dy); if (sy.yol < 10) return;
    const n = performance.now(), dt = Math.max(0.008, (n - sy.t) / 1000); sy.t = n; sy.vx = sy.vx * 0.6 + dx / dt * 0.4; sy.vy = sy.vy * 0.6 + dy / dt * 0.4;
    yakKaydir(dx, dy); U.hoverHall = null; c.style.cursor = "grabbing";
  };
  const syBit = e => {
    if (!ptrs.delete(e.pointerId) || !sy) return; sy.o = null; if (ptrs.size) return;
    const s = sy, n = performance.now(); sy = null;
    if (e.type !== "pointerup") return void avluBirak();
    if (s.yol >= 10) { const y = avluBirak(n - s.t < 60 ? s.vx : 0); if (y) { U.daire = y; sound("page"); return renderSayfa(); } if (n - s.t < 60) yakSavur(s.vx, s.vy); return; }
    if (!hallAt(e.offsetX, e.offsetY)) { if (n - ciftT < 350) { ciftT = 0; yakinlas(yakOran() > 1.5 ? 0.01 : 2.4, e.offsetX, e.offsetY, true); } else ciftT = n; return; }
    clickPalace(e.offsetX, e.offsetY);
  };
  c.addEventListener("pointerdown", e => { if (U.mode === "play") return syBas(e); c.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); cam.tx = null;
    if (ptrs.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: cam.x, cy: cam.y, moved: false };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; drag = null; } });
  c.addEventListener("pointermove", e => {
    if (U.mode === "play") return syGit(e);
    if (!ptrs.has(e.pointerId)) { hoverWorld(e.offsetX, e.offsetY); return; }
    ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; cam.z = pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d; return; }
    if (drag) { const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true; if (drag.moved) { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; } }
    hoverWorld(e.offsetX, e.offsetY);
  });
  const up = e => { if (U.mode === "play") return syBit(e); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (drag && !drag.moved && e.type === "pointerup") clickWorld(e.offsetX, e.offsetY); if (!ptrs.size) drag = null; };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  c.addEventListener("wheel", e => {
    e.preventDefault(); if (U.mode === "play") return yakinlas(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), e.offsetX, e.offsetY); cam.tx = null;
    const r = c.getBoundingClientRect(), [wx, wy] = screenToWorld(r.width, r.height, e.offsetX, e.offsetY);
    cam.z *= Math.exp(-e.deltaY * 0.0015); clampCam(r.width, r.height);
    const [nx, ny] = screenToWorld(r.width, r.height, e.offsetX, e.offsetY); cam.x += wx - nx; cam.y += wy - ny;
  }, { passive: false });
  el("rw-zin").addEventListener("click", () => { if (U.mode === "play") return yakinlas(1.6, undefined, undefined, true); cam.tx = [cam.x, cam.y, cam.z * 1.35]; });
  el("rw-zout").addEventListener("click", () => { if (U.mode === "play") return yakinlas(1 / 1.6, undefined, undefined, true); cam.tx = [cam.x, cam.y, cam.z / 1.35]; });
  window.addEventListener("keydown", e => {
    if (!U.open || U.mode !== "play" || !$("modal").hidden || courtActive() || haritaAcik()) return;
    if (e.key === "Escape") { if (U.target) act("cancel"); else select(null); }
  });
}
// arka plan sesi hangi sayfada, hangi savaşta olduğumuzu buradan öğrenir (tahtses.js)
export const tahtDurum = () => ({ g: G, harita: haritaAcik(), sahne: courtSahne(), sek: U.sek || "bugun", oyun: U.mode === "play" && !!(G && G.court) && el("realm").classList.contains("rw-palace"), savas: U.battle ? U.battle.b.kind || "kara" : "", dk: U.anim ? GUN1 : saatDk() });
// Deneme kancaları
export const REALM_TEST = { saatKoy: k => { flowT = k * FLOW.ay; if (G) G.saat = k; navTick(true); }, renderAll: () => renderAll(), U, nextEvent, act, sayfaAc, huzuraAl, ayIsle, FLOW, navTick, nextMonth, nextBattle, select, clickWorld, clickPalace, endMontage, HALLS, get G() { return G; }, courtActive, culusLine };
void focusOn; void soldier; void banner; void galley; void monthIdx;
