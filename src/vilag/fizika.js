// Kézbe vehető, eldobható és összetörhető tárgyak: merevtest-szimuláció a szobák ütköződobozai között.
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { talaj, ajtok } from './epulet.js';
import { targy, targyak } from './butor.js';
import * as H from '../rendszer/hang.js';
import { kuld } from '../rendszer/allapot.js';
const V = THREE.Vector3, w = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.8, 0), allowSleep: true });
w.broadphase = new CANNON.SAPBroadphase(w); w.defaultContactMaterial.friction = 0.45; w.defaultContactMaterial.restitution = 0.16; w.solver.iterations = 8;
// Ami polcon, asztal alatt vagy ülésen indul, a saját bútorával nem ütközik, amíg el nem mozdítják a helyéről.
const szukseges = w.broadphase.needBroadphaseCollision; w.broadphase.needBroadphaseCollision = function (a, b) { return !(a.nem?.has(b) || b.nem?.has(a)) && szukseges.call(this, a, b); };
export const lazak = []; const cserepek = [], allo = []; let E, szamlal = 0;
const doboz = (x0, x1, y0, y1, z0, z1, rx = 0) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Box(new CANNON.Vec3((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2)), position: new CANNON.Vec3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) }); b.quaternion.setFromEuler(rx, 0, 0); w.addBody(b); return b; };

// Egy laza tárgy a szobában. A forma a tárgy befoglaló doboza; a test alvó állapotból indul.
// o: {mag, s, res, ry, rx, nev, anyag, torik, tomeg}. anyag: uveg, keramia, fa, fem, konyv, papir, doboz, puha
export function laza(s, mit, x, y, z, o = {}) {
  const m = typeof mit === 'string' ? s.modell(mit, 0, 0, 0, 0, { mag: o.mag, s: o.s, res: o.res, kopas: o.kopas }) : mit, b = typeof mit === 'string' ? m.userData.b : new THREE.Box3().setFromObject(m), k = typeof mit === 'string' ? m.scale.x : 1, c = b.getCenter(new V()).multiplyScalar(k), h = b.getSize(new V()).multiplyScalar(k * 0.5).max(new V(0.006, 0.006, 0.006));
  const g = new THREE.Group(); m.position.set(-c.x, -c.y, -c.z); m.rotation.set(0, 0, 0); g.add(m); g.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); const fel = o.rx || o.rz ? Math.abs(Math.cos(o.rx || 0) * Math.cos(o.rz || 0)) * h.y + Math.abs(Math.sin(o.rx || 0)) * h.z + Math.abs(Math.sin(o.rz || 0)) * h.x : h.y;
  g.position.set(x, s.y + y + fel + 0.002, z); s.g.add(g); m.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; if (o.torik) for (const a of [].concat(q.material)) a.side = THREE.DoubleSide; } });
  const terf = 8 * h.x * h.y * h.z, l = { g, m, h, fel, sz: s, o, anyag: o.anyag || 'fa', torik: o.torik || 0, nev: o.nev, y0: y, tomeg: o.tomeg || Math.min(6, Math.max(0.08, terf * { uveg: 500, keramia: 600, fem: 900, fa: 350, konyv: 600, papir: 60, doboz: 60, puha: 70 }[o.anyag || 'fa'])) };
  l.t = targy(s, g, 'laza:' + lazak.length, o.nev, 'felvesz', { laza: l }) && g.userData.targy; lazak.push(l); return l;
}
function testet(l) {
  const b = new CANNON.Body({ mass: l.tomeg, shape: new CANNON.Box(new CANNON.Vec3(l.h.x, l.h.y, l.h.z)), linearDamping: 0.06, angularDamping: 0.22, allowSleep: true, sleepSpeedLimit: 0.16, sleepTimeLimit: 0.4 }); b.position.copy(l.g.position); b.quaternion.copy(l.g.quaternion); l.b = b; w.addBody(b);
  b.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v < 0.7) return; if (l.torik && v > l.torik && !l.tort) { l.tort = [b.velocity.clone(), v]; return; } const t = performance.now(); if (t - (l.zajT || 0) < 110) return; l.zajT = t; H.utodes(l.anyag, [b.position.x, b.position.y, b.position.z], Math.min(1, v / 6), l.tomeg); }); b.sleep(); return b;
}
export function fizikaIndul(e) {
  E = e; for (const s of Object.values(e.sz)) { for (const u of s.utk) allo.push([u, doboz(u.x0, u.x1, u.y0, u.ules ?? u.y1, u.z0, u.z1)]); if (s.id !== 'lepcso') { doboz(s.x0 - 0.1, s.x1 + 0.1, s.y - 0.5, s.y, s.z0 - 0.1, s.z1 + 0.1); doboz(s.x0 - 0.1, s.x1 + 0.1, s.y + s.h, s.y + s.h + 0.2, s.z0 - 0.1, s.z1 + 0.1); } }
  for (const y of [-4, 0, 4, 8]) doboz(4.1, 8.7, y - 0.2, y, -0.1, 1.8); for (const y of [-2, 2, 6]) doboz(4.1, 8.7, y - 0.2, y, 5.2, 7.1);
  const l = Math.hypot(3.4, 2), a = Math.atan2(2, 3.4), hol = (x0, x1, y, rx) => { const b = doboz(x0, x1, -0.1, 0.1, -l / 2, l / 2, rx); b.position.set((x0 + x1) / 2, y - 0.1, 3.5); }; for (const y of [-4, 0, 4]) { hol(4.2, 6.4, y + 1, -a); hol(6.4, 8.6, y + 3, a); }
  for (const d of ajtok) allo.push([d, doboz(d.utk.x0, d.utk.x1, d.utk.y0, d.utk.y1, d.utk.z0, d.utk.z1)]);
  // ahol a tárgy alatt nincs ütköző (polc, párkány), oda vékony alátét kerül
  for (const l of lazak) { const y = l.sz.y + l.y0; if (l.y0 > 0.03 && !l.sz.utk.some(u => Math.abs((u.ules ?? u.y1) - y) < 0.006 && u.x0 < l.g.position.x && u.x1 > l.g.position.x && u.z0 < l.g.position.z && u.z1 > l.g.position.z)) { const m = Math.max(0.12, Math.min(0.22, Math.max(l.h.x, l.h.z))); doboz(l.g.position.x - m, l.g.position.x + m, y - 0.03, y, l.g.position.z - m, l.g.position.z + m); } const b = testet(l); b.updateAABB(); const p = b.aabb.lowerBound, q = b.aabb.upperBound; b.nem = new Set(allo.filter(([u, a]) => { a.updateAABB(); const e = a.aabb.lowerBound, f = a.aabb.upperBound; return p.x < f.x - 0.004 && q.x > e.x + 0.004 && p.z < f.z - 0.004 && q.z > e.z + 0.004 && p.y < f.y - 0.008 && q.y > e.y; }).map(a => a[1])); l.t.at = b.nem.size > 0; }
}
const benne = (s, p) => p.x > s.x0 - 0.12 && p.x < s.x1 + 0.12 && p.z > s.z0 - 0.12 && p.z < s.z1 + 0.12 && p.y > s.y - 0.3 && p.y < s.y + s.h + 0.1, hol = p => Object.values(E.sz).find(s => benne(s, p));

// Széthullás: a háromszögek a legközelebbi törésponthoz tartoznak, minden csoport külön cserép.
function osszetor(l) {
  const [v, ero] = l.tort, g = l.g; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), n = Math.round(9 + Math.min(9, l.h.length() * 40)), mag = Array.from({ length: n }, () => new V((Math.random() * 2 - 1) * l.h.x, (Math.random() * 2 - 1) * l.h.y, (Math.random() * 2 - 1) * l.h.z)), cs = mag.map(() => new Map()), a = new V(), b = new V(), c = new V(), k = new V(), mx = new THREE.Matrix4(), nm = new THREE.Matrix3();
  l.m.traverse(q => { if (!q.isMesh || !q.visible) return; const G = q.geometry, P = G.attributes.position, N = G.attributes.normal, U = G.attributes.uv, I = G.index; mx.multiplyMatrices(inv, q.matrixWorld); nm.getNormalMatrix(mx); const db = I ? I.count : P.count;
    for (let i = 0; i < db; i += 3) { const j = [0, 1, 2].map(z => I ? I.getX(i + z) : i + z), p = j.map((z, y) => [a, b, c][y].fromBufferAttribute(P, z).applyMatrix4(mx)); k.copy(a).add(b).add(c).divideScalar(3); let jo = 0, d0 = 1e9; mag.forEach((m, y) => { const d = m.distanceToSquared(k); if (d < d0) { d0 = d; jo = y; } }); let t = cs[jo].get(q.material); if (!t) cs[jo].set(q.material, t = { p: [], n: [], u: [] }); p.forEach((z, y) => { t.p.push(z.x, z.y, z.z); if (N) { const e = new V().fromBufferAttribute(N, j[y]).applyMatrix3(nm).normalize(); t.n.push(e.x, e.y, e.z); } if (U) t.u.push(U.getX(j[y]), U.getY(j[y])); }); } });
  for (const t of cs) { if (!t.size) continue; const o = new THREE.Group(), bx = new THREE.Box3(); for (const [mat, d] of t) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); if (d.n.length) G.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); else G.computeVertexNormals(); if (d.u.length) G.setAttribute('uv', new THREE.Float32BufferAttribute(d.u, 2)); G.computeBoundingBox(); bx.union(G.boundingBox); const m = new THREE.Mesh(G, mat); m.castShadow = m.receiveShadow = true; o.add(m); }
    const kz = bx.getCenter(new V()), h = bx.getSize(new V()).multiplyScalar(0.42).max(new V(0.004, 0.004, 0.004)); for (const m of o.children) m.position.sub(kz); const q = new CANNON.Body({ mass: 0.04, shape: new CANNON.Box(new CANNON.Vec3(h.x, h.y, h.z)), linearDamping: 0.12, angularDamping: 0.35, allowSleep: true, sleepSpeedLimit: 0.2, sleepTimeLimit: 0.3 }); const ki = kz.clone().normalize().applyQuaternion(g.quaternion), pw = kz.clone().applyQuaternion(g.quaternion).add(g.position); q.position.copy(pw); q.quaternion.copy(g.quaternion); q.velocity.set(v.x * 0.45 + ki.x * ero * 0.3, Math.abs(v.y) * 0.18 + ki.y * ero * 0.2 + 0.4, v.z * 0.45 + ki.z * ero * 0.3); q.angularVelocity.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18); w.addBody(q); o.position.copy(pw); o.quaternion.copy(g.quaternion); l.sz.g.add(o); cserepek.push({ g: o, b: q, sz: l.sz, cserep: 1 }); }
  while (cserepek.length > 90) { const r = cserepek.shift(); w.removeBody(r.b); r.g.removeFromParent(); r.g.traverse(q => q.geometry?.dispose()); }
  H.utodes(l.anyag, [g.position.x, g.position.y, g.position.z], 1, l.tomeg, true); torol(l); kuld('tort');
}
function torol(l) { w.removeBody(l.b); l.g.removeFromParent(); l.t.ki = true; lazak.splice(lazak.indexOf(l), 1); const i = targyak.indexOf(l.t); if (i >= 0) targyak.splice(i, 1); }

export function kivesz(l) { w.removeBody(l.b); l.b = null; l.g.removeFromParent(); l.t.ki = true; l.t.at = false; for (const q of lazak) if (q.b && q.b.position.distanceTo(l.g.position) < 0.9) q.b.wakeUp(); }
export function betesz(l, s, p, q, seb) { l.sz = s; l.g.position.copy(p); l.g.quaternion.copy(q); l.g.scale.setScalar(1); s.g.add(l.g); l.t.ki = false; l.t.sz = s; testet(l); l.b.wakeUp(); if (seb) { l.b.velocity.copy(seb); l.b.angularVelocity.set((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 7); } }
// Legmagasabb alátámasztás egy pont alatt
export function tamasz(s, x, z, y, r = 0.02) { let m = talaj(s, x, z, y); for (const u of s.utk) { const t = u.ules ?? u.y1; if (!u.ki && t <= y + 0.05 && t > m && x > u.x0 - r && x < u.x1 + r && z > u.z0 - r && z < u.z1 + r) m = t; } return m; }

let ido = 0, jp = null; const mind = f => { for (const l of lazak) if (l.b) f(l); for (const c of cserepek) f(c); };
export function fizikaLep(dt, p) {
  // a játékos lába arrébb rúgja a padlón heverő apróságokat
  if (jp && dt > 0) { const vx = (p.x - jp.x) / dt, vz = (p.z - jp.z) / dt, v = Math.hypot(vx, vz); if (v > 0.4 && v < 8) mind(l => { const q = l.b.position, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), r = 0.2 + (l.h ? Math.min(0.2, Math.max(l.h.x, l.h.z)) : 0.03); if (d < r && Math.abs(q.y - p.y) < 0.3 && (l.tomeg || 0.04) < 5 && dx * vx + dz * vz > 0) { const k = Math.min(1, 0.6 / (l.tomeg || 0.3)); l.b.wakeUp(); l.b.velocity.x = vx * 0.7 * k + dx / d * 0.5; l.b.velocity.z = vz * 0.7 * k + dz / d * 0.5; l.b.velocity.y = Math.max(l.b.velocity.y, 0.35 * k); l.b.angularVelocity.set(vz * 2 * k, 0, -vx * 2 * k); } }); } jp = { x: p.x, z: p.z };
  let eber = false; mind(l => { if (l.b.sleepState !== 2) eber = true; }); if (!eber) { ido = 0; return false; }
  if (szamlal++ % 6 === 0) for (const [u, b] of allo) b.collisionResponse = u.g ? u.nyit < 0.35 : !u.ki;
  ido = Math.min(ido + dt, 0.06); while (ido >= 1 / 120) { ido -= 1 / 120; w.step(1 / 120); }
  mind(l => { if (l.b.sleepState === 2 && l.nyugszik) return; l.nyugszik = l.b.sleepState === 2; const q = l.b.position, s = benne(l.sz, q) ? l.sz : hol(q); if (!s) { q.copy(l.jo || l.g.position); l.b.velocity.setZero(); if (!l.jo) l.b.sleep(); } else { if (s !== l.sz) { l.sz = s; s.g.add(l.g); if (l.t) l.t.sz = s; } const f = talaj(s, q.x, q.z, q.y); if (q.y < f - 0.02) { q.y = f + 0.03; l.b.velocity.y = 0; } (l.jo ||= new CANNON.Vec3()).copy(q); } l.g.position.copy(q); l.g.quaternion.copy(l.b.quaternion); });
  for (const l of [...lazak]) if (l.tort) osszetor(l);
  return true;
}
// Elmozdult bútor: a teste vele megy, és ami rajta volt, azt is viszi
export function butorral(u, dx, dz) { const a = allo.find(q => q[0] === u); if (!a) return; for (const l of lazak) if (l.b) { const g = l.b.position, t = u.ules ?? u.y1; if (g.x > u.x0 - dx && g.x < u.x1 - dx && g.z > u.z0 - dz && g.z < u.z1 - dz && g.y > t - 0.05 && g.y < t + 0.6) { g.x += dx; g.z += dz; l.g.position.x += dx; l.g.position.z += dz; } else if (l.b.sleepState === 2 && g.distanceTo(a[1].position) < 1) l.b.wakeUp(); } a[1].position.x += dx; a[1].position.z += dz; a[1].aabbNeedsUpdate = true; }
export const ebrenlet = () => lazak.filter(l => l.b && l.b.sleepState !== 2).map(l => l.sz.id + ':' + l.nev);
