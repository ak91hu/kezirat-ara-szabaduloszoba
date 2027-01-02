// Aki a lépcsőházban járkál: a földszint és a második emelet között megy fel és alá, a korlát mellett. Minden lépése egy lépcsőfokra érkezik.
import * as THREE from 'three';
import { tag } from './jarok.js';
import { labhely } from './mozdulat.js';
const V = THREE.Vector3, D = 3.4 / 12, PI = Math.PI, kozt = THREE.MathUtils.clamp, fordul = a => Math.atan2(Math.sin(a), Math.cos(a)), simul = t => t * t * (3 - 2 * t);
export const PALYA = [[5.85, 1.3, 0], [5.85, 5.75, 2], [6.95, 5.75, 2], [6.95, 1.3, 4], [5.85, 1.3, 4], [5.85, 5.75, 6], [6.95, 5.75, 6], [6.95, 1.3, 8]];
// A pihenők sarka, ahová félreáll, ha a játékos elférne mellette; a kulcs a pihenő magassága.
export const FELRE = { 0: [6.5, 0.5], 2: [6.4, 6.5], 4: [6.9, 0.5], 6: [6.4, 6.5], 8: [6.95, 0.5] };
const FEL = 0.42, LE = 0.47; // haladás a lépcsőn, m/s: percenként nagyjából 90–100 fok
// Hol tart a lépcsőkaron: c a fokok száma alulról; kar: 0 a pihenőn, 1 a fokokon
function karon(n) { const a = PALYA[n.i], b = PALYA[n.i + n.d]; if (!b || a[2] === b[2]) return null; const bal = a[0] < 6.4; return { bal, alap: Math.min(a[2], b[2]), c: bal ? (n.z - 1.8) / D : (5.2 - n.z) / D }; }
const magas = (alap, c) => alap + kozt(c, 0, 12) / 6;
export function lepcsoz(n, dt, p, all) {
  n.i ??= 0; n.d ??= 1; let k = karon(n); const cel = PALYA[n.i + n.d], jat = Math.atan2(p.x - n.x, p.z - n.z), fokon = k && k.c > -0.95 && k.c < 12.95;
  if (!fokon && !n.beszel) {
    n.siet = Math.max(0, (n.siet || 0) - dt); if (!n.felre) { n.utban = !n.siet && Math.abs(p.y - n.y) < 1.3 && Math.hypot(p.x - n.x, p.z - n.z) < 0.85 ? (n.utban || 0) + dt : 0; if (n.utban > 0.5) { if (Math.abs(PALYA[n.i][2] - n.y) > 0.1) n.i += n.d; n.felre = 1; n.ures = n.utban = n.turelem = 0; } }
    if (n.felre) {
      const a = PALYA[n.i]; if (Math.hypot(p.x - n.px, p.z - n.pz) < 0.3) n.turelem += dt; else { n.px = p.x; n.pz = p.z; n.turelem = 0; } if (n.turelem > 5) { n.ures = 2; n.siet = 12; } else n.ures = Math.abs(p.y - n.y) > 1.2 || Math.hypot(p.x - a[0], p.z - a[1]) > 1.5 ? n.ures + dt : 0; const t = n.ures > 1 ? a : FELRE[a[2]], ex = t[0] - n.x, ez = t[1] - n.z, e = Math.hypot(ex, ez), merre = Math.atan2(ex, ez);
      if (e < 0.03) { if (t === a) n.felre = 0; return { ir: jat, jar: 0 }; } if (Math.abs(fordul(merre - n.ir)) > 0.5) return { ir: merre, jar: 0 };
      const l = Math.min(e, n.sebes * dt), x = n.x + ex / e * l, z = n.z + ez / e * l, r = Math.hypot(p.x - x, p.z - z); if (r < 0.55 && r < Math.hypot(p.x - n.x, p.z - n.z)) return { ir: merre, jar: 0 }; n.x = x; n.z = z; return { ir: merre, jar: 1 };
    }
  }
  if (!cel) { n.d = -n.d; n.var = 2 + Math.random() * 4; return { ir: n.ir, jar: 0 }; } const ux = cel[0] - n.x, uz = cel[1] - n.z, u = Math.hypot(ux, uz), ir = Math.atan2(ux, uz);
  if (all && !fokon) return { ir: jat, jar: 0 }; if (n.var > 0 && !fokon) { n.var -= dt; return { ir: n.ir, jar: 0 }; }
  if (all && Math.abs(k.c - Math.round(k.c)) < 0.03) return { ir: ir + kozt(fordul(jat - ir), -0.75, 0.75), jar: 0 }; // két fokon áll, csak a felsőteste fordul
  if (u < 0.03) { n.i += n.d; return { ir: n.ir, jar: 0 }; } if (Math.abs(fordul(ir - n.ir)) > (fokon ? 0.9 : 0.5)) return { ir, jar: 0 };
  const hegy = k && cel[2] > PALYA[n.i][2], max = fokon ? (hegy ? FEL : LE) : n.sebes; n.seb += (Math.min(max, 0.25 + (k ? 1 : u) * 1.5) - n.seb) * Math.min(1, dt * 3.5);
  const l = Math.min(u, n.seb * dt), x = n.x + ux / u * l, z = n.z + uz / u * l, t = Math.hypot(p.x - x, p.z - z); if (Math.abs(p.y - n.y) < 1 && t < 0.55 && t < Math.hypot(p.x - n.x, p.z - n.z)) { n.torlasz = (n.torlasz || 0) + dt; if (n.torlasz > (fokon ? 1.2 : 3)) { n.i += n.d; n.d = -n.d; n.torlasz = 0; } return { ir, jar: 0 }; }
  n.torlasz = 0; n.x = x; n.z = z; k = karon(n); if (k) n.y = magas(k.alap, k.c); return { ir, jar: 1, kar: fokon };
}
const H = new V(), P = new V(), P2 = new V(), T = new V(), OLD = new V(), ELO = new V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), FEL_ = new V(0, 1, 0), L = {};
export function lepcsolab(n) {
  const k = karon(n), w = k ? simul(kozt(Math.min(k.c + 1.2, 13.2 - k.c), 0, 1)) : 0; n.lepcsoSuly = w; if (!w) return; const m = n.h.cm / 180, le = PALYA[n.i + n.d][2] < PALYA[n.i][2], irz = (k.bal ? 0 : PI) + (le ? PI : 0); ELO.set(Math.sin(irz), 0, Math.cos(irz)); OLD.set(Math.cos(irz), 0, -Math.sin(irz));
  n.g.position.y = n.y - 0.01 * w; n.g.updateMatrixWorld(true); const cs = n.lepCs ||= ['Left', 'Right'].map(x => ['UpLeg', 'Leg', 'Foot'].map(y => n.o.getObjectByName(x + y))); q3.setFromAxisAngle(FEL_, irz);
  const hova = i => { labhely(k.c, i, L); return T.set(n.x, k.alap + L.y + n.talp[i].y * m, k.bal ? 1.8 + L.c * D : 5.2 - L.c * D).addScaledVector(ELO, -0.07).addScaledVector(OLD, (i ? -1 : 1) * 0.085 * m); };
  // ha valamelyik láb nem érné el a fokot, a test ereszkedik lejjebb, nem a talp csúszik el
  let kell = 0; cs.forEach((l, i) => { hova(i); l[0].getWorldPosition(H); l[1].getWorldPosition(P); const h = 0.985 * (H.distanceTo(P) + P.distanceTo(l[2].getWorldPosition(P2))), v2 = (H.x - T.x) ** 2 + (H.z - T.z) ** 2; kell = Math.max(kell, H.y - T.y - Math.sqrt(h * h - v2)); }); if (kell) { n.g.position.y -= kell * w; n.g.updateMatrixWorld(true); }
  cs.forEach((l, i) => { hova(i); l[2].getWorldPosition(H); l[2].getWorldQuaternion(q2); H.lerp(T, w); P.copy(ELO).addScaledVector(FEL_, 0.35); tag(l, H, P, 1); q2.slerp(q1.copy(q3).multiply(n.talp[i].q), w); l[2].parent.getWorldQuaternion(q1); l[2].quaternion.copy(q1.invert().multiply(q2)); l[2].updateWorldMatrix(false, true); (n.fokY ||= [])[i] = k.alap + L.y; });
}
