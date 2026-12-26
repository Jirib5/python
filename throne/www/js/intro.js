// Yeni oyun akışı: dil → devlet → şehzadenin adı → kararmış ekranda kayan giriş yazısı.
// Ayrıca 5. gün gelen karanlık ölüm duyurusu.
import { _t } from "./i18n.js";
import { setLang } from "./lang.js";
import { isEN } from "./i18n.js";
import { sound } from "./audio.js";
import { PRINCE_NAMES, TRAITS } from "./config.js";
import { SEHZADE } from "./sehzadeler.js";
import { HUY, huy } from "./huy.js";
import { nisler } from "./sehzadesec.js";
import { ek } from "./ek.js";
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
import { ilkGece } from "./ilkgece.js";
let zorSec = "olagan";
export const secilenZorluk = () => zorSec;
let atla = 0;   // dil sorulmadıysa adımlar 1 / 2, 2 / 2 diye sayılır
const kick = n => `<p class="ng-kick">${_t("Yeni oyun")} · ${n - atla} / ${3 - atla}</p>`;
export function newGameFlow(done, cancel, skipLang) {
  atla = skipLang === true ? 1 : 0;   // "dil": dil az önce bu akışta seçildi, sayfa yenilendi
  const vazgec = () => { close(); cancel && cancel(); };
  const named = () => nameStep(given => { close(); ilkGece(() => crawl(() => done(given), given)); }, devlet);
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
  const ov = overlay(); ov.className = "ng-era ng-secim";
  let sel = "Korkud", nis = null;
  ov.scrollTop = 0;   // önceki adımda aşağı kaydırılmışsa yeni adım başlığından başlasın
  ov.innerHTML = _t`<div class="ng-box wide">${kick(3)}<h1>Hangi şehzadesin?</h1>
    <p class="ng-sub">Şehzade Selim'in küçük oğlusun. Yüzün, huyun ve sözlerin seçtiğin ada göre değişir.</p>
    <div class="sz-yer">${PRINCE_NAMES.map(n => `<button type="button" class="sz-k" data-name="${n.id}" style="--ec:${SEHZADE[n.id].robe}"><canvas data-sz="${n.id}" aria-hidden="true"></canvas><b>${esc(n.id)}</b><span>${HUY[n.id].im} ${esc(HUY[n.id].ad)}</span></button>`).join("")}</div>
    <div class="sz-kim" aria-live="polite"></div>
    <div class="ng-acts"><button type="button" class="b s" id="ng-back">Geri</button><div class="ng-zor" role="group" aria-label="Zorluk"></div><button type="button" class="b main" id="ng-next"></button></div></div>`;
  const zc = () => { ov.querySelector(".ng-zor").innerHTML = `<b>${_t("Zorluk")}</b>` + ZORLUK.map(([k, n]) => `<button type="button" class="b s${k === zorSec ? " on" : ""}" data-z="${k}" aria-pressed="${k === zorSec}">${esc(n)}</button>`).join("") + `<small>${esc(ZORLUK.find(z => z[0] === zorSec)[2])}</small>`; };
  zc(); ov.querySelector(".ng-zor").addEventListener("click", e => { const b = e.target.closest("[data-z]"); if (b) { zorSec = b.dataset.z; sound("click"); zc(); } });
  const yer = ov.querySelector(".sz-yer");
  const draw = () => {
    const H = HUY[sel], [iz, art] = Object.entries(H.ilk)[0];
    yer.querySelectorAll(".sz-k").forEach(b => { const on = b.dataset.name === sel; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    ov.querySelector(".sz-kim").innerHTML = `<p class="sz-soz">“${esc(H.soz)}”</p><p class="sz-huy">${esc(H.huy)}</p><p class="sz-ilk"><b>${esc(TRAITS.find(x => x.id === iz).name)} +${art}</b><span>${esc(PRINCE_NAMES.find(n => n.id === sel).note)}</span></p>`;
    ov.querySelector("#ng-next").textContent = _t`${ek(sel, "le")} başla`;
  };
  const sec = (ad, odak) => { if (ad !== sel) { sel = ad; draw(); } sound(HUY[ad].ses); nis.konus(ad); if (odak) yer.querySelector(`[data-name="${ad}"]`).focus(); };
  draw(); nis = nisler(yer, () => sel);
  yer.addEventListener("click", e => { const b = e.target.closest("[data-name]"); if (b) sec(b.dataset.name); });
  yer.addEventListener("dblclick", e => { const b = e.target.closest("[data-name]"); if (b) { sel = b.dataset.name; sound("story"); next(sel); } });
  yer.addEventListener("keydown", e => { const y = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!y) return; e.preventDefault(); const L = PRINCE_NAMES.map(n => n.id); sec(L[(L.indexOf(sel) + y + L.length) % L.length], true); });
  ov.querySelector("#ng-next").addEventListener("click", () => { sound("story"); next(sel); });
  ov.querySelector("#ng-back").addEventListener("click", () => { sound("click"); back(); });
}

const CRAWL = [
  ["big", _t("1566 güzü")],
  ["", _t("Bir devlet de insan gibidir: *doğar, büyür, güçlenir*; sonra yaşlanır.")],
  ["", _t("Osmanlı bugün *üç kıtada* hüküm sürüyor. Bundan yukarısı yok. Zirvenin ardında yalnızca iniş vardır.")],
  ["", _t("İlk çatlaklar belirdi. Hazine her yıl biraz daha boşalıyor, yeniçeri homurdanıyor, sipahi yoksullaşıyor. Şehzadeler birbirinden korkuyor.")],
  ["", _t("*Kanuni Sultan Süleyman* yetmiş bir yaşında, yine seferde. Ordusu Zigetvar surlarının önünde.")],
  ["sus", ""],
  ["", _t("Sen, *Şehzade Selim'in* küçük oğlusun. Kütahya'da, babanın sarayında büyüyorsun.")],
  ["ben", ""],
  ["", _t("Önünde dersler, talimler, atlar, dostluklar ve sırlar var. Neyi öğrendiğin, kime güvendiğin bir gün karşına çıkacak.")],
  ["sus", ""],
  ["red", _t("Saray uzun süre aynı kalmaz.")],
  ["", _t("Bir gün bu devleti ayakta tutmak sana düşerse…")],
  ["gold", _t("Çöküşü durdurabilir misin?")],
];
// iki bölüm arasındaki altın süs ve ekranın dibindeki uyuyan şehir (yalnızca görüntü)
const SUS = `<div class="ng-sus" aria-hidden="true"><i></i><svg viewBox="0 0 40 24" width="40" height="24"><path d="M20 2c4 4 6 7 6 10s-2 6-6 10c-4-4-6-7-6-10s2-6 6-10z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="20" cy="12" r="2.4" fill="currentColor"/><path d="M12 12c-3-4-7-4-9 0 2 4 6 4 9 0zM28 12c3-4 7-4 9 0-2 4-6 4-9 0z" fill="currentColor" opacity=".75"/></svg><i></i></div>`;
const minare = (x, h) => `<path d="M${x - 3} 200V${200 - h}h6V200zM${x - 5} ${200 - h * 0.72}h10v5h-10zM${x - 3} ${200 - h}l3-20 3 20z"/>`, kubbe = (x, y, r) => `<path d="M${x - r} ${y}a${r} ${r * 0.92} 0 0 1 ${2 * r} 0zM${x - 1} ${y - r * 0.9}v-9h2v9z"/>`;
const UFUK = `<svg class="ng-ufuk" aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice"><path d="M0 200V120Q150 78 320 112T640 96T960 110T1200 86V200z" fill="#141a38"/><g fill="#0b0d1f">${kubbe(600, 142, 46)}${kubbe(548, 160, 22)}${kubbe(652, 160, 22)}<path d="M526 200v-42h148v42z"/>${minare(500, 118)}${minare(700, 118)}${kubbe(250, 168, 22)}<path d="M226 200v-34h48v34z"/>${minare(290, 84)}${kubbe(960, 170, 20)}<path d="M938 200v-32h44v32z"/>${minare(922, 80)}${Array.from({ length: 30 }, (_, i) => { const x = i * 41 - 8, h = 14 + (i * 7) % 15; return `<path d="M${x} 200v-${h}l-4-1 14-10h16l14 10-4 1v${h}z"/>`; }).join("")}</g><g fill="#ffc66a">${[66, 148, 352, 396, 470, 760, 806, 884, 1048, 1130].map((x, i) => `<rect x="${x}" y="${186 - (i % 3) * 3}" width="3.4" height="5" style="--g:${i * 0.7}s"/>`).join("")}</g></svg>`;
function crawl(done, ad) {
  const ov = overlay(); ov.className = "ng-crawl";
  ov.innerHTML = `<div class="ng-stars" aria-hidden="true"></div><div class="ng-stars iki" aria-hidden="true"></div>${UFUK}<div class="ng-roll"><div class="ng-txt">${CRAWL.map(([k, t]) => k === "sus" ? SUS : `<p class="${k === "ben" ? "" : k}">${esc(k === "ben" ? huy(ad).acilis : t).replace(/\*(.+?)\*/g, "<b>$1</b>")}</p>`).join("")}</div></div>
    <button type="button" class="b s ng-skip" id="ng-skip">${_t("Geç")} ▸</button>`;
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
