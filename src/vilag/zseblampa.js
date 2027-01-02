// A játékos zseblámpája: esztergált, fekete eloxált alumínium test recézett markolattal, gumigombbal, tükrös fejjel. A tengelye az y, a feje felfelé néz.
import * as THREE from 'three';
import { kez } from './kezek.js';
let anyag;
function anyagok() {
  if (anyag) return anyag; const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.fillStyle = '#777'; q.fillRect(0, 0, 64, 64); q.lineWidth = 9; for (const [s, i] of [['#222', 0], ['#ccc', 7]]) { q.strokeStyle = s; for (let k = -64; k <= 64; k += 32) { q.beginPath(); q.moveTo(k + i, -4); q.lineTo(k + i + 72, 68); q.moveTo(k + 72 + i, -4); q.lineTo(k + i, 68); q.stroke(); } }
  const rece = new THREE.CanvasTexture(c); rece.wrapS = rece.wrapT = THREE.RepeatWrapping; rece.repeat.set(14, 11); rece.anisotropy = 4;
  const k = document.createElement('canvas'); k.width = 256; k.height = 256; const r = k.getContext('2d'); r.fillStyle = '#8c8c8c'; r.fillRect(0, 0, 256, 256); let v = 7; const vel = () => (v = (v * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { r.strokeStyle = `rgba(${vel() > 0.5 ? '255,255,255' : '40,40,40'},${0.04 + vel() * 0.16})`; r.lineWidth = 0.5 + vel(); r.beginPath(); const x = vel() * 256, y = vel() * 256; r.moveTo(x, y); r.lineTo(x + (vel() - 0.5) * 40, y + (vel() - 0.5) * 14); r.stroke(); } const kopas = new THREE.CanvasTexture(k);
  const S = o => new THREE.MeshStandardMaterial(o); return anyag = { test: S({ color: 0x24262a, metalness: 0.85, roughness: 0.62, roughnessMap: kopas }), markolat: S({ color: 0x1d1f22, metalness: 0.7, roughness: 0.6, bumpMap: rece, bumpScale: 1.6 }), perem: S({ color: 0x9a9da2, metalness: 1, roughness: 0.32, roughnessMap: kopas }), gumi: S({ color: 0x131313, roughness: 0.85 }), tukor: S({ color: 0xe8e6e0, metalness: 1, roughness: 0.12, side: THREE.DoubleSide }) };
}
const eszt = (p, m, n = 48) => { const a = new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n), m); a.castShadow = a.receiveShadow = true; return a; };
export function zseblampa() {
  const A = anyagok(), g = new THREE.Group();
  g.add(eszt([[0, -0.075], [0.0135, -0.075], [0.0152, -0.0735], [0.0152, -0.064], [0.0143, -0.0632], [0.0143, -0.0615], [0.0152, -0.0607], [0.0152, -0.055]], A.test));
  g.add(eszt([[0.0152, -0.055], [0.0157, -0.0545], [0.0157, 0.03], [0.0152, 0.0305]], A.markolat));
  g.add(eszt([[0.0152, 0.0305], [0.0152, 0.052], [0.0142, 0.053], [0.0142, 0.0555], [0.0155, 0.0565], [0.018, 0.063], [0.0225, 0.073], [0.0238, 0.0775], [0.0238, 0.08], [0.0228, 0.0808], [0.0228, 0.0826], [0.0238, 0.0834], [0.0238, 0.0858], [0.0228, 0.0866], [0.0228, 0.0884], [0.0238, 0.0892], [0.0238, 0.097]], A.test));
  g.add(eszt([[0.0238, 0.097], [0.0245, 0.0975], [0.0245, 0.1025], [0.0235, 0.1035], [0.0212, 0.1035], [0.0208, 0.1015]], A.perem)); g.add(eszt([[0.0025, 0.078], [0.008, 0.0815], [0.014, 0.088], [0.0185, 0.0955], [0.0208, 0.1015]], A.tukor));
  const gomb = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 20, 12), A.gumi); gomb.scale.set(1, 1.15, 0.55); gomb.position.set(0, 0.041, 0.0148); g.add(gomb); const gy = new THREE.Mesh(new THREE.TorusGeometry(0.0072, 0.0009, 8, 28), A.perem); gy.scale.y = 1.12; gy.position.set(0, 0.041, 0.0149); g.add(gy);
  const izzo = new THREE.MeshBasicMaterial({ color: 0x3a3833, toneMapped: true }), i = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 14, 10), izzo); i.position.y = 0.0815; g.add(i);
  const uveg = new THREE.MeshStandardMaterial({ color: 0xdfe8ea, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, emissive: 0xfff0d6, emissiveIntensity: 0 }), l = new THREE.Mesh(new THREE.CircleGeometry(0.0208, 40), uveg); l.rotation.x = -Math.PI / 2; l.position.y = 0.1012; g.add(l);
  g.userData.fenye = f => { izzo.color.setRGB(0.05 + 9 * f, 0.05 + 8.2 * f, 0.045 + 6.6 * f); uveg.emissiveIntensity = 1.6 * f; uveg.opacity = 0.16 + 0.5 * f; }; return g;
}
// A lámpát tartó kéz: marokra fogva, a tengely ferdén fekszik át a tenyéren (dol), a kéz a tengely körül fordul (kor), a sugár előre (−z) mutat
export const FOGAS = { h: [-0.5, -0.1, -0.15, -0.4, 0], u: [[-0.85, -0.95, -0.6, 0.02], [-0.92, -1, -0.62, 0], [-1, -1, -0.62, -0.02], [-1.05, -1, -0.62, -0.05]], forg: [0, 0, 0], pont: [0, 0.08, 0.034], dol: 1, kor: -0.12, csusz: 0.012 };
export function lampasKez(f = FOGAS) {
  const g = new THREE.Group(), b = new THREE.Group(), l = zseblampa(), k = kez(1, f), t = new THREE.Vector3(Math.cos(f.dol), Math.sin(f.dol), 0), fel = new THREE.Vector3(0, 1, 0); k.quaternion.setFromUnitVectors(t, fel).premultiply(new THREE.Quaternion().setFromAxisAngle(fel, f.kor)); l.position.y = f.csusz; b.add(l, k); b.rotation.x = -Math.PI / 2; g.add(b); g.userData = { fenye: l.userData.fenye, b, l, k }; return g;
}
// A lámpa a játékos kezében: bekapcsoláskor felemeli, kikapcsoláskor leengedi; a jobb kézben vitt tárgy mellett a balba kerül. A fény a lámpa fejéből indul, és egy leheletnyit a tekintet után jár.
const ALAP = new THREE.Vector3(0.118, -0.108, -0.42), IDO = 0.32, fej = new THREE.Vector3(), cel = new THREE.Vector3(); let kezes = null, t = 0, oldal = 1, ey = null, ep = 0, ky = 0, kp = 0, eg = 0;
export const lampaAllas = () => ({ t, oldal, latszik: !!kezes?.visible, feny: eg });
export function lampaLep(dt, { be, bal, latszik, yaw, pitch, lep, ido, scene, kezKamera, kamera, feny, kattan }) {
  const o = bal ? -1 : 1, fel = be && (o === oldal || t <= 0); if (fel) oldal = o; t = Math.min(1, Math.max(0, t + (fel ? dt : -dt) / IDO)); const s = t * t * (3 - 2 * t);
  const volt = eg > 0.5, v = be && (t > 0.55 || volt); if (v && !volt) kattan(); eg = v ? Math.max(0.51, eg) + (1 - Math.max(0.51, eg)) * Math.min(1, dt * 14) : eg > 0.5 ? 0.5 * eg : eg * Math.max(0, 1 - dt * 14); if (eg < 0.002) eg = 0;
  if (ey === null) { ey = yaw; ep = pitch; } const kozel = Math.min(1, dt * 11), szog = Math.atan2(Math.sin(yaw - ey), Math.cos(yaw - ey)); ky += (Math.max(-0.09, Math.min(0.09, -szog * 0.9)) - ky) * kozel; kp += (Math.max(-0.07, Math.min(0.07, -(pitch - ep) * 0.9)) - kp) * kozel; ey = yaw; ep = pitch;
  if ((t > 0 || be) && !kezes) { kezes = lampasKez(); scene.add(kezes); }
  const b = Math.sin(lep * Math.PI), x = ALAP.x + b * 0.0045 + ky * 0.25, y = ALAP.y - 0.24 * (1 - s) + Math.abs(b) * 0.005 + Math.sin(ido * 1.35) * 0.0011 - kp * 0.2;
  if (kezes) { kezes.visible = latszik && t > 0; kezes.position.set(oldal * x, y, ALAP.z + 0.05 * (1 - s)); kezes.rotation.set(0.1 - 0.75 * (1 - s) + kp, oldal * 0.16 + ky, b * 0.012); kezes.scale.x = oldal; kezes.userData.fenye(eg); }
  // A kéz képe szűkebb látószögű, mint a világé: a fej képernyőn látott helyéről indul a fény
  const m = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(kezKamera.fov * Math.PI / 360) * 0.4; fej.set(oldal * (x - 0.016) * m, (ALAP.y + 0.012) * m, -0.16); feny.position.copy(kamera.position).add(fej.applyQuaternion(kamera.quaternion)); cel.set(-Math.tan(ky) * 4, Math.tan(kp) * 4, -4); feny.target.position.copy(kamera.position).add(cel.applyQuaternion(kamera.quaternion)); feny.target.updateMatrixWorld(); feny.intensity = 26 * eg; feny.shadow.autoUpdate = eg > 0.01;
}
