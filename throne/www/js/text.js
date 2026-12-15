// Anlatımı okunur kılmak: paragrafları ayır, konuşmaları vurgula, kazanımları ve ipuçlarını rozet yap, sesli oku.
import { esc } from "./util.js";
import { settings } from "./audio.js";

const quote = s => s.replace(/"([^"]+)"/g, '<span class="say">“$1”</span>');

export function formatNarr(text) {
  const paras = String(text || "").split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const story = paras.filter(p => !/^(Gelişim|İpucu|Kritik|Öğrendin|Tekrar):/.test(p)).length;
  let n = 0;
  return paras.map(p => {
    let m;
    if ((m = p.match(/^Gelişim: (.*?)(?: \((.*)\))?$/))) {
      const chips = m[1].split(", ").map(g => { const k = g.match(/^(.*) \+([\d,]+)$/); return k ? `<span class="gain"><b>+${esc(k[2])}</b> ${esc(k[1])}</span>` : `<span class="gain">${esc(g)}</span>`; }).join("");
      return `<div class="gains">${chips}${m[2] ? `<span class="gain low">${esc(m[2])}</span>` : ""}</div>`;
    }
    if ((m = p.match(/^Öğrendin: (.*)$/))) return `<div class="clue fact"><b>Öğrendin</b><span>${esc(m[1])}</span></div>`;
    if ((m = p.match(/^Tekrar: (.*)$/))) return `<div class="gains"><span class="gain low">${esc(m[1])}</span></div>`;
    if ((m = p.match(/^İpucu: (.*)$/))) return `<div class="clue"><b>İpucu</b><span>${esc(m[1])}</span></div>`;
    if (/^Kritik:/.test(p)) return `<div class="gains">${p.split(" · ").map(x => `<span class="gain stat">${esc(x)}</span>`).join("")}</div>`;
    n++;
    const old = story > 2 && n <= story - 2;
    const lines = esc(p).split("\n").join("<br>");
    return `<p class="${/"/.test(p) ? "talk" : "tell"}${old ? " old" : ""}">${quote(lines)}</p>`;
  }).join("");
}

// Seçenek metnindeki "(20 dk)" kısmı ayrı bir rozet olur.
export function formatChoice(text) {
  const m = String(text).match(/^(.*?)\s*\(([^()]*\b(?:dk|sa|akçe)\b[^()]*)\)$/);
  if (!m) return esc(text);
  return `<span>${esc(m[1])}</span><span class="dur">${esc(m[2])}</span>`;
}

// ---------- sesli anlatım (tarayıcının Türkçe sesi varsa)
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
let voice = null;
function pickVoice() {
  if (!canSpeak()) return null;
  const vs = speechSynthesis.getVoices();
  return vs.find(v => /^tr/i.test(v.lang)) || null;
}
if (canSpeak()) { voice = pickVoice(); speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; }
export const speaking = () => canSpeak() && speechSynthesis.speaking;
export function stopSpeaking() { if (canSpeak()) speechSynthesis.cancel(); }
export function speak(text, onEnd) {
  if (!canSpeak()) return false;
  stopSpeaking();
  const clean = String(text || "").split(/\n{2,}/).filter(p => !/^(Gelişim|Kritik):/.test(p)).join(". ").replace(/["“”]/g, "").replace(/\n/g, " ");
  if (!clean.trim()) return false;
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = "tr-TR"; if (voice) u.voice = voice; u.rate = settings.voiceRate || 1; u.pitch = 1;
  u.onend = u.onerror = () => onEnd && onEnd();
  speechSynthesis.speak(u);
  return true;
}
