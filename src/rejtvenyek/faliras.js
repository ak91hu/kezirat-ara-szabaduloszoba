// V. írásai: friss kréta és ceruza a falakon, mindig ott, ahol a játékos épp járni fog.
import { A, figyel, megoldott, faliras, ment } from '../rendszer/allapot.js';
import { M } from '../vilag/anyagok.js';
import { targy } from '../vilag/butor.js';
import { feliratTex, BETU } from '../vilag/irat.js';
import { szol } from '../ui/felulet.js';
import { kezel, J } from '../jatek.js';
import * as THREE from 'three';
const HOL = { makett: ['lepcso', 1.4, 0.3, 4.212, 1.5, 3.2, Math.PI / 2], 'lehetetlen-riasztas': ['lepcso', 0.9, 0.35, 4.212, 5.55, 1.72 + 0.35, Math.PI / 2], 'huszonnegy-lap': ['kezirattar', 1.5, 0.3, 3.985, 1.75, 2.85, -Math.PI / 2], 'kezi-szedes': ['kezirattar', 1.5, 0.3, 2.55, 1.75, 4.985, Math.PI], 'levagott-harmadik': ['nyomda', 1.3, 0.3, 5.2, 1.7, -12.985, 0], 'kinek-a-mondata': ['szerkesztoseg', 1.0, 0.3, 2.2, 1.9, 0.015, 0] }; const o = {}; let E;
export const falirasok = {
  epit(e) { E = e; for (const [k, [sz, w, h, x, y, z, r]] of Object.entries(HOL)) { const s = e.sz[sz], m = s.test(new THREE.MeshStandardMaterial({ transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), new THREE.PlaneGeometry(w, h), x, y, z, { ry: r, uv: 1 }); m.visible = false; m.castShadow = false; o[k] = targy(s, m, 'fal:' + k, 'Krétaírás', 'hasznal', { tav: 3 }); } },
  indul() {
    const ki = k => { const t = faliras(k), m = o[k]; if (!t || m.visible) return; m.material.map = feliratTex(1200, Math.round(1200 * HOL[k][2] / HOL[k][1]), (x, W, H) => { x.clearRect(0, 0, W, H); let p = H * 0.6; x.font = `700 ${p}px ${BETU.lilla}`; while (x.measureText(t).width > W - 60) { p *= 0.94; x.font = `700 ${p}px ${BETU.lilla}`; } x.fillStyle = 'rgba(240,236,222,.9)'; x.fillText(t, 30, H * 0.68); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`; x.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1 + Math.random() * 2); } }); m.material.needsUpdate = true; m.visible = true; if (!A.faliras.includes(t)) { A.faliras.push(t); ment(); } kezel('fal:' + k, async () => { szol(`Friss krétaírás: „${t}”`); if (/l/.test(t)) J.pauszol?.(t); }); };
    for (const k in HOL) if (megoldott(k)) ki(k); figyel('megoldva', k => { if (HOL[k]) ki(k); });
  }
};
