// A ház 2026-os technikája a régi falak között: beléptetés, képernyők, falba épített széf.
import * as THREE from 'three';
import { M, szines } from './anyagok.js';
import { dobozGeo, meretUV } from './epit.js';
import { feliratTex, BETU } from './irat.js';
const PI = Math.PI, kell = (k, f) => (KM[k] ||= f()), KM = {};
const sima = (szin, rough, metal, o = {}) => { const a = new THREE.MeshStandardMaterial({ color: szin, roughness: rough, metalness: metal, ...o }); a.userData.m = 1; return a; };
export const nemes = () => kell('nemes', () => sima(0xb4b8bb, 0.3, 1)), sotet = () => kell('sotet', () => sima(0x16181a, 0.38, 0.35)), uveglap = () => kell('uveglap', () => sima(0x07080a, 0.42, 0.05, { envMapIntensity: 0.35 })), alu = () => kell('alu', () => sima(0xa3a7aa, 0.42, 0.85)), bronz = () => kell('bronz', () => sima(0x4a3a2a, 0.42, 0.85));
export const kijelzo = (w, h, rajz, ero = 1) => { const t = feliratTex(w, h, rajz); return new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.62, envMapIntensity: 0.3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: ero }); };
const rak = (s, g) => (m, geo, x, y, z, o = {}) => s.test(m, geo, x, y, z, { ...o, szulo: g });

// Lapos monitor; a képe a +z oldalon. Visszaadja a csoportot, a kép anyaga a paraméter.
export function monitor(s, x, y, z, ry, kep, { w = 0.54, h = 0.31 } = {}) {
  const g = s.csop(x, y, z, { ry }), t = rak(s, g), k = 0.13 + h / 2;
  t(alu(), dobozGeo(0.22, 0.008, 0.17, 0.003), 0, 0.004, -0.02); t(alu(), dobozGeo(0.045, 0.24, 0.012, 0.004), 0, 0.12, -0.06, { rx: 0.08 }); t(alu(), dobozGeo(0.05, 0.05, 0.04, 0.004), 0, k, -0.032);
  t(sotet(), dobozGeo(w + 0.012, h + 0.02, 0.014, 0.004), 0, k - 0.004, -0.008); t(uveglap(), new THREE.PlaneGeometry(w + 0.008, h + 0.016), 0, k - 0.004, -0.0004, { uv: 1 }); t(kep, new THREE.PlaneGeometry(w, h), 0, k, 0.0006, { uv: 1 });
  return g;
}
// Billentyűzet és egér, a gépelő a +z oldalon ül.
export function billentyuzet(s, x, y, z, ry) {
  const g = s.csop(x, y, z, { ry }), t = rak(s, g); t(alu(), dobozGeo(0.36, 0.008, 0.125, 0.003), 0, 0.005, 0);
  t(kell('gombok', () => new THREE.MeshStandardMaterial({ roughness: 0.6, map: feliratTex(1024, 340, (q, W, H) => { q.fillStyle = '#8f9396'; q.fillRect(0, 0, W, H); for (let r = 0; r < 5; r++) for (let i = 0; i < 15; i++) { if (r === 4 && i > 3 && i < 9) continue; q.fillStyle = '#1c1e20'; q.beginPath(); q.roundRect(8 + i * 67.5, 8 + r * 66, 60, 57, 7); q.fill(); } q.fillStyle = '#1c1e20'; q.beginPath(); q.roundRect(278, 272, 330, 57, 7); q.fill(); }) })), new THREE.PlaneGeometry(0.35, 0.116).rotateX(-PI / 2), 0, 0.0096, 0, { uv: 1 });
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 20, 14).scale(0.95, 0.5, 1.7), sotet()); e.position.set(0.25, 0.012, 0.01); e.castShadow = true; g.add(e); return g;
}
export function minigep(s, x, y, z, ry) { const g = s.csop(x, y, z, { ry }), t = rak(s, g); t(alu(), dobozGeo(0.13, 0.05, 0.13, 0.012), 0, 0.025, 0); t(kell('led', () => sima(0xffffff, 1, 0, { emissive: 0xdfeaff, emissiveIntensity: 2 })), new THREE.CircleGeometry(0.002, 10), 0.045, 0.025, 0.0655); return g; }

// Kártyaolvasó: a gyűrű pirosan ég, amíg a hozzá tartozó ajtó zárva van, különben zölden.
const olvasok = [];
export function olvaso(szulo, x, y, z, ry, zarva) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; szulo.add(g); const led = sima(0x101010, 0.5, 0, { emissive: 0xff2a14, emissiveIntensity: 2.4 }), t = (m, geo, a, b, c, o = {}) => { const q = new THREE.Mesh(o.uv ? geo : meretUV(geo, 1), m); q.position.set(a, b, c); g.add(q); };
  t(alu(), dobozGeo(0.084, 0.134, 0.012, 0.005), 0, 0, 0.006); t(uveglap(), dobozGeo(0.076, 0.126, 0.012, 0.006), 0, 0, 0.012); t(led, new THREE.RingGeometry(0.02, 0.0235, 40), 0, 0.022, 0.0188);
  t(kell('kartya', () => new THREE.MeshBasicMaterial({ transparent: true, map: feliratTex(128, 128, (q) => { q.strokeStyle = '#cfd4d6'; q.lineWidth = 5; for (const r of [16, 30, 44]) { q.beginPath(); q.arc(38, 64, r, -0.75, 0.75); q.stroke(); } }) })), new THREE.PlaneGeometry(0.026, 0.026), 0, 0.022, 0.019, { uv: 1 });
  t(led, new THREE.PlaneGeometry(0.04, 0.003), 0, -0.042, 0.0188, { uv: 1 }); olvasok.push({ led, zarva, volt: null }); return g;
}
export function olvasokLep() { for (const o of olvasok) { const z = !!o.zarva(); if (z !== o.volt) { o.volt = z; o.led.emissive.setHex(z ? 0xff2a14 : 0x2cff6a); } } }

// Forgókaros beléptető: két rozsdamentes szekrény, ferde tengelyű, háromkarú villa. A sáv x irányban járható.
const villak = [];
export function forgovilla(s, x, z0, z1) {
  const ac = nemes(), T = 0.96;
  for (const [z, d, w] of [[z1 + 0.13, 0.26, 1.02], [z0 - 0.08, 0.16, 1.02]]) {
    s.doboz(sotet(), w - 0.05, 0.07, d - 0.03, x, 0, z, { r: 0.004 }); s.doboz(ac, w, T - 0.11, d, x, 0.07, z, { r: 0.035 }); s.doboz(uveglap(), w - 0.04, 0.018, d - 0.02, x, T - 0.042, z, { r: 0.006 });
    for (const q of [-1, 1]) s.doboz(sotet(), 0.004, 0.62, 0.006, x + q * 0.22, 0.17, z - Math.sign(z - (z0 + z1) / 2) * (d / 2), { r: 0.001 }); s.utkozo(x, z, w, d, 0, T);
  }
  const jelzes = kell('zoldnyil', () => kijelzo(256, 256, (q) => { q.fillStyle = '#020403'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#43ff86'; q.lineWidth = 26; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(60, 128); q.lineTo(196, 128); q.moveTo(138, 70); q.lineTo(196, 128); q.lineTo(138, 186); q.stroke(); }, 1.7));
  for (const q of [-1, 1]) s.test(jelzes, new THREE.PlaneGeometry(0.075, 0.075), x + q * 0.5115, T - 0.12, z1 + 0.13, { ry: q * PI / 2, uv: 1 }).castShadow = false;
  olvaso(s.g, x - 0.33, s.y + T - 0.02, z1 + 0.13, 0, () => false).rotation.set(-PI / 2, 0, PI / 2);
  // A tengely a sáv felé és lefelé dől, így a három kar közül mindig egy vízszintes.
  const g = s.csop(x, 0.83, z1 - 0.035, { resze: 1 }), tengely = new THREE.Vector3(0, -Math.SQRT2, -1).normalize(), agy = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.085, 0.1, 32), ac); agy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tengely); agy.position.copy(tengely).multiplyScalar(-0.035); g.add(agy); const sapka = new THREE.Mesh(new THREE.SphereGeometry(0.052, 28, 12, 0, PI * 2, 0, PI / 2), sotet()); sapka.scale.y = 0.4; sapka.position.y = 0.05; agy.add(sapka);
  for (const v of [[0, 0, -1], [-1, -1, 0], [1, -1, 0]]) { const u = new THREE.Vector3(...v).normalize(), H = z1 - z0 - 0.27, k = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, H, 8, 18), ac); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u); k.position.copy(u).multiplyScalar(H / 2 + 0.03); g.add(k); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.userData.mozog = 1; villak.push({ g, tengely, x, z0, z1, y: s.y, fazis: 0, felen: 0 });
}
// A villa a játékos testével fordul: a sáv két vége között harmad fordulatot tesz.
export function villaLep(p, hang) { let mozog = false; for (const v of villak) { const be = p.z > v.z0 - 0.1 && p.z < v.z1 + 0.1 && Math.abs(p.y - v.y) < 1, f = be ? THREE.MathUtils.clamp((p.x - v.x + 0.55) / 0.85, 0, 1) : p.x > v.x ? 1 : 0; if (Math.abs(f - v.fazis) < 1e-4) continue; mozog = be; const fel = f > 0.5 ? 1 : 0; if (be && fel !== v.felen) hang([v.x, v.y + 0.85, v.z1]); v.felen = fel; v.fazis = f; v.g.quaternion.setFromAxisAngle(v.tengely, f * PI * 2 / 3); } return mozog; }

// Falba süllyesztett széf. A fal nyílását a szoba héja hagyja ki; a csoport +z oldala néz a szobába, eredete a nyílás közepe a fal síkjában.
export function szef(s, g, w, h, d = 0.17) {
  const t = rak(s, g), bel = szines(M.szurke, 0x6d7072), v = 0.008;
  t(bel, dobozGeo(w, h, v, 0.001), 0, 0, -d); for (const q of [-1, 1]) { t(bel, dobozGeo(v, h, d, 0.001), q * (w / 2 - v / 2), 0, -d / 2); t(bel, dobozGeo(w, v, d, 0.001), 0, q * (h / 2 - v / 2), -d / 2); t(nemes(), dobozGeo(0.022, h + 0.03, 0.008, 0.002), q * (w / 2), 0, 0.001); t(nemes(), dobozGeo(w + 0.03, 0.022, 0.008, 0.002), 0, q * (h / 2), 0.001); }
  t(kell('szeffeny', () => sima(0xffffff, 1, 0, { emissive: 0xfff0d8, emissiveIntensity: 1.6 })), dobozGeo(w - 0.06, 0.004, 0.008, 0.001), 0, h / 2 - 0.012, -0.03);
  const ajto = new THREE.Group(); ajto.position.set(-w / 2 + 0.012, 0, -0.012); g.add(ajto); const a = rak(s, ajto), W = w - 0.026, H = h - 0.026;
  a(szines(M.szurke, 0x3b4146), dobozGeo(W, H, 0.02, 0.003), W / 2, 0, 0); a(szines(M.szurke, 0x596066), dobozGeo(W - 0.05, H - 0.05, 0.012, 0.003), W / 2, 0, -0.014); for (const q of [-0.07, 0, 0.07]) a(nemes(), new THREE.CylinderGeometry(0.007, 0.007, 0.02, 16), W - 0.004, q, -0.012, { rz: PI / 2 });
  a(nemes(), new THREE.CylinderGeometry(0.032, 0.036, 0.012, 40), W * 0.4, 0.02, 0.014, { rx: PI / 2 }); a(sotet(), new THREE.CylinderGeometry(0.026, 0.026, 0.01, 40), W * 0.4, 0.02, 0.0215, { rx: PI / 2 }); a(nemes(), dobozGeo(0.075, 0.012, 0.01, 0.004), W * 0.74, 0.02, 0.022); a(nemes(), new THREE.CylinderGeometry(0.012, 0.012, 0.018, 20), W * 0.72, 0.02, 0.014, { rx: PI / 2 });
  return ajto;
}
export { BETU };
