// Visszatérő berendezési tárgyak. Mind letört élű, használt, és mindnek van belseje vagy felirata.
import * as THREE from 'three';
import { M, szines } from './anyagok.js';
import { egyben, meretUV, dobozGeo } from './epit.js';
import { feliratTex, papir, BETU, tordel } from './irat.js';
import { HANGULATI } from '../../content/fajlok.js';
export const targyak = []; // minden használható tárgy: {o, id, nev, tip, sz}
export function targy(sz, o, id, nev, tip = 'hasznal', tobb = {}) { const t = { o, id, nev, tip, sz, ...tobb }; o.userData.targy = t; targyak.push(t); return o; }
export const targyKeres = id => targyak.find(t => t.id === id);

const CIMEK = 'A csend ára|Vasárnapi levesek|A kék ház|Versek hajnalra|Budapest esőben|Az utolsó villamos|Kövek és kenyerek|Magyar helyesírás|Nyomdászok kézikönyve|A folyó túloldala|Téli kikötő|Szavak szótára|Az elveszett kalap|Három kabát|A pék lánya|Hosszú november|Falusi doktor|Üvegváros|Napló, 1956|A hetedik szék|Levelek Bécsből|Kis növényhatározó|Betűk és emberek|Lassú víz|A kulcsmásoló|Szélcsend|Alma a hóban|Régi pesti udvarok|Egy hangya éve|Az őrszó|Kétkezi mesterek|Harangok könyve|Tinta és só|Zongora nélkül|A néma karmester|Madarak órája|Könyvkötők|Mai magyar próza|Esti iskola|A vasutas fia|Porcelán|Száz levonat|Hajnali piac|Ködös reggelek|Tanulmányok|Egyetemes lexikon I.|Egyetemes lexikon II.|Egyetemes lexikon III.|Rövid történetek|Az asztalos|Papírhajó|Messzi rokonok|A hídőr|Fehér asztal|Mindennapi szavak|Négy évszak|Ólombetűk|A tükör háta|Csendes utca|Nyári zápor|Déli pályaudvar|A korrektor|Jegyzetek|Sakkozók'.split('|');
let kmat; const SZ = 64;
export function konyvAnyag() {
  if (kmat) return kmat; const szin = ['#5a1a1d', '#24352c', '#1f2a3f', '#6b4a22', '#2b2723', '#7a6a4b', '#40232c', '#30424a', '#8a7a5c', '#4d2c18'];
  const t = feliratTex(2048, 1024, (x, w, h) => { CIMEK.forEach((c, i) => { const X = i % 32 * 64, Y = (i / 32 | 0) * 512; x.fillStyle = szin[(i * 7 + (i >> 3)) % szin.length]; x.fillRect(X, Y, 64, 512); const g = x.createLinearGradient(X, 0, X + 64, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(0.3, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = g; x.fillRect(X, Y, 64, 512); x.fillStyle = 'rgba(205,170,95,.85)'; for (const y of [30, 38, 440, 448]) x.fillRect(X + 6, Y + y, 52, 2); x.save(); x.translate(X + 41, Y + 420); x.rotate(-Math.PI / 2); x.font = `600 ${c.length > 19 ? 26 : 32}px "EB Garamond"`; x.fillStyle = '#dcc083'; x.fillText(c, 0, 0, 370); x.restore(); x.font = '18px "EB Garamond"'; x.fillStyle = '#dcc083'; x.fillText('ŐRSZÓ', X + 8, Y + 484, 48); }); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(230,210,180,${Math.random() * 0.09})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 14); } });
  kmat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.72 }); kmat.userData.m = 1; kmat.name = 'konyvek'; return kmat;
}
// Könyvsor: x mentén, gerinc a +z oldalon
function konyvsor_(s, x0, x1, y, z, ry = 0, kozep = null, mag = 0.275) {
  const r = s.rnd, m = konyvAnyag(); let x = x0; const c = kozep || [0, 0];
  while (x < x1 - 0.02) {
    if (r() < 0.05) { x += 0.03 + r() * 0.08; continue; } const w = 0.016 + r() * 0.034, h = 0.19 + r() * (mag - 0.19), d = 0.13 + r() * 0.04, dol = r() < 0.06 ? 0.12 : (r() - 0.5) * 0.012, i = r() * SZ | 0; if (x + w > x1) break;
    const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, X = i % 32 / 32, Y = 1 - ((i / 32 | 0) + 1) / 2; for (let k = 0; k < 24; k++) { const f = k >> 2; if (f === 4) u.setXY(k, X + 0.002 + u.getX(k) * 0.027, Y + u.getY(k) * 0.5); else if (f === 2 || f === 3 || f === 5) u.setXY(k, X + 0.03, Y + 0.25); else u.setXY(k, X + 0.001, Y + 0.2 + u.getY(k) * 0.1); }
    g.rotateZ(dol); g.translate(x + w / 2, h / 2, r() * 0.014); g.rotateY(ry); s.geo(m, g, c[0], y, c[1] + (ry ? 0 : z)); x += w + 0.001;
  }
}
function konyvkupac_(s, x, y, z, n, ry = 0) { const r = s.rnd, m = konyvAnyag(); let h = 0; for (let k = 0; k < n; k++) { const v = 0.018 + r() * 0.03, i = r() * SZ | 0, w = 0.2 + r() * 0.05, d = 0.14 + r() * 0.03, g = new THREE.BoxGeometry(w, v, d), u = g.attributes.uv, X = i % 32 / 32, Y = 1 - ((i / 32 | 0) + 1) / 2; for (let q = 0; q < 24; q++) { const f = q >> 2; if (f === 4) { const a = u.getX(q), b = u.getY(q); u.setXY(q, X + 0.002 + (1 - b) * 0.027, Y + a * 0.5); } else u.setXY(q, X + 0.03, Y + 0.25); } g.rotateY(ry + (r() - 0.5) * 0.5); s.geo(m, g, x, y + h + v / 2, z); h += v; } return h; }
let lapAnyagok; // kézirat- és levonatoldalak valódi mondatokkal
const MOND = 'A lépcsőházban valaki elejtett egy kulcsot, és nem hajolt le érte. A vonat tíz percet késett, de senki nem nézett az órára. Az asztalon ott maradt a kenyér, a kés és egy fél mondat. Reggelre elállt az eső, csak az eresz beszélt tovább. A postás megállt a kapunál, mintha ő várna levelet. Pataki a cipőjét nézte, nem az embereket. A tinta megszáradt, mielőtt a név véget ért volna. Az udvaron egyetlen ablak világított, és az sem nekünk. Azt mondta, holnap elmondja, és ezzel el is mondta. A gép ritmusa olyan volt, mint egy türelmes szív.';
export function lapAnyag(i) {
  lapAnyagok ||= Array.from({ length: 6 }, (_, k) => new THREE.MeshStandardMaterial({ roughness: 0.92, map: feliratTex(512, 724, (x, w, h) => { papir(x, w, h, ['#e6dcc3', '#ece6d6', '#ddd0b2'][k % 3], k + 3); x.fillStyle = '#29221b'; x.font = `${k % 2 ? 17 : 19}px ${k % 2 ? BETU.gep : BETU.konyv}`; const mo = MOND.split('. '); let y = 70; for (const s of tordel(x, [...mo.slice(k), ...mo.slice(0, k), ...mo.slice(k)].join('. '), w - 110)) { if (y > h - 70) break; x.fillText(s, 55, y); y += 27; } x.fillText(String(31 + k * 17), w / 2 - 10, h - 32); if (k % 3 === 1) { x.strokeStyle = 'rgba(170,20,20,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(80, 176); x.lineTo(300, 172); x.stroke(); x.font = `24px ${BETU.klara}`; x.fillStyle = 'rgba(170,20,20,.9)'; x.fillText('ism.', w - 58, 200); } }) }));
  const m = lapAnyagok[i % 6]; m.name = 'lap' + i % 6; m.userData.m = 1; return m;
}
function lapok_(s, x, y, z, n, sz = 0.1) { for (let i = 0; i < n; i++) { const r = s.rnd, g = new THREE.PlaneGeometry(0.21, 0.297).rotateX(-Math.PI / 2).rotateY(r() * 1.2 - 0.6); s.geo(lapAnyag(r() * 6 | 0), g, x + (r() - 0.5) * sz, y + 0.0015 + i * 0.0007, z + (r() - 0.5) * sz); } }
function kezirathalom_(s, x, y, z, h, ry = 0) { let a = 0; const r = s.rnd; while (a < h) { const v = 0.012 + r() * 0.035, o = ry + (r() - 0.5) * 0.35; s.doboz(M.papir, 0.21, v, 0.297, x + (r() - 0.5) * 0.02, y + a, z + (r() - 0.5) * 0.02, { ry: o, r: 0.001 }); a += v; if (r() < 0.25) { s.doboz(M.karton, 0.235, 0.004, 0.32, x, y + a, z, { ry: o, r: 0.0008 }); a += 0.004; } } const g = new THREE.PlaneGeometry(0.21, 0.297).rotateX(-Math.PI / 2).rotateY(ry); s.geo(lapAnyag(r() * 6 | 0), g, x, y + a + 0.0015, z); return a; }
function bankarlampa_(s, x, y, z, ry = 0, o = {}) {
  const a = { ry }, c = Math.cos(ry), n = Math.sin(ry); s.forgas(M.rez, [[0, 0], [0.085, 0], [0.09, 0.008], [0.08, 0.02], [0.03, 0.03], [0.012, 0.05]], x, y, z); s.henger(M.rez, 0.008, 0.009, 0.37, x, y + 0.03, z); s.forgas(M.rez, [[0.008, 0], [0.016, 0.012], [0.008, 0.024]], x, y + 0.18, z);
  const g = new THREE.CylinderGeometry(0.075, 0.075, 0.26, 24, 1, true, Math.PI / 2 - 1.5, 3.0).rotateZ(Math.PI / 2); g.rotateY(ry); s.geo(M.zoldernyo, g, x, y + 0.33, z); s.doboz(M.rez, 0.27, 0.012, 0.012, x, y + 0.395, z, a); s.henger(M.lampafeny, 0.016, 0.016, 0.17, x, y + 0.33 - 0.085, z, { rz: Math.PI / 2, ry });
  for (const k of [-1, 1]) s.henger(M.rez, 0.076, 0.076, 0.004, x + k * 0.131 * c, y + 0.328, z - k * 0.131 * n, { rz: Math.PI / 2, ry }); s.cso(M.rez, [[x + 0.07 * c, y + 0.32, z - 0.07 * n], [x + 0.072 * c, y + 0.2, z - 0.07 * n]], 0.0016);
  return s.lampa(x, y + 0.27, z, 0xffbd78, o.ero ?? 5, o.tav ?? 5.5, { arny: o.arny, cel: [x, y - 1, z + 0.001], szog: 1.3, puha: 0.9, suly: o.arny ? 3 : 1 });
}
export function telefon(s, x, y, z, ry = 0, id) {
  const g = s.csop(x, y, z, { ry }), m = s.modell('telefon', 0, 0, 0, -Math.PI / 2, { mag: 0.155 }); m.position.y -= s.y; g.add(m); if (id) targy(s, g, id, 'Házi telefon'); return g;
}
// Szemetesvödör fedél nélkül: a letöltött készletből csak az ép darab kell.
export const kuka = (s, x, z, ry, mag = 0.4, o = {}) => s.modell('metal_trash_can', x, o.y || 0, z, ry, { mag, res: n => /^metal_trash_can(_handle_\w+)?$/.test(n), u: o.u && [o.u, o.u] });
const osztas = {};
// Fiókos szekrény, minden fiókja húzható. A fiókokban a szoba hangulati iratai vannak.
function fiokos_(s, id, x, y, z, w, h, d, n, ry = 0, mat = M.dio, o = {}) {
  s.doboz(mat, w, h, d, x, y, z, { ry, r: 0.008 }); const f = o.oszlop || 1, fw = (w - 0.03) / f, fh = (h - 0.05) / n, c = Math.cos(ry), si = Math.sin(ry); osztas[s.id] ||= HANGULATI.filter(q => q.h === s.id).map(q => q.f);
  if (o.u !== 0) s.utkozo(x, z, Math.abs(w * c) + Math.abs(d * si), Math.abs(w * si) + Math.abs(d * c), y, y + h);
  for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) {
    const lx = -w / 2 + 0.015 + fw * (j + 0.5), ly = 0.025 + fh * (i + 0.5), g = s.csop(x + lx * c + (d / 2 + 0.006) * si, y + ly, z - lx * si + (d / 2 + 0.006) * c, { ry }); const t = (m, ge, a, b, e, q = {}) => s.test(m, ge, a, b, e, { ...q, szulo: g });
    t(mat, dobozGeo(fw - 0.012, fh - 0.012, 0.02, 0.005), 0, 0, 0); t(M.rezkopott, dobozGeo(0.07, 0.028, 0.004), 0, fh * 0.12, 0.012); t(M.rezkopott, new THREE.TorusGeometry(0.02, 0.0035, 6, 16, Math.PI), 0, -fh * 0.12, 0.013, { rz: Math.PI, rx: 0.3 });
    const m2 = d * 0.8; t(M.tolgy, new THREE.BoxGeometry(fw - 0.03, 0.006, m2), 0, -fh / 2 + 0.014, -m2 / 2); for (const q of [-1, 1]) t(M.tolgy, new THREE.BoxGeometry(0.006, fh * 0.6, m2), q * (fw / 2 - 0.016), -fh * 0.15, -m2 / 2);
    const lista = osztas[s.id].splice(0, 1); const lp = t(lapAnyag(i + j * 3), new THREE.PlaneGeometry(Math.min(0.2, fw * 0.7), Math.min(0.26, m2 * 0.7)).rotateX(-Math.PI / 2), 0, -fh / 2 + 0.03, -m2 * 0.45, { ry: 0.1, uv: 1 }); lp.castShadow = false; if (i % 2) t(M.karton, dobozGeo(Math.min(0.15, fw * 0.5), 0.02, 0.1), 0, -fh / 2 + 0.028, -m2 * 0.8, { ry: 0.3 });
    if (lista[0]) targy(s, lp, 'irat:' + lista[0], 'Irat', 'felvesz', { fiokban: g });
    targy(s, g.children[0], `fiok:${id}:${j}${i}`, 'Fiók', 'hasznal', { fiok: { g, v: new THREE.Vector3(si, 0, c), hossz: m2 * 0.72, alap: g.position.clone(), nyitva: 0, cel: 0 } }); g.userData.mozog = 1;
  }
}
export function tabla(s, w, h, x, y, z, ry, rajz, o = {}) { const p = Math.min(1400, Math.round(w * 2000)), m = new THREE.MeshStandardMaterial({ map: feliratTex(p, Math.round(p * h / w), rajz), roughness: o.rough ?? 0.8, metalness: o.metal || 0, transparent: !!o.atl, alphaTest: o.atl ? 0.02 : 0, depthWrite: !o.atl, polygonOffset: !!o.atl, polygonOffsetFactor: -2 }), a = s.test(m, new THREE.PlaneGeometry(w, h), x, y, z, { ry: o.ry ?? ry, rx: o.rx, uv: 1, szulo: o.szulo }); a.castShadow = false; if (o.lap !== 0) a.userData.lap = 'tábla'; if (!o.szulo && !o.rx && o.fal !== 0 && Math.min(x - s.x0, s.x1 - x, z - s.z0, s.z1 - z) < 0.06) s.falhoz(a, 0.003); return a; }
export const kiir = (sz, o = {}) => (x, w, h) => { if (o.hatter !== null) papir(x, w, h, o.hatter || '#e6dcc3', sz.length); x.fillStyle = o.szin || '#201a15'; x.textAlign = 'center'; const so = sz.split('\n'), be = p => { x.font = `${o.vastag || 700} ${p}px ${o.betu || BETU.konyv}`; }; be(100); const m = Math.min(w * 88 / Math.max(...so.map(t => x.measureText(t).width)), h * (so.length > 1 ? 0.86 : 0.74) / (so.length > 1 ? so.length * 1.25 : 1), h * 0.6); be(m); x.strokeStyle = x.fillStyle; x.lineWidth = m * 0.035; x.lineJoin = 'round'; so.forEach((t, i) => { const a = [t, w / 2, h / 2 + m * 0.35 + (i - (so.length - 1) / 2) * m * 1.25, w * 0.92]; x.fillText(...a); x.strokeText(...a); }); };
export function keret(s, w, h, x, y, z, ry, tex, mat = M.dio) { const g = s.csop(x, y, z, { ry }), t = (a, b, c, d) => s.test(mat, dobozGeo(a, b, 0.022, 0.006), c, d, 0.011, { szulo: g }); t(w + 0.06, 0.03, 0, h / 2 + 0.015); t(w + 0.06, 0.03, 0, -h / 2 - 0.015); t(0.03, h, -w / 2 - 0.015, 0); t(0.03, h, w / 2 + 0.015, 0); const k = s.test(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, color: tex ? 0xffffff : 0x999080 }), new THREE.PlaneGeometry(w, h), 0, 0, 0.006, { szulo: g, uv: 1 }); const u = s.test(M.uveg, new THREE.PlaneGeometry(w, h), 0, 0, 0.016, { szulo: g }); u.castShadow = false; g.userData.kep = k; k.userData.lap = 'bekeretezett kép'; if (!s.falonKivul) s.falhoz(g); return g; }
const [konyvsor, konyvkupac, lapok, kezirathalom, bankarlampa, fiokos] = [konyvsor_, konyvkupac_, lapok_, kezirathalom_, bankarlampa_, fiokos_].map(egyben);
export { konyvsor, konyvkupac, lapok, kezirathalom, bankarlampa, fiokos };
