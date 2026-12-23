// THRONE — Dokunarak oynanan masa oyunlarının saraydaki yeri: kimle, nerede, ne zaman oynanır ve sonrasında ne olur.
// Pencere masa.js'te, satranç satranc.js'te, mangala mangala.js'te.
import { _t } from "./i18n.js";
import { hooks, R } from "./state.js";
import { overlay, resultLine } from "./masa.js";
import { playChess } from "./satranc.js";
import { playMangala } from "./mangala.js";
export { overlay, playChess, playMangala };

// ============================================================ sahnelere bağla
import { S as _S, flag, setFlag, addCounter, counter, isBetween, journal, mod as _mod } from "./state.js";
import { changeRel, placeNow, availableNow, fatherAway, meet } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { addItibar } from "./horse.js";

async function afterGame(sc, res, o) {
  const won = res.win, draw = res.draw;
  // yenilgi biraz özgüven götürür (zekâ eksi); ama sabır ve gözlem yine kazanılır
  if (!won && !draw) o = { ...o, lose: { ...o.lose, zeka: (o.lose.zeka || 0) - 0.15, sabir: Math.max(0.3, (o.lose.sabir || 0)), gozlem: Math.max(0.2, (o.lose.gozlem || 0)) } };
  setFlag(o.flag); addCounter(o.flag + "_oyun"); if (won) addCounter(o.flag + "_galip");
  const r = await sc.run({ title: o.busy, minutes: Math.max(15, Math.min(60, Math.round(res.moves * (o.flag === "satranc_i" ? 0.8 : 1.5)))), kind: "zihinsel", mental: 3, physical: 0,
    traits: won ? o.win : draw ? o.draw : o.lose, live: false, real: 0.8, who: o.who });
  if (won) changeRel(o.who, "saygi", 2); else changeRel(o.who, "sevgi", 1);
  if (o.extra) o.extra(res);
  if (won && counter(o.flag + "_galip") === 3) addItibar(1, o.fame);
  if (won && counter(o.flag + "_galip") === 1) journal(o.firstWin, "eglence", [o.flag]);
  const head = (won ? "✦ " : "") + resultLine(res, res.you, res.them, o.oppName || "") + "\n\n";
  sc.after(head + (res.resigned ? o.resign : won ? o.winText : draw ? o.drawText : o.loseText), r);
}

(hooks.dailyMore = hooks.dailyMore || []).push(
  () => !flag("satranc_i") && _mod() < 1050 ? { id: "satranc", title: _t("Abdi Efendi ile satranç"), place: "kutuphane", from: 780, to: 1050 } : null,
  () => !flag("mangala_i") && _mod() < 1080 ? { id: "mangala", title: _t("Yusuf Usta ile mangala"), place: "bahce", from: 600, to: 1080 } : null);
// ---------- Hoca Sinan Efendi: öğleden sonra kütüphanede, satranç dersi gibi oynar
const hocaHere = () => placeNow("hoca") === "kutuphane" && availableNow("hoca");
sceneExtras.push((sc, place) => {
  if (place !== "kutuphane" || !hocaHere()) return null;
  const g = counter("satranc_h_galip"), lvl = g >= 2 ? 3 : 2;
  const hoca = flag("satranc_h") ? { text: _t("Hocanla"), disabled: true, reason: _t("Bugün oynadın. \"Bir ders günde bir kez iyi öğrenilir.\"") } : { text: _t("Hocanla (zor, ders gibi)"), fn: hocaGame, main: true };
  const abdi = abdiExtra(sc, place, true);
  // kimseyle oynanamıyorsa boş bir menü açılmaz: düğme sebebiyle kapalı durur
  const kim = [hoca, abdi].filter(Boolean);
  if (kim.length && kim.every(x => x.disabled)) return { text: _t("♟ Satranç oyna"), disabled: true, reason: kim[0].reason };
  return { text: _t("♟ Satranç oyna"), gun: R.hedef && R.hedef.gun === "satranc" ? "satranc" : "hocasatranc", fn: () => {
    sc.setText(_t("Kiminle oynayacaksın?"));
    sc.setChoices([hoca, abdi && { ...abdi, text: abdi.disabled ? _t("Abdi Efendi'yle") : _t("Abdi Efendi'yle (kolay)") }, { text: _t("Geri"), fn: () => sc.menu(), small: true }].filter(Boolean));
  } };
  async function hocaGame() {
    const res = await playChess({ opp: "hoca", oppName: _t("Hoca Sinan Efendi"), level: lvl, lines: {
      start: g ? _t("Yine mi geldin? Güzel. Bu sefer atlarını erken çıkar.") : _t("Satranç, şehzadem, sabrın dersidir. Önce merkezi tut, sonra saldır."),
      took: _t("Hmm. Bu taşı ucuza verdim; sen vermemeyi öğren."), check: _t("Şah. Acele eden şahını kaybeder."),
    } });
    await afterGame(sc, res, { flag: "satranc_h", busy: _t("Hocanla hamleleri konuşuyorsun"), who: "hoca",
      // Hoca her oyunu derse çevirir: kaybetsen de öğrenirsin.
      win: { zeka: 1, sabir: .5 }, draw: { zeka: .7, sabir: .4 }, lose: { sabir: .6 },
      extra: r => { if (r.win) changeRel("hoca", "guven", 2); },
      fame: _t("Hoca Sinan Efendi'yi satrançta üç kez yendin; ulema arasında konuşuluyor:"),
      firstWin: _t("Satrançta hocanı ilk kez yendin. Sakalını sıvazladı."),
      winText: _t("Hoca şahını yatırıyor, sakalını sıvazlıyor: \"Mat. Bunu ben öğrettim ama sen buldun. Hocanın en büyük sevinci, yenilmektir.\""),
      drawText: _t("Hoca gülümsüyor: \"Berabere. Sabrın gelişiyor. Yarın atlarını daha erken çıkar.\""),
      loseText: _t("Hoca son hamleyi yapıp tahtayı sana çeviriyor: \"Mat. Şimdi bak: on hamle önce vezirini neden oraya sürdün? Bir dahakine sormadan önce düşün.\"\n\nHamleleri birlikte geri alıyorsunuz. Yenilgi zekâyı değil, sabrı büyütür."),
      resign: _t("Taşları toplarken hoca elini tutuyor: \"Pes etmek kolay. Ama kaybedeceğin oyunu da sonuna kadar oyna; asıl ders oradadır.\"") });
  }
});
// ---------- Baban: ilk gün ikindide bahçede. Yarın yola çıkacağını bilmiyorsun.
const babaHere = () => placeNow("baba") === "bahce" && availableNow("baba") && !fatherAway();
const babaGame = (sc, kind) => async () => {
  const chess = kind === "satranc";
  const res = chess
    ? await playChess({ opp: "baba", oppName: _t("Şehzade Selim"), level: 2, lines: { start: _t("Gel bakalım, aslanım. Beyazlar senin; ama baban kolay yenilmez."), took: _t("Ha! Babanın atını aldın demek."), check: _t("Şah! Kaç bakalım, oğlum.") } })
    : await playMangala({ opp: "baba", oppName: _t("Şehzade Selim"), level: 2, lines: { start: _t("Senin yaşındayken lalamla oynardım. O hep yenerdi. Haydi bakalım."), took: [_t("Aferin! Gözün açık."), _t("Vay, babanı soydun!")], mine: _t("Bunlar babanın."), again: _t("Bir daha bana, oğlum!") } });
  await afterGame(sc, res, { oppName: _t("Baban"), flag: "baba_oyun", busy: chess ? _t("Babanla satranç oynuyorsun") : _t("Babanla mangala oynuyorsun"), who: "baba",
    win: { zeka: .6, cesaret: .3 }, draw: { zeka: .4, sosyal: .2 }, lose: { sabir: .5, sosyal: .2 },
    extra: r => {
      addCounter("baba_oyun_bitti");
      if (r.resigned) { changeRel("baba", "saygi", -3); addCounter("baba_oyun_bitti"); return; }
      if (r.win) { addCounter("baba_oyun_bitti"); changeRel("baba", "saygi", 4); changeRel("baba", "guven", 2); addItibar(1); }
      else changeRel("baba", "sevgi", 3);
      journal(r.win ? _t("İkindide bahçede babanı yendin. \"Murad beni hiç yenemedi,\" dedi.") : _t("İkindide bahçede babanla oynadın. Yenildin ama baban uzun zamandır ilk kez bu kadar güldü."), "olay", ["aile"]);
    },
    fame: "", firstWin: _t("Babanı ilk kez yendin."),
    winText: _t("Baban taşlara bakıp uzun uzun gülüyor, sonra omzuna vuruyor: \"Murad beni hiç yenemedi, biliyor musun?\" Bir an susuyor; gözü uzaklara, İstanbul yoluna gidiyor. \"Aklını sakla, oğlum. Bir gün lazım olacak.\""),
    drawText: _t("Baban taşları karıştırıyor: \"Berabere. Ne sen bana boyun eğdin, ne ben sana. Kardeşler de böyle olmalı.\""),
    loseText: chess ? _t("Baban şahını köşeye sıkıştırıp arkasına yaslanıyor; yüzü gülüyor: \"Mat, aslanım! Acele ettin. Acele etmeyi bırakınca beni yeneceksin.\" Musahipleri alkışlıyor.")
      : _t("Baban son taşı koyup arkasına yaslanıyor; yüzü gülüyor: \"Yenildin ama iyi direndin. Bir gün bu bahçede beni yeneceksin.\" Musahipleri alkışlıyor."),
    resign: _t("Taşları bırakıyorsun. Babanın yüzü soğuyor: \"Selim'in oğlu pes etmez. Bir daha oynarsan sonuna kadar oyna.\"") });
};
sceneExtras.push((sc, place) => {
  if (place !== "bahce" || !babaHere() || counter("baba_oyun_bitti") >= 2) return null;
  const again = counter("baba_oyun_bitti") === 1;   // yenildiysen bir el daha: baban rövanşı sever
  return { text: again ? _t("★ Babanla bir el daha oyna") : _t("★ Babanla oyna"), main: true, reason: _t("Babanın böyle boş bir ikindisi pek olmaz."), fn: () => {
    sc.speaker = "baba"; sc.lastSocial = true;   // çağıran babandır: resimde önde o durur, sözü baloncukta çıkar
    sc.setText(again ? _t("Baban taşları yeniden diziyor: \"Rövanş mı istiyorsun? Bir el daha; ama bu son, aslanım. Bu ikindi bir daha kolay bulunmaz.\"") : _t("Baban gölgeliğin altından, musahiplerinin arasından sana el ediyor: \"Gel, aslanım. Satranç mı, mangala mı?\"")); 
    sc.setChoices([{ text: _t("Satranç"), fn: babaGame(sc, "satranc"), main: true }, { text: _t("Mangala"), fn: babaGame(sc, "mangala") }, { text: _t("Geri"), fn: () => { sc.speaker = null; sc.menu(); }, small: true }]);
  } };
});
(hooks.dailyMore = hooks.dailyMore || []).push(
  () => !fatherAway() && counter("baba_oyun_bitti") < 2 && _mod() < 1050 ? { id: "babaoyun", title: _t("Babanla bahçede oyun"), place: "bahce", from: 960, to: 1050 } : null,
  () => !flag("satranc_h") && _mod() < 1080 ? { id: "hocasatranc", title: _t("Hocanla satranç"), place: "kutuphane", from: 930, to: 1080 } : null);
function abdiExtra(sc, place, inMenu) {
  if (place === "kutuphane" && isBetween(780, 1050)) {
    if (hocaHere() && !inMenu) return null;   // hoca da buradaysa "♟ Satranç oyna" altında
    if (flag("satranc_i")) return { text: _t("Abdi Efendi ile satranç"), disabled: true, reason: _t("\"Satranç da kitap gibi, şehzadem: her gün bir sayfa.\"") };
    const lvl = counter("satranc_i_galip") >= 2 ? 2 : 1;
    return { text: _t("Abdi Efendi ile satranç oyna"), gun: "satranc", fn: async () => {
      const res = await playChess({ opp: "abdi", oppName: _t("Abdi Efendi"), level: lvl, lines: { start: _t("Ceviz tahtayı Halep'ten getirttim, şehzadem. Beyazlar sizin."), took: _t("Hmm… bunu görmemişim."), check: _t("Şah, şehzadem!") } });
      await afterGame(sc, res, { flag: "satranc_i", busy: _t("Satranç tahtasının başındasın"), who: "abdi",
        win: { zeka: .8, sabir: .3 }, draw: { zeka: .5, sabir: .2 }, lose: { sabir: .4 },
        fame: _t("Sarayda Abdi Efendi'yi satrançta yenen şehzade konuşuluyor:"),
        firstWin: _t("Satrançta Abdi Efendi'yi ilk kez yendin."),
        winText: _t("Abdi Efendi şahını yavaşça yatırıyor ve gözlüğünü çıkarıp siliyor: \"Mat. Hocanıza söyleyeyim, şehzadem; aklınız keskinleşmiş.\""),
        drawText: _t("Tahtada iki şah yalnız kalıyor. Abdi Efendi gülümsüyor: \"Barış da bir zaferdir. Hele ki bir şehzade için.\""),
        loseText: _t("Abdi Efendi vezirini son kareye sürüyor: \"Mat. Ama bakın, şu hamlenizde beni çok terlettiniz. Yarın yine gelin.\""),
        resign: _t("Taşları topluyorsun. Abdi Efendi bir şey demiyor; yalnızca şahını kutuya özenle yerleştiriyor: \"Pes etmeyi bilmek de bir hünerdir. Ama her gün değil.\"") });
    } };
  }
  if (place === "bahce" && isBetween(600, 1080)) {
    if (!availableNow("bostanci")) return { text: _t("Yusuf Usta ile mangala"), disabled: true, reason: hooks.yokNeden("bostanci") };
    if (flag("mangala_i")) return { text: _t("Yusuf Usta ile mangala"), disabled: true, reason: _t("Yusuf Usta: \"Bir oyun yeter, şehzadem; güller beni bekler.\"") };
    return { text: _t("Yusuf Usta ile mangala oyna"), gun: "mangala", fn: async () => {
      meet("bostanci");
      const res = await playMangala({ opp: "bostanci", oppName: _t("Yusuf Usta"), level: counter("mangala_i_galip") >= 2 ? 2 : 1 });
      await afterGame(sc, res, { oppName: _t("Yusuf Usta"), flag: "mangala_i", busy: _t("Mangala taşlarını sayıyorsun"), who: "bostanci",
        win: { zeka: .5, gozlem: .3 }, draw: { zeka: .3, gozlem: .2 }, lose: { sabir: .4, gozlem: .1 },
        fame: _t("Bahçıvanlar şehzadenin mangalada ustalarını yendiğini anlatıyor:"),
        firstWin: _t("Mangalada Yusuf Usta'yı ilk kez yendin."),
        winText: _t("Yusuf Usta hazinesindeki taşları sayıp başını kaşıyor: \"Yenildim, şehzadem. Dedem görse 'taşı sayan değil, kuyuyu gören kazanır' derdi. Siz kuyuyu gördünüz.\""),
        drawText: _t("Taşlar eşit. Yusuf Usta gülüyor: \"Ne siz bana borçlu, ne ben size.\""),
        loseText: _t("Yusuf Usta son taşı hazinesine bırakıyor: \"Kusura bakmayın, şehzadem. Taş eli olan kazanır; sizin eliniz kalemde, benimki toprakta.\""),
        resign: _t("Taşları kuyulara geri dolduruyorsun. Yusuf Usta bir şey demiyor, ama bıyık altından gülüyor.") });
    } };
  }
  return null;
}
sceneExtras.push((sc, place) => abdiExtra(sc, place));
