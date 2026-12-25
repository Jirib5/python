// Yatay telefonda sahne yazısı: yer varsa hiç kırpılmaz. Sığmıyorsa yalnız baştaki paragraflar katlanır;
// son paragraf (babanın sorusu, duyulan söylenti, kapıdaki çavuşun cevabı) her zaman görünür.
// "⋯" satırına ya da yazıya dokununca hepsi açılır. Eskiden üç satırdan sonrası gizleniyordu, soru okunmadan cevap seçiliyordu.
// Telefonda bütün cevaplar ekrana sığmıyorsa yazı ve düğmeler biraz sıkılaşır (.siki), kaydırmadan hepsi görünsün; yan telefonda başlık da kalkar (yerin adı üst çubukta).
const PAY = 64;   // yazının altında en az bir sıra seçenek görünsün
export function katla(st, nr, secenek, sonuc, cikis) {   // cikis: yalnız "Avludan ayrıl" gibi bir çıkış var; o da ekranda kalsın
  const ps = [...nr.children]; nr.classList.remove("kis"); nr.onclick = null;
  for (const p of ps) p.classList.remove("gz");
  const tasar = () => st.scrollHeight > st.clientHeight + 4, yan = innerHeight < 520;
  const SIKI = ["siki", "siki2", "siki3"]; st.classList.remove(...SIKI);   // önce aralıklar daralır (yan telefonda başlık da kalkar), yetmezse yazı küçülür, o da yetmezse sofradaki yüz kartları kalkar, uzun söz cevapları ikişer dizilir
  if ((secenek || cikis) && (yan || innerWidth <= 600)) for (const k of SIKI) { if (!tasar()) break; const boy = st.scrollHeight; st.classList.add(k); if (st.scrollHeight > boy) st.classList.remove(k); }
  if (!secenek || innerHeight >= 520 || ps.length < 2) return;
  const z = st.getBoundingClientRect().height / st.offsetHeight || 1, sinir = st.clientHeight - ((nr.getBoundingClientRect().top - st.getBoundingClientRect().top) / z + st.scrollTop) - PAY;   // z: büyük ekranda #app büyütülür
  if (nr.offsetHeight <= sinir) return;
  nr.classList.add("kis");
  for (let i = 0; i < ps.length - 1 && nr.offsetHeight > sinir; i++) {
    const kalan = ps.slice(i + 1).reduce((n, p) => n + p.textContent.length, 0);
    if (!ps[i].classList.contains("old") && (sonuc || kalan < 140)) break;   // yeni sonuç yazısı kısaltılmaz; kalan da tek başına anlaşılmalı
    ps[i].classList.add("gz");
  }
  if (!nr.querySelector(".gz")) return nr.classList.remove("kis");
  nr.onclick = () => nr.classList.toggle("kis");
}
