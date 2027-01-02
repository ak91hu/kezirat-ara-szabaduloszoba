// A kiadó könyvborítói: két szín, egy rajz, egy cím. Ugyanez a kép függ a grafika falán és fekszik a dossziéban.
import { KONYVEK } from '../../content/gyujtemeny.js';
const KB = '"EB Garamond", Georgia, serif', T = Math.PI * 2;
const RAJZ = {
  sinek(q) { q.lineWidth = 5; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { q.beginPath(); q.moveTo(300 + s * 14 * i, 520); q.lineTo(300 + s * 60 * i, 60); q.stroke(); } q.beginPath(); q.arc(300, 240, 92, 0, T); q.fill(); },
  hullam(q) { q.lineWidth = 16; for (let k = 0; k < 7; k++) { q.beginPath(); for (let x = 40; x <= 560; x += 8) q.lineTo(x, 160 + k * 52 + Math.sin(x / 42 + k) * 17); q.stroke(); } },
  oszlop(q) { for (let i = 0; i < 6; i++) { const m = (i * 67 % 330) + 60; q.fillRect(90 + i * 74, 480 - m, 46, m); } },
  gyuru(q) { q.lineWidth = 13; q.beginPath(); q.arc(300, 300, 150, 0.2, 6); q.stroke(); q.lineWidth = 5; q.beginPath(); q.arc(306, 296, 122, 1, 6.6); q.stroke(); },
  levelek(q) { q.lineWidth = 6; for (let i = 0; i < 7; i++) { const x = 90 + i * 70 + (i - 3) * 14, y = 110 + Math.abs(i - 3) * 46; q.beginPath(); q.moveTo(300, 520); q.quadraticCurveTo(90 + i * 70, 360, x, y); q.stroke(); q.beginPath(); q.ellipse(x, y, 15, 40, (i - 3) * 0.24, 0, T); q.fill(); } },
  gozok(q) { q.beginPath(); q.arc(300, 330, 170, 0, Math.PI); q.fill(); q.fillRect(105, 318, 390, 18); q.lineWidth = 11; q.lineCap = 'round'; for (const x of [220, 300, 380]) { q.beginPath(); for (let y = 280; y >= 90; y -= 6) q.lineTo(x + Math.sin(y / 24) * 15, y); q.stroke(); } },
  haz(q) { q.beginPath(); q.moveTo(120, 210); q.lineTo(300, 80); q.lineTo(480, 210); q.fill(); q.lineWidth = 8; q.strokeRect(150, 214, 300, 300); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (x + y !== 3) q.fillRect(186 + x * 86, 246 + y * 86, 56, 56); },
  nap(q) { q.save(); q.beginPath(); q.rect(0, 0, 600, 380); q.clip(); q.beginPath(); q.arc(300, 380, 170, 0, T); q.fill(); q.restore(); for (let i = 0; i < 6; i++) q.fillRect(60 + i * 26, 400 + i * 20, 480 - i * 52, 6); },
  eso(q) { q.lineWidth = 5; for (let i = 0; i < 70; i++) { const x = 50 + i * 97 % 510, y = 60 + i * 61 % 420; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 12, y + 38); q.stroke(); } q.beginPath(); q.arc(300, 400, 120, Math.PI, T); q.fill(); q.fillRect(296, 396, 8, 110); },
  fuggony(q) { for (let i = 0; i < 5; i++) for (const s of [0, 1]) { const x = s ? 560 - i * 40 : 40 + i * 40; q.beginPath(); q.moveTo(x - 13, 60); q.lineTo(x + 13, 60); q.quadraticCurveTo(x + (s ? 18 : -18), 330, x + (s ? 30 : -30) + 9, 510); q.lineTo(x + (s ? 30 : -30) - 9, 510); q.quadraticCurveTo(x + (s ? 12 : -12), 330, x - 13, 60); q.fill(); } q.beginPath(); q.arc(300, 230, 26, 0, T); q.fill(); },
  kockak(q) { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x + y) % 2 === 0) { q.save(); q.translate(140 + x * 80, 120 + y * 80); q.rotate(x === 2 && y === 2 ? 0.5 : 0); q.fillRect(-31, -31, 62, 62); q.restore(); } },
  pottyok(q) { q.lineWidth = 7; for (let i = 0; i < 5; i++) { const x = 120 + i * 90, m = 90 + i * 53 % 170; q.beginPath(); q.moveTo(x, 510); q.lineTo(x, 510 - m); q.stroke(); q.beginPath(); q.ellipse(x - 20, 510 - m * 0.55, 24, 10, 0.6, 0, T); q.ellipse(x + 20, 510 - m * 0.75, 24, 10, -0.6, 0, T); q.fill(); q.beginPath(); q.arc(x, 490 - m, 22, 0, T); q.fill(); } },
  fogas(q) { q.beginPath(); for (let i = 0; i < 96; i++) { const r = i % 8 < 4 ? 160 : 128; q.lineTo(300 + Math.cos(i / 96 * T) * r, 290 + Math.sin(i / 96 * T) * r); } q.arc(300, 290, 58, 0, T, true); q.fill('evenodd'); },
  hal(q, A) { q.beginPath(); q.ellipse(280, 300, 190, 82, 0, 0, T); q.fill(); q.beginPath(); q.moveTo(440, 300); q.lineTo(550, 215); q.lineTo(530, 300); q.lineTo(550, 385); q.fill(); q.lineWidth = 6; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(104, 312); q.quadraticCurveTo(60, 340 + s * 24, 46, 400 + s * 34); q.stroke(); } q.fillStyle = A; q.beginPath(); q.arc(158, 278, 13, 0, T); q.fill(); }
};
export function boritoVaszon(f) {
  const [A, B, minta] = f.terv, c = document.createElement('canvas'); c.width = 900; c.height = 1290; const q = c.getContext('2d'); q.scale(1.5, 1.5); q.fillStyle = A; q.fillRect(0, 0, 600, 860); q.fillStyle = q.strokeStyle = B; q.save(); RAJZ[minta](q, A); q.restore();
  q.fillStyle = B; q.textAlign = 'center'; let m = 68; q.font = `700 ${m}px ${KB}`; const sorok = []; for (const sz of f.c.split(' ')) { const u = sorok.at(-1); if (u && q.measureText(u + ' ' + sz).width < 480) sorok[sorok.length - 1] = u + ' ' + sz; else sorok.push(sz); }
  const y = 640 - (sorok.length - 1) * 30; sorok.forEach((s, i) => q.fillText(s, 300, y + i * m * 1.02)); q.font = `italic 30px ${KB}`; q.fillText(f.sz, 300, 770); q.font = `24px ${KB}`; q.fillText('Őrszó Könyvkiadó', 300, 822);
  const g = q.createLinearGradient(0, 0, 600, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.025, 'rgba(255,255,255,.16)'); g.addColorStop(0.05, 'rgba(0,0,0,.12)'); g.addColorStop(0.09, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 600, 860); return c;
}
export const boritok = n => KONYVEK.slice(0, n).map(boritoVaszon);
