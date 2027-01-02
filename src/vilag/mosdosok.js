// A földszinti mosdók két vendége. Az úr a tükör előtt fütyörészik; a hölgy akkor húzza meg a láncot, amikor a játékos benyit, aztán kezet mos.
import * as THREE from 'three';
import { beszedben, dallam, zaj } from '../rendszer/hang.js';
import { J, hely, jatekosHely } from '../jatek.js';
import { ajtok } from './ajtolap.js';
const V = THREE.Vector3, fordul = a => Math.atan2(Math.sin(a), Math.cos(a)), sima = t => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); }, ajto = id => ajtok.find(d => d.id === id);
const MOZDUL = { nyul: 0.75, huz: 1.05, enged: 1.5, vege: 2.3 }, UT = [[-11.02, 3.6], [-10.1, 3.74]];
// Egy lépés a cél felé; a játékost kikerülni nem tudja, ezért megáll előtte.
function megy(n, [cx, cz], dt, p) {
  const ux = cx - n.x, uz = cz - n.z, u = Math.hypot(ux, uz); if (u < 0.05) return null; const ir = Math.atan2(ux, uz); if (Math.abs(fordul(ir - n.ir)) > 0.5) return { ir, jar: 0 };
  n.seb += (Math.min(n.sebes, 0.3 + u * 1.5) - n.seb) * Math.min(1, dt * 3.5); const l = Math.min(u, n.seb * dt), x = n.x + ux / u * l, z = n.z + uz / u * l, t = Math.hypot(p.x - x, p.z - z); if (t < 0.55 && t < Math.hypot(p.x - n.x, p.z - n.z)) return { ir, jar: 0 }; n.x = x; n.z = z; return { ir, jar: 1 };
}
const felejt = n => { n.lepes = 'var'; n.mi = n.mosW = n.huzW = 0; n.x = n.h.x; n.z = n.h.z; n.ir = n.h.ir; };
export function jelenet(n, dt, p, kozel) {
  const fele = Math.atan2(p.x - n.x, p.z - n.z); if (n.h.jelenet === 'futty') return { ir: n.beszel || kozel ? fele : n.h.ir, jar: 0 };
  n.lepes ||= 'var'; n.mi = (n.mi || 0) + dt; const uj = l => { n.lepes = l; n.mi = 0; };
  if (n.lepes === 'var') { if (ajto('vendegnoi').nyit > 0.3) uj('huz'); return { ir: n.h.ir, jar: 0 }; }
  if (n.lepes === 'huz') {
    const t = n.mi, l = n.s.r.lancok[0]; n.huzW = sima(t / MOZDUL.nyul) * (1 - sima((t - MOZDUL.enged) / 0.7)); l.position.y = l.userData.y - 0.07 * sima((t - MOZDUL.nyul) / 0.25) * (1 - sima((t - MOZDUL.huz - 0.2) / 0.3));
    if (t > MOZDUL.huz - 0.1 && !n.oblitett) { n.oblitett = 1; zaj('oblit', hely(l), 1.5); } if (t > MOZDUL.vege) { n.huzW = 0; n.oblitett = 0; uj('ki'); } return { ir: n.h.ir, jar: 0 };
  }
  if (n.beszel) return { ir: fele, jar: 0 };
  if (n.lepes === 'ki' || n.lepes === 'csaphoz') { const m = megy(n, UT[n.lepes === 'ki' ? 0 : 1], dt, p); if (m) return m; uj(n.lepes === 'ki' ? 'csaphoz' : 'mos'); return { ir: n.ir, jar: 0 }; }
  if (n.lepes === 'mos') { if (Math.abs(fordul(Math.PI - n.ir)) > 0.25) n.mi = 0; else if (n.mi > 0.6 && !n.nyitva) { n.nyitva = 1; zaj('vizcsap', [n.x, 1, 3.3], 1); } n.mosW = sima(n.mi / 0.8) * (1 - sima((n.mi - 3.9) / 0.8)); if (n.mi > 4.8) { n.nyitva = 0; uj('kesz'); } return { ir: Math.PI, jar: 0 }; }
  return { ir: kozel ? fele : Math.PI, jar: 0 };
}
// A kéz a lánc fogantyúján, illetve a csap alatt. kar: a szereplők közös karmozgatója.
const c = new V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), T = new V();
export function jelenetKez(n, kar) {
  if (!(n.huzW > 0 || n.mosW > 0)) return; n.karok ||= ['Left', 'Right'].map(k => ['Arm', 'ForeArm', 'Hand'].map(x => n.o.getObjectByName(k + x))); const w = n.huzW || n.mosW, g = n.csontok[0][0]; T.set(Math.cos(n.ir), 0, -Math.sin(n.ir)); g.parent.getWorldQuaternion(q1); q3.copy(q1).invert(); q2.setFromAxisAngle(T, (n.huzW ? 0.2 : 0.24) * w); g.quaternion.premultiply(q3.multiply(q2).multiply(q1)); n.g.updateMatrixWorld(true);
  if (n.huzW) { const l = n.s.r.lancok[0]; l.getWorldPosition(c); c.y -= l.userData.h - 0.05; kar(n.karok[1], c, w); } else n.karok.forEach((k, i) => kar(k, n.g.localToWorld(c.set((i ? -1 : 1) * (0.035 + 0.012 * Math.sin(n.ido * 7)), 0.95 + 0.012 * Math.cos(n.ido * 7 + i * 2), 0.4)), w));
}
// Füttyszó: a mosdóból, és tompábban a ruhatárból is hallani. Beszéd közben elhallgat.
let szol = null, var_ = 1.5;
export function mosdoLep(szereplok, dt) {
  const fu = szereplok.find(n => n.h.jelenet === 'futty'), no = szereplok.find(n => n.h.jelenet === 'lanc'), itt = J.sz?.id, bent = itt === 'vendegferfi', hallik = fu?.o && (bent || itt === 'ruhatar') && (J.mod === 'jatek' || J.mod === 'vizsgal') && !fu.beszel && !beszedben();
  if (szol && (!hallik || szol.vege())) { if (!hallik) szol.all(); szol = null; var_ = 2.5 + Math.random() * 3; }
  if (!szol && hallik && (var_ -= dt) < 0) { szol = dallam('futty', [fu.x, 1.6, fu.z], bent ? 1.1 : ajto('vendegferfi').nyit > 0.2 ? 1.4 : 0.55); var_ = 3; } if (fu) fu.futtyol = !!szol;
  // Ha a játékos elment és az ajtó is csukva, legközelebb elölről kezdődik.
  if (no?.lepes && no.lepes !== 'var') { const messze = itt !== 'vendegnoi' && !ajto('vendegnoi').nyit && !no.beszel && Math.abs(jatekosHely().p.x - no.x) > 2; no.tavol = messze ? (no.tavol || 0) + dt : 0; if (no.tavol > 25) { no.tavol = 0; felejt(no); } }
}
