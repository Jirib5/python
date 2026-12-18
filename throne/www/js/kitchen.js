// Saray mutfağı: öğünler (kısa süreli güç verir), Hüseyin Usta'dan tarif öğrenme (sıralama bulmacası),
// bildiğin yemeği pişirip hediye etme, Ramazan'da iftar sofrası.
import { _t, isEN } from "./i18n.js";
import { S, hooks, mod, dayIndex, isBetween, journal, flag, setFlag, addCounter } from "./state.js";
import { growTrait, minuteListeners } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { pay, akce, has, take } from "./shop.js";
import { holy } from "./calendar.js";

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

// ---------- tarifler: Hüseyin Usta öğretir; adımlar doğru sırayla yapılmalı
export const RECIPES = [
  { id: "mercimek", dish: "y_corba", name: _t("Mercimek çorbası"), cost: 6, learnCost: 10,
    steps: [_t("Soğanı tereyağında kavur"), _t("Yıkanmış mercimeği ekle"), _t("Suyu koy, kısık ateşte kaynat"), _t("Ezip kimyon ve nane serp")] },
  { id: "borek", dish: "y_borek", name: _t("Su böreği"), cost: 10, learnCost: 16,
    steps: [_t("Hamuru yoğurup dinlendir"), _t("Yufkaları ince aç"), _t("Kaynar suda haşla, soğuk suya al"), _t("Peynirle kat kat dizip fırına ver")] },
  { id: "tandir", dish: "y_tandir", name: _t("Kuzu tandır"), cost: 18, learnCost: 25,
    steps: [_t("Kuzuyu tuzla ve kekikle ov"), _t("Tandırı odunla iyice kızdır"), _t("Eti çengele asıp tandırı kapat"), _t("Sabaha kadar kendi yağında pişir")] },
  { id: "baklava", dish: "y_baklava", name: _t("Baklava"), cost: 14, learnCost: 22,
    steps: [_t("Şerbeti kaynatıp soğumaya bırak"), _t("Yufkaları tereyağıyla kat kat diz"), _t("Fıstığı serp, baklava diliminde kes"), _t("Fırından çıkınca soğuk şerbeti dök")] },
  { id: "zerde", dish: "y_zerde", name: _t("Zerde"), cost: 10, learnCost: 18, need: "safran",
    steps: [_t("Pirinci yıkayıp suda haşla"), _t("Safranı ılık suda beklet, ekle"), _t("Balı katıp nişastayla koyulaştır"), _t("Kâselere dök, nar ve fıstıkla süsle")] },
];
const recipes = () => (S.w.recipes ||= {});
export const knowsRecipe = id => !!recipes()[id];

function shuffled(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } if (b.every((x, i) => x === a[i])) b.push(b.shift()); return b; }

sceneExtras.push((sc, place) => {
  if (place !== "mutfak" || !isBetween(300, 1260)) return null;
  const out = [];
  // öğün
  const ate = flag("mutfak_ogun"), now = mod(), menu = MEALS.filter(x => now >= x.from && now < x.to);
  out.push({
    text: _t("Bir öğün ye"), disabled: ate || fasting() || !menu.length,
    reason: ate ? _t("Bugün mutfakta öğününü yedin. \"Fazlası mideyi yorar, şehzadem.\"") : fasting() ? _t("Ramazan: oruçlusun. İftar akşam sofrasında.") : !menu.length ? _t("Şu vakit ocaklar boş.") : _t("Her yemek başka bir güç verir."),
    fn: () => mealMenu(sc, menu),
  });
  // tarif öğren
  const left = RECIPES.filter(r => !knowsRecipe(r.id));
  if (left.length) out.push({
    text: _t("Hüseyin Usta'dan bir tarif öğren (45 dk)"), disabled: flag("mutfak_tarif"),
    reason: flag("mutfak_tarif") ? _t("Hüseyin Usta bugün bir tarif öğretti; ikincisine kazanlar müsait değil.") : _t("Malzemenin parasını sen verirsin. Adımları doğru sırayla yaparsan tarif senindir."),
    fn: () => learnMenu(sc, left),
  });
  // pişir
  const known = RECIPES.filter(r => knowsRecipe(r.id));
  if (known.length) out.push({
    text: _t("Bildiğin bir yemeği pişir (40 dk)"), disabled: flag("mutfak_pisir"),
    reason: flag("mutfak_pisir") ? _t("Bugün bir kez pişirdin.") : _t("Pişirdiğin yemek heybene girer; birine hediye edebilirsin."),
    fn: () => cookMenu(sc, known),
  });
  return out;
});

function mealMenu(sc, menu) {
  sc.setText(_t("Hüseyin Usta önlüğünü siliyor: \"Ne arzu edersiniz, şehzadem? Şu vakit ocakta bunlar var.\""));
  sc.setChoices([...menu.map(x => ({ text: x.name, reason: x.note, fn: () => eat(sc, x) })), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
function eat(sc, x) {
  setFlag("mutfak_ogun"); addCounter("ogun_" + x.id);
  const tr = x.fx(), gains = {};
  for (const id in tr) gains[id] = growTrait(id, tr[id]);
  journal(_t("Mutfakta yedin: ") + x.name + ".", "beden", ["mutfak"]);
  hooks.sound("coin");
  sc.after(x.say + "\n\n" + _t("Durum: ") + x.note, { gains, efficiency: 1, rep: 1 });
}

function learnMenu(sc, left) {
  sc.setText(_t("Hüseyin Usta kepçesini bırakıyor: \"Hangi yemeği öğrenmek istersiniz? Malzemesini kilerden çıkarırız; bedelini siz verirsiniz.\""));
  sc.setChoices([...left.map(r => {
    const needIt = r.need && !has(r.need), poor = akce() < r.learnCost;
    return { text: r.name + " (" + r.learnCost + _t(" akçe)"), disabled: needIt || poor,
      reason: needIt ? _t("Safran gerekir: Hacı Ömer'in sandıklarında bulunur.") : poor ? r.learnCost + _t(" akçen yok.") : r.steps.length + _t(" adım"),
      fn: () => learn(sc, r) };
  }), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
async function learn(sc, r) {
  if (!pay(r.learnCost)) return sc.menu();
  if (r.need) take(r.need);
  setFlag("mutfak_tarif");
  // ilk adımı usta kendisi yapar, gösterir; ikinci adımdan sonrası şehzadede
  // başka tariflerden iki yanlış adım da tezgâhta durur: son adımda bile seçim kalır
  const decoys = shuffled(RECIPES.filter(x => x.id !== r.id).flatMap(x => x.steps.slice(1))).slice(0, 2);
  const order = [r.steps[0]], mix = shuffled([...r.steps.slice(1), ...decoys]);
  const ask = () => {
    const i = order.length;
    sc.setText(_t("Malzemeler tezgâhta: ") + r.name + (i === 1 ? _t(". Hüseyin Usta kepçeyi alıp ilk işi kendisi yapıyor: \"Bakın, şehzadem, böyle başlanır. Gerisi sizde.\"\n\n") : _t(". Hüseyin Usta kollarını kavuşturmuş, izliyor: \"Buyurun şehzadem, sıra sizde.\"\n\n")) +
      (order.length ? order.map((s, k) => (k + 1) + ". " + s + (k === 0 ? _t(" (Usta yaptı)") : "")).join("\n") + "\n\n" : "") + (isEN ? "Step " + (i + 1) + ": what comes next?" : (i + 1) + _t(". adım: şimdi ne yapılır?")));
    sc.setChoices(mix.filter(s => !order.includes(s)).map(s => ({ text: s, fn: () => stepPick(s) })));
  };
  const stepPick = async s => {
    const i = order.length;
    if (s !== r.steps[i]) {
      const res = await sc.run({ title: r.name + _t(" pişiriyorsun"), minutes: 30, kind: "zihinsel", mental: 3, physical: 2, traits: { sabir: .2 }, rep: "mutfak" });
      journal(r.name + _t(" tarifinde sırayı şaşırdın; malzeme ziyan oldu."), "olay", ["mutfak"]);
      return sc.after(_t("Yarım saat sonra Hüseyin Usta kapağı kaldırıp tencereye bakıyor, başını sallıyor: \"Olmamış, şehzadem. ") + _t("Önce \"") + r.steps[i] + _t("\" gerekirdi.\" Tencerenin dibi tutmuş; malzeme ziyan oldu.\n\nUsta gülüyor: \"Aşçılık sabır işidir. Yarın yine deneriz.\""), res);
    }
    order.push(s);
    if (order.length < r.steps.length) return ask();
    const res = await sc.run({ title: r.name + _t(" pişiriyorsun"), minutes: 45, kind: "zihinsel", mental: 2, physical: 3, traits: { sabir: .35, gozlem: .25 }, rep: "mutfak" });
    recipes()[r.id] = 1; S.w.inv[r.dish] = (S.w.inv[r.dish] || 0) + 1; addCounter("tarif");
    journal(_t("Hüseyin Usta'dan tarif öğrendin: ") + r.name + ".", "bilgi", ["mutfak"]);
    sc.after(_t("Hüseyin Usta kaşığı daldırıp tadına bakıyor, gözlerini kapatıyor: \"Maşallah! Sarayın aşçıbaşısı olacakmışsınız, şehzadem.\"\n\nTarifi öğrendin: ") + r.name + _t(". Bir kap heybene girdi; birine hediye edebilirsin. Artık her gün mutfakta pişirebilirsin."), res);
  };
  ask();
}
function cookMenu(sc, known) {
  sc.setText(_t("Hangi yemeği pişireceksin? Malzemenin bedeli kilere ödenir."));
  sc.setChoices([...known.map(r => {
    const needIt = r.need && !has(r.need), poor = akce() < r.cost;
    return { text: r.name + " (" + r.cost + _t(" akçe)"), disabled: needIt || poor, reason: needIt ? _t("Safran gerekir: Hacı Ömer'in sandıklarında bulunur.") : poor ? r.cost + _t(" akçen yok.") : "", fn: () => cook(sc, r) };
  }), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
async function cook(sc, r) {
  if (!pay(r.cost)) return sc.menu();
  if (r.need) take(r.need);
  setFlag("mutfak_pisir");
  const res = await sc.run({ title: r.name + _t(" pişiriyorsun"), minutes: 40, kind: "zihinsel", mental: 2, physical: 2, traits: { sabir: .2 }, rep: "mutfak" });
  S.w.inv[r.dish] = (S.w.inv[r.dish] || 0) + 1;
  journal(_t("Mutfakta pişirdin: ") + r.name + ".", "olay", ["mutfak"]);
  sc.after(r.name + _t(" hazır. Bir kaba koyup üstünü örtüyorsun; heybene girdi. Kime götüreceksin?"), res);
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
