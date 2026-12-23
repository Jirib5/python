// Konuşma baloncuğu (1.11.1): sahne yazısında konuşma ağırlıktaysa anlatım satırları gizlenir,
// sözler resmin üstünde baloncukla cümle cümle gösterilir; dokundukça ilerler.
// Sağ tarafta konuşma sürerken yalnızca kazançlar ve çıkış düğmesi kalır. Son söz bir soruysa
// seçenekler bulanık soru ekranında çıkar (askMode).
import { _t } from "./i18n.js";
import { esc } from "./util.js";

const $ = id => document.getElementById(id);
const NAME_RE = /([A-ZÇĞİÖŞÜ][\p{L}'’.]*(?:\s+[A-ZÇĞİÖŞÜ][\p{L}'’.]*){0,2})\s*:\s*$/u;
const ME_RE = /^(Sen|Şehzade|You|Prince)$/;
const SAY_AFTER = /^\s*(?:diye\s+)?(?:diyor|dedi|diyorsun|dedin|soruyor|sordu|soruyorsun|fısıldıyor|bağırıyor|gülüyor|says|said|asks|asked|whispers|you say|you ask)/i;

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

// text: sahnenin yazısı (kazanç satırları ayıklanmış). Konuşma değilse null döner.
export function parseDialog(text, fallback = "", need = 0.35) {
  const paras = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const all = paras.join(" ");
  const quoted = (all.match(/"[^"]+"/g) || []).join("").length;
  if (!quoted || quoted < all.length * need || quoted < 24) return null;
  const lines = [], notes = [];
  let last = fallback;
  for (const p of paras) {
    const re = /"([^"]+)"/g; let m, prev = 0;
    const narr = seg => {   // söz dışı kısım: kısa sahne tarifi atılır, uzun anlatım italik satır olur
      seg = seg.replace(/\(([^()]{8,})\)/g, (m0, n) => { notes.push(n.trim()); return " "; });
      const x = seg.replace(/[A-ZÇĞİÖŞÜ][\p{L}'’.]*(?:\s+[A-ZÇĞİÖŞÜ][\p{L}'’.]*){0,2}\s*:\s*$/u, "").replace(/^[\s,.;:—-]+|[\s,;:—-]+$/g, "");
      if (x.length >= 70) for (const s of sentences(x)) lines.push({ who: "", narr: true, t: s });
    };
    while ((m = re.exec(p))) {
      const before = p.slice(prev, m.index), after = p.slice(m.index + m[0].length);
      narr(before);
      let who = "";
      const n = before.match(NAME_RE);
      if (n) who = n[1];
      else if (/\b(sen|you)\b[^.]*$/i.test(before) || /^\s*(diyorsun|dedin|soruyorsun|you say|you ask)/i.test(after)) who = _t("Sen");
      else if (SAY_AFTER.test(after) || !before.trim()) who = last;
      else who = last;
      last = who && !ME_RE.test(who) ? who : last;
      for (const s of sentences(m[1])) lines.push({ who: who || fallback, me: ME_RE.test(who), t: s });
      prev = m.index + m[0].length;
    }
    narr(p.slice(prev));
  }
  if (!lines.some(l => !l.narr)) return null;
  lines.notes = notes;
  return lines;
}

// Baloncuğu gösteren denetçi: start(lines, onEnd), next(), active()
// soyle(satır): satırı kişinin kendi sesiyle söyler; satır yoksa susturur
export function makeBubble(where = () => false, soyle = () => {}) {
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
    b.className = (l.me ? "me" : l.narr ? "narr" : "") + (where() ? " low" : "");
    b.innerHTML = (l.who ? `<b class="bb-who">${esc(l.who)}</b>` : "") + `<span class="bb-t">${esc(l.t)}</span>`
      + `<small class="bb-n">${i + 1}/${lines.length}${i < lines.length - 1 || onEnd ? " · " + esc(_t("dokun")) + " ▸" : ""}</small>`;
    b.hidden = false; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); soyle(l);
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
    hide() { if (lines.length) soyle(null); lines = []; onEnd = null; const b = $("sc-bubble"); if (b) b.hidden = true; },
    last: () => lines[lines.length - 1],
    current: () => (lines.length ? lines[i] : null),
  };
  return ctl;
}
