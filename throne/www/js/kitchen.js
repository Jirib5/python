// Saray mutfağı: öğünler (kısa süreli güç verir), Hüseyin Usta'dan tarif öğrenme (sıralama bulmacası),
// bildiğin yemeği pişirip hediye etme, Ramazan'da iftar sofrası.
import { _t, isEN } from "./i18n.js";
import { S, hooks, mod, dayIndex, isBetween, journal, flag, setFlag, addCounter } from "./state.js";
import { growTrait, minuteListeners } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { has, take, ITEMS } from "./shop.js";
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

// ---------- tarifler: Hüseyin Usta öğretir.
// Her adımın "unutulursa ne olur" cümlesi (m) vardır; her yemeğin kendine has, akla yatkın ama yanlış iki adımı (wrong) tezgâhta durur.
// Şehzade sırayı sonuna kadar kendisi seçer; usta her seçime yüzüyle tepki verir; sonunda yemek ya olur ya da neden olmadığı söylenir.
const st = (t, m) => ({ t, m });
const bad = (t, b) => ({ t, b });
export const RECIPES = [
  { id: "mercimek", dish: "y_corba", name: _t("Mercimek çorbası"), where: _t("tencere"), whereTo: _t("tencereye"), cost: 6,
    steps: [st(_t("Soğanı tereyağında kavur"), _t("Soğanı kavurmadın: çorba kokusuz ve yavan oldu.")),
      st(_t("Yıkanmış mercimeği ekle"), _t("Mercimeği koymadın: tencerede soğanlı su kaldı.")),
      st(_t("Suyu koy, kısık ateşte kaynat"), _t("Su koymadın: mercimek tencerenin dibine yapışıp kömür oldu.")),
      st(_t("Pişen mercimeği ezip süzgeçten geçir"), _t("Ezmedin: çorba taneli kaldı; saray çorbası böyle olmaz.")),
      st(_t("Kimyon, nane serp; üstüne kızgın yağ gezdir"), _t("Son yağı ve naneyi unuttun: çorba soluk ve tatsız kaldı."))],
    wrong: [bad(_t("Mercimeği şerbete yatır"), _t("Mercimeği şerbete yatırdın: çorba şekerli bir bulamaç oldu.")),
      bad(_t("Tencereyi kapatıp fırına sür"), _t("Çorbayı fırına sürdün: kaynayacağına üstü kabuk bağladı."))] },
  { id: "borek", dish: "y_borek", name: _t("Su böreği"), where: _t("fırın"), whereTo: _t("fırına"), cost: 10,
    steps: [st(_t("Hamuru yumurtayla yoğurup dinlendir"), _t("Hamuru dinlendirmedin: yufkalar açılırken yırtıldı.")),
      st(_t("Yufkaları oklavayla ince aç"), _t("Yufka açmadın: kalın hamur parçalarıyla börek olmaz.")),
      st(_t("Yufkaları kaynar suda haşla, soğuk suya al"), _t("Yufkaları haşlamadın: su böreği değil, kuru bir börek çıktı.")),
      st(_t("Tepsiye yağlı yufka ve peyniri kat kat diz"), _t("Peyniri koymadın: içi bomboş, kat kat hamur oldu.")),
      st(_t("Fırında üstü kızarana dek pişir"), _t("Fırına vermedin: yufkalar çiğ kaldı."))],
    wrong: [bad(_t("Yufkaları şerbete batır"), _t("Yufkaları şerbete batırdın: tuzlu peynirle şekerli hamur birbirine küstü.")),
      bad(_t("Peyniri kızgın yağda erit"), _t("Peyniri kızgın yağda eritip yaktın: börek acı bir koku saldı."))] },
  { id: "tandir", dish: "y_tandir", name: _t("Kuzu tandır"), where: _t("tandır"), whereTo: _t("tandıra"), cost: 18,
    steps: [st(_t("Kuzuyu tuz ve kekikle ov"), _t("Eti tuzlamadın: kuzu yavan kaldı.")),
      st(_t("Tandırı odunla iyice kızdır"), _t("Tandırı kızdırmadın: et pişmedi, içi kanlı kaldı.")),
      st(_t("Dibe yağ tavası koy, közü kenara çek"), _t("Yağ tavası koymadın: damlayan yağ közü alevlendirdi, etin dışı yandı.")),
      st(_t("Eti çengele asıp tandırın ağzını hamurla kapat"), _t("Tandırın ağzını kapatmadın: buhar kaçtı, et kurudu.")),
      st(_t("Sabaha kadar kendi yağında pişir"), _t("Sabırsızlanıp erken çıkardın: et kemikten ayrılmadı."))],
    wrong: [bad(_t("Eti tokmakla dövüp incelt"), _t("Eti dövüp incelttin: tandır değil, kurumuş bir et yaprağı çıktı.")),
      bad(_t("Eti kaynar suda haşla"), _t("Eti haşladın: bütün lezzet suya geçti, yavan bir haşlama oldu."))] },
  { id: "baklava", dish: "y_baklava", name: _t("Baklava"), where: _t("fırın"), whereTo: _t("fırına"), cost: 14,
    steps: [st(_t("Hamuru yoğurup yufkaları incecik aç"), _t("Yufka açmadın: kalın bir hamur tabakası oldu.")),
      st(_t("Tepsiye her katı tereyağıyla yağlayıp diz"), _t("Katları yağlamadın: yufkalar birbirine yapıştı, kıtır olmadı.")),
      st(_t("Ortasına bol Antep fıstığı serp"), _t("Fıstığı unuttun: şerbetli hamur oldu, baklava değil!")),
      st(_t("Üst katları dizip baklava diliminde kes"), _t("Baklava diliminde kesmedin: dümdüz bir hamur çıktı, dilim dilim olmadı.")),
      st(_t("Fırında altın rengi olana dek pişir"), _t("Fırına vermedin: çiğ hamurun üstüne şerbet döküldü.")),
      st(_t("Sıcak baklavaya soğuk şerbeti dök"), _t("Şerbeti dökmedin: kuru, kırılgan bir yufka yığını oldu."))],
    wrong: [bad(_t("Baklavayı tencerede kaynat"), _t("Baklavayı tencerede kaynattın: yufkalar lapa oldu. Baklava fırında pişer!")),
      bad(_t("Kaynar şerbeti sıcak baklavaya dök"), _t("Sıcak şerbeti sıcak baklavaya döktün: yufkalar sırılsıklam oldu. Biri sıcaksa öbürü soğuk olmalı."))] },
  { id: "zerde", dish: "y_zerde", name: _t("Zerde"), where: _t("kazan"), whereTo: _t("kazana"), cost: 10, need: "safran",
    steps: [st(_t("Pirinci yıkayıp bol suda haşla"), _t("Pirinci haşlamadın: kâsede çiğ taneler kaldı.")),
      st(_t("Safranı ılık suda bekletip ekle"), _t("Safransız zerde olmaz: bembeyaz, sulu bir sütlaç gibi kaldı.")),
      st(_t("Balı ve şekeri katıp kaynat"), _t("Şeker koymadın: tatsız, sarı bir lapa oldu.")),
      st(_t("Nişastayla koyulaştır"), _t("Koyulaştırmadın: zerde kâsede su gibi aktı.")),
      st(_t("Kâselere dök, nar ve fıstıkla süsle"), _t("Süslemeyi unuttun: tadı yerinde ama sofraya çıkacak gibi değil."))],
    wrong: [bad(_t("Pirinci tereyağında kavurup kekik serp"), _t("Pirinci kekikle kavurdun: tatlı yerine pilav kokulu bir şey oldu.")),
      bad(_t("Kâseleri tandıra sür"), _t("Kâseleri tandıra sürdün: zerde kaynayıp taştı, kâseler çatladı."))] },
  { id: "pilav", dish: "y_pilav", name: _t("Etli pilav"), where: _t("tencere"), whereTo: _t("tencereye"), cost: 12,
    steps: [st(_t("Pirinci ılık tuzlu suda bekletip süz"), _t("Pirinci bekletmedin: nişastası atılmadı, pilav lapa oldu.")),
      st(_t("Kuşbaşı kuzuyu tereyağında kavur"), _t("Eti kavurmadın: pilavda çiğ et parçaları kaldı.")),
      st(_t("Pirinci ekleyip şeffaflaşana dek çevir"), _t("Pirinci kavurmadın: taneler birbirine yapıştı.")),
      st(_t("Sıcak et suyunu koy, suyunu çekene dek pişir"), _t("Et suyu koymadın: pirinç dibe tuttu, yandı.")),
      st(_t("Ocaktan alıp üstüne bez örterek demlendir"), _t("Demlendirmedin: pilav tane tane olmadı, ortası diri kaldı."))],
    wrong: [bad(_t("Pirinci şerbetle kaynat"), _t("Pirinci şerbetle kaynattın: tuzlu kuzuyla şekerli pirinç olmadı.")),
      bad(_t("Pirinci tandırda çengele as"), _t("Pirinci çengele asmaya kalktın: taneler tandırın dibine döküldü."))] },
  { id: "keskek", dish: "y_keskek", name: _t("Keşkek"), where: _t("kazan"), whereTo: _t("kazana"), cost: 12,
    steps: [st(_t("Aşurelik buğdayı bir gece suda beklet"), _t("Buğdayı bekletmedin: taneler sabaha kadar pişmedi.")),
      st(_t("Buğdayı ve kuzuyu kazanda saatlerce kaynat"), _t("Kaynatmadın: buğday çiğ, et sert kaldı.")),
      st(_t("Kemikleri ayıklayıp eti didikle"), _t("Kemikleri ayıklamadın: misafirin dişi kemiğe dayandı.")),
      st(_t("Tokmakla uzun uzun döv"), _t("Dövmedin: keşkek değil, etli buğday çorbası oldu.")),
      st(_t("Üstüne kızgın tereyağı ve kimyon gezdir"), _t("Yağı gezdirmedin: keşkek kuru ve soluk kaldı."))],
    wrong: [bad(_t("Yufka açıp araya diz"), _t("Keşkeğe yufka dizdin: ortaya ne börek ne keşkek çıktı.")),
      bad(_t("Buğdayı tandırda kavur"), _t("Buğdayı tandırda kavurdun: taneler taş gibi sertleşti."))] },
  { id: "sarma", dish: "y_sarma", name: _t("Yaprak sarması"), where: _t("tencere"), whereTo: _t("tencereye"), cost: 10,
    steps: [st(_t("Asma yapraklarını haşlayıp saplarını ayıkla"), _t("Yaprakları haşlamadın: sararken çatır çatır yırtıldılar.")),
      st(_t("Pirinci soğan, kuş üzümü ve fıstıkla zeytinyağında kavur"), _t("İç harcı hazırlamadın: yapraklar bomboş sarıldı.")),
      st(_t("Harcı yaprağa koyup parmak inceliğinde sar"), _t("Sarmadın: tencerede yaprak ve pirinç ayrı ayrı yüzüyor.")),
      st(_t("Tencereye sıkı diz, üstüne bir tabak kapat"), _t("Üstüne tabak koymadın: sarmalar kaynarken açıldı.")),
      st(_t("Az suyla kısık ateşte pişir, soğuk sun"), _t("Pişirmedin: pirinç çiğ, yaprak sert kaldı."))],
    wrong: [bad(_t("Sarmaları tokmakla döv"), _t("Sarmaları dövdün: ezilip yeşil bir lapaya döndüler.")),
      bad(_t("Yaprakları şerbete batır"), _t("Yaprakları şerbete batırdın: ekşi yaprakla şeker birbirini tutmadı."))] },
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
    reason: flag("mutfak_tarif") ? _t("Hüseyin Usta bugün bir tarif öğretti; ikincisine kazanlar müsait değil.") : _t("Adımları sonuna kadar sen seçersin; usta her seçimine tepki verir. Bir kez ipucu isteyebilirsin."),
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
  sc.setChoices([...menu.map(x => ({ text: x.name, reason: x.note, fn: () => spiceMenu(sc, x) })), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
// Çarşıdan aldığın baharat heybedeyse yemeğe katabilirsin: yemeğin gücüne baharatın gücü eklenir.
function spiceMenu(sc, x) {
  const sp = ITEMS.filter(i => i.buff && has(i.id));
  if (!sp.length) return eat(sc, x);
  sc.setText(_t("Usta tabağı önüne koyuyor: \"Heybenizde çarşıdan baharat var, şehzadem. Katalım mı?\""));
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
  sc.setText(_t("Hüseyin Usta kepçesini bırakıyor: \"Hangi yemeği öğrenmek istersiniz? Malzemesini kilerden çıkarırız, şehzadem.\""));
  sc.setChoices([...left.map(r => {
    const needIt = r.need && !has(r.need);
    return { text: r.name, disabled: needIt,
      reason: needIt ? _t("Safran gerekir: Hacı Ömer'in sandıklarında bulunur.") : r.steps.length + _t(" adım") + " · " + r.where,
      fn: () => learn(sc, r) };
  }), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
async function learn(sc, r) {
  if (r.need) take(r.need);
  setFlag("mutfak_tarif");
  const N = r.steps.length, pool = shuffled([...r.steps.map(x => x.t), ...r.wrong.map(x => x.t)]);
  const order = [], said = [];
  let hint = 1;
  // Usta her seçime yüzüyle tepki verir: doğruysa başını sallar, vakitsizse kaşını kaldırır, yanlışsa yüzünü buruşturur.
  const NOD = [_t("Usta başını sallıyor: \"Hah, şöyle.\""), _t("Usta gülümsüyor: \"Aferin, el yatkın.\""), _t("Usta kepçeyi uzatıyor: \"Doğru, devam.\"")];
  const EARLY = [_t("Usta kaşını kaldırıyor: \"Şimdi mi? Peki, siz bilirsiniz…\""), _t("Usta bir şey diyecek oluyor, sonra susuyor.")];
  const WRONG = [_t("Usta yüzünü buruşturuyor: \"Bunu hiç görmedim, şehzadem…\""), _t("Usta elini alnına koyuyor: \"Ah, ah…\"")];
  const ask = () => {
    const i = order.length;
    let t = _t("Tezgâhta ") + r.name + _t(" için malzemeler hazır. Hüseyin Usta kollarını kavuşturmuş, izliyor.\n\n");
    if (order.length) t += order.map((s, k) => (k + 1) + ". " + s).join("\n") + "\n\n";
    if (said.length) t += said[said.length - 1] + "\n\n";
    t += isEN ? "Step " + (i + 1) + " of " + N + ": what comes next?" : (i + 1) + "/" + N + _t(". adım: şimdi ne yapılır?");
    sc.setText(t);
    const ch = pool.filter(s => !order.includes(s)).map(s => ({ text: s, fn: () => stepPick(s) }));
    if (hint) ch.push({ text: _t("Ustaya sor (1 hakkın var)"), small: true, fn: () => { hint = 0; said.push(_t("Usta fısıldıyor: \"Şimdi sırada şu var: ") + r.steps[i].t + _t(".\"")); ask(); } });
    sc.setChoices(ch);
  };
  const stepPick = s => {
    const i = order.length;
    order.push(s);
    const good = r.steps[i] && r.steps[i].t === s, isStep = r.steps.some(x => x.t === s);
    said.push(good ? NOD[i % NOD.length] : isStep ? EARLY[i % EARLY.length] : WRONG[i % WRONG.length]);
    if (order.length < N) return ask();
    finish();
  };
  const finish = async () => {
    const ok = order.every((s, k) => r.steps[k].t === s);
    if (!ok) {
      // ne oldu? önce yanlış adım, sonra unutulan adım, en son sırası karışan adım
      const w = r.wrong.filter(x => order.includes(x.t)).map(x => x.b), miss = r.steps.filter(x => !order.includes(x.t)).map(x => x.m);
      const k = order.findIndex((s, j) => r.steps[j].t !== s);
      const all = [...w, ...miss], why = all.length ? all.slice(0, 3).join(" ") : _t("Sırayı karıştırdın: \"") + r.steps[k].t + _t("\" vaktinden önce ya da sonra yapıldı.");
      const res = await sc.run({ title: r.name + _t(" pişiriyorsun"), minutes: 30, kind: "zihinsel", mental: 3, physical: 2, traits: { sabir: .2 }, rep: "mutfak" });
      journal(r.name + _t(" tarifinde yanıldın: ") + why, "olay", ["mutfak"]);
      return sc.after(_t("Yarım saat sonra Hüseyin Usta ") + r.whereTo + _t(" bakıp başını sallıyor.\n\n") + why + _t("\n\nDoğrusu şöyleydi:\n") + r.steps.map((x, j) => (j + 1) + ". " + x.t).join("\n") + _t("\n\nUsta gülüyor: \"Aşçılık sabır işidir. Yarın yine deneriz.\""), res);
    }
    const res = await sc.run({ title: r.name + _t(" pişiriyorsun"), minutes: 45, kind: "zihinsel", mental: 2, physical: 3, traits: { sabir: .35, gozlem: .25 }, rep: "mutfak" });
    recipes()[r.id] = 1; S.w.inv[r.dish] = (S.w.inv[r.dish] || 0) + 1; addCounter("tarif");
    journal(_t("Hüseyin Usta'dan tarif öğrendin: ") + r.name + ".", "bilgi", ["mutfak"]);
    sc.after(_t("Hüseyin Usta kaşığı daldırıp tadına bakıyor, gözlerini kapatıyor: \"Maşallah! Sarayın aşçıbaşısı olacakmışsınız, şehzadem.\"\n\nTarifi öğrendin: ") + r.name + _t(". Bir kap heybene girdi; birine hediye edebilirsin. Artık her gün mutfakta pişirebilirsin."), res);
  };
  ask();
}
function cookMenu(sc, known) {
  sc.setText(_t("Hangi yemeği pişireceksin? Kilerci istediğin malzemeyi çıkarıyor."));
  sc.setChoices([...known.map(r => {
    const needIt = r.need && !has(r.need);
    return { text: r.name, disabled: needIt, reason: needIt ? _t("Safran gerekir: Hacı Ömer'in sandıklarında bulunur.") : "", fn: () => cook(sc, r) };
  }), { text: _t("Vazgeç"), small: true, fn: () => sc.menu() }]);
}
async function cook(sc, r) {
  if (r.need) take(r.need);
  setFlag("mutfak_pisir");
  const ing = ITEMS.find(i => i.ing === r.id && has(i.id));
  if (ing) take(ing.id);
  const res = await sc.run({ title: r.name + _t(" pişiriyorsun"), minutes: 40, kind: "zihinsel", mental: 2, physical: 2, traits: { sabir: .2 }, rep: "mutfak" });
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
