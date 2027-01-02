// Historizáló ablak: profilozott tok, középoszlop, kapcsolt szárnyak osztóléccel, színes ólomüveg a felülvilágítóban, sárgaréz rúdzár, konzolos párkány.
import * as THREE from 'three';
import { M, szines } from './anyagok.js';
import { feliratTex } from './irat.js';
let olom; // egy felülvilágító-mező ólomüvege: tulipános minta, mézsárga, borvörös és zöld lapokból
const olomuveg = () => olom ||= (() => {
  const map = feliratTex(512, 256, (q, W, H) => {
    q.clearRect(0, 0, W, H); const lap = (szin, ut) => { q.beginPath(); ut(); q.closePath(); q.fillStyle = szin; q.fill(); q.strokeStyle = '#1c1b19'; q.lineWidth = 7; q.stroke(); }, K = W / 2;
    lap('rgba(214,196,146,.5)', () => q.rect(0, 0, W, H)); for (const x of [0, W - 46]) lap('rgba(120,34,30,.82)', () => q.rect(x, 0, 46, H)); for (const y of [0, H - 34]) lap('rgba(176,122,44,.8)', () => q.rect(46, y, W - 92, 34));
    for (const s of [-1, 1]) { const x = v => K + s * v; lap('rgba(66,98,62,.84)', () => { q.moveTo(x(0), H - 34); q.bezierCurveTo(x(60), H - 60, x(130), H - 120, x(196), 60); q.bezierCurveTo(x(150), 150, x(90), 200, x(0), H - 34); }); lap('rgba(188,138,58,.8)', () => { q.moveTo(x(150), 34); q.quadraticCurveTo(x(120), 84, x(162), 110); q.quadraticCurveTo(x(196), 80, x(180), 34); }); }
    lap('rgba(150,38,34,.86)', () => { q.moveTo(K, 46); q.bezierCurveTo(K + 62, 84, K + 52, 146, K, 166); q.bezierCurveTo(K - 52, 146, K - 62, 84, K, 46); }); lap('rgba(206,150,60,.85)', () => { q.moveTo(K, 74); q.quadraticCurveTo(K + 22, 112, K, 148); q.quadraticCurveTo(K - 22, 112, K, 74); }); q.beginPath(); q.moveTo(K, 166); q.lineTo(K, H - 34); q.stroke();
  });
  return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.1, transparent: true, roughness: 0.18, side: THREE.DoubleSide, depthWrite: false });
})();
// d(anyag, szélesség, magasság, mélység, oldalra, alja, kifelé): doboz a fal síkjához mérve; ra(háló, oldalra, magasság, kifelé): önálló test ugyanott
export function ablakDisz(d, ra, ma, w, a, t, fent) {
  const h = t - a, O = a + h * 0.66, f = w / 2 - 0.095, B = M.rezkopott;
  // tok, középoszlop, osztópárkány
  for (const q of [-1, 1]) d(ma, 0.05, h, 0.09, q * (w / 2 - 0.02), a, 0.015); d(ma, w, 0.05, 0.09, 0, t - 0.045, 0.015);
  d(ma, w, 0.06, 0.12, 0, t - 0.06, 0.09); d(ma, w, 0.035, 0.1, 0, a, 0.09); for (const q of [-1, 1]) d(ma, 0.06, h, 0.12, q * (w / 2 - 0.03), a, 0.09);
  d(ma, 0.07, h, 0.06, 0, a, 0.1); d(ma, w, 0.07, 0.07, 0, O, 0.1); d(ma, w - 0.02, 0.022, 0.11, 0, O + 0.03, 0.085); d(ma, w - 0.06, 0.014, 0.09, 0, O + 0.012, 0.09);
  ra(new THREE.CylinderGeometry(0.02, 0.024, O - a - 0.2, 14), ma, 0, a + 0.1 + (O - a - 0.2) / 2, 0.062); for (const y of [a + 0.035, O - 0.1]) { d(ma, 0.082, 0.065, 0.05, 0, y, 0.062); d(ma, 0.096, 0.016, 0.062, 0, y + (y < O - 0.2 ? 0.06 : -0.008), 0.062); }
  for (const q of [-1, 1]) {
    const k = q * (0.035 + f / 2);
    // alsó szárny: keret, lábazati betét, osztóléc
    for (const r of [-1, 1]) d(ma, 0.042, O - a - 0.04, 0.045, k + r * (f / 2 - 0.021), a + 0.035, 0.1); d(ma, f, 0.1, 0.045, 0 + k, a + 0.035, 0.1); d(ma, f - 0.12, 0.05, 0.012, k, a + 0.06, 0.073); d(ma, f, 0.042, 0.045, k, O - 0.042, 0.1); d(ma, f, 0.02, 0.03, k, a + 0.135 + (O - a - 0.18) * 0.52, 0.105);
    // felülvilágító ólomüveggel
    for (const r of [-1, 1]) d(ma, 0.034, t - O - 0.13, 0.04, k + r * (f / 2 - 0.017), O + 0.07, 0.1); for (const y of [O + 0.07, t - 0.094]) d(ma, f, 0.034, 0.04, k, y, 0.1);
    ra(new THREE.PlaneGeometry(f - 0.06, t - O - 0.19), olomuveg(), k, (O + t + 0.01) / 2, 0.098);
    for (const y of [a + 0.2, O - 0.2]) d(B, 0.014, 0.075, 0.016, q * (w / 2 - 0.064), y, 0.07);
    // faragott béléstok: hornyolt léc, talp és rozettás sarok
    const s = q * (w / 2 + 0.052); d(ma, 0.104, h - 0.02, 0.028, s, a - 0.01, -0.014); for (const r of [-0.028, 0, 0.028]) d(ma, 0.013, h - 0.22, 0.012, s + r, a + 0.12, -0.032); d(ma, 0.118, 0.12, 0.042, s, a - 0.01, -0.021); if (fent) { d(ma, 0.118, 0.118, 0.042, s, t - 0.012, -0.021); ra(new THREE.SphereGeometry(0.034, 18, 10).scale(1, 1, 0.45), ma, s, t + 0.047, -0.042); }
  }
  // rúdzár ovális gombbal
  d(B, 0.011, O - a - 0.12, 0.011, 0.034, a + 0.06, 0.044); for (const y of [a + 0.1, a + h * 0.33, O - 0.12]) d(B, 0.026, 0.02, 0.022, 0.034, y, 0.05); d(B, 0.02, 0.1, 0.02, 0.034, a + h * 0.33 - 0.04, 0.038); ra(new THREE.SphereGeometry(0.019, 16, 12).scale(0.8, 1.35, 0.8), B, 0.034, a + h * 0.33 - 0.055, 0.02);
  // szemöldökpárkány zárókővel
  if (fent) { d(ma, w + 0.006, 0.1, 0.028, 0, t, -0.014); d(ma, w + 0.27, 0.026, 0.055, 0, t + 0.104, -0.0275); d(ma, w + 0.32, 0.03, 0.085, 0, t + 0.128, -0.0425); d(ma, w + 0.28, 0.016, 0.06, 0, t + 0.156, -0.03); d(ma, 0.12, 0.13, 0.056, 0, t - 0.012, -0.028); d(ma, 0.076, 0.1, 0.022, 0, t + 0.004, -0.062); }
  // könyöklő két konzollal
  d(ma, w + 0.1, 0.05, 0.26, 0, a - 0.05, 0.06); d(ma, w + 0.27, 0.04, 0.1, 0, a - 0.045, -0.05); d(ma, w + 0.2, 0.025, 0.05, 0, a - 0.07, -0.025); for (const q of [-1, 1]) { d(ma, 0.05, 0.07, 0.055, q * (w / 2 + 0.03), a - 0.14, -0.0275); d(ma, 0.05, 0.05, 0.03, q * (w / 2 + 0.03), a - 0.18, -0.015); }
}
export const elefantcsont = () => szines(M.feher, 0xcfc4a8);
