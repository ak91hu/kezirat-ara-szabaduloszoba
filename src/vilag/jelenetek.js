// Jelenetek, amelyekre a játékos rányit: az öltözőben meglepett rakodó, a hűtőt dézsmáló könyvelő, a játszó rendszergazda és az újságot olvasó karbantartó.
import * as THREE from 'three';
import { beszedben, zaj } from '../rendszer/hang.js';
import { J, hely, jatekosHely } from '../jatek.js';
import { ajtok } from './ajtolap.js';
import { modell } from './anyagok.js';
import { hallgass, mond } from './szereplok.js';
import { ujsag } from './ujsag.js';
const V = THREE.Vector3, PI = Math.PI, c = new V(), c2 = new V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), T = new V();
export const fordul = a => Math.atan2(Math.sin(a), Math.cos(a)), sima = t => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
export const ajtaja = id => ajtok.find(d => d.b === id) || ajtok.find(d => d.a === id);
// Egy lépés a cél felé; a játékost kikerülni nem tudja, ezért megáll előtte.
export function megy(n, [cx, cz], dt, p) {
  const ux = cx - n.x, uz = cz - n.z, u = Math.hypot(ux, uz); if (u < 0.05) return null; const ir = Math.atan2(ux, uz); if (Math.abs(fordul(ir - n.ir)) > 0.5) return { ir, jar: 0 };
  n.seb += (Math.min(n.sebes, 0.3 + u * 1.5) - n.seb) * Math.min(1, dt * 3.5); const l = Math.min(u, n.seb * dt), x = n.x + ux / u * l, z = n.z + uz / u * l, t = Math.hypot(p.x - x, p.z - z); if (t < 0.55 && t < Math.hypot(p.x - n.x, p.z - n.z)) return { ir, jar: 0 }; n.x = x; n.z = z; return { ir, jar: 1 };
}
// Észrevette-e már a játékos? Vagy ránézett, vagy egy ideje a szobában van.
export function latja(n, dt) {
  const { p, yaw } = jatekosHely(), dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz), itt = J.sz === n.s; if (Math.abs(p.y - n.y) > 1.5 || J.mod === 'cim' || !(itt || d < 3.2)) return false;
  n.latott = (n.latott || 0) + dt * (d < 9 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > 0.72 ? 1 : itt ? 0.15 : 0); return n.latott > 0.4;
}
export function megszolal(n) { if (!n.h.rajta || beszedben() || J.mod !== 'jatek') return; hallgass(25); mond(n, n.h.rajta, n.M.besz[0]).then(() => { if (n.beszel === 0.5 && J.mod === 'jatek') n.beszel = 0; }); }
export const lep = (n, l) => { n.lepes = l; n.mi = 0; };
export const karok = n => n.karok ||= ['Left', 'Right'].map(k => ['Arm', 'ForeArm', 'Hand'].map(x => n.o.getObjectByName(k + x)));
// A törzs előredőlése a derékból; utána a karok célja már a dőlt vállhoz igazodik.
export function dol(n, fok) { const g = n.csontok[0][0]; T.set(Math.cos(n.ir), 0, -Math.sin(n.ir)); g.parent.getWorldQuaternion(q1); q3.copy(q1).invert(); q2.setFromAxisAngle(T, fok); g.quaternion.premultiply(q3.multiply(q2).multiply(q1)); n.g.updateMatrixWorld(true); }
const ujjak = (n, k, f) => { const l = (n.ujjak ||= {})[k] ||= ['Index', 'Middle', 'Ring', 'Pinky'].flatMap(u => [1, 2, 3].map(i => n.o.getObjectByName(k + 'Hand' + u + i))).filter(Boolean); for (const u of l) u.rotateX(f); };
const helyi = (n, x, y, z) => n.g.localToWorld(c.set(x, y, z)), feleje = (n, p) => Math.atan2(p.x - n.x, p.z - n.z);

// ---------- Öltöző: a szekrényben kotorászik, aztán a nyitott ajtóról lekapott törölközővel takarja magát.
function torolkozo(n) {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(0.56, 0.98, 28, 36).translate(0, -0.49, 0), v = geo.attributes.position; for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), le = Math.min(1, -y / 0.5); v.setZ(i, Math.sin(x * 34 + y * 2.2) * 0.011 * le + Math.sin(x * 15 + 1) * 0.02 * le - x * x * 0.5); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, n.s.r.torolkozoAnyag); m.castShadow = m.receiveShadow = true; g.add(m); g.userData.mozog = 1; n.g.add(g); return g;
}
function oltozik(n, dt, p, kozel) {
  n.tor ||= torolkozo(n);
  if (n.lepes === 'var') { if (latja(n, dt)) { lep(n, 'riad'); zaj('torolkozo', [n.x, 1.3, n.z], 1.2); } return { ir: n.h.ir, jar: 0 }; }
  if (n.lepes === 'riad') { if (n.mi > 0.75) { lep(n, 'takar'); megszolal(n); } return { ir: n.mi > 0.25 ? feleje(n, p) : n.h.ir, jar: 0 }; }
  return { ir: kozel || n.beszel || n.mi < 8 ? feleje(n, p) : n.ir, jar: 0 };
}
function oltozikKez(n, kar) {
  const k = karok(n), m = n.h.cm / 180, w = n.lepes === 'var' ? 0 : n.lepes === 'riad' ? sima((n.mi - 0.1) / 0.45) : 1, t = n.ido, r = n.s.r.torolkozoFog; dol(n, 0.14 * (1 - w) + 0.07 * w);
  if (w < 1) { kar(k[0], helyi(n, 0.16, 1.32 + Math.sin(t * 2.3) * 0.03, 0.43 + Math.sin(t * 1.7) * 0.03), 1 - w); kar(k[1], helyi(n, -0.1 + Math.sin(t * 1.9) * 0.05, 1.18 + Math.sin(t * 2.9) * 0.04, 0.46 + Math.cos(t * 2.1) * 0.04), 1 - w); }
  const y = 1.27 * m, z = 0.27 * m; if (w) { kar(k[0], helyi(n, 0.2, y, z), w); kar(k[1], helyi(n, -0.2, y, z), w); ujjak(n, 'Left', 1.1 * w); ujjak(n, 'Right', 1.1 * w); }
  n.g.worldToLocal(c2.copy(r.p)); n.tor.position.lerpVectors(c2, c.set(0, y + 0.03, z + 0.035), w); n.tor.rotation.set(0, fordul(r.ry - n.ir) * (1 - w), 0); n.tor.scale.set(0.38 + 0.62 * w, 1, 1 + (1 - w) * 1.6);
}

// ---------- Hűtő: nyitott ajtónál turkál; amikor meglátják, becsapja, és félreáll.
function huto(n, dt, p, kozel) {
  const h = n.s.r.huto, felre = [-6.95, -2.25];
  if (n.lepes === 'var') { if (!n.nyitotta) { n.nyitotta = 1; h.allit(1, 0); } if (latja(n, dt)) lep(n, 'csap'); return { ir: 0, jar: 0 }; }
  if (n.lepes === 'csap') { if (n.mi > 0.3 && !n.csapta) { n.csapta = 1; if (h.ny()) h.allit(0, 260); } if (n.mi > 0.95) { lep(n, 'szol'); megszolal(n); } return { ir: n.mi > 0.7 ? feleje(n, p) : 0, jar: 0 }; }
  if (n.beszel || n.lepes === 'szol' && n.mi < 1.2) return { ir: feleje(n, p), jar: 0 };
  if (n.lepes === 'szol') { const m = megy(n, felre, dt, p); if (m) return m; lep(n, 'kesz'); } return { ir: kozel ? feleje(n, p) : PI * 0.9, jar: 0 };
}
function hutoKez(n, kar) {
  const k = karok(n), t = n.ido; if (n.lepes === 'var') { dol(n, 0.3); kar(k[1], helyi(n, -0.12 + Math.sin(t * 1.3) * 0.08, 0.95 + Math.sin(t * 0.9) * 0.12, 0.56), 1); kar(k[0], helyi(n, 0.12, 1.2 + Math.sin(t * 2.2) * 0.03, 0.36), 0.9); return; }
  if (n.lepes === 'csap') { const w = sima(n.mi / 0.22) * (1 - sima((n.mi - 0.62) / 0.35)); dol(n, 0.3 * (1 - sima(n.mi / 0.5))); if (w > 0.01) kar(k[0], n.s.r.huto.el(c), w); }
}

// ---------- Grafika: kontrollerrel játszik a monitor előtt; rajtakapva feláll, a szék hátracsúszik, a képernyőre visszakerül a munka.
function jatszik(n, dt, p, kozel) {
  const k = n.szek, g = n.s.r.jatekgep, A = [7.25, -5.55], B = [7.34, -5.55]; n.kontroller ||= (() => { const m = modell('gamepad'); m.traverse(x => { x.castShadow = true; }); m.userData.mozog = 1; n.g.add(m); return m; })();
  const szekre = h => { const d = h * 0.44, e = k.hatra || 0; k.m.position.x -= d - e; k.u.x0 -= d - e; k.u.x1 -= d - e; k.hatra = d; };
  if (n.lepes === 'var') { if (!g.megy) { g.megy = 1; const dx = k.x - k.m.position.x, dz = k.z - k.m.position.z; k.m.position.x += dx; k.m.position.z += dz; k.u.x0 += dx; k.u.x1 += dx; k.u.z0 += dz; k.u.z1 += dz; k.hatra = 0; k.ul = n; } n.ul = n.ulve = 1; [n.x, n.z] = A; n.hangT = (n.hangT || 0) - dt; if (n.hangT < 0 && J.lathato.includes(n.s)) { n.hangT = 2.4 + Math.random() * 2.6; zaj('jatekgep', [8.25, n.y + 0.95, -5.7], 1); } if (latja(n, dt)) lep(n, 'riad'); return { ir: PI / 2, jar: 0 }; }
  if (n.lepes === 'riad') { const t = n.mi; if (t > 0.45 && !n.tolta) { n.tolta = 1; n.ulve = 0; g.megy = 0; zaj('szek_tol', [7, n.y + 0.2, -5.55], 1); } const e = sima((t - 0.45) / 0.85); szekre(sima((t - 0.45) / 0.55)); n.ul = 1 - e; n.x = A[0] + (B[0] - A[0]) * e; if (t > 1.35) { n.ul = 0; n.tolta = 0; k.ul = null; lep(n, 'kesz'); megszolal(n); } return { ir: PI / 2, jar: 0 }; }
  return { ir: kozel || n.beszel || n.mi < 6 ? feleje(n, p) : PI / 2, jar: 0 };
}
function jatszikKez(n, kar) {
  const k = karok(n), w = n.lepes === 'var' ? 1 : n.lepes === 'riad' ? 1 - sima((n.mi - 0.2) / 0.35) : 0, m = n.kontroller, r = n.s.r.jatekgep, t = n.ido, y = 0.8, z = 0.37; n.g.worldToLocal(c2.copy(r.p)); m.position.lerpVectors(c2, c.set(0, y, z), w); m.rotation.set(0.5 * w + Math.sin(t * 5) * 0.03 * w, PI * 0 + fordul(r.ry - n.ir) * (1 - w), Math.sin(t * 3.1) * 0.05 * w);
  if (w > 0.01) { dol(n, 0.16 * w); for (const [i, q] of [[0, 1], [1, -1]]) { kar(k[i], helyi(n, q * 0.095, y - 0.005 + Math.sin(t * 11 + i * 2) * 0.003, z - 0.05), w); } ujjak(n, 'Left', 0.75 * w); ujjak(n, 'Right', 0.75 * w); }
}

// ---------- Kazánház: állva újságot olvas; amikor észreveszik, összehajtja, a munkapadra teszi, és a satunál dolgozni kezd.
const PAD = [11.42, 1.0], SATU = [12.3, 1.02];
function olvas(n, dt, p, kozel) {
  n.ujs ||= (() => { const u = ujsag(); n.g.add(u); return u; })(); n.kulcs ||= (() => { const m = modell('adjustable_wrench'); m.traverse(x => { x.castShadow = true; }); const g = new THREE.Group(); m.scale.setScalar(0.24 / Math.max(...m.userData.b.getSize(new V()).toArray())); g.add(m); g.visible = false; g.userData.mozog = 1; n.g.add(g); return g; })();
  if (n.lepes === 'var') { if (latja(n, dt)) { lep(n, 'hajt'); zaj('ujsag', [n.x, n.y + 1.2, n.z], 0.8); } return { ir: n.h.ir, jar: 0 }; }
  if (n.lepes === 'hajt') { if (n.mi > 0.9) lep(n, 'padhoz'); return { ir: n.mi > 0.3 ? feleje(n, p) : n.h.ir, jar: 0 }; }
  if (n.beszel) return { ir: feleje(n, p), jar: 0 };
  if (n.lepes === 'padhoz') { const m = megy(n, PAD, dt, p); if (m) return m; lep(n, 'letesz'); }
  if (n.lepes === 'letesz') { if (Math.abs(fordul(PI - n.ir)) > 0.2) n.mi = 0; if (n.mi > 0.55 && !n.letett) { n.letett = 1; zaj('ujsag', [n.x, n.y + 0.9, 0.4], 1); } if (n.mi > 1.15) lep(n, 'satuhoz'); return { ir: PI, jar: 0 }; }
  if (n.lepes === 'satuhoz') { const m = megy(n, SATU, dt, p); if (m) return m; lep(n, 'dolgozik'); }
  const dolgos = !(kozel && n.vart < 3); n.kulcs.visible = true; n.dolg = Math.min(1, Math.max(0, (n.dolg || 0) + (dolgos && Math.abs(fordul(PI - n.ir)) < 0.25 ? dt : -dt) * 2)); return { ir: dolgos ? PI : feleje(n, p), jar: 0 };
}
function olvasKez(n, kar) {
  const k = karok(n), l = n.lepes, t = n.ido, u = n.ujs, m = n.h.cm / 180;
  if (!n.letett) {
    const h = l === 'var' ? 0 : l === 'hajt' ? sima(n.mi / 0.8) : 1, le = l === 'letesz' ? sima(n.mi / 0.55) : 0, lapoz = l === 'var' ? Math.sin(t * 0.8) * 0.02 : 0; u.userData.hajt(h);
    u.position.set(-0.2 * h * (1 - le), (1.2 - 0.3 * h) * m * (1 - le) + 0.9 * le, (0.42 - 0.14 * h) * (1 - le) + 0.56 * le); u.rotation.set((-0.35 + lapoz) * (1 - h) - 1.1 * h * (1 - le) - PI / 2 * le, 0, 0);
    const y = (1.1 - 0.24 * h) * m * (1 - le) + 0.93 * le, z = (0.4 - 0.12 * h) * (1 - le) + 0.5 * le; kar(k[1], helyi(n, -0.27 + 0.09 * h * (1 - le) + 0.2 * le, y, z), 1); if (h < 1) kar(k[0], helyi(n, 0.27 - 0.3 * h, y, z), 1 - h); ujjak(n, 'Right', 0.9); ujjak(n, 'Left', 0.9 * (1 - h)); return;
  }
  const r = (n.ujsHely ||= new V(11.3, n.s.y + 0.892, 0.4)); n.g.worldToLocal(u.position.copy(r)); u.rotation.set(-PI / 2, 0, 0.3); u.rotation.order = 'YXZ'; u.rotation.y = PI + 0.25 - n.ir; if (l === 'letesz') return;
  // Satu: a bal kéz a pofát fogja, a jobb a kulccsal húz, lassan, a végén megáll.
  const w = n.dolg || 0, ciklus = (t * 0.55) % 1, a = sima(ciklus / 0.55) * (1 - sima((ciklus - 0.7) / 0.28)); if (w > 0.5 && ciklus < 0.1 && !n.utott) { n.utott = 1; zaj('szerszam', [n.x, n.y + 0.95, 0.5], 0.9); } if (ciklus > 0.5) n.utott = 0;
  const x = -0.16 + 0.17 * a, y = 1.13 - 0.1 * a, z = 0.44 - 0.03 * a, W = Math.max(0.001, w); dol(n, 0.24 * w); if (w > 0.01) { kar(k[1], helyi(n, x, y, z), w); kar(k[0], helyi(n, 0.13, 1.03, 0.42), w); } ujjak(n, 'Right', 1.1); ujjak(n, 'Left', 0.9 * w);
  k[1][2].getWorldPosition(c2); n.g.worldToLocal(c2); n.kulcs.position.set(c2.x + 0.015, c2.y - 0.03, c2.z + 0.07); n.kulcs.rotation.set(PI / 2 - 0.25 * W, 0.5 - a * 0.9 * W, 0);
}

export const TOBBI = { oltozik: [oltozik, oltozikKez], huto: [huto, hutoKez], jatszik: [jatszik, jatszikKez], ujsag: [olvas, olvasKez] };
// Elölről kezdés: minden visszakerül oda, ahol a játékos először találta.
export function felejtTobbi(n) { n.latott = n.csapta = n.nyitotta = n.letett = n.dolg = n.tolta = n.utott = 0; if (n.kulcs) n.kulcs.visible = false; }
