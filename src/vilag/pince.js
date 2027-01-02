// A pince gazdagabb berendezése: katalógus, szabadon álló iratpolc, raklapok, papírtekercsek, csövek, vízelvezető.
import { koteg } from './targyformak.js';
import * as THREE from 'three';
import { M, szines } from './anyagok.js';
import { dobozGeo, egyben } from './epit.js';
import { fiokos, kezirathalom, kiir, konyvkupac, tabla } from './butor.js';
import { BETU, feliratTex } from './irat.js';
import { laza } from './fizika.js';
import { alu, sotet } from './korszeru.js';
import { felirat, nez } from './szaniter.js';
import { T3 } from '../rejtvenyek/kozos.js';
const PI = Math.PI, W = -PI / 2, HEN = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
let cimke; const CIMKE = () => cimke ||= ['1996–2000', '2001–2004', '2005–2008', '2009–2013', '2014–2019', '2020–2026'].map(t => new THREE.MeshStandardMaterial({ roughness: 0.8, map: feliratTex(256, 128, kiir(t, { meret: 50, hatter: '#ece4d0', szin: '#2a1d12' })) }));
// Kétoldalas acélpolc iratdobozokkal; a hossza z irányú
const iratpolc = egyben((s, x, z, L) => {
  for (const y of [0.1, 0.56, 1.02, 1.48]) s.doboz(M.kekfem, 0.44, 0.025, L, x, y - 0.025, z); s.doboz(M.kekfem, 0.44, 0.025, L, x, 1.94, z); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) s.doboz(M.kekfem, 0.034, 2.0, 0.034, x + b * 0.2, 0, z + a * (L / 2 - 0.02));
  for (const [k, y] of [0.1, 0.56, 1.02, 1.48].entries()) for (let i = 0; i < 7; i++) { const w = (L - 0.16) / 7, c = z - L / 2 + 0.08 + w * (i + 0.5); if (Math.abs(c - z) < 0.06) continue; if (s.rnd() < 0.14) continue; const h = 0.27 + s.rnd() * 0.06, v = s.rnd(); s.doboz(szines(M.karton, [0x7d5a3c, 0x59606a, 0x8a7a5a, 0x5c3a34][v * 4 | 0]), 0.34, h, w - 0.05, x, y, c, { r: 0.006 }); for (const q of [-1, 1]) { const m = s.test(CIMKE()[(k + i) % 6], new THREE.PlaneGeometry(0.15, 0.075), x + q * 0.1712, y + h * 0.6, c, { ry: q * PI / 2 }); m.rotation.y = q * PI / 2; m.castShadow = false; s.henger(M.rezkopott, 0.012, 0.012, 0.006, x + q * 0.172, y + h * 0.28, c, { rz: PI / 2 }); } }
  for (const q of [-1, 1]) s.doboz(M.kekfem, 0.46, 1.96, 0.012, x, 0, z + q * (L / 2 + 0.006), { r: 0.003 }); s.utkozo(x, z, 0.46, L + 0.03, 0, 2);
});
const raklap = egyben((s, x, z, ry, w = 1.0, d = 0.8) => { const g = s.csop(x, 0, z, { ry }), t = T3(s, g), F = szines(M.tolgy, 0xa58a5e); for (const k of [-1, 0, 1]) { t(F, dobozGeo(w, 0.02, 0.09, 0.003), 0, 0.01, k * (d / 2 - 0.05)); for (const i of [-1, 0, 1]) t(F, dobozGeo(0.12, 0.08, 0.09, 0.004), i * (w / 2 - 0.07), 0.06, k * (d / 2 - 0.05)); } for (let i = 0; i < 7; i++) t(F, dobozGeo(0.105, 0.02, d, 0.003), -w / 2 + 0.055 + i * (w - 0.11) / 6, 0.11, 0); return g; });
// Barna papírba csomagolt, zsinórral átkötött könyvkötegek raklapon
export function pince(e) {
  const { kezirattar: k, alagut: a } = e.sz;
  { const s = k; iratpolc(s, -4.12, 0.55, 3.1); felirat(s, 'Kéziratok, 1996–2026', -4.12, 1.76, -1.013, PI, { w: 0.4, h: 0.1, meret: 40 });
    // cédulakatalógus az északi falnál
    fiokos(s, 'katalogus', 2.1, 0, -3.72, 0.8, 1.0, 0.5, 6, 0, M.tolgy); kezirathalom(s, 1.86, 1.0, -3.81, 0.05, 0.1); felirat(s, 'Cédulakatalógus', 2.1, 1.75, -4, 0, { w: 0.6, h: 0.13 }); nez(s, tabla(s, 0.5, 0.36, 2.1, 2.12, -3.99, 0, kiir('A B C Cs D E F G Gy H I J\nK L Ly M N Ny O Ö P R\nS Sz T Ty U Ü V Z Zs', { meret: 52, hatter: '#ece4d0', szin: '#2a1d12' })), 'A katalógus rendje', 'Irén betűi. Az Sz külön fiókot kapott, mert „a magyar ábécé nem vita tárgya”.');
    s.lampa(2.1, 2.3, -2.7, 0xffd2a0, 5, 4);
    // kötegelt könyvek raklapon
    { const g = raklap(s, 2.42, 4.5, 0, 0.9, 0.76); for (let j = 0; j < 2; j++) for (let i = 0; i < 6 - j * 2; i++) koteg(s, g, -0.28 + (i % 3) * 0.28, 0.121 + j * 0.231, -0.18 + (i / 3 | 0) * 0.36, 0.26, 0.23, 0.33, i + j); s.utkozo(2.42, 4.5, 0.92, 0.78, 0, 0.6); nez(s, g, 'Könyvkötegek', 'Visszáru. A zsinóron cédula: „Nem hibás, csak nem kellett.”'); }
    // hő- és páramérő, kábeltálca, ajtóhoz vezető festett sáv
    { const g = s.csop(3.9995, 1.55, -0.95, { ry: W }), t = T3(s, g); t(szines(M.muanyag, 0xe4e0d4), dobozGeo(0.16, 0.2, 0.035, 0.008), 0, 0, 0.018); t(new THREE.MeshStandardMaterial({ roughness: 0.6, map: feliratTex(256, 200, (q, w, h) => { q.fillStyle = '#b9c4ae'; q.fillRect(0, 0, w, h); q.fillStyle = '#1c2418'; q.textAlign = 'center'; q.font = `600 74px ${BETU.ui}`; q.fillText('15,0 °C', w / 2, 84); q.fillText('48 %', w / 2, 168); }) }), new THREE.PlaneGeometry(0.13, 0.1), 0, 0.03, 0.0362, { uv: 1 }).castShadow = false; for (const q of [-0.04, 0.04]) t(sotet(), HEN(0.009, 0.009, 0.006, 16), q, -0.06, 0.037, { rx: PI / 2 }); nez(s, g, 'Hő- és páramérő', 'Tizenöt fok, negyvennyolc százalék pára. A papír így érzi jól magát, az ember kevésbé.'); }
    s.doboz(alu(), 0.16, 0.012, 8.8, 3.72, 2.9, 0.5, { r: 0.002 }); for (const q of [-0.08, 0.08]) s.doboz(alu(), 0.006, 0.05, 8.8, 3.72 + q, 2.9, 0.5, { r: 0.001 }); for (const [q, c] of [[-0.045, 0x1c1d20], [-0.01, 0x7a1d18], [0.03, 0x25364e]]) s.henger(szines(M.gumi, c), 0.012, 0.012, 8.7, 3.72 + q, 2.924 - 4.35, 0.5, { rx: PI / 2 }); for (const z of [-3.4, -1.2, 1.0, 3.2]) for (const q of [-0.083, 0.083]) s.doboz(M.acel, 0.004, 0.19, 0.02, 3.72 + q, 2.91, z, { r: 0.001 });
    for (const z of [1.6, 4.0]) s.doboz(szines(M.falfeher, 0xc79a2a), 0.05, 0.0015, z < 3 ? 1.0 : 1.4, 1.85, 0, z, { r: 0.0004 }); felirat(s, 'Dohányozni tilos!', -1.9, 2.45, -4, 0, { w: 0.6, h: 0.12 }); laza(s, 'magnifying_glass_01', 2.14, 1.0, -3.55, { nev: 'Nagyító', anyag: 'fem', rx: -PI / 2, ry: 0.6, tomeg: 0.2 }); }
  { const s = a; // papírtekercsek, raklapok, folyóka
    for (const [x, z] of [[7.95, -6.55], [7.95, -7.35]]) { const t = T3(s, s.csop(x, 0, z)); t(M.papirfeher, HEN(0.36, 0.36, 0.9, 48), 0, 0.45, 0); for (const y of [0.12, 0.78]) t(szines(M.karton, 0x8a6a44), HEN(0.362, 0.362, 0.05, 48), 0, y, 0); for (const y of [0.901, -0.001]) t(M.papirfeher, HEN(0.355, 0.355, 0.003, 48), 0, y < 0 ? 0.0015 : y, 0); t(M.karton, HEN(0.05, 0.05, 0.004, 28), 0, 0.904, 0); t(sotet(), HEN(0.038, 0.038, 0.002, 28), 0, 0.9068, 0); s.utkozo(x, z, 0.72, 0.72, 0, 0.91); }
    { const g = raklap(s, 4.85, -9.6, PI / 2); for (let j = 0; j < 3; j++) for (let i = 0; i < (j < 2 ? 6 : 3); i++) koteg(s, g, -0.31 + (i % 3) * 0.31, 0.121 + j * 0.221, -0.19 + (i / 3 | 0) * 0.38, 0.29, 0.22, 0.35, i + j); s.utkozo(4.85, -9.6, 0.82, 1.02, 0, 0.8); nez(s, g, 'Raklap', 'Barna papír, kenderzsinór. Indulásra várt, aztán senki nem jött érte.'); }
    raklap(s, 7.95, -9.95 + 0.1, 0.05, 0.9, 0.7); s.utkozo(7.95, -9.85, 0.95, 0.76, 0, 0.13);
    s.doboz(sotet(), 0.2, 0.003, 11.6, 6.3, 0, -6.6, { r: 0.001 }); for (const q of [-0.1, 0.1]) s.doboz(M.acel, 0.016, 0.006, 11.6, 6.3 + q, 0, -6.6, { r: 0.001 }); racs(s);
    for (const [x, z, r] of [[5.6, -3.0, 0.4], [7.1, -8.9, 0.32], [6.9, -11.4, 0.45]]) { const v = s.test(M.viz, new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), x, 0.004, z); v.scale.set(r, 1, r * 0.62); v.castShadow = false; }
    konyvkupac(s, 8.2, 0.121, -9.85, 5); }
}
// A folyóka rácsa: egyetlen példányosított háló
function racs(s) { const n = 230, m = new THREE.InstancedMesh(dobozGeo(0.19, 0.005, 0.014, 0.001), M.acel, n), q = new THREE.Matrix4(); for (let i = 0; i < n; i++) m.setMatrixAt(i, q.makeTranslation(0, 0, -5.78 + i * 0.05)); m.position.set(6.3, s.y + 0.0045, -6.6); m.receiveShadow = true; m.userData.nemOssze = 1; s.g.add(m); }
