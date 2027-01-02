// Közös fogások a rejtvényekhez.
import { VASTAG, hatlap } from '../vilag/hirdetotabla.js';
import * as THREE from 'three';
import { J, kezel, kozel, kozelVege, kozelVegeHa, kozelben, vizsgal, animal, hely, varj } from '../jatek.js';
import { A, jel, van, megoldott, felvesz, letesz, nalam, selejtbe, T, kuld, erint, fajl, figyel, kesobbi } from '../rendszer/allapot.js';
import { ellenoriz } from '../rendszer/szerver.js';
import { zaj, beszed } from '../rendszer/hang.js';
import { valaszt, szol } from '../ui/felulet.js';
import { M, szines } from '../vilag/anyagok.js';
import { targy, tabla, kiir, keret, lapAnyag, targyKeres } from '../vilag/butor.js';
import { dobozGeo } from '../vilag/epit.js';
import { feliratTex, papir, BETU, vaszonTex, iratMesh, iratTextura, lapGeo, tordel } from '../vilag/irat.js';
import { arnyekFriss, kamera } from '../vilag/megjelenites.js';
import { epulet, ajtok } from '../vilag/epulet.js';
export { THREE, J, kezel, kozel, kozelVege, kozelVegeHa, kozelben, vizsgal, animal, hely, varj, A, jel, van, megoldott, felvesz, letesz, nalam, selejtbe, T, kuld, erint, fajl, figyel, kesobbi, ellenoriz, zaj, beszed, valaszt, szol, M, szines, targy, tabla, kiir, keret, lapAnyag, targyKeres, dobozGeo, feliratTex, papir, BETU, vaszonTex, iratMesh, iratTextura, lapGeo, tordel, arnyekFriss, kamera, epulet, ajtok };
export const PI = Math.PI;
export const resz = (o, k) => { o.userData.k = k; return o; };
export const T3 = (s, szulo) => (m, g, x, y, z, o = {}) => s.test(m, g, x, y, z, { ...o, szulo });
export const siman = (o, cel, ms = 350) => { const a = o.position.clone(), b = new THREE.Vector3(...cel); return animal(ms, t => o.position.lerpVectors(a, b, t)); };
// A válasz a szerverre megy; hiba esetén a világ nem mozdul, csak a játékos hallja a gondolatát.
export async function bekuld(id, v, rossz) { const r = await ellenoriz(id, v); if (!r.ok && !r.resz && !r.mar) szol(r.hiba ? 'Nem érem el a kiadó szerverét. A mentésed megvan, próbáld újra.' : rossz || 'Ez így nem áll össze.'); return r; }
export const ceruza = async (mit, piros, kek = 'Kékkel kérdésesnek jelölöm') => ['piros', 'kek', null][await valaszt(mit, [piros, kek, 'Még gondolkodom'])];
export function kekJel(szoba) { A.kek++; (A.kekSzoba ||= []).push(szoba); }
export const irat = (s, nev, x, y, z, o = {}) => { const g = iratMesh(nev, o.mag, true); g.position.set(x, s.y + y, z); g.rotation.set(o.rx ?? -PI / 2, 0, o.rz || 0, 'YXZ'); if (o.ry) g.rotation.y = o.ry; s.g.add(g); if (o.rx === 0) { // falra való lap: kis parafatáblára tűzve
  const fal = o.ry ? (Math.abs(o.ry) > 3 ? 2 : Math.sign(o.ry)) : 0, b = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()); hatlap(s, (fal % 2 ? b.z : b.x) + 0.05, b.y + 0.05, fal % 2 ? (fal > 0 ? s.x0 : s.x1) : x, y, fal % 2 ? z : fal ? s.z1 : s.z0, fal, 0.018); s.falhoz(g, VASTAG + 0.002); } return targy(s, g, 'irat:' + nev, o.nev || 'Irat', 'hasznal', o.t); };
// Késői irat helye: a tartalom csak a szervertől érkezik meg, addig a felület üres.
export function kesoi(epit) { const f = () => { try { epit(); return true; } catch { return false; } }; return f; }
// Mechanikus összeadógép számbillentyűkkel
export function szamologep(s, x, y, z, ry, id, rejtely, cb) {
  const g = s.csop(x, y, z, { ry }), t = T3(s, g); t(szines(M.muanyag, 0x5b6a5a), dobozGeo(0.24, 0.07, 0.28, 0.02), 0, 0.035, 0); t(szines(M.muanyag, 0x5b6a5a), dobozGeo(0.24, 0.07, 0.1, 0.02), 0, 0.09, -0.09, { rx: -0.3 }); let e = '';
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const tx = vaszonTex(c), rajz = () => { const q = c.getContext('2d'); q.fillStyle = '#e9e2cd'; q.fillRect(0, 0, 512, 96); q.fillStyle = '#231c14'; q.font = `700 66px ${BETU.gep}`; q.textAlign = 'right'; q.fillText((e || '0').replace(/\B(?=(\d{3})+$)/g, ' '), 496, 70); tx.needsUpdate = true; }; rajz();
  t(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }), new THREE.PlaneGeometry(0.17, 0.032), 0, 0.118, -0.0335, { rx: -0.95, uv: 1 });
  const gomb = (f, px, pz, w, fn, szin) => { const k = new THREE.Group(); k.position.set(px, 0.074, pz); g.add(k); const tt = T3(s, k); tt(szines(M.bakelit, szin), dobozGeo(w, 0.02, 0.03, 0.005), 0, 0.006, 0); const l = tabla(s, w * 0.8, 0.024, 0, 0.0168, 0, 0, (q, W, H) => { q.fillStyle = '#efe8d8'; q.textAlign = 'center'; q.font = `700 ${H * 0.95}px ${BETU.ui}`; q.fillText(f, W / 2, H * 0.84); }, { rx: -PI / 2, atl: 1, szulo: k }); l.position.y = 0.0168; return resz(k, { nev: f, kattint: () => { zaj('gomb', null, 0); zaj('kattan', hely(k)); k.position.y = 0.068; setTimeout(() => { k.position.y = 0.074; }, 90); fn(); } }); };
  const l = '789456123'.split('').map((n, i) => gomb(n, -0.07 + (i % 3) * 0.045, -0.02 + (i / 3 | 0) * 0.036, 0.036, () => { if (e.length < 9) e += n; rajz(); }, 0x1a1715)); l.push(gomb('0', -0.0475, 0.088, 0.081, () => { if (e && e.length < 9) e += '0'; rajz(); }, 0x1a1715), gomb('C', 0.02, 0.088, 0.036, () => { e = ''; rajz(); }, 0x6d1f1a), gomb('=', 0.08, 0.034, 0.045, async () => { if (e) cb(+e); }, 0x6d5a1f));
  targy(s, g, id, 'Összeadógép', 'hasznal', { rejtely }); const m = () => { const p = g.localToWorld(new THREE.Vector3(0, 0.55, 0.32)); const q = g.localToWorld(new THREE.Vector3(0, 0.05, 0)); return [p.toArray(), q.toArray()]; };
  return { g, nyit: (nev = 'Összeadógép') => { const [cam, cel] = m(); kozel({ cam, cel, fov: 40, reszek: l, nev, rejtely }); } };
}
export const kf = kod => kesobbi.fajlok.find(f => f.kod === kod);
export const kfNez = (kod, o) => { const f = kf(kod); return f && J.iratNez(f.f, o); };
// Felirat, amelynek szövege csak később érkezik meg
export const irja = (m, w, h, rajz) => { m.material.map?.dispose(); m.material.map = feliratTex(w, h, rajz); m.material.color.set(0xffffff); m.material.needsUpdate = true; };
export const lapMesh = (rajz, w = 0.21, h = 0.297, pw = 1024) => { const g = new THREE.Group(); g.add(new THREE.Mesh(lapGeo(w, h, 0.008), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, map: feliratTex(pw, Math.round(pw * h / w), rajz) }))); return g; };
export const sorok = (szoveg, meret = 40, betu = BETU.konyv, szin = '#ece4d0') => (x, W, H) => { papir(x, W, H, szin, szoveg.length); x.fillStyle = '#231c16'; x.font = `${meret}px ${betu}`; let y = 120; for (const s of tordel(x, szoveg, W - 160)) { x.fillText(s, 80, y); y += meret * 1.45; } };
