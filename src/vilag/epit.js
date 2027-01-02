// Szobaépítő: letört élű testek, összevont statikus háló, ütközők, falhéj nyílásokkal, sütött érintkezési árnyék.
import { falReszlet } from './fal.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, modell } from './anyagok.js';
import { koptat } from './kopas.js';
export const veletlen = mag => () => { mag |= 0; mag = mag + 0x6D2B79F5 | 0; let t = Math.imul(mag ^ mag >>> 15, 1 | mag); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Méterarányos UV a felület uralkodó iránya szerint, tárgyanként eltolva.
export function meretUV(g, m = 1, du = 0, dv = 0) {
  const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)); let a, b;
    if (y >= x && y >= z) { a = p.getX(i); b = p.getZ(i); } else if (x >= z) { a = p.getZ(i); b = p.getY(i); } else { a = p.getX(i); b = p.getY(i); }
    u[i * 2] = a / m + du; u[i * 2 + 1] = b / m + dv;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
}
// Egy összetett tárgy darabjai közös sorszámot kapnak, így az ellenőrzés két külön tárgy átfedését felismeri.
let egysDb = 0; export const egyben = f => (s, ...a) => { const r = s.egys; s.egys = r || ++egysDb; try { return f(s, ...a); } finally { s.egys = r; } };
const gt = new Map();
export function dobozGeo(w, h, d, r) {
  const k = [w, h, d, r].map(x => x?.toFixed?.(4)).join(); if (gt.has(k)) return gt.get(k).clone();
  const kis = Math.min(w, h, d); r ??= Math.min(0.006, kis * 0.18);
  const g = kis < 0.006 || r < 0.0006 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, r);
  const s = g.index ? g : g; gt.set(k, s); return s.clone();
}
const q = new THREE.Quaternion(), e = new THREE.Euler(), mt = new THREE.Matrix4(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(1, 1, 1);

// Ülőbútorok ülésmagassága: a rájuk tett tárgy itt támaszkodik, nem a támla tetején.
const ULES = { szek_kavehazi: 0.46, szek_dio: 0.48, szek_windsor: 0.46, fotel_fules: 0.51, fotel_dongas: 0.48, fotel_oliva: 0.49, hintaszek_kek: 0.45, ArmChair_01: 0.47, Sofa_01: 0.38, GreenChair_01: 0.48, dining_chair_02: 0.46 };
// Falra való holmi: a háta mindig a legközelebbi fal síkjára kerül, így nem lebeg és nem süllyed el.
// Ami odébb tolható: székek, fotelek, hokedlik
const SZEK = /chair|stool|^szek_|^fotel_|^hintaszek|Ottoman/i; export const szekek = [];
const FALI = new Set('fire_alarm wall_clock security_camera_01 security_camera_02 industrial_wall_lamp power_box_01'.split(' '));
export class Szoba {
  constructor(id, x0, x1, z0, z1, y, h) { Object.assign(this, { id, x0, x1, z0, z1, y, h }); this.g = new THREE.Group(); this.g.name = id; this.st = new Map(); this.utk = []; this.lampak = []; this.r = {}; this.nyil = []; this.rnd = veletlen(id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)); this.db = 0; this.mozgo = []; this.foltok = []; }
  _be(mat, g) { if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!this.st.has(mat)) this.st.set(mat, []); g.userData.egys = this.egys || 0; this.st.get(mat).push(g); this.db++; }
  _hely(g, x, y, z, o) { mt.compose(v1.set(x, y, z), q.setFromEuler(e.set(o.rx || 0, o.ry || 0, o.rz || 0)), v2); g.applyMatrix4(mt); return g; }
  // y: a test alja, a szoba padlójához képest
  doboz(mat, w, h, d, x, y, z, o = {}) { const g = meretUV(dobozGeo(w, h, d, o.r), mat.userData.m, this.rnd(), this.rnd()); this._be(mat, this._hely(g, x, this.y + y + h / 2, z, o)); if (o.u) this.utkozo(x, z, o.u === 1 ? w : o.u[0], o.u === 1 ? d : o.u[1], y, y + h); return this; }
  henger(mat, r1, r2, h, x, y, z, o = {}) { const g = new THREE.CylinderGeometry(r1, r2, h, o.sz || 18, 1, !!o.nyitott); if (!o.uv) meretUV(g, mat.userData.m, this.rnd(), this.rnd()); this._be(mat, this._hely(g, x, this.y + y + h / 2, z, o)); return this; }
  forgas(mat, pontok, x, y, z, o = {}) { const g = new THREE.LatheGeometry(pontok.map(p => new THREE.Vector2(...p)), o.sz || 24); this._be(mat, this._hely(g, x, this.y + y, z, o)); return this; }
  geo(mat, g, x, y, z, o = {}) { this._be(mat, this._hely(g, x, this.y + y, z, o)); return this; }
  cso(mat, pontok, r, o = {}) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontok.map(p => new THREE.Vector3(p[0], p[1] + this.y, p[2])), false, 'catmullrom', o.f ?? 0.1), o.n || pontok.length * 8, r, o.sz || 8); this._be(mat, g); return this; }
  utkozo(x, z, w, d, y0 = 0, y1 = 2) { const u = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: this.y + y0, y1: this.y + y1 }; this.utk.push(u); return u; }
  // Beszkennelt modell a talppontjával. mag: kívánt magasság méterben
  modell(nev, x, y, z, ry = 0, o = {}) {
    const m = modell(nev, o.res), b = m.userData.b, s = o.mag ? o.mag / (b.max.y - b.min.y) : o.s || 1;
    m.scale.setScalar(s); m.position.set(x, this.y + y - b.min.y * s, z); m.rotation.set(o.rx || 0, ry, o.rz || 0);
    m.traverse(c => { if (c.isMesh) { c.castShadow = !o.nemArnyek; c.receiveShadow = true; } }); m.userData.nev = nev; this.g.add(m); this.db++; koptat(m, nev, this.id, x * 7.3 + z * 3.1 + y, s, o.kopas); if (o.resze) m.userData.resze = 1; if (FALI.has(nev) || o.fal) this.falhoz(m);
    if (o.u) { const w = (b.max.x - b.min.x) * s, d = (b.max.z - b.min.z) * s, c = Math.abs(Math.cos(ry)), si = Math.abs(Math.sin(ry)); const u = this.utkozo(x, z, w * c + d * si, w * si + d * c, y, y + (b.max.y - b.min.y) * s); u.ules = ULES[nev] && this.y + y + ULES[nev]; if (SZEK.test(nev)) { u.szek = { m, u, s: this, nev, x, z, i: szekek.length }; szekek.push(u.szek); } }
    return m;
  }
  falhoz(o, res = 0) {
    const b = new THREE.Box3().setFromObject(o), [d, t, j] = [[b.min.x - this.x0, 'x', -1], [this.x1 - b.max.x, 'x', 1], [b.min.z - this.z0, 'z', -1], [this.z1 - b.max.z, 'z', 1]].sort((p, q) => Math.abs(p[0]) - Math.abs(q[0]))[0];
    if (Math.abs(d) < 0.4) o.position[t] += j * (d - res); o.userData.fali = 1; return o;
  }
  // Önálló (mozgatható) test
  test(mat, geo, x, y, z, o = {}) { if (!o.uv) meretUV(geo, mat.userData?.m || 1, this.rnd(), this.rnd()); const m = new THREE.Mesh(geo, mat); m.position.set(x, this.y + y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); m.castShadow = m.receiveShadow = true; (o.szulo || this.g).add(m); if (o.szulo) m.position.y = y; this.db++; return m; }
  csop(x, y, z, o = {}) { const g = new THREE.Group(); g.position.set(x, this.y + y, z); g.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.resze) g.userData.resze = 1; this.g.add(g); return g; }
  lampa(x, y, z, szin, ero, tav, o = {}) { const l = { p: new THREE.Vector3(x, this.y + y, z), szin: new THREE.Color(szin), ero, tav, be: 1, le: !o.cel && this.h - y < 0.75, ...o }; if (o.cel) l.cel = new THREE.Vector3(o.cel[0], this.y + o.cel[1], o.cel[2]); this.lampak.push(l); return l; }
  // Falhéj. nyil: {f:'e'|'d'|'k'|'n' (z0, z1, x1, x0 fal), k: közép, w, a: alja, t: teteje, ajto}
  hej(padlo, fal, plafon, nyil = [], o = {}) {
    this.nyil = nyil; this.hejA = { padlo, fal, plafon, o };
    const lab = o.lab ?? 0.13, vast = 0.12;
    for (const f of ['e', 'd', 'k', 'n']) {
      const vz = f === 'e' || f === 'd', a0 = vz ? this.x0 : this.z0, a1 = vz ? this.x1 : this.z1, fix = { e: this.z0, d: this.z1, k: this.x1, n: this.x0 }[f], ki = f === 'e' || f === 'n' ? -1 : 1;
      const ny = nyil.filter(n => n.f === f).sort((p, r) => p.k - r.k);
      const szel = (s0, s1, y0, y1) => { if (s1 - s0 < 0.01 || y1 - y0 < 0.01) return; const c = (s0 + s1) / 2, w = s1 - s0, x = vz ? c : fix + ki * vast / 2, z = vz ? fix + ki * vast / 2 : c; this.utkozo(x, z, vz ? w : vast, vz ? vast : w, y0, y1); };
      // Az ütközők a nyílások éleihez igazított rácsból állnak össze: egymás fölötti nyílások nem falazhatják be egymást.
      const X = [...new Set([a0, a1, ...ny.flatMap(n => [n.k - n.w / 2, n.k + n.w / 2])])].sort((p, r) => p - r);
      for (let i = 1; i < X.length; i++) { const c = (X[i - 1] + X[i]) / 2; let y = 0; for (const n of ny.filter(n => Math.abs(c - n.k) < n.w / 2).sort((p, r) => p.a - r.a)) { szel(X[i - 1], X[i], y, n.a); y = Math.max(y, n.t); } szel(X[i - 1], X[i], y, this.h); }
      // húzott stukkópárkány: három lépcső, a mennyezet felé egyre mélyebb; az ajtók fölött is végigfut
      if (o.parkany) for (const [v, m, y, r] of [[0.03, 0.05, 0.2, 0.012], [0.06, 0.07, 0.15, 0.024], [0.11, 0.08, 0.08, 0.02]]) this.doboz(plafon, vz ? a1 - a0 : v, m, vz ? v : a1 - a0, vz ? (a0 + a1) / 2 : fix - ki * v / 2, this.h - y, vz ? fix - ki * v / 2 : (a0 + a1) / 2, { r });
      let elozo = a0; if (lab) for (const n of ny) { const tok = n.tok ?? 0.05; if (elozo < n.k - n.w / 2 - tok) lec.call(this, elozo, n.k - n.w / 2 - tok); if (n.a > 0) lec.call(this, n.k - n.w / 2 - 0.05, n.k + n.w / 2 + 0.05); elozo = n.k + n.w / 2 + (n.tok ?? 0); }
      if (lab) lec.call(this, elozo + (ny.length ? 0.05 : 0), a1);
      function lec(s0, s1) { const w = s1 - s0, c = (s0 + s1) / 2, m = o.labanyag || M.dio; if (w < 0.05) return; this.doboz(m, vz ? w : 0.02, lab, vz ? 0.02 : w, vz ? c : fix - ki * 0.01, 0, vz ? fix - ki * 0.01 : c, { r: 0.004 }); if (!lab) return; const lep = (a, v, m, y, r) => this.doboz(a, vz ? w : v, m, vz ? v : w, vz ? c : fix - ki * v / 2, y, vz ? fix - ki * v / 2 : c, { r }); lep(m, 0.028, 0.022, lab - 0.004, 0.009); }
    }
    return this;
  }
  _hejGeo() { // felosztott, csúcsonként árnyalt felületek
    const { padlo, fal, plafon, o } = this.hejA, foltok = this.utk.filter(u => u.y0 < this.y + 0.5 && u.x1 - u.x0 < 6 && u.x0 > this.x0 - 0.02 && u.x1 < this.x1 + 0.02 && u.z0 > this.z0 - 0.02 && u.z1 < this.z1 + 0.02).concat(this.foltok);
    const kv = (d, r) => 1 - 0.2 * Math.exp(-d / r);
    const doboztav = (x, y, z, u) => Math.hypot(Math.max(u.x0 - x, 0, x - u.x1), Math.max(u.y0 - y, 0, y - u.y1), Math.max(u.z0 - z, 0, z - u.z1));
    const sik = (mat, nx, nz, f, norm, arny, luk) => {
      const P = [], N = [], C = [], U = [], m = mat.userData.m; const cs = (i, j) => f(i / nx, j / nz); let ford = null;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const a = cs(i, j), b = cs(i + 1, j), c = cs(i + 1, j + 1), d = cs(i, j + 1), k = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]; if (luk?.(k)) continue;
        ford ??= ((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1])) * norm[0] + ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) * norm[1] + ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * norm[2] < 0;
        for (const p of ford ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { P.push(...p); N.push(...norm); const s = arny(p); C.push(s, s, s); U.push(...(norm[1] ? [p[0] / m, p[2] / m] : norm[0] ? [p[2] / m, p[1] / m] : [p[0] / m, p[1] / m])); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      const am = mat.clone(); am.vertexColors = true; if (mat.userData.fal) { falReszlet(am, this.id, x0 + z0 + norm[0] * 5 + norm[2] * 9, this.h); g.setAttribute('falY', new THREE.Float32BufferAttribute(Float32Array.from({ length: P.length / 3 }, (_, i) => P[i * 3 + 1] - y), 1)); } const h = new THREE.Mesh(g, am); h.receiveShadow = true; this.g.add(h); return h;
    };
    const { x0, x1, z0, z1, y, h } = this, L = x1 - x0, D = z1 - z0, R = (d, l = 0.24) => Math.max(2, Math.round(d / l));
    if (padlo) this.r.padlo = sik(padlo, R(L), R(D), (u, v) => [x0 + u * L, y, z1 - v * D], [0, 1, 0], ([x, , z]) => { let s = kv(Math.min(x - x0, x1 - x), 0.3) * kv(Math.min(z - z0, z1 - z), 0.3); for (const f of foltok) { const d = doboztav(x, y + 0.02, z, f); if (d < 1) s *= kv(d, 0.16); } return s; }, o.padloluk);
    if (plafon) sik(plafon, R(L, 0.5), R(D, 0.5), (u, v) => [x0 + u * L, y + h, z0 + v * D], [0, -1, 0], ([x, , z]) => kv(Math.min(x - x0, x1 - x), 0.4) * kv(Math.min(z - z0, z1 - z), 0.4), o.plafonluk);
    // falak: a nyílások éleihez igazított rács
    for (const f of ['e', 'd', 'k', 'n']) {
      const vz = f === 'e' || f === 'd', a0 = vz ? x0 : z0, a1 = vz ? x1 : z1, ny = this.nyil.filter(n => n.f === f), el = [a0, a1], ey = [0, h, Math.min(1.1, h)];
      for (const n of ny) { el.push(n.k - n.w / 2, n.k + n.w / 2); ey.push(n.a, n.t); }
      const fin = (a, l) => { a = [...new Set(a.map(v => +v.toFixed(4)))].sort((p, r) => p - r); const k = [a[0]]; for (let i = 1; i < a.length; i++) { const n = Math.max(1, Math.ceil((a[i] - a[i - 1]) / l)); for (let j = 1; j <= n; j++) k.push(a[i - 1] + (a[i] - a[i - 1]) * j / n); } return k; };
      const X = fin(el, 0.35), Y = fin(ey, 0.35), fix = { e: z0, d: z1, k: x1, n: x0 }[f], ford = f === 'e' || f === 'k';
      const kozel = foltok.filter(u => (vz ? Math.min(Math.abs(u.z0 - fix), Math.abs(u.z1 - fix)) : Math.min(Math.abs(u.x0 - fix), Math.abs(u.x1 - fix))) < 0.4);
      // kazettás faburkolat: keretlécek és kiemelt mezők az ajtók között
      if (o.lambéria) {
        const be = { e: 1, d: -1, k: -1, n: 1 }[f], lec = (b, m, v, c, t) => vz ? this.doboz(o.lambéria, b, m, v, c, t, fix + be * v / 2, { r: 0.004 }) : this.doboz(o.lambéria, v, m, b, fix + be * v / 2, t, c, { r: 0.004 }), ajt = ny.filter(n => n.a < 0.3).sort((p, r) => p.k - r.k), sz = []; let t = a0;
        for (const n of ajt) { sz.push([t, n.k - n.w / 2 - 0.09]); t = n.k + n.w / 2 + 0.09; } sz.push([t, a1]);
        for (const [p, q] of sz) { if (q - p < 0.3) continue; const n = Math.max(1, Math.round((q - p) / 0.68)), l = (q - p) / n; for (let i = 0; i < n; i++) { const c = p + (i + 0.5) * l, w = l - 0.16, ab = ny.find(u => u.a >= 0.3 && Math.abs(c - u.k) < (u.w + l) / 2), T = Math.min(0.98, ab ? ab.a - 0.12 : 1), B = 0.2; for (const e of [-1, 1]) lec(0.022, T - B, 0.02, c + e * w / 2, B); lec(w + 0.022, 0.022, 0.02, c, B - 0.011); lec(w + 0.022, 0.022, 0.02, c, T - 0.011); lec(w - 0.12, T - B - 0.12, 0.011, c, B + 0.06); } }
      }
      for (const [mat, ya, yb] of o.lambéria ? [[o.lambéria, 0, 1.1], [fal, 1.1, h]] : [[fal, 0, h]]) {
        const YY = Y.filter(v => v >= ya - 1e-3 && v <= yb + 1e-3);
        sik(mat, X.length - 1, YY.length - 1, (u, v) => { const i = Math.round(u * (X.length - 1)), s = X[ford ? i : X.length - 1 - i], t = y + YY[Math.round(v * (YY.length - 1))]; return vz ? [s, t, fix] : [fix, t, s]; }, { e: [0, 0, 1], d: [0, 0, -1], k: [-1, 0, 0], n: [1, 0, 0] }[f],
          p => { const s = vz ? p[0] : p[2]; let c = kv(Math.min(s - a0, a1 - s), 0.3) * kv(Math.min(p[1] - y, y + h - p[1]), 0.3); for (const u of kozel) c *= kv(doboztav(p[0], p[1], p[2], u), 0.13); return c; },
          k => { const s = vz ? k[0] : k[2], t = k[1] - y; return ny.some(n => Math.abs(s - n.k) < n.w / 2 && t > n.a && t < n.t); });
      }
    }
  }
  kesz() {
    if (this.hejA) this._hejGeo();
    for (const [mat, l] of this.st) { const m = new THREE.Mesh(mergeGeometries(l), mat); m.castShadow = !mat.transparent; m.receiveShadow = true; m.name = this.id + ':' + mat.name; m.userData.darab = l.map(g => [g.attributes.position.count, g.userData.egys]); this.g.add(m); l.forEach(g => g.dispose()); }
    this.st = null; this.g.traverse(o => { if (!o.userData.mozog) { o.updateMatrix(); } }); return this;
  }
}
