// Adı olmayan konuşanın yüzü (2.5.2): köylü, çavuş, tüccar, yaşlı kadın… işine ve yaşına göre çizilir; aynı ad hep aynı yüzü alır.
// Eskiden onların sözü, önde duran başka birinin (çoğu kez babanın) yüzünün yanında çıkıyordu. Adı kimdir.js bulur, scenes.js çizer.
const TEN = ["#dcae8c", "#d2a07a", "#c8946a", "#b9805a"], KIR = ["#6a5236", "#5a4a34", "#7a6a4a", "#4a4a38"], SAKAL = ["#2a1a10", "#4a3422", "#5a4a3a", "#3a2414"], GOZ = ["#4a3020", "#3a2a1a", "#5a6238", "#4a6272"];
// [ad kalıbı (küçük harfle, iki dil), görünüş]; dizi verilen özellik ada göre seçilir. İlk uyan geçerli: kadın ve çocuk işinden önce bakılır.
const TUR = [
  [/hüsrev/, { age: 40, skin: "#c08458", robe: "#5a2a22", trim: "#b8963a", inner: "#9aa0a8", hat: "kulah", cap: "#b8322a", mustache: true, beard: "#2a1a10", beardLen: 0.5, mail: true }],
  [/kör hasan|blind hasan/, { age: 54, skin: "#b87e56", robe: "#5a5044", trim: "#8a7a5a", inner: "#cfc2a4", hat: "sarik", beard: "#8a8478", beardLen: 0.7, eye: "#ccd4d6" }],
  [/valide|sultan|hatun/, { woman: true, age: 48, skin: "#ecc9ad", robe: "#5a2a4a", trim: "#f0d79a", inner: "#f4e6cc", hat: "yasmak", cap: "#7a1f3a", jewel: true, scarf: "#f7f0e2", pearls: true }],
  [/kadın|dul|ebe|dadı|nine|kalfa|woman|widow|midwife|nurse|kız|girl|maid|cariye/, { woman: true, age: 36, skin: ["#ecc9ad", "#e2bb9c", "#d9ac8a"], robe: ["#5a4a6a", "#2f5a5a", "#7a3a3a", "#4a5a3a"], trim: "#c9b07a", inner: "#efe4cc", hat: "yasmak", scarf: ["#f4ead6", "#efd9cf", "#dfe6e2", "#e9dcc0"] }],
  [/çocuk|oğlan|çıra[kğ]|boy|child|lad(?![iy])|apprentice/, { age: 12, skin: TEN, robe: ["#6a5a44", "#5a4634", "#3a5a5a", "#7a4a2a"], trim: "#8a7a5a", inner: "#d8ccb0", hat: "takke", cap: ["#8a3a2a", "#3a5a6a", "#efe8dc", "#5a6a3a"], beardLen: 0 }],
  [/papaz|priest/, { age: 58, skin: "#e2bc9c", robe: "#1e1e24", trim: "#5a5a60", inner: "#2a2a30", hat: "kulah", cap: "#1a1a1e", wrap: false, hh: 0.78, beard: "#bdb6aa", beardLen: 1.2 }],
  [/elçi|envoy/, { age: 40, skin: "#e8c4a8", robe: "#2a2a34", trim: "#c9a24a", inner: "#f4ecdc", hat: "frenk", cap: "#1a1a22", mustache: true, beard: "#6a4a2a", beardLen: 0.3 }],
  [/çavuş|usher/, { age: 40, skin: "#d2a07a", robe: "#7a1f2b", trim: "#c9a24a", inner: "#e8dcc4", hat: "kulah", cap: "#f4ede0", mustache: true, beard: "#3a2a1a", beardLen: 0.3 }],
  [/muhafız|nöbetçi|asker|yeniçeri|bekçi|gözcü|guard|sentry|soldier|janissary|watchman|lookout/, { age: 31, skin: TEN, robe: ["#24406e", "#7a1f2b", "#2f5a3a"], trim: "#c9a24a", inner: "#e8dcc4", hat: "bork", mustache: true, beard: SAKAL, beardLen: 0.12 }],
  [/sipahi/, { age: 37, skin: TEN, robe: ["#6a2a22", "#3a4a6a", "#5a3a22"], trim: "#c9a24a", inner: "#e6d6b6", hat: "kulah", cap: "#b8322a", mustache: true, beard: SAKAL, beardLen: 0.35 }],
  [/haberci|messenger/, { age: 28, skin: "#c48a62", robe: "#7a4a22", trim: "#8a6a3a", inner: "#d8c8a8", hat: "kulah", cap: "#8a6a40", mustache: true, beard: "#2a1a10", beardLen: 0.12 }],
  [/imam|vaiz|preacher|mütevelli|trustee|hademe/, { age: 55, skin: TEN, robe: ["#2a4a3a", "#3a3a4a", "#4a3a2a"], trim: "#c9a24a", inner: "#efe6d0", hat: "orfi", beard: ["#cfcac0", "#8a8478", "#4a3a2a"], beardLen: 0.95 }],
  [/paşa|pasha/, { age: 56, skin: TEN, robe: ["#3d5a44", "#5a2a3a", "#2c3f6a"], trim: "#e3c06a", inner: "#efe4cc", hat: "kallavi", beard: ["#cfcac0", "#6a5a4a"], beardLen: 0.95, fur: "#7a5a3a" }],
  [/mimar|architect/, { age: 60, skin: "#dcae8c", robe: "#2c3f5a", trim: "#d8cfa8", inner: "#efe8d8", hat: "orfi", beard: "#d8d2c8", beardLen: 1 }],
  [/tüccar|bezzaz|sarraf|kuyumcu|kaftancı|terzi|merchant|trader|draper|moneychanger|jeweller|kaftan|tailor/, { age: 48, skin: TEN, robe: ["#2a5a5a", "#5a2a4a", "#7a5a1e", "#3a3a6a"], trim: "#e3c06a", inner: "#efe4cc", hat: "sarik", beard: ["#5a4a3a", "#8a3a1a", "#2a1a10", "#8a8478"], beardLen: 0.8, fur: "#6a4a2e" }],
  [/tellak|hamamcı|bath|attendant/, { age: 38, skin: TEN, robe: "#e6dcc6", trim: "#8a3a2a", inner: "#f6f0e2", hat: "takke", cap: "#f4ede0", mustache: true, beard: SAKAL, beardLen: 0.15 }],
  [/fırıncı|ekmekçi|aşçı|kahveci|baker|cook|coffee/, { age: 44, skin: TEN, robe: "#e6dcc6", trim: ["#8a3a2a", "#2f5a3a", "#3a4a6a"], inner: "#f6f0e2", hat: "sarik", mustache: true, beard: SAKAL, beardLen: 0.4 }],
  [/şair|meddah|hayalî|poet|storyteller|puppet/, { age: 46, skin: TEN, robe: ["#6a2a3a", "#2a4a5a"], trim: "#c9a24a", inner: "#ece2cc", hat: "sarik", beard: SAKAL, beardLen: 0.6 }],
  [/ağa|agha|bey|sahibi|owner/, { age: 50, skin: TEN, robe: ["#4a2a5a", "#5a2418", "#2f4a3a"], trim: "#c9a24a", inner: "#efe4cc", hat: "kavuk", top: ["#4a2a5a", "#7a2a1a", "#2f4a3a"], mustache: true, beard: SAKAL, beardLen: 0.65, fur: "#5a3a22" }],
  [/usta|demirci|kasap|berber|bakkal|manav|kaptan|master|smith|butcher|barber|grocer|captain/, { age: 46, skin: TEN, robe: ["#4a5a3a", "#5a4630", "#3a4a5a"], trim: "#a8885a", inner: "#ece0c4", hat: "takke", cap: ["#e8dcc4", "#7a3a2a", "#3a3a4a"], mustache: true, beard: SAKAL, beardLen: 0.55 }],
], KOYLU = { age: 45, skin: ["#c08a62", "#b87e56", "#b9805a"], robe: KIR, trim: "#8a7a5a", inner: "#d8ccb0", hat: "kulah", cap: ["#b8a47c", "#8a6a40", "#9a8a6a"], mustache: true, beard: SAKAL, beardLen: 0.5 };

const ALT = { full: true, plume: null, fur: null, brow: undefined, hair: undefined }, onbellek = new Map();
export function yabYuz(ad) {
  if (onbellek.has(ad)) return onbellek.get(ad);
  const k = String(ad || "").replace(/İ/g, "i").toLowerCase(); let n = 7; for (const c of k) n = (n * 31 + c.codePointAt(0)) >>> 0;
  const L = { ...ALT, eye: GOZ }, t = TUR.find(([re]) => re.test(k)); Object.assign(L, t ? t[1] : KOYLU);
  let i = 0; for (const o in L) if (Array.isArray(L[o])) L[o] = L[o][(n >>> (2 * i++)) % L[o].length];
  if (/yaşlı|ihtiyar|koca |nine|dede|\bold\b|elder|white-bearded/.test(k)) { L.age = 68; if (!L.woman && L.beardLen) { L.beard = "#e6e1d8"; L.beardLen = Math.max(1, L.beardLen); } }
  else if (/genç|young/.test(k)) { L.age = 20; if (L.beardLen) L.beardLen = 0.08; }
  else if (/kız|girl|maid|cariye/.test(k)) L.age = 17; else if (/çıra[kğ]|apprentice|butcher's boy/.test(k)) L.age = 15; else if (/küçük|small|little/.test(k)) L.age = 9;
  onbellek.set(ad, L); return L;
}
