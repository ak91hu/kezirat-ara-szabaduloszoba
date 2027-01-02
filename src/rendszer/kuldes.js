// A játék statisztikája a készítőhöz: percenként és kilépéskor küldi a számokat és az eseménynaplót. Kikapcsolva semmi nem megy el, és a játék a küldéstől sosem függ.
import { A, aktualis, figyel, kuld } from './allapot.js';
import { hibalista } from './hiba.js';
const KULCS = 'kezirat-ara-kuldes', SOROK = 1500, BUCSU = 60000; // a lap bezárásakor a böngésző legfeljebb 64 kB-ot visz el
const olvas = () => { try { const r = JSON.parse(localStorage.getItem(KULCS)); return { be: r?.be !== false, nev: typeof r?.nev === 'string' ? r.nev : '', sor: Array.isArray(r?.sor) ? r.sor : [] }; } catch { return { be: true, nev: '', sor: [] }; } };
export const K = olvas(); let J = null, S = null, megy = false, teljes = false, kepdb = 0, kepido = 0, varakozo = 0;
const ir = () => { try { localStorage.setItem(KULCS, JSON.stringify(K)); } catch { /* tele tároló: a napló a memóriában marad */ } };
// Az automatikus próbák ne kerüljenek a valódi játékosok közé.
const szabad = () => K.be && (!navigator.webdriver || globalThis.__kuldes);
export function esemeny(mi, mit = '') { if (!szabad() || !J?.kesz || J.mod === 'cim' && mi !== 'be') return; K.sor.push([Date.now(), mi, String(mit).slice(0, 200)]); if (K.sor.length > SOROK) K.sor.splice(0, K.sor.length - SOROK); clearTimeout(varakozo); varakozo = setTimeout(ir, 1000); }
const bongeszo = ua => (ua.match(/(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/g) || []).map(x => x.split('/')).sort((a, b) => 'Edg OPR Firefox Chrome Version'.indexOf(a[0]) - 'Edg OPR Firefox Chrome Version'.indexOf(b[0])).map(([n, v]) => `${{ Edg: 'Edge', OPR: 'Opera', Version: 'Safari' }[n] || n} ${v}`)[0] || 'Ismeretlen';
const rendszer = ua => (/Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Ismeretlen');
const gep = () => ({ bongeszo: bongeszo(navigator.userAgent), rendszer: rendszer(navigator.userAgent), kijelzo: `${screen.width} × ${screen.height}`, ablak: `${innerWidth} × ${innerHeight}`, nyelv: navigator.language, minoseg: J.minoseg?.() || A.beall.grafika, fps: kepido > 5000 ? kepdb * 1000 / kepido : null, hibak: hibalista().map(h => `${h.hol}: ${h.m}${h.db > 1 ? ` (${h.db}×)` : ''}`) });
// Küldés után elég a most futó játék és alkalom: a szerver a korábbiakat megőrzi, és minden számból a nagyobbat tartja meg.
function resz(s) { const j = 'j' + (A.jel.kezdet || 0), m = S.menet, f = t => ({ ...Object.fromEntries(Object.entries(t).filter(([k]) => !/^j\d/.test(k) && k !== 'menet' || k === j)), menet: t.menet?.[m] !== undefined ? { [m]: t.menet[m] } : {} }); return { v: 1, az: s.az, o: f(s.o), mn: f(s.mn), mx: f(s.mx) }; }
const level = (db, mind) => JSON.stringify({ s: mind ? S.osszes() : resz(S.osszes()), nev: K.nev, gep: gep(), allas: { rejt: A.vege ? '' : aktualis(J.sz?.id)?.id || '', szoba: J.sz?.id || '', vege: A.vege || '', megoldva: A.megoldva }, esemenyek: K.sor.slice(0, db) });
const posta = (ut, body, keepalive = false) => fetch('/api/' + ut, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive, signal: keepalive ? undefined : AbortSignal.timeout(20000) });
export async function kuldMost(bucsu) {
  if (!szabad() || !J?.kesz || !S.jatekido(S.osszes()) || (megy && !bucsu)) return false; ir();
  if (bucsu) { let b = level(K.sor.length, false); if (b.length * 1.1 > BUCSU) b = level(0, false); if (b.length * 1.1 < BUCSU) posta('statisztika', b, true).catch(() => {}); return true; } // a napló a tárolóban is megmarad, a következő indulás pótolja
  megy = true; const db = Math.min(500, K.sor.length);
  try { const utolso = K.sor[db - 1], r = await posta('statisztika', level(db, !teljes)); if (!r.ok) return false; teljes = true; if (utolso) { const i = K.sor.indexOf(utolso); K.sor.splice(0, i + 1); } ir(); return true; } catch { return false; } finally { megy = false; }
}
export function kapcsol(be) { K.be = be; teljes = false; if (!be) K.sor.length = 0; ir(); kuld('kuldes'); }
export function nevez(nev) { K.nev = nev.trim().slice(0, 40); ir(); }
// Törli a készítőnél lévő adatot, és kikapcsolja a küldést, különben a következő percben újra odakerülne.
export async function torolTavol() { const r = await posta('statisztika/torol', JSON.stringify({ az: S.osszes().az })); if (!r.ok) throw new Error(String(r.status)); kapcsol(false); }
export function indul(j, stat) {
  J = j; S = stat; let e = 0, hely = null, bent = false; J.orak.push(() => { const m = performance.now(), d = m - e; e = m; if (d > 0 && d < 1000 && J.mod === 'jatek' && !document.hidden) { kepdb++; kepido += d; } });
  const belep = () => { if (bent || J.mod === 'cim') return; bent = true; esemeny('be', J.sz?.id || ''); setTimeout(kuldMost, 8000); }; setInterval(() => { belep(); }, 1000); setInterval(() => { if (bent && !document.hidden) kuldMost(); }, 60000);
  const sz = (ev, mi, f = x => x) => figyel(ev, (...a) => { belep(); const v = f(...a); if (v !== null) esemeny(mi, v); });
  sz('szoba', 'szoba', id => (id === hely ? null : (hely = id))); sz('olvas', 'irat', f => f.replace(/\./g, '_')); sz('megszolit', 'ember'); sz('hivas', 'hivas'); sz('panel-nyit', 'panel'); sz('foto', 'foto', () => ''); sz('tort', 'tort', () => '');
  sz('proba', 'valasz', (id, ok, v) => `${id}|${ok ? 1 : 0}|${JSON.stringify(v ?? null)}`); sz('sugo', 'sugo', (id, hol) => `${id || ''}|${hol}`); figyel('megoldva', () => setTimeout(kuldMost, 500)); sz('vege', 'vege'); figyel('vege', () => setTimeout(kuldMost, 500));
  document.addEventListener('visibilitychange', () => { if (!bent) return; esemeny(document.hidden ? 'hatter' : 'vissza'); if (document.hidden) kuldMost(true); }); addEventListener('pagehide', () => { if (!bent) return; esemeny('ki'); kuldMost(true); });
}
