// Nyíló ajtólapok mértana. A lap felülről nézve szakasz a zsanér körül; ehhez mérünk embert, másik ajtót, bútort.
export const ajtok = [], fulkeajtok = [];
export const SZOG = 1.75, R0 = 0.23, VAST = 0.03, KOZ = 0.09; // teljes nyitás, a játékos sugara, a lap fél vastagsága, két lap közti legkisebb rés
export const sima = t => t * t * (3 - 2 * t);
// A lap mozgása fajtánként: legnagyobb sebesség, gyorsulás, fékezés (a teljes fordulás arányában), ütközés a tokba, a kilincs ideje.
// A nehéz acél- és üvegajtó lassan indul, és behúzó csukja: a tok előtt lelassul, aztán a nyelv beugrik.
export const JARAS = { fa: { v: 1.4, gy: 3.4, fek: 2.3, vege: 0.34, kil: 0.16 }, acel: { v: 0.82, gy: 1.3, fek: 1.05, vege: 0.16, kil: 0.22, behuzo: 0.62 }, bizt: { v: 0.8, gy: 1.4, fek: 1.0, vege: 0.14, kil: 0.12, behuzo: 0.6 }, racs: { v: 0.95, gy: 1.7, fek: 1.4, vege: 0.3, kil: 0.18 }, fulke: { v: 1.9, gy: 5.5, fek: 3.6, vege: 0.4, kil: 0 } };
export const jaras = d => JARAS[d.fal ? 'fulke' : d.st] || JARAS.fa;
export const lapok = () => [...ajtok, ...fulkeajtok];
export const szog = (d, ny = d.nyit) => -(d.ir || 1) * (d.vz ? 1 : -1) * ny * (d.szog || SZOG);
export function lap(d, ny = d.nyit) { const w = szog(d, ny), x = d.z.position.x, z = d.z.position.z, h = d.w - 0.02; return d.vz ? [x, z, x + Math.cos(w) * h, z - Math.sin(w) * h] : [x, z, x + Math.sin(w) * h, z + Math.cos(w) * h]; }
export function pontTav([a, b, c, d], x, z) { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); return Math.hypot(x - a - u * t, z - b - v * t); }
const old = (a, b, c, d, x, z) => (c - a) * (z - b) - (d - b) * (x - a);
export const metszi = (p, q) => old(...p, q[0], q[1]) * old(...p, q[2], q[3]) < 0 && old(...q, p[0], p[1]) * old(...q, p[2], p[3]) < 0;
export const lapTav = (p, q) => metszi(p, q) ? 0 : Math.min(pontTav(p, q[0], q[1]), pontTav(p, q[2], q[3]), pontTav(q, p[0], p[1]), pontTav(q, p[2], p[3]));
export const egySzint = (d, y) => y > d.y - 1.2 && y < d.y + 1.2;

// Odaléphet-e valaki (r sugarú henger) az új helyre? Távolodni a laptól mindig szabad.
export function lapUtban(x0, z0, x, z, y, r = R0) {
  for (const d of lapok()) { if (!egySzint(d, y)) continue; const l = lap(d), t = pontTav(l, x, z); if (t < r + VAST && t < pontTav(l, x0, z0) - 1e-6) return d; if (metszi(l, [x0, z0, x, z])) return d; }
  return null;
}
// A fordulás végpontja és minden köztes állása közül bármelyik közelebb jön-e a másik laphoz, mint a rés?
export function ivUtban(d, tol, ig, masik) { for (let k = 0; k <= 24; k++) if (lapTav(lap(d, tol + (ig - tol) * k / 24), masik) < KOZ) return true; return false; }
// Mely nyitott ajtókat kell előbb becsukni, hogy d végignyílhasson?
export const akadalyok = d => lapok().filter(o => o !== d && Math.abs(o.y - d.y) < 1.5 && (o.nyit > 0.001 || o.cel) && Math.hypot(o.z.position.x - d.z.position.x, o.z.position.z - d.z.position.z) < o.w + d.w + KOZ && (ivUtban(d, d.nyit, 1, lap(o)) || ivUtban(d, d.nyit, 1, lap(o, o.cel))));

// Egy kis lépés az ajtóval: előbb lenyomódik a kilincs, aztán gyorsul, a vége előtt fékez. A d.hir jelzi, mi történt közben: indul, csuk, koppan. ember: {x, z, y, r, lephet?(x, z)}; aki léphet, azt a lap finoman kitolja, aki nem, az megállítja.
export function ajtoLep(d, emberek, dt) {
  if (d.varo) { d.varo = d.varo.filter(o => o.nyit > 0.001 && !o.cel); if (d.varo.length) return false; d.varo = null; }
  const q = jaras(d), ir = Math.sign(d.cel - d.nyit), hatra = Math.abs(d.cel - d.nyit); let mozgott = false; if (hatra < 1e-6) { d.v = 0; return false; }
  if (ir !== d.merre) { d.v = 0; d.merre = ir; d.lent = ir > 0 && d.nyit < 0.01 ? q.kil : 0; if (!d.lent) d.hir = 'indul'; }
  if (d.lent > 0) { d.lent -= dt; if (d.lent > 0) return false; d.hir = 'indul'; }
  const siet = d.siet || 1, max = (ir < 0 && q.behuzo ? Math.min(q.behuzo, 0.2 + d.nyit * 1.6) : q.v) * siet; d.v = Math.min(max, (d.v || 0) + q.gy * siet * dt, Math.sqrt(2 * q.fek * siet * hatra) + (ir < 0 && !d.cel ? q.vege : 0.05));
  let marad = Math.min(hatra, dt * d.v); const all = () => { d.v = 0; return mozgott; };
  while (marad > 1e-6) {
    const l = Math.min(marad, 0.02), uj = d.nyit + ir * l, L = lap(d, uj); marad -= l; if (lapok().some(o => o !== d && Math.abs(o.y - d.y) < 1.5 && lapTav(L, lap(o)) < KOZ && lapTav(L, lap(o)) < lapTav(lap(d), lap(o)))) return all();
    for (const e of emberek) if (egySzint(d, e.y) && pontTav(L, e.x, e.z) < e.r + VAST && pontTav(L, e.x, e.z) < pontTav(lap(d), e.x, e.z) + 1e-6 && !kitol(d, L, ir, e)) return all();
    d.nyit = Math.abs(d.cel - uj) < 1e-6 ? d.cel : uj; mozgott = true;
  }
  if (d.nyit === d.cel && (!d.cel || d.cel === 1)) { d.hir = d.nyit ? 'koppan' : 'csuk'; d.v = 0; d.merre = 0; d.siet = 0; } return mozgott;
}
// Ami csak látszik: a lenyomott kilincs, a végén kilengő lap, a zárt ajtó megzörgetése. A lap mértanát nem változtatja.
export function kilincsLep(d, dt) {
  const q = jaras(d); if (d.zorog > 0) d.zorog = Math.max(0, d.zorog - dt); const z = d.zorog ? Math.max(0, Math.sin((0.62 - d.zorog) / 0.62 * Math.PI * 4)) : 0;
  const cel = z || (d.cel > d.nyit && !d.varo && d.nyit < 0.12 ? 1 : 0); d.kil = (d.kil || 0) + Math.max(-dt * 5.5, Math.min(dt / (z ? 0.06 : (q.kil || 0.1) * 0.85), cel - (d.kil || 0)));
  if (d.hir === 'koppan') d.leng = 0.7; else if (d.leng > 0) d.leng = Math.max(0, d.leng - dt); return (d.leng ? 0.02 * Math.exp((d.leng - 0.7) * 6) * Math.sin((0.7 - d.leng) * 17) * d.leng / 0.7 : 0) + z * 0.007;
}
function kitol(d, L, ir, e) {
  if (!e.lephet) return false; const h = d.w - 0.02, ux = (L[2] - L[0]) / h, uz = (L[3] - L[1]) / h, i = d.ir || 1, H = d.vz ? [0, i] : [i, 0], n0 = [-uz, ux], s = Math.sign(n0[0] * H[0] + n0[1] * H[1]) || 1, o = d.vz ? 1 : 0;
  // A lap haladási iránya: nyitáskor a kinyíló oldal, csukáskor az ellenkezője.
  const t = sz => sz.map(v => v * s), N = t(n0).map(v => v * ir); if (Math.abs(n0[0] * H[0] + n0[1] * H[1]) < 0.05) { const q = o ? [-1, 0] : [0, -1]; const k = Math.sign(n0[0] * q[0] + n0[1] * q[1]) * ir; N[0] = n0[0] * k; N[1] = n0[1] * k; }
  const U = [ux, uz], atlo = [(N[0] + ux) * 0.7071, (N[1] + uz) * 0.7071], irany = ir > 0 ? [H, atlo, U, N] : [N, atlo, U];
  for (const [x, z] of irany) for (let k = 0.005; k <= 0.12; k += 0.005) { const X = e.x + x * k, Z = e.z + z * k; if (!e.lephet(X, Z)) break; if (pontTav(L, X, Z) >= e.r + VAST && !metszi(L, [e.x, e.z, X, Z])) { e.x = X; e.z = Z; return true; } }
  return false;
}
