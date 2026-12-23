// Yeni oyun akışı: dil → devlet → şehzadenin adı → kararmış ekranda kayan giriş yazısı.
// Ayrıca 5. gün gelen karanlık ölüm duyurusu.
import { _t } from "./i18n.js";
import { setLang } from "./lang.js";
import { isEN } from "./i18n.js";
import { sound } from "./audio.js";
import { PRINCE_NAMES } from "./config.js";
import { akit } from "./akanyazi.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function overlay() {
  let ov = document.getElementById("ng");
  if (!ov) { ov = document.createElement("div"); ov.id = "ng"; document.body.appendChild(ov); }
  ov.hidden = false; ov.className = "";
  return ov;
}
const close = () => { const ov = document.getElementById("ng"); if (ov) { ov.hidden = true; ov.innerHTML = ""; } };

// ---------- akış: dil → devlet → ad → giriş
import { ZORLUK } from "./iz.js";
let zorSec = "olagan";
export const secilenZorluk = () => zorSec;
let atla = 0;   // dil sorulmadıysa adımlar 1 / 2, 2 / 2 diye sayılır
const kick = n => `<p class="ng-kick">${_t("Yeni oyun")} · ${n - atla} / ${3 - atla}</p>`;
export function newGameFlow(done, cancel, skipLang) {
  atla = skipLang === true ? 1 : 0;   // "dil": dil az önce bu akışta seçildi, sayfa yenilendi
  const vazgec = () => { close(); cancel && cancel(); };
  const named = () => nameStep(given => crawl(() => done(given)), devlet);
  const devlet = () => devletStep(named, skipLang === true ? vazgec : () => langStep(devlet, vazgec));
  if (skipLang) { devlet(); return; }
  langStep(devlet, vazgec);
}

function langStep(next, back) {
  const ov = overlay(); ov.className = "ng-lang";
  let sel = isEN ? "en" : "tr";
  const list = () => { ov.querySelector("#ng-main").innerHTML = [["tr", "Türkçe"], ["en", "English"]].map(([c, n]) => `<button type="button" class="ng-li${c === sel ? " on" : ""}" role="option" aria-selected="${c === sel}" data-lang="${c}"><b>${n}</b></button>`).join(""); };
  ov.scrollTop = 0;   // önceki adımda aşağı kaydırılmışsa yeni adım başlığından başlasın
  ov.innerHTML = `<div class="ng-box">${kick(1)}<h1>Dil · Language</h1>
    <div id="ng-main" class="ng-list ng-main" role="listbox" aria-label="Dil · Language"></div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">${_t("Geri")}</button><button type="button" class="b main" id="ng-next">${_t("Devam")}</button></div></div>`;
  list();
  // Arayüz dili değişirse sayfa yenilenir; akış ad seçiminden sürer.
  const go = () => { if ((sel === "en") !== isEN) { setLang(sel); try { sessionStorage.setItem("throne_ng", "1"); } catch (e) {} location.reload(); return; } setLang(sel); next(); };
  ov.querySelector("#ng-main").addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (!b) return; sel = b.dataset.lang; sound("click"); list(); });
  ov.querySelector("#ng-main").addEventListener("dblclick", e => { const b = e.target.closest("[data-lang]"); if (b) { sel = b.dataset.lang; go(); } });
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("click"); go(); });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

// Her devlet kendi zor döneminde oynanır; şimdilik yalnız Osmanlı açık.
const DEVLETLER = [
  ["osm", _t("Osmanlı Devleti"), "1566", "#b3312c", _t("Üç kıtaya yayılmış devlet gücünün doruğunda. Ama inişin ilk izleri görünüyor; onu ayakta tutabilir misin?")],
  ["fra", _t("Fransa Krallığı"), "1774", "#3c55a8", _t("Hazine borç içinde, ekmek pahalı, saray halktan uzak.")],
  ["rom", _t("Roma İmparatorluğu"), "376", "#7b2f6a", _t("Sınırlar uzun, ordu yorgun; Tuna kıyısında binlerce Got geçmek için bekliyor.")],
  ["mis", _t("Mısır · Memlük Sultanlığı"), "1501", "#b8862e", _t("Baharatın yolu değişti, gümrük boşaldı; asker ulufesini soruyor.")],
];
function devletStep(next, back) {
  const ov = overlay(); ov.className = "ng-era"; ov.scrollTop = 0;
  ov.innerHTML = `<div class="ng-box wide">${kick(2)}<h1>${_t("Hangi devlet?")}</h1>
    <p class="ng-sub">${_t("Her devlet, en zor döneminin eşiğinde oynanır.")}</p>
    <div class="ng-eras">${DEVLETLER.map(([id, ad, yil, renk, yazi], i) => `<button type="button" class="ng-era-c${i ? " lock" : " on"}" data-era="${id}" ${i ? 'aria-disabled="true"' : 'aria-pressed="true"'} style="--ec:${renk}">
      <span class="ng-flag" aria-hidden="true"></span><b>${esc(ad)}</b><span class="ng-yil">${yil}</span><span class="ng-pitch">${esc(yazi)}</span><em>${i ? "🔒 " + _t("Yakında") : _t("✓ Seçildi")}</em></button>`).join("")}</div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">${_t("Geri")}</button><button type="button" class="b main" id="ng-next">${_t("Devam")}</button></div></div>`;
  ov.querySelector(".ng-eras").addEventListener("click", e => {
    const b = e.target.closest("[data-era]"); if (!b) return;
    if (!b.classList.contains("lock")) { sound("click"); return; }
    sound("hit"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
  });
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("click"); next(); });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

function nameStep(next, back) {
  const ov = overlay(); ov.className = "ng-era";
  let sel = "Korkud";
  const draw = () => {
    ov.querySelector(".ng-eras").innerHTML = PRINCE_NAMES.map(n => `<button type="button" class="ng-era-c ng-name${n.id === sel ? " on" : ""}" data-name="${n.id}" aria-pressed="${n.id === sel}" style="--ec:#7a1f2b">
      <span class="ng-flag" aria-hidden="true"></span><b>${esc(_t("Şehzade"))} ${esc(n.id)}</b><span class="ng-pitch">${esc(n.note)}</span>
      <em>${n.id === sel ? _t("✓ Seçildi") : _t("Seç")}</em></button>`).join("");
  };
  ov.scrollTop = 0;   // önceki adımda aşağı kaydırılmışsa yeni adım başlığından başlasın
  ov.innerHTML = _t`<div class="ng-box wide">${kick(3)}<h1>Adın ne olsun?</h1>
    <p class="ng-sub">Sen, Şehzade Selim'in küçük oğlusun. Doğduğunda kulağına bu adlardan biri okundu. Hangisi?</p>
    <div class="ng-eras"></div>
    <div class="ng-zor" role="group" aria-label="Zorluk"></div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">Geri</button><button type="button" class="b main" id="ng-next">Devam</button></div></div>`;
  const zc = () => { ov.querySelector(".ng-zor").innerHTML = `<b>${_t("Zorluk")}</b>` + ZORLUK.map(([k, n]) => `<button type="button" class="b s${k === zorSec ? " on" : ""}" data-z="${k}" aria-pressed="${k === zorSec}">${esc(n)}</button>`).join("") + `<small>${esc(ZORLUK.find(z => z[0] === zorSec)[2])}</small>`; };
  zc(); ov.querySelector(".ng-zor").addEventListener("click", e => { const b = e.target.closest("[data-z]"); if (b) { zorSec = b.dataset.z; sound("click"); zc(); } });
  draw();
  ov.querySelector(".ng-eras").addEventListener("click", e => { const b = e.target.closest("[data-name]"); if (!b) return; sel = b.dataset.name; sound("click"); draw(); });
  ov.querySelector(".ng-eras").addEventListener("dblclick", e => { const b = e.target.closest("[data-name]"); if (b) { sel = b.dataset.name; sound("story"); next(sel); } });
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("story"); next(sel); });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

const CRAWL = [
  ["big", _t("1566 güzü.")],
  ["", _t("Devletler de insanlar gibidir: doğar, büyür, yükselir; sonra yaşlanır ve ölür.")],
  ["", _t("Osmanlı Devleti bugün, üç kıtaya yayılmış, gücünün doruğunda. Ama zirve, inişin başladığı yerdir.")],
  ["", _t("Yaşlılığın ilk izleri görünüyor: hazine her yıl biraz daha boşalıyor, yeniçeri huzursuz, sipahi yoksullaşıyor; şehzadeler birbirine kılıç biliyor.")],
  ["", _t("Devleti zirveye taşıyan padişah da yaşlandı. Kanuni Sultan Süleyman, yetmiş bir yaşında, son seferinde: Zigetvar önlerinde.")],
  ["gap", ""],
  ["", _t("Sen, Şehzade Selim'in küçük oğlusun. Kütahya'da, babanın sancağında büyüyorsun.")],
  ["gold", _t("Önündeki beş gün, sarayı ve kendini tanıman için.")],
  ["", _t("Hocanla ders yap. Ferhad Ağa'yla ok at, kılıç talimi yap. Kırat'la koşuya çık. Çarşıda akçeni say. Ağabeyine mektup yaz.")],
  ["", _t("Her şeyi dene. Hata yapmaktan korkma.")],
  ["gap", ""],
  ["red", _t("Ama saray hiçbir zaman uzun süre aynı kalmaz.")],
  ["", _t("Ve bir gün, çökmekte olan bu devleti ayakta tutup tutamayacağın, senin kararlarına kalacak.")],
  ["gold", _t("Çöküşü durdurabilir misin?")],
];
function crawl(done) {
  const ov = overlay(); ov.className = "ng-crawl";
  ov.innerHTML = _t`<div class="ng-stars" aria-hidden="true"></div><div class="ng-roll"><div class="ng-txt">${CRAWL.map(([k, t]) => `<p class="${k}">${esc(t)}</p>`).join("")}</div></div>
    <button type="button" class="b s ng-skip" id="ng-skip">Geç ▸</button>`;
  const gec = ov.querySelector("#ng-skip"); let ended = false, durdur = null;
  sound("story");
  const key = e => { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); end(); } };
  const end = () => { if (ended) return; ended = true; durdur && durdur(); document.removeEventListener("keydown", key, true); done(); ov.classList.add("out"); setTimeout(close, 700); };
  end.geldi = () => { gec.textContent = _t("Devam") + " ▸"; };
  durdur = akit(ov.querySelector(".ng-roll"), ov.querySelector(".ng-txt"), end);
  gec.addEventListener("click", end);
  document.addEventListener("keydown", key, true);
}

// ---------- karanlık duyuru: ekran birden kararır, çan çalar, satırlar tek tek belirir
export function darkAnnounce({ kicker, title, lines, button }, done) {
  const ov = overlay(); ov.className = "ng-dark";
  ov.innerHTML = `<div class="ng-ash" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${6 + (i % 7)}s;--w:${(i * 13) % 9}s"></i>`).join("")}</div>
    <div class="ng-dbox"><p class="ng-dk">${esc(kicker || "")}</p><h1>${esc(title)}</h1><div class="ng-rule"></div>
    ${lines.map((l, i) => `<p class="ng-dl" style="animation-delay:${1.6 + i * 1.5}s">${esc(l)}</p>`).join("")}
    <button type="button" class="b main ng-dgo" style="animation-delay:${1.8 + lines.length * 1.5}s">${esc(button || _t("Devam"))}</button></div>`;
  sound("toll");
  const go = ov.querySelector(".ng-dgo");
  go.addEventListener("click", () => { sound("click"); ov.classList.add("out"); setTimeout(() => { close(); done && done(); }, 600); });
  setTimeout(() => go.focus && go.focus({ preventScroll: true }), 300);
}
