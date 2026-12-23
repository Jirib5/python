// Yüz ifadesini söylenen cümleden bulur: sevinç, öfke, üzüntü, korku, şüphe, şaşkınlık (Türkçe ve İngilizce).
// Hiçbiri uymazsa kişinin o günkü ruh hâli kalır.
const B = "(^|[^\\p{L}])", re = s => new RegExp(B + "(" + s + ")", "iu");
// Her satırda önce Türkçe, sonra İngilizce karşılıkları durur; yeni söz eklerken ikisine de yaz (iki dilde yüz aynı olsun)
const KURAL = [
  ["ofkeli", re("yeter!|yeter artık|sus[!.]|küstah|hain|utanma(?:z|dan|dın)|cüret|defol|haddini|öfkeden|öfkeliyim|hiddet|nasıl olur da|gözüm görmesin"
    + "|insolent|traitor|how dare|(?<!be |not )enough!|silence!|shame on|furious|get out!")],
  ["uzgun", re("rahmet|vefat|öldü(?!r)|cenaze|mersiye|kaybettik|ağlama(?!k)|ağlıyor|gözyaş|özle|keşke|acı haber|yas |hüzün|üzgün|üzüldü|yazık|kırıldı|kırdın|maalesef"
    + "|passed away|(?<!have |has )died|funeral|elegy|tears|don't cry|crying|miss(?:es|ed)? (?:him|her|you|them|home|my|your|hoca)|missed the song|if only|grief|sorry|alas|sad |god rest|(?<!a )poor (?:man|thing|boy|child|fellow)(?!'s)")],
  ["endiseli", re("korkuyorum|korkarım|korkum |korktum|tehlike|dikkat et(?!me)|dikkatli ol|aman |sakın, sakın|sakın ha|endişe|annen(?:iz)? merak|merak ettim|merak ediyor|zehir|suikast|kaçırıl|anam hasta|hasta yatıyor|huzursuz|ateşi (?:var|düş|çık)|yangın (?:var|çık|büyü)|düşman (?:kapı|geli|yaklaş)|uyku girm|uyuyam|uykularım kaç|dua ediyorum"
    + "|i(?:'m| am) afraid|i fear|danger|be careful|watch (?:your|out)|mind (?:what|not what) you|beware(?! not)|worr(?:y|ied)|poison|assassin|never, never|mother is (?:sick|ill)|lies sick|restless|fever|fire!|the enemy is|(?:can't|cannot|can not|couldn't) sleep|sleepless|i pray for")],
  ["saskin", re("aa[,!]|vay|ne dedin|ciddi mi|inanam|nasıl yani|sahi mi|olamaz|oh!|what\\?|really\\?|cannot be|unbelievable|truly\\?")],
  ["supheli", re("kim söyledi|nereden bili|emin mi|saklıyor|gizlice|gizli (?:bir|mektup|yol|geçit|kapı)|kulağıma (?:gel|çalın)|duydum ki|acaba|tuhaf|garip|şüphe(?!lenme)"
    + "|who told|how do you know|are you sure|hiding|hides its|secretly|secret (?:letter|way|passage|door|meeting)|strange(?!r)|odd |suspici|i heard that|i wonder")],
  ["mutlu", re("aferin|maşallah|çok güzel|sevindi|sevinir|sevindim|iyi ki|gülmekten|güldür|gülüm(?!s)|hah|teşekkür|sağ ol|sayende|sayenizde|razı olsun|kutlu olsun|mübarek olsun|(?:eline|elinize|emeğine|emeğinize) sağlık|bereket(?!i kaç| de olur)|hayırlı olsun|tebrik|müjde|hoş geldin|ne güzel|şükür|yiğidim"
    + "|mashallah|well done|wonderful|thank|delight|delicious|glad|good news|welcome|congratulat|laughed so|make[s]? me laugh|made me laugh|very happy|how (?:thoughtful|lovely|beautiful|kind)|(?<!loses its )bless|ha!|bravo")],
  ["gururlu", re("şan(?!s)|şeref|zafer|yiği[td]|namus|gurur|layık(?! gördün)|aslan|babana benz"
    + "|glory|(?:my|your|our|great|an) honou?r|honou?r(?:s|ed)? (?:us|me)|victor(?:y|ious)|proud|worthy(?! of it)|the brave |brave (?:man|men|lad|boy|one|heart)|lion|like your father")],
];
// Sözün yanındaki kısa anlatım yüzü doğrudan söylüyorsa o geçerlidir: "Annen hafifçe gülümsüyor", "Baban kaşlarını çatıyor"
const ANLATIM = [
  ["mutlu", re("gülüyor|gülüşüyor|gülümsü|gülümse(?!mi|me(?:d|z|m|ye))|tebessüm|sırıtıyor|gülerek|gülüp(?! geç)|gülmekten|güldü|kahkaha|yüzü (?:aydınlan|yumuş)|gözleri (?:\\p{L}+ ){0,2}parl|neşeyle|şen(?!\\p{L})|sevinçle|sevinçten"
    + "|(?:smil|laugh|grins|grinn|chuckl|snicker)(?!\\p{L}*less)|beam|face (?:lights|softens|brightens)|eyes (?:light|shine|sparkle|gleam)|cheer(?!less)|happily|leaves happy|with joy|for joy")],
  ["ofkeli", re("kaşları(?:nı)? çat|yüzü (?:bir an |birden )?(?:karar|kıpkırmızı|soğu|asık)|öfkeyle|hiddetle|bağırıyor|sesi yüksel|yumruğunu"
    + "|frown|scowl|glower|angrily|face (?:darkens|hardens|reddens|turns red|cools)|turns crimson|looks grim|shouts|shouting|you shout|slams")],
  ["duygulu", re("gözleri (?:dol|yaşar|nemlen|buğulan)|eyes (?:(?:are )?wet|fill|well|are full|mist|grow (?:moist|wet))")],   // sevinçten, minnetten dolan göz: hüzün değil
  ["uzgun", re("iç çek|yüzü gölgelen|ağlıyor|ağlamaya|ağlayarak|gözyaşı|başını önüne eği?yor|sighs|weep|crying|(?:begins|starts) to cry|in tears|face (?:clouds|falls)|hangs (?:his|her|their) head")],
  ["endiseli", re("(?:gözlerini|bakışlarını) (?:\\p{L}+ )?kaçır|sesi alçal|yutkun|yüzü (?:kül|bembeyaz|soluk|soldu|sarar)|bembeyaz kesil|titriyor|sesi titrek|titreyen|titreyerek|korkuyla|telaşla|(?:turns|goes|grows) (?:pale|white|ashen)|ashen|(?:hands|knees|voice)(?: are| is| still)* (?:shak|waver)|shaking hands|trembl|in fear|anxiously|in a panic|looks away|averts|avoids your|voice (?:drops|falls|sinks)|swallows (?:hard|once)")],
  ["saskin", re("gözleri büyü|ağzı açık|şaşkın|şaşırıp|şaşırıyor|hayretle|eyes widen|astonish|stunned|surprised|in surprise|taken aback")],
  ["supheli", re("gözlerini kıs|kaşını kaldır|narrows (?:his|her|their) eyes|raises an eyebrow")],
];
// "gülmüyor", "without smiling" gibi sözler sayılmaz; cümlenin geri kalanına bakılır
const degil = /(?:not|without|never|n't|stops?|instead of|tries to|try to) (?:\p{L}+ )?(?:smil|laugh|grin|frown)\p{L}*|(?:none of|no one|nobody)(?: \p{L}+){0,5} (?:smil|laugh|grin)\p{L}*|laugh it off|(?:smile|grin) (?:freezes|fades)|(?:gülümsemesi|gülüşü|sırıtması) (?:\p{L}+ )?(?:don|sön|sil)\p{L}*/giu;
export const anlatimYuz = n => { const s = n && n.replace(degil, " "); return (s && (ANLATIM.find(([, r]) => r.test(s)) || [])[0]) || ""; };
export function yuzOf(text, base = "sakin") {
  const s = String(text || "").replace(/<[^>]+>/g, " ");
  for (const [e, r] of KURAL) if (r.test(s)) return e;
  if (/!\s*["”»]?$/.test(s) && (base === "sakin" || base === "dusunceli")) return "gururlu";
  return base;
}
