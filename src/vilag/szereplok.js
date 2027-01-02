// Élő szereplők: állnak, járkálnak, odafordulnak, beszélnek. A mozgásfájl közös, a csontokat név köti össze.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ALKALMI, HAZIAK } from '../../content/szereplok.js';
import { A, aktualis, jel, kesobbi, kuld, van } from '../rendszer/allapot.js';
import { beszed, beszedben, beszedEro, elhallgat, zaj as hangja } from '../rendszer/hang.js';
import { szol } from '../ui/felulet.js';
import { J, jatekosHely, kezel, kozel, kozelben, kozelFriss, lepesHang } from '../jatek.js';
import { arc } from './arc.js';
import { ajtok } from './ajtolap.js';
import { illem } from './illem.js';
import { jelenet, jelenetKez, mosdoLep } from './mosdosok.js';
import { elott, jarkal, kezdohelyek, merre, szekIr, ultet, vandorol } from './jarok.js';
import { szekek } from './epit.js';
import { MOZGASOK, egyeni, ketfele } from './mozdulat.js';
import { lepcsolab, lepcsoz } from './lepcsojaro.js';
import { modell } from './anyagok.js';
import { targy } from './butor.js';
import { arnyekFriss, szintNev } from './megjelenites.js';
const PI = Math.PI, V = THREE.Vector3, UT = '/assets/szereplo/', SUGAR = 0.24; // a test sugara
export const szereplok = [];
const LAB = new THREE.PlaneGeometry(0.3, 0.42).rotateX(-PI / 2), fordul = a => Math.atan2(Math.sin(a), Math.cos(a)), kozt = THREE.MathUtils.clamp;
// Kitől mit lehet most megtudni: az éppen nyitott rejtélyhez tartozó részinformáció, ha van.
export const tipp = (h, id) => h.tippek[id] || Object.values(kesobbi.szereplok || {}).map(o => o[h.id]?.[id]).find(Boolean);
// Akihez a játékost elküldték, az néhány percig ott marad, ahol van.
let jarok = []; const holvan = h => { const n = jarok.find(n => n.h === h); if (!n) return h.rovid; n.hely = 300; return merre(n); };
export const kiTudja = (id, kiveve) => HAZIAK.filter(h => h.id !== kiveve && tipp(h, id));
let folt; const arnyek = () => folt ||= new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(0.45, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })() });

export function haziak(e) {
  const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let mozgas; const klipek = () => mozgas ||= gl.loadAsync(UT + 'mozgas.glb').then(g => Object.fromEntries(g.animations.map(a => [a.name, a])));
  for (const h of [...HAZIAK, ...ALKALMI]) {
    const s = e.sz[h.sz], g = s.csop(h.x, 0, h.z, { ry: h.ir }), m = h.cm / 180; g.userData.mozog = 1;
    const n = { h, s, g, x: h.x, z: h.z, y: s.y, r: SUGAR, ir: h.ir, cel: 0, var: 3 + szereplok.length % 4, jar: 0, beszel: 0, fej: 0, bic: 0, ido: szereplok.length * 1.7, tart: 0, tartas: 9 + szereplok.length % 6, nezes: 0, kalF: 0, kalB: 0, pislog: 0, szaj: 0, seb: 0.25, sebes: 1, jw: 1, gv: 0, gk: 0, kezW: 0, M: MOZGASOK[h.id] }; g.userData.szereplo = h.id;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-PI / 2), arnyek()); f.position.y = 0.016; g.add(f); n.folt = f; f.renderOrder = 1;
    // láthatatlan henger: ezt célozza a játékos, nem a részletes hálót
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.78 * m, 10), new THREE.MeshBasicMaterial({ visible: false })); c.position.y = c.userData.y = 0.89 * m; g.add(c); targy(s, c, 'szereplo:' + h.id, h.nev, 'hasznal', { tav: 2.6 }); n.henger = c; n.targy = c.userData.targy; kezel('szereplo:' + h.id, () => megszolit(n)); szereplok.push(n); J.emberek.push(n);
  }
  // Akinek állandó széke van, azon ül, és más nem ülhet oda.
  for (const n of szereplok.filter(n => n.h.ulo)) { const k = szekek.filter(k => k.s === n.s).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z))[0]; k.ul = n; n.szek = k; n.ul = n.ulve = 1; n.ir = szekIr(k); [n.x, n.z] = elott(k, 0.02); n.g.position.set(n.x, n.y, n.z); }
  for (const n of szereplok.filter(n => n.h.jelenet === 'jatszik')) { const k = szekek.filter(k => k.s === n.s).sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z))[0]; k.ul = n; n.szek = k; n.ul = n.ulve = 1; }
  jarok = szereplok.filter(n => n.h.jaro); kezdohelyek(jarok); J.orak.push(dt => vandorol(jarok, dt));
  // A modellek a háttérben, egymás után érkeznek; amíg nincsenek itt, senki nem áll láthatatlanul az útban.
  for (const n of szereplok) { n.g.visible = false; n.r = -1; n.vart = 0; }
  // Egy modell akkor töltődik be, amikor a játékos a szobájába vagy a szomszédjába ér; egyszerre csak egy.
  const tolt = n => n.tolt ||= sor = sor.then(async () => { const k = await klipek().catch(() => null); if (!k) return; try { const o = (await gl.loadAsync(UT + n.h.id + '.glb')).scene; o.traverse(x => { if (x.isMesh) { x.castShadow = szintNev !== 'alacsony'; x.receiveShadow = true; x.frustumCulled = false; x.raycast = () => {}; n.any = x.material; n.arc = arc(x, n.h.id); } }); o.scale.setScalar(n.h.cm / 180); n.g.add(o); if (n.h.eszkoz) n.eszk = eszkoz(n, o); n.o = o; n.csontok = [['Spine2', 0.16, 0], ['Neck', 0.32, 0.35], ['Head', 0.52, 0.65]].map(([c, y, f]) => [o.getObjectByName(c), y, f]); n.labak = ['LeftFoot', 'RightFoot'].map((c, i) => { const m = new THREE.Mesh(LAB, arnyek()); m.renderOrder = 1; n.g.add(m); return [o.getObjectByName(c), m]; }); n.talp = ['LeftFoot', 'RightFoot'].map(c => { const b = o.getObjectByName(c), q = n.g.getWorldQuaternion(new THREE.Quaternion()).invert(); n.g.updateMatrixWorld(true); return { y: (b.getWorldPosition(LV).y - n.g.position.y) / o.scale.y, q: q.multiply(b.getWorldQuaternion(new THREE.Quaternion())) }; }); mozgasai(n, o, k); valt(n, n.M.allas[0], 0); sulyoz(n, 0); n.mix.setTime(szereplok.indexOf(n) * 0.7); n.g.visible = true; n.r = SUGAR; } catch (x) { console.warn('Hiányzó szereplő', n.h.id, x.message); } });
  let sor = Promise.resolve(), volt = null; J.toltSzoba = (id, csakKozel) => { if (csakKozel && !kozeliek().has(id)) return; for (const n of szereplok) if (n.s.id === id) tolt(n); }; J.haziakMind = () => Promise.all(szereplok.map(tolt));
  const kozeliek = () => { const kozel = new Set([J.sz?.id]); for (const d of ajtok) if (d.a === J.sz?.id || d.b === J.sz?.id) kozel.add(d.a).add(d.b); return kozel; };
  J.orak.push(() => { if (J.sz === volt || !J.sz) return; volt = J.sz; const kozel = kozeliek(); for (const n of [...szereplok].sort((a, b) => !!b.h.jelenet - !!a.h.jelenet)) if (kozel.has(n.s.id)) tolt(n); });
  J.orak.push(lep); J.orak.push(spontan); J.orak.push(illem); J.orak.push(dt => mosdoLep(szereplok, dt));
}
// Mindenki a saját felvételeit kapja: a járás, az állás és a gesztus is az ő arányaival készül.
const GESZTUS = ['bolint', 'beszel', 'kosz', 'legy', 'vallvon', 'mutat', 'int'], UTEM = 102;
function mozgasai(n, o, k) {
  const M = n.M; n.mix = new THREE.AnimationMixer(o); n.a = {}; n.l = {}; const be = (nev, klip) => { const [l, f] = ketfele(klip); n.a[nev] = n.mix.clipAction(f); if (!GESZTUS.includes(nev)) n.l[nev] = n.mix.clipAction(l); };
  const jar = egyeni(k.jar, M); jar.name = 'jar'; be('jar', jar); for (const x of new Set(['all', ...M.allas])) be(x, egyeni(k[x], { dol: M.dol, fej: M.fej, torzs: 0.8 })); for (const x of GESZTUS) be(x, egyeni(k[x], { kar: [M.g, M.g] }));
  const s = lepesSebesseg(o, jar); n.lep = s.v * n.h.cm / 180; n.faz = s.bal; n.sebes = n.lep * M.sz / UTEM;
}
// Mekkora sebességhez tartozik a járásfelvétel: a talajon álló láb hátrafelé haladásából; bal: mikor lép előre a bal láb.
function lepesSebesseg(o, k) {
  let elol = -9, bal = 0; const m = new THREE.AnimationMixer(o), l = ['LeftFoot', 'RightFoot'].map(n => o.getObjectByName(n)), v = new V(), e = [null, null], t = []; m.clipAction(k).play(); const dt = k.duration / 60; o.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(o.matrixWorld).invert();
  for (let i = 0; i <= 60; i++) { m.setTime(i * dt); o.updateMatrixWorld(true); const p = l.map(b => b.getWorldPosition(v).applyMatrix4(inv).clone()), q = p[0].y < p[1].y ? 0 : 1; if (p[0].z > elol) { elol = p[0].z; bal = i / 60; } if (e[q]) t.push((e[q].z - p[q].z) / dt); e[0] = p[0]; e[1] = p[1]; }
  m.stopAllAction(); m.uncacheRoot(o); t.sort((a, b) => a - b); return { v: Math.max(0.4, t[t.length >> 1]), bal };
}
export const mozdulat = (n, nev, ido) => valt(n, nev, ido);
function valt(n, nev, ido = 0.35) { if (n.most === nev || !n.a?.[nev]) return; const uj = n.a[nev], also = n.l[nev]; for (const a of [uj, also]) if (a && !(a.suly > 0.02)) a.reset().setEffectiveTimeScale(also ? n.M.a : 0.9).play(); n.most = nev; if (also) { n.also = nev; if (nev !== 'jar') n.allo = nev; } n.allo ||= n.M.allas[0]; n.at = ido; if (nev === 'jar') for (const r of [n.a, n.l]) if (!(r[n.allo].suly > 0.02)) r[n.allo].reset().play(); if (!ido) for (const r of [n.a, n.l]) for (const [x, a] of Object.entries(r)) a.suly = x === nev ? 1 : 0; }
// Áttűnés testfelenként: a futó mozdulatok súlya minden képkockán összesen 1. Kevesebbnél a keverő a kiinduló, széttárt karú állást is belekeverné.
// Lassú lépésnél a járásba az álló tartás keveredik, ettől rövidebb a lépés, nem lassított felvétel.
export function sulyoz(n, dt) { const k = n.at ? dt / n.at : 1; for (const [r, most] of [[n.l, n.also], [n.a, n.most]]) { let o = 0; for (const x in r) { const a = r[x], c = most === 'jar' ? (x === 'jar' ? n.jw : x === n.allo ? 1 - n.jw : 0) : x === most ? 1 : 0, s = a.suly || 0; a.suly = s < c ? Math.min(c, s + k) : Math.max(c, s - k); o += a.suly; } for (const x in r) { const a = r[x]; if (a.suly) a.setEffectiveWeight(a.suly / (o || 1)); else if (a.isRunning()) a.stop(); } } n.a.jar.time = n.l.jar.time; }
const zaj = (t, m) => Math.sin(t * 0.73 + m * 5.1) * 0.5 + Math.sin(t * 1.31 + m * 2.3) * 0.3 + Math.sin(t * 2.9 + m) * 0.2; // lassú, nem ismétlődő ingadozás
const JOBB = new V(), LV = new V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion(), FEL = new V(0, 1, 0);
// A derítés színe és ereje a közeli lámpákból: világos szobában erősebb, sötétben is felismerhető marad az arc.
const FS = new THREE.Color(); function fenyeAz(n) { let r = 0.05, g = 0.047, b = 0.044; for (const l of n.s.lampak) { if (!(l.be > 0.001)) continue; const k = l.ero * l.be * (l.rezeg ?? 1) / (1.5 + l.p.distanceToSquared(LV.set(n.x, n.y + 1.6, n.z))); r += l.szin.r * k; g += l.szin.g * k; b += l.szin.b * k; } const L = (r + g + b) / 3, e = 0.1 + 0.12 * Math.min(1, L); FS.setRGB(0.55 + 0.45 * r / L, 0.55 + 0.45 * g / L, 0.55 + 0.45 * b / L).multiplyScalar(e); n.arc.derit.value.lerp(FS, 0.1); }
export function lep(dt) {
  const { p } = jatekosHely(); for (const n of szereplok) {
    if (!n.o) continue; if (!J.lathato.includes(n.s)) { if (n.fent) { n.fent = 0; for (const k of ['map', 'normalMap', 'roughnessMap']) n.any[k]?.dispose(); } continue; } n.fent = 1; const dx = p.x - n.x, dz = p.z - n.z, t = Math.hypot(dx, dz), kozel_ = t < 2.4 && Math.abs(p.y - n.y) < 1; let ir = n.ir, jar = 0, fok = false;
    // Megáll a játékos előtt, de három másodperc múlva továbbmegy: folyosót, ajtót senki nem torlaszol el.
    n.vart = kozel_ && (n.h.ut || n.h.jaro || n.h.lepcso) ? n.vart + dt : 0; if (n.h.ulo) ir = szekIr(n.szek); else if (n.h.jelenet) { const m = jelenet(n, dt, p, kozel_); ir = m.ir; jar = m.jar; } else if (n.h.lepcso) { const m = lepcsoz(n, dt, p, n.beszel || kozel_ && !(n.vart > 3)); ir = m.ir; jar = m.jar; fok = m.kar; } else if (n.ul > 0 || n.h.jaro && !n.beszel && !(kozel_ && !(n.vart > 3))) { const m = jarkal(n, dt, p, n.sebes); ir = m.ir; jar = m.jar || 0; } else if (n.beszel || kozel_ && !(n.vart > 3)) ir = Math.atan2(dx, dz); else if (n.h.ut) {
      const [cx, cz] = n.h.ut[n.cel]; const ux = cx - n.x, uz = cz - n.z, u = Math.hypot(ux, uz); if (u < 0.06) { n.var -= dt; if (n.var < 0) { n.cel = (n.cel + 1) % n.h.ut.length; n.var = 5 + (n.cel * 3 + szereplok.indexOf(n)) % 6; } } else { ir = Math.atan2(ux, uz); if (Math.abs(fordul(ir - n.ir)) < 0.5) { jar = 1; n.seb += (Math.min(n.sebes, 0.3 + u * 1.5) - n.seb) * Math.min(1, dt * 3.5); const l = Math.min(u, n.seb * dt), x = n.x + ux / u * l, z = n.z + uz / u * l; if (t < 2.4 && Math.hypot(p.x - x, p.z - z) < 0.52 && Math.hypot(p.x - x, p.z - z) < t) { jar = 0; n.cel = (n.cel + 1) % n.h.ut.length; } else { n.x = x; n.z = z; } } }
    } else ir = n.h.ir;
    if (!jar) n.seb = 0.25; const i = szereplok.indexOf(n), d = fordul(ir - n.ir), alla = n.M.allas; n.ido += dt;
    // helyben forduláskor is lép; állás közben tíz-tizennégy másodpercenként áttér egy másik testtartásra
    const lepked = !jar && !(n.ul > 0) && Math.abs(d) > (n.fordul ? 0.08 : 0.45) ; n.fordul = lepked; n.ir = fordul(n.ir + kozt(d * Math.min(1, dt * 5), -dt * 2.1, dt * 2.1)); if (n.beszel) n.tartas = Math.max(n.tartas, n.ido + 4); else if (n.ido > n.tartas) { n.tart = (n.tart + 1) % alla.length; n.tartas = n.ido + 10 + (i * 3 + n.tart) % 5; }
    if (jar || lepked) { if (n.any && szintNev !== 'alacsony') arnyekFriss(); valt(n, 'jar', 0.35); const g = lepked ? 0.4 : kozt(n.seb / n.sebes, 0.45, 1), ts = lepked ? 0.8 : fok ? n.seb / (6.8 / 12) * n.l.jar.getClip().duration : n.seb / (n.lep * g); n.jw += (g - n.jw) * Math.min(1, dt * 8); n.a.jar.timeScale = n.l.jar.timeScale = ts; }
    else if (n.beszel < 1) valt(n, alla[n.tart], 0.9);
    else if (n.l[n.most]) { if (n.most === 'jar') valt(n, alla[n.tart], 0.5); if (n.ido > n.gk) { n.gi = (n.gi ?? i) + 1; const g = n.M.besz[n.gi % n.M.besz.length]; valt(n, g, 0.55); n.gv = n.ido + n.a[g].getClip().duration / 0.9 - 0.5; } }
    else if (n.ido > n.gv) { valt(n, alla[n.tart], 0.7); n.gk = n.ido + n.M.sz2 * (0.7 + 0.6 * Math.random()); }
    n.g.position.set(n.x, n.y, n.z); n.g.rotation.y = n.ir; sulyoz(n, dt); n.mix.update(dt); neszel(n, jar || lepked, lepked); if (n.h.jaro || n.h.ulo || n.h.jelenet === 'jatszik') ultet(n); if (n.h.lepcso) lepcsolab(n); kezei(n, dt, !jar && !lepked && n.beszel < 1 && !(n.ul > 0));
    // tekintet: a játékost követi, egyébként elkalandozik; a mozdulat a mellkasból indul, és a fejben fejeződik be
    if (n.ido > n.nezes) { n.nezes = n.ido + 1.6 + (i * 7 + Math.floor(n.ido)) % 4; n.kalF = zaj(n.ido * 3, i) * 0.55; n.kalB = zaj(n.ido * 2, i + 4) * 0.16; }
    const tavF = Math.max(0.6, t), cel = kozel_ ? kozt(fordul(Math.atan2(dx, dz) - n.ir), -0.7, 0.7) : jar ? n.kalF * 0.4 : n.kalF, bic = kozel_ ? kozt(Math.atan2(n.y + n.h.cm / 100 - 0.12 - (n.ulM || 0) - p.y - jatekosHely().szem, tavF), -0.35, 0.35) : n.kalB; n.fej += (cel + zaj(n.ido, i) * 0.035 - n.fej) * Math.min(1, dt * 4.5); n.bic += (bic + (n.futtyol ? Math.sin(n.ido * 7.1) * 0.05 : 0) + zaj(n.ido * 1.2, i + 9) * 0.03 + n.szaj * 0.05 - n.bic) * Math.min(1, dt * 4.5);
    JOBB.set(Math.cos(n.ir + n.fej), 0, -Math.sin(n.ir + n.fej)); for (const [c, y, f] of n.csontok) { c.parent.getWorldQuaternion(q1); q3.copy(q1).invert(); q2.setFromAxisAngle(FEL, n.fej * y); if (f) q2.premultiply(q4.setFromAxisAngle(JOBB, n.bic * f)); c.quaternion.premultiply(q3.multiply(q2).multiply(q1)); c.updateWorldMatrix(false, false); }
    if (n.h.jelenet) jelenetKez(n, kar);
    if (n.eszk) felmos(n, dt, !jar && !lepked && !kozel_ && !n.beszel);
    // pislogás néhány másodpercenként; beszédkor a száj a hangerőt követi
    if (n.ido > n.pislog) n.pislog = n.ido + 0.2 + (zaj(n.ido * 9, i) + 1.1) * 2.6; const pt = n.pislog - n.ido; n.arc.pisl.value = pt < 0.2 && !n.M.szemuveg && n.arc.arB.value.image ? Math.sin(PI * kozt(pt / 0.2, 0, 1)) : 0; const er = n.beszel >= 1 ? beszedEro() : 0; n.szaj += (er - n.szaj) * Math.min(1, dt * (er > n.szaj ? 26 : 14)); n.arc.szaj.value = n.szaj;
    fenyeAz(n); for (const [c, m] of n.labak) { c.getWorldPosition(LV); n.g.worldToLocal(LV); const f = n.lepcsoSuly ? n.fokY[c.name === 'LeftFoot' ? 0 : 1] - n.g.position.y : 0; m.position.set(LV.x, f + 0.018, LV.z + 0.06); m.scale.setScalar(1 - Math.min(0.6, Math.max(0, LV.y - f - 0.1) * 3)); } n.folt.visible = !(n.lepcsoSuly > 0.05);
  }
}
// A léptek akkor szólnak, amikor a sarok leér: ciklusonként kétszer, a bal láb előrelépésétől számolva. Állás közben néha megzizzen a ruha, ritkán valaki megköszörüli a torkát.
const FERFI = /^(portas|tibor|futo|hangmester|kristof|zoltan|andras|adam|bela|sanyi|samuel|ede|tarik|somi|hari|arjun)$/;
function neszel(n, megy, helyben) {
  const h = [n.x, n.y + 0.1, n.z]; if (megy && n.l.jar) { const f = Math.floor((n.l.jar.time / n.l.jar.getClip().duration - n.faz + 2) * 2) % 2; if (n.labF !== undefined && f !== n.labF) hangja(lepesHang(n.s.id), h, helyben ? 0.5 : 1.1, { ref: 2.2 }); n.labF = f; } else n.labF = undefined;
  if (n.ido > (n.neszT ||= n.ido + 4 + Math.random() * 12)) { n.neszT = n.ido + 9 + Math.random() * 16; h[1] = n.y + 1.3; if (!n.beszel && !beszedben()) { if (Math.random() < 0.16) hangja(FERFI.test(n.h.id) ? 'torokkosz' : 'torokkosz_no', h, 1.2); else hangja('ruha', h, 1.1); } }
}
// Aki nincs szem előtt, annak a képei nem foglalják a videomemóriát; a következő találkozáskor újra felmennek.
// Beszélgetés: a játékos odahajol, a kérdései gombok. Amit megtud, a dossziéba kerül.
export async function mond(n, sz, mozdulat = n.M.besz[0]) { const en = n.beszel = Math.floor(n.beszel || 0) + 1; valt(n, mozdulat, 0.5); n.gv = n.ido + (n.a?.[mozdulat]?.getClip().duration || 2) / 0.9 - 0.5; await beszed('szereplo', `${n.h.szerep}: ${sz}`); if (n.beszel === en) n.beszel = 0.5; }
export function kerdesek(n) {
  const h = n.h, p = aktualis(J.sz?.id), itt = () => beszelgetek() === n; if (!h.temak) return [{ nev: 'Megkérdezem, ki ő', fn: () => { jel('ismeri:' + h.id); mond(n, h.rolam, 'bolint'); } }]; return [
    ...(h.eligazitas || []).map(([nev, v]) => ({ nev, fn: () => mond(n, v, 'legy') })),
    { nev: 'Megkérdezem, ki ő', fn: () => { jel('ismeri:' + h.id); mond(n, h.rolam, 'bolint'); } },
    { nev: 'Megkérdezem a péntekről', fn: () => { const uj = !van('tanu:' + h.id); jel('tanu:' + h.id); mond(n, h.pentek, 'beszel').then(() => { if (uj && van('tanu:' + h.id) && itt()) szol('Leírtam, amit mondott. A dossziéban van.'); }); } },
    ...n.h.temak.filter((t, i) => !van(`tema:${h.id}:${i}`)).slice(0, 1).map(([nev, v]) => ({ nev, fn: () => { jel(`tema:${h.id}:${h.temak.findIndex(t => t[0] === nev)}`); kozelFriss(); mond(n, v, h.mozdulat); } })),
    { nev: 'Segítséget kérek', fn: () => { const t = p && tipp(h, p.id); if (t) { jel(`sugta:${h.id}:${p.id}`); kuld('sugo', p.id, 'ember'); mond(n, t, h.mozdulat); return; } const k = p ? kiTudja(p.id, h.id) : []; mond(n, h.nem, 'vallvon').then(() => { if (k.length && itt()) szol(`Megkérdezhetem ${k.map(holvan).join(' vagy ')}.`); }); } }
  ];
}
// Aki látja a játékost, néha magától is megszólítja. Mindenki háromszor, mindig mást mond, és egyszerre csak egyvalaki beszél.
let csend = 14, itt = 0, itthol = null; export const hallgass = mp => { csend = Math.max(csend, mp); };
export function spontan(dt) {
  if (J.mod !== 'jatek' || !A.beall.megszolitas) return; if (itthol !== J.sz) { itthol = J.sz; itt = 0; } itt += dt; csend -= dt; if (csend > 0 || itt < 1.5 || beszedben()) return;
  const { p } = jatekosHely(), tavol = n => Math.hypot(p.x - n.x, p.z - n.z); for (const n of szereplok.filter(n => n.o && n.s === J.sz).sort((a, b) => tavol(a) - tavol(b))) {
    const d = tavol(n), k = n.h.szolit.findIndex((_, i) => !van(`szolit:${n.h.id}:${i}`)); if (k < 0 || d < 0.7 || d > 4.2) continue;
    csend = 40; jel(`szolit:${n.h.id}:${k}`); mond(n, n.h.szolit[k], k ? 'beszel' : 'int').then(() => { if (n.beszel === 0.5 && beszelgetek() !== n) n.beszel = 0; }); return;
  }
}
function megszolit(n) {
  if (!n.o) return; const { p, szem } = jatekosHely(), d = Math.hypot(p.x - n.x, p.z - n.z) || 1, t = kozt(d, 0.85, 1.25), y = n.y + n.h.cm / 100 - 0.14 - (n.ulM || 0), c = [n.x + (p.x - n.x) / d * t, y + 0.02, n.z + (p.z - n.z) / d * t], elso = !van('szolt:' + n.h.id); if (Math.abs(p.y + szem - y) > 1) return; jel('szolt:' + n.h.id); kuld('megszolit', n.h.id);
  kozel({ nev: n.h.nev, cam: c, cel: [n.x, y - 0.2, n.z], gombok: () => kerdesek(n), ki: () => { elhallgat(); n.beszel = 0; csend = 40; } }); mond(n, elso ? n.h.koszon : n.h.ujra, elso ? 'int' : 'bolint').then(async () => { if (elso) for (const [, v] of n.h.eligazitas || []) { if (n.beszel !== 0.5 || beszelgetek() !== n) return; await mond(n, v, 'legy'); } });
}
// Felmosás: a nyél két pontját két kéz fogja, a karokat két csontos inverz kinematika viszi oda. Beszéd és járás közben a nyelet a jobb kéz tartja maga mellett.
const vA = new V(), vB = new V(), vC = new V(), vT = new V(), vE = new V(), vU = new V(), TALP = new V(), FOG = new V(), IR = new V();
const fordit = (b, a, c) => { q2.setFromUnitVectors(a.normalize(), c.normalize()); b.parent.getWorldQuaternion(q1); q3.copy(q1).invert(); b.quaternion.premultiply(q3.multiply(q2).multiply(q1)); b.updateWorldMatrix(false, true); };
function kar(k, cel, suly) {
  const [f, a, h] = k; f.getWorldPosition(vA); a.getWorldPosition(vB); h.getWorldPosition(vC); vT.copy(vC).lerp(cel, suly); const l1 = vA.distanceTo(vB), l2 = vB.distanceTo(vC), d = kozt(vA.distanceTo(vT), 0.1, (l1 + l2) * 0.995); vU.copy(vT).sub(vA).normalize();
  const c = kozt((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1); vE.copy(vB).sub(vA).lerp(LV.set(0, -1, 0), 0.6 * suly); vE.addScaledVector(vU, -vE.dot(vU)).normalize().multiplyScalar(l1 * Math.sqrt(1 - c * c)).addScaledVector(vU, l1 * c); LV.copy(vB).sub(vA); fordit(f, LV, vE); a.getWorldPosition(vB); h.getWorldPosition(vC); fordit(a, vC.sub(vB), vT.copy(vA).addScaledVector(vU, d).sub(vB));
}
// Pihenő kéz: van, aki maga előtt fogja össze, és van, aki a háta mögött. Beszéd és járás közben elengedi.
function kezei(n, dt, pihen) {
  if (!n.M.kez) return; n.kezW = kozt(n.kezW + (pihen ? dt : -dt) / 0.9, 0, 1); if (!n.kezW) return; const w = n.kezW * n.kezW * (3 - 2 * n.kezW), m = n.h.cm / 180, e = n.M.kez === 'elol'; n.karok ||= ['Left', 'Right'].map(k => ['Arm', 'ForeArm', 'Hand'].map(x => n.o.getObjectByName(k + x))); n.g.updateMatrixWorld(true);
  n.karok.forEach((k, i) => kar(k, n.g.localToWorld(vH.set((i ? -1 : 1) * 0.045, e ? 0.97 : 0.95, e ? 0.23 - i * 0.02 : -0.2 - i * 0.02).multiplyScalar(m)), w));
}
const vH = new V();
function felmos(n, dt, dolgozik) {
  const e = n.eszk; n.mun = (n.mun || 0) + ((dolgozik ? 1 : 0) - (n.mun || 0)) * Math.min(1, dt * 3); const w = n.mun, t = n.ido * 1.9, x = Math.sin(t) * 0.3, huz = Math.floor(t / PI); if (w > 0.7 && huz !== n.huz) { n.huz = huz; hangja(huz % 9 ? 'felmos' : 'vodor', [n.x, n.y + 0.1, n.z], 0.9); } TALP.set(-0.34 + (x + 0.34) * w, 0, 0.2 + (0.56 + Math.cos(t * 2) * 0.05) * w); FOG.set(-0.34 + (0.28 + x * 0.25) * w, 1.02 + 0.12 * w, 0.2 + 0.08 * w);
  e.fej.position.copy(TALP); e.fej.rotation.y = Math.cos(t) * 0.35 * w; IR.copy(FOG).sub(TALP).normalize(); e.nyel.position.copy(TALP).addScaledVector(IR, 0.03); e.nyel.quaternion.setFromUnitVectors(FEL, IR);
  JOBB.set(Math.cos(n.ir), 0, -Math.sin(n.ir)); const g = n.csontok[0][0]; g.parent.getWorldQuaternion(q1); q3.copy(q1).invert(); q2.setFromAxisAngle(JOBB, 0.2 * w); g.quaternion.premultiply(q3.multiply(q2).multiply(q1)); n.g.updateMatrixWorld(true);
  const bal = FOG.clone().addScaledVector(IR, -0.24); kar(e.jobb, n.g.localToWorld(FOG), 1); if (w > 0.02) kar(e.bal, n.g.localToWorld(bal), w);
  for (const [l, s] of [[e.ujjJ, 1], [e.ujjB, w]]) for (const u of l) u.rotateX(1.05 * s);
}
function eszkoz(n, o) { const cs = x => o.getObjectByName(x), uj = k => ['Index', 'Middle', 'Ring', 'Pinky'].flatMap(u => [1, 2, 3].map(i => cs(k + 'Hand' + u + i))).filter(Boolean), nyel = modell('felmoso'), fej = modell('felmosofej'); nyel.traverse(m => { m.castShadow = true; }); n.g.add(nyel, fej); nyel.scale.setScalar(1.08); return { nyel, fej, jobb: ['RightArm', 'RightForeArm', 'RightHand'].map(cs), bal: ['LeftArm', 'LeftForeArm', 'LeftHand'].map(cs), ujjJ: uj('Right'), ujjB: uj('Left') }; }
J.beszelgetek = () => !!beszelgetek(); export const beszelgetek = () => szereplok.find(n => kozelben()?.o.nev === n.h.nev);
