// A mosdók vendégei: amikor a játékos benyit, valaki épp meghúzza a láncot, kijön a fülkéből, aztán kezet mos. Egy úr a tükör előtt fütyörészik, egy másik a piszoárnál végez.
import * as THREE from 'three';
import { beszedben, dallam, zaj } from '../rendszer/hang.js';
import { J, hely, jatekosHely } from '../jatek.js';
import { fulkeajtok } from './ajtolap.js';
import { TOBBI, ajtaja, dol, felejtTobbi, fordul, karok, lep, megszolal, megy, sima } from './jelenetek.js';
const V = THREE.Vector3, PI = Math.PI, MOZDUL = { nyul: 0.75, huz: 1.05, enged: 1.5, vege: 2.3 };
// csap: melyik mosdókagylóhoz megy; ut: a fülke előtti pont és a kerülők; kesik: ennyivel a másik után kezd (mp)
export const UTAK = {
  petra: { csap: 0, ut: [[-11.02, 3.6]] }, bela: { csap: 0, ut: [[-12.98, 2.43]] }, dezi: { csap: 0, ut: [[-3.72, -5.98], [-3.4, -5.22], [-2.85, -4.95]] }, sanyi: { csap: 0, ut: [[-1.24, -9.56], [-1.0, -8.5], [-0.95, -7.6]], kesik: 3.2 },
  ede: { csap: 1, ut: [[10.5, 1.66]] }, tarik: { csap: 1, ut: [[16.12, 3.14]] }, samuel: { csap: 2, ut: [[-0.6, -5.4]] }
};
// A fülke, amelyikben áll: a vécé, a lánc és az ajtó a helyiség berendezéséből adódik.
function fulke(n) { if (n.fulke) return n.fulke; const w = [...n.s.r.wck].sort((a, b) => Math.hypot(a.x - n.h.x, a.z - n.h.z) - Math.hypot(b.x - n.h.x, b.z - n.h.z))[0]; return n.fulke = { ...w, ajto: fulkeajtok.find(d => d.sz === n.s && Math.abs(d.k - w.z) < 0.3) }; }
const felejt = n => { n.lepes = 'var'; n.mi = n.mosW = n.huzW = n.fogW = n.oblitett = n.nyitva = n.pont = 0; n.x = n.h.x; n.z = n.h.z; n.ir = n.h.ir; if (n.fulke?.ajto && n.h.id !== 'petra') n.fulke.ajto.cel = 0; felejtTobbi(n); };
// A lánc útja: a kéz elindul érte, meghúzza, elengedi.
function huz(n, l, oblit) { const t = n.mi; n.huzW = sima(t / MOZDUL.nyul) * (1 - sima((t - MOZDUL.enged) / 0.7)); if (l) l.position.y = l.userData.y - 0.07 * sima((t - MOZDUL.nyul) / 0.25) * (1 - sima((t - MOZDUL.huz - 0.2) / 0.3)); if (t > MOZDUL.huz - 0.1 && !n.oblitett) { n.oblitett = 1; oblit(); } if (t <= MOZDUL.vege) return false; n.huzW = 0; return true; }
// A mosdókagylóhoz megy, megmossa a kezét, aztán ott marad.
function mosakszik(n, dt, p, kozel, fele) {
  const u = UTAK[n.h.id], cs = n.s.r.csapok[u.csap], all = [cs.x + Math.sin(cs.ry) * 0.637, cs.z + Math.cos(cs.ry) * 0.637], ir = fordul(cs.ry + PI);
  if (n.lepes === 'ki') { const d = n.fulke?.ajto; if (d && !n.pont) { if (!d.cel) d.cel = 1; if (d.nyit < 0.85) return { ir: fordul(n.h.ir + PI), jar: 0 }; } const ut = [...u.ut, all], m = megy(n, ut[n.pont || 0], dt, p); if (m) return m; n.pont = (n.pont || 0) + 1; if (n.pont >= ut.length) lep(n, 'mos'); return { ir: n.ir, jar: 0 }; }
  if (n.lepes === 'mos') { if (Math.abs(fordul(ir - n.ir)) > 0.25) n.mi = 0; else if (n.mi > 0.6 && !n.nyitva) { n.nyitva = 1; cs.nyit(); } n.mosW = sima(n.mi / 0.8) * (1 - sima((n.mi - 3.9) / 0.8)); if (n.mi > 4.8) lep(n, 'kesz'); return { ir, jar: 0 }; }
  return { ir: kozel ? fele : ir, jar: 0 };
}
// Indul, ha nyílik az ajtó: megvárja, míg a játékos belép, de legfeljebb egy másodpercig.
function indul(n, dt) { if (n.lepes === 'var') { if (ajtaja(n.s.id).nyit > 0.3 || J.sz === n.s) lep(n, 'keszul'); return true; } if (n.lepes === 'keszul') { const k = UTAK[n.h.id].kesik || 0; if (n.mi > (J.sz === n.s ? 0.3 : 1) + k) lep(n, 'huz'); return true; } return false; }
// Akinek a karja innen nem ér el a láncig, derékból odahajol. A derék állását a következő képkockán visszaadja, ha a mozdulat nem írta felül.
const v1 = new V(), v2 = new V(), v3 = new V();
function nyujt(n, cel) { const [a, b, k] = karok(n)[1], g = n.derek ||= n.o.getObjectByName('Spine'); if (n.derekUj?.equals(g.quaternion)) g.quaternion.copy(n.derekAlap); n.derekAlap = g.quaternion.clone(); n.g.updateMatrixWorld(true); for (let i = 0; i < 12; i++) { a.getWorldPosition(v1); b.getWorldPosition(v2); k.getWorldPosition(v3); if (v1.distanceTo(cel) < (v1.distanceTo(v2) + v2.distanceTo(v3)) * 0.97) break; dol(n, 0.05 * n.huzW, g); } n.derekUj = g.quaternion.clone(); }
const JEL = {
  ...TOBBI,
  futty: [(n, dt, p, kozel) => ({ ir: n.beszel || kozel ? Math.atan2(p.x - n.x, p.z - n.z) : n.h.ir, jar: 0 })],
  oblit: [(n, dt, p, kozel) => {
    const fele = Math.atan2(p.x - n.x, p.z - n.z), f = fulke(n); if (indul(n, dt)) return { ir: n.h.ir, jar: 0 };
    if (n.lepes === 'huz') { if (huz(n, f.lanc, () => zaj('oblit', hely(f.lanc), 1.5))) lep(n, 'ki'); return { ir: n.h.ir, jar: 0 }; } if (n.beszel) return { ir: fele, jar: 0 }; return mosakszik(n, dt, p, kozel, fele);
  }, (n, kar) => { if (n.huzW) { const l = fulke(n).lanc; dol(n, 0.2 * n.huzW); l.getWorldPosition(c); c.y -= l.userData.h - 0.05; nyujt(n, c); kar(karok(n)[1], c, n.huzW); } else mos(n, kar); }],
  // Háttal áll a piszoárnak; befejezi, rendbe teszi a ruháját, öblít, és csak utána fordul meg.
  piszoar: [(n, dt, p, kozel) => {
    const fele = Math.atan2(p.x - n.x, p.z - n.z); n.fogW = ['var', 'keszul', 'zar'].includes(n.lepes) ? 1 : 0; if (n.lepes === 'var') { if (ajtaja(n.s.id).nyit > 0.3 || J.sz === n.s) lep(n, 'zar'); return { ir: n.h.ir, jar: 0 }; }
    if (n.lepes === 'zar') { if (n.mi > 0.9 && !n.cip) { n.cip = 1; zaj('cipzar', [n.x, n.y + 1, n.z], 1); } n.fogW = 1 - sima((n.mi - 1.2) / 0.5); if (n.mi > 1.7) { n.cip = 0; lep(n, 'huz'); } return { ir: n.h.ir, jar: 0 }; }
    if (n.lepes === 'huz') { if (huz(n, null, n.s.r.vizelde)) { lep(n, 'ki'); megszolal(n); } return { ir: n.h.ir, jar: 0 }; } if (n.beszel) return { ir: fele, jar: 0 }; return mosakszik(n, dt, p, kozel, fele);
  }, (n, kar) => { if (n.fogW > 0) { const k = karok(n), m = n.h.cm / 180; [0, 1].forEach(i => kar(k[i], n.g.localToWorld(c.set((i ? -1 : 1) * 0.05, 0.93 * m, 0.2)), n.fogW)); } else if (n.huzW) { dol(n, 0.06 * n.huzW); kar(karok(n)[1], c.set(0.33, n.y + 1.69 - 0.05 * sima((n.mi - 0.75) / 0.25), -5.11), n.huzW); } else mos(n, kar); }]
};
JEL.lanc = JEL.oblit;
export function jelenet(n, dt, p, kozel) { n.lepes ||= 'var'; n.mi = (n.mi || 0) + dt; return JEL[n.h.jelenet][0](n, dt, p, kozel); }
// A kéz a lánc fogantyúján, a csap alatt vagy egy kellékén. kar: a szereplők közös karmozgatója.
const c = new V();
function mos(n, kar) { const w = n.mosW; if (!(w > 0)) return; dol(n, 0.24 * w); karok(n).forEach((k, i) => kar(k, n.g.localToWorld(c.set((i ? -1 : 1) * (0.035 + 0.012 * Math.sin(n.ido * 7)), 0.95 + 0.012 * Math.cos(n.ido * 7 + i * 2), 0.4)), w)); }
// A kéz célja és súlya csak folyamatosan változhat: jelenetváltáskor, beszéd közben sem ugrik.
export function jelenetKez(n, kar) {
  n.g.updateMatrixWorld(true); const kez = n.kezut ||= [0, 1].map(() => ({ cel: new V(), w: 0, uj: new V(), uw: 0 })), dt = Math.min(0.1, Math.max(0, n.ido - (n.kezIdo ?? n.ido))); n.kezIdo = n.ido; for (const k of kez) k.uw = 0;
  JEL[n.h.jelenet][1]?.(n, (k, cel, w) => { const q = kez[karok(n).indexOf(k)]; q.uw = w; n.g.worldToLocal(q.uj.copy(cel)); });
  kez.forEach((q, i) => { if (q.uw > 0) { if (q.w < 0.02) q.cel.copy(q.uj); else { const d = q.cel.distanceTo(q.uj); q.cel.lerp(q.uj, d > 1e-4 ? Math.min(1, dt * 2.4 / d) : 1); } } q.w += Math.min(dt * 3.5, Math.max(-dt * 3.5, q.uw - q.w)); if (q.w > 0.005) kar(karok(n)[i], n.g.localToWorld(v1.copy(q.cel)), q.w); });
}
// Füttyszó: a mosdóból, és tompábban a ruhatárból is hallani. Beszéd közben elhallgat.
let szol = null, var_ = 1.5;
export function mosdoLep(szereplok, dt) {
  const fu = szereplok.find(n => n.h.jelenet === 'futty'), itt = J.sz?.id, bent = itt === 'vendegferfi', hallik = fu?.o && (bent || itt === 'ruhatar') && (J.mod === 'jatek' || J.mod === 'vizsgal') && !fu.beszel && !beszedben();
  if (szol && (!hallik || szol.vege())) { if (!hallik) szol.all(); szol = null; var_ = 2.5 + Math.random() * 3; }
  if (!szol && hallik && (var_ -= dt) < 0) { szol = dallam('futty', [fu.x, 1.6, fu.z], bent ? 1.1 : ajtaja('vendegferfi').nyit > 0.2 ? 1.4 : 0.55); var_ = 3; } if (fu) fu.futtyol = !!szol;
  // Ha a játékos elment és az ajtó is csukva, legközelebb elölről kezdődik.
  for (const n of szereplok) if (n.h.jelenet && n.lepes && n.lepes !== 'var') { const messze = J.sz !== n.s && !J.lathato.includes(n.s) && !ajtaja(n.s.id).nyit && !n.beszel && Math.abs(jatekosHely().p.x - n.x) + Math.abs(jatekosHely().p.y - n.y) > 2; n.tavol = messze ? (n.tavol || 0) + dt : 0; if (n.tavol > 25) { n.tavol = 0; felejt(n); } }
}
