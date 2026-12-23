// Saray mutfağı: öğünler (kısa süreli güç verir), Hüseyin Usta'dan elinle yaparak tarif öğrenme,
// bildiğin yemeği pişirip hediye etme, Ramazan'da iftar sofrası.
import { _t } from "./i18n.js";
import { S, hooks, mod, dayIndex, isBetween, journal, flag, setFlag, addCounter } from "./state.js";
import { growTrait, minuteListeners } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { has, take, ITEMS } from "./shop.js";
import { holy } from "./calendar.js";
import { ocakAc } from "./pisir.js";

const fasting = () => { const h = holy(); return !!h && h.id === "ramazan" && isBetween(330, 1110); };

// ---------- öğünler: günde bir öğün; vakte göre menü
export const MEALS = [
  { id: "corba", from: 360, to: 660, name: _t("Tarhana çorbası ve sıcak somun"), say: _t("Kazandan yeni inmiş, üstüne kızgın tereyağı gezdirilmiş tarhana. İçin ısınıyor."),
    fx: () => { S.p.physical = Math.max(0, S.p.physical - 15); return { dayaniklilik: .2 }; }, note: _t("Beden yorgunluğu −15") },
  { id: "kebap", from: 660, to: 960, name: _t("Şiş kebap ve pirinç pilavı"), say: _t("Kuzu şiş közde cızırdıyor; yanında tane tane pilav. Kolların güç doluyor."),
    fx: () => { S.w.buff = { kind: "bedensel", mul: 1.1, until: S.t + 300, once: true, name: _t("Kebap") }; return { kuvvet: .15 }; }, note: _t("Bir sonraki bedensel işte kazanç +%10") },
  { id: "tatli", from: 600, to: 1140, name: _t("Bir dilim baklava"), say: _t("Kırk kat yufka, Antep fıstığı, şerbet. Aşçılar senin yüzündeki gülümsemeye gülüyor."),
    fx: () => { S.p.mental = Math.max(0, S.p.mental - 5); S.w.buff = { kind: "sosyal", mul: 1.05, until: S.t + 180, name: _t("Baklava") }; return { sosyal: .15 }; }, note: _t("Zihin yorgunluğu −5 · 3 saat sohbetlerde kazanç +%5") },
  { id: "serbet", from: 360, to: 1260, name: _t("Bir kâse gül şerbeti"), say: _t("Karla soğutulmuş gül şerbeti. Kafan berraklaşıyor; satırlar daha kolay okunacak gibi."),
    fx: () => { S.w.buff = { kind: "zihinsel", mul: 1.1, until: S.t + 180, name: _t("Şerbet") }; return { zeka: .1 }; }, note: _t("3 saat okuma ve derste kazanç +%10") },
];

// ---------- tarifler: Hüseyin Usta öğretir; adımların hareketleri pisir.js içinde (ADIM)
const st = t => ({ t });
export const RECIPES = [
  { id: "mercimek", dish: "y_corba", name: _t("Mercimek çorbası"), where: _t("tencere"), whereTo: _t("tencereye"), cost: 6,
    steps: [st(_t("Soğanı tereyağında kavur")),
      st(_t("Yıkanmış mercimeği ekle")),
      st(_t("Suyu koy, kısık ateşte kaynat")),
      st(_t("Pişen mercimeği ezip süzgeçten geçir")),
      st(_t("Kimyon, nane serp; üstüne kızgın yağ gezdir"))] },
  { id: "borek", dish: "y_borek", name: _t("Su böreği"), where: _t("fırın"), whereTo: _t("fırına"), cost: 10,
    steps: [st(_t("Hamuru yumurtayla yoğurup dinlendir")),
      st(_t("Yufkaları oklavayla ince aç")),
      st(_t("Yufkaları kaynar suda haşla, soğuk suya al")),
      st(_t("Tepsiye yağlı yufka ve peyniri kat kat diz")),
      st(_t("Fırında üstü kızarana dek pişir"))] },
  { id: "tandir", dish: "y_tandir", name: _t("Kuzu tandır"), where: _t("tandır"), whereTo: _t("tandıra"), cost: 18,
    steps: [st(_t("Kuzuyu tuz ve kekikle ov")),
      st(_t("Tandırı odunla iyice kızdır")),
      st(_t("Dibe yağ tavası koy, közü kenara çek")),
      st(_t("Eti çengele asıp tandırın ağzını hamurla kapat")),
      st(_t("Sabaha kadar kendi yağında pişir"))] },
  { id: "baklava", dish: "y_baklava", name: _t("Baklava"), where: _t("fırın"), whereTo: _t("fırına"), cost: 14,
    steps: [st(_t("Hamuru yoğurup yufkaları incecik aç")),
      st(_t("Tepsiye her katı tereyağıyla yağlayıp diz")),
      st(_t("Ortasına bol Antep fıstığı serp")),
      st(_t("Üst katları dizip baklava diliminde kes")),
      st(_t("Fırında altın rengi olana dek pişir")),
      st(_t("Sıcak baklavaya soğuk şerbeti dök"))] },
  { id: "zerde", dish: "y_zerde", name: _t("Zerde"), where: _t("kazan"), whereTo: _t("kazana"), cost: 10, need: "safran",
    steps: [st(_t("Pirinci yıkayıp bol suda haşla")),
      st(_t("Safranı ılık suda bekletip ekle")),
      st(_t("Balı ve şekeri katıp kaynat")),
      st(_t("Nişastayla koyulaştır")),
      st(_t("Kâselere dök, nar ve fıstıkla süsle"))] },
  { id: "pilav", dish: "y_pilav", name: _t("Etli pilav"), where: _t("tencere"), whereTo: _t("tencereye"), cost: 12,
    steps: [st(_t("Pirinci ılık tuzlu suda bekletip süz")),
      st(_t("Kuşbaşı kuzuyu tereyağında kavur")),
      st(_t("Pirinci ekleyip şeffaflaşana dek çevir")),
      st(_t("Sıcak et suyunu koy, suyunu çekene dek pişir")),
      st(_t("Ocaktan alıp üstüne bez örterek demlendir"))] },
  { id: "keskek", dish: "y_keskek", name: _t("Keşkek"), where: _t("kazan"), whereTo: _t("kazana"), cost: 12,
    steps: [st(_t("Aşurelik buğdayı bir gece suda beklet")),
      st(_t("Buğdayı ve kuzuyu kazanda saatlerce kaynat")),
      st(_t("Kemikleri ayıklayıp eti didikle")),
      st(_t("Tokmakla uzun uzun döv")),
      st(_t("Üstüne kızgın tereyağı ve kimyon gezdir"))] },
  { id: "sarma", dish: "y_sarma", name: _t("Yaprak sarması"), where: _t("tencere"), whereTo: _t("tencereye"), cost: 10,
    steps: [st(_t("Asma yapraklarını haşlayıp saplarını ayıkla")),
      st(_t("Pirinci soğan, kuş üzümü ve fıstıkla zeytinyağında kavur")),
      st(_t("Harcı yaprağa koyup parmak inceliğinde sar")),
      st(_t("Tencereye sıkı diz, üstüne bir tabak kapat")),
      st(_t("Az suyla kısık ateşte pişir, soğuk sun"))] },
];
const recipes = () => (S.w.recipes ||= {});
export const knowsRecipe = id => !!recipes()[id];


sceneExtras.push((sc, place) => {
  if (place !== "mutfak" || !isBetween(300, 1260)) return null;
  const out = [];
  // öğün
  const ate = flag("mutfak_ogun"), now = mod(), menu = MEALS.filter(x => now >= x.from && now < x.to);
  out.push({
    text: _t("Bir öğün ye"), disabled: ate || fasting() || !menu.length,
    reason: ate ? _t("Bugün yedin. \"Fazlası mideyi yorar, şehzadem.\"") : fasting() ? _t("Ramazan: oruçlusun. İftar akşam sofrasında.") : !menu.length ? _t("Şu vakit ocaklar boş.") : _t("Her yemek başka bir güç verir."),
    fn: () => mealMenu(sc, menu),
  });
  // tarif öğren
  const left = RECIPES.filter(r => !knowsRecipe(r.id));
  if (left.length) out.push({
    text: _t("Hüseyin Usta'dan bir tarif öğren (45 dk)"), disabled: flag("mutfak_tarif"),
    reason: flag("mutfak_tarif") ? _t("Bugün bir tarif öğrendin. İkincisi yarına.") : _t("Ocağın başına sen geçersin."),
    fn: () => learnMenu(sc, left),
  });
  // pişir
  const known = RECIPES.filter(r => knowsRecipe(r.id));
  if (known.length) out.push({
    text: _t("Bildiğin bir yemeği pişir (40 dk)"), disabled: flag("mutfak_pisir"),
    reason: flag("mutfak_pisir") ? _t("Bugün bir kez pişirdin.") : _t("Pişirdiğin heybene girer; hediye edebilirsin."),
    fn: () => cookMenu(sc, known),
  });
  return out;
});

// Usta konuşurken önde o durur (oyunun her yerinde sözü söyleyen resimde görünür); Vazgeç deyince geri çekilir.
const ustaKonus = (sc, soz) => { sc.speaker = "asci"; sc.lastSocial = true; sc.setText(soz); };
const geri = sc => () => { sc.speaker = null; sc.menu(); };
function mealMenu(sc, menu) {
  ustaKonus(sc, _t("Hüseyin Usta önlüğünü siliyor: \"Ne arzu edersiniz, şehzadem? Şu vakit ocakta bunlar var.\""));
  sc.setChoices([...menu.map(x => ({ text: x.name, reason: x.note, fn: () => spiceMenu(sc, x) })), { text: _t("Vazgeç"), small: true, fn: geri(sc) }]);
}
// Çarşıdan aldığın baharat heybedeyse yemeğe katabilirsin: yemeğin gücüne baharatın gücü eklenir.
function spiceMenu(sc, x) {
  const sp = ITEMS.filter(i => i.buff && has(i.id));
  if (!sp.length) return eat(sc, x);
  ustaKonus(sc, _t("Usta tabağı önüne koyuyor: \"Heybenizde çarşıdan baharat var, şehzadem. Katalım mı?\""));
  sc.setChoices([...sp.map(i => ({ text: _t("Kat: ") + i.name, reason: i.info, fn: () => eat(sc, x, i) })), { text: _t("Baharatsız ye"), small: true, fn: () => eat(sc, x) }]);
}
function eat(sc, x, spice) {
  setFlag("mutfak_ogun"); addCounter("ogun_" + x.id);
  const tr = x.fx(), gains = {};
  for (const id in tr) gains[id] = growTrait(id, tr[id]);
  journal(_t("Mutfakta yedin: ") + x.name + ".", "beden", ["mutfak"]);
  hooks.sound("coin");
  let extra = "";
  if (spice && take(spice.id)) {
    // baharat yemeğin verdiği gücün üstüne biner (aynı türdense çarpılır)
    const b = spice.buff, cur = S.w.buff && S.w.buff.until > S.t ? S.w.buff : null;
    const mul = cur && (cur.kind === b.kind || b.kind === "hepsi") ? +(cur.mul * b.mul).toFixed(3) : b.mul;
    S.w.buff = { kind: cur && cur.kind !== b.kind && b.kind !== "hepsi" ? b.kind : (cur ? cur.kind : b.kind), mul, until: S.t + b.h * 60, name: x.name + " + " + spice.name };
    extra = "\n\n" + spice.name + _t(" kattın: ") + spice.info;
  }
  sc.after(x.say + "\n\n" + _t("Durum: ") + x.note + extra, { gains, efficiency: 1, rep: 1 });
}

function learnMenu(sc, left) {
  ustaKonus(sc, _t("Hüseyin Usta kepçesini bırakıyor: \"Hangi yemeği öğrenmek istersiniz? Malzemesini kilerden çıkarırız, şehzadem.\""));
  sc.setChoices([...left.map(r => {
    const needIt = r.need && !has(r.need);
    return { text: r.name, disabled: needIt,
      reason: needIt ? _t("Safran gerekir: Hacı Ömer'in sandıklarında bulunur.") : r.steps.length + _t(" adım") + " · " + r.where,
      fn: () => learn(sc, r) };
  }), { text: _t("Vazgeç"), small: true, fn: geri(sc) }]);
}
// Öğrenmek okumak değil yapmaktır: her adımı ocak başında kendi elinle yaparsın (pisir.js). Yarıda bırakırsan gün yanmaz.
async function learn(sc, r) {
  const o = await ocakAc(r); if (!o) return geri(sc)();
  if (r.need) take(r.need);
  setFlag("mutfak_tarif"); const n = o.yildiz === 3 ? 2 : 1;
  const res = await sc.run({ title: _t`${r.name} pişiriyorsun`, minutes: 45, kind: "zihinsel", mental: 2, physical: 3, traits: { sabir: .2 + o.yildiz * .08, gozlem: .1 + o.yildiz * .07 }, rep: "mutfak", hemen: true, live: false });
  recipes()[r.id] = 1; S.w.inv[r.dish] = (S.w.inv[r.dish] || 0) + n; addCounter("tarif");
  journal(_t("Hüseyin Usta'dan tarif öğrendin: ") + r.name + ".", "bilgi", ["mutfak"]);
  sc.after([_t("Hüseyin Usta: \"Ocağa alışırsınız, şehzadem. Yine de yenir.\""), _t("Hüseyin Usta kaşığı yalıyor: \"Eliniz yatkın, şehzadem.\""), _t("Hüseyin Usta gözlerini kapatıyor: \"Maşallah! Bunu ben bile böyle yapamam.\"")][o.yildiz - 1] + "\n\n" + r.name + (n > 1 ? _t(": iki kap heybende.") : _t(": bir kap heybende.")), res);
}
function cookMenu(sc, known) {
  sc.setText(_t("Hangi yemeği pişireceksin? Kilerci istediğin malzemeyi çıkarıyor."));
  sc.setChoices([...known.map(r => {
    const needIt = r.need && !has(r.need);
    return { text: r.name, disabled: needIt, reason: needIt ? _t("Safran gerekir: Hacı Ömer'in sandıklarında bulunur.") : "", fn: () => cook(sc, r) };
  }), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
async function cook(sc, r) {
  const o = await ocakAc(r, { kisa: true }); if (!o) return sc.menu();
  if (r.need) take(r.need);
  setFlag("mutfak_pisir");
  const ing = ITEMS.find(i => i.ing === r.id && has(i.id));
  if (ing) take(ing.id);
  const res = await sc.run({ title: _t`${r.name} pişiriyorsun`, minutes: 40, kind: "zihinsel", mental: 2, physical: 2, traits: { sabir: .1 + o.yildiz * .05 }, rep: "mutfak", hemen: true, live: false });
  const n = ing ? 2 : 1;
  S.w.inv[r.dish] = (S.w.inv[r.dish] || 0) + n;
  journal(_t("Mutfakta pişirdin: ") + r.name + ".", "olay", ["mutfak"]);
  sc.after(r.name + (ing ? _t(" hazır. Çarşıdan aldığın ") + ing.name + _t(" sayesinde iki kap çıktı; ikisi de heybende.") : _t(" hazır. Bir kaba koyup üstünü örtüyorsun; heybene girdi. Kime götüreceksin?")), res);
}

// ---------- Ramazan: akşam sofrası iftar sofrasıdır; oruç sabrı büyütür
minuteListeners.push(m => {
  if (m !== 1215) return;
  const h = holy();
  if (!h || h.id !== "ramazan" || S.w.dinner !== "katildi") return;
  const c = S.w.counters; if (c.iftar_gun === dayIndex()) return;
  c.iftar_gun = dayIndex(); c.iftar = (c.iftar || 0) + 1;
  growTrait("sabir", .4);
  hooks.toast(_t("İftar sofrası: hurma, zeytin, güllaç. Orucunu açtın; sabrın arttı."));
});
