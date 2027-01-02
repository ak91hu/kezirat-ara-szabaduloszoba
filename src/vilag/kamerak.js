// Kamerák a szobákban és az élő képük: ugyanabból a térből készül, amelyben a játékos jár, kis felbontásban.
import * as THREE from 'three';
import { KAMERAK } from '../../content/kamerak.js';
import { van } from '../rendszer/allapot.js';
import { J } from '../jatek.js';
import { ajtok } from './ajtolap.js';
import { targy } from './butor.js';
import { epulet } from './epulet.js';
import { fotoRajz } from './megjelenites.js';
const W = 480, H = 270;
export function kamerak(e) {
  for (const k of KAMERAK) if (!k.megvan) { const s = e.sz[k.sz], [x, y, z] = k.poz, m = s.modell('security_camera_02', x, y - 0.1, z, Math.atan2(k.cel[0] - x, k.cel[2] - z), { mag: 0.2 }); targy(s, m, 'kamera:' + k.id, 'Biztonsági kamera', 'hasznal', { kiir: `${k.id}. Ég a zöld jelzőfénye, a képe a portára megy.`, tav: 3 }); }
}
// Ahol a játékos ma este még nem járt, ott sötét van, tehát a kép is fekete.
export const latja = k => !k.nema && !!van('be:' + k.sz);
let pixel; export function eloKep(k, vaszon) {
  const s = epulet().sz[k.sz], c = new THREE.PerspectiveCamera(74, W / H, 0.12, 40); c.position.set(k.poz[0], s.y + k.poz[1], k.poz[2]); const irany = new THREE.Vector3(k.cel[0], s.y + k.cel[1], k.cel[2]); c.position.lerp(irany, 0.06); c.lookAt(irany); c.updateMatrixWorld();
  const uj = !J.lathato.includes(s); if (uj) J.lathato.push(s); J.toltSzoba?.(k.sz); const l = ajtok.filter(d => d.a === s.id || d.b === s.id).map(d => [d.g, d.g.visible]); for (const [g] of l) g.visible = true; const b = fotoRajz([s], c, W, H, 1.5); for (const [g, v] of l) g.visible = v;
  // a kamera maga állítja a fényerőt: világos szobában visszavesz, sötétben felerősít
  let o = 0; for (let i = 0; i < b.length; i += 404) o += b[i + 1]; const er = Math.min(1.7, Math.max(0.55, 92 / (o / Math.ceil(b.length / 404) + 1))), x = vaszon.getContext('2d'); vaszon.width = W; vaszon.height = H; pixel ||= x.createImageData(W, H); const d = pixel.data;
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const a = ((H - 1 - y) * W + i) * 4, q = (y * W + i) * 4, L = b[a] * 0.3 + b[a + 1] * 0.59 + b[a + 2] * 0.11, n = (Math.random() - 0.5) * 18 - (y % 3 ? 0 : 9); d[q] = (L * 0.72 + b[a] * 0.2) * er + n; d[q + 1] = (L * 0.78 + b[a + 1] * 0.2) * er + n; d[q + 2] = (L * 0.72 + b[a + 2] * 0.2) * er + n; d[q + 3] = 255; }
  x.putImageData(pixel, 0, 0);
}
