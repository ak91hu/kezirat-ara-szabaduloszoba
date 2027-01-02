// Illem: aki látja, hogy a játékos rohangál, tör-zúz, dobálózik, a szemébe világít vagy nyitva hagyja a mosdó ajtaját, kedvesen rászól.
import { Vector3 } from 'three';
import { A, figyel } from '../rendszer/allapot.js';
import { beszedben } from '../rendszer/hang.js';
import { J, jatekosHely } from '../jatek.js';
import * as G from './megjelenites.js';
import { ajtok, fulkeajtok } from './ajtolap.js';
import { hallgass, mond, szereplok } from './szereplok.js';
export const MOSDOK = ['vendegferfi', 'vendegnoi', 'noimosdo', 'ferfimosdo', 'emeletimosdo', 'pincemosdo'], FUTAS = 2.7; // m/s fölött futás
const SZUNET = { fut: 35, tor: 6, dob: 25, lampa: 40, wc: 12 }, MOZDULAT = { fut: 'mutat', tor: 'vallvon', dob: 'mutat', lampa: 'legy', wc: 'mutat' };
const utolso = {}; let ora = 0, var_ = null, fut = 0, feny = 0, bent = 0, fulke = 0, szoltak = {}, hol = null, ex = null, ez = null;
// A rászólás pár másodpercig vár a sorára; a törés fontosabb, mint a dobás, amelyik okozta.
const kerj = (fajta, kesik = 0.4) => { if (ora - (utolso[fajta] ?? -99) < SZUNET[fajta] || (var_ && fajta !== 'tor')) return; var_ = { fajta, tol: ora + kesik, ig: ora + kesik + 5 }; };
figyel('dob', () => kerj('dob', 1.4)); figyel('tort', () => kerj('tor', 0.7));
// A mosdó ajtaján át kiabálni is lehet, a többihez látni kell a játékost.
function tanu(fajta) {
  const { p } = jatekosHely(), t = n => Math.hypot(p.x - n.x, p.z - n.z); return szereplok.filter(n => n.o && n.h.raszol[fajta] && Math.abs(n.y - p.y) < 1 && (fajta === 'wc' ? t(n) < 18 : t(n) < 9 && J.lathato.includes(n.s))).sort((a, b) => t(a) - t(b))[0];
}
// A zseblámpa akkor zavar, ha 5 méteren belül valakinek az arcára irányul.
const arcba = () => { const c = G.kamera, d = c.getWorldDirection(new Vector3()); return szereplok.some(n => { if (!n.o || !J.lathato.includes(n.s)) return false; const e = new Vector3(n.x, n.y + 1.5, n.z).sub(c.position), t = e.length(); return t < 5 && e.dot(d) / t > 0.985; }); };
const fulkeben = p => fulkeajtok.find(d => { const be = (p.x - d.fix) * -d.ir; return d.sz === J.sz && be > 0.1 && be < 1.4 && Math.abs(p.z - d.k) < 0.5; });
export function illem(dt) {
  ora += dt; const { p } = jatekosHely(), v = ex === null || !dt ? 0 : Math.hypot(p.x - ex, p.z - ez) / dt; ex = p.x; ez = p.z; if (J.mod !== 'jatek' || !A.beall.megszolitas) { var_ = null; fut = feny = 0; return; }
  if (hol !== J.sz) { hol = J.sz; bent = fulke = 0; szoltak = {}; }
  fut = v > FUTAS && v < 8 ? fut + dt : Math.max(0, fut - dt * 2); if (fut > 1.2 && tanu('fut')) { fut = 0; kerj('fut', 0); }
  feny = J.zseb && arcba() ? feny + dt : 0; if (feny > 1.6) { feny = 0; kerj('lampa', 0); }
  if (MOSDOK.includes(J.sz?.id)) {
    bent += dt; const f = fulkeben(p); fulke = f?.cel ? fulke + dt : 0; if (fulke > 1.8 && !szoltak.fulke) { szoltak.fulke = 1; kerj('wc', 0); }
    if (bent > 2.5 && !szoltak.ajto && ajtok.some(d => d.cel && (d.a === J.sz.id || d.b === J.sz.id) && Math.hypot(p.x - (d.vz ? d.k : d.fix), p.z - (d.vz ? d.fix : d.k)) > 1.3)) { szoltak.ajto = 1; kerj('wc', 0); }
  }
  if (!var_ || ora < var_.tol) return; const { fajta, ig } = var_; if (ora > ig) { var_ = null; return; } if (beszedben()) return; var_ = null;
  const n = tanu(fajta); if (!n) return; utolso[fajta] = ora; hallgass(25); const sz = A.ertek.illem ||= {}, k = `${n.h.id}:${fajta}`, l = n.h.raszol[fajta]; sz[k] = (sz[k] ?? -1) + 1; const en = mond(n, l[sz[k] % l.length], MOZDULAT[fajta]); en.then(() => { if (n.beszel === 0.5 && J.mod === 'jatek') n.beszel = 0; });
}
