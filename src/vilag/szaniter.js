// Mosdók berendezése: porcelán, csapok, fülkék, adagolók. A darabok alakja egyszer készül el, minden példány ugyanazt a hálót használja.
import { opalbura } from './irodabutor.js';
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fulkeajtok, szog } from './ajtolap.js';
import { M, szines } from './anyagok.js';
import { dobozGeo, meretUV } from './epit.js';
import { kiir, tabla, targy } from './butor.js';
import { BETU, feliratTex } from './irat.js';
import { alu, nemes, sotet, uveglap } from './korszeru.js';
import { T3, animal, hely, kezel, szol, zaj } from '../rejtvenyek/kozos.js';
const PI = Math.PI, V2 = THREE.Vector2, lathe = (p, n = 36, a, b) => new THREE.LatheGeometry(p.map(q => new V2(...q)), n, a, b), nyit = (g, kx, kz) => g.scale(kx, 1, kz);
let sor = 0; export const nez = (s, o, nev, szoveg) => { const id = 'emelet:' + sor++; kezel(id, () => szol(szoveg)); return targy(s, o, id, nev, 'hasznal'); };

// Falon álló darab: a csoport a fal síkjában van, a +z a szoba felé néz.
// Porcelántest egymás fölötti, lekerekített metszetekből: [magasság, fél szélesség, hátsó él, első él, szögletesség].
export function loft(metszetek, N = 44) {
  const P = [], I = [], M_ = metszetek.length; for (const [y, w, h, e, n = 2.4] of metszetek) for (let i = 0; i < N; i++) { const a = i / N * PI * 2, c = Math.cos(a), q = Math.sin(a), k = 2 / n, m = (h + e) / 2, d = (e - h) / 2; P.push(Math.sign(c) * Math.abs(c) ** k * w, y, m + Math.sign(q) * Math.abs(q) ** (q < 0 ? 0.62 : k) * d); }
  for (let j = 0; j < M_ - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// Egy csoport darabjai anyagonként egyetlen hálóvá olvadnak; ugyanaz a fajta másodszor már kész geometriát kap.
const keszlet = {};
export function epitve(s, g, fajta, rakd) {
  if (!keszlet[fajta]) { const l = new Map(), be = (m, geo, x = 0, y = 0, z = 0, o = {}) => { let q = geo.index ? geo.toNonIndexed() : geo; q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new THREE.Vector3(1, 1, 1))); for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); if (!l.has(m)) l.set(m, []); l.get(m).push(q); }; rakd(be); keszlet[fajta] = [...l].map(([m, q]) => [m, meretUV(mergeGeometries(q), 1)]); }
  for (const [m, q] of keszlet[fajta]) { const o = new THREE.Mesh(q, m); o.castShadow = !m.transparent; o.receiveShadow = true; g.add(o); s.db++; }
}
const viztukor = () => VT ||= new THREE.MeshStandardMaterial({ name: 'wcviz', color: 0x9fb4b8, roughness: 0.05, transparent: true, opacity: 0.6, envMapIntensity: 0.6 }); let VT;
const gyuru = (w, h, e, belul, vast) => { const pont = (W, a, b, N = 56) => Array.from({ length: N }, (_, i) => { const t = i / N * PI * 2, c = Math.cos(t), q = Math.sin(t); return new V2(Math.sign(c) * Math.abs(c) ** 0.86 * W, -((a + b) / 2 + Math.sign(q) * Math.abs(q) ** (q < 0 ? 0.66 : 0.86) * (b - a) / 2)); }), S = new THREE.Shape(pont(w, h, e)); if (belul) S.holes.push(new THREE.Path(pont(w - belul, h + belul * 1.05, e - belul * 1.1))); return new THREE.ExtrudeGeometry(S, { depth: vast, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelOffset: -0.006, bevelSegments: 3, curveSegments: 1 }).rotateX(-PI / 2); };
export function wc(s, x, z, ry, fedel, regi) {
  const g = s.csop(x, 0, z, { ry }), P = M.porcelan, N = nemes(), F = szines(M.porcelan, 0xf1eee6), HEN = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
  epitve(s, g, 'wc' + (fedel ? 1 : 0) + (regi ? 'r' : ''), t => {
    // talp, törzs, perem, majd befelé: perem alatti öblítőhorony, tölcsér, vízzár
    t(P, loft([[0, 0.108, 0.1, 0.5, 3], [0.014, 0.112, 0.096, 0.505, 3], [0.05, 0.104, 0.1, 0.495, 3], [0.13, 0.098, 0.09, 0.49, 2.8], [0.2, 0.112, 0.07, 0.52, 2.6], [0.27, 0.146, 0.045, 0.585, 2.4], [0.325, 0.172, 0.03, 0.64, 2.3], [0.365, 0.184, 0.022, 0.668, 2.3], [0.392, 0.187, 0.02, 0.676, 2.3], [0.402, 0.182, 0.025, 0.67, 2.3], [0.405, 0.172, 0.05, 0.658, 2.3], [0.405, 0.142, 0.235, 0.628, 2.2], [0.399, 0.134, 0.243, 0.62, 2.2], [0.378, 0.132, 0.246, 0.617, 2.2], [0.366, 0.146, 0.235, 0.629, 2.2], [0.345, 0.14, 0.242, 0.618, 2.2], [0.29, 0.112, 0.27, 0.575, 2.2], [0.235, 0.082, 0.29, 0.515, 2.1], [0.19, 0.056, 0.3, 0.45, 2], [0.165, 0.004, 0.36, 0.38, 2]]));
    t(viztukor(), new THREE.CircleGeometry(0.078, 30).rotateX(-PI / 2).scale(1, 1, 1.42), 0, 0.236, 0.4);
    // csavarsapkák a talpon
    for (const q of [-1, 1]) t(F, new THREE.SphereGeometry(0.0125, 14, 8, 0, PI * 2, 0, PI / 2), q * 0.128, 0, 0.3); for (const q of [-1, 1]) t(F, HEN(0.018, 0.02, 0.012), q * 0.118, 0.006, 0.3);
    if (regi) { // magasan ülő öntöttvas tartály konzolokon, leszálló sárgaréz csővel és karral
      const Z = M.zoldfem, R = M.rezkopott; t(P, loft([[1.95, 0.2, 0.02, 0.19, 7], [1.97, 0.215, 0.006, 0.2, 7], [2.2, 0.235, 0.004, 0.215, 7], [2.215, 0.25, 0.002, 0.228, 7], [2.235, 0.25, 0.002, 0.228, 7], [2.25, 0.23, 0.014, 0.21, 6], [2.256, 0.002, 0.1, 0.104, 2]], 52)); for (const q of [-1, 1]) { t(Z, dobozGeo(0.022, 0.2, 0.012, 0.002), q * 0.15, 1.86, 0.006); t(Z, dobozGeo(0.022, 0.014, 0.19, 0.002), q * 0.15, 1.943, 0.1); t(Z, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.77, 0.01], [0, 1.8, 0.07], [0, 1.88, 0.1], [0, 1.935, 0.17]].map(a => new THREE.Vector3(...a))), 20, 0.007, 8), q * 0.15, 0, 0); }
      t(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.95, 0.08], [0, 1.85, 0.06], [0, 1.6, 0.05], [0, 0.75, 0.05], [0, 0.5, 0.052], [0, 0.4, 0.09]].map(a => new THREE.Vector3(...a))), 60, 0.0155, 14)); for (const y of [1.45, 0.85]) { t(R, HEN(0.021, 0.021, 0.022), 0, y, 0.05); t(R, HEN(0.006, 0.006, 0.05), 0, y, 0.025, { rx: PI / 2 }); t(R, HEN(0.02, 0.02, 0.004), 0, y, 0.002, { rx: PI / 2 }); } t(M.gumi, HEN(0.028, 0.03, 0.05), 0, 0.42, 0.085); t(R, HEN(0.011, 0.011, 0.04), 0.1, 2.27, 0.1); t(R, dobozGeo(0.016, 0.01, 0.2, 0.003), 0.15, 2.29, 0.19, { ry: 0.6 }); t(R, new THREE.TorusGeometry(0.01, 0.0025, 8, 16), 0.2, 2.283, 0.262);
    } else {
    // tartály domború fedéllel, kétrészes öblítőgombbal
    t(P, loft([[0.404, 0.158, 0.012, 0.158, 7], [0.42, 0.168, 0.006, 0.165, 7], [0.6, 0.181, 0.005, 0.175, 7], [0.752, 0.186, 0.004, 0.18, 7], [0.756, 0.15, 0.03, 0.15, 7]], 52)); t(P, loft([[0.752, 0.186, 0.004, 0.182, 7], [0.758, 0.196, 0.002, 0.191, 7], [0.776, 0.197, 0.002, 0.192, 7], [0.788, 0.188, 0.008, 0.184, 7], [0.794, 0.15, 0.03, 0.155, 6], [0.796, 0.002, 0.09, 0.094, 2]], 52));
    t(N, HEN(0.03, 0.032, 0.007, 30), 0, 0.7985, 0.095); for (const [q, w] of [[-1, 0.021], [1, 0.011]]) t(N, new THREE.CylinderGeometry(0.0245, 0.0245, 0.006, 24, 1, false, q > 0 ? 0 : PI, PI).scale(1, 1, 1), q * 0.0012, 0.803 + w * 0.05, 0.095);
    // bekötés: sarokszelep, flexibilis cső
    t(N, HEN(0.02, 0.02, 0.006), -0.165, 0.2, 0.004, { rx: PI / 2 }); t(N, HEN(0.009, 0.009, 0.05), -0.165, 0.2, 0.03, { rx: PI / 2 }); t(N, HEN(0.012, 0.012, 0.03), -0.165, 0.2, 0.05); t(N, HEN(0.014, 0.01, 0.014), -0.165, 0.2, 0.07, { rx: PI / 2 }); t(N, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.165, 0.21, 0.05], [-0.165, 0.29, 0.055], [-0.14, 0.36, 0.075], [-0.125, 0.408, 0.085]].map(a => new THREE.Vector3(...a))), 18, 0.006, 8));
    }
    // ülőke, zsanérok, fedél
    t(F, gyuru(0.186, 0.212, 0.678, 0.062, 0.012), 0, 0.413, 0); for (const q of [-1, 1]) for (const e of [0.24, 0.6]) t(F, dobozGeo(0.02, 0.006, 0.03, 0.002), q * (e < 0.4 ? 0.13 : 0.1), 0.4085, e + 0.02); for (const q of [-1, 1]) { t(N, HEN(0.012, 0.012, 0.016), q * 0.075, 0.412, 0.205); t(N, HEN(0.0085, 0.0085, 0.05), q * 0.075, 0.425, 0.205, { rz: PI / 2 }); }
    const h = loft([[0, 0.184, 0, 0.47, 2.3], [0.01, 0.188, -0.002, 0.474, 2.3], [0.018, 0.18, 0.006, 0.464, 2.3], [0.024, 0.13, 0.05, 0.41, 2.2], [0.026, 0.003, 0.22, 0.226, 2]]), al = loft([[0.026, 0.003, 0.22, 0.226, 2], [0.004, 0.16, 0.03, 0.44, 2.2], [0, 0.184, 0, 0.47, 2.3]].map(([y, ...r]) => [Math.min(y, 0.004), ...r])); if (fedel) { t(F, h, 0, 0.432, 0.208); t(F, al, 0, 0.432, 0.208); } else { const o = { rx: -PI / 2 - 0.02 }; const m = new THREE.Matrix4().makeRotationX(o.rx); for (const q of [h, al]) { q.applyMatrix4(m); t(F, q, 0, 0.432, 0.228); } }
  });
  s.utkozo(x + Math.sin(ry) * 0.33, z + Math.cos(ry) * 0.33, Math.abs(Math.sin(ry)) > 0.5 ? 0.66 : 0.38, Math.abs(Math.sin(ry)) > 0.5 ? 0.38 : 0.66, 0, 0.82);
  const l = regi && lanc(s, g);
  const id = 'wc:' + sor++; let meg = 0; kezel(id, () => { const n = performance.now(); if (n - meg < 5000) return; meg = n; if (l) animal(650, t => { l.position.y = l.userData.y - 0.07 * Math.sin(PI * t); }); zaj('oblit', hely(g)); }); (s.r.wck ||= []).push({ x, z, ry, lanc: l || null }); return targy(s, g, id, 'WC-öblítő', 'hasznal', { tav: 1.6 });
}
// Húzólánc porcelán fogantyúval; a helyiség r.lancok listájában fülkék szerint sorban.
function lanc(s, g) {
  const H = 0.84, c = new THREE.Group(); c.userData = { y: 2.275, h: H, mozog: 1 }; c.position.set(0.2, 2.275, 0.262); g.add(c);
  epitve(s, c, 'lanc', t => { for (let i = 0; i < 48; i++) t(M.rezkopott, new THREE.TorusGeometry(0.0062, 0.0016, 5, 10).scale(0.72, 1.25, 1), 0, -0.006 - i * 0.0158, 0, { ry: i % 2 ? PI / 2 : 0 }); t(szines(M.porcelan, 0xf1eee6), lathe([[0, 0.1], [0.006, 0.099], [0.009, 0.085], [0.013, 0.06], [0.0155, 0.035], [0.014, 0.012], [0.008, 0.002], [0, 0]], 24), 0, -H, 0); t(M.rezkopott, lathe([[0, 0.012], [0.01, 0.01], [0.0115, 0.002], [0.009, 0]], 20), 0, -H + 0.092, 0); }); (s.r.lancok ||= []).push(c); return c;
}
export function wckefe(s, x, z) { const t = T3(s, s.csop(x, 0, z)), F = szines(M.porcelan, 0xf1eee6); t(F, lathe([[0, 0.004], [0.048, 0], [0.052, 0.01], [0.044, 0.09], [0.05, 0.13], [0.046, 0.13], [0.038, 0.02], [0, 0.012]], 26), 0, 0, 0); t(nemes(), new THREE.CylinderGeometry(0.0065, 0.0065, 0.34, 12), 0, 0.22, 0); t(nemes(), new THREE.SphereGeometry(0.012, 14, 10), 0, 0.392, 0); t(szines(M.muanyag, 0xdedbd2), new THREE.CylinderGeometry(0.03, 0.032, 0.07, 18), 0, 0.075, 0); }
let VL, CSEMPE, VALYU, VIZ;
const VALASZ = () => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0, 1.42); f.lineTo(0.2, 1.42); f.bezierCurveTo(0.34, 1.42, 0.3, 1.24, 0.42, 1.2); f.quadraticCurveTo(0.46, 1.18, 0.46, 1.12); f.lineTo(0.46, 0); f.closePath(); return meretUV(new THREE.ExtrudeGeometry(f, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelOffset: -0.004, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -0.011).rotateY(-PI / 2), 3.4); };
// Régi mázas csempe: elszíneződött lapok, sötét fuga, lefelé erősödő vízkő és sárgulás, néhány hajszálrepedés.
const csempeRajz = (q, W, H) => {
  let m = 7; const r = () => (m = (m * 16807) % 2147483647) / 2147483647, n = 6, k = 10, a = W / n, b = H / k; q.fillStyle = '#6d685c'; q.fillRect(0, 0, W, H);
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const zold = j === 0, v = (r() - 0.5) * 14; q.fillStyle = zold ? `rgb(${38 + v},${74 + v},${60 + v})` : `rgb(${226 + v},${221 + v},${203 + v * 1.4})`; q.fillRect(i * a + 2, j * b + 2, a - 4, b - 4); const g = q.createLinearGradient(0, j * b, 0, (j + 1) * b); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.2, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,45,20,.12)'); q.fillStyle = g; q.fillRect(i * a + 2, j * b + 2, a - 4, b - 4); }
  for (let i = 0; i < 46; i++) { const x = r() * W, w = 3 + r() * 16, y = b * (1.2 + r() * 4), g = q.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(150,112,48,0)'); g.addColorStop(1, `rgba(150,108,44,${0.08 + r() * 0.17})`); q.fillStyle = g; q.fillRect(x, y, w, H - y); }
  q.strokeStyle = 'rgba(70,56,36,.6)'; for (let i = 0; i < 9; i++) { let x = r() * W, y = b + r() * (H - b); q.lineWidth = 0.8 + r(); q.beginPath(); q.moveTo(x, y); for (let l = 0; l < 6; l++) q.lineTo(x += (r() - 0.5) * 46, y += (r() - 0.3) * 40); q.stroke(); }
};
// Közös vizeldefal: csempézett hátfal, alján végigfutó vályú rézrostával, fölötte lyukacsos rézcső két magas tartályból. x, z: a fal közepe, h: hossz.
export function vizeldefal(s, x, z, ry, h) {
  const g = s.csop(x, 0, z, { ry }), P = M.porcelan, R = M.rez, id = 'vizelde:' + sor++, db = Math.round(h / 0.72), w = h / db;
  CSEMPE ||= new THREE.MeshStandardMaterial({ name: 'vizeldecsempe', map: feliratTex(768, 1280, csempeRajz), roughness: 0.24 }); VL ||= VALASZ();
  VALYU ||= (() => { const f = new THREE.Shape(); f.moveTo(0.035, 0); f.lineTo(0.43, 0); f.lineTo(0.43, 0.13); f.quadraticCurveTo(0.43, 0.155, 0.4, 0.155); f.lineTo(0.36, 0.155); f.bezierCurveTo(0.3, 0.155, 0.32, 0.045, 0.22, 0.045); f.bezierCurveTo(0.12, 0.045, 0.09, 0.09, 0.065, 0.2); f.lineTo(0, 0.2); f.lineTo(0, 0.13); f.lineTo(0.035, 0.13); f.closePath(); return f; })();
  epitve(s, g, 'vizelde' + h.toFixed(2), t => {
    t(P, new THREE.ExtrudeGeometry(VALYU, { depth: h, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -h / 2).rotateY(-PI / 2)); t(P, dobozGeo(h, 1.22, 0.05, 0.004), 0, 0.8, 0.026); t(M.marvany, dobozGeo(h + 0.03, 0.045, 0.1, 0.012), 0, 1.432, 0.051);
    t(R, new THREE.CylinderGeometry(0.016, 0.016, h - 0.1, 18), 0, 1.33, 0.1, { rz: PI / 2 }); for (let i = 0; i <= db; i++) t(R, dobozGeo(0.02, 0.03, 0.07, 0.004), -h / 2 + 0.08 + (h - 0.16) * i / db, 1.33, 0.075); for (let i = 0; i < db * 3; i++) t(R, new THREE.CylinderGeometry(0.004, 0.006, 0.016, 8), -h / 2 + (i + 0.5) * w / 3, 1.311, 0.092, { rx: 0.5 });
    for (const q of [-h / 4, h / 4]) {
      t(R, new THREE.CylinderGeometry(0.0135, 0.0135, 0.56, 18), q, 1.61, 0.1); for (const y of [1.345, 1.88]) t(R, new THREE.CylinderGeometry(0.023, 0.023, 0.022, 18), q, y, 0.1); t(R, dobozGeo(0.05, 0.02, 0.1, 0.004), q, 1.66, 0.05);
      t(P, dobozGeo(0.5, 0.26, 0.19, 0.024), q, 2.02, 0.102); t(P, dobozGeo(0.54, 0.03, 0.215, 0.01), q, 2.163, 0.107); t(P, dobozGeo(0.34, 0.12, 0.012, 0.005), q, 2.01, 0.2); for (const e of [-0.18, 0.18]) t(R, dobozGeo(0.018, 0.045, 0.17, 0.004), q + e, 1.868, 0.09);
      t(R, dobozGeo(0.012, 0.012, 0.16, 0.003), q + 0.2, 2.192, 0.19); t(R, new THREE.CylinderGeometry(0.0028, 0.0028, 0.5, 8), q + 0.2, 1.942, 0.265); t(P, lathe([[0, 0], [0.012, 0.004], [0.016, 0.03], [0.011, 0.07], [0.006, 0.085], [0, 0.085]], 18), q + 0.2, 1.612, 0.265);
      t(R, new THREE.CylinderGeometry(0.05, 0.05, 0.006, 26), q, 0.05, 0.22); for (let i = 0; i < 5; i++) t(M.feketefem, dobozGeo(0.07, 0.002, 0.005, 0.0008), q, 0.0535, 0.204 + i * 0.008);
    }
  });
  const lap = new THREE.PlaneGeometry(w, 1.2); for (let i = 0; i < db; i++) s.test(CSEMPE, lap, -h / 2 + (i + 0.5) * w, 0.805, 0.0525, { szulo: g, uv: 1 }).castShadow = false;
  for (const q of [-h / 2 + 0.014, -h / 6, h / 6, h / 2 - 0.014]) s.test(M.marvany, VL, q, 0.156, 0.054, { szulo: g, uv: 1 });
  // Öblítéskor vékony vízhártya fut végig a csempén.
  VIZ ||= feliratTex(512, 512, (q, W, H) => { for (let i = 0; i < 130; i++) { const X = Math.sin(i * 91.7) * 0.5 + 0.5, y = (Math.sin(i * 47.3) * 0.5 + 0.5) * H; q.fillStyle = `rgba(235,244,248,${0.08 + (i % 5) * 0.05})`; q.fillRect(X * W, y, 2 + i % 4, 60 + i % 7 * 30); q.fillRect(X * W, y - H, 2 + i % 4, 60 + i % 7 * 30); } });
  const vt = VIZ.clone(); vt.wrapS = vt.wrapT = THREE.RepeatWrapping; vt.repeat.set(h, 1); const viz = s.test(new THREE.MeshStandardMaterial({ map: vt, transparent: true, roughness: 0.06, depthWrite: false }), new THREE.PlaneGeometry(h - 0.06, 1.14), 0, 0.75, 0.056, { szulo: g, uv: 1 }); viz.castShadow = false; viz.visible = false;
  s.utkozo(x + Math.sin(ry) * 0.215, z + Math.cos(ry) * 0.215, Math.abs(Math.cos(ry)) > 0.5 ? h : 0.43, Math.abs(Math.cos(ry)) > 0.5 ? 0.43 : h, 0, 1.45);
  kezel(id, s.r.vizelde = async () => { if (viz.visible) return; viz.visible = true; zaj('oblit', hely(g), 0.7); await animal(4200, t => { vt.offset.y = t * 5; viz.material.opacity = Math.min(1, t * 8, (1 - t) * 3); }); viz.visible = false; }); return targy(s, g, id, 'Vizeldefal, húzós öblítővel', 'hasznal', { tav: 1.8 });
}
// Zárt fedelű egészségügyi szemetes a fülkében
export function tisztasagiVodor(s, x, z, ry) { const g = s.csop(x, 0, z, { ry }), F = szines(M.muanyag, 0xe4e2da), S = szines(M.muanyag, 0x7f93a0); epitve(s, g, 'vodor', t => { t(F, loft([[0, 0.062, -0.1, 0.1, 6], [0.01, 0.068, -0.106, 0.106, 6], [0.42, 0.078, -0.118, 0.118, 6]])); t(S, loft([[0.42, 0.08, -0.12, 0.12, 6], [0.45, 0.081, -0.121, 0.121, 6], [0.475, 0.07, -0.11, 0.11, 6], [0.482, 0.004, -0.004, 0.004, 2]])); t(S, dobozGeo(0.05, 0.012, 0.05, 0.004), 0, 0.02, 0.118); }); nez(s, g, 'Egészségügyi szemetes', 'Pedálos, zárt fedelű. Ma ürítették: friss zsák van benne.'); return g; }
// Fali adagoló ingyenes tisztasági betéttel, alatta kosárban tartalék.
export function betettarto(s, x, y, z, ry) {
  const g = s.csop(x, y, z, { ry }), t = T3(s, g), F = szines(M.muanyag, 0xf0eee8); t(F, dobozGeo(0.26, 0.34, 0.1, 0.016), 0, 0, 0.052); t(szines(M.muanyag, 0xb98a94), dobozGeo(0.26, 0.05, 0.102, 0.012), 0, 0.146, 0.052); t(sotet(), dobozGeo(0.17, 0.045, 0.006, 0.002), 0, -0.12, 0.1005);
  const cs = BC ||= new THREE.MeshStandardMaterial({ roughness: 0.7, map: feliratTex(256, 160, (q, W, H) => { q.fillStyle = '#e7d3da'; q.fillRect(0, 0, W, H); q.fillStyle = '#c79aa8'; for (let i = 0; i < 24; i++) { q.beginPath(); q.arc(16 + (i % 6) * 44, 20 + (i / 6 | 0) * 40, 6, 0, 7); q.fill(); } }) }); for (let i = 0; i < 2; i++) t(cs, dobozGeo(0.1, 0.016, 0.075, 0.005), -0.045 + i * 0.05, -0.128 + i * 0.017, 0.092, { rx: 0.25 });
  tabla(s, 0.2, 0.13, x + Math.sin(ry) * 0.104, y + 0.045, z + Math.cos(ry) * 0.104, ry, kiir('TISZTASÁGI BETÉT\nVegyen nyugodtan!', { meret: 58, hatter: '#f3ece9', szin: '#5b2c3a', betu: BETU.ui }));
  nez(s, g, 'Tisztasági betét', 'Ingyenes, bárki vehet. Az adagoló tele van.');
}
let BC;
// Öreg, párás tükör: kis felbontású, elmosott valódi tükrözés, a széle felé vakfoltokkal.
const TUKOR = { name: 'tukor', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } }, vertexShader: 'uniform mat4 textureMatrix;varying vec4 u;varying vec2 v;void main(){v=uv;u=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;varying vec4 u;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.55);}float z(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 p=u.xy/u.w;float szel=min(min(v.x,1.-v.x)*1.7,min(v.y,1.-v.y)),n=z(v*vec2(17.,10.))*.6+z(v*vec2(47.,29.))*.4,para=smoothstep(.62,.0,v.y+n*.22)*.55+.12,r=.0025+para*.02;vec3 c=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4,q=sqrt((float(i)+.5)/12.)*r;c+=texture2D(tDiffuse,p+vec2(cos(a),sin(a)*1.4)*q).rgb;}
  c=c/12.*vec3(.86,.9,.88);c=mix(c,vec3(.36,.38,.37)*(.35+dot(c,vec3(.5))),para*.6);c*=mix(.35,1.,smoothstep(.0,.05+n*.05,szel));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` };
export function tukor(s, w, x, z, ry) { const g = s.csop(x, 1.55, z, { ry }), t = T3(s, g); t(nemes(), dobozGeo(w + 0.03, 0.81, 0.018, 0.006), 0, 0, 0.01); const r = new Reflector(new THREE.PlaneGeometry(w, 0.78), { textureWidth: 512, textureHeight: 384, clipBias: 0.003, multisample: 0, shader: TUKOR }); r.position.z = 0.0195; g.add(r); }
export function mosdo(s, x, z, ry) {
  const g = s.csop(x, 0, z, { ry }), t = T3(s, g), P = M.porcelan, kz = 0.25;
  t(P, dobozGeo(0.5, 0.12, 0.12, 0.02), 0, 0.79, 0.062); t(P, nyit(lathe([[0, -0.17], [0.06, -0.165], [0.15, -0.11], [0.2, -0.02], [0.208, 0.012], [0.178, 0.012], [0.155, -0.03], [0.085, -0.1], [0.02, -0.118], [0, -0.118]]), 1.2, 1.02), 0, 0.84, kz); t(P, new THREE.CylinderGeometry(0.075, 0.1, 0.69, 28), 0, 0.345, 0.15);
  t(nemes(), new THREE.CylinderGeometry(0.02, 0.024, 0.11, 20), 0, 0.9, 0.07); t(nemes(), new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.94, 0.07], [0, 0.975, 0.1], [0, 0.975, 0.17], [0, 0.945, 0.2]].map(a => new THREE.Vector3(...a))), 20, 0.011, 12), 0, 0, 0); t(nemes(), dobozGeo(0.016, 0.01, 0.075, 0.004), 0, 0.962, 0.055, { rx: 0.35 }); t(nemes(), new THREE.CylinderGeometry(0.02, 0.02, 0.004, 22), 0, 0.7245, kz);
  const viz = t(new THREE.MeshStandardMaterial({ color: 0xcfe2ea, roughness: 0.05, transparent: true, opacity: 0.55 }), new THREE.CylinderGeometry(0.006, 0.008, 0.21, 12), 0, 0.835, 0.203); viz.visible = false;
  s.utkozo(x + Math.sin(ry) * 0.23, z + Math.cos(ry) * 0.23, 0.46, 0.46, 0, 0.86);
  const id = 'csap:' + sor++, folyat = async () => { if (viz.visible) return; viz.visible = true; zaj('vizcsap', hely(g)); await animal(2600, () => {}); viz.visible = false; }; kezel(id, folyat); (s.r.csapok ||= []).push({ x, z, ry, nyit: folyat }); return targy(s, g, id, 'Mosdókagyló', 'hasznal', { tav: 1.7 });
}
export function szarito(s, x, y, z, ry) { const g = s.csop(x, y, z, { ry }), t = T3(s, g); t(alu(), dobozGeo(0.26, 0.32, 0.15, 0.03), 0, 0, 0.077); t(sotet(), dobozGeo(0.17, 0.02, 0.05, 0.004), 0, -0.156, 0.09); t(uveglap(), dobozGeo(0.06, 0.02, 0.004, 0.002), 0, 0.09, 0.153); let meg = 0; const id = 'szarito:' + sor++; kezel(id, () => { const n = performance.now(); if (n - meg < 3800) return; meg = n; zaj('kezszarito', hely(g)); }); return targy(s, g, id, 'Kézszárító', 'hasznal'); }
export const szappan = (s, x, y, z, ry) => { const t = T3(s, s.csop(x, y, z, { ry })); t(szines(M.muanyag, 0xe8e6df), dobozGeo(0.1, 0.2, 0.09, 0.02), 0, 0, 0.047); t(sotet(), dobozGeo(0.05, 0.03, 0.03, 0.006), 0, -0.095, 0.078); };
export const torlo = (s, x, y, z, ry) => { const t = T3(s, s.csop(x, y, z, { ry })); t(szines(M.muanyag, 0xe8e6df), dobozGeo(0.28, 0.36, 0.11, 0.02), 0, 0, 0.057); t(M.papirfeher, dobozGeo(0.2, 0.07, 0.003, 0.001), 0, -0.205, 0.06); };
// Fülkesor az x irányú falak egyike mentén: elöl ajtók, köztük a padlótól elemelt válaszfalak. xf: a fal síkja, q: merre esik a fal a fülkétől (1: kelet, -1: nyugat).
export function fulkek(s, xf, mely, z0, db, sz, szin, all, q0 = 1) {
  const F = szin.isMaterial ? szin : szines(M.muanyag, szin), X = xf - q0 * mely, xk = xf - q0 * mely / 2, lab = (x, z) => { s.henger(nemes(), 0.016, 0.016, 0.15, x, 0, z); s.henger(nemes(), 0.028, 0.03, 0.012, x, 0, z); };
  for (let i = 1; i <= db; i++) { const z = z0 + i * sz; if (i === db && Math.abs(z - s.z1) < 0.05) continue; s.doboz(F, mely, 1.88, 0.026, xk, 0.15, z, { r: 0.004 }); s.utkozo(xk, z, mely, 0.03, 0, 2.03); lab(X + q0 * 0.06, z); lab(X + q0 * 0.75, z); }
  s.doboz(nemes(), 0.034, 0.034, db * sz + 0.013, X, 2.028, z0 + db * sz / 2, { r: 0.004 }); const aw = 0.62;
  for (let i = 0; i < db; i++) {
    const c = z0 + (i + 0.5) * sz, b = (sz - aw) / 2; for (const q of [-1, 1]) { s.doboz(F, 0.026, 1.88, b + (q > 0 ? 0.013 : 0), X, 0.15, c + q * (aw / 2 + b / 2 + (q > 0 ? 0.0065 : 0)), { r: 0.004 }); s.utkozo(X, c + q * (aw / 2 + b / 2), 0.04, b, 0, 2.03); }
    const g = s.csop(X, 0.15, c - aw / 2 + 0.004), t = T3(s, g); t(F, dobozGeo(0.024, 1.86, aw - 0.012, 0.004), 0, 0.93, aw / 2 - 0.004); for (const q of [-1, 1]) t(nemes(), dobozGeo(0.02, 0.09, 0.03, 0.005), q * 0.021, 0.9, aw - 0.05); for (const y of [0.25, 1.6]) t(nemes(), new THREE.CylinderGeometry(0.012, 0.012, 0.07, 12), 0, y, 0.001);
    const jel = new THREE.MeshStandardMaterial({ color: 0x3f8f58, roughness: 0.5 }); t(jel, new THREE.CylinderGeometry(0.011, 0.011, 0.003, 18), -q0 * 0.0335, 0.925, aw - 0.05, { rz: PI / 2 }); t(nemes(), dobozGeo(0.03, 0.012, 0.012, 0.003), q0 * 0.028, 1.45, aw / 2);
    const fal = s.utkozo(X, c, 0.04, aw, 0, 2), d = { id: 'fulke:' + sor++, g: s.g, sz: s, z: g, vz: false, ir: -q0, k: c, fix: X, w: aw, y: s.y, h: 1.9, szog: 1.45, nyit: all[i] ? 1 : 0, cel: all[i] ? 1 : 0, fal }; fal.ki = d.nyit > 0; g.rotation.y = szog(d); g.userData.mozog = 1; fulkeajtok.push(d); targy(s, g, d.id, 'Fülkeajtó', 'hasznal', { ajto: d, tav: 1.8 });
    // papírtartó a fülke oldalfalán
    const pz = z0 + (i + 1) * sz - (i === db - 1 && Math.abs(z0 + db * sz - s.z1) < 0.05 ? 0 : 0.013), px = xf - q0 * 0.62; s.doboz(nemes(), 0.13, 0.03, 0.012, px, 0.72, pz - 0.006, { r: 0.003 }); s.henger(nemes(), 0.006, 0.006, 0.13, px, 0.66, pz - 0.06, { rz: PI / 2 }); for (const q of [-1, 1]) s.doboz(nemes(), 0.006, 0.02, 0.07, px + q * 0.062, 0.717, pz - 0.035, { r: 0.002 }); s.geo(M.papirfeher, new THREE.CylinderGeometry(0.052, 0.052, 0.1, 28).rotateZ(PI / 2), px, 0.713, pz - 0.066); s.doboz(M.papirfeher, 0.1, 0.09, 0.0015, px, 0.575, pz - 0.117, { r: 0.0004 });
  }
}
export const panel = (s, x, z, ero = 13, o = {}) => { opalbura(s, x, z); s.lampa(x, s.h - 0.25, z, o.szin || 0xf3ead8, ero, 8, { arny: o.arny || 0, szog: 1.25 }); };
export const felirat = (s, sz, x, y, z, ry, o = {}) => tabla(s, o.w || 0.34, o.h || 0.12, x, y, z, ry, (q, W, H) => { q.fillStyle = '#b08c48'; q.fillRect(0, 0, W, H); q.strokeStyle = '#3b2912'; q.lineWidth = 4; q.strokeRect(8, 8, W - 16, H - 16); kiir(sz, { hatter: null, meret: o.meret || 74, szin: '#21160a' })(q, W, H); }, { rough: 0.4, metal: 0.7 });
