// Yatay telefonda sahne yazısı: yer varsa hiç kırpılmaz. Sığmıyorsa yalnız baştaki paragraflar katlanır;
// son paragraf (babanın sorusu, duyulan söylenti, kapıdaki çavuşun cevabı) her zaman görünür.
// "⋯" satırına ya da yazıya dokununca hepsi açılır. Eskiden üç satırdan sonrası gizleniyordu, soru okunmadan cevap seçiliyordu.
// Dik telefonda: bütün cevaplar ekrana sığmıyorsa yazı ve düğmeler biraz sıkılaşır (.siki), kaydırmadan hepsi görünsün.
const PAY = 64;   // yazının altında en az bir sıra seçenek görünsün
export function katla(st, nr, secenek, sonuc) {
  const ps = [...nr.children]; nr.classList.remove("kis"); nr.onclick = null;
  for (const p of ps) p.classList.remove("gz");
  st.classList.remove("siki"); if (secenek && innerHeight >= 520 && innerWidth <= 600 && st.scrollHeight > st.clientHeight + 4) st.classList.add("siki");
  if (!secenek || innerHeight >= 520 || ps.length < 2) return;
  const sinir = st.clientHeight - (nr.getBoundingClientRect().top - st.getBoundingClientRect().top + st.scrollTop) - PAY;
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
