// Járkálók: nincs állandó helyük. Bejárnak egy termet, megállnak, leülnek egy szabad székre, és amíg senki nem látja őket, átmennek máshová.
import * as THREE from 'three';
import { van } from '../rendszer/allapot.js';
import { zaj } from '../rendszer/hang.js';
import { J } from '../jatek.js';
import { ajtok } from './ajtolap.js';
import { szekek } from './epit.js';
import { epulet } from './epulet.js';
const V = THREE.Vector3, PI = Math.PI, RACS = 0.2, kozt = THREE.MathUtils.clamp, fordul = a => Math.atan2(Math.sin(a), Math.cos(a));
// Ahol felbukkanhatnak; tilos: [x0, x1, z0, z1], itt nem járnak, hogy a játékos dolgát ne takarják el.
export const ZONAK = {
  porta: { hol: 'a portán', tilos: [[-4.2, -1.0, 0, 3.4]] }, folyoso: { hol: 'a földszinti folyosón', tilos: [[-4.2, 2.0, -2.8, -0.2]] }, ruhatar: { hol: 'a ruhatárban' }, emelet: { hol: 'a második emeleti folyosón' },
  konyvkoteszet: { hol: 'a könyvkötészetben', tilos: [[10.4, 13.3, -4.7, -2.3]] }, olvasoszoba: { hol: 'az olvasószobában' }, teakonyha: { hol: 'a teakonyhában' }
};
export const merre = n => `${n.h.rovid} ${ZONAK[n.s.id].hol}`;
const benne = (x, z, l) => l?.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
export const ulohely = k => k.u.ules - k.u.y0 > 0.38 && k.u.ules - k.u.y0 < 0.56 && !/hintaszek|Rocking|Ottoman/i.test(k.nev);
export const szekIr = k => k.m.rotation.y;
export const elott = (k, t) => [k.m.position.x + Math.sin(szekIr(k)) * t, k.m.position.z + Math.cos(szekIr(k)) * t];
// Járható cellák: ahol egy ember elfér a bútorok, a falak és a helyükön dolgozók között.
export function racs(s, n) {
  const W = Math.floor((s.x1 - s.x0) / RACS), H = Math.floor((s.z1 - s.z0) / RACS), jo = new Uint8Array(W * H), z = ZONAK[s.id], r = 0.29, l = s.utk.filter(u => !u.ki && u.y0 < s.y + 1.7 && u.y1 > s.y + 0.1), tobbi = J.emberek.filter(e => e !== n && e.h && e.s === s);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = s.x0 + (i + 0.5) * RACS, q = s.z0 + (j + 0.5) * RACS; if (x < s.x0 + 0.34 || x > s.x1 - 0.34 || q < s.z0 + 0.34 || q > s.z1 - 0.34 || benne(x, q, z?.tilos)) continue; if (l.some(u => x > u.x0 - r && x < u.x1 + r && q > u.z0 - r && q < u.z1 + r)) continue; if (tobbi.some(e => (e.h.ut || [[e.x, e.z]]).some(([a, b]) => Math.hypot(a - x, b - q) < 0.6))) continue; jo[j * W + i] = 1; }
  return { W, H, jo, s, x: c => s.x0 + (c % W + 0.5) * RACS, z: c => s.z0 + ((c / W | 0) + 0.5) * RACS, hol: (x, q) => kozt(Math.floor((q - s.z0) / RACS), 0, H - 1) * W + kozt(Math.floor((x - s.x0) / RACS), 0, W - 1) };
}
const legkozelebb = (g, x, z) => { let jo = -1, t = 0.8; for (let c = 0; c < g.jo.length; c++) if (g.jo[c]) { const d = Math.hypot(g.x(c) - x, g.z(c) - z); if (d < t) { t = d; jo = c; } } return jo; };
// Szélességi bejárás; a kapott cellasort egyenes szakaszokra húzza össze.
export function utvonal(g, a, b) {
  const { W, H, jo } = g, elozo = new Int32Array(W * H).fill(-1), sor = [a]; elozo[a] = a; for (let q = 0; q < sor.length && elozo[b] < 0; q++) { const c = sor[q], i = c % W, j = c / W | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + di, y = j + dj, k = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || !jo[k] || elozo[k] >= 0 || (di && dj && !(jo[j * W + x] && jo[y * W + i]))) continue; elozo[k] = c; sor.push(k); } }
  if (elozo[b] < 0) return null; const l = [b]; while (l[0] !== a) l.unshift(elozo[l[0]]); const lat = (c, d) => { const x = g.x(c), z = g.z(c), u = g.x(d) - x, w = g.z(d) - z, n = Math.ceil(Math.hypot(u, w) / 0.08); for (let i = 1; i < n; i++) if (!jo[g.hol(x + u * i / n, z + w * i / n)]) return false; return true; };
  const ki = [a]; let i = 0; while (i < l.length - 1) { let k = l.length - 1; while (k > i + 1 && !lat(l[i], l[k])) k--; ki.push(l[k]); i = k; } return (a === b ? ki : ki.slice(1)).map(c => [g.x(c), g.z(c)]);
}
// Megállni ajtó előtt nem szabad.
const ajtonal = (s, x, z) => ajtok.some(d => (d.a === s.id || d.b === s.id) && Math.abs(d.y - s.y) < 1 && Math.hypot(x - (d.vz ? d.k : d.fix), z - (d.vz ? d.fix : d.k)) < 1.05);
export const megallok = g => { const l = []; for (let c = 0; c < g.jo.length; c++) if (g.jo[c] && !ajtonal(g.s, g.x(c), g.z(c))) l.push(c); return l; };
const veletlen = l => l[Math.random() * l.length | 0];
const enged = n => { if (n.szek) { n.szek.ul = null; n.szek = null; } };
function tervez(n, ules = Math.random() < 0.45) {
  const g = racs(n.s, n), itt = legkozelebb(g, n.x, n.z); n.szakasz = null; if (itt < 0) return; if (ules) { for (const k of szekek.filter(k => k.s === n.s && !k.ul && !k.fut && ulohely(k) && !benne(...elott(k, 0.5), ZONAK[n.s.id].tilos)).sort(() => Math.random() - 0.5)) { const [x, z] = elott(k, 0.52), c = legkozelebb(g, x, z), u = c >= 0 && Math.hypot(g.x(c) - x, g.z(c) - z) < 0.42 && utvonal(g, itt, c); if (u) { k.ul = n; n.szek = k; n.szakasz = u; return; } } }
  const l = megallok(g).filter(c => Math.hypot(g.x(c) - n.x, g.z(c) - n.z) > 1.2); for (let i = 0; i < 6 && l.length; i++) { const u = utvonal(g, itt, veletlen(l)); if (u) { n.szakasz = u; return; } }
}
export const ulj = n => { if (n.szek && n.ulve) return true; enged(n); n.ul = n.ulve = 0; tervez(n, true); return !!n.szek; };
// A járkáló következő mozdulata: merre fordul, és halad-e. A sebesség a hátralévő úthoz igazodik.
export function jarkal(n, dt, p, seb) {
  if (n.szek && !n.szakasz) { // a szék előtt háttal fordul, leül, majd egy idő múlva feláll
    const k = n.szek, ir = szekIr(k), d = Math.abs(fordul(ir - n.ir)); if (n.ulve) { n.var -= dt; if (n.var < 0 && !n.beszel) { n.ulve = 0; zaj('szek_ul', [n.x, n.y + 0.4, n.z], 0.8); } } else if (n.ul < 0.01 && n.var < 0) { enged(n); n.var = 1 + Math.random() * 3; return { ir: n.ir }; } else if (n.var >= 0 && d < 0.08) { n.ulve = 1; n.var = 35 + Math.random() * 50; zaj('szek_ul', [n.x, n.y + 0.4, n.z]); }
    n.ul = kozt((n.ul || 0) + (n.ulve ? dt : -dt) / 1.5, 0, 1); if (n.ul < 1e-6) n.ul = 0; const e = simul(n.ul), [x, z] = elott(k, 0.52 - 0.5 * e); if (n.ulve || n.ul > 0) { const f = Math.min(1, dt * 9); n.x += (x - n.x) * f; n.z += (z - n.z) * f; } return { ir };
  }
  if (!n.szakasz) { n.var -= dt; if (n.var < 0) { tervez(n); n.var = n.szakasz ? 1 : 3; } return { ir: n.ir }; }
  const [cx, cz] = n.szakasz[0], ux = cx - n.x, uz = cz - n.z, u = Math.hypot(ux, uz), veg = n.szakasz.length === 1; if (u < (veg ? 0.05 : 0.16)) { n.szakasz.shift(); if (!n.szakasz.length) { n.szakasz = null; n.var = n.szek ? 1 : 6 + Math.random() * 16; } return { ir: n.ir, jar: n.szakasz ? 1 : 0 }; }
  const ir = Math.atan2(ux, uz); if (Math.abs(fordul(ir - n.ir)) > 0.6) return { ir, jar: 0 };
  n.seb += (Math.min(seb, 0.3 + (veg ? u : 1) * 1.5) - n.seb) * Math.min(1, dt * 3.5); const l = Math.min(u, n.seb * dt), x = n.x + ux / u * l, z = n.z + uz / u * l, a = Math.hypot(p.x - x, p.z - z);
  if (Math.abs(p.y - n.y) < 1 && a < 0.55 && a < Math.hypot(p.x - n.x, p.z - n.z)) { n.szakasz = null; enged(n); n.var = 1.5; return { ir: n.ir }; } n.x = x; n.z = z; return { ir, jar: 1 };
}
const simul = t => t * t * (3 - 2 * t);
// Áthelyezés: csak akkor, ha sem a régi, sem az új hely nem látszik. Mindig külön helyen vannak.
export function athelyez(n, id) {
  const e = epulet(), s = e.sz[id]; enged(n); n.szakasz = null; n.ul = 0; n.ulve = 0; const g = racs(s, n), l = megallok(g); if (!l.length) return false; const c = veletlen(l); s.g.add(n.g); n.s = s; n.y = s.y; n.x = g.x(c); n.z = g.z(c); n.ir = Math.random() * PI * 2; n.targy.sz = s; n.var = 2 + Math.random() * 8; n.g.position.set(n.x, n.y, n.z); n.hely = 70 + Math.random() * 110;
  if (Math.random() < 0.4 && ulj(n)) { const k = n.szek; n.szakasz = null; n.ul = n.ulve = 1; n.var = 30 + Math.random() * 50; n.ir = szekIr(k); [n.x, n.z] = elott(k, 0.02); n.g.position.set(n.x, n.y, n.z); } return true;
}
export const szabadZonak = l => Object.keys(ZONAK).filter(id => !l.some(n => n.s.id === id) && !J.lathato.includes(epulet().sz[id]) && J.sz?.id !== id);
export function vandorol(l, dt) {
  for (const n of l) { n.hely -= dt; if (n.hely > 0 || n.beszel || J.lathato.includes(n.s) || J.sz === n.s) continue; n.hely = 15; let z = szabadZonak(l); if (!van('be:lepcso')) z = z.filter(x => x !== 'folyoso' || Math.random() < 0.5); if (z.length) { athelyez(n, veletlen(z)); J.toltSzoba?.(n.s.id, true); } }
}
export function kezdohelyek(l) { const z = ['porta', 'folyoso', 'konyvkoteszet', 'emelet', 'olvasoszoba']; l.forEach((n, i) => { athelyez(n, z[i % z.length]); }); }

// Ülés: a csípő a szék lapjára ereszkedik, a talpak a padlón maradnak, a kezek a combon pihennek.
const A1 = new V(), B1 = new V(), C1 = new V(), T1 = new V(), E1 = new V(), U1 = new V(), P1 = new V(), a1 = new V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), FEL = new V(0, 1, 0);
const fordit = (b, a, c) => { q2.setFromUnitVectors(a.normalize(), c.normalize()); b.parent.getWorldQuaternion(q1); q3.copy(q1).invert(); b.quaternion.premultiply(q3.multiply(q2).multiply(q1)); b.updateWorldMatrix(false, true); };
export function tag([f, a, h], cel, polus, suly) {
  f.getWorldPosition(A1); a.getWorldPosition(B1); h.getWorldPosition(C1); T1.copy(C1).lerp(cel, suly); const l1 = A1.distanceTo(B1), l2 = B1.distanceTo(C1), d = kozt(A1.distanceTo(T1), 0.1, (l1 + l2) * 0.995); U1.copy(T1).sub(A1).normalize(); const c = kozt((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  E1.copy(polus); E1.addScaledVector(U1, -E1.dot(U1)).normalize().multiplyScalar(l1 * Math.sqrt(1 - c * c)).addScaledVector(U1, l1 * c); a1.copy(B1).sub(A1); fordit(f, a1, E1); a.getWorldPosition(B1); h.getWorldPosition(C1); fordit(a, C1.sub(B1), a1.copy(A1).addScaledVector(U1, d).sub(B1));
}
export function ultet(n) {
  const w = simul(n.ul || 0), o = n.o; if (!w) { if (o.position.y) { o.position.set(0, 0, 0); n.henger.scale.y = 1; n.henger.position.y = n.henger.userData.y; n.ulM = 0; } return; }
  const cs = n.ulCs ||= Object.fromEntries(['Hips', ...['Left', 'Right'].flatMap(k => ['UpLeg', 'Leg', 'Foot', 'Arm', 'ForeArm', 'Hand'].map(x => k + x))].map(x => [x, o.getObjectByName(x)])); const k = n.szek, m = n.h.cm / 180;
  o.position.set(0, 0, 0); n.g.updateMatrixWorld(true); const ny = ['Left', 'Right'].map(x => ({ q: cs[x + 'Foot'].getWorldQuaternion(new THREE.Quaternion()), y: cs[x + 'Foot'].getWorldPosition(new V()).y - n.y })); cs.Hips.getWorldPosition(P1); const le = P1.y - n.y - ((k ? k.u.ules - k.u.y0 : 0.45) + 0.1 * m); n.g.worldToLocal(P1); n.ulM = le * w; o.position.set(-P1.x * w, -le * w, (-0.06 - P1.z) * w); n.g.updateMatrixWorld(true);
  const elore = U0.set(Math.sin(n.ir), 0, Math.cos(n.ir)), jobb = J0.set(Math.cos(n.ir), 0, -Math.sin(n.ir)); ['Left', 'Right'].forEach((x, i) => { const q = i ? -1 : 1, lab = cs[x + 'Foot']; cs[x + 'UpLeg'].getWorldPosition(H0); const comb = H0.distanceTo(cs[x + 'Leg'].getWorldPosition(P1)); H1.copy(H0).addScaledVector(elore, comb * 1.08).addScaledVector(jobb, q * 0.02); H1.y = n.y + ny[i].y; tag([cs[x + 'UpLeg'], cs[x + 'Leg'], lab], H1, P1.copy(elore).addScaledVector(FEL, 0.9), w); lab.parent.getWorldQuaternion(q1); lab.quaternion.copy(q1.invert().multiply(ny[i].q)); lab.updateWorldMatrix(false, true); });
  n.ulK = kozt((n.ulK ?? 0) + (n.beszel ? -0.03 : 0.03), 0, 1); if (n.ulK) ['Left', 'Right'].forEach((x, i) => { const q = i ? -1 : 1; cs[x + 'UpLeg'].getWorldPosition(H0); cs[x + 'Leg'].getWorldPosition(H1); H1.lerp(H0, 0.42); H1.y += 0.095 * m; tag([cs[x + 'Arm'], cs[x + 'ForeArm'], cs[x + 'Hand']], H1, P1.copy(jobb).multiplyScalar(q * 0.7).addScaledVector(FEL, -0.8).addScaledVector(elore, -0.5), w * simul(n.ulK)); });
  const f = 1 - n.ulM / (1.78 * m); n.henger.scale.y = f; n.henger.position.y = n.henger.userData.y * f;
}
const U0 = new V(), J0 = new V(), H0 = new V(), H1 = new V();
