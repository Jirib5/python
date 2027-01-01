// Harem ve hanedan (0.39): Valide Sultan, Haseki, şehzadeler ve sultanlar.
// Çocuklar doğar, büyür, hocalarını sen seçersin; şehzadeler sancağa çıkar, sultanlar paşalara verilir.
// Haremin huzuru masrafa ve senin kararlarına bağlıdır; huzursuz harem entrika doğurur.
import { _t } from "./i18n.js";
import { ek } from "./ek.js";
import { kapali, satir, bedel } from "./pano.js";
import { kizSurgun } from "./kizlar.js";
import { monthIdx, logEv, declare, addArmy, atWar } from "./realm.js";
import { PROV } from "./world.js";
import { ogulYuzu } from "./sehzadeler.js";
import { courtFx as fx, alivePashas, PASHAS, WHO_NAME, EXTRA_LOOKS, scaledCost, sultanAge } from "./court.js";
import { esc } from "./util.js";
import { karneHtml } from "./karne.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const roll = p => Math.random() < p;

const SONS = ["Mehmed", "Ahmed", "Mustafa", "Selim", "Osman", "Bayezid", "Cihangir", "Abdullah", "Yahya", "Mahmud", "Süleyman", "İbrahim", "Orhan", "Alaeddin", "Korkud", "Kasım"];
const DAUGHTERS = ["Ayşe", "Fatma", "Hümaşah", "Mihrimah", "Hatice", "Gevherhan", "Şah", "Fahriye"];
const HASEKI = { safiye: _t("Raziye"), kirim: _t("Hanzade Hanım"), sokollu: _t("Ayşe Hanım"), safevi: _t("Pervin Begüm") };
EXTRA_LOOKS.haseki = { full: true, age: 26, woman: true, skin: "#f0d2b8", hair: "#6a2a1a", robe: "#2a5a6a", trim: "#f0d79a", inner: "#f4e6cc", hat: "hotoz", cap: "#9a2f45", veil: true, pearls: true };
EXTRA_LOOKS.kizlaragasi = { full: true, age: 50, skin: "#6a4a3a", robe: "#4a2a5a", trim: "#e3c06a", inner: "#efe4cc", hat: "kulah", cap: "#f4ede0" };
EXTRA_LOOKS.slala = { full: true, age: 58, skin: "#d6a684", robe: "#3a4a2a", trim: "#c9a24a", inner: "#e8e0cc", hat: "selimi", cap: "#2f5a46", beard: "#d8d4cc", beardLen: 0.9 };   // şehzadenin lalası; "lala" Lala Mustafa Paşa'dır
WHO_NAME.haseki = _t("Haseki Sultan");
WHO_NAME.kizlaragasi = _t("Darüssaade ağası");
WHO_NAME.slala = _t("Şehzade lalası");
const SNAME = { manisa: _t("Manisa"), amasya: _t("Amasya"), konya: _t("Konya"), kutahya: _t("Kütahya") };
export const MASRAF = { az: [0.6, 35, _t("Tutumlu")], olagan: [1.4, 60, _t("Olağan")], bol: [3, 85, _t("Bol")] };

export const ageOf = (g, k) => Math.floor((monthIdx(g) - k.born) / 12);
const sons = H => H.kids.filter(k => k.alive && k.g === "e");
const cek = a => { const y = ogulYuzu(); return y && { ...y, beard: a >= 17 ? y.beard : undefined }; };   // oğulları babalarına benzer
// Her çocuğun kendi kılığı vardır (sıra numarasına ve adına göre); küçüklerin omzu dar, kız çocukları hotozlu, 12'sinden sonra duvaklıdır.
const KR = [["#7a2a4a", "#e8c27a"], ["#2f5a7a", "#e0c98a"], ["#3f6a3f", "#e8d08a"], ["#9a5226", "#f0d79a"], ["#5a3a7a", "#e8c27a"], ["#a03a34", "#f0d79a"], ["#2a6660", "#e6cf9a"]], KZ = [["#6a3a7a", "#2a5a5a"], ["#a8446a", "#4a3a7a"], ["#2f6a74", "#8a2a4a"], ["#94602c", "#2f5a7a"], ["#4a5a9a", "#a04a3a"], ["#8a3440", "#2f6a50"], ["#4c7648", "#7a3a6a"]], KD = ["nokta", "yaprak", "lale", "nar", "yok", "bulut", "serit"];
export function kidLook(k, a) {
  let h = 7; for (const x of `${k.id}${k.name}`) h = (h * 31 + x.charCodeAt(0)) % 100003; const e = k.g === "e", q = Math.floor(h / 7), [robe, ek] = (e ? KR : KZ)[h % 7], ten = ["#ecc4a2", "#e7bb96", "#f0ccac", "#e3b48e"][q % 4], goz = ["#4a3020", "#5c4526", "#3f5646", "#46566e"][(q >> 2) % 4], gen = a < 6 ? 0.7 : a < 9 ? 0.76 : a < 12 ? 0.83 : a < 15 ? 0.9 : 1;
  return e ? { full: true, age: Math.max(8, a), skin: ten, eye: goz, robe, trim: ek, inner: ["#f0e4c8", "#e6ecdf", "#f2e2d2"][q % 3], hat: a < 7 ? "takke" : "kavuk", cap: robe, top: "#f4ede0", plume: a >= 12, yaka: a < 9 ? "dik" : q % 3 === 1 ? "kakum" : q % 3 === 2 ? "cubbe" : undefined, astar: ek, des: KD[q % 7], gen, beard: a >= 17 ? "#5a3018" : undefined, beardLen: a >= 17 ? 0.3 : 0, mustache: a >= 16, ...cek(a) }
    : { full: true, age: Math.max(8, a), woman: true, skin: ten, eye: goz, hair: "#4a2216", robe, trim: "#f0d79a", inner: ["#f4e6cc", "#eef0e2", "#f6e0d8"][q % 3], hat: "hotoz", cap: ek, veil: a >= 12, pearls: a >= 9, yaka: q % 3 === 1 ? "dik" : undefined, des: KD[(q + 2) % 7], gen };
}
function showKid(g, k) { const id = "kid" + k.id; EXTRA_LOOKS[id] = kidLook(k, ageOf(g, k)); WHO_NAME[id] = kidName(k); return id; }
export const kidName = k => k.g === "e" ? _t`Şehzade ${k.name}` : _t`${k.name} Sultan`;

export function ensureHarem(g) {
  const C = g.court; if (!C || !C.sehzade) return null;
  if (!C.harem) {
    const anne = C.rels && C.rels.anne != null ? C.rels.anne : 50;
    C.harem = { valide: { alive: true, nufuz: 62, sev: clamp(45 + anne * 0.5, 30, 95), born: 1525 }, haseki: null, kids: [], seq: 0, masraf: "olagan", huzur: 60, veliaht: null, next: monthIdx(g) + 5, done: {} };
  }
  const H = C.harem;
  if (!H.haseki && C.flags.es) H.haseki = { id: C.flags.es, name: HASEKI[C.flags.es] || _t("Haseki"), alive: true, nufuz: 35, sev: 72 };
  return H;
}
function addKid(g, H, gender, name) {
  const k = { id: ++H.seq, g: gender, name: name || pick((gender === "e" ? SONS : DAUGHTERS).filter(n => !H.kids.some(x => x.name === n) && !(g.court.dyn || []).slice(-3).some(d => String(d.n).includes(n)) && !String(g.c.osm.ruler[0]).includes(n)).concat(gender === "e" ? ["Murad"] : ["Esma"])), born: monthIdx(g), ilim: 10, kilic: 10, siyaset: 10, hoca: null, sancak: null, alive: true, sad: 75, wed: null };
  H.kids.push(k); return k;
}

// ---------- sahneler
function hocaScene(g, k) {
  const id = showKid(g, k);
  const set = (h, txt) => g => { k.hoca = h; return txt; };
  return { bg: "divan", t: _t`${kidName(k)} yedi yaşında`, who: [id, "valide", "slala"],
    x: _t`${kidName(k)} yedi yaşına bastı. Saray âdetince mektebe başlar, bir hocaya ve bir lalaya teslim edilir. Kimin elinde yetişeceğine sen karar vereceksin; bu seçim onun nasıl bir adam olacağını belirler.`,
    adv: [["valide", _t("Ben seni Kütahya'da kitapla büyüttüm. Torunum da ilimle büyüsün.")], ["slala", _t("Bir şehzade önce adam tanımayı öğrenmeli, padişahım. Kitap sonra gelir.")]],
    ch: [
      { t: _t("Âlim bir müderris: ilim"), fx: set("alim", _t("Şehzade sabahları Kur'an, öğleden sonra hesap ve tarih okuyor. Hocası 'zihni keskin' diyor.")) },
      { t: _t("Tecrübeli bir lala: siyaset"), fx: set("lala", _t("Lala Paşa şehzadeyi divan kapısında bekletiyor, kimin ne dediğini sonra ona soruyor.")) },
      { t: _t("Enderun'un talim ağası: kılıç ve at"), fx: set("talim", _t("Şehzade her sabah At Meydanı'nda; ilk okunu bir kabağa saplayınca bütün saray alkışladı.")) },
    ] };
}
function sancakScene(g, H, k) {
  const id = showKid(g, k), rival = sons(H).filter(x => x !== k && x.sancak && x.sancak !== "saray").length, manisa = sons(H).some(x => x !== k && x.sancak === "manisa");
  const go = (p, txt, extra) => g => { k.sancak = p; if (extra) extra(g); logEv(g, _t`${kidName(k)} sancağa çıktı`, _t`${kidName(k)}, ${SNAME[p] || p} sancağına gönderildi.`, "hukumdar", ["osm"]); return txt; };
  return { bg: "divan", t: _t`${kidName(k)} on beşinde`, who: [id, "valide", "haseki"].filter(w => w !== "haseki" || (H.haseki && H.haseki.alive)),
    x: _t`${kidName(k)} artık bir delikanlı. Eski kanun, şehzadenin bir sancağa çıkıp devlet yönetmeyi öğrenmesini ister. Hangi sancağa gideceği herkes için bir işarettir: Manisa veliahtın sancağıdır.` + (manisa ? _t("\n\nManisa'da şimdi başka bir şehzaden var.") : "") + (rival ? _t`\n\nŞu an sancakta başka şehzade de var. İki şehzade taşrada asker ve adam toplarsa, ileride taht kavgası çıkabilir.` : ""),
    adv: [["valide", _t("Sen de Manisa'ya gidecektin, oğlum. Ne demek olduğunu iyi bilirsin.")], ...(H.haseki && H.haseki.alive ? [["haseki", _t("Oğlumu benden uzağa göndermeyin, padişahım. Saraydaki düşmanları onu orada daha kolay vurur.")]] : [])],
    ch: [
      manisa ? { t: _t("Kütahya: senin büyüdüğün saray"), fx: go("kutahya", _t("Kütahya'daki eski sarayına şimdi oğlun yerleşti. Senin gençliğinin bahçesinde, senin okuduğun rahlenin başında.")) }
        : { t: _t("Manisa: veliaht olarak"), fx: go("manisa", _t("Manisa'da Saruhan sarayı şehzadesini karşıladı. Herkes artık tahtın kime kalacağını biliyor."), g => { setHeir(g, H, k); }) },
      { t: _t("Amasya: uzak ve güvenli"), fx: go("amasya", _t("Amasya'nın yeşil vadisinde şehzade, Yavuz'un da gençliğini geçirdiği sarayda yaşıyor.")) },
      { t: _t("Konya: zor bir sancak, iyi bir okul"), fx: go("konya", _t("Konya'da celaliler, yörükler, kadılar… Şehzade ilk yılında saçlarına ak düşeceğini söyleyen mektuplar yazıyor."), g => { k.siyaset = clamp(k.siyaset + 8, 0, 100); }) },
      { t: _t("Sarayda kalsın: göz önünde"), fx: g => { k.sancak = "saray"; k.sad = clamp(k.sad - 15, 0, 100); return _t("Şehzade sarayın şimşirlik dairesinde kalacak. Güvende; ama devlet işinden uzak ve kırgın."); } },
    ] };
}
export function setHeir(g, H, k) {
  H.veliaht = k.id; g.court.flags.veliaht = k.name;
  for (const s of sons(H)) if (s !== k) s.sad = clamp(s.sad - 8, 0, 100);
  k.sad = clamp(k.sad + 10, 0, 100);
}
function damatScene(g, H, k) {
  const id = showKid(g, k);
  const cands = alivePashas(g).filter(p => !Object.values(H.kids.map(x => x.wed)).includes(p)).sort((a, b) => g.court.p[b].siyaset + g.court.p[b].sevk - g.court.p[a].siyaset - g.court.p[a].sevk).slice(0, 3);
  return { bg: "divan", sor: 1, t: _t`${kidName(k)} için kısmet`, who: [id, "valide", ...cands.slice(0, 1)],
    x: _t`${kidName(k)} on dördünde. Saray âdetince bir sultanın kocası devletin en güvenilir adamlarından biri olur; damat padişahın ailesine girer, sadakati sağlamlaşır. Ama bir paşayı yüceltmek, ötekileri kıskandırır.`,
    adv: [["valide", _t("Kızımız sevilecek bir yuvaya gitsin. Ama damadın devlete de faydası olsun.")]],
    ch: [
      ...cands.map(pid => ({ t: _t`${PASHAS[pid].short} Paşa'ya ver`, cost: 25, fx: g => { k.wed = pid; fx.sad(g, pid, 22); fx.bond(g, pid, { guv: 12, sev: 15 }); fx.allSad(g, -3, pid); fx.pres(g, 2); logEv(g, _t("Sultan düğünü"), _t`${kidName(k)}, ${PASHAS[pid].name} ile evlendi. Düğün yedi gün sürdü.`, "hukumdar", ["osm"]); return _t`At Meydanı'nda yedi gün yedi gece düğün yapıldı. ${PASHAS[pid].short} Paşa artık damadın; sadakati bir aile bağıyla sağlamlaştı.`; } })),
      { t: _t("Kırım hanının oğluna ver"), cost: 15, fx: g => { k.wed = "kirim"; fx.rel(g, "kir", 30); return _t("Bahçesaray'a görkemli bir gelin alayı gitti. Giray hanedanı Osmanlı'ya bir kez daha bağlandı."); } },
      { t: _t("Henüz erken, beklesin"), fx: g => { k.wedWait = monthIdx(g); return _t("Sultan bir süre daha annesinin yanında kalacak."); } },
    ] };
}
const IKBAL = [["mahfiruz", () => _t("Mahfiruz"), () => _t("Gürcü asıllı, sakin ve dindar bir cariye.")], ["handan", () => _t("Handan"), () => _t("Bosnalı; Valide'nin yetiştirdiği, okuması yazması iyi bir kız.")],
  ["mahpeyker", () => _t("Mahpeyker"), () => _t("Rum asıllı, zeki ve hırslı; saraydaki herkesin adını şimdiden biliyor.")], ["halime", () => _t("Halime"), () => _t("Abaza asıllı, neşeli ve güzel sesli bir cariye.")],
  ["dilasub", () => _t("Dilaşub"), () => _t("Az konuşur; konuştuğunda bütün oda susar.")], ["gulnus", () => _t("Gülnuş"), () => _t("Giritli; ata bakıp huyunu söyler, insana da.")],
  ["sehsuvar", () => _t("Şehsuvar"), () => _t("Harem bahçesindeki en yüksek ağaca çıkan tek cariye.")], ["saliha", () => _t("Saliha"), () => _t("Bir çeşme başında bulunmuş, su sesini hâlâ çok sever.")],
  ["mihrisah", () => _t("Mihrişah"), () => _t("Hesap defterini kalfalardan hızlı okur.")], ["neveser", () => _t("Neveser"), () => _t("Udu susarken bile elinden bırakmaz.")],
  ["zerrin", () => _t("Zerrin"), () => _t("Sarayın bütün kedileri onun odasında uyur.")], ["emine", () => _t("Emine"), () => _t("Boğaz'da büyümüş bir kayıkçı kızı; rüzgârı pencereden tanır.")]];
function hasekiDies(g, H, birth) {
  const S = H.haseki; S.alive = false; H.hasekiAt = monthIdx(g); H.huzur = clamp(H.huzur - 10, 0, 100);
  logEv(g, _t`Haseki ${S.name} vefat etti`, birth ? _t("Doğumdan sonra ateşi düşmedi.") : _t("Kısa bir hastalığın ardından vefat etti."), "hukumdar", ["osm"]);
  return { bg: "gece", t: _t`Haseki ${S.name}`, who: ["hekim"],
    x: (birth ? _t`Doğumun üçüncü gecesi ${ek(S.name, "in")} ateşi düşmedi. Ebeler sustu, hekimbaşı başını eğdi.` : _t`${S.name} birkaç gün süren bir hastalığın ardından vefat etti.`) + _t(" Çocukların annesiz kaldı; harem bir anda sessizleşti."),
    ch: [{ t: _t("Onu Valide'nin yanına defnettir"), main: true, fx: g => { fx.pres(g, 1); return _t("Kırk gün boyunca haremde hatim okundu. Çocuklarını Valide Sultan bağrına bastı."); } },
      { t: _t("Adına bir çeşme yaptır"), cost: 6, fx: g => { const A = g.court.adl; if (A) A.mod.reaya = clamp(A.mod.reaya + 3, -30, 30); return _t("Üsküdar'da onun adını taşıyan bir çeşme akmaya başladı."); } }] };
}
function ikbalScene(g, H) {
  const eski = [H.valide.name, H.haseki && H.haseki.name, ...(H.eskiAd || [])], opts = IKBAL.filter(x => !eski.includes(x[1]())).sort(() => Math.random() - 0.5).slice(0, 3);
  return { bg: "divan", sor: 1, t: _t("Haremde yeni bir Haseki"), who: H.valide.alive ? ["valide"] : ["hekim"],
    x: _t("Yas yılı geçti. Darüssaade ağası, padişahın gözüne girmiş birkaç cariyenin adını fısıldıyor. İçlerinden biri Haseki olacak; çocuklarının ve haremin yeni dizgini onun elinde.") ,
    ch: [...opts.map(([id, n, d]) => ({ t: n() + ": " + d(), fx: g => { H.haseki = { id, name: n(), alive: true, nufuz: 25, sev: 65 }; H.huzur = clamp(H.huzur + 6, 0, 100); return _t`${n()} Haseki oldu. Valide'nin gözü üzerinde; haremde yeni bir düzen kuruluyor.`; } })),
      { t: _t("Kimseyi Haseki yapma"), fx: g => { H.huzur = clamp(H.huzur - 4, 0, 100); return _t("Harem bir süre başsız kalacak. Cariyeler arasında fısıltılar çoğaldı."); } }] };
}
// Valide: ilk padişahın annesi Nurbanu; sonrakilerin annesi önceki padişahın Hasekisi (2.34)
const kisaAd = s => String(s || "").replace(/ (Hanım|Begüm|Hatun|Begum|Khatun|Lady)$|^Lady /, "");
export const valAd = H => _t`Valide ${kisaAd(H.valide.name) || "Nurbanu"} Sultan`;
export const yeniValideAdi = H => { const L = IKBAL.map(x => x[1]()).filter(n => !(H.eskiAd || []).includes(n) && n !== (H.valide || {}).name); return L[Math.floor(Math.random() * L.length)]; };
function valideDies(g, H) {
  const son = kisaAd(H.valide.name);
  H.valide.alive = false;
  if (H.haseki && H.haseki.alive) H.haseki.nufuz = clamp(H.haseki.nufuz + 25, 0, 100);
  logEv(g, _t("Valide Sultan vefat etti"), _t`Annen ${son || "Nurbanu"} Sultan vefat etti. Haremin dizginleri artık başka ellerde.`, "hukumdar", ["osm"]);
  return { bg: "gece", t: _t("Valide Sultan'ın vefatı"), who: ["hekim"].concat(H.haseki && H.haseki.alive ? ["haseki"] : []),
    x: son ? _t`Annen ${son} Sultan, bir kış gecesi, son nefesini senin elini tutarak verdi. Başucundaki sandıkta, ilk yürüdüğün gün giydiğin çoraplar duruyordu. Harem yasta; ama herkes de biliyor: haremin dizginleri artık el değiştirecek.` : _t("Annen Nurbanu Sultan, bir kış gecesi, son nefesini senin elini tutarak verdi. Kütahya'daki o sedirde mektuplarını okuduğu günler gözünün önünden geçti. Harem yasta; ama herkes de biliyor: haremin dizginleri artık el değiştirecek."),
    ch: [
      { t: _t("Üsküdar'da adına bir külliye yaptır"), cost: 60, fx: g => { fx.pres(g, 6); const A = g.court.adl; if (A) A.mod.ulema = clamp(A.mod.ulema + 8, -30, 30); return _t("Mimarlar Üsküdar sırtlarında temeli attı. Annenin adı bir caminin kitabesinde yaşayacak."); } },
      { t: _t("Sade bir türbe ve hatim yeter"), cost: 8, fx: () => _t("Babanın türbesinin yanına defnedildi. Kırk gün boyunca camilerde hatim okundu.") },
    ] };
}
// entrikalar
function plotScene(g, H) {
  const pool = [];
  const hs = H.haseki && H.haseki.alive, vl = H.valide.alive, kid = H.kids.find(k => k.alive && ageOf(g, k) < 12);
  if (hs && vl) pool.push("cariye");
  if (kid) pool.push("zehir");
  pool.push("agarusvet");
  if (hs) pool.push("dilek");
  if (vl && !H.done.vakif) pool.push("vakif");
  if (sons(H).filter(s => s.sancak && s.sancak !== "saray").length >= 2) pool.push("fisilti");
  const id = pick(pool);
  if (id === "cariye") return { bg: "divan", t: _t("Valide ile Haseki"), who: ["valide", "haseki"],
    x: _t`Valide Sultan sana, Venedikli bir cariyeyi takdim etmek istiyor: "Güzel, okumuş, şarkı söyler." ${H.haseki.name} ise kapının önünde gözyaşı döküyor: "Valide beni senden uzaklaştırmak istiyor."`,
    adv: [["valide", _t("Bir padişahın tek kadına bağlanması devlete fayda getirmez, oğlum.")], ["haseki", _t("Ben size bir şehzade verdim. Annenizin oyuncağı değilim.")]],
    ch: [
      { t: _t("Annemin hatırı büyüktür; cariye kabul edilsin"), fx: g => { H.valide.sev = clamp(H.valide.sev + 8, 0, 100); H.valide.nufuz = clamp(H.valide.nufuz + 6, 0, 100); H.haseki.sev = clamp(H.haseki.sev - 14, 0, 100); H.huzur = clamp(H.huzur - 6, 0, 100); return _t("Valide memnun. Haseki odasına kapandı; iki dairenin halayıkları artık selamlaşmıyor."); } },
      { t: _t("Haseki'nin yanında dur"), fx: g => { H.haseki.sev = clamp(H.haseki.sev + 10, 0, 100); H.haseki.nufuz = clamp(H.haseki.nufuz + 8, 0, 100); H.valide.sev = clamp(H.valide.sev - 12, 0, 100); return _t("Cariye eski saraya gönderildi. Valide sana birkaç gün selam vermedi."); } },
      { t: _t("İkisini bir sofrada buluştur"), need: ["sosyal", 35], fx: g => { H.huzur = clamp(H.huzur + 10, 0, 100); H.valide.sev = clamp(H.valide.sev + 3, 0, 100); H.haseki.sev = clamp(H.haseki.sev + 3, 0, 100); return _t("Uzun ve soğuk bir akşam yemeği… Ama sonunda iki kadın birbirine şerbet uzattı. Harem bir süre sakin."); } },
    ] };
  if (id === "zehir") { const kid0 = showKid(g, kid); return { bg: "gece", sor: 1, t: _t("Şehzadenin tası"), who: ["kizlaragasi", kid0, "hekim"],
    x: _t`${kidName(kid)} için hazırlanan aşure tasından bir kaşık yiyen kedi kıvranarak öldü. Darüssaade ağası bir halayığı yakaladı: "Bu kızın elinden geçti, padişahım." Kız ağlıyor, bir şey bilmediğini söylüyor.`,
    adv: [["kizlaragasi", _t("Bir ibret gerek, padişahım. Yoksa yarın yine olur.")], ["hekim", _t("Tasın dibinde güherçile kokusu var. Mutfakta bulunur… ama kimin eline geçti, bilmem.")]],
    ch: [
      { t: _t("Kızı sorgula, arkasındakini bul"), chance: g => clamp(0.35 + ((g.court.traits || {}).gozlem || 30) / 150, 0.3, 0.9), fx: (g, ok) => { if (ok) { H.huzur = clamp(H.huzur + 8, 0, 100); g.court.plot = Math.max(0, (g.court.plot || 0) - 8); return _t("İzler bir aşçı kalfasına, oradan da sürgündeki bir paşanın kâhyasına çıktı. Zincir koptu; sarayda herkes biraz daha dikkatli."); } H.huzur = clamp(H.huzur - 5, 0, 100); return _t("Kız bir şey söylemedi; belki gerçekten bilmiyordu. Mutfağa yeni bir çeşnigir kondu. Gölge hâlâ dolaşıyor."); } },
      { t: _t("Halayık eski saraya sürülsün"), fx: g => { H.huzur = clamp(H.huzur + 2, 0, 100); return _t("Kız eski saraya gönderildi. Mutfakta her tas artık iki kez tadılıyor."); } },
      { t: _t("Şehzadenin yanından ayrılma, has odaya al"), fx: g => { kid.sad = clamp(kid.sad + 10, 0, 100); g.court.guard = Math.max(g.court.guard || 0, 3); return _t("Şehzade birkaç ay senin dairende yattı. Muhafız iki katına çıkarıldı."); } },
    ] }; }
  if (id === "agarusvet") return { bg: "divan", t: _t("Darüssaade ağasının kesesi"), who: ["kizlaragasi", "valide"].filter(w => w !== "valide" || vl),
    x: _t("Kulağına geldi: Darüssaade ağası, haremden çıkan cariyelerin evlenmesini, hatta bazı sancak beyliklerini kesesine para koyanlara göre ayarlıyormuş. Haremin kapısı onun elinde; bir sözüyle kimin huzura çıkacağını o belirliyor."),
    adv: [["kizlaragasi", _t("Padişahım, ben yalnızca hediyeleri kabul ettim. Saray âdeti böyle.")]],
    ch: [
      { t: _t("Görevden al, Mısır'a sürgün et"), fx: g => { kizSurgun(g); g.court.rusvet = clamp(g.court.rusvet - 2, 0, 100); H.huzur = clamp(H.huzur - 4, 0, 100); const A = g.court.adl; if (A) A.mod.saray = clamp(A.mod.saray - 5, -30, 30); return _t("Ağa bir gece Mısır gemisine bindirildi. Yerine gelen genç ağa çekingen; harem biraz şaşkın."); } },
      { t: _t("Malının yarısı hazineye, yerinde kalsın"), fx: g => { fx.gold(g, 18); g.court.rusvet = clamp(g.court.rusvet + 0.5, 0, 100); return _t("Ağa keselerini getirdi ve yeniden eğildi. Hazine doldu; ağa ise artık sana borçlu."); } },
      { t: _t("Görmezden gel"), fx: g => { g.court.rusvet = clamp(g.court.rusvet + 1.5, 0, 100); return _t("Harem kapısında keseler el değiştirmeye devam ediyor."); } },
    ] };
  if (id === "dilek") { const ven = H.haseki.id === "safiye"; return { bg: "divan", t: _t("Haseki'nin ricası"), who: ["haseki"],
    x: ven ? _t`${H.haseki.name} akşam sohbetinde Venedik balyosunun ona gönderdiği hediyelerden söz etti: "Venedik tüccarlarına Halep'te gümrük indirimi verirseniz, dostlukları devlete çok kazandırır."` : _t`${H.haseki.name} bir akşam sana, kendi akrabalarından birine bir sancak beyliği verilmesini rica etti: "Sadık adamdır, padişahım; kimse onun kadar sizi sevmez."`,
    adv: [["haseki", _t("Size bir şey için yalvarmam nadirdir, bunu bilirsiniz.")]],
    ch: [
      { t: _t("Kabul et"), fx: g => { H.haseki.sev = clamp(H.haseki.sev + 10, 0, 100); H.haseki.nufuz = clamp(H.haseki.nufuz + 6, 0, 100); if (ven) fx.rel(g, "ven", 15); g.court.rusvet = clamp(g.court.rusvet + 1, 0, 100); return ven ? _t("Venedik balyosu sevinçten bir haftada üç mektup yazdı. Gümrük biraz azaldı, dostluk biraz arttı.") : _t("Haseki'nin akrabası sancakbeyi oldu. Haremin sözü divana biraz daha işliyor."); } },
      { t: _t("Devlet işine haremi karıştırma"), fx: g => { H.haseki.sev = clamp(H.haseki.sev - 10, 0, 100); g.court.nizam = clamp(g.court.nizam + 0.5, 0, 100); return _t("Haseki sustu ve başını eğdi. Ama gözlerindeki kırgınlık sabaha kadar geçmedi."); } },
    ] }; }
  if (id === "vakif") return { bg: "divan", t: _t("Valide Sultan'ın vakfı"), who: ["valide"],
    x: _t("Annen seni çağırdı: \"Oğlum, ölmeden önce Üsküdar'da bir cami, bir medrese, bir imaret yaptırmak isterim. Yoksulun çorbası, talebenin kitabı benim adıma olsun.\""),
    adv: [["valide", _t("Benim mallarımdan da veririm. Hazineden ancak eksiği.")]],
    ch: [
      { t: _t("Hazine eksiği tamamlasın"), cost: 30, fx: g => { H.done.vakif = 1; H.valide.sev = clamp(H.valide.sev + 12, 0, 100); fx.pres(g, 4); const A = g.court.adl; if (A) { A.mod.ulema = clamp(A.mod.ulema + 6, -30, 30); A.mod.reaya = clamp(A.mod.reaya + 3, -30, 30); } return _t("Mimar Sinan'ın kalfaları Üsküdar'da temel attı. İmaretin kazanı ilk gün beş yüz kişiye çorba verdi."); } },
      { t: _t("Hazine dar, şimdi değil"), fx: g => { H.done.vakif = 1; H.valide.sev = clamp(H.valide.sev - 8, 0, 100); return _t("Annen başını salladı: \"Peki oğlum.\" Ama sesindeki kırgınlığı duydun."); } },
    ] };
  // fısıltı: sancaktaki iki şehzade arasında
  const sz = sons(H).filter(s => s.sancak && s.sancak !== "saray"), a = sz[0], b = sz[1], ia = showKid(g, a);
  return { bg: "gece", t: _t("Haremde fısıltı"), who: ["kizlaragasi", ia],
    x: _t`Darüssaade ağası gece yarısı kapını çaldı: "${kidName(a)} sancağında adam topluyor, ${kidName(b)} için 'tahta o geçerse hepimizi boğdurur' diyormuş." Kanıt yok; ama harem bunu konuşuyor.`,
    adv: [["kizlaragasi", _t("Şehzadeler büyüdü, padişahım. Eski kanunu siz de bilirsiniz.")]],
    ch: [
      { t: _t("İkisine de birer mektup: kardeşlik nasihati"), need: ["ikna", 30], fx: g => { a.sad = clamp(a.sad + 6, 0, 100); b.sad = clamp(b.sad + 6, 0, 100); return _t("Mektuplarına ikisi de saygıyla cevap verdi. Kardeşler bir süre birbirine hediye gönderdi."); } },
      { t: _t`${kidName(a)} saraya çağrılsın`, fx: g => { a.sancak = "saray"; a.sad = clamp(a.sad - 18, 0, 100); return _t("Şehzade sancağından alındı; sarayda gözetim altında. Taşradaki adamları dağıldı ama gönlü kırık."); } },
      { t: _t("Dedikoduya kulak asma"), fx: g => { a.sad = clamp(a.sad - 4, 0, 100); return _t("Ağa eğilip çıktı. Fısıltılar sürüyor."); } },
    ] };
}
function revoltScene(g, H, k) {
  const id = showKid(g, k);
  return { bg: "sefer", t: _t`${kidName(k)} ayaklandı!`, who: [id],
    x: _t`${kidName(k)} sancağında bayrak açtı: "Babam yanlış ellerde, veliaht hakkım gasp edildi!" Etrafına tımarsız sipahiler ve celaliler toplanıyor.`,
    ch: [
      { t: _t("Affet: Manisa'yı ona ver, veliaht ilan et"), fx: g => { setHeir(g, H, k); k.sancak = "manisa"; k.sad = 70; fx.unrest(g, 0.02); return _t("Oğlun ayaklarına kapandı. Ama bu barış, öteki şehzadelerin gönlünde bir yara bıraktı."); } },
      { t: _t("Ordu gönder, saraya zincirle getirilsin"), fx: g => { const p = PROV[k.sancak] ? k.sancak : "konya"; g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true); addArmy(g, "reb", p, 9000, { mor: 0.7 }); k.sancak = "isyan"; k.rebel = 1; fx.unrest(g, 0.04); return _t("Asi şehzadenin askerleri toplandı. Bu bir baba ile oğulun savaşı olacak."); } },
    ] };
}

// ---------- aylık işleyiş
export function haremMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const H = ensureHarem(g); if (!H) return;
  const now = monthIdx(g), M = MASRAF[H.masraf] || MASRAF.olagan;
  g.c.osm.gold -= scaledCost(g, M[0]);
  H.huzur = clamp(H.huzur + (M[1] - H.huzur) * 0.06, 0, 100);
  const A = C.adl; if (A) A.mod.saray = clamp(A.mod.saray + (H.huzur - 55) / 250, -30, 30);
  if (H.masraf === "bol") C.rusvet = clamp(C.rusvet + 0.05, 0, 100);
  // ilk şehzade: heirScene adını koyunca
  if (C.flags.veliaht && C.flags.veliaht !== "?" && !H.kids.length) { const k = addKid(g, H, "e", C.flags.veliaht); H.veliaht = k.id; }
  // doğumlar
  if (H.haseki && H.haseki.alive && H.kids.length && H.kids.length < 7 && sultanAge(g) < 52 && roll(0.045)) {
    const k = addKid(g, H, roll(0.55) ? "e" : "k");
    H.haseki.nufuz = clamp(H.haseki.nufuz + (k.g === "e" ? 6 : 2), 0, 100); fx.pres(g, 1);
    logEv(g, k.g === "e" ? _t("Bir şehzade doğdu") : _t("Bir sultan doğdu"), _t`Haremden müjde: ${kidName(k)} dünyaya geldi.`, "hukumdar", ["osm"]);
    if (roll(0.025)) { R.events.push({ court: hasekiDies(g, H, true) }); return; }
  }
  // çocuklar büyür
  for (const k of H.kids) {
    if (!k.alive) continue;
    const a = ageOf(g, k);
    if (a < 5 && roll(0.0015)) { k.alive = false; logEv(g, _t("Hanedanın yası"), _t`${kidName(k)} küçük yaşta vefat etti.`, "hukumdar", ["osm"]); if (H.veliaht === k.id) { H.veliaht = null; C.flags.veliaht = "?"; } continue; }
    if (a >= 5) { const gain = { alim: "ilim", lala: "siyaset", talim: "kilic" }[k.hoca]; for (const s of ["ilim", "kilic", "siyaset"]) k[s] = clamp(k[s] + (s === gain ? 0.4 : 0.1) + (k.sancak && k.sancak !== "saray" && s === "siyaset" ? 0.25 : 0), 0, 100); }
    if (k.sancak && k.sancak !== "saray" && k.sancak !== "isyan") k.sad = clamp(k.sad + (H.veliaht === k.id ? 0.3 : H.veliaht ? -0.25 : 0), 0, 100);
    // yetişkinler de ölebilir (0.62.0): salgın, kaza, sefer
    if (a >= 5 && roll(0.0004 + (C.mev && C.mev.iklim && C.mev.iklim.id === "veba" && now - C.mev.iklim.at < 3 ? 0.004 : 0))) { k.alive = false;
      logEv(g, _t("Hanedanın yası"), _t`${kidName(k)} genç yaşında vefat etti.`, "hukumdar", ["osm"]); if (H.veliaht === k.id) { H.veliaht = null; C.flags.veliaht = "?"; }
      R.events.push({ court: { bg: "gece", t: _t("Hanedanın yası"), who: ["hekim"], x: _t`${kidName(k)}, ${a} yaşında, kısa bir hastalığın ardından vefat etti. Saray kırk gün yasta; sancağındaki adamları kara giyindi.`, ch: [{ t: _t("Allah rahmet eylesin"), main: true }] } }); continue; }
    // sancaktaki şehzadenin değerleri iş görür: iyi yöneten sancak huzur getirir, beceriksizi isyanı besler
    if (k.g === "e" && k.sancak && !["saray", "isyan"].includes(k.sancak) && a >= 15) {
      const sy = k.siyaset; g.c.osm.unrest = Math.max(0, g.c.osm.unrest + (sy >= 55 ? -0.0006 : sy < 25 ? 0.0006 : 0));
      if (sy >= 55 && C.adl) C.adl.mod.reaya = clamp(C.adl.mod.reaya + 0.04, -30, 30);
    }
  }
  // Valide ile Haseki'nin nüfuzu (0.62.0): Valide haremi denetler, nüfuzlu Haseki'nin çevresi rüşvet döndürür, ikisi birden güçlüyse harem bölünür
  if (H.valide.alive && H.valide.nufuz >= 60) C.plot = Math.max(0, C.plot - 0.2);
  if (H.haseki && H.haseki.alive && H.haseki.nufuz >= 70) { C.rusvet = clamp(C.rusvet + 0.03, 0, 100); g.c.osm.gold -= scaledCost(g, 0.3); }
  if (H.valide.alive && H.haseki && H.haseki.alive && H.valide.nufuz >= 55 && H.haseki.nufuz >= 55) H.huzur = clamp(H.huzur - 0.3, 0, 100);
  // Haseki ölebilir; ardından yeni bir Haseki seçilir
  if (H.haseki && H.haseki.alive && roll(0.0008)) { R.events.push({ court: hasekiDies(g, H, false) }); return; }
  if (H.haseki && !H.haseki.alive && H.hasekiAt != null && now - H.hasekiAt >= 8 && sultanAge(g) < 60 && R.events.filter(e => e.court).length < 2) { H.hasekiAt = null; R.events.push({ court: ikbalScene(g, H) }); return; }
  // valide yaşlanır
  if (H.valide.alive) { const va = g.y - H.valide.born; if (va >= 58 && roll(0.003 * Math.pow(1.22, va - 58))) { R.events.push({ court: valideDies(g, H) }); return; } }
  // en çok bir harem sahnesi
  if (R.events.filter(e => e.court).length >= 2) return;
  for (const k of H.kids) {
    if (!k.alive) continue; const a = ageOf(g, k);
    if (k.g === "e" && a >= 7 && !k.hoca) { R.events.push({ court: hocaScene(g, k) }); k.hoca = "alim"; return; }
    if (k.g === "e" && a >= 15 && !k.sancak) { R.events.push({ court: sancakScene(g, H, k) }); return; }
    if (k.g === "k" && a >= 14 && !k.wed && (!k.wedWait || now - k.wedWait >= 18)) { R.events.push({ court: damatScene(g, H, k) }); k.wedWait = now; return; }
    if (k.g === "e" && k.sancak && !["saray", "isyan", "manisa"].includes(k.sancak) && H.veliaht && H.veliaht !== k.id && k.sad < 22 && roll(0.05 * clamp((k.kilic + k.siyaset) / 70, 0.4, 1.6))) { R.events.push({ court: revoltScene(g, H, k) }); return; }
  }
  if (now >= H.next && roll(0.12 + (70 - H.huzur) / 220)) { H.next = now + 7 + Math.floor(Math.random() * 5); const sc = plotScene(g, H); if (sc) R.events.push({ court: sc }); }
}

// saklambaç (aile.js): n = bulduğun tur sayısı
export function oyunBitti(g, id, n) {
  const H = ensureHarem(g), k = H && H.kids.find(x => x.id === id); if (!k) return "";
  k.oyAt = monthIdx(g); k.sad = clamp(k.sad + 3 + n * 2, 0, 100); H.huzur = clamp(H.huzur + 2, 0, 100);
  return n >= 3 ? _t`${kidName(k)} kahkahalarla kucağına atladı.` : n ? _t`${kidName(k)} oyuna doyamadı.` : _t`${kidName(k)} seni yendi, bütün saraya anlatıyor.`;
}
// ---------- panel eylemleri
export function haremAct(g, kind, arg) {
  const H = ensureHarem(g); if (!H) return {};
  if (kind === "masraf" && MASRAF[arg]) { H.masraf = arg; return { text: _t`Harem masrafı: ${MASRAF[arg][2]}` }; }
  if (kind === "veliaht") { const k = H.kids.find(x => x.id === +arg); if (!k || !k.alive) return {}; setHeir(g, H, k); return { text: _t`${kidName(k)} veliaht ilan edildi.` }; }
  if (kind === "ziyaret") {
    const who = arg === "valide" ? H.valide : H.haseki; if (!who || !who.alive) return {};
    if (H.done["z_" + arg] === monthIdx(g)) return { err: _t("Bu ay zaten ziyaret ettin.") };
    H.done["z_" + arg] = monthIdx(g); who.sev = clamp(who.sev + 4, 0, 100); H.huzur = clamp(H.huzur + 1.5, 0, 100);
    return { text: arg === "valide" ? _t("Annenle şerbet içip Kütahya günlerini andınız.") : _t("Haseki'yle bahçede yürüdünüz; çocukların gülüşleri köşke kadar geliyordu.") };
  }
  if (kind === "name") {   // taşradaki şehzadeye hediye ve name
    const k = H.kids.find(x => x.id === +arg); if (!k || !k.alive || !k.sancak || ["saray", "isyan"].includes(k.sancak)) return {};
    if (k.nameAt != null && monthIdx(g) - k.nameAt < 6) return { err: _t("Son nameden bu yana altı ay geçmedi.") };
    const c = scaledCost(g, 3); if (g.c.osm.gold < c) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= c; k.nameAt = monthIdx(g); k.sad = clamp(k.sad + 8, 0, 100);
    return { text: _t`${kidName(k)} için bir hilat, bir kılıç ve kendi elinle yazılmış bir name ${sancakName(k.sancak)} yoluna çıktı.` };
  }
  if (kind === "hoca") {   // mektepteki şehzadenin hocasını değiştir
    const [id, h] = String(arg).split(":"); const k = H.kids.find(x => x.id === +id);
    if (!k || !k.alive || k.g !== "e" || !["alim", "lala", "talim"].includes(h)) return {};
    const a = ageOf(g, k); if (a < 7 || a >= 16) return { err: _t("Hoca yalnız 7 ile 15 yaş arasında seçilir.") };
    if (k.hoca === h) return {};
    k.hoca = h; return { text: _t`${kidName(k)} artık ${{ alim: _t("bir müderristen ders alıyor"), lala: _t("bir lalanın yanında devlet işi öğreniyor"), talim: _t("talim ağasıyla kılıç çalışıyor") }[h]}.` };
  }
  return {};
}
const bar = (v, col) => `<span class="rw-bar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>`;
export const sancakName = s => s === "saray" ? _t("sarayda") : s === "isyan" ? _t("isyanda!") : SNAME[s] || (PROV[s] ? PROV[s].name : "");
export function haremHtml(g, part) {
  const H = ensureHarem(g); if (!H) return "";
  const now = monthIdx(g), hz = Math.round(H.huzur);
  let h = `<div class="hk-adl"><div><b>${esc(_t("Haremin huzuru"))}</b> ${bar(hz, hz < 35 ? "#c0392b" : "#c97a8a")} <span>${hz}</span></div>
    <p class="rw-tip">${esc(_t("Masraf arttıkça harem sakinleşir ama hazine erir. Huzursuz harem entrika ve zehir fısıltısı doğurur; haremin huzuru saray çevresinin gönlüne de yansır."))}</p></div>
    <div class="pn-satlar">` + satir("🌹", _t("Haremin aylık masrafı"), _t`Şu an ayda ${scaledCost(g, (MASRAF[H.masraf] || MASRAF.olagan)[0])} bin altın`, Object.keys(MASRAF).map(k => `<button type="button" class="b s${H.masraf === k ? " main" : ""}" data-hrm="masraf:${k}">${esc(MASRAF[k][2])}${bedel(scaledCost(g, MASRAF[k][0]))}</button>`).join(""), _t("Masraf arttıkça harem huzurlu olur; kısarsan entrika büyür.")) + `</div>`;
  h += `<div class="hk-ks">`;
  const V = H.valide;
  h += `<div class="hk-k${V.alive ? "" : " dead"}"><b>${esc(valAd(H))}</b><span>${V.alive ? esc(_t`Annen · ${g.y - V.born} yaşında`) : esc(_t("Rahmetli"))}</span>${V.alive ? `<span>${esc(_t("Nüfuz"))} ${bar(V.nufuz, "#b48ac9")}</span><span>${esc(_t("Gönlü"))} ${bar(V.sev, "#c97a8a")}</span><button type="button" class="b s" data-hrm="ziyaret:valide">${esc(_t("Ziyaret et"))}</button>` : ""}</div>`;
  const S = H.haseki;
  h += S ? `<div class="hk-k${S.alive ? "" : " dead"}"><b>${esc(_t`Haseki ${S.name}`)}</b><span>${esc(_t("Eşin"))}</span><span>${esc(_t("Nüfuz"))} ${bar(S.nufuz, "#b48ac9")}</span><span>${esc(_t("Gönlü"))} ${bar(S.sev, "#c97a8a")}</span><button type="button" class="b s" data-hrm="ziyaret:haseki">${esc(_t("Ziyaret et"))}</button></div>`
    : `<div class="hk-k"><b>${esc(_t("Haseki"))}</b><small>${esc(_t("Henüz evlenmedin. Valide Sultan bu konuyu açacaktır."))}</small></div>`;
  h += `</div>`;
  const top = h; h = "";
  const live = H.kids.filter(k => k.alive);
  if (!live.length) h += `<div class="pn-empty"><i>👶</i><span>${esc(_t("Henüz bir çocuğun yok."))}</span></div>`;
  else h += `<div class="hk-ks">` + live.map(k => {
    const a = ageOf(g, k), heir = H.veliaht === k.id;
    const where = k.g === "e" ? (k.sancak ? sancakName(k.sancak) : a >= 7 ? _t("mektepte okuyor") : _t("beşikte, haremde")) : k.wed ? (PASHAS[k.wed] ? _t`${PASHAS[k.wed].short} Paşa'nın eşi` : _t("Kırım'da gelin")) : _t("annesinin yanında");
    const hoca = { alim: _t("hocası bir müderris"), lala: _t("bir lalanın elinde"), talim: _t("talim ağasının elinde") }[k.hoca] || "";
    return `<div class="hk-k${heir ? " heir" : ""}"><b>${esc(kidName(k))}${heir ? ` <em class="hk-lak ok">${esc(_t("Veliaht"))}</em>` : ""}</b><span>${esc(_t`${a} yaşında`)} · ${esc(where)}${hoca ? " · " + esc(hoca) : ""}</span>
      ${a >= 5 ? `<span>${esc(_t("İlim"))} ${bar(k.ilim, "#7fa6c9")}</span><span>${esc(_t("Kılıç"))} ${bar(k.kilic, "#c97a5a")}</span><span>${esc(_t("Siyaset"))} ${bar(k.siyaset, "#d8b060")}</span>` : ""}
      ${k.g === "e" && a >= 12 ? `<span>${esc(_t("Sana bağlılığı"))} ${bar(k.sad, k.sad < 30 ? "#c0392b" : "#9db37a")}</span>` : ""}
      ${k.g === "e" ? karneHtml(g, k) : ""}
      ${k.g === "e" && a >= 7 && a < 16 ? `<span class="hm-hoca">${[["alim", _t("Müderris")], ["lala", _t("Lala")], ["talim", _t("Talim ağası")]].map(([h, n]) => `<button type="button" class="b s${k.hoca === h ? " main" : ""}" data-hrm="hoca:${k.id}:${h}">${esc(n)}</button>`).join("")}</span>` : ""}
      ${k.g === "e" && k.sancak && !["saray", "isyan"].includes(k.sancak) ? `<button type="button" class="b s" data-hrm="name:${k.id}"${kapali(k.nameAt != null && now - k.nameAt < 6 && _t("Son nameden bu yana altı ay geçmedi."))}>${esc(_t("Hediye ve name gönder"))}${bedel(scaledCost(g, 3))}</button>` : ""}
      ${k.g === "e" && a >= 12 && !heir && k.sancak !== "isyan" ? `<button type="button" class="b s" data-hrm="veliaht:${k.id}">${esc(_t("Veliaht ilan et"))}</button>` : ""}</div>`;
  }).join("") + `</div>`;
  if (sons(H).length > 1) h += `<p class="rw-tip">${esc(_t("Birden çok şehzade taşrada güçlenirse taht kavgası çıkabilir. Veliahtı erken seçmek ötekileri kırar; geç seçmek de onları cesaretlendirir."))}</p>`;
  return part === "ust" ? top : part === "kids" ? h : top + `<h3 class="hk-h">${esc(_t("Hanedan"))}</h3>` + h;
}
