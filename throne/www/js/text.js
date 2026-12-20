// Anlatımı okunur kılmak: paragrafları ayır, konuşmaları vurgula, kazanımları ve ipuçlarını rozet yap, sesli oku.
import { _t, isEN } from "./i18n.js";
import { esc } from "./util.js";
import { settings } from "./audio.js";


// Puanlar ve kazanımlar anlatımdan ayrı gösterilsin: sahnede yalnız hikâye, kazanımlar alttaki şeritte.
export const SIDE = /^(Gelişim|Tekrar|Kritik|Durum|Gains|Repeat|Critical|Status):/;
export function splitNarr(text) {
  const paras = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const side = paras.filter(p => SIDE.test(p));
  // Yalnızca son kazanım öbeği (en yeni) gösterilir; eskileri hikâyeyi kalabalıklaştırmasın.
  const lastStory = paras.reduce((a, p, i) => SIDE.test(p) ? a : i, -1);
  const fresh = paras.filter((p, i) => SIDE.test(p) && i > lastStory - 1);
  return { story: formatNarr(paras.filter(p => !SIDE.test(p)).join("\n\n")), side: formatNarr((fresh.length ? fresh : side.slice(-1)).join("\n\n")), has: side.length > 0 };
}

export function formatNarr(text) {
  const paras0 = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  // Bir söz birkaç paragrafa yayılıyorsa her paragrafta ayrı tırnağa al (yoksa ikinci paragraf anlatım gibi küçük görünür)
  let carry = false;
  const paras = paras0.map(p => {
    if (carry) p = '"' + p;
    const odd = ((p.match(/"/g) || []).length % 2) === 1;
    if (odd) p += '"';
    carry = odd;
    return p;
  });
  const story = paras.filter(p => !/^(Gelişim|İpucu|Kritik|Durum|Öğrendin|Tekrar|Yetmedi|Gains|Clue|Critical|Status|Learned|Repeat|Not enough):/.test(p)).length;
  let n = 0;
  return paras.map(p => {
    let m;
    if ((m = p.match(/^(?:Gelişim|Gains): (.*?)(?: \((.*)\))?$/))) {
      const chips = m[1].split(", ").map(g => { const k = g.match(/^(.*) ([+−])([\d.,]+)$/); return k ? `<span class="gain${k[2] === "−" ? " loss" : ""}"><b>${k[2]}${esc(k[3])}</b> ${esc(k[1])}</span>` : `<span class="gain">${esc(g)}</span>`; }).join("");
      return `<div class="gains">${chips}${m[2] ? `<span class="gain low">${esc(m[2])}</span>` : ""}</div>`;
    }
    if ((m = p.match(/^(?:Öğrendin|Learned): (.*)$/))) return _t`<div class="clue fact"><b>Öğrendin</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:Yetmedi|Not enough): (.*)$/))) return `<div class="need-warn"><b>⚠</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:Tekrar|Repeat): (.*)$/))) return `<div class="gains"><span class="gain low">${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:İpucu|Clue): (.*)$/))) return _t`<div class="clue"><b>İpucu</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^(?:Durum|Status): (.*)$/))) return `<div class="gains">${m[1].split(" · ").map(x => `<span class="gain stat">${esc(x)}</span>`).join("")}</div>`;
    if (/^(?:Kritik|Critical):/.test(p)) return `<div class="gains">${p.split(" · ").map(x => `<span class="gain stat">${esc(x)}</span>`).join("")}</div>`;
    n++;
    const old = story > 2 && n <= story - 2;
    const br = x => esc(x).split("\n").join("<br>");
    if (!/"/.test(p)) return `<p class="tell${old ? " old" : ""}">${br(p)}</p>`;
    // Konuşma: anlatım italik, uzun alıntılar ayrı bir söz balonu; kısa alıntılar satır içinde vurgulanır
    // tırnakları derinliğe göre ayır: iç içe alıntılar ("… \"Zigetvar\" …") sözün içinde kalır
    const parts = []; { let cur = "", d = 0;
      for (let i = 0; i < p.length; i++) {
        const c = p[i];
        if (c !== '"') { cur += c; continue; }
        const prev = p[i - 1] || " ", next = p[i + 1] || " ";
        const opening = d === 0 || (/[\s(—:]/.test(prev) && /\S/.test(next));
        if (d === 0) { if (cur) parts.push(cur); cur = '"'; d = 1; }
        else if (opening) { cur += "“"; d++; }
        else if (d > 1) { cur += "”"; d--; }
        else { parts.push(cur + '"'); cur = ""; d = 0; }
      }
      if (cur) parts.push(d ? cur + '"' : cur); }
    const blocks = []; let line = "";
    const flush = () => { if (line.trim()) blocks.push(`<span class="dlg-n">${line.trim()}</span>`); line = ""; };
    for (const s of parts) {
      if (/^"[^"]+"$/.test(s) && s.length > 26) { flush(); blocks.push(`<q class="dlg-q">${br(s.slice(1, -1))}</q>`); }
      else if (/^"[^"]+"$/.test(s)) line += `<span class="say">“${br(s.slice(1, -1))}”</span>`;
      else line += br(s);
    }
    flush();
    return `<div class="dlg talk${old ? " old" : ""}">${blocks.join("")}</div>`;
  }).join("");
}

// Seçenek metnindeki "(20 dk)" kısmı ayrı bir rozet olur.
export function formatChoice(text) {
  const m = String(text).match(/^(.*?)\s*\(([^()]*\b(?:dk|sa|akçe|min|h|hr|hrs)\b[^()]*)\)$/);
  if (!m) return esc(text);
  return `<span>${esc(m[1])}</span><span class="dur">${esc(m[2])}</span>`;
}

// ---------- sesli anlatım (tarayıcının Türkçe sesi varsa)
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
let voice = null;
function pickVoice() {
  if (!canSpeak()) return null;
  const vs = speechSynthesis.getVoices();
  return vs.find(v => (isEN ? /^en/i : /^tr/i).test(v.lang)) || null;
}
if (canSpeak()) { voice = pickVoice(); speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; }
export const speaking = () => canSpeak() && speechSynthesis.speaking;
export function stopSpeaking() { if (canSpeak()) speechSynthesis.cancel(); }
export function speak(text, onEnd) {
  if (!canSpeak()) return false;
  stopSpeaking();
  const clean = String(text || "").split(/\n{2,}/).filter(p => !/^(Gelişim|Kritik|Durum|Tekrar):/.test(p)).join(". ").replace(/["“”]/g, "").replace(/\n/g, " ");
  if (!clean.trim()) return false;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = isEN ? "en-GB" : "tr-TR"; if (voice) u.voice = voice; u.rate = settings.voiceRate || 1; u.pitch = 1;
  u.onend = u.onerror = () => onEnd && onEnd();
  speechSynthesis.speak(u);
  return true;
}
