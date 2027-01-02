// Historizáló irodabútor és mennyezeti lámpa: kétszekrényes íróasztal bőrbetéttel, faragott tálaló, rézkeretes opálbúra. A szoba összevont hálójába kerülnek.
import * as THREE from 'three';
import { M, szines } from './anyagok.js';
import { dobozGeo } from './epit.js';
const helyben = (s, x, y, z, ry) => (mat, g, a, b, c, o = {}) => s.geo(mat, g, x + a * Math.cos(ry) + c * Math.sin(ry), y + b, z - a * Math.sin(ry) + c * Math.cos(ry), { ry, ...o });
const laba = (t, w, d) => { for (const a of [-1, 1]) for (const c of [-1, 1]) t(M.dio, new THREE.SphereGeometry(0.034, 14, 10).scale(1, 0.9, 1), a * (w / 2 - 0.05), 0.031, c * (d / 2 - 0.05)); };
const betet = (t, w, h, x, y, z) => { t(M.dio, dobozGeo(w, h, 0.014, 0.004), x, y, z); t(szines(M.dio, 0x9a7a62), dobozGeo(w - 0.07, h - 0.07, 0.022, 0.009), x, y, z); };
// A hátlap a helyi -z felé, az ülőhely a +z felé esik. A lap teteje 0,76 m magasan van.
export function iroasztal(s, x, z, ry, w = 1.94, d = 0.92) {
  const t = helyben(s, x, 0, z, ry), H = 0.76, sw = 0.46, sd = d - 0.12;
  t(M.dio, dobozGeo(w, 0.034, d, 0.012), 0, H - 0.019, 0); t(szines(M.dio, 0xa08468), dobozGeo(w - 0.05, 0.022, d - 0.05, 0.008), 0, H - 0.046, 0); t(szines(M.filc, 0x1f3a2c), dobozGeo(w - 0.26, 0.003, d - 0.24, 0.001), 0, H - 0.0015, 0); t(M.dio, dobozGeo(w - 0.1, 0.11, sd, 0.004), 0, H - 0.112, 0); t(M.dio, dobozGeo(w - 2 * sw - 0.1, 0.42, 0.02, 0.004), 0, 0.42, -sd / 2 + 0.03); betet(t, w - 2 * sw - 0.2, 0.32, 0, 0.42, -sd / 2 + 0.018);
  for (const q of [-1, 1]) {
    const a = q * (w / 2 - 0.05 - sw / 2), l = helyben(s, x + a * Math.cos(ry), 0, z - a * Math.sin(ry), ry); laba(l, sw, sd); l(M.dio, dobozGeo(sw + 0.02, 0.05, sd + 0.02, 0.01), 0, 0.085, 0); l(M.dio, dobozGeo(sw, 0.5, sd, 0.006), 0, 0.355, 0); betet(l, sw - 0.06, 0.42, 0, 0.36, -sd / 2 - 0.004);
    for (let i = 0; i < 3; i++) { const y = 0.2 + i * 0.158; betet(l, sw - 0.05, 0.142, 0, y, sd / 2 + 0.005); l(M.rezkopott, new THREE.SphereGeometry(0.014, 12, 8), 0, y, sd / 2 + 0.029); l(M.rezkopott, new THREE.CylinderGeometry(0.021, 0.021, 0.004, 16), 0, y, sd / 2 + 0.017, { rx: Math.PI / 2 }); }
    t(M.dio, new THREE.CylinderGeometry(0.02, 0.026, 0.55, 14), q * (w / 2 - 0.05), 0.385, sd / 2 - 0.005); t(M.dio, new THREE.CylinderGeometry(0.02, 0.026, 0.55, 14), q * (w / 2 - 0.05), 0.385, -sd / 2 + 0.005);
  }
  const c = Math.abs(Math.cos(ry)), si = Math.abs(Math.sin(ry)); return s.utkozo(x, z, w * c + d * si, w * si + d * c, 0, H);
}
// Alacsony tálaló: ajtói a helyi +z felé néznek
export function talalo(s, x, z, ry, w = 2.4, h = 0.68, d = 0.48) {
  const t = helyben(s, x, 0, z, ry), n = 4, aw = (w - 0.16) / n; laba(t, w - 0.06, d - 0.06); t(M.dio, dobozGeo(w - 0.04, 0.06, d - 0.03, 0.012), 0, 0.09, 0); t(M.dio, dobozGeo(w - 0.08, h - 0.16, d - 0.07, 0.005), 0, 0.12 + (h - 0.16) / 2, 0); t(szines(M.dio, 0xa08468), dobozGeo(w - 0.03, 0.02, d - 0.03, 0.008), 0, h - 0.042, 0); t(M.dio, dobozGeo(w, 0.034, d, 0.012), 0, h - 0.018, 0);
  for (let i = 0; i < n; i++) { const a = -w / 2 + 0.08 + aw * (i + 0.5); betet(t, aw - 0.05, h - 0.25, a, 0.13 + (h - 0.2) / 2, d / 2 - 0.03); t(M.rezkopott, new THREE.SphereGeometry(0.012, 12, 8), a + (i % 2 ? -1 : 1) * (aw / 2 - 0.045), h * 0.52, d / 2 - 0.012); } for (let i = 0; i <= n; i++) t(M.dio, new THREE.CylinderGeometry(0.014, 0.018, h - 0.2, 12), -w / 2 + 0.08 + aw * i, 0.13 + (h - 0.2) / 2, d / 2 - 0.028);
  const c = Math.abs(Math.cos(ry)), si = Math.abs(Math.sin(ry)); return s.utkozo(x, z, w * c + d * si, w * si + d * c, 0, h);
}
// Mennyezeti opálbúra rézperemmel
export function opalbura(s, x, z, szin = 0xfff1da, r = 0.24) {
  const h = s.h; s.geo(M.rezkopott, new THREE.CylinderGeometry(r * 0.66, r, 0.045, 44), x, h - 0.0225, z); s.geo(M.rezkopott, new THREE.TorusGeometry(r, 0.014, 10, 44), x, h - 0.045, z, { rx: Math.PI / 2 }); s.geo(szines(M.hidegfeny, szin), new THREE.SphereGeometry(r * 0.985, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.5, 1), x, h - 0.045, z); s.geo(M.rezkopott, new THREE.SphereGeometry(0.014, 12, 8), x, h - 0.05 - r * 0.5, z);
}
// Világos, mai furnérú bútor sötét, pácolt fává
export const pacol = (m, szin = 0x6e5a4a) => { m.traverse(c => { if (c.isMesh) { const f = a => { const b = a.clone(); b.color.multiply(new THREE.Color(szin)); b.userData = a.userData; return b; }; c.material = Array.isArray(c.material) ? c.material.map(f) : f(c.material); } }); return m; };
