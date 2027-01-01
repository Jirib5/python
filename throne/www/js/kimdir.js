// Sözü kim söylüyor? Tırnağın önündeki ve arkasındaki anlatımdan konuşan bulunur (iki dilde ayrı dil bilgisi).
// Dönen: { ben: 1 } oyuncu · { id } tanıdık kişi · { ad } yazıda işi ya da adı geçen biri ("" = belirsiz biri) · { yazi: 1 } okunan mektup, defter · null: belli değil, önceki konuşan sürer.
// Eskiden İngilizcede cümlede "you" geçince ("Yahya bows before you:") söz oyuncunun ağzından ve sesinden çıkıyordu; "turns to Bayram Agha:" da onu konuşan sanıyordu;
// Türkçede "Gülümsüyor:" kişi adı gibi baloncuğun başına yazılıyordu.
import { _t, isEN } from "./i18n.js";

// kimlik: [Türkçe yazılışları, İngilizce yazılışları]; uzun olan önce yazılır
const KISI = {
  baba: ["[Bb]aban|Şehzade Selim", "[Yy]our father|Prince Selim"], anne: ["[Aa]nnen|Nurbanu(?: Sultan)?", "[Yy]our mother|Nurbanu(?: Sultan)?"],
  hoca: ["Hoca Sinan Efendi|Sinan Efendi|[Hh]ocan|[Hh]oca(?! Sinan| \\p{Lu}\\p{Ll}+(?![\\p{L}'’]| \\p{Lu}))", "(?:[Yy]our|[Tt]he) (?:tutor|teacher)(?: Sinan Efendi)?|Hoca Sinan Efendi|Sinan Efendi"], ferhad: ["(?:[Tt]alim hocan )?Ferhad Ağa|Ferhad(?! Paşa)", "Ferhad Agha|Ferhad(?! Pasha)|[Yy]our drill master"],
  bostanci: ["(?:Bahçıvan )?Yusuf Usta|Bahçıvan Yusuf|[Bb]ahçıvan", "(?:Gardener )?Yusuf Usta|(?:[Tt]he|[Aa]n) (?:old |elderly )?gardener"], abdi: ["Abdi Efendi|[Kk]ütüphaneci", "Abdi Efendi|[Tt]he librarian"], yahya: ["Yahya", "Yahya"],
  bayram: ["[Kk]ethüda(?: Bayram)? Ağa|Bayram Ağa|[Kk]ethüda(?! Hatun)", "(?:[Tt]he )?[Ss]teward Bayram Agha|Bayram Agha|[Tt]he steward"], kethuda: ["[Kk]ethüda Hatun", "(?:(?:[Tt]he|[Mm]y|[Yy]our mother['’]s) )?[Ll]ady steward|(?:The )?Kethüda Hatun"],
  katip: ["(?:[Kk]âtip )?Mehmed Efendi|[Kk]âti[pb]", "(?:[Tt]he )?(?:[Ss]cribe|[Cc]lerk) Mehmed Efendi|Mehmed Efendi|(?:[Tt]he|[Aa]) (?:scribe|clerk)"], kadi: ["Kadı(?: Abdülkerim)? Efendi|[Kk]adı", "(?:[Tt]he )?Kad[ıi](?: Abdülkerim)? Efendi|[Tt]he (?:kad[ıi]|judge)"],
  alaybey: ["(?:Alaybeyi )?Turgut Bey|[Aa]laybeyi", "(?:(?:Cavalry )?[Cc]ommander )?Turgut Bey|[Tt]he cavalry commander"], subasi: ["(?:Subaşı )?Mahmud Ağa|[Ss]ubaşı", "(?:Constable )?Mahmud Agha|[Tt]he constable"], hizir: ["(?:Sipahi )?Hızır Bey", "(?:Sipahi )?Hızır Bey"],
  agop: ["Agop Usta|Agop", "Agop Usta|Agop"], asci: ["Hüseyin Usta|[Aa]şçıbaşı", "(?:Head cook )?Hüseyin Usta|[Tt]he (?:head )?cook"], davud: ["Muhafız Davud|Davud(?! (?:Paşa|Ağa))", "Davud the guard|Guard Davud|Davud(?! (?:Pasha|Agha))"], muhafiz: ["[Mm]uhafızbaşı|[Mm]uhafızların büyüğü", "[Tt]he captain of the guards?|[Tt]he guard captain|[Tt]he head guard|[Tt]he chief guard"],
  seyis: ["Seyis Hasan|[Ss]eyis", "Hasan the groom|Groom Hasan|[Tt]he groom"], mahmud: ["Kara Mahmud", "Kara Mahmud"], hamdi: ["Şeyh Hamdi(?: Efendi)?", "(?:[Tt]he preacher )?(?:Şeyh|Sheikh) Hamdi(?: Efendi)?"], musa: ["Attar Musa|[Aa]ttar|Musa(?! \\p{Lu})", "Musa the (?:herbalist|attar|spice seller)|Attar Musa|[Tt]he herbalist|Musa(?! (?:\\p{Lu}|the))"],
  muhtesip: ["[Mm]uhtesip(?: Hüseyin Ağa)?", "[Tt]he (?:muhtesib|muhtesip|(?:market )?inspector)|(?:Muhtesib|Market inspector) Hüseyin Agha"], omer: ["Hacı Ömer|Ömer", "Hajji Ömer|Ömer"], ali: ["Çırak Ali|Ali(?! \\p{Lu})", "Ali the apprentice|Apprentice Ali|Ali(?! (?:\\p{Lu}|the))"], bali: ["Sipahi Bali|Bali", "Sipahi Bali|Bali"],
  dervis: ["[Dd]erviş(?! \\p{Lu})", "[Tt]he (?:old )?dervish"], muderris: ["Müderris(?: Lütfullah Efendi)?|müderris|Lütfullah Efendi", "(?:Professor )?Lütfullah Efendi|(?:[Tt]he|[Aa]) (?:young )?professor"], tuccar: ["Hâce Ferruh|Ferruh", "(?:Hâce |Khwaja )?(?:Farrukh|Ferruh)"],
  hekim: ["[Hh]ekim Mahmud Efendi|[Hh]ekimbaşı|[Hh]ekim", "(?:Hekim|Physician) Mahmud Efendi|[Tt]he (?:chief )?physician"], sokollu: ["Sokollu Mehmed Paşa|Sokollu Paşa|Sokollu(?! \\p{Lu})", "Sokollu Mehmed Pasha|Sokollu Pasha|Sokollu(?! \\p{Lu})"], murad: ["[Aa]ğabeyin Murad|[Aa]ğabeyin(?! Murad)|Şehzade Murad", "[Yy]our (?:elder |older |big )?brother(?!-in-law)(?: Murad)?|Prince Murad"], ismihan: ["[Aa]blan|İsmihan(?: Sultan)?", "[Yy]our (?:elder |older |big )?sister|İsmihan(?: Sultan)?"],
  yoruk: ["Karaca Bey|Yörük beyi", "Karaca Bey|(?:[Tt]he|[Aa]) (?:\\p{Ll}+ )?Yörük chief"], kerem: ["Kerem", "Kerem"], huseyin: ["Hüseyin Ağa", "Hüseyin Agha"], ulak: ["[Uu]lak", "[Tt]he courier"], talebe: ["[Tt]alebe", "(?:[Tt]he|[Aa]) (?:young |madrasa )?student"], kervanci: ["[Kk]ervancı(?:başı)?|[Kk]ervanbaşı(?: Yakub)?", "(?:[Tt]he )?[Cc]aravan (?:master|leader)(?: Yakub)?|(?:[Tt]he|[Aa]) caravan(?:n?er|eer)"], arzuhalci: ["(?<!(?:kadın|dul) )[Kk]öylü(?! (?:kadın|kız|çocuk))", "(?:[Tt]he|[Aa]n?) (?:villager|peasant)"],
};
const KADIN = new Set(["anne", "ismihan", "kethuda"]);
// adları başka yerde (CHAR, INFORMANTS, LOOKS) yazılı olmayanlar
export const KISI_AD = { yahya: _t("Yahya"), omer: _t("Hacı Ömer"), dervis: _t("Derviş"), kadi: _t("Kadı"), alaybey: _t("Alaybeyi"), subasi: _t("Subaşı"), bayram: _t("Bayram Ağa"), tuccar: _t("Hâce Ferruh"), yoruk: _t("Karaca Bey"), muderris: _t("Müderris"), agop: _t("Agop Usta"), hizir: _t("Hızır Bey"), ulak: _t("Ulak"), kerem: _t("Kerem"), huseyin: _t("Hüseyin Ağa") };
// adın altında küçük yazıyla işi: yeni oyuncu kimin kim olduğunu ezberlemeden oynasın (adında işi zaten yazanlar burada yok)
export const KISI_IS = { yahya: _t("kâtibin çırağı"), omer: _t("kervan tüccarı"), kadi: _t("şehrin yargıcı"), alaybey: _t("sipahilerin başı"), subasi: _t("şehrin asayiş âmiri"), bayram: _t("babanın kethüdası"), tuccar: _t("Tebrizli ipek tüccarı"), yoruk: _t("Yörük beyi"),
  muderris: _t("medresenin baş hocası"), agop: _t("çini ustası"), hizir: _t("sipahi"), kerem: _t("Yörük çocuğu"), huseyin: _t("Murad'ın musahibi"), asci: _t("aşçıbaşı"), mahmud: _t("zarcı"), hamdi: _t("Ulu Cami vaizi"), muhtesip: _t("çarşı denetçisi"), simitci: _t("simitçi çırağı") };
// adsız kişiler: işi baloncuğun başına yazılır; son satırdakiler belirsizdir, ad yazılmaz
const IS_TR = "kasap çırağı|fırıncı çırağı|demirci çırağı|berber çırağı|bakkal çırağı|çavuş|muhafız|nöbetçi|sipahi|ihtiyar|ihtiyarı|adam|kadın|çocuk|oğlan|kız|tüccar|imam|vaiz|usta|çırak|cariye|kalfa|kalfası|hizmetkâr|asker|yeniçeri|elçi|şair|meddah|dilenci|balıkçı|gemici|kaptan|falcı|berber|tellak|hamamcı|bakkal|kaftancı|terzi|demirci|kuyumcu|çoban|haberci|davacı|sahibi|ağa|dul|mimar|kumaşçı|derici|ekmekçi|hayalî|semerci|deveci|mütevelli|papazı|manav|kahveci|sarraf|gözcü|papaz|hademe|ebe|dadı|bekçi|değirmenci|fırıncı|kasap|hamal|keçeci";
const BOS_TR = "kalabalık|herkes|biri|birisi|öteki|öbürü|halk|bir ses|sesler";
const IS_EN = "usher|çavuş|guard|sentry|sipahi|old man|man|elder|woman|boy|lad|girl|child|merchant|trader|imam|preacher|master|apprentice|maid|servant|soldier|janissary|envoy|poet|storyteller|beggar|fisherman|sailor|captain|fortune-teller|barber|bath attendant|attendant|grocer|kaftan maker|tailor|blacksmith|smith|jeweller|shepherd|messenger|plaintiff|owner|agha|widow|architect|draper|puppet master|saddler|camel driver|cameleer|trustee|greengrocer|coffee seller|moneychanger|lookout|priest|midwife|nurse|watchman|miller|baker|butcher|porter|felt maker";
const BOS_EN = "crowd|people|someone|somebody|another|the other|voices?(?! lowered)|one of (?:them|the \\p{L}+|your \\p{L}+)|one(?= (?:says|asks|laughs|whispers|shouts|calls))|everyone";
const KAD_AD = /kadın|kız|cariye|kalfa|dul|ebe|dadı|woman|girl|maid|widow|midwife|nurse/i;
const UNVAN = "Paşa|Ağa|Bey|Efendi|Usta|Hatun|Sultan|Çelebi|Reis|Kalfa|Dede|Nine|Çavuş", UNVEN = "Pasha|Agha|Bey|Efendi|Usta|Hatun|Sultan|Çelebi|Reis|Kalfa|Dede|Çavuş", ON = "Hacı|Hajji|Kör|Blind|Deli|Kara|Şeyh|Sheikh|Koca|Topal|Aşçı|Kervanbaşı|Sipahi|Çavuş|Şehzade|Prince|Kasap|Berber|Reis|Rum|Yörük|Tatar";
const SOYLE = "diyor|dedi|soruyor|sordu|fısıldıyor|bağırıyor|sesleniyor|mırıldanıyor|ekliyor|söylüyor|cevap veriyor|haykırıyor|söyleniyor", SAY = "say|ask|answer|reply|whisper|call(?: out)?|shout|murmur|add|repeat|tell|cry|mutter|explain|order|warn|promise|swear|declare|announce";
const R = (s, f = "gu") => new RegExp(s, f);

// ---------- Türkçe: yalın hâldeki ad öznedir ("Baban … dönüyor:"); "Yahya'nın gözleri doluyor:" da Yahya'nın sözüdür
const UZUV = "(?:gözleri|gözü|yüzü|sesi|dili|kaşları|elleri|eli|omuzları|dudakları|bakışı|bakışları|gülüşü|sakalı|bıyığı|çenesi)(?!\\p{L})", TN = `(?:(?![\\p{L}'’])|(?:['’]\\p{L}+|[ıiuü]n|n[ıiuü]n)\\s+(?:\\p{L}+\\s+)?${UZUV})`, TB = "(?<![\\p{L}'’])";
const TR = Object.entries(KISI).map(([id, [t]]) => [id, R(`${TB}(?:${t})${TN}`), R(`${TB}(?:${t})(?:['’]\\p{L}+|(?!l[ae]r)\\p{L}{0,3})(?!\\p{L})`)]);
const ilk = L => L.split("|").map(w => `[${w[0].toLocaleUpperCase("tr")}${w[0]}]${w.slice(1)}`).join("|");
const TR_IS = R(`${TB}((?:(?:[Yy]aşlı|[Gg]enç|[Kk]üçük|[Dd]ul|[Kk]öylü|[Kk]ör|[Kk]ambur|[Şş]işman|(?!Bir)\\p{Lu}\\p{Ll}+l[ıiuü])\\s+)?(?:[Bb]ir\\s+)?(?:\\p{Lu}\\p{Ll}+l[ıiuü]\\s+)?(?:[Kk]öylü\\s+)?(?:${ilk(IS_TR)}))${TN}`), TR_BOS = R(`${TB}(${BOS_TR})${TN}`, "giu");
const TR_AD = R(`${TB}((?:(?:${ON})\\s+)?(?!Bir\\s|Sonra\\s|Ama\\s)\\p{Lu}\\p{Ll}+\\s+(?:${UNVAN})|(?:${ON})\\s+\\p{Lu}\\p{Ll}+|Hüsrev)${TN}`), TR_ALT = R("^(?:\\s+[\\p{L}'’]+){0,4}?\\s+\\p{L}+(?:[ıiuü]nca|[ıiuü]nce|ken|[dt][ıiuü]ğ[ıiuü]nd[ae])(?!\\p{L})", "u");
// ---------- İngilizce: özne yan cümlenin başındadır; "when / while / as …" ile başlayan yan cümlenin öznesi konuşan olmayabilir; "to / at / with" ardındaki ad özne değildir
const ALT = "[Ww]hen|[Ww]hile|[Aa]s|[Aa]fter|[Bb]efore|[Uu]ntil|[Oo]nce|[Ii]f|[Bb]ecause|[Ss]ince|[Ww]here|that", BAS = `(?:^|[,;:—]\\s+|\\b(?:[Tt]hen|[Aa]nd|[Bb]ut|[Ss]o|[Nn]ow|[Hh]ere|[Tt]here|[Tt]oday|[Ss]uddenly|[Ff]inally|[Aa]t last|[Tt]hat evening|${ALT}),?\\s+)`;
const UZV = "(?:\\w+\\s+)?(?:eyes?|face|voice|brows?|hands?|shoulders?|lips|gaze|laugh|smile|tongue|beard|moustache|chin)\\b", EN_S = `(?:(?![\\p{L}'’])|['’]s\\s+${UZV})`;
const EN = Object.entries(KISI).map(([id, [, e]]) => [id, R(`(${BAS})(?:${e})${EN_S}`), R(`(?<![\\p{L}'’])(?:${e})(?!\\p{L})`)]);
const EN_EY = Object.entries(KISI).map(([id, [, e]]) => [id, R(`(?<![\\p{L}'’])(?:${e})(?= (?:\\w+ly )?\\p{Ll}+(?:s|ed)(?!\\p{L}))`)]);
const EN_IS = R(`(${BAS})((?:[Tt]he|[Aa]n?|[Oo]ne) (?:[\\p{L}'’-]+ ){0,3}?(?:${IS_EN}))${EN_S}`), EN_BOS = R(`(${BAS})(?:[Tt]he |[Aa]n? )?(${BOS_EN})(?!\\p{L})|()the (whole (?:market|city|palace|town|street))(?= \\p{Ll}+)`, "giu"), EN_AD = R(`(${BAS})((?:(?:${ON}) )?\\p{Lu}\\p{Ll}+ (?:${UNVEN})|(?:${ON}) \\p{Lu}\\p{Ll}+(?: al-\\p{Lu}\\p{Ll}+)?|Hüsrev|(?!(?:As|When|While|After|Before|Until|Once|If|And|But|Then|So) )\\p{Lu}\\p{Ll}+ the (?:${IS_EN}|cook))${EN_S}`), EN_ZAMIR = R(`(${BAS})(he|she|they|you)\\b|(?<=\\s)()(he|she|they)(?= (?:\\w+ly )?(?:says|asks|answers|replies|whispers|calls|shouts|adds|murmurs)\\b)`, "giu");
const ALT_RE = R(`^(?:${ALT}),?\\s+$`, "u");
// Yazıda adı geçen tanıdık kişi (düğmeye yüzü konur): ilk geçen; "Kâtiple Sokollu Paşa'ya" → Sokollu (birlikte gidilen değil, gidilen kişi)
const GECEN = new Map();   // aynı düğme yazısı her girişte yeniden taranmasın
export function adiGecen(m, en = isEN) {
  const a = (en ? "e" : "t") + m; if (GECEN.has(a)) return GECEN.get(a); if (GECEN.size > 600) GECEN.clear(); const r = adiBul(m, en); GECEN.set(a, r); return r;
}
function adiBul(m, en) {
  let ilk = null; const s = String(m);
  for (const [id, , r] of en ? EN : TR) { r.lastIndex = 0; const x = r.exec(s); if (!x) continue; const ara = en ? /(?:through|with) (?:the )?$/.test(s.slice(0, x.index)) : /l[ae]$/.test(x[0]), k = x.index + (ara ? 1000 : 0); if (!ilk || k < ilk[0] || k === ilk[0] && x[0].length > ilk[2]) ilk = [k, id, x[0].length]; }
  return ilk && ilk[1];
}

const buyut = s => s.charAt(0).toLocaleUpperCase(/^[iı]/.test(s) && /[çğışöü]|^i[hm]/.test(s) ? "tr" : undefined) + s.slice(1);
const kisalt = s => { while (s.length > 22 && s.includes(" ")) s = s.replace(/^\S+\s+/, ""); return s; };   // "Lower village's white-bearded elder" baloncuğa ve isim levhasına sığmaz
const sade = s => buyut(kisalt(s.replace(/\s+/g, " ").replace(/htiyarı$/, "htiyar").replace(/alfası$/, "alfa").replace(/apazı$/, "apaz").replace(/^(?:the|an?|one)\s/i, "").replace(/(^|\s)bir\s/i, "$1").trim()));

// Cümledeki özne adayları: { y: bittiği yer, r: kim, alt: yan cümlenin öznesi, z: zamir }
function adaylar(s, en) {
  const A = [], ekle = (i, y, r, alt, z) => { const o = A.find(a => i < a.y && y > a.i); if (!o) A.push({ i, y, r, alt, z }); };   // önce bulunan (tanıdık ad) yerini korur
  if (en) {
    const bak = (re, f) => { for (const m of s.matchAll(re)) { const b = m[1] || ""; ekle(m.index + b.length, m.index + m[0].length, f(m), ALT_RE.test(b), null); } };
    for (const [id, re] of EN) bak(re, () => ({ id })); bak(EN_AD, m => ({ ad: sade(m[2]) })); bak(EN_IS, m => ({ ad: sade(m[2]) })); bak(EN_BOS, () => ({ ad: "" }));
    for (const m of s.matchAll(EN_ZAMIR)) { const b = m[1] || ""; ekle(m.index + b.length, m.index + m[0].length, null, ALT_RE.test(b), (m[2] || m[4]).toLowerCase()); }
  } else {
    const bak = (re, f) => { for (const m of s.matchAll(re)) { const y = m.index + m[0].length; ekle(m.index, y, f(m), TR_ALT.test(s.slice(y)), null); } };
    for (const [id, re] of TR) bak(re, () => ({ id })); bak(TR_AD, m => ({ ad: sade(m[1]) })); bak(TR_BOS, () => ({ ad: "" })); bak(TR_IS, m => ({ ad: sade(m[1]) }));
  }
  return A.sort((a, b) => a.y - b.y);
}
const kadinMi = r => (r.id ? KADIN.has(r.id) : KAD_AD.test(r.ad || ""));
function ozne(s, en) {
  const A = adaylar(s, en), ana = A.filter(a => !a.alt && a.z !== "you"), son = ana[ana.length - 1];
  if (son && son.z) { const g = A.filter(a => a.r && a.y < son.i && (son.z === "they" || kadinMi(a.r) === (son.z === "she"))); return g.length ? { r: g[g.length - 1].r } : { z: son.z }; }
  if (son) return { r: son.r };
  if (en && !A.some(a => a.z)) { let y = -1, r = null; for (const [id, re] of EN_EY) for (const m of s.matchAll(re)) if (m.index > y) { y = m.index; r = { id }; } if (r) return { r }; }
  const y = A.filter(a => a.r); return y.length ? { r: y[y.length - 1].r } : null;
}
// "Usta kızarıyor", "Paşa gülüyor": unvan tek başınaysa az önce adı geçen o unvanlı kişidir
const UNV = /^(Usta|Ağa|Bey|Paşa|Efendi|Kalfa|Master|Agha|Pasha)$/, UNV_EN = { Master: "Usta" };
function unvanli(r, b, en) { if (!r || r.id || !UNV.test(r.ad || "")) return r; const u = UNV_EN[r.ad] || r.ad; let y = -1, k = r; for (const [id, , re] of en ? EN : TR) for (const m of b.matchAll(re)) if (m[0].includes(" " + u) && m.index > y) { y = m.index; k = { id }; } return k; }
// cümlede herhangi bir hâlde geçen son tanıdık ("Annene soruyorsun.")
function anilan(s, en, z) { let y = -1, r = null; for (const [id, , re] of en ? EN : TR) for (const m of s.matchAll(re)) if (m.index > y && (!z || z === "they" || KADIN.has(id) === (z === "she"))) { y = m.index; r = { id }; } return r; }

const cumleler = s => s.replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+/).filter(Boolean);
const BEN_ON_TR = R(`(?:(?:${SOYLE})sun(?: ki)?|(?<!\\p{L})(?:dedin|sordun|dersin|[Ss]en))\\s*[:,]\\s*$`, "u"), BEN_ARKA_TR = R(`^\\s*,?\\s*(?:diye\\s+)?(?:(?:${SOYLE})sun|dedin|sordun)`, "u");
const BEN_ON_EN = R(`(?:^|[.!?…,;]\\s+|\\b(?:and|then|but) )[Yy]ou (?:\\w+ly |just |only |then )?(?:${SAY})\\b(?![^.!?]*,\\s+(?:and |then |but )?(?:he|she|they|your|the|\\p{Lu}\\p{Ll}+)\\s)[^.!?]*[:,]\\s*$|(?:^|\\s)You\\s*:\\s*$`, "u"), BEN_ARKA_EN = R(`^\\s*,?\\s*you (?:${SAY})\\b`, "iu");
const ARKA_TR = R(`^\\s*,?\\s*(?:diye\\s+)?(?:${SOYLE})\\s+(?=\\p{L})`, "u"), ARKA_EN = R(`^\\s*,?\\s*(?:${SAY.replace(/\(\?: out\)\?/, "").replace(/cry/, "crie").replace(/reply/, "replie").replace(/\|/g, "s|")}s|said|told|asked|answered|replied|cried)(?: out)?\\s+(?=\\p{L})`, "u");
// "…," your father says. · "…?" a guard asks. (küçük harfle başlar: büyük harfle yeni cümle başlıyor olabilir)
const ARKA_EN2 = R(`^\\s*,?\\s*((?:your|the|an?|one)\\s[^.,;:"“!?]{2,40}?)\\s+(?:${SAY.replace(/\(\?: out\)\?/, "").replace(/cry/, "crie").replace(/reply/, "replie").replace(/\|/g, "s|")}s|said|asked|answered|replied|cried)(?!\\p{L})`, "u");
const YAZI = { tr: /(?<!\p{L})(?:mektu[pb]|defter|yazı|kâğı[td]|not(?!\p{L})|not[au]n?|sayfa|kita[pb]|satır|kitabe|pusula|levha|ferman|beyit|beyt|şiir|dörtlük)\p{L}*|yazdı(?=\s*:)/iu, en: /\b(?:handwriting|letters?|notes?|pages?|books?|(?<!'s )lines?|inscription|paper|register|ledger|message|verse|poem|couplet|decree|sign|reads|written|wrote|notebook|writing|on the back)\b/i };
const ETIKET = /^((?:\p{Lu}[\p{L}'’.]*)(?:\s+(?:\p{Lu}[\p{L}'’.]*|messenger|guard|sipahi|man|woman|boy|girl)){0,2})\s*:$/u, DEGIL = /^(?:Sonra|Ardından|Sonunda|Derken|Fısıltıyla|Usulca|Yavaşça|Then|Finally|Softly|Quietly|Later|Next|And|But|He|She|They|It|You|Sen)$|(?:yor|yorlar|erek|arak|[dt][ıiuü]|tada|terde|tede|tupta)$/u;

// yok: bu yazıda kişi sayılmayacak kimlik (Nasreddin Hoca fıkrasında "Hoca", şehzadenin hocası değildir)
export function kimdir(once, sonra, en, yok = "") {
  if (yok) { const f = x => (yok === "hoca" ? String(x || "").replace(/(?:Nasreddin )?(?:Hoca|Hodja)(?!\p{Ll})/gu, "Fıkradaki") : x); once = f(once); sonra = f(sonra); }
  const a = String(sonra || ""), b = String(once || "");
  if ((en ? BEN_ARKA_EN : BEN_ARKA_TR).test(a)) return { ben: 1 };
  const m = a.match(en ? ARKA_EN : ARKA_TR), m2 = en && !m && a.match(ARKA_EN2); if (m2) { const k = ozne(m2[1], en); if (k && k.r) return unvanli(k.r, b, en); }
  if (m) { const k = ozne(a.slice(m[0].length).split(/[.,;:"“!?]/)[0], en); if (k && k.r) return unvanli(k.r, b, en); }
  if ((en ? BEN_ON_EN : BEN_ON_TR).test(b)) return { ben: 1 };
  const C = cumleler(b), zm = en ? ((a.match(/^\s*,?\s*(he|she|they) (?:\w+ly )?(?:says?|said|asks?|asked|answers?|answered|repl(?:y|ies|ied)|whispers?|whispered|adds?|added|calls?|called)\b/i) || [])[1] || "").toLowerCase() : ""; if (!C.length) return null;
  const son = C[C.length - 1], acik = /[:,]$/.test(son), o = ozne(son, en); if (o && o.r) return unvanli(o.r, b, en);
  const et = son.match(ETIKET); if (et && !DEGIL.test(et[1])) return { ad: et[1] };
  if (acik && !(o && o.z) && YAZI[en ? "en" : "tr"].test(son)) return { yazi: 1 };
  if (!acik) { const r = anilan(son, en, zm); if (r) return r; }
  for (let i = C.length - 2; i >= Math.max(0, C.length - 3); i--) { const p = ozne(C[i], en); if (p && p.r && (!o || o.z === "they" || kadinMi(p.r) === (o.z === "she"))) return p.r; const r = anilan(C[i], en, o && o.z); if (r) return r; }
  return null;
}
// Yeni paragraf doğrudan tırnakla başlıyorsa: önceki anlatımın son cümlesinde yeni biri sahneye girmiş mi? ("Hocan gülümsüyor." yalnız tepkidir, söz hâlâ öncekinindir)
const GELEN_TR = /(?<!\p{L})(?:sokul|yaklaş|gel|gir|çıkar|uzat|bekli|dikil|karşıl|koş|dur|atlı|iniyor|otur)\p{L}*/iu, GELEN_EN = /\b(?:comes?|came|enters?|approach(?:es)?|steps?|sidles?|walks? (?:up|in|over)|stands?|waits?|arrives?|appears?|draws|holds out|runs? (?:up|in)|sits?)\b/i;
export function gelen(once, en, yok = "") {
  const C = cumleler(String(once || "")), son = C[C.length - 1]; if (!son || !(en ? GELEN_EN : GELEN_TR).test(son)) return null;
  const o = ozne(son, en); return o && o.r && (o.r.id || o.r.ad) && !(yok && o.r.id === yok) ? unvanli(o.r, son, en) : null;
}
// Sözden artan ek: "diyor ve davayı erteliyor." → "davayı erteliyor." · "says your father. The hall empties." → "The hall empties."
const SAYS = `(?:${SAY.replace(/\(\?: out\)\?/, "").replace(/cry/, "crie").replace(/reply/, "replie").replace(/\|/g, "s|")}s|said|told|asked|answered|replied|cried|whispered|shouted|called|added)`;
const EK_TR = R(`^\\s*,?\\s*(?:diye\\s+)?(?:${SOYLE})(?:l[ae]r|sun)?(?:\\s+ve\\s+|(?:\\s+[^.,;:!?…]*)?[.,;:!?…]+\\s+)`, "u"), EK_EN = R(`^\\s*,?\\s*(?:${SAYS}\\s+[^.,;:!?…]*|(?:he|she|they|you|your \\w+|(?:an?|the) (?:\\p{Ll}+ ){1,3}?|\\p{Lu}\\p{Ll}+(?: \\p{Lu}\\p{Ll}+)?)\\s*(?:${SAYS}|${SAY})(?! and)(?:\\s[^.,;:!?…]*)?)[.,;:!?…]+\\s+`, "iu"), EK_EN2 = R(`^\\s*,?\\s*(he|she|they|you) (?:${SAYS}|${SAY}),? and\\s+(?!(?:the|an?|his|her|their|your|he|she|they|you|it)\\s)`, "iu");
const ekAt = (x, en) => (en ? x.replace(EK_EN2, "$1 ").replace(EK_EN, "") : x.replace(EK_TR, "")).replace(en ? /^and\s/ : /^ve\s/, "");
export const sozEki = (x, en) => ekAt(x, en) || x;
// Cümle tırnağın çevresinde bölünmüşse yarım kalan parça tek başına okunmaz: önündeki uç ("… Ama Seyis Hasan'a") ve ardındaki kuyruk ("demiş.", "diye bağırıyor ağa.") düşer, geri kalanı durur.
// ard: bu parça bir sözün hemen ardında · on: bir sözün hemen önünde
export function yarimAt(x, en, ard, on) {
  let y = String(x || "").replace(/\s+/g, " ").trim();
  if (on && /[\p{L}\p{N}'’)]$/u.test(y)) y = y.replace(/(^|[.!?…;])[^.!?…;]*$/u, "$1").replace(/;$/, ".");
  if (ard && /^,?\s*\p{Ll}/u.test(y)) {
    const z = ekAt(y + (/[.,;:!?…]$/.test(y) ? "" : ".") + " \u0001", en); if (z.length < y.length + 2) y = z.replace(/\s*\u0001$/, "");
    else if (/^(?:ve|and)\s/.test(y)) y = y.replace(/^\S+\s/, ""); else if (!/^(?:ama|fakat|but)\s/.test(y)) y = cumleler(y).slice(1).join(" ");
  }
  return y;
}
// Sözün yanındaki kısa anlatım ("Annen gözlerini kaçırıyor", "Yarın yeniden dene."): geriye anlamlı bir şey kalıyorsa onu, yoksa "" verir
const SON_TR = /(?:^|\s+)(?:diyor|dedi|der|soruyor|sordu)(?: ki)?$/u, SON_EN = /(?:^|\s+)(?:says|said|asks|asked)$/;
const SADE_TR = /\s+(?:anlatıyor|söylüyor|ekliyor|cevap veriyor|konuşuyor)$/u, SADE_EN = /\s+(?:tells? (?:you|him|her)|answers|replies|adds|explains|speaks)$/;   // "Kasap çırağı anlatıyor." yalnız adı yineler
export function sozNotu(x, en) {
  let C = cumleler(x), z = C[C.length - 1] || ""; const g = z.replace(/[.,;:]$/, "");
  const sade = g.replace(en ? SADE_EN : SADE_TR, "");
  if ((!/[.!?…]$/.test(z) || sade !== g) && adaylar(sade, en).some(k => k.i < 2 && k.y >= sade.length)) C.pop();   // sonda yalnız konuşanın adı kaldı ("… pirinç. Annen"): ad zaten baloncuğun başında
  else { const k = g.replace(en ? SON_EN : SON_TR, ""); if (k !== g) { C.pop(); if (k.split(/\s+/).length > 3 && !(en && ALT_BAS.test(k))) C.push(k + "."); } }   // "Bahçeden sebze getiren çocuk diyor ki" → "Bahçeden sebze getiren çocuk." · "Annen diyor ki" → ""
  const y = C.join(" ").replace(/^[\s,;:—-]+/, ""); return /\p{L}{2}/u.test(y) && y.split(/\s+/).length > 1 ? (/[.!?…"”)]$/.test(y) ? y : y + ".") : "";
}
const ALT_BAS = R(`^(?:${ALT})\\s`, "u");
// Haritada kişinin üstündeki kısa ad: unvan değil ad (Prince Selim → Selim, Dul Ayşe Hatun → Ayşe). Adı bilinmeyenin unvanı bütün kalır (Grand Vizier).
const UNVAN_ON = /^(Şehzade|Hoca|Bahçıvan|Dul|Köylü|Yetim|Şair|Müneccim|Mimar|Bezirgân|Ağabeyin|Oğlun|Prince|Your brother|Your son|The) /;
const UZUN = { "Agha of the janissaries": "Janissary agha", "Head of the palace guard": "Palace guard", "Chief of the Privy Chamber": "Privy Chamber" };
export function kisaAd(ad) {
  if (UZUN[ad]) return UZUN[ad];
  const x = String(ad).replace(UNVAN_ON, ""), [a, b = ""] = x.split(" ");
  const unvan = /^\p{Ll}/u.test(b) ? !/^(the|an?)$/.test(b) : /^(Sultan|Vizier|Admiral|Architect)$/.test(b);
  return unvan ? x.charAt(0).toUpperCase() + x.slice(1) : a.replace(/,$/, "");
}

