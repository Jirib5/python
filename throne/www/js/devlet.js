// Devlet idaresi verileri: vergi kalemleri, imar yapıları, harp teknolojileri. Bağımlılığı yoktur.

// [id, adı, gelirdeki payı, olağan oran %, açıklama]
export const SECTORS = [
  ["tarim", "Tarım (öşür ve resm-i çift)", 0.34, 10, "Köylünün ürününden alınan onda bir. Tımarlı sipahinin geliri de buradan gelir."],
  ["ticaret", "Çarşı ve dükkanlar (bac)", 0.15, 4, "Pazar ve dükkan vergisi. Muhtesib denetler; narhı o koyar."],
  ["zanaat", "Esnaf ve loncalar (ihtisab)", 0.11, 3, "Dokumacı, demirci, debbağ… Loncaların ödediği resimler."],
  ["gumruk", "Gümrük ve iskeleler", 0.14, 5, "Limanlardan geçen maldan alınan pay. Çok artarsa kaçakçılık başlar."],
  ["cizye", "Cizye", 0.16, 8, "Gayrimüslim tebaanın baş vergisi. Balkan köylerinin sabrı sınırlıdır."],
  ["maden", "Madenler ve darphane", 0.10, 6, "Sırp ve Bosna gümüş madenleri, darphane kârı."],
];
export const SECTOR = Object.fromEntries(SECTORS.map(s => [s[0], s]));
// oran olağanın üstüne çıktıkça bir kısmı kaçar
export const compliance = (rate, def) => Math.max(0.35, 1 - Math.max(0, (rate - def) / def) * 0.32);
export const satTarget = (rate, def) => Math.max(0, Math.min(100, 74 - (rate - def) / def * 42));

// imar: [id, adı, fiyat (gelir katı), şartlar, etkiler]
export const BUILDINGS = [
  { id: "cami", name: "Selâtin camii", icon: "cami", cost: 22, max: 1, info: "Padişah adına cami ve külliye. Huzur ve şan getirir, devlet nizamını yükseltir.", fx: { unrest: -0.012, nizam: 0.04, pres: 0.08 } },
  { id: "medrese", name: "Medrese", icon: "medrese", cost: 12, max: 1, info: "Kadı ve müderris yetiştirir. Rüşveti azaltır, adaleti güçlendirir.", fx: { rusvet: -0.08, nizam: 0.02 } },
  { id: "imaret", name: "İmaret ve aşevi", icon: "imaret", cost: 9, max: 1, info: "Fakire sıcak çorba. Kıtlıkta halkı ayakta tutar.", fx: { unrest: -0.015, tarim: 2 } },
  { id: "kervansaray", name: "Kervansaray", icon: "han", cost: 10, max: 1, info: "Kervan yolunda güvenli konak. Şehrin ticaret gelirini artırır.", fx: { inc: 0.22, ticaret: 2 } },
  { id: "bedesten", name: "Bedesten ve arasta", icon: "bedesten", cost: 14, max: 1, info: "Kubbeli kapalı çarşı. Değerli mallar burada el değiştirir.", fx: { inc: 0.3, ticaret: 3, zanaat: 2 } },
  { id: "kisla", name: "Kışla", icon: "kisla", cost: 12, max: 1, info: "Asker kaynağını artırır; burada toplanan askerin morali yüksek olur.", fx: { mp: 6000, disiplin: 0.03 } },
  { id: "tersane", name: "Tersane", icon: "tersane", cost: 16, max: 1, port: true, info: "Kızak ve havuzlar. Bu limanda gemi yapımı ucuzlar; donanma eğitimi burada yapılır.", fx: { ship: 0.35 } },
  { id: "tophane", name: "Tophane", icon: "tophane", cost: 20, max: 1, info: "Top dökümhanesi. Topçu teknolojisini geliştirmek için en az bir tophane gerekir.", fx: { top: 1 } },
  { id: "kopru", name: "Taş köprü", icon: "kopru", cost: 8, max: 1, info: "Mimar Sinan usulü taş köprü. Ordular ve kervanlar daha hızlı geçer.", fx: { inc: 0.08, speed: 1 } },
];
export const BUILDING = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));

// harp teknolojisi: seviye başına fiyat (gelir katı) ve etki
export const TECHS = [
  { id: "top", name: "Topçuluk", max: 3, cost: [18, 30, 46], need: "tophane", levels: ["Şahi toplar", "Balyemez kuşatma topları", "Hafif sahra topları"], info: "Meydanda ve kuşatmada güç. Her seviye kuşatmayı %12, meydanı %5 hızlandırır." },
  { id: "tufek", name: "Tüfek ve talim", max: 3, cost: [14, 24, 38], levels: ["Fitilli tüfek", "Yeniçeri atış talimi", "Tüfekli sekban bölükleri"], info: "Her seviye kara ordusuna %4 güç katar." },
  { id: "tersane", name: "Gemi inşası", max: 3, cost: [16, 28, 44], need: "tersane", levels: ["Kadırga ustaları", "Mavna (ağır kadırga)", "Kalyon"], info: "Her seviye deniz savaşında %6 güç. Kalyon açık denizde üstünlük sağlar." },
  { id: "bahriye", name: "Bahriye eğitimi", max: 3, cost: [10, 18, 28], need: "tersane", levels: ["Kürekçi talimi", "Leventlerin nişancılığı", "Pîrî Reis'in haritaları"], info: "Her seviye donanma moralini daha hızlı toparlar ve deniz gücüne %4 katar." },
];
export const TECH = Object.fromEntries(TECHS.map(t => [t.id, t]));
// Bir yıl sonra açılan teknoloji: tarihe bağlı kal
export const TECH_YEAR = { top: [1566, 1574, 1590], tufek: [1566, 1578, 1592], tersane: [1566, 1572, 1585], bahriye: [1566, 1575, 1588] };
