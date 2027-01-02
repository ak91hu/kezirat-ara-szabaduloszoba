// A játék magja: mozgás, célzás, közelnézet, tárgyvizsgálat. Végig a játékos szeméből.
import * as THREE from 'three';
import { A, ment, jel, van, kuld, erint, felvesz, fajl, nalam } from './rendszer/allapot.js';
import * as H from './rendszer/hang.js';
import * as G from './vilag/megjelenites.js';
import { epulet, talaj, ajtok } from './vilag/epulet.js';
import { esoIdo } from './vilag/idojaras.js';
import { R0, VAST, ajtoLep, akadalyok, egySzint, kilincsLep, lap, lapok, lapUtban, pontTav, szog } from './vilag/ajtolap.js';
import { targyak } from './vilag/butor.js';
import { iratMesh, kepes, kepKesz, simaSzoveg } from './vilag/irat.js';
import { kez } from './vilag/kezek.js';
import { lampaAllas, lampaLep } from './vilag/zseblampa.js';
import { fizikaLep, kivesz, betesz, tamasz } from './vilag/fizika.js';
import * as U from './ui/felulet.js';
const V = THREE.Vector3, sima = t => t * t * (3 - 2 * t), kozt = THREE.MathUtils.clamp;
export const J = { mod: 'cim', sz: null, zseb: false, ido: 0, orak: [], lathato: [], emberek: [] };
const p = new V(0, 0, 6), seb = new V(), gomb = {}; let yaw = 0, pitch = 0, szem = 1.65, dolt = 0, lepes = 0, zar = false, huzva = null, guggol = false, fut = false, lx = 0, ly = 0;
const kezelok = {}; export const kezel = (id, f) => { kezelok[id] = f; };
const anim = new Set();
export const animal = (ms, f) => new Promise(r => { const a = { t: 0, ms: J.gyors ? 1 : ms, f, r }; anim.add(a); });
export const varj = ms => animal(ms, () => {});
export const hely = o => { const v = new V(); o.getWorldPosition(v); return [v.x, v.y, v.z]; };
export const jatekosHely = () => ({ p, yaw, pitch, szem });

export function hova(szoba, x, z, ny = 0, y) { const s = epulet().sz[szoba]; p.set(x, y ?? s.y, z); p.y = talaj(s, x, z, p.y); yaw = ny; pitch = 0; szobaBe(s); G.arnyekFriss(); }
// Mi szól folyamatosan az egyes szobákban.
const HATTEREK = {
  porta: { csarnok: 0.2, eso: 0.3, varos: 0.1, ora: 0.2 }, lepcso: { csarnok: 0.24, eso: 0.18, varos: 0.08 }, folyoso: { csarnok: 0.16, neon: 0.05, zug: 0.08, csovek: 0.1, eso: 0.05 }, nyomda: { zug: 0.16, pince: 0.12, neon: 0.04, eso: 0.08 }, oltozo: { pince: 0.18, csovek: 0.14 }, sotetkamra: { pince: 0.16, csovek: 0.16 },
  szerkesztoseg: { iroda: 0.24, eso: 0.26, varos: 0.1 }, hangszoba: { studio: 0.24, zug: 0.05 }, targyalo: { eso: 0.2, varos: 0.14, csovek: 0.08, ora: 0.1 }, iroda: { eso: 0.26, varos: 0.12, csovek: 0.07, ora: 0.16 }, kezirattar: { pince: 0.22, zug: 0.16, neon: 0.04 }, alagut: { pince: 0.3, zug: 0.14 }, kazanhaz: { kazan: 0.3, zug: 0.12, neon: 0.03 },
  emelet: { csarnok: 0.14, csovek: 0.14, eso: 0.1 }, ertekesites: { iroda: 0.24, eso: 0.22, varos: 0.1, ora: 0.12 }, grafika: { iroda: 0.26, eso: 0.22, varos: 0.1 }, teakonyha: { huto: 0.2, csovek: 0.1, eso: 0.14 }, olvasoszoba: { eso: 0.2, varos: 0.08, szel: 0.12, ora: 0.1 }, ruhatar: { eso: 0.22, csarnok: 0.12, varos: 0.1 }, konyvkoteszet: { eso: 0.2, varos: 0.1, csovek: 0.1, ora: 0.12 },
  noimosdo: { csempe: 0.24, csovek: 0.1 }, ferfimosdo: { csempe: 0.24, csovek: 0.1 }, vendegnoi: { csempe: 0.24, csovek: 0.1, neon: 0.03 }, vendegferfi: { csempe: 0.24, csovek: 0.1, neon: 0.03 }, emeletimosdo: { csempe: 0.24, csovek: 0.1 }, pincemosdo: { csempe: 0.2, csovek: 0.12, kazan: 0.08 }, dolgozoi: { csarnok: 0.14, neon: 0.05, csovek: 0.1, zug: 0.06 }
};
// A lépés hangja a padlótól függ; a ház lakóié is.
const PADLO = { szerkesztoseg: 'fa', iroda: 'fa', hangszoba: 'fa', porta: 'ko', lepcso: 'ko', noimosdo: 'csempe', ferfimosdo: 'csempe', teakonyha: 'csempe', olvasoszoba: 'fa', emelet: 'szonyeg', ertekesites: 'fa', grafika: 'fa', ruhatar: 'ko', vendegnoi: 'csempe', vendegferfi: 'csempe', targyalo: 'fa', konyvkoteszet: 'fa', emeletimosdo: 'csempe', pincemosdo: 'csempe', dolgozoi: 'beton' };
export const lepesHang = id => 'lepes_' + (PADLO[id] || 'beton');
function szobaBe(s) {
  if (J.sz === s) return; J.sz = s; if (!J.vak) G.kornyezetBe(s); jel('be:' + s.id); kuld('szoba', s.id);
  H.terem({ hangszoba: 'szaraz', szerkesztoseg: 'kozepes', iroda: 'kozepes', sotetkamra: 'szaraz', emelet: 'kozepes', ertekesites: 'szaraz', grafika: 'szaraz', olvasoszoba: 'szaraz', ruhatar: 'szaraz', targyalo: 'kozepes', konyvkoteszet: 'kozepes' }[s.id] || 'visszhangos');
H.hatter(HATTEREK[s.id] || { pince: 0.2 });
}
export function lathato() {
  const e = epulet(), l = new Set([J.sz]); for (let k = 0; k < 2; k++) for (const s of [...l]) for (const d of ajtok) if ((d.nyit > 0.01 || d.atlatszo) && (d.a === s.id || d.b === s.id)) l.add(e.sz[d.a === s.id ? d.b : d.a]);
  J.lathato = [...l]; for (const s of Object.values(e.sz)) s.g.visible = l.has(s); for (const d of ajtok) d.g.visible = l.has(e.sz[d.a]) || l.has(e.sz[d.b]); for (const s of l) if (!s.env) J.szobaFeny?.(s);
}
const utkozik = (x, z) => { for (const s of J.lathato) for (const u of s.utk) if (utk1(u, x, z)) return u; for (const d of ajtok) if (d.nyit === 0 && d.g.visible && utk1(d.utk, x, z)) return d.utk; return null; };
function utk1(u, x, z) { if (u.ki || u.y1 < p.y + 0.22 || u.y0 > p.y + (guggol ? 1.0 : 1.7)) return false; const dx = x - kozt(x, u.x0, u.x1), dz = z - kozt(z, u.z0, u.z1); return dx * dx + dz * dz < R0 * R0; }
// Élő szereplőbe nem lehet belesétálni, elhúzódni tőle mindig szabad.
const emberUtban = (x, z) => J.emberek.some(e => { const t = Math.hypot(e.x - x, e.z - z); return Math.abs(e.y - p.y) < 1 && t < R0 + e.r && t < Math.hypot(e.x - p.x, e.z - p.z); });
const jarhat = (x, z) => !utkozik(x, z) && !lapUtban(p.x, p.z, x, z, p.y) && !emberUtban(x, z);
// Az ajtók mindenki számára egyszerre mozognak: a játékost kitolják maguk elől, a szereplő előtt megállnak.
const en = { get x() { return p.x; }, set x(v) { p.x = v; }, get z() { return p.z; }, set z(v) { p.z = v; }, get y() { return p.y; }, r: R0 };
// Behúzóval szerelt ajtó: ha már senki nem áll a nyílásban, magától visszacsukódik.
function behuz(d, dt) { const x = d.vz ? d.k : d.fix, z = d.vz ? d.fix : d.k, ut = e => egySzint(d, e.y) && e.r > 0 && Math.hypot(e.x - x, e.z - z) < d.w * 0.5 + 0.35; d.nyitvaIdo = d.cel && d.nyit === 1 && !ut(en) && !J.emberek.some(ut) ? (d.nyitvaIdo || 0) + dt : 0; if (d.nyitvaIdo > d.onzar) { d.cel = 0; d.siet = 0; d.nyitvaIdo = 0; } }
function ajtokLep(dt) {
  let mozgott = false; for (const d of lapok()) {
    if (d.onzar) behuz(d, dt);
    if (Math.abs(d.cel - d.nyit) > 1e-6) { en.lephet = (x, z) => !utkozik(x, z) && !emberUtban(x, z) && !lapok().some(o => o !== d && egySzint(o, p.y) && pontTav(lap(o), x, z) < R0 + VAST); if (ajtoLep(d, [en, ...J.emberek], dt)) { mozgott = true; if (d.nyit === 0) G.arnyekFriss(); } }
    const leng = kilincsLep(d, dt); if (d.hir) { const h = d.hir; d.hir = 0; if (J.mod !== 'cim' && !d.nema) { const aj = d.fal ? 'ajto_kis' : { acel: 'ajto_fem', racs: 'ajto_fem', bizt: 'ajto_uveg' }[d.st] || 'ajto', er = d.fal ? 0.8 : 1; if (h === 'indul') H.zaj(aj, hely(d.z), er * (d.cel ? 1 : 0.6)); else if (h === 'csuk') { H.zaj(aj + '_csuk', hely(d.z), er); if (!d.fal) H.zaj('kilincs', hely(d.z), 0.8); } } }
    if (d.kilincs) d.kilincs.rotation[d.vz ? 'z' : 'x'] = (d.vz ? 1 : -1) * 0.62 * d.kil; if (d.rud) d.rud.forEach((r, i) => { r.position[d.vz ? 'z' : 'x'] = (i ? 1 : -1) * (0.085 - 0.016 * d.kil); });
    if (d.fal) d.fal.ki = d.nyit > 0; const w = szog(d) + leng * Math.sign(szog(d, 1)) * (d.nyit > 0.5 ? -1 : 1); if (d.z.rotation.y !== w) d.z.rotation.y = w;
  } return mozgott;
}
function mozog(dt) {
  const t = A.beall, f = (gomb.KeyW || gomb.ArrowUp ? 1 : 0) - (gomb.KeyS || gomb.ArrowDown ? 1 : 0), o = (gomb.KeyD || gomb.ArrowRight ? 1 : 0) - (gomb.KeyA || gomb.ArrowLeft ? 1 : 0), n = Math.hypot(f, o) || 1, v = (guggol ? 1.0 : (t.futasvalto ? fut : gomb.ShiftLeft) ? 3.4 : 1.9), si = Math.sin(yaw), c = Math.cos(yaw);
  const cx = (-si * f + c * o) / n * v, cz = (-c * f - si * o) / n * v, k = 1 - Math.exp(-dt * 11); seb.x += (cx - seb.x) * k; seb.z += (cz - seb.z) * k;
  // Szék előtt lassul, és maga előtt tolja.
  const told = (x, z) => { const k = utkozik(x, z)?.szek; return !!k && J.szekTol?.(k, x - p.x, z - p.z) && jarhat(x, z); }, tol = (x, z) => { if (jarhat(x, z)) return 1; const l = Math.min(1, 0.9 * dt / (Math.hypot(x - p.x, z - p.z) || 1)), a = p.x + (x - p.x) * l, b = p.z + (z - p.z) * l; if (!told(a, b)) return 0; p.x = a; p.z = b; return 2; };
  const nx = p.x + seb.x * dt, nz = p.z + seb.z * dt; let r = tol(nx, p.z); if (r === 1) p.x = nx; else seb.x *= r ? 0.6 : 0; r = tol(p.x, nz); if (r === 1) p.z = nz; else seb.z *= r ? 0.6 : 0;
  const e = epulet(); if (!benne(J.sz)) for (const s of J.lathato) if (benne(s)) { szobaBe(s); break; }
  p.y += (talaj(J.sz, p.x, p.z, p.y) - p.y) * Math.min(1, dt * 14); const se = Math.hypot(seb.x, seb.z); szem += ((guggol ? 0.92 : 1.65) - szem) * Math.min(1, dt * 9); dolt += (((gomb.KeyR ? 1 : 0) - (gomb.KeyQ ? 1 : 0)) * 0.32 - dolt) * Math.min(1, dt * 8);
  if (se > 0.3) { const r = lepes; lepes += dt * se * 1.42; if (Math.floor(lepes) !== Math.floor(r)) { H.zaj(lepesHang(J.sz.id), null, guggol ? 0.3 : se > 2.6 ? 1.15 : 0.8); kuld('lab'); if (Math.floor(lepes) % 5 === 0) H.zaj('ruha', null, se > 2.6 ? 0.8 : 0.45); } }
  const bob = t.fejmozgas && se > 0.3 ? Math.min(1, se / 1.9) : 0; G.kamera.position.set(p.x + c * (dolt + Math.sin(lepes * Math.PI) * 0.012 * bob), p.y + szem - Math.abs(dolt) * 0.1 + Math.abs(Math.sin(lepes * Math.PI)) * 0.022 * bob, p.z - si * (dolt + Math.sin(lepes * Math.PI) * 0.012 * bob)); G.kamera.rotation.set(pitch, yaw, -dolt * 0.18, 'YXZ');
}
const benne = s => p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1 && (s.id === 'lepcso' || Math.abs(p.y - s.y) < 1.2);

// Célzás: csak a használható tárgyakat vizsgálja, takarást az ütközők adnak.
const rc = new THREE.Raycaster(), kp = new THREE.Vector2(); let cel = null, celT = 0;
const lathatoE = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const box = (u, o, d) => { let a = 0, b = 1e9; for (const [k, l, h] of [['x', u.x0, u.x1], ['y', u.y0, u.ules ?? u.y1], ['z', u.z0, u.z1]]) { if (Math.abs(d[k]) < 1e-6) { if (o[k] < l || o[k] > h) return 1e9; continue; } let s = (l - o[k]) / d[k], e = (h - o[k]) / d[k]; if (s > e) [s, e] = [e, s]; a = Math.max(a, s); b = Math.min(b, e); if (a > b) return 1e9; } return a > 0 ? a : 1e9; };
// Mit tesz a kattintás: a célpont alakja és a mellé írt szó.
const fajta = t => (t.jelolheto ? 'ceruza' : t.tip === 'felvesz' && !t.id?.startsWith('irat:') ? 'felvesz' : t.szek ? 'tol' : t.ajto ? 'ajto' : t.id?.startsWith('szereplo:') ? 'szol' : 'hasznal');
const ige = t => { const f = fajta(t); return f === 'ajto' ? (t.ajto.cel ? 'Becsukom' : 'Kinyitom') : f === 'hasznal' && t.fiok ? (t.fiok.cel ? 'Betolom' : 'Kihúzom') : t.id?.startsWith('irat:') ? 'Elolvasom' : { ceruza: 'Megjelölöm', felvesz: 'Felveszem', tol: 'Odébb tolom', szol: 'Megszólítom', hasznal: 'Megnézem' }[f]; };
function celoz() {
  rc.setFromCamera(kp.set(0, 0), G.kamera); rc.far = 7.5; const l = []; for (const t of targyak) if (t.o.parent && !t.ki && (t.ajto ? t.ajto.g.visible : J.lathato.includes(t.sz)) && lathatoE(t.o)) l.push(t.o);
  let j = null, szek = null; for (const h of rc.intersectObjects(l, true)) { let o = h.object; while (o && !o.userData.targy) o = o.parent; const t = o?.userData.targy; if (!t || h.distance > (t.tav || 2.1)) continue; if (t.szek) { szek ||= { t, h }; continue; } j = { t, h }; break; }
  const { origin: o, direction: d } = rc.ray, takart = c => !c.t.at && J.lathato.some(s => s.utk.some(u => u !== c.t.szek?.u && box(u, o, d) < c.h.distance - 0.3)); if (j && takart(j)) j = null; if (!j && szek && !takart(szek)) j = szek;
  cel = J.cel = j; U.celpont(j ? fajta(j.t) : '', j?.t.nev, j && ige(j.t));
}
export function hasznal(t, h) {
  J.tetlen = 0; if (t.rejtely) erint(t.rejtely);
  if (t.laza) return fogd(t.laza); if (t.ajto) return ajtoHasznal(t.ajto); if (kezelok[t.id]) return kezelok[t.id](t, h);
  if (t.fiok) { const f = t.fiok; f.cel = f.cel ? 0 : 1; H.zaj('fiok', hely(f.g)); kuld('fiok'); return; }
  if (t.id.startsWith('irat:')) return iratNez(t.id.slice(5));
  if (t.kiir) U.szol(t.kiir);
}
// ---- Kézben vitt tárgy: tenyéren tartva látszik, letehető vagy eldobható
let fog = null; export const kezben = () => fog;
export function fogd(l) {
  if (fog) tedd(); kivesz(l); const g = new THREE.Group(), k = kez(1, Math.min(l.o.rz ? l.h.y : l.h.x, l.h.z) > 0.05 ? 'lapos' : 'tenyer'), tv = Math.max(0.5, (2 * l.fel + 0.09) / 0.47, 3.2 * Math.max(l.h.x, l.h.z)); l.g.position.set(0, l.fel - 0.004, 0); l.g.rotation.set(l.o.rx || 0, l.g.rotation.reorder('YXZ').y - yaw, l.o.rz || 0, 'YXZ'); g.add(k, l.g); G.kezScene.add(g); fog = { l, g, t: 0, b: new V(0.25 * tv, -0.384 * tv + 0.085, -tv) }; H.zaj(l.anyag === 'papir' ? 'papir' : 'felvesz', null, 0.8); if (l.anyag !== 'papir') H.utodes(l.anyag, null, 0.12, l.tomeg); kuld('felvett'); if (!van('fogas')) { jel('fogas'); U.szol('Bal gomb: eldobod. E: leteszed.', 4200); }
}
const elore = m => { const o = G.kamera.position, d = G.kamera.getWorldDirection(new V()); let j = m; for (const s of J.lathato) for (const u of s.utk) if (!u.ki) j = Math.min(j, box(u, o, d) - 0.16); return { d, o, t: Math.max(0.05, j) }; };
export function dobd() { if (!fog) return; const { l, g } = fog, { d, o, t } = elore(0.5), q = l.g.quaternion.clone().premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0))); fog = null; G.kezScene.remove(g); betesz(l, J.sz, o.clone().addScaledVector(d, t).add(new V(0, -0.06, 0)), q, d.clone().multiplyScalar(kozt(8.5 - l.tomeg * 0.9, 3, 8)).add(new V(0, 1.1, 0))); H.zaj('dobas', null, 0.8); kuld('dob'); }
export function tedd() { if (!fog) return; const { l, g } = fog, { d, o, t } = elore(1.5); fog = null; G.kezScene.remove(g); let c = o.clone().addScaledVector(d, Math.max(0.35, t)); const le = d.y < -0.05 ? (p.y - o.y) / d.y : 9; if (le < Math.max(0.35, t)) c = o.clone().addScaledVector(d, le); const y = tamasz(J.sz, c.x, c.z, Math.min(o.y - 0.1, c.y + 0.35)); betesz(l, J.sz, new V(c.x, y + l.fel + 0.012, c.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(l.o.rx || 0, yaw + l.g.rotation.y, l.o.rz || 0, 'YXZ'))); H.utodes(l.anyag, [c.x, y, c.z], 0.18, l.tomeg); }
export function ajtoHasznal(d) {
  if (J.kuszob?.(d)) return;
  if (d.zarva?.()) { d.zorog = 0.62; H.zaj('kilincs', hely(d.z), 1.2); setTimeout(() => H.zaj(d.olvaso ? 'tilt' : 'retesz', hely(d.z), 1.5), 260); U.szol(d.uzenet || 'Zárva.'); kuld('zart', d.id); return; }
  if (!d.cel) { const kulcsos = d.vanZar && !d.nyitva1; d.nyitva1 = 1; H.zaj(kulcsos ? (d.olvaso ? 'csippan' : 'nyilik') : 'kilincs', hely(d.z), 1.5); }
  if (!d.cel) kuld('ajto', d.id); d.cel = d.cel ? 0 : 1; d.varo = null; if (d.cel) { const u = akadalyok(d); for (const o of u) o.cel = 0; if (u.length) d.varo = u; }
  d.siet = Math.hypot(seb.x, seb.z) > 2.6 ? 1.35 : 1;
}
export const iratNez = (nev, o = {}) => { const f = fajl(nev); if (!f) return; if (kepes(f)) { const k = kepKesz(f); if (!o.kep) return k.then(() => iratNez(nev, { ...o, kep: 1 })); } if (f.ny.startsWith('h:')) jel(f.ny); jel('lattam:' + nev); jel('nezte:' + nev); kuld('olvas', nev); return vizsgal(iratMesh(f), { nev: f.c, irat: f, szoveg: simaSzoveg(f), ...o }); };

// ---- Tárgyvizsgálat: a tárgy a szem elé emelkedik, forgatható, közelíthető
let vz = null;
export function vizsgal(obj, o = {}) {
  if (vz) vizsgalVege(true); const g = new THREE.Group(), b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new V()), m = b.getSize(new V()), n = Math.max(m.x, m.y * 1.05, 0.05); obj.position.sub(c); g.add(obj);
  const lap = !!o.irat, tav = o.tav || (lap ? 0.5 : kozt(n * 1.9, 0.32, 0.9)), mag = 2 * tav * Math.tan(G.kezKamera.fov * Math.PI / 360), s = Math.min(1.6, mag * 0.9 / Math.max(m.y, 0.01), mag * G.kezKamera.aspect * (lap ? 0.62 : 0.6) / Math.max(m.x, 0.01)); g.scale.setScalar(s); g.position.set(0, -0.35, -tav);
  const ke = []; if (!o.keznelkul) for (const q of lap ? [-1, 1] : [1]) { const k = kez(q, lap ? 'lap' : 'tenyer'); if (lap) k.position.set(q * (m.x / 2 - 0.022 / s), -m.y * 0.27, 0.002); else k.position.set(0, -m.y / 2 + 0.003, 0); k.scale.multiplyScalar(1 / s); g.add(k); ke.push(k); }
  G.kezScene.add(g); vz = { g, obj, o, t: 0, rx: 0, ry: 0, zx: 0, zy: 0, zoom: 1, tav, regi: J.mod === 'kozel' ? 'kozel' : 'jatek' }; J.mod = 'vizsgal'; kioldas(); H.zaj('papir', null, 0.7);
  U.eszkozok([...(o.gombok || []).map(x => ({ nev: x.nev, fn: () => { if (!x.marad) vizsgalVege(true); x.fn(); } })), ...(o.irat?.hat || o.hat ? [{ nev: 'Megfordítom', fn: () => { vz.cry = (vz.cry || 0) + Math.PI; H.zaj('papir'); kuld('hatlap', o.irat?.f); o.hat?.(); } }] : []), ...(o.szoveg ? [{ nev: 'Sima szöveg', fn: () => U.simaSzoveg(o.szoveg) }] : []), ...(o.irat?.hang ? [{ nev: 'Lejátszom', fn: () => H.beszed(o.irat.f.replace(/\..*/, ''), simaSzoveg(o.irat).split('\n\n').slice(1).join('\n')) }] : []), { nev: 'Leteszem', fn: () => vizsgalVege() }], o.nev);
  return new Promise(r => { vz.r = r; });
}
export function vizsgalVege(csend) { if (!vz) return; const v = vz; vz = null; G.kezScene.remove(v.g); U.eszkozok(null); J.mod = v.regi; if (J.mod === 'jatek') fogas(); else if (kn) U.eszkozok(kn.gombok(), kn.o.nev); if (!csend) H.zaj('papir', null, 0.4); v.o.ki?.(); v.r?.(); }

// ---- Közelnézet: a kamera a szerkezet elé hajol, a kurzor szabad
let kn = null; export const kozelben = () => kn;
export function kozel(o) {
  if (kn) kozelVege(true); const cam = G.kamera; kn = { o, t: 0, p0: cam.position.clone(), q0: cam.quaternion.clone(), f0: cam.fov, sel: -1, gombok: () => [...(o.gombok?.() || []), { nev: 'Hátralépek', fn: () => kozelVege() }] };
  const m = new THREE.Matrix4().lookAt(new V(...o.cam), new V(...o.cel), o.fel ? new V(...o.fel) : new V(0, 1, 0)); kn.p1 = new V(...o.cam); kn.q1 = new THREE.Quaternion().setFromRotationMatrix(m); J.mod = 'kozel'; kioldas(); U.eszkozok(kn.gombok(), o.nev); U.celpont(''); if (o.rejtely) erint(o.rejtely); return kn;
}
export function kozelVege(csend) { if (!kn) return; const k = kn; kn = null; U.eszkozok(null); U.kurzor(null); G.kamera.fov = A.beall.latoszog; G.kamera.updateProjectionMatrix(); J.mod = 'jatek'; k.o.ki?.(); if (!csend) fogas(); }
// Késleltetett zárás: csak a saját nézetére hat, a közben megnyitott másikat békén hagyja.
export const kozelVegeHa = (nev, csend = true) => { if (kn?.o.nev === nev) kozelVege(csend); };
export const kozelFriss = () => { if (kn && J.mod === 'kozel') U.eszkozok(kn.gombok(), kn.o.nev); };
const reszek = () => (typeof kn.o.reszek === 'function' ? kn.o.reszek() : kn.o.reszek || []).filter(o => o && o.userData.k && lathatoE(o));
function reszKeres(e) { kp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rc.setFromCamera(kp, G.kamera); rc.far = 6; for (const h of rc.intersectObjects(reszek(), true)) { let o = h.object; while (o && !o.userData.k) o = o.parent; if (o) return { o, h }; } return null; }

// ---- Bevitel
export function fogas() { if (J.mod !== 'jatek') return; sajat = false; try { const r = document.body.querySelector('canvas').requestPointerLock(); r?.catch?.(() => {}); } catch { /* húzással is lehet nézni */ } }
let sajat = false; export function kioldas() { if (document.pointerLockElement) { sajat = true; document.exitPointerLock(); } }
document.addEventListener('pointerlockchange', () => { const volt = zar; zar = !!document.pointerLockElement; if (zar && J.mod !== 'jatek') { kioldas(); return; } if (zar || !volt) return; for (const k in gomb) gomb[k] = false; if (!sajat && J.mod === 'jatek') kuld('szunet'); sajat = false; });
addEventListener('blur', () => { for (const k in gomb) gomb[k] = false; });
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (J.mod === 'cim' || J.mod === 'ui') return; J.tetlen = 0;
  if (e.code === 'Escape') { if (J.mod === 'vizsgal') vizsgalVege(); else if (J.mod === 'kozel') kozelVege(); else if (J.mod === 'jatek' && !zar) kuld('szunet'); return; }
  if (/^Digit[1-9]$/.test(e.code) && (U.valasztas(+e.code[5] - 1) || U.valasztNyitva())) return;
  if (J.mod === 'kozel') { const r = reszek(); const v = { ArrowRight: 1, ArrowLeft: -1 }[e.code]; if (v && r.length) { kn.sel = (kn.sel + v + r.length) % r.length; e.preventDefault(); const q = new V(...hely(r[kn.sel])).project(G.kamera); U.kurzor([(q.x + 1) / 2, (1 - q.y) / 2], r[kn.sel].userData.k.nev); return; } const o = r[kn.sel]; if (o && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); o.userData.k.kattint?.(); return; } if (o && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) { o.userData.k.gorget?.(e.code === 'ArrowUp' ? 1 : -1); e.preventDefault(); return; } }
  if (J.mod === 'vizsgal' && vz) { const d = { ArrowLeft: [0, -0.2], ArrowRight: [0, 0.2], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0] }[e.code]; if (d) { vz.crx = (vz.crx || 0) + d[0]; vz.cry = (vz.cry || 0) + d[1]; } if (e.key === '+' || e.key === '-') vz.zoom = kozt(vz.zoom * (e.key === '+' ? 1.2 : 0.83), 0.7, 4.5); }
  if (e.code === 'KeyF') J.zseblampa(); if (e.key === 'Alt') { e.preventDefault(); if (document.pointerLockElement) kioldas(); else fogas(); } if (e.code === 'KeyJ') kuld('panel', 'tablagep', 'jegyzet'); if (e.code === 'KeyI') kuld('panel', 'telefon', 'info'); if (e.code === 'Tab') { e.preventDefault(); kuld('panel', 'tablagep'); } if (e.code === 'KeyB') kuld('panel', 'taska'); if (e.code === 'KeyT') kuld('panel', 'telefon'); if (e.code === 'KeyO') kuld('panel', 'beallitas');
  if (J.mod !== 'jatek') return; if (e.code === 'KeyZ') kozelit = true; if (e.code === 'ShiftLeft' && !e.repeat) fut = !fut; gomb[e.code] = true; if (e.code === 'KeyC' && !e.repeat) { guggol = A.beall.guggoltart || !guggol; H.zaj('guggol', null, 0.7); } if (e.code === 'KeyG' && fog) dobd(); if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); if (fog && (!cel || cel.t.laza)) tedd(); else if (cel) hasznal(cel.t, cel.h); }
});
addEventListener('blur', () => { kozelit = false; }); addEventListener('keyup', e => { gomb[e.code] = false; if (e.code === 'KeyZ') kozelit = false; if (e.code === 'KeyC' && A.beall.guggoltart) guggol = false; });
let vaszon; export function bevitel(c) {
  vaszon = c; c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('pointerdown', e => {
    J.tetlen = 0; H.indit(); lx = e.clientX; ly = e.clientY; if (J.mod === 'jatek') { if (e.button === 2) { kozelit = true; return; } if (!zar) { fogas(); huzva = { nez: 1, x: lx, y: ly, t: performance.now() }; if (!document.pointerLockElement && !J.zarNelkul) return; } if (fog) dobd(); else if (cel) hasznal(cel.t, cel.h); return; }
    if (e.button === 2) { J.mod === 'vizsgal' ? vizsgalVege() : J.mod === 'kozel' && kozelVege(); return; }
    if (J.mod === 'kozel') { const r = reszKeres(e); if (r) { huzva = { o: r.o, m: 0, h: r.h }; c.setPointerCapture(e.pointerId); r.o.userData.k.fog?.(r.h); } } if (J.mod === 'vizsgal') { huzva = { v: 1 }; c.setPointerCapture(e.pointerId); }
  });
  addEventListener('pointermove', e => {
    const dx = zar ? e.movementX : e.clientX - lx, dy = zar ? e.movementY : e.clientY - ly; if (!zar) { lx = e.clientX; ly = e.clientY; } J.eger = [e.clientX, e.clientY];
    if (J.mod === 'jatek' && (zar || huzva?.nez)) { const k = 0.0021 * A.beall.erzekeny * (1 - 0.6 * kozelites); yaw -= kozt(dx, -200, 200) * k; pitch = kozt(pitch - kozt(dy, -200, 200) * k * (A.beall.forditott ? -1 : 1), -1.5, 1.5); J.tetlen = 0; }
    if (J.mod === 'kozel' && kn) { if (huzva?.o) { huzva.m += Math.abs(dx) + Math.abs(dy); const k = huzva.o.userData.k; if (k.huz) { kp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rc.setFromCamera(kp, G.kamera); k.huz(dx, dy, rc.ray); } } else if (e.target === c) { const r = reszKeres(e); c.style.cursor = r ? (r.o.userData.k.huz ? 'grab' : 'pointer') : 'default'; U.kurzor(null, r?.o.userData.k.nev); } }
    if (J.mod === 'vizsgal' && vz && huzva?.v) { if (e.buttons & 2 || e.shiftKey) { vz.zx += dx * 0.0006; vz.zy -= dy * 0.0006; } else if (vz.o.rajzol) vz.o.rajzol(e, vz); else { vz.cry = (vz.cry || 0) + dx * 0.008; vz.crx = kozt((vz.crx || 0) + dy * 0.008, -1.5, 1.5); } }
  });
  addEventListener('pointerup', e => { if (e.button === 2) kozelit = false; if (huzva?.o) { const k = huzva.o.userData.k; if (huzva.m < 6) k.kattint?.(huzva.h); k.enged?.(); } huzva = null; });
  c.addEventListener('wheel', e => { e.preventDefault(); J.tetlen = 0; const d = -Math.sign(e.deltaY); if (J.mod === 'vizsgal' && vz) { vz.zoom = kozt(vz.zoom * (d > 0 ? 1.14 : 0.88), 0.7, 4.5); if (vz.zoom < 1.05) vz.zx = vz.zy = 0; else { const m = 0.12; vz.zx = kozt(vz.zx - (e.clientX / innerWidth - 0.5) * m * (d > 0 ? 1 : -0.3), -0.4, 0.4); vz.zy = kozt(vz.zy + (e.clientY / innerHeight - 0.5) * m * (d > 0 ? 1 : -0.3), -0.4, 0.4); } } if (J.mod === 'kozel') { const r = reszKeres(e); r?.o.userData.k.gorget?.(d); } }, { passive: false });
}
export const vizsgalSugar = e => { kp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rc.setFromCamera(kp, G.kezKamera); rc.far = 5; return rc.intersectObject(vz.obj, true)[0]; };

let arny = false, kozelit = false, kozelites = 0;
// Közelítés: a jobb gomb vagy a Z nyomva tartására összeszűkül a látószög, így a falon lévő írás helyből olvasható.
function kozelitLep(dt) { const c = kozelit ? 1 : 0; if (kozelites === c) return; kozelites = Math.abs(c - kozelites) < 0.01 ? c : kozelites + (c - kozelites) * Math.min(1, dt * 11); G.kamera.fov = A.beall.latoszog * (1 - 0.64 * kozelites); G.kamera.updateProjectionMatrix(); }
export const kozelitve = () => kozelites;
// Csak a test és az ajtók mozgása, látvány és hang nélkül: a próbák ezzel sokezer állást végigvesznek.
export const mozdul = dt => { mozog(dt); ajtokLep(dt); };
export function kepkocka(dt) {
  J.ido += dt; esoIdo(J.ido); for (const a of [...anim]) { a.t += dt * 1000; const t = Math.min(1, a.t / a.ms); a.f(sima(t)); if (t >= 1) { anim.delete(a); a.r(); } }
  if (J.mod === 'jatek') { kozelitLep(dt); mozog(dt); lathato(); if ((celT += dt) > 0.05) { celT = 0; celoz(); } } else U.celpont('');
  if (kn) { kn.t = Math.min(1, kn.t + dt * (J.gyors ? 99 : 2.2)); const t = sima(kn.t); G.kamera.position.lerpVectors(kn.p0, kn.p1, t); G.kamera.quaternion.slerpQuaternions(kn.q0, kn.q1, t); G.kamera.fov = kn.f0 + ((kn.o.fov || 45) - kn.f0) * t; G.kamera.updateProjectionMatrix(); kn.o.kep?.(dt); }
  if (vz) { vz.t = Math.min(1, vz.t + dt * (J.gyors ? 99 : 3.4)); const t = sima(vz.t); vz.rx += ((vz.crx || 0) - vz.rx) * Math.min(1, dt * 12); vz.ry += ((vz.cry || 0) - vz.ry) * Math.min(1, dt * 12); vz.g.position.set(vz.zx * vz.zoom, -0.35 + 0.35 * t + vz.zy * vz.zoom, -vz.tav / vz.zoom); vz.g.rotation.set(vz.rx - 0.5 * (1 - t), vz.ry, 0); vz.o.kep?.(dt, vz); }
  if (fog) { fog.g.visible = J.mod === 'jatek'; fog.t = Math.min(1, fog.t + dt * 4); const t = sima(fog.t), b = Math.sin(lepes * Math.PI); fog.g.position.set(fog.b.x + b * 0.004, fog.b.y - 0.3 * (1 - t) + Math.abs(b) * 0.005 + Math.sin(J.ido * 1.3) * 0.0012, fog.b.z); fog.g.rotation.set(0.16, 0, b * 0.012); }
  if (fizikaLep(dt, p) && (arny = !arny)) G.arnyekFriss();
  G.kep.elet += ((J.mod === 'vizsgal' ? 1 : 0) - G.kep.elet) * Math.min(1, dt * 8);
  let mozgott = ajtokLep(dt);
  for (const t of targyak) if (t.fiok && Math.abs(t.fiok.cel - t.fiok.nyitva) > 0.001) { const f = t.fiok; f.nyitva += Math.sign(f.cel - f.nyitva) * Math.min(Math.abs(f.cel - f.nyitva), dt * 2.4); f.g.position.copy(f.alap).addScaledVector(f.v, sima(f.nyitva) * f.hossz); mozgott = true; }
  if (mozgott) G.arnyekFriss();
  if (G.zsebfeny && !J.zsebSajat) lampaLep(J.gyors ? 9 : dt, { be: J.zseb, bal: !!fog, latszik: J.mod === 'jatek', yaw, pitch, lep: lepes, ido: J.ido, scene: G.kezScene, kezKamera: G.kezKamera, kamera: G.kamera, feny: G.zsebfeny, kattan: () => H.zaj('lamp', null, 0.4) });
  G.lampak(J.lathato.length ? J.lathato : [J.sz], G.kamera.position); H.fulHelye(G.kamera.position, G.kamera.getWorldDirection(new V()));
  J.tetlen = (J.tetlen || 0) + dt; for (const f of J.orak) f(dt);
}
J.lampaAllas = lampaAllas; J.fut = () => Math.hypot(seb.x, seb.z) > 2.6;
export const helyMent = () => { if (J.mod !== 'cim' && J.sz && !van('vege')) { A.hely = { sz: J.sz.id, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), yaw: +yaw.toFixed(2) }; ment(); } };
J.zseblampa = () => { J.zseb = !J.zseb; if (!J.zseb) H.zaj('lamp', null, 0.4); jel('zseblampa'); };
export const nez = (y, pi = 0) => { yaw = y; pitch = pi; };
Object.assign(J, { mozdul, fogd, dobd, tedd, kezben, iratNez, kozelFriss, hova, nez, targyak, hasznal, jatekosHely });
