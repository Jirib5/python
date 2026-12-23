// Konuşma baloncuğu (1.11.1): sahne yazısında konuşma ağırlıktaysa anlatım satırları gizlenir,
// sözler resmin üstünde baloncukla cümle cümle gösterilir; dokundukça ilerler.
// Sağ tarafta konuşma sürerken yalnızca kazançlar ve çıkış düğmesi kalır. Son söz bir soruysa
// seçenekler bulanık soru ekranında çıkar (askMode).
import { _t, isEN } from "./i18n.js";
import { esc } from "./util.js";
import { kimdir, gelen, sozEki, sozNotu, yarimAt } from "./kimdir.js";

const $ = id => document.getElementById(id);
// Uzun söz baloncuğu şişirip konuşanları kapatmasın: ortasına en yakın durakta ikiye bölünür
const EN_COK = 125;
function bol(x) {
  if (x.length <= EN_COK) return [x];
  let en = -1;
  for (const re of [/[.!?…;:]['’”]?\s|\s\/\s/g, /,\s/g]) {
    for (const m of x.matchAll(re)) { const k = m.index + m[0].length; if (k > 25 && x.length - k > 25 && (en < 0 || Math.abs(k - x.length / 2) < Math.abs(en - x.length / 2))) en = k; }
    if (en > 0) break;
  }
  return en < 0 ? [x] : [...bol(x.slice(0, en).trim()), ...bol(x.slice(en).trim())];
}

// Bir cümleyi okunur parçalara böl: her parça bir dokunuş
function sentences(q) {
  const raw = q.replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+(?=[^a-zçğıöşü])/u);
  const out = [];
  for (const s of raw) {
    if (out.length && (out[out.length - 1].length + s.length < 70)) out[out.length - 1] += " " + s;
    else out.push(s);
  }
  return out.filter(Boolean).map(x => x.replace(/[,;]\s*$/, ".")).flatMap(bol);   // "…," dedi: baloncukta cümle noktayla biter
}

const buyuk = x => x.charAt(0).toLocaleUpperCase(isEN ? "en" : "tr") + x.slice(1);
// Anlatım satırı kendi başına okunur: baştaki "diyor ve…", "says your father." düşer, sondaki iki nokta yerine nokta gelir
// ard: parça bir sözün hemen ardından geliyor. Yalnız o zaman baştaki "says your father." düşer; yoksa cümlenin başı kesilir ("Your mother tells you about her years in Manisa: the palace…")
const KUYRUK = /^\s*,?\s*(?:\p{Ll}|(?!(?:Your|The|He|She|They|You|It|An?|One|Annen|Baban|Hocan|Ağabeyin|Sen|Bir|O)\s)\p{Lu}[\p{L}'’.]*\s)/u;
function anlatim(x, ard) {
  const z = buyuk(ard && KUYRUK.test(x) ? sozEki(x, isEN) : x);
  return /[.!?…"”)]$/.test(z) ? z : z + ".";
}

// text: sahnenin yazısı (kazanç satırları ayıklanmış). Konuşma değilse null döner. ilk: yazı söylemiyorsa konuşan { id, ad }; adi(id): kişinin ekrandaki adı.
// Satır: { t, who: baloncuğun başındaki ad, id: tanıdık kişi, me: oyuncu, narr: anlatım, yab: resmi olmayan biri, yazi: okunan mektup }
// on / son: sözden önceki ve sonraki kısa anlatım ("Annen gözlerini kaçırıyor." · "Ama bir şey sakladığı belli."); baloncukta küçük italik durur
export function parseDialog(text, ilk = null, need = 0.35, adi = () => "") {
  const paras = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const all = paras.join(" ");
  const quoted = (all.match(/"[^"]+"/g) || []).join("").length;
  const boy = all.replace(/\s*[♥♡✗]+ [^"]*$/u, "").length;   // sondaki "♥ Bayıldı." işareti söz payını düşürmez (İngilizcede hediye tepkisi düz yazı kalıyordu)
  if (!quoted || quoted < boy * need || quoted < 24) return null;
  const fikra = /^(?:Derviş anlatıyor|The dervish tells):\s*/; let masal = false; paras[0] = paras[0].replace(fikra, () => { masal = true; return ""; });   // fıkrada bütün sözleri derviş söyler
  const lines = [], notes = [], yok = masal || /Nasreddin/.test(all) ? "hoca" : "";   // fıkradaki Hoca senin hocan değil
  let last = { id: (ilk && ilk.id) || null, who: (ilk && ilk.ad) || "", yab: false }, onceki = "";
  let on = "";   // sıradaki söze yazılacak kısa anlatım
  const ekle = (a, b) => (a ? a + " " + b : b);
  let par = -1;   // sözün kaçıncı parçada geçtiği: soru panelinde bilmecenin bütünü birlikte dursun
  for (const p of paras) { par++;
    const re = /"([^"]+)"/g; let m, prev = 0;
    const narr = (seg, ard, sona) => {   // söz dışı kısım: uzun anlatım italik satır olur, kısası sözün yanında durur
      seg = seg.replace(/\(([^()]{8,})\)/g, (m0, n) => { notes.push(n.trim()); return " "; });
      const x = yarimAt(seg, isEN, ard, !sona).replace(/(^\s*|[.!?…]\s+)[A-ZÇĞİÖŞÜ][\p{L}'’.]*(?:\s+[A-ZÇĞİÖŞÜ][\p{L}'’.]*){0,2}\s*:\s*$/u, (m0, b, i) => (!/\s/.test(m0.slice(b.length).trim()) && /yor:?\s*$/.test(m0) ? m0 : b)).replace(/^[\s,.;:—-]+|[\s,;:—-]+$/g, "");
      if (x.length >= 70) { if (on) { lines.push({ who: "", narr: true, t: on }); on = ""; } for (const s of sentences(anlatim(x, ard))) lines.push({ who: "", narr: true, t: s }); return; }
      const n = buyuk(sozNotu(x, isEN)), l = lines[lines.length - 1]; if (!n) return;
      if (sona && l && !l.narr && (l.son || "").length + n.length < 100) l.son = ekle(l.son, n); else on = ekle(on, n);
    };
    while ((m = re.exec(p))) {
      const before = p.slice(prev, m.index), after = p.slice(m.index + m[0].length);
      narr(before, prev > 0);
      const k = masal ? { id: "dervis" } : kimdir(before, after, isEN, yok) || (before.trim() ? null : !last.id && !last.who ? kimdir(onceki, "", isEN, yok) : gelen(onceki, isEN, yok));   // söz satır başındaysa bir önceki anlatıma bakılır: "Bir tüccar yanına sokuluyor."
      let l = last;   // belli değilse önceki konuşan sürer ("Gülümsüyor: …")
      if (k && k.ben) l = { me: true, who: _t("Sen"), id: null };
      else if (k && k.yazi) l = { yazi: true, who: "", id: null };
      else if (k) { l = k.id ? { id: k.id, who: adi(k.id) || "", yab: false } : { id: null, who: k.ad, yab: true }; if (l.id || l.who) last = l; }
      sentences(m[1]).forEach((s, j) => { const y = { ...l, me: !!l.me, t: j ? s : buyuk(s), par }; if (!j && on) { y.on = on; on = ""; } lines.push(y); });
      prev = m.index + m[0].length;
    }
    narr(p.slice(prev), prev > 0, true); onceki = p.slice(prev);
  }
  if (on) lines.push({ who: "", narr: true, t: on });   // arkasından söz gelmedi: kendi satırında okunur
  if (!lines.some(l => !l.narr)) return null;
  lines.notes = notes;
  return lines;
}

// Baloncuğu gösteren denetçi: start(lines, onEnd), next(), active()
export function makeBubble(where = () => false) {
  let lines = [], i = 0, onEnd = null;
  const host = () => {
    let b = $("sc-bubble");
    if (!b) {
      b = document.createElement("div"); b.id = "sc-bubble"; b.hidden = true; b.setAttribute("aria-live", "polite"); b.setAttribute("role", "button"); b.tabIndex = 0;
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); ctl.next(); } });
      const art = document.querySelector("#scene .art"); art && art.appendChild(b);
      b.addEventListener("click", e => { e.stopPropagation(); ctl.next(); });
    }
    return b;
  };
  const show = () => {
    const b = host(), l = lines[i]; if (!l) return;
    b.className = (l.me ? "me" : l.narr ? "narr" : l.yazi ? "bb-yazi" : l.yab && !l.who ? "bb-ses" : "") + (where() ? " low" : "");
    const not = x => (x ? `<i class="bb-not">${esc(x)}</i>` : "");
    b.innerHTML = (l.who ? `<b class="bb-who">${esc(l.who)}</b>` : "") + not(l.on) + `<span class="bb-t">${esc(l.t)}</span>` + not(l.son)
      + `<small class="bb-n">${i + 1}/${lines.length}${i < lines.length - 1 || onEnd ? " · " + esc(_t("dokun")) + " ▸" : ""}</small>`;
    b.hidden = false; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); l.at = performance.now();   // ağız bu andan sayarak oynar
  };
  const ctl = {
    start(ls, end) { lines = ls; i = 0; onEnd = end; show(); },
    next() {
      if (!lines.length) return false;
      if (i < lines.length - 1) { i++; show(); return true; }
      const f = onEnd; onEnd = null;
      if (f) { const n = host().querySelector(".bb-n"); if (n) n.textContent = `${i + 1}/${lines.length}`; f(); }   // seçenekler açıldı: "dokun" ipucu kalkar
      return false;
    },
    active: () => lines.length > 0 && !!onEnd,
    hide() { lines = []; onEnd = null; const b = $("sc-bubble"); if (b) b.hidden = true; },
    last: () => lines[lines.length - 1],
    current: () => (lines.length ? lines[i] : null),
  };
  return ctl;
}
