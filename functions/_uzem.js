// Az üzemeltető statisztikája: a játékosok gépe ide küldi a számait, az üzemeltetői lap innen olvas. Az adattár a Cloudflare D1, helyben ugyanaz az SQL fut egy fájlon.
import { PARBESZEDEK } from '../content/parbeszedek.js';
import { FAJLOK, HANGULATI } from '../content/fajlok.js';
import { fa, jatekido, rendez, teljesebb } from '../src/rendszer/statfa.js';
import * as T from './_titkos.js';
export const MERETHATAR = 900000;
const AZ = /^[a-z0-9]{6,16}$/, MI = /^[a-z]{1,12}$/, ORANKENT_UJ = 300;
const TABLAK = [
  'CREATE TABLE IF NOT EXISTS jatekos (az TEXT PRIMARY KEY, sorszam INTEGER NOT NULL, elso INTEGER NOT NULL, utolso INTEGER NOT NULL, cimke TEXT, adat TEXT NOT NULL, kivonat TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS proba (ki TEXT NOT NULL, t INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS esemeny (az TEXT NOT NULL, t INTEGER NOT NULL, mi TEXT NOT NULL, mit TEXT NOT NULL, PRIMARY KEY (az, t, mi, mit)) WITHOUT ROWID'
];
const kesz = new WeakSet();
async function tablak(db) { if (kesz.has(db)) return; for (const s of TABLAK) await db.prepare(s).run(); kesz.add(db); }
const egy = (db, s, ...a) => db.prepare(s).bind(...a).first(), mind = async (db, s, ...a) => (await db.prepare(s).bind(...a).all()).results, fut = (db, s, ...a) => db.prepare(s).bind(...a).run();
const szov = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : ''), osszes = o => Object.values(o || {}).reduce((a, b) => a + (fa(b) ? 0 : b), 0);

const gepe = g => ({ ...Object.fromEntries(['bongeszo', 'rendszer', 'kijelzo', 'ablak', 'nyelv', 'minoseg'].map(k => [k, szov(g?.[k], 90)])), fps: Number.isFinite(g?.fps) ? Math.round(g.fps) : null, hibak: (Array.isArray(g?.hibak) ? g.hibak : []).slice(-10).map(h => szov(h, 300)).filter(Boolean) });
const allasa = a => ({ rejt: szov(a?.rejt, 40), szoba: szov(a?.szoba, 40), vege: szov(a?.vege, 20), megoldva: (Array.isArray(a?.megoldva) ? a.megoldva : []).slice(0, 60).map(x => szov(x, 40)) });
// A lista ebből dolgozik, hogy ne kelljen minden játékos teljes adatát letölteni.
export function kivonat(s, { nev, gep, allas }) {
  const m = s.o.mind || {}, menet = Object.values(s.o.menet || {}).map(x => x.ido || 0).filter(x => x >= 1), rejt = {};
  for (const [id, r] of Object.entries(m.rejt || {})) rejt[id] = { ido: r.ido || 0, teves: r.teves || 0, sugo: r.sugo || 0 };
  for (const j of Object.values(s.mn.rejt || {})) for (const [id, t] of Object.entries(j)) { const r = rejt[id] ||= { ido: 0, teves: 0, sugo: 0 }; r.kesz = Math.min(r.kesz || Infinity, t); }
  return {
    nev, gep, allas, ido: jatekido(s), szunet: m.ido?.szunet || 0, hatter: m.ido?.hatter || 0, menetek: menet.length, leghosszabb: Math.max(0, ...menet), kezdet: s.mn.kezdet || 0, jatekok: Object.keys(s.mn).filter(k => /^j\d/.test(k)).length,
    nap: s.o.nap || {}, ora: m.ora || {}, mod: m.mod || {}, szoba: Object.fromEntries(Object.entries(m.szoba || {}).map(([k, v]) => [k, v.ido || 0])), rejt, ember: m.ember || {}, vege: m.vege || {}, teves: osszes(Object.fromEntries(Object.entries(rejt).map(([k, v]) => [k, v.teves]))), sugo: osszes(m.sugo), iratok: Object.keys(m.irat || {}).length, tav: osszes(m.tav), be: Object.keys(s.mn.be || {})
  };
}

async function fogad(db, be) {
  const s = rendez(be.s); if (!s || !AZ.test(s.az)) return [400, { hiba: 'Hibás statisztika.' }];
  const most = Date.now(), r = await egy(db, 'SELECT adat, kivonat FROM jatekos WHERE az = ?1', s.az);
  if (!r && (await egy(db, 'SELECT COUNT(*) AS n FROM jatekos WHERE elso > ?1', most - 3600000)).n >= ORANKENT_UJ) return [429, { hiba: 'Most túl sok az új játékos.' }];
  const teljes = r ? teljesebb(JSON.parse(r.adat), s) : s, adat = JSON.stringify(teljes); if (adat.length > MERETHATAR * 2) return [413, { hiba: 'Túl nagy.' }];
  const kiv = JSON.stringify(kivonat(teljes, { nev: szov(be.nev, 40), gep: gepe(be.gep), allas: allasa(be.allas) }));
  await fut(db, 'INSERT INTO jatekos (az, sorszam, elso, utolso, adat, kivonat) VALUES (?1, (SELECT COALESCE(MAX(sorszam), 0) + 1 FROM jatekos), ?2, ?2, ?3, ?4) ON CONFLICT (az) DO UPDATE SET utolso = ?2, adat = ?3, kivonat = ?4', s.az, most, adat, kiv);
  const e = (Array.isArray(be.esemenyek) ? be.esemenyek : []).slice(0, 500).filter(x => Array.isArray(x) && Number.isInteger(x[0]) && x[0] > 1.7e12 && x[0] < most + 86400000 && MI.test(x[1])).map(x => [x[0], x[1], szov(x[2], 200)]);
  if (e.length) await fut(db, "INSERT OR IGNORE INTO esemeny (az, t, mi, mit) SELECT ?1, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]') FROM json_each(?2)", s.az, JSON.stringify(e));
  return [200, { ok: true }];
}
async function torol(db, az) { if (!AZ.test(az || '')) return [400, { hiba: 'Hibás azonosító.' }]; await fut(db, 'DELETE FROM esemeny WHERE az = ?1', az); await fut(db, 'DELETE FROM jatekos WHERE az = ?1', az); return [200, { ok: true }]; }

// A kulcsok lenyomatát hasonlítja, így a válaszidőből nem olvasható ki, meddig jó egy próba.
async function kulcsJo(adott, kell) { const h = async x => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x))), [a, b] = await Promise.all([h(adott), h(kell)]); let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; }
const nevek = () => ({
  rejt: [...PARBESZEDEK, ...T.PARBESZEDEK].map(p => ({ id: p.id, nev: p.nev, mellek: !!p.titok })), sor: T.LANC,
  irat: Object.fromEntries([...FAJLOK, ...HANGULATI, ...T.FAJLOK].map(f => [f.f.replace(/\./g, '_'), f.c || f.f])), vege: Object.fromEntries(Object.entries(T.BEFEJEZESEK).map(([k, v]) => [k, v.cim]))
});
const sorbol = r => ({ az: r.az, sorszam: r.sorszam, elso: r.elso, utolso: r.utolso, cimke: r.cimke || '', ...JSON.parse(r.kivonat) });

// Jelszópróbálgatás ellen: ugyanarról a címről negyedóránként legfeljebb ennyi hibás belépés; a cím csak lenyomatként marad meg.
const PROBA = 10, NEGYED = 900000, ekezetes = s => { try { return decodeURIComponent(s); } catch { return s; } };
async function beleptet(db, jegy, kulcs, cim) {
  const ki = cim && [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('proba:' + cim)))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''), t = Date.now();
  if (ki) { await tablak(db); if ((await egy(db, 'SELECT COUNT(*) AS n FROM proba WHERE ki = ?1 AND t > ?2', ki, t - NEGYED)).n >= PROBA) return [429, { hiba: 'Túl sok hibás próbálkozás. Negyedóra múlva újra lehet.' }]; }
  const a = String(jegy || '').replace(/^Bearer /, ''), k = kulcs.trim(); if (await kulcsJo(a, k) || await kulcsJo(ekezetes(a), k)) return null;
  if (ki && a) { await fut(db, 'DELETE FROM proba WHERE t < ?1', t - NEGYED); await fut(db, 'INSERT INTO proba (ki, t) VALUES (?1, ?2)', ki, t); } return [401, { hiba: 'Hibás jelszó.' }];
}
// ut: az /api/ utáni rész. Visszaadja a [állapotkód, válasz] párt, vagy nullt, ha nem ide tartozik.
export async function kezelUzem(ut, be, { db, kulcs, jegy, cim }) {
  if (!/^(statisztika|uzemelteto)(\/|$)/.test(ut)) return null; if (!db) return [503, { hiba: 'Nincs beállítva az adattár.' }]; if (!fa(be)) return [400, { hiba: 'Hibás kérés.' }];
  if (ut.startsWith('uzemelteto')) { if (!kulcs) return [503, { hiba: 'Nincs beállítva az üzemeltetői jelszó.' }]; const nem = await beleptet(db, jegy, kulcs, cim); if (nem) return nem; }
  await tablak(db);
  if (ut === 'statisztika') return fogad(db, be);
  if (ut === 'statisztika/torol' || ut === 'uzemelteto/torol') return torol(db, be.az);
  if (ut === 'uzemelteto/lista') return [200, { most: Date.now(), nevek: nevek(), jatekosok: (await mind(db, 'SELECT az, sorszam, elso, utolso, cimke, kivonat FROM jatekos ORDER BY utolso DESC')).map(sorbol) }];
  if (ut === 'uzemelteto/jatekos') {
    const r = await egy(db, 'SELECT * FROM jatekos WHERE az = ?1', String(be.az || '')); if (!r) return [404, { hiba: 'Nincs ilyen játékos.' }];
    return [200, { most: Date.now(), jatekos: sorbol(r), s: JSON.parse(r.adat), esemenyek: (await mind(db, 'SELECT t, mi, mit FROM esemeny WHERE az = ?1 ORDER BY t DESC LIMIT 5000', r.az)).map(e => [e.t, e.mi, e.mit]) }];
  }
  if (ut === 'uzemelteto/cimke') { await fut(db, 'UPDATE jatekos SET cimke = ?2 WHERE az = ?1', String(be.az || ''), szov(be.cimke, 60)); return [200, { ok: true }]; }
  return null;
}
