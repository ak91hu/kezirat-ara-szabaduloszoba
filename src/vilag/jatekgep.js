// A grafika monitora: amíg a rendszergazda játszik, egy saját rajzú ugrálós játék fut rajta; rajtakapva visszavált a munkára.
import * as THREE from 'three';
import { J } from '../jatek.js';
const W = 320, H = 186, FOLD = 158, mod = (a, b) => ((a % b) + b) % b;
function kocka(q, t) {
  const v = t * 62, E = (x, y, w, h, s) => { q.fillStyle = s; q.fillRect(x | 0, y | 0, w, h); }, g = q.createLinearGradient(0, 0, 0, FOLD); g.addColorStop(0, '#1b1f4a'); g.addColorStop(0.6, '#7a3f74'); g.addColorStop(1, '#e48a5a'); q.fillStyle = g; q.fillRect(0, 0, W, H); E(232, 30, 22, 22, '#f6d9a0'); E(228, 34, 30, 14, '#f6d9a0');
  for (let i = 0; i < 40; i++) if (Math.sin(t * 2 + i * 9) > -0.6) E(mod(i * 71, W), mod(i * 37, 70), 1, 1, '#e9e2ff');
  for (const [s, c, a, k] of [[0.15, '#3a2b5c', 46, 54], [0.35, '#2a2148', 30, 38]]) for (let i = -1; i < 9; i++) { const x = i * k - mod(v * s, k), m = a + Math.abs(Math.sin((i + Math.floor(v * s / k)) * 7.3)) * 34; for (let y = 0; y < m; y += 4) E(x + y / 2, FOLD - y - 4, Math.max(2, k * 1.1 - y), 4, c); }
  const god = x => mod(x, 260) > 190 && mod(x, 260) < 222, cs = 16; for (let i = -1; i < 22; i++) { const wx = Math.floor(v / cs) * cs + i * cs, x = wx - v; if (god(wx + 8)) continue; E(x, FOLD, cs, H - FOLD, '#5a3a28'); E(x, FOLD, cs, 5, '#4f9a4a'); E(x + 3, FOLD + 5, 3, 2, '#4f9a4a'); E(x + 9, FOLD + 11, 4, 3, '#452b1d'); }
  for (let i = -1; i < 5; i++) { const b = Math.floor(v / 130) * 130 + i * 130, x = b - v; for (let k = 0; k < 3; k++) { E(x + k * 16, 100, 15, 14, '#b06a3a'); E(x + k * 16, 100, 15, 3, '#e0a060'); E(x + k * 16 + 6, 105, 3, 5, '#6d3d1e'); } for (let k = 0; k < 3; k++) { const X = x + 60 + k * 14, w = Math.abs(Math.sin(t * 5 + k)) * 8; if (X > 92) { E(X - w / 2, 118, w, 9, '#f7cf4a'); } } const ex = x + 84 + Math.sin(t * 2 + b) * 14; if (ex > 100) { E(ex, FOLD - 11, 14, 9, '#8f2f4a'); E(ex + 2, FOLD - 14, 10, 4, '#8f2f4a'); E(ex + 3, FOLD - 10, 2, 3, '#fff'); E(ex + 9, FOLD - 10, 2, 3, '#fff'); E(ex + 1, FOLD - 2, 4, 2, '#3b1420'); E(ex + 9, FOLD - 2, 4, 2, '#3b1420'); } }
  // a hős: lyuk és szörny előtt ugrik
  const c = mod(t, 2.1), u = c < 0.75 ? Math.sin(c / 0.75 * Math.PI) * 40 : 0, Y = FOLD - 24 - u, l = u ? 0 : Math.sin(t * 16) * 4; E(84, Y + 9, 12, 9, '#2f6fb0'); E(85, Y, 11, 9, '#f0c39a'); E(83, Y - 2, 14, 4, '#c23a2c'); E(94, Y + 1, 5, 2, '#c23a2c'); E(92, Y + 3, 2, 3, '#20181a'); E(85 + l, Y + 18, 4, 6, '#3a2a20'); E(92 - l, Y + 18, 4, 6, '#3a2a20'); E(95, Y + 10, 4, 3, '#f0c39a');
  q.font = '700 10px monospace'; q.fillStyle = '#fff'; q.textAlign = 'left'; q.fillText('♥♥♥', 8, 14); q.fillText('7. PÁLYA', 132, 14); q.textAlign = 'right'; q.fillText(String(48210 + Math.floor(t * 3) * 10).padStart(7, '0'), W - 8, 14); for (let y = 0; y < H; y += 2) E(0, y, W, 1, 'rgba(0,0,0,.10)');
}
export function jatekgep(s, kep, hely, ry) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; const munka = kep.emissiveMap; let ido = 0, k = 1; kocka(q, 0.4);
  const o = s.r.jatekgep = { megy: 0, p: new THREE.Vector3(...hely), ry, kep: t }; J.orak.push(dt => { const m = o.megy ? t : munka; if (kep.emissiveMap !== m) kep.emissiveMap = m; if (!o.megy || !J.lathato.includes(s)) return; ido += dt; k += dt; if (k > 0.066) { k = 0; kocka(q, ido); t.needsUpdate = true; } });
}
