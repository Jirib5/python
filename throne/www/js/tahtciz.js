// Altın Bayram tahtı: geniş, bağdaş kurulan sedir gibi; arkalığı sivri kemerli, taşları kakmalı.
// Taht odası (tahtodasi.js) ile taht kavgası filminin son karesi (gerilim.js) aynı tahtı çizer. Yeri: x 388–612, y 286–566; oturanın yeri (500, 496), boyu 176.
const TAU = Math.PI * 2;
export function altinTaht(c) {
  const gold = c.createLinearGradient(0, 290, 0, 545); gold.addColorStop(0, "#e6c26a"); gold.addColorStop(0.5, "#c0953a"); gold.addColorStop(1, "#8a6420");
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(500, 548, 130, 12, 0, 0, TAU); c.fill();
  c.fillStyle = gold; c.beginPath(); c.moveTo(405, 500); c.lineTo(405, 370); c.quadraticCurveTo(430, 340, 462, 338); c.quadraticCurveTo(480, 296, 500, 286); c.quadraticCurveTo(520, 296, 538, 338); c.quadraticCurveTo(570, 340, 595, 370); c.lineTo(595, 500); c.closePath(); c.fill(); c.strokeStyle = "#6e4e14"; c.lineWidth = 2; c.stroke();
  c.fillStyle = "#7a1a22"; c.beginPath(); c.moveTo(418, 498); c.lineTo(418, 378); c.quadraticCurveTo(440, 354, 470, 352); c.quadraticCurveTo(484, 314, 500, 304); c.quadraticCurveTo(516, 314, 530, 352); c.quadraticCurveTo(560, 354, 582, 378); c.lineTo(582, 498); c.closePath(); c.fill(); c.strokeStyle = "#f0d58a"; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = "rgba(240,205,120,.5)"; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = 434 + k * 22 + (r % 2 ? 11 : 0), y = 384 + r * 24; if (x < 574) { c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y); c.lineTo(x, y + 5); c.lineTo(x - 4, y); c.fill(); } }
  c.fillStyle = gold; c.fillRect(392, 498, 216, 46); c.fillStyle = "#f0d58a"; c.fillRect(388, 494, 224, 7); c.fillStyle = "#6e4e14"; c.fillRect(392, 540, 216, 4);
  for (let k = 0; k < 9; k++) { c.fillStyle = "#6e4e14"; c.beginPath(); c.arc(408 + k * 23, 520, 7, 0, TAU); c.fill(); c.fillStyle = ["#c2303a", "#2a8a5a", "#f4ede0"][k % 3]; c.beginPath(); c.arc(408 + k * 23, 520, 5, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(406.5 + k * 23, 518.5, 1.6, 0, TAU); c.fill(); }
  for (const x of [398, 602]) { c.fillStyle = gold; c.fillRect(x - 6, 440, 12, 60); c.fillStyle = "#f0d58a"; c.beginPath(); c.arc(x, 436, 9, 0, TAU); c.fill(); c.fillStyle = "#c2303a"; c.beginPath(); c.arc(x, 436, 4, 0, TAU); c.fill(); }
  c.fillStyle = gold; c.fillRect(462, 552, 76, 14); c.fillStyle = "#7a1a22"; c.fillRect(466, 548, 68, 7);   // ayak taburesi
}
