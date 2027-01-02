// A mosdók ajtajának táblája: öntött sárgaréz keret hullámvonalas dísszel, benne bordó zománc és csontszínű sziluett. Matrózruhás kisfiú és szalagos kislány, felöltözve, ahogy a századfordulón szokás volt.
import * as THREE from 'three';
import { M } from './anyagok.js';
import { BETU, feliratTex } from './irat.js';
const ALAK = '#eedfba', HATTER = '#4a1216', ARANY = '#c99b4c';
const RAJZ = {
  // álló kisfiú oldalról, sapkában és rövidnadrágban, előtte bili és egy vízsugár íve
  fiu(q) {
    q.beginPath(); q.ellipse(194, 154, 41, 47, 0.06, 0, 7); q.fill(); q.beginPath(); q.moveTo(232, 150); q.quadraticCurveTo(247, 166, 232, 172); q.fill(); q.beginPath(); q.moveTo(146, 138); q.quadraticCurveTo(150, 84, 204, 86); q.quadraticCurveTo(246, 92, 244, 132); q.lineTo(262, 140); q.quadraticCurveTo(258, 150, 236, 148); q.lineTo(146, 148); q.closePath(); q.fill();
    q.strokeStyle = HATTER; q.lineWidth = 5; q.beginPath(); q.moveTo(148, 130); q.quadraticCurveTo(196, 118, 244, 130); q.stroke(); q.fillStyle = ARANY; for (const [a, b] of [[106, 176], [122, 200]]) { q.beginPath(); q.moveTo(152, 138); q.quadraticCurveTo(128, 140, a, b - 14); q.lineTo(a + 14, b); q.quadraticCurveTo(134, 160, 156, 150); q.fill(); } q.fillStyle = q.strokeStyle = ALAK;
    q.beginPath(); q.moveTo(172, 204); q.quadraticCurveTo(222, 192, 236, 224); q.quadraticCurveTo(252, 280, 246, 342); q.lineTo(150, 342); q.quadraticCurveTo(138, 262, 172, 204); q.fill();
    q.strokeStyle = HATTER; q.lineWidth = 5; for (const d of [0, 11]) { q.beginPath(); q.moveTo(150 + d * 0.4, 236 + d); q.quadraticCurveTo(188, 262 + d, 224 - d, 212 + d * 0.4); q.stroke(); } q.lineWidth = 31; q.beginPath(); q.moveTo(202, 240); q.quadraticCurveTo(206, 292, 252, 324); q.stroke(); q.strokeStyle = ALAK; q.lineWidth = 22; q.beginPath(); q.moveTo(202, 238); q.quadraticCurveTo(206, 292, 254, 324); q.stroke();
    q.beginPath(); q.moveTo(150, 346); q.lineTo(246, 346); q.quadraticCurveTo(254, 384, 250, 416); q.lineTo(208, 418); q.lineTo(199, 376); q.lineTo(190, 418); q.lineTo(146, 416); q.quadraticCurveTo(142, 380, 150, 346); q.fill();
    q.lineWidth = 21; for (const x of [170, 229]) { q.beginPath(); q.moveTo(x, 424); q.lineTo(x - 2, 492); q.stroke(); q.beginPath(); q.moveTo(x - 14, 486); q.lineTo(x + 12, 486); q.quadraticCurveTo(x + 42, 494, x + 42, 512); q.lineTo(x - 14, 512); q.closePath(); q.fill(); } q.strokeStyle = HATTER; q.lineWidth = 5; for (const x of [156, 215]) { q.beginPath(); q.moveTo(x, 458); q.lineTo(x + 26, 458); q.stroke(); }
    q.strokeStyle = ARANY; q.lineWidth = 7; q.setLineDash([16, 13]); q.beginPath(); q.moveTo(268, 340); q.quadraticCurveTo(350, 332, 364, 438); q.stroke(); q.setLineDash([]); bili(q, 366, 1);
  },
  // bilin ülő kislány oldalról, copffal és fodros szoknyában
  lany(q) {
    q.beginPath(); q.ellipse(238, 160, 41, 47, 0.06, 0, 7); q.fill(); q.beginPath(); q.moveTo(276, 156); q.quadraticCurveTo(291, 172, 276, 178); q.fill(); q.beginPath(); q.moveTo(280, 142); q.quadraticCurveTo(272, 100, 228, 104); q.quadraticCurveTo(184, 110, 190, 176); q.quadraticCurveTo(220, 180, 226, 148); q.quadraticCurveTo(256, 148, 280, 142); q.fill();
    q.beginPath(); q.moveTo(194, 150); q.quadraticCurveTo(150, 158, 156, 206); q.quadraticCurveTo(160, 236, 138, 246); q.quadraticCurveTo(178, 252, 182, 214); q.quadraticCurveTo(182, 180, 204, 172); q.fill(); q.fillStyle = ARANY; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(192, 146); q.quadraticCurveTo(192 + s * 14, 116, 192 + s * 36, 122); q.quadraticCurveTo(192 + s * 42, 146, 192 + s * 34, 164); q.quadraticCurveTo(192 + s * 14, 164, 192, 146); q.fill(); } q.fillStyle = ALAK;
    q.beginPath(); q.moveTo(212, 212); q.quadraticCurveTo(258, 202, 268, 238); q.quadraticCurveTo(282, 282, 284, 322); q.lineTo(194, 326); q.quadraticCurveTo(186, 262, 212, 212); q.fill(); bili(q, 228, 0);
    q.beginPath(); q.moveTo(194, 314); q.lineTo(286, 312); q.quadraticCurveTo(372, 322, 378, 376); for (let i = 0; i < 7; i++) q.quadraticCurveTo(378 - i * 32 - 14, 402 + i * 3, 378 - (i + 1) * 32, 380 + i * 4); q.quadraticCurveTo(152, 350, 194, 314); q.fill(); q.strokeStyle = HATTER; q.lineWidth = 4; for (const [a, b, c] of [[222, 336, 196], [254, 332, 258], [284, 332, 318]]) { q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo((a + c) / 2, 350, c, 378); q.stroke(); } q.lineWidth = 6; q.beginPath(); q.moveTo(194, 318); q.lineTo(286, 316); q.stroke();
    q.lineWidth = 29; q.beginPath(); q.moveTo(240, 244); q.quadraticCurveTo(262, 296, 322, 316); q.stroke(); q.strokeStyle = ALAK; q.lineWidth = 20; q.beginPath(); q.moveTo(240, 242); q.quadraticCurveTo(262, 296, 326, 316); q.stroke();
    q.lineWidth = 21; q.beginPath(); q.moveTo(352, 392); q.lineTo(352, 490); q.stroke(); q.beginPath(); q.moveTo(340, 486); q.lineTo(364, 486); q.quadraticCurveTo(394, 494, 394, 512); q.lineTo(340, 512); q.closePath(); q.fill();
  }
};
function bili(q, x, ures) { q.fillStyle = ARANY; q.beginPath(); q.moveTo(x - 62, 446); q.lineTo(x + 62, 446); q.quadraticCurveTo(x + 66, 456, x + 54, 458); q.quadraticCurveTo(x + 52, 512, x + 28, 514); q.lineTo(x - 28, 514); q.quadraticCurveTo(x - 52, 512, x - 54, 458); q.quadraticCurveTo(x - 66, 456, x - 62, 446); q.fill(); if (!ures) q.fillRect(x - 44, 410, 88, 40); q.strokeStyle = ARANY; q.lineWidth = 8; q.beginPath(); q.ellipse(x - (ures ? -62 : 62), 478, 15, 18, 0, 0, 7); q.stroke(); q.fillStyle = q.strokeStyle = ALAK; }
const KOR = (q, x, y, r, R) => { q.beginPath(); q.ellipse(x, y, r, R, 0, 0, 7); };
// Ovális zománcbetét 512 × 640 képponton; körvonala megegyezik a keret nyílásával.
function zomanc(jel) {
  return feliratTex(512, 640, (q, W, H) => {
    const X = W / 2, Y = H / 2; q.clearRect(0, 0, W, H); const h = q.createRadialGradient(X - 60, Y - 110, 30, X, Y, 330); h.addColorStop(0, '#6c1e22'); h.addColorStop(0.6, HATTER); h.addColorStop(1, '#2c0a0d'); q.fillStyle = h; KOR(q, X, Y, 250, 314); q.fill();
    q.strokeStyle = ARANY; q.lineWidth = 5; KOR(q, X, Y, 228, 290); q.stroke(); q.lineWidth = 2; KOR(q, X, Y, 217, 279); q.stroke();
    q.save(); q.translate(X - 182, Y - 236); q.scale(0.72, 0.74); q.fillStyle = q.strokeStyle = ALAK; q.lineCap = q.lineJoin = 'round'; RAJZ[jel](q); q.restore();
    // hajladozó szárak két oldalt, lent a felirat
    q.strokeStyle = q.fillStyle = ARANY; for (const s of [-1, 1]) { q.lineWidth = 3.5; q.beginPath(); q.moveTo(X + s * 168, Y + 168); q.bezierCurveTo(X + s * 232, Y + 60, X + s * 168, Y - 40, X + s * 196, Y - 124); q.bezierCurveTo(X + s * 200, Y - 150, X + s * 176, Y - 158, X + s * 172, Y - 138); q.stroke(); for (const [x, y, r] of [[196, 96, 0.5], [184, 6, -0.3], [192, -70, 0.4]]) { q.save(); q.translate(X + s * x, Y + y); q.rotate(s * r); q.beginPath(); q.moveTo(0, 20); q.quadraticCurveTo(-12, 0, 0, -22); q.quadraticCurveTo(12, 0, 0, 20); q.fill(); q.restore(); } }
    q.textAlign = 'center'; q.font = `54px ${BETU.konyv}`; q.fillText(jel === 'fiu' ? 'Urak' : 'Hölgyek', X, Y + 226); q.lineWidth = 3; q.beginPath(); q.moveTo(X - 74, Y + 246); q.quadraticCurveTo(X, Y + 262, X + 74, Y + 246); q.stroke();
    q.strokeStyle = 'rgba(20,6,6,.5)'; q.lineWidth = 1.2; for (let i = 0; i < 7; i++) { let a = i * 2.4, x = X + Math.cos(a) * 236, y = Y + Math.sin(a) * 300; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 4; k++) { a += Math.sin(i * 7 + k * 3) * 0.5; x -= Math.cos(a) * 15; y -= Math.sin(a) * 15; q.lineTo(x, y); } q.stroke(); } q.fillStyle = '#191110'; KOR(q, X + 176, Y + 196, 12, 8); q.fill(); q.fillStyle = 'rgba(150,84,40,.45)'; KOR(q, X + 177, Y + 208, 7, 14); q.fill();
  });
}
let KERET;
export function piktogram(jel) {
  const g = new THREE.Group(), A = 0.118, B = 0.148; KERET ||= (() => {
    // hullámos szélű öntött lap: az oválishoz fent és lent ívelt csúcs, oldalt fül csatlakozik
    const S = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, f = 1.1 + 0.09 * Math.exp(-((Math.abs(Math.sin(a)) - 1) ** 2) * 60) + 0.07 * Math.exp(-((Math.abs(Math.cos(a)) - 1) ** 2) * 160) + 0.012 * Math.cos(a * 12); S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * A * f, Math.sin(a) * B * f); }
    const e = (r, z, n = 72) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => new THREE.Vector3(Math.cos(i / 24 * Math.PI) * (A + r), Math.sin(i / 24 * Math.PI) * (B + r), z)), true), n, 0.0038, 8, true);
    return { lap: new THREE.ExtrudeGeometry(S, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 3 }), perem: e(0.001, 0.0085), gomb: new THREE.SphereGeometry(0.0035, 10, 8), csavar: new THREE.SphereGeometry(0.006, 14, 8).scale(1, 1, 0.5) };
  })();
  const be = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; }; be(KERET.lap, M.rezkopott); be(KERET.perem, M.rez);
  const l = new THREE.InstancedMesh(KERET.gomb, M.rez, 56), mx = new THREE.Matrix4(); for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; l.setMatrixAt(i, mx.makeTranslation(Math.cos(a) * A * 1.065, Math.sin(a) * B * 1.055, 0.0075)); } g.add(l); for (const [x, y] of [[0, B * 1.13], [0, -B * 1.13], [A * 1.12, 0], [-A * 1.12, 0]]) be(KERET.csavar, M.rez, x, y, 0.007);
  be(new THREE.PlaneGeometry(A * 2 * 512 / 500, B * 2 * 640 / 628), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0, alphaTest: 0.5, map: zomanc(jel) }), 0, 0, 0.0082); return g;
}
