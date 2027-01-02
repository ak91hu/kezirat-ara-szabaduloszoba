// Játékstatisztika: mennyi ideig és hogyan játszottak. A mentéstől külön él, új játék nem törli, és két helyen van meg (localStorage és IndexedDB).
import { A, aktualis, figyel, kuld } from './allapot.js';
import { fesul, jatekido, osszead, rendez, teljesebb, ures } from './statfa.js';
import * as kuldes from './kuldes.js';
export { jatekido, osszead, rendez, teljesebb, ures };
export const KULCS = 'kezirat-ara-statisztika';
const TETLEN = 60, SZAKADAS = 30; // ennyi másodperc mozdulatlanság után tétlen; ennél hosszabb kihagyás alatt a gép aludt

// ---- Gyűjtés: minden új adat először a várakozó részbe kerül, a mentés ezt adja hozzá a tárolthoz.
let var_ = { o: {}, mn: {}, mx: {} }, bazis = ures(), tele = false; export const menet = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const bele = (gy, ut, v, f) => { let t = gy; for (const k of ut.slice(0, -1)) t = t[k] ||= {}; const k = ut.at(-1); t[k] = k in t ? f(t[k], v) : v; };
const jatek = () => 'j' + (A.jel.kezdet || 0);
export function ad(ut, n = 1) { if (!(n > 0)) return; for (const t of ['mind', jatek()]) bele(var_.o, [t, ...ut], n, (a, b) => a + b); }
const menetbe = (ut, n = 1) => bele(var_.o, ['menet', menet, ...ut], n, (a, b) => a + b), elso = (ut, t) => bele(var_.mn, ut, t, Math.min), utolso = (ut, t) => bele(var_.mx, ut, t, Math.max);
export const napja = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---- Tárolás
const olvas = () => { try { return rendez(JSON.parse(localStorage.getItem(KULCS))); } catch { return null; } };
const db = () => new Promise((r, x) => { const k = indexedDB.open(KULCS, 1); k.onupgradeneeded = () => k.result.createObjectStore('adat'); k.onsuccess = () => r(k.result); k.onerror = () => x(k.error); });
const tukorbe = async s => { try { const d = await db(); await new Promise((r, x) => { const t = d.transaction('adat', 'readwrite'); t.objectStore('adat').put(s, 'stat'); t.oncomplete = r; t.onerror = () => x(t.error); }); d.close(); return true; } catch { return false; } };
const tukorbol = async () => { try { const d = await db(), s = await new Promise((r, x) => { const k = d.transaction('adat').objectStore('adat').get('stat'); k.onsuccess = () => r(k.result); k.onerror = () => x(k.error); }); d.close(); return rendez(s); } catch { return null; } };
let tukorT = 0;
// Másik lap is írhatott közben, ezért mindig a tárolt állapothoz adunk. A helyi tár hibájánál a memóriabeli összeg az alap, és a tükör őrzi meg.
export function mentes(most) {
  const r = olvas(), a = r?.az === bazis.az ? teljesebb(r, bazis) : bazis, uj = osszead(a, var_);
  try { localStorage.setItem(KULCS, JSON.stringify(uj)); tele = false; } catch { tele = true; }
  bazis = uj; var_ = { o: {}, mn: {}, mx: {} }; const t = Date.now(); if (most || t - tukorT > 30000) { tukorT = t; tukorbe(uj); }
}
export const osszes = () => osszead(bazis, var_);
// Más gépről vagy korábbról mentett adat. Ugyanannak a gyűjtésnek csak a bővebb példánya számít, idegen gyűjtés egyszer adódik hozzá.
export function beolvas(s) {
  const r = rendez(typeof s === 'string' ? JSON.parse(s) : s); if (!r) throw new Error('Ez nem statisztikafájl.'); mentes();
  if (r.az === bazis.az) { const t = teljesebb(bazis, r); if (JSON.stringify(t) === JSON.stringify(bazis)) return 'mar'; bazis = t; }
  else { if (bazis.mn.be?.[r.az]) return 'mar'; bazis = osszead(bazis, r); bazis.mn = fesul(bazis.mn, { be: { [r.az]: Date.now() } }, Math.min); }
  try { localStorage.setItem(KULCS, JSON.stringify(bazis)); } catch { tele = true; } tukorbe(bazis); return 'kesz';
}
export const csakTukor = () => tele;

// ---- Idő: valódi órával mér, nem a képkockák lépésével, ezért akadozó gépen is pontos.
let J = null, elozo = 0, hatterben = false, poz = null, lab = 0;
const mivel = () => { const p = document.querySelector('.panel')?.dataset.n; if (J.mod === 'ui') return p === 'beallitas' || p === 'statisztika' ? 'szunet' : p === 'telefon' ? 'telefon' : p === 'tablagep' ? 'dosszie' : p ? 'egyeb' : 'egyeb'; if (J.mod === 'kozel') return J.beszelgetek?.() ? 'beszelgetes' : 'szerkezet'; return J.mod === 'vizsgal' ? 'irat' : 'jaras'; };
export function meres(mp, tetlen) {
  if (!J?.kesz || J.mod === 'cim' || !(mp > 0)) return; if (hatterben || mp > SZAKADAS) { ad(['ido', 'hatter'], mp); return; }
  const m = mivel(); if (m === 'szunet') { ad(['ido', 'szunet'], mp); return; }
  const t = Date.now(), d = new Date(t), p = aktualis(J.sz?.id); ad(['ido', 'ossz'], mp); ad(['mod', tetlen >= TETLEN ? 'tetlen' : m], mp); if (J.sz) { ad(['szoba', J.sz.id, 'ido'], mp); menetbe(['szoba', J.sz.id], mp); } if (p && !A.vege) ad(['rejt', p.id, 'ido'], mp); if (J.zseb) ad(['ido', 'lampa'], mp);
  ad(['ora', String(d.getHours())], mp); bele(var_.o, ['nap', napja(t)], mp, (a, b) => a + b); menetbe(['ido'], mp); elso(['menet', menet], t - mp * 1000); utolso(['menet', menet], t); elso(['kezdet'], t - mp * 1000); elso([jatek()], t - mp * 1000); utolso([jatek()], t);
}
const tik = () => { const m = performance.now(), mp = (m - elozo) / 1000; elozo = m; meres(mp, J?.tetlen || 0); };
// A megtett út képkockánként, a nagy ugrás (ajtón átvitt jelenet) nélkül.
export function lepes(p, fut) { if (poz) { const t = Math.hypot(p.x - poz.x, p.z - poz.z); if (t > 0.0005 && t < 0.6) { lab += t; if (lab > 1) { ad(['tav', fut ? 'fut' : 'jar'], lab); menetbe(['tav'], lab); lab = 0; } } } poz = { x: p.x, z: p.z }; }

export async function indul(j) {
  J = j; bazis = olvas() || bazis; const t = await tukorbol(); if (t) bazis = t.az === bazis.az ? teljesebb(bazis, t) : jatekido(t) > jatekido(bazis) ? t : bazis; // a helyi tár törlődött vagy megsérült: a tükör hozza vissza
  elozo = performance.now(); setInterval(tik, 1000); setInterval(mentes, 5000); let hely = null;
  J.orak.push(() => { if (J.mod === 'jatek') lepes(J.jatekosHely().p, J.fut?.()); });
  document.addEventListener('visibilitychange', () => { tik(); hatterben = document.hidden; if (hatterben) mentes(true); }); addEventListener('pagehide', () => { tik(); mentes(true); });
  const db_ = (e, ...ut) => figyel(e, () => ad(ut)); db_('zart', 'db', 'zart'); db_('dob', 'db', 'dobas'); db_('tort', 'db', 'tort'); db_('foto', 'db', 'foto'); db_('felvett', 'db', 'felvett'); db_('ajto', 'db', 'ajto'); db_('fiok', 'db', 'fiok'); db_('lab', 'db', 'lepes');
  figyel('szoba', id => { if (!J.kesz || J.mod === 'cim' || id === hely) return; hely = id; ad(['szoba', id, 'be']); elso(['szoba', id], Date.now()); });
  figyel('olvas', f => ad(['irat', f.replace(/\./g, '_')])); figyel('megszolit', id => ad(['ember', id])); figyel('hivas', s => ad(['hivas', s === '211' ? 'info' : 'mas'])); figyel('panel-nyit', n => ad(['panel', n]));
  figyel('proba', (id, ok) => { if (!ok) ad(['rejt', id, 'teves']); }); figyel('sugo', (id, hol) => { ad(['sugo', hol]); if (id) ad(['rejt', id, 'sugo']); });
  figyel('megoldva', id => { elso(['rejt', jatek(), id], Date.now()); menetbe(['megoldott']); mentes(true); }); figyel('vege', v => { ad(['vege', v]); mentes(true); });
  navigator.storage?.persist?.().catch(() => {}); kuldes.indul(J, { osszes, menet, jatekido }); kuld('statisztika');
}
