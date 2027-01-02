// Játékállapot: egyetlen objektum, minden változás azonnal mentve.
import { FAJLOK, HANGULATI } from '../../content/fajlok.js';
import { PARBESZEDEK } from '../../content/parbeszedek.js';
import { UZENETEK, FALIRAS } from '../../content/uzenetek.js';
const KULCS = 'kezirat-ara-mentes';
// Beállítások: alapérték és megengedett határ, illetve választék. Mentésből csak ide illő érték jöhet vissza.
export const BEALL = {
  grafika: ['auto', ['auto', 'alacsony', 'kozepes', 'magas']], hang: [0.8, 0, 1], zaj: [0.8, 0, 1], beszed: [1, 0, 1], zene: [0.7, 0, 1],
  fenyero: [1, 0.7, 1.4], latoszog: [70, 60, 90], fejmozgas: [true], szemcse: [true], sotetszel: [true], kepido: [false],
  felirat: [true], feliratmeret: [1, 0.8, 1.6], felirathatter: [true], targynevek: [true], meret: [1, 0.9, 1.6], idomero: [true], megszolitas: [true],
  erzekeny: [1, 0.3, 2.5], forditott: [false], futasvalto: [false], guggoltart: [false], celkereszt: [true]
};
export const alapBeall = () => Object.fromEntries(Object.entries(BEALL).map(([k, [a]]) => [k, a]));
export const rendezBeall = b => Object.fromEntries(Object.entries(BEALL).map(([k, [a, x, y]]) => { const v = b?.[k]; return [k, Array.isArray(x) ? (x.includes(v) ? v : a) : typeof a === 'number' ? (Number.isFinite(v) ? Math.min(y, Math.max(x, v)) : a) : typeof v === 'boolean' ? v : a]; }));
const alap = () => ({
  v: 1, token: null, megoldva: [], jel: {}, taska: [], selejt: [], dosszie: [], uzenet: [], faliras: [], valasz: {}, gyanu: 0, kek: 0, hely: null, ertek: {}, vege: null,
  jegyzet: { szovegek: [], rajz: [], tabla: { kartyak: [], zsinorok: [] }, ido: [], irat: {} },
  beall: alapBeall()
});
export let A = alap();
const figyelok = {};
export const figyel = (e, f) => { (figyelok[e] ||= []).push(f); return f; };
export const kuld = (e, ...a) => { for (const f of [...(figyelok[e] || []), ...(figyelok['*'] || []).map(g => (...b) => g(e, ...b))]) f(...a); };

let ido = 0;
export function ment() { clearTimeout(ido); ido = setTimeout(mentMost, 120); }
export function mentMost() { clearTimeout(ido); try { localStorage.setItem(KULCS, JSON.stringify(A)); } catch (e) { kuld('menteshiba', /quota/i.test(e.name + e.message)); } }
// Idegen vagy sérült mentésből csak a jó alakú mezők maradnak meg, a többi alapértéket kap.
const alakja = v => (Array.isArray(v) ? 'lista' : v === null ? 'null' : typeof v);
export function rendezMentes(r) {
  if (r?.v !== 1 || !Array.isArray(r.megoldva)) return null; const a = alap(), ki = { ...a, ...r, beall: rendezBeall(r.beall) };
  const kotott = ['token', 'hely', 'vege']; for (const k of Object.keys(a)) if (!kotott.includes(k) && alakja(ki[k]) !== alakja(a[k])) ki[k] = a[k]; if (ki.token !== null && typeof ki.token !== 'string') ki.token = null;
  ki.jegyzet = Object.fromEntries(Object.entries({ ...a.jegyzet, ...ki.jegyzet }).map(([k, v]) => [k, k in a.jegyzet && alakja(v) !== alakja(a.jegyzet[k]) ? a.jegyzet[k] : v]));
  const h = ki.hely; if (h && !(typeof h.sz === 'string' && [h.x, h.z, h.yaw].every(Number.isFinite))) ki.hely = null; return ki;
}
export const mentesAllapot = { serult: false, tartalekbol: false };
export function betolt() {
  const olvas = k => { try { const t = localStorage.getItem(k); return t === null ? undefined : rendezMentes(JSON.parse(t)); } catch { return null; } };
  let r = olvas(KULCS); try {
    if (r === null) { mentesAllapot.serult = true; localStorage.setItem(KULCS + '-serult', localStorage.getItem(KULCS)); r = olvas(KULCS + '-elozo'); mentesAllapot.tartalekbol = !!r; }
    else if (r?.hely) localStorage.setItem(KULCS + '-elozo', JSON.stringify(r));
  } catch { /* tele vagy tiltott tároló: a mentés jelzi */ }
  if (r) A = r; return !!r?.hely;
}
export function uj() { const b = A.beall; A = alap(); A.beall = b; mentMost(); }
export function fajlbol(s) { const r = rendezMentes(JSON.parse(s)); if (!r) throw new Error('Ez nem mentésfájl.'); localStorage.setItem(KULCS, JSON.stringify(r)); }

// Események, amelyekhez iratok és lépések tartoznak.
export const van = j => !!A.jel[j] || A.megoldva.includes(j);
export function jel(j) { if (A.jel[j]) return; A.jel[j] = Date.now(); ment(); lepesJel(j); kuld('jel', j); }
export const megoldott = id => A.megoldva.includes(id);

// A szervertől kapott későbbi tartalom csak memóriában él.
export const kesobbi = { parbeszedek: [], fajlok: [], uzenetek: {}, valaszok: {}, faliras: {}, szovegek: {}, szereplok: {}, hangok: {} };
export const T = new Proxy({}, { get: (_, k) => { for (const o of Object.values(kesobbi.szovegek)) if (k in o) return o[k]; return undefined; } });
export const parbeszedek = () => [...PARBESZEDEK, ...kesobbi.parbeszedek];
export const parbeszed = id => parbeszedek().find(p => p.id === id);
export const osszesFajl = () => [...FAJLOK, ...HANGULATI, ...kesobbi.fajlok];
export const fajl = f => osszesFajl().find(x => x.f === f);
export const lathatoFajlok = () => osszesFajl().filter(x => van(x.ny));
export const uzenetek = k => UZENETEK[k] || kesobbi.uzenetek[k] || [];
export const faliras = k => FALIRAS[k] || kesobbi.faliras[k];

export function felvesz(id) { if (!A.taska.includes(id)) { A.taska.push(id); ment(); kuld('taska'); } }
export function letesz(id) { A.taska = A.taska.filter(x => x !== id); ment(); kuld('taska'); }
export const nalam = id => A.taska.includes(id);
export function selejtbe(id) { letesz(id); if (!A.selejt.includes(id)) A.selejt.push(id); ment(); kuld('taska'); }

// Melyik rejtély az aktuális?
export const FO = ['lecsuszott-szam', 'csoposta', 'makett', 'lehetetlen-riasztas', 'atteve-a-valosagra', 'deli-harangszo', 'arnyekmagassag', 'penteki-asztal', 'huszonnegy-lap', 'kezi-szedes'];
export function foFeladat() { return FO.find(id => !megoldott(id)) || kesobbi.parbeszedek.find(p => !p.titok && !megoldott(p.id))?.id || null; }
export function nyitottak() {
  const fo = foFeladat();
  return parbeszedek().filter(p => !megoldott(p.id) && (p.id === fo || (p.titok && (!p.utan || megoldott(p.utan)))));
}
const erintes = {};
export function erint(id) { erintes[id] = Date.now(); if (!A.jel['erintve:' + id]) jel('erintve:' + id); kuld('erint', id); }
// Aki elvégezte egy nyitott feladat egyik lépését, az azon dolgozik. A puszta belépés egy szobába nem számít.
function lepesJel(j) { if (/^(be|erintve):/.test(j)) return; const p = nyitottak().filter(p => p.lepesek.some(l => l[0] === j) && (!p.titok || van('erintve:' + p.id))).sort((a, b) => !!a.titok - !!b.titok)[0]; if (p) erint(p.id); }
export function aktualis(szoba) {
  const ny = nyitottak().sort((a, b) => !!a.titok - !!b.titok);
  const friss = ny.filter(p => Date.now() - (erintes[p.id] || 0) < 600000).sort((a, b) => erintes[b.id] - erintes[a.id])[0];
  return friss || ny.find(p => p.szoba === szoba && (!p.titok || van('erintve:' + p.id))) || ny.find(p => !p.titok) || null;
}
export const felbukkant = () => nyitottak().filter(p => !p.titok || van('erintve:' + p.id));
export const kovLepes = p => p.lepesek.find(([j]) => j === '*' || !van(j));
