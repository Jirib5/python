// Oyuncunun seçtiği dil: mektup animasyonundaki yazı bu dilde ve alfabede yazılır.
// Arayüz şimdilik Türkçe; diller burada büyüdükçe çeviriler eklenecek.
import { _t, LANG } from "./i18n.js";
import { settings } from "./audio.js";

// [kod, kendi adıyla, Türkçe adı, yön]
export const LANGS = [
  ["tr", _t("Türkçe"), _t("Türkçe"), "ltr"], ["ota", _t("Osmanlıca · عثمانلیجه"), _t("Osmanlı Türkçesi"), "rtl"],
  ["en", _t("English"), _t("İngilizce"), "ltr"], ["de", _t("Deutsch"), _t("Almanca"), "ltr"], ["fr", _t("Français"), _t("Fransızca"), "ltr"],
  ["es", "Español", _t("İspanyolca"), "ltr"], ["it", _t("Italiano"), _t("İtalyanca"), "ltr"], ["pt", "Português", _t("Portekizce"), "ltr"],
  ["ru", "Русский", _t("Rusça"), "ltr"], ["uk", "Українська", _t("Ukraynaca"), "ltr"], ["pl", _t("Polski"), _t("Lehçe"), "ltr"],
  ["nl", _t("Nederlands"), _t("Felemenkçe"), "ltr"], ["ro", _t("Română"), _t("Rumence"), "ltr"], ["hu", _t("Magyar"), _t("Macarca"), "ltr"],
  ["el", "Ελληνικά", _t("Yunanca"), "ltr"], ["bs", _t("Bosanski"), _t("Boşnakça"), "ltr"], ["sq", _t("Shqip"), _t("Arnavutça"), "ltr"],
  ["sv", _t("Svenska"), _t("İsveççe"), "ltr"], ["az", "Azərbaycanca", _t("Azerbaycan Türkçesi"), "ltr"], ["uz", "Oʻzbekcha", _t("Özbekçe"), "ltr"],
  ["kk", "Қазақша", _t("Kazakça"), "ltr"], ["ar", "العربية", _t("Arapça"), "rtl"],
  ["fa", "فارسی", _t("Farsça"), "rtl"], ["ur", "اردو", _t("Urduca"), "rtl"], ["hi", "हिन्दी", _t("Hintçe"), "ltr"],
  ["id", _t("Bahasa Indonesia"), _t("Endonezce"), "ltr"], ["ja", "日本語", _t("Japonca"), "ltr"], ["zh", "中文", _t("Çince"), "ltr"], ["ko", "한국어", _t("Korece"), "ltr"],
];

// Mektup: başlık ve altı satır (ağabeye yazılan aynı mektup, her dilde)
const L = {
  tr: ["Bismillâhirrahmânirrahîm", "Saadetli kardeşim hazretlerine,", "selam ve duadan sonra malûm ola ki", "bu tarafta cümlemiz sıhhat ve afiyetteyiz.", "Pederimiz hazretleri dahi hayır iledirler.", "Sizi gayet özledik, mektubunuza muntazırız.", "Bâki, daima Hak Teâlâ hıfzeylesin."],
  ota: ["بسم الله الرحمن الرحیم", "سعادتلو قرنداشم حضرتلرینه", "سلام و دعادن صکره معلوم اوله که", "بو طرفده جمله مز صحت و عافیتده یز", "پدرمز حضرتلری دخی خیر ایله درلر", "سزی غایت اوزلدك، مکتوبکزه منتظرز", "باقی دائم حق تعالی حفظ ایلیه"],
  en: ["In the Name of God, the Merciful", "To my most fortunate brother,", "after greetings and prayers, be it known", "that all of us here are in good health.", "Our noble father, too, is well.", "We miss you dearly and await your letter.", "May God Almighty keep you always."],
  de: ["Im Namen Gottes, des Barmherzigen", "An meinen hochgeschätzten Bruder,", "nach Gruß und Gebet sei dir kundgetan,", "dass wir hier alle wohlauf sind.", "Auch unserem Vater geht es gut.", "Wir vermissen dich und warten auf deinen Brief.", "Gott der Allmächtige behüte dich stets."],
  fr: ["Au nom de Dieu, le Miséricordieux", "À mon très cher frère,", "après le salut et les prières, sache", "que nous sommes tous ici en bonne santé.", "Notre père, lui aussi, se porte bien.", "Tu nous manques ; nous attendons ta lettre.", "Que Dieu Tout-Puissant te garde toujours."],
  es: ["En el nombre de Dios, el Misericordioso", "A mi muy querido hermano,", "tras el saludo y las oraciones, sabe", "que aquí todos gozamos de buena salud.", "Nuestro padre también se encuentra bien.", "Te echamos de menos y esperamos tu carta.", "Que Dios Todopoderoso te guarde siempre."],
  it: ["Nel nome di Dio, il Misericordioso", "Al mio carissimo fratello,", "dopo il saluto e le preghiere, sappi", "che qui stiamo tutti in buona salute.", "Anche nostro padre sta bene.", "Ci manchi molto; attendiamo la tua lettera.", "Che Dio Onnipotente ti protegga sempre."],
  pt: ["Em nome de Deus, o Misericordioso", "Ao meu querido irmão,", "depois das saudações e orações, saiba", "que aqui estamos todos com saúde.", "Nosso pai também está bem.", "Sentimos sua falta e esperamos sua carta.", "Que Deus Todo-Poderoso o guarde sempre."],
  ru: ["Во имя Бога Милостивого", "Любезному брату моему,", "после приветствий и молитв да будет ведомо,", "что все мы здесь в добром здравии.", "Батюшка наш также благополучен.", "Мы очень скучаем и ждём твоего письма.", "Да хранит тебя Всевышний всегда."],
  uk: ["В ім'я Бога Милосердного", "Любому братові моєму,", "після вітання й молитов нехай буде відомо,", "що всі ми тут при доброму здоров'ї.", "Наш батько також у доброму здоров'ї.", "Ми дуже сумуємо й чекаємо твого листа.", "Хай береже тебе Всевишній завжди."],
  pl: ["W imię Boga Miłosiernego", "Do mego najdroższego brata,", "po pozdrowieniach i modlitwach wiedz,", "że wszyscy tutaj jesteśmy zdrowi.", "Nasz ojciec również ma się dobrze.", "Bardzo tęsknimy i czekamy na twój list.", "Niech Bóg Wszechmogący zawsze cię strzeże."],
  nl: ["In de naam van God, de Barmhartige", "Aan mijn zeer geliefde broeder,", "na groet en gebed zij u bekend", "dat wij hier allen in goede gezondheid zijn.", "Ook onze vader maakt het goed.", "Wij missen u zeer en wachten op uw brief.", "Moge God de Almachtige u altijd behoeden."],
  ro: ["În numele lui Dumnezeu, Cel Milostiv", "Preaiubitului meu frate,", "după salut și rugăciuni, să știi", "că noi toți aici suntem sănătoși.", "Și tatăl nostru este bine.", "Ne este dor de tine și îți așteptăm scrisoarea.", "Dumnezeu Atotputernic să te păzească mereu."],
  hu: ["Isten, a Könyörületes nevében", "Szeretett bátyámnak,", "köszöntés és imádság után tudd meg,", "hogy itt mindannyian jó egészségben vagyunk.", "Atyánk is jól van.", "Nagyon hiányzol, várjuk leveledet.", "A Mindenható Isten óvjon mindig."],
  el: ["Εν ονόματι του Θεού του Ελεήμονος", "Στον πολυαγαπημένο μου αδελφό,", "μετά από χαιρετισμούς και ευχές, να ξέρεις", "πως όλοι εδώ είμαστε καλά στην υγεία μας.", "Και ο πατέρας μας είναι καλά.", "Μας λείπεις πολύ· περιμένουμε το γράμμα σου.", "Ο Παντοδύναμος Θεός να σε φυλάει πάντα."],
  bs: ["U ime Boga, Milostivog", "Mom dragom bratu,", "nakon selama i dove, neka ti je znano", "da smo ovdje svi zdravi i dobro.", "I naš otac je dobro.", "Mnogo nam nedostaješ, čekamo tvoje pismo.", "Neka te Svemogući Bog uvijek čuva."],
  sq: ["Në emër të Zotit, Mëshiruesit", "Vëllait tim të dashur,", "pas përshëndetjes dhe lutjes, dije", "se këtu jemi të gjithë mirë me shëndet.", "Edhe babai ynë është mirë.", "Na ke marrë shumë mall, presim letrën tënde.", "Zoti i Plotfuqishëm të ruajttë gjithmonë."],
  sv: ["I Guds, den Barmhärtiges, namn", "Till min käre broder,", "efter hälsningar och böner vare det känt", "att vi alla här är vid god hälsa.", "Även vår fader mår väl.", "Vi saknar dig och väntar på ditt brev.", "Må Gud den Allsmäktige alltid bevara dig."],
  az: ["Bismillahirrahmanirrahim", "Əziz və bəxtiyar qardaşıma,", "salam və duadan sonra məlum olsun ki,", "bu tərəfdə hamımız sağ-salamatıq.", "Atamız da xeyir ilədir.", "Səni çox darıxdıq, məktubunu gözləyirik.", "Allah səni həmişə qorusun."],
  uz: ["Mehribon Alloh nomi bilan", "Aziz va baxtli akamga,", "salom va duodan so'ng ma'lum bo'lsinki,", "bu tarafda barchamiz sog'-salomatmiz.", "Otamiz ham yaxshilar.", "Sizni juda sog'indik, maktubingizni kutamiz.", "Alloh taolo sizni doimo asrasin."],
  kk: ["Мейірімді Алланың атымен", "Қадірлі ағама,", "сәлем мен дұғадан кейін мәлім болсын,", "мұнда бәріміз аман-есенбіз.", "Әкеміз де жақсы.", "Сізді қатты сағындық, хатыңызды күтеміз.", "Алла тағала сізді әрдайым сақтасын."],
  ar: ["بسم الله الرحمن الرحيم", "إلى أخي العزيز السعيد،", "بعد السلام والدعاء، ليكن معلومًا", "أننا جميعًا هنا في صحة وعافية.", "ووالدنا أيضًا بخير.", "اشتقنا إليك كثيرًا وننتظر رسالتك.", "حفظك الله تعالى دائمًا."],
  fa: ["به نام خداوند بخشنده مهربان", "به برادر گرامی و نیک‌بختم،", "پس از سلام و دعا معلوم باد", "که همه ما در این سو تندرست هستیم.", "پدرمان نیز به خیر و سلامت است.", "بسیار دلتنگ توییم و چشم‌به‌راه نامه‌ات.", "خداوند همواره نگهدارت باد."],
  ur: ["بسم اللہ الرحمن الرحیم", "میرے نہایت عزیز بھائی کے نام،", "سلام اور دعا کے بعد معلوم ہو", "کہ ہم سب یہاں خیریت سے ہیں۔", "ہمارے والد صاحب بھی خیریت سے ہیں۔", "آپ کی بہت یاد آتی ہے، خط کا انتظار ہے۔", "اللہ تعالیٰ آپ کو ہمیشہ اپنی حفاظت میں رکھے۔"],
  hi: ["दयालु ईश्वर के नाम से", "मेरे परम प्रिय भाई को,", "सलाम और दुआ के बाद विदित हो", "कि यहाँ हम सब कुशलपूर्वक हैं।", "हमारे पिताजी भी कुशल से हैं।", "आपकी बहुत याद आती है, पत्र की प्रतीक्षा है।", "सर्वशक्तिमान ईश्वर सदा आपकी रक्षा करे।"],
  id: ["Dengan nama Allah Yang Maha Pengasih", "Kepada saudaraku yang tercinta,", "setelah salam dan doa, ketahuilah", "bahwa kami semua di sini sehat walafiat.", "Ayah kita pun dalam keadaan baik.", "Kami sangat merindukanmu dan menanti suratmu.", "Semoga Allah Yang Maha Kuasa selalu menjagamu."],
  ja: ["慈悲深き神の御名において", "親愛なる兄上へ", "ご挨拶と祈りの後に申し上げます。", "こちらは皆、息災に暮らしております。", "父上もご健勝です。", "兄上を恋しく思い、お便りをお待ちしております。", "全能の神が常に兄上をお守りくださいますように。"],
  zh: ["奉至仁至慈的真主之名", "致吾敬爱之兄长：", "问安祈福之后，谨告", "此间众人皆安好无恙。", "父亲大人亦安康。", "甚为想念，盼兄来信。", "愿全能之主永远护佑兄长。"],
  ko: ["자비로우신 하나님의 이름으로", "사랑하는 형님께", "인사와 기도를 올린 뒤 알려드립니다.", "이곳의 저희 모두는 건강합니다.", "아버님께서도 평안하십니다.", "형님이 몹시 그립고 편지를 기다립니다.", "전능하신 하나님께서 늘 형님을 지켜 주시길."],
};

// Mektup dili ayrı bir ayardır (mlang); seçilmediyse arayüz diliyle yazılır
export const lang = () => settings.mlang || settings.lang || LANG;
export const langInfo = (c = lang()) => LANGS.find(l => l[0] === c) || LANGS[0];
export function letterScript(c = lang()) {
  const t = L[c] || L.tr, info = langInfo(c), rtl = info[3] === "rtl";
  const arabic = ["ota", "ar", "fa", "ur"].includes(c);
  const cjk = ["ja", "zh", "ko"].includes(c);
  return {
    head: t[0], lines: t.slice(1), rtl,
    font: arabic ? _t('Amiri, "Noto Naskh Arabic", "Scheherazade New", "Times New Roman", serif')
      : cjk ? _t('"Noto Serif CJK JP", "Noto Serif SC", "Songti SC", "MS Mincho", serif')
      : c === "hi" ? _t('"Noto Serif Devanagari", "Mangal", serif')
      : _t('"Cormorant Garamond", Spectral, Georgia, serif'),
    italic: !arabic && !cjk && c !== "hi",
  };
}
export function setLang(c) { settings.lang = c; try { localStorage.setItem("throne_settings", JSON.stringify(settings)); } catch (e) {} }
