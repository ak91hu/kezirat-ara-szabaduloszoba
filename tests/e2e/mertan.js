// A ház tényleges háromszögeiből mér, nem az ütköződobozokból: ami a képen lebeg vagy egymásba lóg, azt itt meg kell találni.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
const V = THREE.Vector3, E4 = new THREE.Matrix4(), NAGY = 1.02;
const f2 = n => n.toFixed(2);

// Egy szoba minden darabja világkoordinátás háromszögekkel.
export function darabok(s) {
  const ki = []; s.g.updateMatrixWorld(true);
  const uj = (P, tobb) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.computeBoundingBox(); const d = { g, b: g.boundingBox, ...tobb }; Object.defineProperty(d, 'bvh', { get() { return this._b ||= this.g.boundsTree = new MeshBVH(this.g, { maxLeafSize: 8 }); } }); if (P.length) ki.push(d); return d; };
  const haromszog = (m, M) => { const p = m.geometry.attributes.position, i = m.geometry.index, n = i ? i.count : p.count, o = new Float32Array(n * 3), v = new V(); for (let k = 0; k < n; k++) { m.getVertexPosition(i ? i.getX(k) : k, v).applyMatrix4(M); o.set([v.x, v.y, v.z], k * 3); } return o; };
  const latszik = m => { for (let q = m; q && q !== s.g; q = q.parent) if (!q.visible) return false; return ![m.material].flat().every(a => a.visible === false); };
  for (const c of s.g.children) {
    if (c.userData.szereplo) continue; // élő szereplő: az emberek.spec.js méri az útján végig
    if (c.isMesh && c.userData.darab) { let k = 0; const a = c.geometry.attributes.position.array; for (const [n, egys] of c.userData.darab) { uj(a.slice(k * 3, (k + n) * 3), { fajta: 'szilard', egys, nev: c.name, atl: c.material.transparent }); k += n; } continue; }
    if (c.isMesh && c.material.vertexColors) { uj(haromszog(c, c.matrixWorld), { fajta: 'hej', nev: 'fal' }); continue; }
    if (c.isMesh && (c.material.type === 'ShaderMaterial' || c.userData.kint)) continue;
    const r = [], u = []; c.traverse(m => { if (!m.isMesh || !latszik(m) || m.userData.kint) return; const h = haromszog(m, m.matrixWorld); r.push(h); if (!m.material.transparent) u.push(h); }); if (!r.length) continue;
    const egybe = r => { const P = new Float32Array(r.reduce((a, q) => a + q.length, 0)); let k = 0; for (const q of r) { P.set(q, k); k += q.length; } return P; }, P = egybe(r);
    let t; c.traverse(m => { t ||= m.userData.targy; }); uj(P, { fajta: t?.laza ? 'laza' : c.userData.nev ? 'modell' : 'csoport', nev: c.userData.nev || t?.id || c.children[0]?.material?.name || '?', cim: t?.nev, o: c, t, fiok: /^fiok:/.test(t?.id || ''), uveg: u.length < r.length && egybe(u) });
  }
  return ki;
}
const hol = d => { const c = d.b.getCenter(new V()); return `${d.nev}${d.cim ? ' (' + d.cim + ')' : ''} @ ${f2(c.x)},${f2(d.b.min.y)},${f2(c.z)}`; };
const kozel = (a, b, r) => a.b.min.x < b.b.max.x + r && a.b.max.x > b.b.min.x - r && a.b.min.y < b.b.max.y + r && a.b.max.y > b.b.min.y - r && a.b.min.z < b.b.max.z + r && a.b.max.z > b.b.min.z - r;
const pontok = (a, b, r) => { const p = a.g.attributes.position, o = [], q = new V(), B = b.b.clone().expandByScalar(r); for (let i = 0; i < p.count; i++) if (B.containsPoint(q.fromBufferAttribute(p, i))) o.push(q.clone()); const l = Math.max(1, Math.ceil(o.length / 500)); return o.filter((_, i) => i % l === 0); }, hh = {};
const er = (a, b, r) => (b.bvh && a.bvh.intersectsGeometry(b.g, E4)) || pontok(b, a, r).some(p => a.bvh.closestPointToPoint(p, hh, 0, r)) || pontok(a, b, r).some(p => b.bvh.closestPointToPoint(p, hh, 0, r));

// 1. Ami sehol nem ér semmihez, ami a falig, padlóig vagy plafonig vezetne, az lebeg.
export function lebeg(D, r = 0.008) {
  const sz = D.map((_, i) => i), gy = i => { while (sz[i] !== i) i = sz[i] = sz[sz[i]]; return i; }, f = D.findIndex(d => d.fajta === 'hej'), rend = D.map((d, i) => [d, i]).sort((a, b) => a[0].b.min.x - b[0].b.min.x);
  D.forEach((d, i) => { if (d.fajta === 'hej' || d.o?.userData.resze) sz[i] = f; });
  // a falhéj egyszerű és egyszerű: először ahhoz mérünk mindent, utána egymáshoz
  const hej = D.filter(d => d.fajta === 'hej'); D.forEach((d, i) => { if (d.fajta !== 'hej' && hej.some(h => kozel(h, d, r) && er(h, d, r))) sz[gy(i)] = gy(f); });
  for (let i = 0; i < rend.length; i++) for (let k = i + 1; k < rend.length; k++) { const [a, x] = rend[i], [b, y] = rend[k]; if (b.b.min.x > a.b.max.x + r) break; if (gy(x) === gy(y) || !kozel(a, b, r)) continue; const [n, m] = a.g.attributes.position.count > b.g.attributes.position.count ? [a, b] : [b, a]; if (er(n, m, r)) sz[gy(x)] = gy(y); }
  const cs = new Map(); D.forEach((d, i) => { if (gy(i) !== gy(f)) { const k = gy(i); if (!cs.has(k)) cs.set(k, []); cs.get(k).push(d); } });
  return [...cs.values()].map(l => { l.sort((a, b) => a.b.min.y - b.b.min.y); return l.slice(0, 2).map(hol).join(' + ') + (l.length > 2 ? ` és még ${l.length - 2}` : ''); });
}

const FUGG = /chandelier|hanging|fluorescent/i, TAMASZKODIK = /hand_truck|ladder|broom|throw_pillows/;
// 2. Amit letettek, az alatt ott van valami: a legalsó pontjai alatt mérve a rést.
export function alatamaszt(D, mely, tures = 0.012) {
  const ki = [], le = new V(0, -1, 0), jobb = (d, p) => { let m = Infinity; for (const q of D) { if (q === d || q.fiok || p.x < q.b.min.x - 1e-3 || p.x > q.b.max.x + 1e-3 || p.z < q.b.min.z - 1e-3 || p.z > q.b.max.z + 1e-3 || q.b.min.y > p.y || q.b.max.y < p.y - 0.5) continue; const h = q.bvh.raycastFirst(new THREE.Ray(p, le), THREE.DoubleSide); if (h && h.distance < m) m = h.distance; } return m; };
  for (const d of D.filter(mely)) {
    if (d.o.userData.fali || FUGG.test(d.nev)) continue; // falon vagy mennyezeten: azt a lebeg() méri
    const p = d.g.attributes.position, y0 = d.b.min.y, l = []; for (let i = 0; i < p.count; i++) if (p.getY(i) < y0 + (d.fajta === 'modell' ? 0.02 : 0.006)) l.push(new V().fromBufferAttribute(p, i));
    // szélső pontok nyolc irányban és a közép
    const c = d.b.getCenter(new V()), v = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = Math.cos(a), z = Math.sin(a); v.push(l.reduce((m, q) => (q.x - c.x) * x + (q.z - c.z) * z > (m.x - c.x) * x + (m.z - c.z) * z ? q : m)); }
    const FEL = 0.03, r = v.map(q => jobb(d, new V(q.x, y0 + FEL, q.z)) - FEL), min = Math.min(...r); if (min > tures) { ki.push(`${hol(d)}: ${min === Infinity ? 'semmi' : (min * 100).toFixed(1) + ' cm'} alatta`); continue; }
    const j = v.filter((_, i) => r[i] < tures), bx = new THREE.Box3().setFromPoints(j), sz = Math.max(d.b.max.x - d.b.min.x, d.b.max.z - d.b.min.z) * 0.2 + 0.01; if (!TAMASZKODIK.test(d.nev) && d.t?.laza?.anyag !== 'puha' && !d.o.userData.resze && (c.x < bx.min.x - sz || c.x > bx.max.x + sz || c.z < bx.min.z - sz || c.z > bx.max.z + sz)) ki.push(`${hol(d)}: lebillenne`);
  }
  return ki;
}

// 3. Két tárgy nem lóghat egymásba: a mélységet a kisebbik összehúzott másával méri.
export function egymasban(D, tures = 0.012) {
  const ki = [], T = D.filter(d => d.fajta !== 'hej' && d.fajta !== 'szilard'), v = new V(), k = new V(), P = new V(), Q = new THREE.Quaternion(), zart = (a, p) => { let n = 0; for (const [x, y, z] of [[1, 0.13, 0.07], [-0.1, 1, 0.21], [0.17, -0.09, 1]]) if (a.bvh.raycast(new THREE.Ray(p, new V(x, y, z).normalize()), THREE.DoubleSide).length % 2) n++; return n === 3; };
  const szuk = d => { d.b.getSize(v); d.b.getCenter(k); const s = new V(...['x', 'y', 'z'].map(t => Math.max(0.3, 1 - 2 * tures / Math.max(v[t], 1e-4)))); P.copy(k).sub(k.clone().multiply(s)); return new THREE.Matrix4().compose(P, Q, s); };
  const metsz = (a, b) => { if (!kozel(a, b, -tures)) return false; const [n, m] = a.b.getSize(new V()).length() > b.b.getSize(new V()).length() ? [a, b] : [b, a]; return (m.bvh && n.bvh.intersectsGeometry(m.g, szuk(m))) || zart(n, m.b.getCenter(new V())); };
  const enged = (a, b) => (a.fiok && (b.fiok || b.fajta === 'szilard')) || (b.fiok && a.fajta === 'szilard');
  for (let i = 0; i < T.length; i++) { for (let j = i + 1; j < T.length; j++) if (!enged(T[i], T[j]) && !(T[i].o.userData.resze && T[j].o.userData.resze) && metsz(T[i], T[j])) ki.push(`${hol(T[i])} × ${hol(T[j])}`); for (const d of D) if (d.fajta === 'szilard' && !T[i].o.userData.resze && !enged(T[i], d) && metsz(T[i], d)) ki.push(`${hol(T[i])} × ${hol(d)}`); }
  // összetett, de egybeépített holmi (kézirathalom, lámpa, könyvsor) egymással
  const E = D.filter(d => d.egys); for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) if (E[i].egys !== E[j].egys && metsz(E[i], E[j])) ki.push(`${hol(E[i])} × ${hol(E[j])}`);
  return [...new Set(ki)];
}

// 4. A bútor nem lóg ki a falon.
export function falban(s, D, tures = 0.03) {
  return D.filter(d => d.fajta === 'laza' || d.fajta === 'modell').filter(d => { const n = (t, a) => s.nyil.some(q => (t === 'z' ? 'ed' : 'kn').includes(q.f) && Math.abs(a - q.k) < q.w / 2 + 0.1); const c = d.b.getCenter(new V()); return ((d.b.min.x < s.x0 - tures || d.b.max.x > s.x1 + tures) && !n('x', c.z)) || ((d.b.min.z < s.z0 - tures || d.b.max.z > s.z1 + tures) && !n('z', c.x)) || d.b.min.y < s.y - tures || d.b.max.y > s.y + s.h + tures; }).map(hol);
}

// Üvegen átlátni: takarásnál csak az átlátszatlan lapok számítanak.
const atlatszatlan = d => { if (!d.uveg) return d.bvh; if (!d.uvegBvh) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.uveg.length ? d.uveg : new Float32Array(9), 3)); d.uvegBvh = new MeshBVH(g); } return d.uvegBvh; };
// 5. Kép, tábla, felirat: szemből és kissé oldalról is minden pontja látszik.
export function takart(s, D, tav = 1.1) {
  const ki = [], v = new V(), n = new V(), q = new THREE.Quaternion(), l = []; s.g.traverse(o => { if (o.userData.lap) l.push(o); });
  for (const o of l) {
    let e = o; while (e.parent && e.parent !== s.g) e = e.parent; let lat = true; for (let p = o; p && p !== s.g; p = p.parent) if (!p.visible) lat = false; if (!lat) continue;
    o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, t = new Set(); o.getWorldQuaternion(q); n.set(0, 0, 1).applyQuaternion(q); const rossz = []; let ossz = 0;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const p = v.set(b.min.x + (b.max.x - b.min.x) * (0.03 + 0.94 * i / 8), b.min.y + (b.max.y - b.min.y) * (0.03 + 0.94 * j / 6), b.max.z).applyMatrix4(o.matrixWorld).clone(), ray = new THREE.Ray(p.clone().addScaledVector(n, 0.004), n); ossz++;
      for (const d of D) { if (d.atl || d.fajta === 'laza' || !ray.intersectsBox(d.b, v)) continue; const h = atlatszatlan(d).raycast(ray, THREE.DoubleSide).some(h => h.distance > (d.o === e ? 0.03 : 0) && h.distance < tav); if (h) { rossz.push([i, j]); t.add(hol(d)); break; } }
      // a falba csúszott lap a fal mögül nem látszik
      const c = p; if (c.x < s.x0 - 0.002 && !s.nyil.some(y => y.f === 'n')) { rossz.push([i, j]); t.add('fal'); } }
    if (rossz.length > ossz * 0.02) { const c = new V(); o.getWorldPosition(c); ki.push(`${o.userData.lap} @ ${f2(c.x)},${f2(c.y)},${f2(c.z)}: ${Math.round(100 * rossz.length / ossz)}% takarva (${[...t].slice(0, 3).join('; ')})`); }
  }
  return ki;
}

// 6. Nyitás közben az ajtólap semmibe nem ér bele.
// A fülke fala a zsanérnál mindig érinti a saját ajtaját, ezért az nem számít.
export function ajtoiv(ajtok, D, szel = 1.75) {
  const ki = []; for (const d of ajtok) { const m = []; d.z.traverse(o => { if (o.isMesh) m.push(o); }); const r0 = d.z.rotation.y, t = new Set(); const kozeli = Object.values(D).flat().filter(q => q.b.min.y < d.y + d.h && q.b.max.y > d.y + 0.03 && q.fajta !== 'hej' && Math.hypot(Math.max(q.b.min.x - d.z.position.x, 0, d.z.position.x - q.b.max.x), Math.max(q.b.min.z - d.z.position.z, 0, d.z.position.z - q.b.max.z)) < d.w);
    for (let k = 1; k <= 14; k++) { d.z.rotation.y = -d.ir * (d.vz ? 1 : -1) * k / 14 * (d.szog || szel); d.z.updateMatrixWorld(true); for (const q of kozeli) { if (t.has(q) || q.t && q.t.id === d.id || d.fal && /muanyag|lakk|zoldfem/.test(q.nev)) continue; const inv = q.bvh; for (const o of m) { if (o.geometry.parameters?.width < 0.03) continue; if (inv.intersectsGeometry(o.geometry, o.matrixWorld)) { t.add(q); ki.push(`${d.id} (${Math.round(k / 14 * (d.szog || szel) * 57.3)}°): ${hol(q)}`); break; } } } }
    d.z.rotation.y = r0; d.z.updateMatrixWorld(true); }
  return ki;
}
export { hol, NAGY };
