// Alsó tálca: a teendő cetlije és a játékos eszközei. Az ikonok a játék saját 3D tárgyairól készült képek.
import * as THREE from 'three';
import { A, aktualis } from '../rendszer/allapot.js';
import { modell } from '../vilag/anyagok.js';
import { SZOBAK } from '../../content/beallitas.js';
import { elem as $ } from './felulet.js';
import { zseblampa } from '../vilag/zseblampa.js';
import { J } from '../jatek.js';
import { panel } from './panelek.js';
const doboz = (w, h, d, c, o = {}) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o }));
const kutyu = (w, h, kep) => { const g = new THREE.Group(), k = doboz(w * 0.9, h * 0.88, 0.004, 0x101418, { emissive: kep, emissiveIntensity: 0.55 }); k.position.z = 0.012; g.add(doboz(w, h, 0.02, 0x2a2e31, { metalness: 0.6 }), k); return g; };
const dosszie = () => { const g = new THREE.Group(), l = doboz(0.2, 0.27, 0.012, 0xe8dfc9); l.position.set(0.012, 0.012, 0); const a = doboz(0.22, 0.29, 0.004, 0x9c2a22), b = a.clone(); a.position.z = -0.01; b.position.z = 0.01; b.rotation.y = -0.22; b.position.x = -0.004; const c = doboz(0.1, 0.05, 0.003, 0xe8dfc9); c.position.set(-0.01, 0.06, 0.02); c.rotation.y = -0.22; g.add(a, l, b, c); return g; };
// Beállítások: kopott sárgaréz fogaskerék, előtte hatszögletű, rágott végű ceruza.
const beallito = () => {
  const g = new THREE.Group(), an = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o }), be = (geo, mat, sz, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); sz.add(o); return o; }, rez = an(0xb98a3e, 0.36, 0.55), sotet = an(0x6a4a1e, 0.55, 0.5);
  const S = new THREE.Shape(), F = 14; for (let i = 0; i < F; i++) for (const [a, r] of [[-0.3, 0.082], [-0.17, 0.1], [0.17, 0.1], [0.3, 0.082]]) { const w = (i + a) / F * Math.PI * 2; S[i || a > -0.3 ? 'lineTo' : 'moveTo'](Math.cos(w) * r, Math.sin(w) * r); } S.closePath(); for (let i = 0; i < 5; i++) { const w = i / 5 * Math.PI * 2, P = new THREE.Path(), b = 0.46; P.absarc(0, 0, 0.066, w - b, w + b, false); P.absarc(0, 0, 0.034, w + b * 0.8, w - b * 0.8, true); S.holes.push(P); } const lyuk = new THREE.Path(); lyuk.absarc(0, 0, 0.0115, 0, 7, false); S.holes.push(lyuk);
  const kerek = new THREE.Group(); be(new THREE.ExtrudeGeometry(S, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2, curveSegments: 16 }), rez, kerek, 0, 0, -0.02); be(new THREE.TorusGeometry(0.073, 0.0022, 8, 60), sotet, kerek, 0, 0, -0.005); be(new THREE.TorusGeometry(0.021, 0.0035, 8, 40), rez, kerek, 0, 0, -0.005); g.add(kerek);
  const c = new THREE.Group(), fa = an(0xd9a869, 0.75), L = 0.15, R = 0.0125, hat = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 6).toNonIndexed(), lakk = an(0x8c1f22, 0.28, 0.1, { flatShading: true }); be(hat(R, R, L), lakk, c); for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2, el = be(new THREE.CylinderGeometry(0.0008, 0.0008, L, 5), an(0xd06a58, 0.4), c, Math.sin(w) * R, 0, Math.cos(w) * R); el.castShadow = false; }
  // hegyezett vég: a lakk ívesen fut ki a fára, a grafit hegye kissé kopott
  be(new THREE.ConeGeometry(R * 0.985, 0.043, 30, 1, true).rotateX(Math.PI), fa, c, 0, -L / 2 - 0.0195, 0); for (let i = 0; i < 6; i++) { const w = (i + 0.5) / 6 * Math.PI * 2, e = be(new THREE.SphereGeometry(0.0062, 14, 10).scale(1, 0.8, 0.28), lakk, c, Math.sin(w) * R * 0.86, -L / 2 + 0.0005, Math.cos(w) * R * 0.86); e.rotation.y = w; } be(new THREE.CylinderGeometry(0.0037, 0.0009, 0.011, 16), an(0x202124, 0.35, 0.4), c, 0, -L / 2 - 0.0345, 0);
  // arany bélyegzés, két rovátkolt gyűrűs hüvely, lekopott radír
  const w0 = Math.PI / 6, ny = an(0xe0b866, 0.35, 0.5); for (const [y, h] of [[0.052, 0.002], [0.047, 0.002], [0.03, 0.022], [0.006, 0.012], [-0.006, 0.005], [-0.014, 0.005]]) { const e = be(new THREE.BoxGeometry(h > 0.004 ? 0.0042 : 0.011, h, 0.0006), ny, c, Math.sin(w0) * R * 0.87, y, Math.cos(w0) * R * 0.87); e.rotation.y = w0; }
  be(new THREE.CylinderGeometry(R * 1.06, R * 1.06, 0.027, 30), rez, c, 0, L / 2 + 0.0115, 0); for (const y of [0.001, 0.0055, 0.018, 0.0225]) be(new THREE.TorusGeometry(R * 1.06, 0.0011, 8, 30).rotateX(Math.PI / 2), ny, c, 0, L / 2 + y, 0); for (let i = 0; i < 20; i++) { const w = i / 20 * Math.PI * 2; be(new THREE.BoxGeometry(0.0012, 0.009, 0.0016), sotet, c, Math.sin(w) * R * 1.06, L / 2 + 0.0118, Math.cos(w) * R * 1.06); }
  be(new THREE.CylinderGeometry(R * 0.97, R, 0.014, 28), an(0xc9736b, 0.9), c, 0, L / 2 + 0.031, 0); const r = be(new THREE.SphereGeometry(R * 0.97, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1), an(0xa95a54, 0.95), c, 0, L / 2 + 0.0378, 0); r.rotation.z = 0.12; c.rotation.z = -0.72; c.position.z = 0.02; g.add(c); return g;
};
const m = (n, r) => () => modell(n, r);
const ESZ = [
  ['jegyzet', 'Jegyzetfüzet', 'J', m('office_notepads', n => /yellow_pad/.test(n)), [0.9, 0.5], () => panel('tablagep', 'jegyzet')],
  ['info', 'Info vonal', 'I', m('telefon'), [0.45, 0.6], () => panel('telefon', 'info')],
  ['dosszie', 'Dosszié', 'Tab', dosszie, [0.12, 0.45], () => panel('tablagep', 'dosszie')],
  ['taska', 'Táska', 'B', m('vintage_suitcase'), [0.25, 0.6], () => panel('taska')],
  ['telefon', 'Üzenetek', 'T', () => kutyu(0.12, 0.24, 0x8fb0b8), [0.15, 0.5], () => panel('telefon')],
  ['lampa', 'Zseblámpa', 'F', () => { const g = new THREE.Group(), l = zseblampa(); l.rotation.z = 0.85; g.add(l); return g; }, [0.45, 0.5], () => J.zseblampa()],
  ['beallitas', 'Beállítások', 'O', beallito, [0.1, -0.12], () => panel('beallitas')]
];
const sav = $('footer', 'talca'), cetli = $('div', 'cetli'), mit = $('p', 'mit'), hol = $('p', 'hol'), l = $('div', 'szerszam'); cetli.append(mit, hol); cetli.setAttribute('role', 'status'); l.setAttribute('role', 'toolbar'); l.setAttribute('aria-label', 'Eszközök'); const alt = $('p', 'altjel', 'Alt: egérmutató az eszközökhöz'); sav.append(cetli, l, alt); document.addEventListener('pointerlockchange', () => alt.classList.toggle('be', !!document.pointerLockElement));
const gombok = {};
for (const [id, nev, bill, , , f] of ESZ) { const b = $('button'); b.append($('canvas'), $('span', '', nev), $('kbd', '', bill)); b.dataset.e = id; b.setAttribute('aria-label', nev); b.title = nev; b.setAttribute('aria-keyshortcuts', bill); b.onclick = () => { b.blur(); f(); }; l.append(b); gombok[id] = b; }
let elozo = '';
export function teendo() {
  if (!J.sz) return; const p = A.vege ? null : aktualis(J.sz.id), t = p ? (p.most || p.cel) : 'A dosszié lezárva.', h = p && SZOBAK[p.szoba] ? (p.szoba === J.sz.id ? 'Itt, ebben a szobában' : SZOBAK[p.szoba]) : '';
  if (t + h !== elozo) { elozo = t + h; mit.textContent = t; hol.textContent = h; cetli.classList.remove('uj'); void cetli.offsetWidth; cetli.classList.add('uj'); }
}
const jelzes = () => { gombok.telefon.classList.toggle('uj', A.uzenet.some(u => !u.en && !u.latta)); gombok.lampa.classList.toggle('eg', !!J.zseb); };
// Az ikonok a betöltés végén, a játék megjelenítőjével készülnek, egyszer.
export function talcaBe(R) {
  document.body.append(sav); const ek = document.querySelector('.eszkozok'); new ResizeObserver(() => { document.documentElement.style.setProperty('--esz', ek.offsetHeight + 'px'); }).observe(ek);
  const N = 144, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), px = new Uint8Array(N * N * 4), s = new THREE.Scene(), k = new THREE.PerspectiveCamera(24, 1, 0.01, 20), f = new THREE.DirectionalLight(0xffe6c4, 4.2), f2 = new THREE.DirectionalLight(0x9db8e0, 1.5); f.position.set(-1, 1.6, 1.8); f2.position.set(1.5, 0.2, 0.6); s.add(f, f2, new THREE.HemisphereLight(0xfff1dd, 0x5a4634, 1.6));
  const regi = R.getClearColor(new THREE.Color()), ra = R.getClearAlpha(); R.setClearColor(0, 0);
  for (const [id, , , mi, [rx, ry]] of ESZ) {
    let o; try { o = mi(); } catch { continue; } const g = new THREE.Group(); g.add(o); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()); o.position.sub(c); g.rotation.set(rx, ry, 0); s.add(g); g.updateMatrixWorld(true); const m2 = new THREE.Box3().setFromObject(g, true).getSize(new THREE.Vector3()), r = Math.max(m2.x, m2.y); k.position.set(0, 0, r / 2 / Math.tan(0.2094) * 1.06 + m2.z / 2); k.lookAt(0, 0, 0);
    R.setRenderTarget(rt); R.clear(); R.render(s, k); R.readRenderTargetPixels(rt, 0, 0, N, N, px); s.remove(g);
    const v = gombok[id].firstChild; v.width = v.height = N; const q = v.getContext('2d'), im = q.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = ((N - 1 - y) * N + x) * 4, j = (y * N + x) * 4, a = px[i + 3] / 255; for (let c = 0; c < 3; c++) im.data[j + c] = a ? 255 * Math.min(1, px[i + c] / 255 / a) ** (1 / 2.2) : 0; im.data[j + 3] = px[i + 3]; } q.putImageData(im, 0, 0);
  }
  R.setRenderTarget(null); R.setClearColor(regi, ra); rt.dispose(); setInterval(() => { if (!document.body.classList.contains('cimen')) { teendo(); jelzes(); } }, 400);
}
