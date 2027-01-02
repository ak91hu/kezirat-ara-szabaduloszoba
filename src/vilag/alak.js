// Emberalakok a fényképekhez és a zárójelenethez: beszkennelt minőségű modellek kész testtartással. Amelyik nem töltődött be, azt egyszerű test pótolja.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { feljegyez, ujra } from '../rendszer/hiba.js'; import { M, szines } from './anyagok.js'; import { dobozGeo } from './epit.js';
const emberek = {}; export const figurak = {}; let tartasok = {};
export async function alakokBe(nevek) {
  const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); tartasok = await fetch('/assets/alak/tartas.json').then(r => r.json()).catch(() => ({}));
  await ujra(() => gl.loadAsync('/assets/alak/figurak.glb'), { ido: 60000 }).then(g => g.scene.traverse(o => { if (o.isMesh) figurak[o.name || o.parent.name] = o; })).catch(e => feljegyez('figurák', e));
  await Promise.all(nevek.map(async n => { try { const o = (await ujra(() => gl.loadAsync(`/assets/alak/${n}.glb`), { ido: 60000 })).scene; o.traverse(x => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; x.frustumCulled = false; } }); emberek[n] = o; } catch (e) { feljegyez('alak: ' + n, e); } }));
}
function ember(ki, tartas, cm) {
  const o = clone(emberek[ki]), vallon = tartas === 'vallon', t = tartasok[vallon ? 'all' : tartas] || {}, g = new THREE.Group(); o.traverse(b => { if (!b.isBone) return; if (vallon && /^Right(Shoulder|Arm|ForeArm|Hand)/.test(b.name)) return; const q = t[b.name], p = t[b.name + '.p']; if (q) b.quaternion.fromArray(q); if (p && b.name === 'Hips') b.position.fromArray(p); });
  g.add(o); if (vallon) { const b = o.getObjectByName('RightArm'); g.updateMatrixWorld(true); const s = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.premultiply(s.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -1.2)).multiply(s)); }
  g.scale.setScalar(cm / 180); return g;
}
export function alak(d) {
  if (!emberek[d.ki]) return test(d); const { ki, cm = 175, lep = 0, kar = 0, taska, tabla } = d, i = Object.keys(emberek).sort().indexOf(ki), g = ember(ki, d.tartas || (tabla || kar > 0.5 ? 'mutat' : lep > 0.9 ? 'fut' : lep ? ['jar', 'jar2'][i % 2] : ['all', 'var', 'nez'][i % 3]), cm); g.updateMatrixWorld(true); const k = tabla && g.worldToLocal(g.getObjectByName('LeftHand').getWorldPosition(new THREE.Vector3())); kellekek(g, taska, tabla, k ? [k.x, k.z + 0.03] : undefined); return g;
}
function kellekek(g, taska, tabla, [kx, kz] = [0.25, 0.42]) {
  const t = (geo, m, x, y, z, rx = 0, rz = 0, sx = 1) => { const a = new THREE.Mesh(geo, m); a.position.set(x, y, z); a.rotation.set(rx, 0, rz); a.scale.x = sx; a.castShadow = true; g.add(a); return a; };
  if (taska) { // vászontáska a bal vállon, a kar mögött
    const v = szines(M.gyapju, 0x9a8258), p = [[0.27, 1.12, 0.02], [0.2, 1.3, 0.125], [0.135, 1.42, 0.1], [0.125, 1.485, 0.0], [0.15, 1.42, -0.1], [0.2, 1.3, -0.15], [0.27, 1.12, -0.24]].map(q => new THREE.Vector3(...q)), sz = new THREE.CatmullRomCurve3(p);
    t(dobozGeo(0.13, 0.32, 0.38, 0.03), v, 0.31, 0.96, -0.13); t(dobozGeo(0.015, 0.17, 0.39, 0.006), v, 0.38, 1.04, -0.13); t(new THREE.TubeGeometry(sz, 40, 0.013, 6), M.bor, 0, 0, 0); }
  if (tabla) { t(new THREE.BoxGeometry(0.03, 1.2, 0.03), M.tolgy, kx, 1.45, kz); const a = t(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshStandardMaterial({ map: tabla }), kx, 2.02, kz + 0.02); a.material.side = THREE.DoubleSide; }
}
function test({ cm = 175, kabat = 0x1a1b20, haj = 0x1d1511, no = false, lep = 0, kar = 0, taska = false, tabla, fej = 0 } = {}) {
  const g = new THREE.Group(), k = cm / 175, t = (geo, m, x, y, z, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const a = new THREE.Mesh(geo, m); a.position.set(x, y, z); a.rotation.set(rx, 0, rz); a.scale.set(sx, sy, sz); a.castShadow = true; g.add(a); return a; };
  const kb = szines(M.gyapju, kabat), nad = szines(M.gyapju, 0x15161a), bor = M.borszin, h = szines(M.haj, haj);
  const lat = p => new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 22);
  t(lat(no ? [[0.17, 0.62], [0.185, 0.75], [0.165, 0.95], [0.142, 1.1], [0.165, 1.28], [0.16, 1.4], [0.09, 1.47], [0.055, 1.5]] : [[0.2, 0.6], [0.2, 0.8], [0.185, 1.0], [0.19, 1.15], [0.215, 1.32], [0.2, 1.42], [0.1, 1.49], [0.06, 1.52]]), kb, 0, 0, 0, 0, 0, 1, 1, 0.62);
  t(new THREE.CylinderGeometry(0.052, 0.058, 0.12, 14), bor, 0, 1.53, 0.005); t(new THREE.SphereGeometry(0.1, 22, 18), bor, 0, 1.655, 0.012, fej, 0, 0.78, 1.14, 0.95);
  t(new THREE.SphereGeometry(0.106, 20, 16, 0, 6.3, 0, no ? 1.95 : 1.55), h, 0, 1.668, -0.012, -0.32 + fej, 0, 0.84, 1.1, 1); if (no) t(new THREE.SphereGeometry(0.1, 16, 12), h, 0, 1.56, -0.055, 0, 0, 0.88, 1.25, 0.5);
  t(new THREE.ConeGeometry(0.014, 0.035, 8), bor, 0, 1.645, 0.112, -0.2);
  for (const s of [-1, 1]) {
    const l = lep * s, vall = no ? 0.175 : 0.215; t(new THREE.CapsuleGeometry(0.068, 0.36, 6, 12), nad, 0.09 * s, 0.68, Math.sin(l) * 0.17, -l * 0.8); t(new THREE.CapsuleGeometry(0.05, 0.36, 6, 12), nad, 0.09 * s, 0.28, Math.sin(l) * 0.36 - (l < 0 ? 0.05 : 0), l < 0 ? 0.6 : -l * 0.5); t(new THREE.BoxGeometry(0.085, 0.07, 0.26), M.feketefem, 0.09 * s, 0.04, Math.sin(l) * 0.44 + 0.04, l < 0 ? 0.5 : 0);
    const ka = s > 0 ? kar : 0; t(new THREE.CapsuleGeometry(0.05, 0.25, 6, 12), kb, vall * s, 1.24, -Math.sin(l) * 0.09 + Math.sin(ka) * 0.1, l * 0.6 - ka, 0.1 * s); t(new THREE.CapsuleGeometry(0.041, 0.22, 6, 12), kb, (vall + 0.03) * s, ka > 0.5 ? 1.12 : 0.98, -Math.sin(l) * 0.16 + (ka > 0.5 ? 0.24 : 0.03), ka > 0.5 ? -1.4 : l * 0.5 - 0.2); t(new THREE.SphereGeometry(0.045, 12, 10), bor, (vall + 0.03) * s, ka > 0.5 ? 1.15 : 0.82, -Math.sin(l) * 0.2 + (ka > 0.5 ? 0.4 : 0.07), 0, 0, 0.7, 1.2, 0.9);
  }
  kellekek(g, taska, tabla);
  g.scale.setScalar(k); return g;
}
