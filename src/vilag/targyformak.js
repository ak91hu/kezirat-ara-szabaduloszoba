// Részletesen formált tárgyak, fényképes minta alapján: kabát, kalap, vetítőgép, tanácskozótelefon, könyvprés, lemezolló, könyvköteg, esernyőtartó.
// Mindegyik az eredetével a talpán (a kabát a rúd alatt) épül, és egyetlen összevont hálóvá olvad anyagonként.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, szines } from './anyagok.js';
import { dobozGeo } from './epit.js';
import { nemes, sotet, uveglap } from './korszeru.js';
import { epitve } from './szaniter.js';
const PI = Math.PI, B = PI / 2, HEN = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), V = a => new THREE.Vector3(...a), cso = (p, r, n = 24, k = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(V), false, 'catmullrom', 0.5), n, r, k), kerek = (w, h, d, r, n = 4) => new RoundedBoxGeometry(w, h, d, n, r);
const lathe = (p, n = 48) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), alak = (p, vast, el = 0.004, n = 3) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q))), { depth: vast, bevelEnabled: el > 0, bevelThickness: el, bevelSize: el, bevelOffset: -el, bevelSegments: n, curveSegments: 12 });
// Körbefutó rács: f(szög, 0..1) adja a pontot. ford: a felület befelé nézzen.
function palast(f, N, S, ford) { const P = [], I = []; for (let j = 0; j <= S; j++) for (let i = 0; i < N; i++) P.push(...f(i / N * PI * 2, j / S)); for (let j = 0; j < S; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; I.push(...(ford ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
const sima = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lep = (l, t) => { let i = 0; while (i < l.length - 2 && t > l[i + 1][0]) i++; const k = sima(l[i][0], l[i + 1][0], t); return l[i].map((v, j) => v + (l[i + 1][j] - v) * k); }, hat = (c, n) => Math.sign(c) * Math.abs(c) ** n;

// ---- Hosszú gyapjúkabát fa vállfán: lefelé mélyülő ráncok, egymásra hajló elejek, hajtóka, zsebfedő, mandzsetta.
export function kabat(s, x, y, z, ry, szin, h = 1, sal) {
  const g = s.csop(x, y, z, { ry }), A = szines(M.halszalka, szin), B2 = szines(M.gyapju, new THREE.Color(szin).multiplyScalar(0.42).getHex());
  epitve(s, g, `kabat${szin}:${h}:${sal || 0}`, t => {
    const test = [[0, 0.064, 0.052], [0.022, 0.125, 0.06], [0.058, 0.196, 0.064], [0.12, 0.214, 0.074], [0.32, 0.2, 0.078], [0.48, 0.19, 0.072], [0.7, 0.212, 0.08], [1, 0.236, 0.088]], mag = szin % 7;
    const r = (a, v) => { const [, w, m] = lep(test, v), y = -0.034 - v * (h - 0.034), c = Math.cos(a), q = Math.sin(a), ranc = sima(0.3, 1, v); let k = 1 + ranc * (0.05 * Math.sin(7 * a + mag) + 0.035 * Math.sin(12 * a + 2 * mag + v * 2)) + 0.012 * sima(0.12, 0.3, v) * Math.sin(5 * a + v * 26 + mag); const el = q > 0 ? 0.008 * sima(0.012, 0, hat(c, 0.8) * w) * sima(0.2, 0.3, v) : 0; return [hat(c, 0.8) * w * (1 + (k - 1) * 0.45), y - 0.008 * ranc * Math.cos(2 * a), (hat(q, 0.82) * m) * k + el]; };
    t(A, palast(r, 90, 30), 0, 0, 0); t(B2, palast((a, v) => { const p = r(a, 1 - v * 0.12); return [p[0] * 0.97, p[1] + 0.002, p[2] * 0.95]; }, 60, 4), 0, 0, 0); t(B2, new THREE.CircleGeometry(0.06, 28).scale(1, 0.8, 1).rotateX(-B), 0, -0.037, 0); t(B2, new THREE.CircleGeometry(0.22, 40).scale(1, 0.36, 1).rotateX(B), 0, -h + 0.05, 0);
    for (const q of [-1, 1]) {
      const u = palast((a, v) => { const k = 0.064 - 0.016 * v + 0.006 * Math.sin(v * 9 + mag) * sima(0.1, 0.4, v), sz = q * (0.198 + 0.05 * sima(0, 0.75, v)); return [sz + Math.cos(a) * k * 0.86 + 0.0025 * Math.sin(a * 4 + v * 14), -0.092 - v * 0.606, Math.sin(a) * k * 1.06 + 0.032 * v * v]; }, 24, 18); t(A, u, 0, 0, 0); t(A, new THREE.SphereGeometry(0.062, 24, 12, 0, PI * 2, 0, B).scale(0.86, 0.55, 1.06), q * 0.196, -0.094, 0); t(B2, new THREE.CircleGeometry(0.045, 20).rotateX(B), q * 0.248, -0.694, 0.031);
      for (let i = 0; i < 3; i++) t(M.bakelit, HEN(0.006, 0.006, 0.004, 12), q * 0.262, -0.67 + i * 0.022, 0.078, { rx: B });
      // hajtóka a gallérnál bevágással, kissé elálló éllel
      const le = alak([[0, 0], [0.052, -0.03], [0.084, -0.085], [0.07, -0.098], [0.088, -0.118], [0.066, -0.2], [0.004, -0.31], [-0.004, -0.29]], 0.005, 0.0022, 2); if (q < 0) le.scale(-1, 1, 1), le.index || forditott(le); t(A, le, q * 0.008, -0.05, 0.056, { rx: -0.07, ry: q * 0.1 });
      t(A, kerek(0.13, 0.052, 0.01, 0.004, 2), q * 0.118, -h * 0.57, 0.077, { rx: -0.03, ry: q * 0.3, rz: q * 0.05 }); t(B2, dobozGeo(0.124, 0.004, 0.006, 0.001), q * 0.118, -h * 0.57 + 0.028, 0.077, { ry: q * 0.3, rz: q * 0.05 });
    }
    t(A, palast((a, v) => [Math.cos(a) * (0.07 - 0.012 * v), -0.052 + 0.045 * v, Math.sin(a) * (0.06 - 0.008 * v) - 0.004], 40, 4, 1), 0, 0, 0); t(A, palast((a, v) => [Math.cos(a) * (0.074 + 0.006 * v), -0.008 - 0.042 * v, Math.sin(a) * (0.064 + 0.006 * v) - 0.004], 40, 4), 0, 0, 0);
    for (let i = 0; i < 3; i++) { const Y = -0.375 - i * 0.115, zz = 0.0845 + 0.002 * i; t(M.bakelit, lathe([[0, 0.003], [0.008, 0.003], [0.0105, 0.0052], [0.0125, 0.0045], [0.0128, 0.001], [0.011, 0]], 24), 0.016, Y, zz, { rx: B }); }
    t(M.tolgy, cso([[-0.18, -0.115, 0], [-0.12, -0.084, 0], [-0.045, -0.054, 0], [0, -0.046, 0], [0.045, -0.054, 0], [0.12, -0.084, 0], [0.18, -0.115, 0]], 0.0105, 40, 10), 0, 0, 0); t(M.acel, cso([[0, -0.046, 0], [0, 0.0, 0], [0.019, 0.017, 0], [0.014, 0.037, 0], [-0.002, 0.041, 0], [-0.017, 0.029, 0]], 0.0022, 30, 8), 0, 0, 0);
    if (sal) { const S = szines(M.gyapju, sal); for (const q of [-1, 1]) { const L = q < 0 ? 0.56 : 0.44; t(S, palast((a, v) => [q * (0.052 + 0.012 * v) + Math.cos(a) * (0.03 + 0.008 * Math.sin(v * 5)), -0.03 - v * L, 0.088 + Math.sin(a) * (0.011 + 0.003 * Math.sin(3 * a + v * 9))], 20, 14), 0, 0, 0); for (let i = 0; i < 9; i++) t(S, HEN(0.0022, 0.0012, 0.05, 5), q * 0.064 - 0.028 + i * 0.007, -0.053 - L, 0.088, { rz: 0.06 * Math.sin(i * 3) }); } t(S, palast((a, v) => { const b = v * PI * 2, R = 0.011 + 0.0022 * Math.sin(a * 5 + b * 3); return [Math.cos(a) * (0.08 - 0.012 * Math.sin(b) + Math.cos(b) * R), -0.026 - 0.016 * Math.max(0, Math.sin(a)) + Math.sin(b) * (0.027 + 0.002 * Math.sin(a * 7)), Math.sin(a) * (0.074 - 0.012 * Math.sin(b) + Math.cos(b) * R)]; }, 64, 20, 1), 0, 0, 0); }
  });
  return g;
}
function forditott(g) { for (const a of Object.values(g.attributes)) { const k = a.itemSize, d = a.array; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < k; j++) { const x = d[(i + 1) * k + j]; d[(i + 1) * k + j] = d[(i + 2) * k + j]; d[(i + 2) * k + j] = x; } } }

// ---- Puhakalap: hosszában behorpasztott, elöl két ujjal benyomott tető, feltűrt karima, ripszszalag masnival. Az eleje a +z.
export function kalap(s, x, y, z, szin, ry = 0) {
  const g = s.csop(x, y, z, { ry }); epitve(s, g, 'kalap' + szin, t => {
    const F = szines(M.filc, szin), S = szines(M.gyapju, new THREE.Color(szin).multiplyScalar(0.4).getHex()), kar = (a, k) => { const c = Math.cos(a), q = Math.sin(a), R = 0.084 + k * 0.064, el = sima(0.45, 1, k); return [c * R * 0.94, 0.008 + el * (0.02 * c * c - 0.007 * Math.abs(q) ** 3 * (q > 0 ? 1.5 : 0.4)) + 0.002, q * R * 1.1]; };
    t(F, palast((a, k) => kar(a, 1 - k), 84, 12, 1), 0, 0, 0); t(F, palast((a, k) => { const p = kar(a, k); return [p[0], p[1] - 0.0035, p[2]]; }, 84, 12, 1), 0, 0, 0); t(F, palast((a, k) => { const p = kar(a, 1), b = k * PI; return [p[0] * (1 + 0.014 * Math.sin(b)), p[1] - 0.0035 * (1 - k), p[2] * (1 + 0.012 * Math.sin(b))]; }, 84, 4, 1), 0, 0, 0);
    t(F, palast((a, v) => { const c = Math.cos(a), q = Math.sin(a), fel = v < 0.6, u = fel ? v / 0.6 : 1, b = fel ? 0 : (v - 0.6) / 0.4, R = fel ? 0.084 - 0.013 * u : 0.071 * Math.cos(b * B) ** 0.62; let X = c * R * 0.94, Z = q * R * 1.1, Y = 0.008 + u * 0.088 + (fel ? 0 : 0.02 * Math.sin(b * B)); const elol = sima(0.02, 0.075, Z), cs = sima(0.45, 0.95, v); X *= 1 - 0.34 * elol * sima(0.25, 0.7, v) * Math.exp(-(((Math.abs(c) - 0.62) / 0.3) ** 2)); Y += 0.01 * cs * elol; if (!fel) Y -= 0.032 * sima(0, 0.5, b) * Math.exp(-((X / 0.021) ** 2)) * (0.75 + Z * 3.5); return [X, Y, Z]; }, 84, 40, 1), 0, 0, 0);
    t(S, palast((a, v) => [Math.cos(a) * (0.0856 - 0.0045 * v) * 0.94, 0.011 + v * 0.031, Math.sin(a) * (0.0856 - 0.0045 * v) * 1.1], 84, 3, 1), 0, 0, 0); for (const q of [-1, 1]) t(S, kerek(0.005, 0.028, 0.026, 0.0022, 2), 0.0795, 0.026, q * 0.015, { ry: -q * 0.18 }); t(S, kerek(0.006, 0.03, 0.007, 0.002, 2), 0.082, 0.026, 0);
  }); return g;
}

// ---- Irodai vetítőgép: lekerekített ház, lamellás szellőzők, mély objektívgyűrűk, kezelőgombok. Az objektív a +z felé néz.
export function vetito(s, x, y, z, ry) {
  const g = s.csop(x, y, z, { ry }); epitve(s, g, 'vetito', t => {
    const H = szines(M.muanyag, 0xe2dfd6), H2 = szines(M.muanyag, 0xc9c6bc), F = sotet(); t(H, kerek(0.3, 0.084, 0.23, 0.016), 0, 0.06, 0); t(H2, kerek(0.296, 0.02, 0.226, 0.008), 0, 0.022, 0); t(F, dobozGeo(0.3015, 0.0016, 0.2315, 0.0005), 0, 0.034, 0); for (const q of [-1, 1]) for (const k of [-1, 1]) { t(M.gumi, HEN(0.011, 0.013, 0.009), q * 0.115, 0.0045, k * 0.085); t(F, HEN(0.006, 0.006, 0.008), q * 0.115, 0.011, k * 0.085); }
    const X = 0.07, Y = 0.062; t(H, lathe([[0.039, -0.004], [0.046, -0.002], [0.047, 0.004], [0.044, 0.008], [0.038, 0.006], [0.036, -0.01]], 56), X, Y, 0.114, { rx: B }); for (const [r, d] of [[0.036, 0.001], [0.031, -0.002], [0.027, -0.005]]) t(F, new THREE.TorusGeometry(r, 0.0028, 10, 56), X, Y, 0.116 + d); t(F, HEN(0.037, 0.037, 0.002, 48), X, Y, 0.1155, { rx: B }); t(uveglap(), new THREE.SphereGeometry(0.05, 36, 10, 0, PI * 2, 0, 0.55).rotateX(B), X, Y, 0.0755);
    t(F, dobozGeo(0.12, 0.054, 0.002, 0.0008), -0.07, 0.066, 0.1146); for (let i = 0; i < 9; i++) t(H, kerek(0.12, 0.0032, 0.004, 0.0013, 2), -0.07, 0.0425 + i * 0.006, 0.1157, { rx: 0.5 }); for (const i of [-2, -1, 0, 1, 2]) t(H, dobozGeo(0.0022, 0.054, 0.0035, 0.0008), -0.07 + i * 0.024, 0.066, 0.1156);
    for (const q of [-1, 1]) { t(F, dobozGeo(0.002, 0.05, 0.14, 0.0008), q * 0.1496, 0.064, -0.02); for (let i = 0; i < 8; i++) t(H, kerek(0.004, 0.0032, 0.14, 0.0013, 2), q * 0.1506, 0.043 + i * 0.006, -0.02, { rz: -q * 0.5 }); for (const i of [-2, -1, 0, 1, 2]) t(H, dobozGeo(0.0035, 0.05, 0.0022, 0.0008), q * 0.1506, 0.064, -0.02 + i * 0.03); }
    t(F, dobozGeo(0.058, 0.003, 0.03, 0.001), X, 0.1012, 0.078); t(F, HEN(0.0225, 0.0225, 0.05, 40), X, 0.083, 0.078, { rz: B }); for (let i = 0; i < 22; i++) { const a = -0.55 + i * 0.05 + B; t(M.gumi, dobozGeo(0.046, 0.0012, 0.0012, 0.0004), X, 0.083 + Math.sin(a) * 0.0227, 0.078 + Math.cos(a) * 0.0227); }
    t(H2, lathe([[0, 0.0016], [0.019, 0.0016], [0.0205, 0]], 40), -0.05, 0.1018, -0.03); t(H, lathe([[0, 0.003], [0.0065, 0.003], [0.008, 0.0015]], 24), -0.05, 0.1018, -0.03); for (const q of [-0.03, 0.045, 0.068]) t(H2, lathe([[0, 0.002], [0.005, 0.002], [0.006, 0]], 20), -0.05 + q + (q < 0 ? -0.008 : 0), 0.1018, -0.03); for (let i = 0; i < 3; i++) t(F, HEN(0.0016, 0.0016, 0.001, 10), -0.105 + i * 0.009, 0.1022, 0.02); t(F, HEN(0.0045, 0.0045, 0.002, 18), 0.128, 0.05, 0.1152, { rx: B });
  }); return g;
}

// ---- Háromkarú tanácskozótelefon; a kijelzős karja a +z felé néz.
const KIJ = {};
export function tanacstelefon(s, x, y, z, ry = 0) {
  const g = s.csop(x, y, z, { ry }); epitve(s, g, 'tanacstelefon', t => {
    const H = szines(M.muanyag, 0x25272a), F = sotet(), sug = a => { const k = Math.max(0, Math.cos(1.5 * ((a - B) % (PI * 2 / 3) + PI * 2 / 3) % PI)), q = Math.abs(Math.cos(1.5 * (a - B))); return 0.062 + 0.078 * q ** 2.4 + k * 0; }, mag = r => 0.05 - 0.034 * sima(0.03, 0.14, r);
    t(H, palast((a, v) => { const R = sug(a), k = Math.sin((1 - v) * B) ** 0.7, r = R * k; return [Math.cos(a) * r, v < 0.06 ? 0.006 + mag(r) * 0.55 + (v / 0.06) * mag(r) * 0.45 - 0.004 : mag(r) + 0.002, Math.sin(a) * r]; }, 120, 26, 1), 0, 0, 0); t(H, palast((a, v) => { const R = sug(a) * (1 - 0.05 * (1 - v)); return [Math.cos(a) * R, 0.004 + v * (mag(sug(a)) * 0.55 - 0.002), Math.sin(a) * R]; }, 120, 3, 1), 0, 0, 0);
    t(F, lathe([[0, 0.0045], [0.024, 0.004], [0.04, 0.0012], [0.0425, 0]], 56), 0, 0.0508, -0.012); for (let i = 1; i < 11; i++) t(H, new THREE.TorusGeometry(i * 0.0039, 0.0007, 5, 48).rotateX(B), 0, 0.0552 - 0.0034 * (i / 10) ** 2.4, -0.012); t(H, new THREE.TorusGeometry(0.0432, 0.0022, 8, 56).rotateX(B), 0, 0.051, -0.012);
    const d = 0.22; KIJ.m ||= new THREE.MeshStandardMaterial({ name: 'telkijelzo', color: 0x8c9a80, roughness: 0.35, emissive: 0x3a4a30, emissiveIntensity: 0.5 }); t(F, kerek(0.05, 0.004, 0.026, 0.0015, 2), 0, mag(0.052) + 0.004, 0.049, { rx: d }); t(KIJ.m, dobozGeo(0.041, 0.001, 0.018, 0.0003), 0, mag(0.052) + 0.0063, 0.0495, { rx: d });
    for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { const zz = 0.076 + i * 0.0125; t(F, lathe([[0, 0.003], [0.0035, 0.003], [0.0045, 0.0018], [0.0047, 0]], 16), j * 0.0125, mag(zz) + 0.0018, zz, { rx: d + 0.08 }); }
    for (const k of [1, 2]) { const a = B + k * PI * 2 / 3; for (let i = -2; i < 3; i++) { const r = 0.112, c = Math.cos(a), q = Math.sin(a); t(F, dobozGeo(0.022, 0.0016, 0.0016, 0.0005), c * r - q * i * 0.005, mag(r) + 0.0028, q * r + c * i * 0.005, { ry: -a, rz: 0 }); } }
    KIJ.l ||= new THREE.MeshStandardMaterial({ name: 'telled', color: 0x0b2b12, emissive: 0x38d060, emissiveIntensity: 1.3 }); t(KIJ.l, HEN(0.002, 0.002, 0.002, 12), 0.03, mag(0.05) + 0.0035, 0.034); for (let i = 0; i < 3; i++) { const a = B + i * PI * 2 / 3; t(M.gumi, HEN(0.009, 0.01, 0.006), Math.cos(a) * 0.1, 0.003, Math.sin(a) * 0.1); }
  }); return g;
}

// ---- Öntöttvas könyvprés: íves állvány, menetes orsó, gömbvégű kar. A nyomólap alja 0,245 m magasan áll, alá fér a könyv.
export function konyvpres(s, g) {
  epitve(s, g, 'konyvpres', t => {
    const F = szines(M.feketefem, 0x1d2522); t(F, kerek(0.6, 0.032, 0.44, 0.008), 0, 0.034, 0); t(F, kerek(0.48, 0.014, 0.4, 0.005), 0, 0.055, 0); for (const q of [-1, 1]) for (const k of [-1, 1]) t(F, kerek(0.11, 0.03, 0.09, 0.01), q * 0.265, 0.015, k * 0.18);
    const iv = new THREE.Shape(); iv.moveTo(-0.325, 0.05); iv.lineTo(-0.25, 0.05); iv.lineTo(-0.25, 0.34); iv.quadraticCurveTo(-0.245, 0.43, -0.15, 0.45); iv.lineTo(0.15, 0.45); iv.quadraticCurveTo(0.245, 0.43, 0.25, 0.34); iv.lineTo(0.25, 0.05); iv.lineTo(0.325, 0.05); iv.lineTo(0.312, 0.35); iv.quadraticCurveTo(0.3, 0.5, 0.1, 0.535); iv.lineTo(-0.1, 0.535); iv.quadraticCurveTo(-0.3, 0.5, -0.312, 0.35); iv.closePath(); t(F, new THREE.ExtrudeGeometry(iv, { depth: 0.064, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.009, bevelOffset: -0.009, bevelSegments: 3, curveSegments: 20 }), 0, 0, -0.032);
    t(F, lathe([[0, 0.14], [0.034, 0.14], [0.044, 0.125], [0.044, 0.02], [0.056, 0], [0, 0]], 40), 0, 0.42, 0); t(M.acel, HEN(0.0185, 0.0185, 0.46, 28), 0, 0.49, 0); for (let i = 0; i < 17; i++) for (const y of i < 8 ? [0.3 + i * 0.0135] : [0.565 + (i - 8) * 0.0135]) t(M.acel, new THREE.TorusGeometry(0.0195, 0.0032, 6, 28).rotateX(B), 0, y, 0, { rx: 0.05 });
    t(F, kerek(0.46, 0.022, 0.38, 0.006), 0, 0.256, 0); for (const k of [-1, 1]) { const b = alak([[0.03, 0], [0.19, 0], [0.19, 0.008], [0.03, 0.05]], 0.014, 0.003, 2); t(F, b, 0, 0.267, -0.007, { ry: k > 0 ? 0 : PI }); t(F, b.clone(), 0, 0.267, 0, { ry: k * B }); } t(F, lathe([[0, 0.05], [0.032, 0.05], [0.04, 0.03], [0.05, 0]], 36), 0, 0.267, 0);
    t(F, lathe([[0, 0.075], [0.014, 0.073], [0.018, 0.062], [0.034, 0.056], [0.036, 0.01], [0.028, 0], [0, 0]], 36), 0, 0.685, 0); t(F, cso([[-0.27, 0.755, 0], [-0.19, 0.742, 0], [-0.1, 0.716, 0], [0, 0.712, 0], [0.1, 0.716, 0], [0.19, 0.742, 0], [0.27, 0.755, 0]], 0.0135, 48, 14), 0, 0, 0, { ry: 0.5 }); for (const q of [-1, 1]) t(F, new THREE.SphereGeometry(0.043, 32, 20), q * 0.29 * Math.cos(0.5), 0.758, -q * 0.29 * Math.sin(0.5)); t(M.rezkopott, new THREE.SphereGeometry(0.011, 20, 12), 0, 0.762, 0);
  }); return g;
}

// ---- Karos lemezolló asztallapja: réz vonalzó, ívelt penge a tartóbakban, esztergált nyél. A lap teteje 0,055 m, hossza x irányú, a penge a +z élen.
export function lemezollo(s, g) {
  epitve(s, g, 'lemezollo', t => {
    const F = szines(M.feketefem, 0x2b2c2c); t(M.tolgy, kerek(0.78, 0.042, 0.54, 0.006), 0, 0.034, 0); for (const q of [-1, 1]) t(M.dio, kerek(0.07, 0.014, 0.5, 0.004), q * 0.33, 0.007, 0); t(M.rezkopott, dobozGeo(0.76, 0.004, 0.034, 0.001), 0, 0.0565, 0.25); for (let i = 0; i < 31; i++) t(sotet(), dobozGeo(0.0009, 0.0006, i % 5 ? 0.009 : 0.018, 0.0002), -0.36 + i * 0.024, 0.0588, 0.262 - (i % 5 ? 0 : 0.0045)); for (const q of [-0.36, 0, 0.36]) t(M.rez, lathe([[0, 0.002], [0.004, 0.0014], [0.005, 0]], 16), q, 0.0585, 0.241); t(M.acel, dobozGeo(0.78, 0.03, 0.005, 0.001), 0, 0.044, 0.2735); t(M.rezkopott, kerek(0.014, 0.012, 0.44, 0.003, 2), -0.35, 0.061, -0.02);
    t(F, kerek(0.06, 0.15, 0.026, 0.008), -0.385, 0.1, 0.262); t(F, kerek(0.1, 0.03, 0.06, 0.006), -0.37, 0.066, 0.25); t(M.acel, HEN(0.018, 0.018, 0.05, 28), -0.385, 0.145, 0.274, { rx: B }); t(M.acel, HEN(0.011, 0.011, 0.062, 6), -0.385, 0.145, 0.274, { rx: B });
    const p = new THREE.Shape(); p.moveTo(-0.03, 0.026); p.quadraticCurveTo(0.3, 0.05, 0.74, 0.004); p.lineTo(0.76, -0.012); p.quadraticCurveTo(0.42, -0.075, 0.03, -0.055); p.quadraticCurveTo(-0.03, -0.04, -0.03, 0.026); t(M.acel, new THREE.ExtrudeGeometry(p, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.003, bevelOffset: -0.003, bevelSegments: 2, curveSegments: 24 }), -0.385, 0.145, 0.278, { rz: 0.1 });
    t(F, kerek(0.07, 0.026, 0.018, 0.006), 0.375, 0.222, 0.28, { rz: 0.1 }); t(M.rez, HEN(0.0145, 0.0145, 0.014, 24), 0.413, 0.226, 0.28, { rz: B + 0.1 }); t(M.dio, lathe([[0, 0.15], [0.012, 0.149], [0.0195, 0.138], [0.021, 0.115], [0.016, 0.07], [0.0155, 0.03], [0.0125, 0], [0, 0]], 32), 0.418, 0.2265, 0.28, { rz: -B + 0.1 });
  }); return g;
}

// ---- Barna papírba csomagolt könyvköteg: puhán kidudorodó lapok, ráhajtott végek, sodrott zsineg csomóval.
export function koteg(s, szulo, x, y, z, w, h, d, i) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = 0.018 * Math.sin(i * 7); szulo.add(g); const f = i % 3; epitve(s, g, `koteg${[w, h, d, f]}`, t => {
    const P = szines(M.karton, [0xa8865a, 0x9a784e, 0xb39468][f]), Z = szines(M.gyapju, 0xc9b68c), T = new THREE.BoxGeometry(w - 0.008, h - 0.006, d - 0.008, 9, 7, 9), p = T.attributes.position, W = w / 2, H = h / 2, D = d / 2;
    for (let j = 0; j < p.count; j++) { const a = p.getX(j) / W, b = p.getY(j) / H, c = p.getZ(j) / D, n = 0.0016 * (Math.sin(a * 9 + f * 2 + c * 5) + Math.sin(b * 8 - c * 7 + f)), k = 1 - 0.035 * (Math.abs(a * c) ** 6 + Math.abs(a * b) ** 8 + Math.abs(b * c) ** 8), be = 0.0035 * (Math.exp(-((a * W / 0.006) ** 2)) + Math.exp(-((c * D / 0.006) ** 2))); p.setXYZ(j, a * W * k + Math.sign(a) * (Math.abs(a) > 0.97 ? n - be : 0), b * H * (1 - 0.012 * Math.abs(a * c) ** 3) + (b > 0.97 ? n - be : 0), c * D * k + Math.sign(c) * (Math.abs(c) > 0.97 ? n - be : 0)); } T.computeVertexNormals(); t(P, T, 0, H, 0);
    for (const q of [-1, 1]) { const e = alak([[-W * 0.9, 0], [W * 0.9, 0], [W * 0.28, h * 0.5], [-W * 0.28, h * 0.5]], 0.0012, 0.0004, 1); t(P, e, 0, 0.004, q * (D - 0.0022) - 0.0006, {}); const e2 = alak([[-W * 0.9, h - 0.008], [-W * 0.25, h * 0.44], [W * 0.25, h * 0.44], [W * 0.9, h - 0.008]], 0.0012, 0.0004, 1); t(P, e2, 0, 0.002, q * (D - 0.0014) - 0.0006, {}); }
    t(P, dobozGeo(w - 0.03, 0.0016, 0.03, 0.0006), 0, h - 0.0012, D * 0.45, { rx: 0.03 });
    const r = 0.0021, gy = (k, L) => { const a = k === 'x' ? W : D, pt = (u, v) => (k === 'x' ? [u, v, 0] : [0, v, u]), e = 0.0005; return [[pt(-a - e, 0.004), pt(-a - e, h - 0.006)], [pt(-a + 0.004, h - 0.0008), pt(a - 0.004, h - 0.0008)], [pt(a + e, h - 0.006), pt(a + e, 0.004)]].map(l => cso(l, r, 1, 7)).concat([-1, 1].map(q => cso([pt(q * (a + e), h - 0.007), pt(q * (a - 0.0005), h - 0.0016), pt(q * (a - 0.005), h - 0.0008)], r, 5, 7))); }; for (const k of ['x', 'z']) for (const q of gy(k)) t(Z, q, 0, 0, 0);
    t(Z, new THREE.TorusKnotGeometry(0.0062, 0.0021, 40, 6, 2, 3), 0, h + 0.002, 0, { rx: B }); t(Z, cso([[0.004, h + 0.002, 0.002], [0.02, h + 0.003, 0.012], [0.03, h + 0.001, 0.03], [0.045, h + 0.0015, 0.034]], 0.0017, 12, 6), 0, 0, 0); t(Z, cso([[-0.004, h + 0.002, -0.002], [-0.016, h + 0.003, 0.016], [-0.033, h + 0.0012, 0.022]], 0.0017, 10, 6), 0, 0, 0);
  }); return g;
}

// ---- Domborított sárgaréz esernyőtartó, benne három összetekert, hajlított nyelű esernyő.
export function esernyotarto(s, x, y, z) {
  const g = s.csop(x, y, z); epitve(s, g, 'esernyotarto', t => {
    const R = M.rezkopott, H = 0.52; t(R, lathe([[0, 0.006], [0.118, 0.006], [0.128, 0], [0.132, 0.008], [0.126, 0.02], [0.116, 0.03], [0.116, 0.06], [0.121, 0.064], [0.121, 0.07], [0.116, 0.074], [0.117, 0.43], [0.122, 0.434], [0.122, 0.44], [0.117, 0.444], [0.119, 0.5], [0.128, 0.508], [0.132, 0.516], [0.129, H], [0.122, H - 0.006], [0.114, H - 0.02], [0.111, 0.02], [0, 0.012]], 64), 0, 0, 0);
    for (const Y of [0.048, 0.462]) for (let i = 0; i < 36; i++) { const a = i / 36 * PI * 2; t(R, new THREE.SphereGeometry(0.0046, 8, 6), Math.cos(a) * 0.1168, Y, Math.sin(a) * 0.1168); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, hely = (u, v) => { const b = a + u / 0.117; return [Math.cos(b) * 0.1175, v, Math.sin(b) * 0.1175]; }; for (const q of [-1, 1]) t(R, cso([hely(0, 0.11), hely(q * 0.03, 0.17), hely(q * 0.012, 0.23), hely(q * 0.034, 0.3), hely(q * 0.02, 0.36), hely(q * 0.004, 0.33)], 0.0024, 26, 6), 0, 0, 0); const [X, Y, Zz] = hely(0, 0.39); for (let k = 0; k < 6; k++) { const b = k / 6 * PI * 2, [x1, y1, z1] = hely(Math.cos(b) * 0.011, 0.39 + Math.sin(b) * 0.011); t(R, new THREE.SphereGeometry(0.0055, 8, 6), x1, y1, z1); } t(R, new THREE.SphereGeometry(0.0045, 8, 6), X, Y, Zz); }
    for (const [ax, az, szin, L, db, ir] of [[0.055, 0.03, 0x14151a, 0.9, 0.1, 0.4], [-0.05, 0.045, 0x5a1a1d, 0.86, 0.13, 2.4], [0.0, -0.06, 0x1c3a2a, 0.88, 0.11, 4.6]]) {
      // a hegye a tartó alján, a teteje a perem felé dől
      const u = new THREE.Group(), hossz = Math.hypot(ax, az) || 1, nx = ax / hossz, nz = az / hossz; u.position.set(-nx * 0.03, 0.014, -nz * 0.03); u.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx * db, 1, nz * db).normalize()); u.updateMatrix(); const e = (m, q) => t(m, q.applyMatrix4(u.matrix), 0, 0, 0), Sz = szines(M.gyapju, szin);
      e(Sz, palast((a, v) => { const Yy = 0.06 + v * (L - 0.28), k = v < 0.9 ? 0.01 + 0.019 * sima(0, 0.5, v) : 0.029 - 0.017 * sima(0.9, 1, v), c = ((a / (PI * 2) * 8 + v * 1.7) % 1); return [Math.cos(a) * k * (1 + 0.2 * c), Yy, Math.sin(a) * k * (1 + 0.2 * c)]; }, 64, 26, 1)); e(Sz, palast((a, v) => [Math.cos(a) * 0.0335, L * 0.52 + v * 0.02, Math.sin(a) * 0.0335], 32, 2, 1)); e(M.bakelit, HEN(0.005, 0.005, 0.004, 12).rotateX(B).translate(0, L * 0.52 + 0.01, 0.035)); e(M.acel, HEN(0.0048, 0.0036, 0.07, 14).translate(0, 0.035, 0)); e(M.acel, HEN(0.0052, 0.0052, 0.08, 14).translate(0, L - 0.2, 0)); e(M.rez, HEN(0.0105, 0.0105, 0.018, 20).translate(0, L - 0.155, 0));
      const c = Math.cos(ir), q = Math.sin(ir), ho = [[0, L - 0.15, 0], [0, L - 0.08, 0], [0, L - 0.02, 0], [0.012, L + 0.018, 0], [0.04, L + 0.032, 0], [0.068, L + 0.016, 0], [0.076, L - 0.018, 0]].map(([a, b]) => [a * c, b, a * q]); e(M.dio, cso(ho, 0.0095, 40, 14)); e(M.dio, new THREE.SphereGeometry(0.0098, 14, 10).translate(...ho.at(-1)));
    }
  }); return g;
}
