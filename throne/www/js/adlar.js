// Devrin adları (2.39): makam adayları hep aynı birkaç kişi olmasın, ölmüş biri yüz yıl sonra aday çıkmasın.
// Şeyhülislamlar kendi yıllarında görünür; öbür makamlara devre göre lakap ve addan kurulan kişiler gelir.
import { _t } from "./i18n.js";
const pick = L => L[Math.floor(Math.random() * L.length)];

// [ad, tutum, ilk yıl, son yıl]
const SEYH = [
  [_t("Hâmid Efendi"), "ilimli", 0, 1575], [_t("Kadızade Ahmed Şemseddin Efendi"), "muhafazakar", 0, 1580], [_t("Malul Emir Efendi"), "ilimli", 0, 1583], [_t("Çivizade Mehmed Efendi"), "muhafazakar", 0, 1587],
  [_t("Bostanzade Mehmed Efendi"), "ilimli", 1575, 1598], [_t("Hoca Sadeddin Efendi"), "saray", 0, 1599], [_t("Sunullah Efendi"), "muhafazakar", 1586, 1612], ["Hocazade Mehmed Efendi", "saray", 1599, 1615],
  ["Hocazade Esad Efendi", "ilimli", 1599, 1625], [_t("Zekeriyazade Yahya Efendi"), "saray", 1610, 1644], ["Ahizade Hüseyin Efendi", "muhafazakar", 1612, 1634], ["Ebu Said Efendi", "ilimli", 1626, 1655],
  ["Abdurrahim Efendi", "muhafazakar", 1635, 1656], ["Bahaî Mehmed Efendi", "saray", 1640, 1654], ["Bolevî Mustafa Efendi", "ilimli", 1652, 1672], ["Esirî Mehmed Efendi", "muhafazakar", 1655, 1680],
  ["Minkarizade Yahya Efendi", "ilimli", 1658, 1678], ["Çatalcalı Ali Efendi", "saray", 1668, 1692], ["Ankaravî Mehmed Emin Efendi", "ilimli", 1676, 1688], ["Debbağzade Mehmed Efendi", "muhafazakar", 1680, 1702],
  ["Feyzullah Efendi", "saray", 1686, 1703], ["Ebusaidzade Feyzullah Efendi", "ilimli", 1688, 1698], ["Paşmakçızade Ali Efendi", "ilimli", 1700, 1712], ["Ebezade Abdullah Efendi", "muhafazakar", 1702, 1715],
  ["Yenişehirli Abdullah Efendi", "saray", 1712, 1743], ["Mirzazade Mehmed Efendi", "ilimli", 1714, 1734], ["Damadzade Ahmed Efendi", "muhafazakar", 1720, 1741], ["Pirîzade Mehmed Sahib Efendi", "ilimli", 1736, 1749],
  ["Feyzullahzade Mustafa Efendi", "saray", 1734, 1745], ["Akmahmudzade Zeyni Efendi", "muhafazakar", 1740, 1751], ["Murtaza Efendi", "saray", 1744, 1758], ["Vassafzade Abdullah Efendi", "ilimli", 1748, 1761],
  ["Veliyüddin Efendi", "saray", 1752, 1768], ["Dürrizade Mustafa Efendi", "ilimli", 1754, 1775], ["Pirîzade Osman Sahib Efendi", "muhafazakar", 1762, 1770], ["Mirzazade Said Efendi", "saray", 1766, 1775],
  ["İvazpaşazade İbrahim Efendi", "ilimli", 1770, 1797], ["Salihzade Mehmed Emin Efendi", "muhafazakar", 1770, 1777], ["Mehmed Kâmil Efendi", "saray", 1780, 1800],
].map(([name, tutum, a, b]) => ({ name, tutum, a, b }));

const ILM = ["Abdurrahman", "Hüsameddin", "Kemal", "Sinan", "Abdülkerim", "Muhyiddin", "Bahaeddin", "Ataullah", "Sadreddin", "Nureddin", "İshak", "Zekeriya", "Salih", "Abdülbaki", "Abdülhalim", "Muslihuddin", "Taceddin", "Bedreddin", "Ebubekir", "Lütfullah", "Hayreddin", "İlyas", "Fethullah", "Şerif", "Abdülvehhab", "Muhammed", "Yahya", "Esad", "Nimetullah", "Seyfullah"];
const ILM_L = ["Bursalı", "Edirneli", "Tokatlı", "Amasyalı", "Ankaralı", "Müderriszade", "Hocazade", "Kadızade", "Müftizade", "Vaizzade", "Kudsî", "Uzun", "Kara", "Molla", "Tireli", "Manisalı"];
const HALK = ["Mahmud", "Hasan", "Mustafa", "Yusuf", "Osman", "Halil", "İbrahim", "Ali", "Ömer", "İsmail", "Salih", "Ahmed", "Mehmed", "Hüseyin", "Süleyman", "Abdullah"];
const DEF_L = ["Sarı", "Kara", "Köse", "İnce", "Muhasebecizade", "Ruznamçeci", "Defterîzade", "Tüccarzade", "Moralı", "Kaşıkçızade", "Uzun", "Hesapçı"];
const NIS_L = ["Kâtipzade", "Tuğracı", "Hattat", "Divitdarzade", "Vakanüvis", "Kalemî", "Nakkaşzade", "Müneccimzade", "Küçük", "Edirneli"];
const VAL_L = ["Kara", "Deli", "Topal", "Sarı", "Uzun", "Koca", "Köse", "Gürcü", "Boşnak", "Arnavud", "Çerkes", "Abaza", "Silahdar", "Kapıcıbaşızade", "Bıyıklı", "Çelik", "Derviş", "Sofu", "Hırvat", "Kethüda"];
const VAL = ["Murtaza", "Hasan", "Yusuf", "İbrahim", "Ali", "Mustafa", "Ahmed", "Hüseyin", "Siyavuş", "Osman", "İsmail", "Ömer", "Abdi", "Şaban", "Receb", "Numan", "Salih", "Halil", "Kaplan", "Haydar"];
const REIS_L = ["Kara", "Deli", "Uzun", "Köse", "Topal", "Kör", "Çolak", "Arap", "Kuzgun", "Yağmur", "Katırcı", "Gümüş", "Bozoklu", "Tokatlı"];
const KUR = { reis: [REIS_L, HALK, ""], def: [DEF_L, HALK, " Efendi"], nis: [NIS_L, HALK, " Çelebi"], kaz: [ILM_L, ILM, " Efendi"], vali: [VAL_L, VAL, " Paşa"] };

// k: def · nis · kaz · vali · reis; used: şu an görevde ya da listede olanlar
export function kisiAdi(k, used = []) {
  const [L, A, son] = KUR[k]; let n = "";
  for (let i = 0; i < 40; i++) { const l = pick(L), a = pick(A); if (l === a || (i < 30 && used.some(u => u.startsWith(l + " ")))) continue; n = l + " " + a + son; if (!used.includes(n)) break; }
  return n;
}
export const ilimAdi = used => { const L = ILM.filter(n => !used.includes(n)); return pick(L.length ? L : ILM); };
// makamın o yıl yaşayan adayı; listede kimse kalmadıysa ulemadan yeni bir ad
export function seyhAday(y, tutum, used = []) {
  const L = SEYH.filter(s => y >= s.a && y <= s.b && !used.includes(s.name)), M = L.filter(s => !tutum || s.tutum === tutum), s = M.length ? pick(M) : null;
  return s ? { name: s.name, tutum: s.tutum } : { name: kisiAdi("kaz", used), tutum: tutum || pick(["ilimli", "muhafazakar", "saray"]) };
}
