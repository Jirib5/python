// Padişahın bir günü (0.68.0): padişah ayın ağırlığını kendi seçer.
//  Divan, harem, av, ilim meclisi ya da Ocak teftişi: her biri küçük ama süreklidir, her ay birikir.
//  Seferdeyken gün ordugâhta geçer; seçim bekler. Arada bir, günün içinden küçük bir sahne çıkar.
import { _t, yuzde } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, grow } from "./court.js";
import { esc, clamp } from "./util.js";

const KEYS = ["divan", "harem", "av", "ilim", "ocak"];
export const GUN = {
  divan: { n: () => _t("Divan"), d: () => _t("Sabah namazından sonra kubbealtında arzları dinlersin; öğleden sonra vezirlerle defterlere bakarsın."), fx: g => { const C = g.court; C.nizam = clamp(C.nizam + 0.15, 0, 100); if (C.adl) C.adl.v = clamp(C.adl.v + 0.05, 0, 100); grow(g, "siyasi", 0.08); grow(g, "sabir", 0.04); } },
  harem: { n: () => _t("Harem"), d: () => _t("Sabahları çocuklarınla, akşamları Valide ve Haseki ile geçer. Saray içi sakinleşir; divan seni daha az görür."), fx: g => { const C = g.court, H = C.harem; if (H) { H.huzur = clamp(H.huzur + 0.35, 0, 100); if (H.haseki && H.haseki.alive) H.haseki.sev = clamp(H.haseki.sev + 0.4, 0, 100); if (H.valide && H.valide.alive) H.valide.sev = clamp(H.valide.sev + 0.2, 0, 100); } C.nizam = clamp(C.nizam - 0.05, 0, 100); grow(g, "sosyal", 0.06); } },
  av: { n: () => _t("Av"), d: () => _t("Şafakta atlar eyerlenir; Kâğıthane'de, Halkalı'da doğan uçurur, sürek avına çıkarsın. Bedenin güçlenir; devlet işi beklemede."), fx: g => { const C = g.court; grow(g, "binicilik", 0.1); grow(g, "kuvvet", 0.07); grow(g, "cesaret", 0.04); grow(g, "dayaniklilik", 0.05); C.nizam = clamp(C.nizam - 0.08, 0, 100); fx.gold(g, -1); } },
  ilim: { n: () => _t("İlim meclisi"), d: () => _t("Öğleden sonra Has Oda'da hocalar ve müderrislerle sohbet; akşamları kütüphanede kitap okursun."), fx: g => { const A = g.court.adl; if (A) A.k.ulema = clamp(A.k.ulema + 0.15, 0, 100); grow(g, "zeka", 0.08); grow(g, "gozlem", 0.04); grow(g, "ikna", 0.03); } },
  ocak: { n: () => _t("Ocak teftişi"), d: () => _t("At Meydanı'nda cirit, kışlalarda kazan teftişi; askerin arasına girer, ağaların yüzüne bakarsın."), fx: g => { const C = g.court; C.disiplin = clamp((C.disiplin || 55) + 0.2, 0, 100); if (C.ocak) C.ocak.moral = clamp(C.ocak.moral + 0.15, 0, 100); grow(g, "cesaret", 0.05); grow(g, "kuvvet", 0.04); } },
};

export function ensureGun(g) {
  const C = g.court; if (!C || !C.sehzade) return null;
  if (!C.gun) C.gun = { m: "divan", n: { divan: 0, harem: 0, av: 0, ilim: 0, ocak: 0 }, next: monthIdx(g) + 4, seen: {} };
  return C.gun;
}
const away = g => { const P = g.court.pad; return !!(P && P.sefer && P.sefer.sultan); };

// ---------- günün içinden küçük sahneler (her biri bir kez)
const SC = {
  divan: g => ({ bg: "divan", t: _t("Divanda bir arz"), who: ["sokollu"], x: _t("Kubbealtı'nda bir Anadolu sancakbeyinin raporu okunuyor: köprü yıkılmış, kervanlar dolanıyor. Vezirler birbirine bakıyor; kimse masrafı üstlenmek istemiyor."), ch: [
    { t: _t("Köprüyü hazineden yaptır"), cost: 10, main: true, fx: g => { g.court.nizam = clamp(g.court.nizam + 2, 0, 100); fx.pres(g, 1); return _t("Ferman o gün yazıldı. Üç ay sonra kervanlar yeni köprüden geçiyordu."); } },
    { t: _t("Sancakbeyi kendi yaptırsın"), fx: g => { grow(g, "siyasi", 0.5); return _t("Sancakbeyi başını eğdi. Köprü yapıldı; ama köylü üç yıl salma ödedi."); } },
  ] }),
  harem: g => ({ bg: "gece", t: _t("Haremde bir akşam"), who: ["valide"], x: _t("Valide Sultan'ın odasında sofra kurulmuş. Çocuklar uyumuş; Valide bir süre susup söze giriyor: \"Oğlum, saray seni son zamanlarda çok az görüyor. Paşalar bunu konuşuyor.\""), ch: [
    { t: _t("\"Haklısın anne, yarın divandayım\""), main: true, fx: g => { const G = ensureGun(g); G.m = "divan"; const H = g.court.harem; if (H && H.valide) H.valide.sev = clamp(H.valide.sev + 3, 0, 100); return _t("Valide gülümsedi. Ertesi sabah kubbealtında paşalar ayağa kalktı."); } },
    { t: _t("\"Konuşsunlar; devleti ben yönetirim\""), fx: g => { const H = g.court.harem; if (H && H.valide) H.valide.nufuz = clamp(H.valide.nufuz + 2, 0, 100); return _t("Valide bir şey demedi. Ama ertesi gün sadrazama bir mektup yolladı."); } },
  ] }),
  av: g => ({ bg: "sefer", t: _t("Av yerinde"), who: ["bostanci"], x: _t("Halkalı'da sürek avı. Yaralı bir domuz çalılıktan fırladı, atın ürktü. Bostancıbaşı mızrağını kaldırdı ama yetişemeyecek."), ch: [
    { t: _t("Hayvanı kendin karşıla"), chance: g => clamp(0.45 + ((g.court.traits || {}).binicilik || 0) / 200 + ((g.court.traits || {}).cesaret || 0) / 300, 0.3, 0.9), main: true, fx: (g, ok) => { grow(g, "cesaret", ok ? 1 : 0.5); if (ok) { fx.pres(g, 1); return _t("Mızrak tam yerine saplandı. Akşam bütün av alayı senin adını söylüyordu."); } grow(g, "kuvvet", -1); return _t("Attan düştün; bir kolun burkuldu. Hekimbaşı bir ay ata binmeni yasakladı."); } },
    { t: _t("Atı geri çek, bostancılar halletsin"), fx: () => _t("Bostancılar hayvanı çevirdi. Av sürdü; kimse bir şey demedi.") },
  ] }),
  ilim: g => ({ bg: "divan", t: _t("İlim meclisinde bir soru"), who: ["seyhulislam"], x: _t("Meclisin ortasında genç bir müderris, yeni bir rasathane kurulmasını teklif ediyor: \"Gökleri ölçen bir devlet, yerini de bilir.\" Yaşlı hocalar homurdanıyor."), ch: [
    { t: _t("Rasathaneyi destekle"), cost: 12, main: true, fx: g => { grow(g, "zeka", 1); const A = g.court.adl; if (A) A.k.ulema = clamp(A.k.ulema - 3, 0, 100); return _t("Genç müderrisin gözleri parladı. Yaşlılar meclisten erken kalktı."); } },
    { t: _t("Hocaların sözünü dinle"), fx: g => { const A = g.court.adl; if (A) A.k.ulema = clamp(A.k.ulema + 3, 0, 100); return _t("Yaşlı hocalar dua etti. Genç müderris bir daha söz istemedi."); } },
  ] }),
  ocak: g => ({ bg: "sefer", t: _t("Kışlada kazan"), who: ["yeniceri"], x: _t("Bir ortanın kazanına bakıyorsun: çorba sulu, et yok. Aşçıbaşı terliyor; arkada odabaşı gözlerini kaçırıyor."), ch: [
    { t: _t("Odabaşını görevden al, tayını kendin ver"), cost: 6, main: true, fx: g => { const C = g.court; C.disiplin = clamp(C.disiplin + 3, 0, 100); if (C.ocak) C.ocak.moral = clamp(C.ocak.moral + 4, 0, 100); return _t("Akşam kazanlar etle kaynadı. Orta sana \"Padişahım çok yaşa!\" diye bağırdı."); } },
    { t: _t("Görmezden gel"), fx: g => { g.court.rusvet = clamp((g.court.rusvet || 0) + 1, 0, 100); return _t("Kalktın, gittin. Odabaşı rahat bir nefes aldı."); } },
  ] }),
};

export function gunMonth(g, R) {
  const G = ensureGun(g); if (!G) return;
  if (away(g)) return;
  const k = GUN[G.m] ? G.m : "divan";
  GUN[k].fx(g); G.n[k] = (G.n[k] || 0) + 1;
  const now = monthIdx(g);
  if (now >= G.next && !G.seen[k] && G.n[k] >= 3 && R && R.events && Math.random() < 0.25) {
    G.seen[k] = 1; G.next = now + 5; R.events.push({ court: SC[k](g) });
  }
}

export function gunAct(g, k) {
  const G = ensureGun(g); if (!G || !GUN[k]) return null;
  if (G.m === k) return null;
  G.m = k; logEv(g, _t("Padişahın günleri"), _t("Saray yeni bir düzene geçti: ") + GUN[k].n() + ".", "saray");
  return GUN[k].n();
}

export function gunHtml(g) {
  const G = ensureGun(g); if (!G) return "";
  const k = GUN[G.m] ? G.m : "divan";
  const tot = KEYS.reduce((s, x) => s + (G.n[x] || 0), 0) || 1;
  const sp = KEYS.filter(x => G.n[x]).map(x => `${GUN[x].n()} ${yuzde(Math.round(100 * G.n[x] / tot))}`).join(" · ");
  const btn = KEYS.map(x => `<button type="button" class="b s${x === k ? " on" : ""}" data-rwp="gun:${x}"${x === k ? " disabled" : ""}>${esc(GUN[x].n())}</button>`).join("");
  return `<div class="rw-pal rw-gun"><b>${esc(_t("Padişahın bir günü"))}</b><small>${esc(away(g) ? _t("Seferdesin: günler ordugâhta geçiyor.") : sp)}</small><p>${esc(GUN[k].d())}</p><div class="hm-mas">${btn}</div></div>`;
}
