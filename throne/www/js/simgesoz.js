// Seçenek yazısından simge: her dilin kendi söz listesi.
// Eskiden iki dil tek kuralla aranıyordu: "Look at the map" yazısında at, "Kuyuya git" yazısında yatak, "Yanına otur" yazısında ilaç şişesi çıkıyordu.
// Listede "söz" tam sözü, "söz*" o harflerle başlayan sözü, "^söz" cümlenin ilk sözünü, "söz$" son sözünü arar. İlk uyan satır kazanır.
import { isEN } from "./i18n.js";

// ---------------------------------------------------------------- şehzade: ne iş yapılacak
const TR = [
  ["tac", "huzuruna çık*"], ["onay", "kabul et*|^evet|^tamam|^anladım"], ["kumsaati", "şimdi değil*|şimdilik bırak*|sonra karar*|^biraz düşün*"],
  ["geri", "^vazgeç*|^geri dön*|geri$|ana menüye dön*|başa dön*"],
  ["cik", "^ayrıl*|ayrıl$|dışarı çık*|bahçeden çık*|şehre çık*|çarşıya çık*|odadan çık*|al çık$|sofradan kalk*|sofradan erken*"],
  ["zar", "zar|zarı|zarları|mangala*"], ["satranc", "satranç*|akıl oyunu*|bilmece*"],
  ["kaftan", "gardırop*|gardırob*|kaftan*|giyin*|kürk|kürkü*"], ["firca", "tımar et*|tımarla*|kaşağı*"], ["yem", "yemle*|yulaf*|arpa|arpayı"],
  ["kilic", "düello*|kılıç*|kılıcı*|kılıcını*|cirit*|dövüş*|savaşa gir*"], ["ok", "ok|okla*|okçu*|okmeydan*|yayı*|yayını"], ["av", "av|ava|avı|avda|avlan*|avcı*"],
  ["at", "at *|rüzgâr'a*|yıldırım'a*|ata|atı|atın|atını|atına|atlar*|atlı*|kırat*|karayel*|yarış*|dörtnala*|eyer*|tayı|ahır*"], ["kos", "koş|koşu|koşarak|koşup|koşmaya"],
  ["harita", "harita*|diyar*|atlas*|kervanın yük*"], ["mektup", "mektup*|mektub*|ulak*|ulağ*|ferman*|ulağa"], ["kitap", "defter*|kitap*|kitab*|oku|okuma*|okut*|siyâset*|ders|dersi*|derse|tarif*|cetvel*|kütüphane*|zîc*|ziç*|belge*|sayfa*|mevlid*"],
  ["hamam", "hamam*|terle*|yıkan*|tellak*|tellağ*|göbek taş*|soğuk su*"], ["yatak", "yatağ*|yatak*|uyu|uyumaya|uykuya*|yat"], ["sedir", "sedir*|uzan|dinlen|dinlenmek|dinlenmeye|minder*"], ["goz", "ağlı*"],
  ["kazan", "pişir*|yemeğin sırrı*|aşçı*|mutfa*"], ["tabak", "böre*|tandır*|zerde*|pilav*|keşkek*|sarma*|çorba*|kurban et*|pide*|kebap*|kebab*|şerbet*|öğün*|yemek|yemeğe|yemeği*|ye|ekmek*|ekmeğ*|somun*|aşevi*|imaret*|helva*|aşure*"],
  ["sofra", "sofra*|ziyafet*|iftar*"], ["hediye", "hediye*|armağan*|ihsan*"], ["kese", "akçe*|altın*|rüşvet*|satın*|bahşiş*|kese|keseyi|kesesi*|para|parayı|parası*|öde*|borç*|borc*|vergi*|harçlı*|ödül*"],
  ["sifa", "hekim*|şurup*|şurub*|muayene*|otlar*|hasta|hastayı|hastalar*|hastalık*|ilaç*|şifa*|yara|yarayı|yarası*"],
  ["cami", "namaz*|cami*|dua|dua et*|duası*|kandil gecesi*|vakıf*|medrese*"], ["divan", "divan*|arzuhal*|dilekçe*|meclis*"],
  ["sandik", "sandık*|sandığ*|heybe*|dolab*|dolap*|kervan*"], ["kulak", "dinle*|kulak*"], ["fener", "gece*|fener*|karanlı*|kandil*|meşale*|karagöz*"], ["goz", "keşfet*|ara|araştır*|gözle|gözlet*|gözlemle*|görmezden gel*|izle*|seyret*|bak|bakın*|incele*|teftiş*|ayna*"],
  ["lale", "affet*|elini öp*|bahçe|bahçeye|bahçede*|bahçeyi*|çiçek*|lale|laleler*|gül|gülü|güller*"], ["ayak", "yürü*|dolaş*|gez|gezin*|gezisi*|şehre in*|peşine düş*|takip*|uzaklaş*"],
  ["ney", "ney|neyzen*|ney çal*|saz|sazı*|şiir*|beyit*|gazel*|kaside*|şarkı*|türkü*"], ["gemi", "gemi*|kayık*|kadırga*|deniz*"],
  ["tac", "taht|tahta çık*|tahta otur*|tahtı|tahtına|padişah*|culus*|cülus*|saltanat*"], ["kalem", "yaz|yazı|yazdır*|yazıp|günlü*|imzala*"], ["kapi", "kapı|kapısı*|kapıya|kapıyı|kapıda|kapıdan|gir|girdi|içeri*|katıl"],
  ["sir", "sır|sırrı*|sırlar*|sırdaş*|ipucu*|gizli*|gizlice*|mührü*|mühür*|casus*"], ["konus", "konuş*|sohbet*|sor|sorul*|söyle*|anlat*|haber ver*|müjde*|özür*|rica*|iste|öner*|ikna*|selam*|uyar|demek*|cevap*|danış*|karşılık ver*|usta ile$|^bahçıvanla$|de$"],
  ["ayak", "git|gidip"],
];
const EN = [
  ["tac", "before your father*|father's presence"], ["cami", "his prayer*|his blessing*"], ["onay", "^accept|^accept his*|^accept the*|^yes|^ok|^got it*"], ["kumsaati", "^not now*|leave it for now*|decide later*|^think a little*"],
  ["geri", "^back$|^back to*|^never mind*|^go back*|^cancel*|^give up*|^turn back*"],
  ["cik", "^leave$|^leave the*|^leave now*|^leave quietly*|and leave$|^go out*|^get out*|^step outside*|^slip out*|candle and go"],
  ["zar", "dice|mangala*"], ["satranc", "chess*|mind game*|brain teaser*|riddle*"],
  ["kaftan", "wardrobe*|kaftan*|robe|robes|fur|furs|get dressed"], ["firca", "^groom*|curry comb*|brush him*|brush her*|brush your*"], ["yem", "oats|barley|feed him|feed your horse"],
  ["kilic", "duel*|sword*|jereed*|javelin*|fight|go to war*"], ["ok", "archery*|arrow|arrows|archer*|bow and*|okmeydanı*"], ["av", "hunt*|falcon*"],
  ["at", "horse*|ride|rides|riding|rider*|race|races|racing|saddle|gallop*|stables|foal|kırat*|karayel*"], ["kos", "run|running"],
  ["harita", "map|maps|atlas*|southern lands|distant lands|caravan's goods*"], ["mektup", "letter|letters|courier*|decree*"], ["kitap", "book*|notebook*|chronicle*|document*|read|reread|reading|ledger*|register*|lesson*|study|studying|recipe*|library*|city table|star tables"],
  ["hamam", "bath|baths|bathhouse*|bathe|sweat*|wash|cold water*|marble slab*"], ["yatak", "bed|to sleep|sleep"], ["sedir", "lie on*|lie down*|rest|recline*|nap|cushion*"], ["goz", "crying|weeping"],
  ["kazan", "cook|cooks|cooking|secret of a dish*|the kitchen*|the kitchens*"], ["tabak", "böre*|tandır*|zerde*|pilaf*|tandoor*|keşkek*|stuffed*|soup*|pudding*|vine leaves*|meal*|eat|food|bread|flatbread*|sacrificial meat*|loaf|kebab*|sherbet*|halva*"],
  ["sofra", "dinner*|supper*|table"], ["hediye", "gift|gifts|present|give an envoy*"], ["kese", "akçe|gold|bribe*|buy|money|pay|pays|purse*|coin|coins|coinage|debt*|tax|taxes|bonus|^reward*|borrow*|banker*"],
  ["sifa", "physician*|syrup*|herb|herbs|patients|the patient|medicine*|sick|ill|illness|wound|wounds|healing"],
  ["cami", "pray*|mosque*|holy night*|charity*|madrasa*"], ["divan", "evening gathering*|council*|petition*|the divan|to the divan"],
  ["sandik", "chest|chests|saddlebag*|the box|trunk|caravan*"], ["ayak", "walk on$"], ["kulak", "listen*|eavesdrop*|overhear*|hear"], ["fener", "night|tonight*|torch|karagöz*|lantern*|the dark|in the dark|lamplight*"], ["goz", "look|explore*|find out*|search*|watch*|investigat*|examine*|inspect*|peek*|gaze*|mirror*"],
  ["lale", "forgive*|kiss|garden|gardens|flower*|tulip*|rose|roses"], ["ayak", "walk*|stroll*|follow*|wander*|trip|browse*"],
  ["ney", "flute*|ney|lute|poem*|poetry|couplet*|ghazal*|song*|sing"], ["gemi", "ship|ships|boat|boats|galley*|open sea|into the sea"],
  ["tac", "reign|throne*|padishah*|accession*|sultanate*|the sultan"], ["kalem", "write*|writing|diary*|sign|dictate*"], ["kapi", "go inside*|door|doors|gate|gates|enter|entered|come in|join|step inside"],
  ["sir", "secret|secrets|clue*|hint|hints|seal|spy|quietly|hidden"], ["konus", "talk*|ask|asks|chat*|tell|say|speak*|greet*|apolog*|answer*|request|plea|demand an account*|warn|persua*|offer*|favour|give your own view|make amends*"],
  ["ayak", "^go to*|^go*"],
];

// ---------------------------------------------------------------- padişah: kararın ne olduğu
const KTR = [
  ["onay", "^kabul et|^kabul|^tamam|^evet|^razı ol*"],
  ["geri", "reddet*|geri çevir*|^hayır*|^vazgeç*"],
  ["terazi", "kısas*|kadı|kadıya|kadıyı|kadılar*|adalet*|hüküm*|hükm*|mahkeme*|kanun*|terazi*|hakkı*|hakkını"],
  ["goz", "soruştur*|sorgu*|sorguy*|takip*|araştır*|teftiş*|müfettiş*|gözle|gözlet*|gözetim*|göz önünde*|denetle*|izle|incele*|say|saydır*|yoklama*|keşif"],
  ["cik", "azlet*|azled*|sürgün*|sür|sürülsün*|kov|kovul*|görevden*|değiştir*|geri çekil*|çekil"],
  ["kumsaati", "beklet|bekle|beklesin*|beklerim*|ertele*|şimdilik*|zamana bırak*|şimdi değil*|henüz erken*|sonra bakılır*|gelecek yıl*|bir yıl sonra*|sabret*|sabırla*|zamanı değil*|acele etme*"],
  ["sifa", "hekim*|tabip*|tabib*|ilaç*|cerrah*|karantina*|hastalar*|hastalık*|perhiz*"],
  ["basak", "ambar*|zahire*|buğday*|ekmek*|ekmeğ*|öşür*|öşr*|tohum*|hasat*|mahsul*|darısı*|kıtlı*"],
  ["lale", "affet*|af|afv|affı*|bağışla*|aman ver*|merhamet*|serbest*|barış*|sulh*|uzlaş*|azat et*|gönlünü al*|gönüllerini al*|gönlü alınsın*|yatıştır*"],
  ["yildiz", "şenlik*|düğün*|tören*|bayramı*|bayramlaş*|bayram sofra*|bayram sada*|bayram bahş*|kutla*|büyük kabul*"],
  ["hediye", "hediye*|armağan*|peşkeş*"],
  ["kilic", "hücum*|saldır*|savaş*|sefer|sefere|seferi*|sefere çık*|seferber*|asker*|ordu*|ocağı|ocağa|ocağın|ocak|yeniçeri*|cezalan*|ceza|cezasını|idam*|katled*|kılıç*|kılıcı*|kılıcını*|akın|akıncı*|muharebe*|kuşatma*|top|topçu*|sekban*|sipahi*|dövüş*|suikast*|tedip*|yağma*|direniş*|hançer*|uyar"],
  ["gemi", "gemi*|donanma*|kadırga*|reis|reise|levent*|tersane*|kürek*|kürekçi*|liman*|korsan*"],
  ["kalkan", "kale|kaleyi*|kaleler*|kalesi*|sur|surlar*|savun*|koru|korusun|koruma*|himaye*|muhafız*|müdafaa*|tedbir*|kapıyı tut*"],
  ["cami", "vakıf*|vakf*|medrese*|ulema*|şeyh*|mevlevi*|cami*|mescit*|külliye*|türbe*|mushaf*|fetva*|tekke*|hatim*|derviş*|müftü*|sadaka*"],
  ["mektup", "elçi*|ahid*|ahdname*|antlaşma*|ittifak*|mektup*|mektub*|name|nameyi|cevap|ferman*|berat*|davet*"],
  ["cekic", "tahkim*|onar*|yaptır*|inşa*|tamir*|köprü*|çeşme*|minare*|kuyular*|menzilhane*|usta|ustalar*|yenisini yap*|kur$"],
  ["kese", "öde|ödesin*|ödensin*|ödenecek*|ödeyen*|hil'at*|bahşiş*|ihsan*|altın*|vergi*|haraç*|harac*|ulufe*|kese|keseyi|kesesi*|hazine*|akçe*|para|parayı|parası*|borç*|borc*|borcu*|sat|satın*|fidye*|iltizam*|mültezim*|cizye*|tashih*|ayarı*|fiyat*|narh*|ticaret*|pazarlık*|rüşvet*|diyet*"],
];
const KEN = [
  ["onay", "^accept|^accept the*|^grant his request*|^ok|^okay|^yes|^agree*"],
  ["geri", "^refuse*|refuse|reject*|decline*|^no|^give it up*|^give up*"],
  ["terazi", "retribution*|judge*|chief judge*|judgement*|law|laws|justice*|verdict*|scales|rights|kadı*|kadi*|evidence"],
  ["goz", "investigat*|interrogat*|inspect*|inspector*|watch|watched|under watch|in sight|search|examine*|audit*|keep an eye*|scouting|roll call*|muster*|question|questions"],
  ["cik", "dismiss*|exile*|banish*|expulsion*|replace*|fall back*|withdraw*|recall*"],
  ["kumsaati", "wait|waits|not now*|delay*|postpone*|for now*|put it off*|deal with it later*|next year*|again in a year*|too soon*|hold the ships*|be patient*|pound patiently*|not the time*"],
  ["sifa", "physician*|doctor*|surgeon*|medicine|quarantine*|the sick|illness*|diet"],
  ["basak", "grain*|bread|seed*|wheat|granar*|harvest*|tithe*|maize*|famine*"],
  ["lale", "forgive*|pardon*|free|peace|peacefully|mercy*|reconcile*|truce*|release*|spare*|offer terms*|win their hearts*|win * over|calm*|make peace*"],
  ["yildiz", "festival*|ceremon*|wedding*|celebrat*|grand reception*"],
  ["hediye", "gift|gifts"],
  ["kilic", "attack*|war|wars|campaign*|army|armies|janissar*|punish*|execut*|soldier*|troops|sword*|fight*|assassinat*|raid*|battle|siege|assault*|cannon*|the corps|gunner*|sipahi*|mercenar*|musketeer*|dagger*|resist*|warn"],
  ["gemi", "ship|ships|fleet*|galley*|harbour*|shipyard*|privateer*|marines|oarsmen|rowers"],
  ["kalkan", "wall|walls|defen*|protect*|guard|guards|fort|forts|fortress*|garrison*|castle|escort*|precaution*|hold the gate*"],
  ["cami", "endow*|foundation*|sheikh*|scholar*|mosque*|madrasa*|fatwa*|quran*|dervish*|mufti*|grand mufti*|mosque complex*|tomb|lodge*|alms"],
  ["divan", "audience hall*"],
  ["mektup", "envoy*|treaty*|audience*|letter*|alliance*|embass*|decree*|edict*|capitulation*|charter*|reply|invite*"],
  ["cekic", "repair*|build|built|fortify*|strengthen*|bridge*|fountain*|minaret*|waterways*|relay station*|craftsmen|masters"],
  ["kese", "pay|pays|paid|repay*|gold|goldsmith*|tax|taxes|tribute|purse*|coin|coins|coinage|money|treasury*|bribe*|bounty*|bonus*|debt*|buy|sell*|price*|trade|ransom*|robe*|akçe|silver|banker*|bargain*|blood money*"],
];

// ---------------------------------------------------------------- hiçbiri uymayınca: önce yazıda adı geçen kişinin yüzü (simge.js), o da yoksa bu sözler
const ZTR = [
  ["kumsaati", "dakika$|takvim*"], ["kos", "fırına dal*|kurtar*"], ["kapi", "tünel*|saraya gel*|saraya dön*"], ["goz", "gölge|gün ışığına*|ortaya dök*"], ["sir", "sakla*"], ["sifa", "zehir*"], ["tabak", "hurma*|orucunu*"],
  ["lale", "fidan*|^bırak gitsin|yalnız bırak*"], ["kalkan", "muhafızları*|^destekle*|^barışı koru*|uzak dur*|direnece*"], ["kilic", "^savaş ilan*|savaş sürsün*"], ["cekic", "yıktır*|kuralım*|^tuğları dik*|bekçisi yap*|mimar*"], ["yildiz", "zayiçe*|yüzüğ*|yüzük*"],
  ["terazi", "kanun*"], ["mum", "^yak*|dedeni an*"], ["kitap", "ebced*|tahrir*"], ["kese", "^sat*|masrafını*|iltizam*"], ["hediye", "birine ver*"], ["konus", "birlikte ulu*"], ["zar", "^oyna*|sen oyna$"], ["kazan", "^kat*"],
  ["onay", "sözü ben tut*"], ["el", "babama götür*|yanına al*|yardım et*|teslim et*|okşa*|elini uzat*|koluna al*|tasmasını*|adamın yap*|sen de dene$"], ["ayak", "yol|yola|yolu|yolunu|kuleye*|^kalk"],
];
const ZEN = [
  ["kumsaati", "minutes$|minute$|calendar*"], ["kos", "dash into*|save the apprentice*"], ["kapi", "tunnel*|come to the palace*|return to the palace*"], ["goz", "shadow|into the light|expose*"], ["sir", "keep it for yourself|keep it to yourself|hide*"], ["sifa", "poison*"], ["tabak", "break your fast*"],
  ["lale", "sapling*|^let him go*|^let her go*|leave him alone*|leave her alone*"], ["kalkan", "the guards|^support*|^keep the peace*|stay out of*|we will resist*"], ["kilic", "^declare war*|let the war go*"], ["cekic", "torn down*|rebuild*|^plant the banners*|hall's keeper*|mimar*"], ["yildiz", "horoscope*|ring"],
  ["terazi", "the law*"], ["mum", "^burn*|remember your grandfather*"], ["kitap", "abjad*|survey*"], ["kese", "^sell*|spending*|farm out*"], ["hediye", "give to someone*"], ["konus", "howl together*"], ["zar", "^play*|now you play$"], ["kazan", "^add*"],
  ["onay", "keep the word*"], ["el", "to my father|take him in*|take her in*|help*|hand him*|hand her*|hand the*|stroke*|reach out*|on your arm*|untie*|your man*|try the ropes*"], ["ayak", "way|route|tower*|^get up"],
];

// ---------------------------------------------------------------- arama
const temiz = (s, dil) => " " + String(s).toLocaleLowerCase(dil).replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, " ").trim() + " ";
const kur = L => L.map(([ad, s]) => [ad, s.split("|").map(k => {
  const bas = k[0] === "^", son = k.endsWith("$"), kok = k.replace(/^\^|\$$/g, "");
  if (kok.endsWith(" *")) { const p = " " + kok.slice(0, -1); return x => { const i = x.indexOf(p); return i >= 0 && x.length > i + p.length; }; }   // "at *": ardından söz gelirse (Keseyi at = fırlat)
  if (kok.includes(" * ")) { const [a, b] = kok.split(" * "); return x => { const i = x.indexOf(" " + a + " "); return i >= 0 && x.indexOf(" " + b + " ", i) > 0; }; }
  const p = " " + (kok.endsWith("*") ? kok.slice(0, -1) : kok + " ");
  return bas && son ? x => x === p : bas ? x => x.startsWith(p) : son ? x => x.endsWith(p) : x => x.includes(p);
})]);
const bul = (L, x) => { for (const [ad, T] of L) if (T.some(t => t(x))) return ad; return ""; };
const S = {}, tablo = (en, k) => S[(en ? "e" : "t") + k] ||= kur((en ? [EN, KEN, ZEN] : [TR, KTR, ZTR])[k]);
export function sozSimge(m, en = isEN) {
  const s = String(m); if (/^\s*★/.test(s)) return "yildiz"; if (/🏹/.test(s)) return "av";
  const x = temiz(s, en ? "en" : "tr"); if (x === " baklava ") return "baklava";
  if (/["”»] diye yazdır/.test(s)) return "kalem";
  if (/^[^\p{L}\p{N}"“«]*["“«]/u.test(s)) return "konus";   // tırnakla başlayan seçenek söylenen sözdür
  return bul(tablo(en, 0), x);
}
export const kararSoz = (m, en = isEN) => bul(tablo(en, 1), temiz(m, en ? "en" : "tr"));
export const zayifSimge = (m, en = isEN) => bul(tablo(en, 2), temiz(m, en ? "en" : "tr")) || (/\?\s*$/.test(m) ? "konus" : "");
