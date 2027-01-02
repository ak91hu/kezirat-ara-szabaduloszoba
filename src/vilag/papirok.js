// Kitűzött papírok a szobák hirdetőtábláin; a rendjük a content/hirdetotablak.js-ben van. A lap képe csak akkor készül el, amikor a játékos először odanéz, és a régen látottak helye felszabadul.
import * as THREE from 'three';
import { M, elenged } from './anyagok.js';
import { iratVaszon, lapGeo, telt, vaszonTex } from './irat.js';
import { targy } from './butor.js';
import { fajl } from '../rendszer/allapot.js';
import { TABLAK, elrendez } from '../../content/hirdetotablak.js';
import { VASTAG, hatlap } from './hirdetotabla.js';
import { felirat } from './szaniter.js';

const SZEL = 896, SOK = 26, IRANY = { 1: Math.PI / 2, '-1': -Math.PI / 2, 0: 0, 2: Math.PI };
export const falilapok = []; const sor = []; let megy = false, ures;
const lep = () => {
  const l = sor.shift(); if (!l) { megy = false; return; }
  const n = iratVaszon(l.f, false, true), c = document.createElement('canvas'); c.width = SZEL; c.height = Math.round(SZEL * n.height / n.width); const q = c.getContext('2d'); telt(q, n, c.width, c.height); n.width = n.height = 0;
  l.m.material.map = elenged(vaszonTex(c)); l.kesz = true; l.var = false;
  const regi = falilapok.filter(q => q.kesz).sort((a, b) => a.ido - b.ido); for (const r of regi.slice(0, Math.max(0, regi.length - SOK))) { r.m.material.map.dispose(); r.m.material.map = ures; r.kesz = false; }
  setTimeout(lep, 40);
};
export function papirok(sz) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 362; const q = c.getContext('2d'); q.fillStyle = '#e2d9c3'; q.fillRect(0, 0, 256, 362); q.fillStyle = '#4a443a'; q.globalAlpha = 0.75; q.fillRect(28, 30, 120, 7); q.globalAlpha = 0.42; for (let k = 0; k < 19; k++) if (k % 6 !== 5) for (let x = 28, j = k; x < 222 - (k % 6 === 4 ? 90 : 0); j++) { const sz = 9 + (j * 13) % 21; q.fillRect(x, 58 + k * 14, sz, 3); x += sz + 5; } ures = vaszonTex(c);
  let i = 0; const TU = [M.piros, M.rez, M.zoldfem, M.acel];
  for (const t of TABLAK) {
    const s = sz[t.sz], { fal } = t, e = elrendez(t), nx = Math.abs(fal) === 1 ? fal : 0, nz = nx ? 0 : fal ? -1 : 1, fx = nx ? (fal > 0 ? s.x0 : s.x1) : t.hol, fz = nx ? t.hol : fal ? s.z1 : s.z0, ty = e.y + (t.szint || 0), jobb = nx ? -nx : nz;
    hatlap(s, e.W, e.H, fx, ty, fz, fal); if (t.cim) felirat(s, t.cim, fx, ty + e.H / 2 + 0.085, fz, IRANY[fal], { w: 0.42, h: 0.075, meret: 60 });
    for (const p of e.lapok) {
      const n = i++, f = fajl(p.f), { w, h } = p, m = new THREE.Mesh(lapGeo(w, h, 0.004), new THREE.MeshStandardMaterial({ map: ures, roughness: 0.92 })), l = { f, m, s, ido: 0, kesz: false }, x = fx + (nx ? 0 : jobb * p.u), z = fz + (nx ? jobb * p.u : 0), y = ty + p.v, ki = VASTAG + 0.005;
      m.rotation.set(0, IRANY[fal], ((n * 37) % 7 - 3) * 0.006, 'YXZ'); m.position.set(x + nx * ki, s.y + y, z + nz * ki); m.receiveShadow = true; s.g.add(m); m.userData.fali = 1;
      m.onBeforeRender = () => { l.ido = performance.now(); if (l.kesz || l.var) return; l.var = true; sor.push(l); if (!megy) { megy = true; setTimeout(lep, 0); } };
      s.doboz(TU[n % 4], 0.012, 0.012, 0.012, x + nx * (ki + 0.007), y + h / 2 - 0.02, z + nz * (ki + 0.007), { r: 0.005 });
      targy(s, m, 'irat:' + p.f, 'Elolvasom: ' + f.c, 'hasznal', { tav: 2.6 }); falilapok.push(l);
    }
  }
}
