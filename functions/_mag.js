// A játékállapot aláírása és a válaszok ellenőrzése. A megoldások a titkos csomagból jönnek.
import { hangKulcs } from '../src/rendszer/hangkulcs.js';
import * as T from './_titkos.js';
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const kulcs = k => crypto.subtle.importKey('raw', enc.encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export async function alair(megoldva, titok) {
  const t = b64(enc.encode(JSON.stringify({ m: megoldva })));
  return t + '.' + b64(await crypto.subtle.sign('HMAC', await kulcs(titok), enc.encode(t)));
}
export async function olvas(token, titok) {
  if (typeof token !== 'string' || !token.includes('.')) return [];
  const [t, a] = token.split('.');
  try {
    if (!await crypto.subtle.verify('HMAC', await kulcs(titok), ub64(a), enc.encode(t))) return [];
    return JSON.parse(new TextDecoder().decode(ub64(t))).m;
  } catch { return []; }
}
export function nyitott(id, m) {
  const f = T.MEGOLDASOK[id];
  if (!f) return false;
  if (f.elo) return m.includes(f.elo);
  const i = T.LANC.indexOf(id);
  return i === 0 || m.includes(T.LANC[i - 1]);
}
export function csomag(m) {
  const szurt = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => m.includes(k)));
  return {
    parbeszedek: T.PARBESZEDEK.filter(p => m.includes(p.cs)), fajlok: T.FAJLOK.filter(p => m.includes(p.cs)),
    uzenetek: szurt(T.UZENETEK), valaszok: szurt(T.VALASZOK), faliras: szurt(T.FALIRAS), szovegek: szurt(T.SZOVEGEK), szereplok: szurt(T.SZEREPLOK), hangok: Object.assign({}, ...Object.values(szurt(T.HANGOK)))
  };
}
const BEF_KELL = { masodik: 'kezi-szedes', csendes: 'beragadt-lap', nevvel: 'cimlap', stet: 'cimlap' };

export async function kezel(ut, be, titok) {
  const m = await olvas(be.token, titok);
  if (ut === 'allapot') return { megoldva: m, csomag: csomag(m) };
  if (ut === 'ellenoriz') {
    if (!nyitott(be.feladat, m)) return { ok: false, zarva: true };
    const f = T.MEGOLDASOK[be.feladat], v = be.valasz || {};
    const e = f.hash ? await hashEgyezik(f.hash, v) : f.ok(v);
    if (e === true) {
      const uj = m.includes(be.feladat) ? m : [...m, be.feladat];
      return { ok: true, megoldva: uj, token: await alair(uj, titok), csomag: csomag(uj) };
    }
    if (e === 'csendes') return { ok: false, befejezes: T.BEFEJEZESEK.csendes };
    return { ok: false, resz: e === 'resz' || !!f.resz?.(v) || !!(f.reszHash && await hashEgyezik(f.reszHash, v)) };
  }
  if (ut === 'megoldas') return nyitott(be.feladat, m) && T.MEGOLDASOK[be.feladat].sz ? { szoveg: T.MEGOLDASOK[be.feladat].sz, hangok: Object.fromEntries(T.MEGOLDASOK[be.feladat].sz.split('\n').map(s => [hangKulcs(s), T.HANGOK['*']?.[hangKulcs(s)]]).filter(x => x[1])) } : { szoveg: null };
  if (ut === 'befejezes') return m.includes(BEF_KELL[be.melyik]) ? { befejezes: T.BEFEJEZESEK[be.melyik] } : { befejezes: null };
  return null;
}
export async function lenyomat(v) {
  const r = o => o && typeof o === 'object' && !Array.isArray(o) ? '{' + Object.keys(o).sort().map(k => k + ':' + r(o[k])).join() + '}' : JSON.stringify(o);
  return b64(await crypto.subtle.digest('SHA-256', enc.encode('orszo|' + r(v))));
}
const hashEgyezik = async (h, v) => h.includes(await lenyomat(v));
