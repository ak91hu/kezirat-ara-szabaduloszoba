// Tolható székek: aki nekik megy, maga előtt tolja őket; kattintásra félreállnak. Falnak, asztalnak, ajtónak, embernek nem mennek neki.
import * as THREE from 'three';
import { A, ment } from '../rendszer/allapot.js';
import * as H from '../rendszer/hang.js';
import { J, animal, jatekosHely, kezel } from '../jatek.js';
import { ajtok } from './ajtolap.js';
import { targy, targyak } from './butor.js';
import { szekek } from './epit.js';
import { butorral, lazak } from './fizika.js';
import { arnyekFriss } from './megjelenites.js';
const NEV = [[/hintaszek|Rocking/i, 'Hintaszék'], [/fotel|ArmChair|arm_chair|lounge/i, 'Fotel'], [/stool/i, 'Ülőke'], [/Ottoman/i, 'Zsámoly']], kozt = THREE.MathUtils.clamp, T = 0.004;
const atfed = (a, x0, x1, z0, z1) => Math.max(0, Math.min(a.x1, x1) - Math.max(a.x0, x0)) * Math.max(0, Math.min(a.z1, z1) - Math.max(a.z0, z0));
const tav = (x, z, x0, x1, z0, z1) => Math.hypot(x - kozt(x, x0, x1), z - kozt(z, z0, z1));
// A padlón lévő apróságok (szétszórt lapok, lábtörlő alatti kulcs) fölé nem csúszhat szék: eltakarná őket.
const padlon = k => { if (k.pad && performance.now() - k.padT < 1500) return k.pad; const b = new THREE.Box3(); k.padT = performance.now(); return k.pad = targyak.filter(t => t.sz === k.s && t.o !== k.m && !t.ajto && !t.laza && !t.ki && t.o.parent && !String(t.id).startsWith('szereplo:')).map(t => { b.setFromObject(t.o); return { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z, y0: b.min.y, y1: b.max.y }; }).filter(b => b.y1 < k.u.y0 + 0.25 && b.x1 - b.x0 < 1.2 && b.z1 - b.z0 < 1.2); };
export function szekSzabad(k, dx, dz) {
  if (k.ul) return false;
  const { u, s } = k, x0 = u.x0 + dx, x1 = u.x1 + dx, z0 = u.z0 + dz, z1 = u.z1 + dz; if (x0 < s.x0 + 0.02 || x1 > s.x1 - 0.02 || z0 < s.z0 + 0.02 || z1 > s.z1 - 0.02) return false;
  const rosszabb = v => { const uj = atfed(v, x0, x1, z0, z1); return uj > T * T && uj > atfed(v, u.x0, u.x1, u.z0, u.z1) + 1e-7; };
  if (s.utk.some(v => v !== u && !v.ki && v.y0 < u.y1 - 0.02 && v.y1 > u.y0 + 0.02 && rosszabb(v)) || padlon(k).some(rosszabb)) return false;
  for (const l of lazak) if (l.b && l.sz === s) { const g = l.g.position; if (g.y < (u.ules ?? u.y1) - 0.05 && g.y > u.y0 - 0.1 && rosszabb({ x0: g.x - l.h.x, x1: g.x + l.h.x, z0: g.z - l.h.z, z1: g.z + l.h.z })) return false; }
  const kozelebb = (x, z, r) => { const t = tav(x, z, x0, x1, z0, z1); return t < r && t < tav(x, z, u.x0, u.x1, u.z0, u.z1) - 1e-6; };
  for (const d of ajtok) if ((d.a === s.id || d.b === s.id) && Math.abs(d.y - s.y) < 1 && kozelebb(d.vz ? d.k : d.fix, d.vz ? d.fix : d.k, d.w + 0.08)) return false;
  for (const e of J.emberek) if (Math.abs(e.y - s.y) < 1) { if (kozelebb(e.x, e.z, 0.32)) return false; const p = e.h?.ut; if (p) for (let i = 0; i <= 12; i++) { const a = i / 12; if (kozelebb(p[0][0] + (p[1][0] - p[0][0]) * a, p[0][1] + (p[1][1] - p[0][1]) * a, 0.36)) return false; } }
  const { p } = jatekosHely(); return !(Math.abs(p.y - s.y) < 1 && kozelebb(p.x, p.z, 0.27));
}
let zajT = 0; const csuszik = (k, ero) => H.zaj(/office|gordul|swivel/i.test(k.nev) ? 'szek_gordul' : 'szek_tol', [k.m.position.x, k.s.y + 0.1, k.m.position.z], ero);
function lep(k, dx, dz) { const { u, m } = k; m.position.x += dx; m.position.z += dz; u.x0 += dx; u.x1 += dx; u.z0 += dz; u.z1 += dz; k.pad = null; butorral(u, dx, dz); (A.ertek.szekek ||= {})[k.i] = [+(m.position.x).toFixed(3), +(m.position.z).toFixed(3)]; }
const zajong = (k, ero) => { const t = performance.now(); if (t - zajT < 750) return; zajT = t; csuszik(k, ero); };
export function szekTol(k, dx, dz) { if (!szekSzabad(k, dx, dz)) return false; lep(k, dx, dz); zajong(k, 0.7); k.mozdult = 1; return true; }
// Kattintásra: arra húzódik, amerre a legtöbb hely van, de lehetőleg a játékos útjából kifelé.
export async function szekOdebb(k) {
  if (k.fut) return; const { p } = jatekosHely(), x = k.m.position.x - p.x, z = k.m.position.z - p.z, h = Math.hypot(x, z) || 1, e = [x / h, z / h]; let jo = null;
  for (const [dx, dz, suly] of [[-e[1], e[0], 1], [e[1], -e[0], 1], [e[0], e[1], 0.92], [-e[1] + e[0], e[0] + e[1], 0.96], [e[1] + e[0], -e[0] + e[1], 0.96], [1, 0, 0.7], [-1, 0, 0.7], [0, 1, 0.7], [0, -1, 0.7]]) { const n = Math.hypot(dx, dz), a = [dx / n, dz / n]; let t = 0; while (t < 0.75 && szekSzabad(k, a[0] * (t + 0.05), a[1] * (t + 0.05))) t += 0.05; if (t * suly > (jo ? jo.t * jo.suly : 0.04)) jo = { a, t, suly }; }
  if (!jo) return false; k.fut = 1; let eddig = 0; csuszik(k, 1); await animal(420, t => { const c = jo.t * t * (2 - t), l = c - eddig; if (l > 0 && szekSzabad(k, jo.a[0] * l, jo.a[1] * l)) lep(k, jo.a[0] * l, jo.a[1] * l); eddig = c; }); k.fut = 0; arnyekFriss(); ment(); return true;
}
export function szekekBe(szol) {
  for (const k of szekek) { if (!k.m.userData.targy) { k.id = 'szek:' + k.i; targy(k.s, k.m, k.id, NEV.find(n => n[0].test(k.nev))?.[1] || 'Szék', 'hasznal', { tav: 2, szek: k }); kezel(k.id, async () => { if (await szekOdebb(k) === false) szol(k.ul ? 'Ül rajta valaki.' : 'Nincs hová tolni.'); }); } }
  J.orak.push(() => { if (szekek.some(k => k.mozdult)) { for (const k of szekek) k.mozdult = 0; arnyekFriss(); ment(); } });
}
export function szekekHelyre() { for (const k of szekek) { if (k.ul?.h.ulo || k.ul?.h.jelenet) continue; const m = A.ertek.szekek?.[k.i], v = m && m[0] > k.s.x0 && m[0] < k.s.x1 && m[1] > k.s.z0 && m[1] < k.s.z1 ? m : null, [x, z] = v || [k.x, k.z], dx = x - k.m.position.x, dz = z - k.m.position.z; if (dx || dz) { lep(k, dx, dz); if (!v && A.ertek.szekek) delete A.ertek.szekek[k.i]; } } }
