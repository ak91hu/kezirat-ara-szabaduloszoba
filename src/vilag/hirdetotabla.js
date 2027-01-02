// Parafa hirdetőtábla kerettel, a falhoz simulva. (x, z) a tábla közepe a fal síkjában, y a közepének magassága a szoba aljától; fal: 1, -1, 0, 2, mint a content/hirdetotablak.js-ben.
import * as THREE from 'three';
import { M } from './anyagok.js';
import { alu } from './korszeru.js';
export const VASTAG = 0.012;
let para;
function parafa() {
  if (para) return para; const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); q.fillStyle = '#b48a58'; q.fillRect(0, 0, 512, 512); let v = 11; const r = () => (v = v * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) { const t = r(), x = r() * 512, y = r() * 512, a = 1.2 + r() * 4.2; q.fillStyle = t < 0.42 ? `rgba(214,170,116,${0.25 + r() * 0.4})` : t < 0.86 ? `rgba(140,98,56,${0.2 + r() * 0.4})` : `rgba(74,46,24,${0.3 + r() * 0.45})`; for (const dx of [0, -512]) for (const dy of [0, -512]) { q.beginPath(); q.ellipse(x + dx + (x < 8 ? 512 : 0), y + dy + (y < 8 ? 512 : 0), a, a * (0.45 + r() * 0.5), r() * 3, 0, 7); q.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; para = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.7, roughness: 0.96 }); para.userData.m = 0.42; return para;
}
const FEM = new Set(['nyomda', 'kazanhaz', 'sotetkamra', 'oltozo', 'noimosdo', 'ferfimosdo', 'vendegferfi', 'vendegnoi', 'teakonyha', 'alagut', 'hangszoba', 'emeletimosdo', 'pincemosdo', 'dolgozoi']), DIO = new Set(['iroda', 'emelet', 'targyalo', 'olvasoszoba', 'porta', 'lepcso']);
export function hatlap(s, W, H, x, y, z, fal, l = 0.028) {
  const nx = Math.abs(fal) === 1 ? fal : 0, nz = nx ? 0 : fal ? -1 : 1, k = FEM.has(s.id) ? alu() : DIO.has(s.id) ? M.dio : M.tolgy, d = (m, u, v, w, h, me, r) => s.doboz(m, nx ? me : w, h, nx ? w : me, x + nx * me / 2 + (nx ? 0 : u), y + v - h / 2, z + nz * me / 2 + (nx ? u : 0), { r });
  d(parafa(), 0, 0, W, H, VASTAG, 0.001); for (const q of [-1, 1]) { d(k, 0, q * (H / 2 + l / 2 - 0.004), W + 2 * l - 0.008, l, 0.024, 0.004); d(k, q * (W / 2 + l / 2 - 0.004), 0, l, H - 0.008, 0.023, 0.004); }
}
