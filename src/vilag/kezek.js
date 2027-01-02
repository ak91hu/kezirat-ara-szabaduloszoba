// A játékos keze: csontvázas, fényképes bőrű modell, fogásonként beállított ujjakkal, gyapjúkabát-ujjal és ingmandzsettával.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { M, szines } from './anyagok.js';
let minta;
export const kezBe = async () => {
  minta = (await new GLTFLoader().loadAsync('/assets/kez.glb')).scene;
  minta.traverse(o => { if (o.isMesh) { const a = o.material; a.roughness = 0.62; a.color.set(0xf0cdb8); a.normalScale.set(1.1, 1.1); a.envMapIntensity = 0.9; a.map.anisotropy = 4; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; } });
};
// Fogások. Ujjanként [tőízület hajlítása, középső, utolsó, széttartás]; hüvelyk: [x, z, középső, utolsó, csavarás]. A forg a kézfej állása, a pont a fogás helye a kéz terében.
export const FOGASOK = {
  lap: { h: [-0.42, -0.42, -0.12, -0.05, 0], u: [[0.1, 0.12, 0.08, 0.02], [0.12, 0.14, 0.08, 0], [0.16, 0.18, 0.1, -0.02], [0.22, 0.25, 0.12, -0.06]], forg: [-0.32, -0.25, 0.98], pont: 'huvelyk', ki: [0, 0, -0.0085] },
  marok: { h: [-0.55, 0.05, 0.1, 0.25, 0], u: [[-0.85, -0.95, -0.5, 0.02], [-0.92, -1.0, -0.55, 0], [-1.0, -1.02, -0.55, -0.02], [-1.05, -1.05, -0.55, -0.05]], forg: [-0.35, 0.95, 0.5], pont: [0.004, 0.078, 0.046] },
  tenyer: { h: [-0.2, -0.2, 0, 0.05, 0], u: [[-0.28, -0.32, -0.18, 0.05], [-0.3, -0.36, -0.2, 0], [-0.36, -0.42, -0.22, -0.04], [-0.44, -0.48, -0.25, -0.1]], forg: [-1.05, 0.15, 0.55], pont: [0, 0.085, 0.036] },
  lapos: { h: [0.12, -0.35, -0.05, 0, 0], u: [[-0.02, -0.05, -0.03, 0.06], [-0.02, -0.05, -0.03, 0], [-0.03, -0.06, -0.03, -0.05], [-0.04, -0.08, -0.04, -0.12]], forg: [-1.5, 0.15, 0.45], pont: [0, 0.085, 0.03] },
  laza: { h: [-0.1, -0.1, 0.15, 0.1, 0], u: [[-0.2, -0.3, -0.2, 0.06], [-0.25, -0.35, -0.2, 0], [-0.3, -0.4, -0.25, -0.05], [-0.35, -0.45, -0.25, -0.12]], forg: [0, 0, 0], pont: [0, 0.07, 0.03] }
};
const q = new THREE.Quaternion(), e = new THREE.Euler();
export function poz(g, f) {
  const cs = g.userData.csont, be = (n, x, y, z) => { const b = cs[n]; if (b) b.quaternion.copy(b.userData.q0).multiply(q.setFromEuler(e.set(x, y, z))); };
  f.u.forEach(([a, b, c, sz], i) => { be(`finger${i + 2}-1`, a, 0, sz); be(`finger${i + 2}-2`, b, 0, 0); be(`finger${i + 2}-3`, c, 0, 0); });
  const h = f.h; be('finger1-1', h[0], h[4], h[1]); be('finger1-2', h[2], 0, 0); be('finger1-3', h[3], 0, 0); if (f.cs) be('wrist', ...f.cs);
}
const gyurt = (r0, r1, h, n, er, mag) => { const g = new THREE.CylinderGeometry(r1, r0, h, 40, n, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + er * (Math.sin(y * 19 + Math.sin(a * 2 + mag) * 2.2) * 0.6 + Math.sin(y * 41 + a * 3 + mag) * 0.4) * Math.min(1, (1 - y) * 6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
export function kez(oldal = 1, fogas = 'lap') {
  const f = typeof fogas === 'string' ? FOGASOK[fogas] : fogas, ki = new THREE.Group(), b = new THREE.Group(), k = clone(minta), cs = {}; ki.add(b); b.add(k); k.userData.csont = cs;
  k.traverse(o => { if (o.isBone || /finger|wrist|metacarpal|lowerarm/.test(o.name)) { o.userData.q0 = o.quaternion.clone(); cs[o.name] = o; } }); poz(k, f);
  const ujj = new THREE.Group(); k.add(ujj); const t = (geo, m, y) => { const a = new THREE.Mesh(geo, m); a.position.set(0, y, 0); a.castShadow = a.receiveShadow = true; ujj.add(a); return a; };
  t(gyurt(0.037, 0.034, 0.07, 6, 0.012, 1), szines(M.papirfeher, 0xd9d6cc), -0.03).scale.z = 0.82; t(gyurt(0.058, 0.044, 0.34, 40, 0.035, oldal), M.gyapjuk, -0.212).scale.z = 0.86; { const p = t(new THREE.TorusGeometry(0.0425, 0.0032, 8, 40), M.gyapjuk, -0.043); p.rotation.x = Math.PI / 2; p.scale.y = 0.86; }
  if (cs['lowerarm02']) { const al = new THREE.Vector3(), i = new THREE.Vector3(); k.updateMatrixWorld(true); cs.lowerarm02.getWorldPosition(al); cs.wrist.getWorldPosition(i); ujj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), i.sub(al).normalize()); }
  b.rotation.set(...f.forg); const pt = new THREE.Vector3();
  if (f.pont === 'huvelyk') { cs['finger1-3'].updateWorldMatrix(true, false); pt.set(0, 0.021, 0).applyMatrix4(cs['finger1-3'].matrixWorld); pt.applyMatrix4(ki.matrixWorld.clone().invert()); b.position.copy(pt).negate().add(new THREE.Vector3(...(f.ki || [0, 0, 0]))); } else k.position.set(...f.pont).negate(); ki.scale.x = oldal; return ki;
}
