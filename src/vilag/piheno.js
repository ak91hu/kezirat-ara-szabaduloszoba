// A II. emelet nyugati vége: teakonyha és mögötte az olvasószoba. Egyik sem kell a megoldáshoz.
import * as THREE from 'three';
import { M, szines } from './anyagok.js';
import { dobozGeo, egyben } from './epit.js';
import { bankarlampa, kiir, konyvkupac, konyvsor, kuka, tabla, targy } from './butor.js';
import { ROGZITO } from '../../content/gyujtemeny.js';
import { beszed } from '../rendszer/hang.js';
import { feliratTex } from './irat.js';
import { laza } from './fizika.js';
import { nemes, sotet, uveglap } from './korszeru.js';
import { felirat, nez, panel } from './emelet.js';
import { T3, animal, hely, kezel, szol, zaj } from '../rejtvenyek/kozos.js';
const PI = Math.PI, HEN = (r1, r2, h, n = 24) => new THREE.CylinderGeometry(r1, r2, h, n), SP = 'keramia';
const cso = (p, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(a => new THREE.Vector3(...a))), 24, r, 12);
const zomanc = () => szines(M.porcelan, 0x86a596);

// Lekerekített, zománcozott hűtő; az ajtaja nyílik, és belül kigyullad a lámpa. A +z oldala néz a szobába.
function huto(s, x, z, ry) {
  const g = s.csop(x, 0, z, { ry }), t = T3(s, g), Z = zomanc(), F = M.feher, W = 0.6, H = 1.56, D = 0.52;
  for (const q of [-1, 1]) { t(Z, dobozGeo(0.045, H, D, 0.012), q * (W / 2 - 0.0225), 0.06 + H / 2, 0); for (const k of [-1, 1]) t(M.feketefem, HEN(0.018, 0.022, 0.06), q * 0.24, 0.03, k * 0.2); }
  t(Z, dobozGeo(W - 0.08, 0.05, D, 0.01), 0, 0.085, 0); t(Z, dobozGeo(W - 0.08, 0.05, D, 0.01), 0, 0.06 + H - 0.025, 0); t(F, dobozGeo(W - 0.08, H - 0.09, 0.03, 0.004), 0, 0.06 + H / 2, -D / 2 + 0.016);
  for (const y of [0.45, 0.8, 1.15]) t(uveglap(), dobozGeo(W - 0.088, 0.008, D - 0.1, 0.002), 0, y, 0.02); t(M.lampafeny, dobozGeo(0.1, 0.02, 0.03, 0.005), 0, 1.58, -0.12);
  // belül: üvegek, dobozok, tegnapi maradék
  const uv = (m, r, h, a, y, b) => { t(m, HEN(r, r, h), a, y + h / 2, b); t(m, HEN(r * 0.42, r * 0.9, h * 0.25), a, y + h * 1.12, b); t(M.piros, HEN(r * 0.46, r * 0.46, 0.014), a, y + h * 1.25 + 0.005, b); };
  uv(M.porcelan, 0.036, 0.17, -0.17, 0.804, 0.02); uv(M.porcelan, 0.036, 0.17, -0.08, 0.804, 0.06); uv(szines(M.uveg, 0x3f6a3a), 0.034, 0.18, 0.17, 0.804, 0.03);
  t(szines(M.muanyag, 0xd7c27a), dobozGeo(0.16, 0.055, 0.11, 0.012), 0.12, 0.482, 0.04); t(szines(M.muanyag, 0x9cb7c4), dobozGeo(0.19, 0.08, 0.14, 0.014), -0.13, 0.494, 0.03); t(szines(M.muanyag, 0xe9e1cf), dobozGeo(0.17, 0.06, 0.13, 0.012), -0.13, 0.564, 0.03); t(szines(M.muanyag, 0xb8492f), HEN(0.035, 0.035, 0.09), 0.02, 1.199, 0.05); t(szines(M.muanyag, 0xd9b83f), HEN(0.032, 0.032, 0.075), 0.11, 1.1915, 0.04); t(M.karton, dobozGeo(0.2, 0.07, 0.13, 0.004), -0.15, 1.189, 0.03);
  const a = new THREE.Group(); a.position.set(-W / 2 + 0.006, 0.06, D / 2 + 0.004); a.userData.mozog = 1; g.add(a); const ta = T3(s, a);
  ta(Z, dobozGeo(W - 0.012, H - 0.01, 0.055, 0.024), W / 2 - 0.006, H / 2, 0.0285); ta(nemes(), HEN(0.011, 0.011, 0.3), W - 0.07, 0.95, 0.088); for (const q of [-1, 1]) ta(nemes(), HEN(0.009, 0.009, 0.036).rotateX(PI / 2), W - 0.07, 0.95 + q * 0.12, 0.07); ta(M.rez, dobozGeo(0.15, 0.022, 0.004, 0.001), W / 2, 1.38, 0.0575); ta(F, dobozGeo(W - 0.12, 0.05, 0.05, 0.01), W / 2, 0.62, -0.022);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.2), new THREE.MeshStandardMaterial({ roughness: 0.9, map: feliratTex(512, 602, kiir('Péntek este\nhűtőürítés.\n\nAmin nincs név,\nazt megeszem.', { meret: 66, hatter: '#cfbf86', szin: '#120b05' })) })); c.position.set(0.2, 1.12, 0.0572); c.rotation.z = 0.05; a.add(c); ta(M.piros, HEN(0.011, 0.011, 0.008).rotateX(PI / 2), 0.2, 1.205, 0.0612);
  const feny = s.lampa(x + Math.sin(ry) * 0.35, 1.3, z + Math.cos(ry) * 0.35, 0xfff0d2, 2.4, 2.6); feny.be = 0; s.utkozo(x, z, 0.62, 0.62, 0, 1.62);
  let ny = 0, megy = 0; const el = new THREE.Object3D(); el.position.set(W - 0.05, 1.12, 0.09); a.add(el);
  s.r.huto = { ny: () => ny, el: v => el.getWorldPosition(v), allit: async (b, ms) => { if (!ms) { ny = b; a.rotation.y = -1.75 * b; feny.be = b; return; } megy = 1; const e = ny; ny = b; zaj(b ? 'huto_nyit' : 'huto_csuk', hely(g)); if (b) feny.be = 1; await animal(ms, k => { a.rotation.y = -1.75 * (e + (b - e) * k * k); }); if (!b) feny.be = 0; megy = 0; } }; kezel('huto', async () => { if (megy) return; megy = 1; const e = ny; ny = ny ? 0 : 1; zaj(ny ? 'huto_nyit' : 'huto_csuk', hely(g)); if (ny) feny.be = 1; await animal(560, k => { a.rotation.y = -1.75 * (e + (ny - e) * k * k * (3 - 2 * k)); }); if (!ny) feny.be = 0; else szol('Tej, mustár, három névtelen doboz. Az egyik mozog. Nem, csak a polc rezeg.'); megy = 0; });
  targy(s, a, 'huto', 'Hűtő', 'hasznal', { tav: 1.9 }); return g;
}
// Karos kávéfőző: a gombjára lefő egy adag.
function kavefozo(s, x, y, z, ry) {
  const g = s.csop(x, y, z, { ry }), t = T3(s, g); t(nemes(), dobozGeo(0.27, 0.03, 0.3, 0.008), 0, 0.02, 0); for (const q of [-1, 1]) for (const k of [-1, 1]) t(M.gumi, HEN(0.012, 0.012, 0.006), q * 0.11, 0.003, k * 0.12); t(M.bordo, dobozGeo(0.27, 0.3, 0.14, 0.016), 0, 0.184, -0.078); t(M.bordo, dobozGeo(0.27, 0.09, 0.27, 0.016), 0, 0.302, -0.012); t(nemes(), dobozGeo(0.25, 0.008, 0.25, 0.003), 0, 0.35, -0.012);
  for (let i = 0; i < 7; i++) t(sotet(), dobozGeo(0.2, 0.004, 0.006, 0.001), 0, 0.0365, 0.02 + i * 0.016); t(nemes(), HEN(0.034, 0.034, 0.03), 0, 0.243, 0.06); t(nemes(), HEN(0.037, 0.037, 0.02), 0, 0.219, 0.06); t(M.bakelit, HEN(0.012, 0.015, 0.11).rotateX(PI / 2), 0, 0.219, 0.148); t(nemes(), HEN(0.006, 0.006, 0.02), 0, 0.2, 0.06);
  for (const q of [-1, 1]) { t(M.bakelit, HEN(0.014, 0.014, 0.014).rotateX(PI / 2), q * 0.08, 0.305, 0.129); } t(uveglap(), HEN(0.022, 0.022, 0.006, 30).rotateX(PI / 2), 0, 0.305, 0.1255); t(M.porcelan, new THREE.LatheGeometry([[0, 0.002], [0.02, 0.002], [0.032, 0.03], [0.035, 0.055], [0.032, 0.055], [0.028, 0.028], [0, 0.012]].map(p => new THREE.Vector2(...p)), 28), 0, 0.0385, 0.06);
  const f = t(szines(M.festekfekete, 0x1c0d05), HEN(0.003, 0.0035, 0.13, 10), 0, 0.125, 0.06), k = t(szines(M.festekfekete, 0x2a1408), new THREE.CircleGeometry(0.029, 24).rotateX(-PI / 2), 0, 0.08, 0.06, { uv: 1 }); f.visible = k.visible = false; let megy = 0;
  kezel('kavefozo', async () => { if (megy) return; if (k.visible) { k.visible = false; zaj('csesze_koccan', hely(g)); return szol('Jól esett. Pont ennyi kellett a folytatáshoz.'); } megy = 1; zaj('kave', hely(g)); await animal(1300, () => {}); f.visible = true; await animal(2900, () => {}); f.visible = false; k.visible = true; megy = 0; });
  return targy(s, g, 'kavefozo', 'Kávéfőző');
}
// Konyhapult: valódi mosogatómedence, alul-felül szekrény. A fal a -z oldalon van; x a pult közepe.
const pult = egyben((s, xb, xj, zf) => {
  const w = xj - xb, x = (xb + xj) / 2, E = szines(M.falfeher, 0x74877c), L = szines(M.tolgy, 0xd8b88e), z0 = zf - 0.6, sx = xb + 0.66, sw = 0.52, D = 0.62;
  s.doboz(M.feketefem, w - 0.04, 0.09, 0.5, x, 0, zf - 0.27, { r: 0.002 }); s.doboz(E, w, 0.02, 0.56, x, 0.09, zf - 0.29, { r: 0.002 }); for (const q of [xb + 0.01, xj - 0.01]) s.doboz(E, 0.02, 0.75, 0.56, q, 0.11, zf - 0.29, { r: 0.002 }); s.doboz(E, w - 0.042, 0.75, 0.016, x, 0.11, z0 + 0.042, { r: 0.002 });
  const n = 4, l = w / n; for (let i = 0; i < n; i++) { const c = xb + l * (i + 0.5); s.doboz(E, l - 0.012, 0.72, 0.02, c, 0.125, z0 + 0.0245, { r: 0.005 }); s.doboz(E, l - 0.13, 0.58, 0.008, c, 0.195, z0 + 0.012, { r: 0.003 }); s.henger(M.rez, 0.011, 0.011, 0.022, c + (i % 2 ? -1 : 1) * (l / 2 - 0.045), 0.65, z0 + 0.004, { rx: PI / 2 }); }
  const lap = (a, b, c, d) => s.doboz(L, b - a, 0.036, d - c, (a + b) / 2, 0.862, (c + d) / 2, { r: 0.003 }), zk = zf - 0.31, zh = 0.19; lap(xb - 0.005, sx - sw / 2, zf - D, zf); lap(sx + sw / 2, xj + 0.005, zf - D, zf); lap(sx - sw / 2, sx + sw / 2, zf - D, zk - zh); lap(sx - sw / 2, sx + sw / 2, zk + zh, zf);
  const N = nemes(); s.doboz(N, sw - 0.004, 0.006, zh * 2 - 0.004, sx, 0.72, zk, { r: 0.002 }); for (const q of [-1, 1]) { s.doboz(N, 0.006, 0.182, zh * 2 - 0.002, sx + q * (sw / 2 - 0.004), 0.72, zk, { r: 0.002 }); s.doboz(N, sw - 0.002, 0.182, 0.006, sx, 0.72, zk + q * (zh - 0.004), { r: 0.002 }); s.doboz(N, 0.024, 0.004, zh * 2 + 0.024, sx + q * (sw / 2 + 0.002), 0.898, zk, { r: 0.001 }); s.doboz(N, sw + 0.02, 0.004, 0.024, sx, 0.8982, zk + q * (zh + 0.002), { r: 0.001 }); } s.henger(sotet(), 0.026, 0.026, 0.003, sx, 0.7255, zk);
  s.doboz(M.csempe, w, 0.56, 0.01, x, 0.898, zf - 0.005, { r: 0.001 }); s.utkozo(x, zf - 0.31, w, 0.62, 0, 0.898);
  // felső szekrény
  s.doboz(E, w, 0.66, 0.3, x, 1.458, zf - 0.15, { r: 0.004 }); for (let i = 0; i < n; i++) { const c = xb + l * (i + 0.5); s.doboz(E, l - 0.01, 0.64, 0.02, c, 1.468, zf - 0.311, { r: 0.005 }); s.doboz(E, l - 0.12, 0.52, 0.008, c, 1.528, zf - 0.3225, { r: 0.003 }); s.henger(M.rez, 0.011, 0.011, 0.022, c + (i % 2 ? -1 : 1) * (l / 2 - 0.045), 1.52, zf - 0.332, { rx: PI / 2 }); }
  return { sx, zk };
});
const polc = egyben((s, x, z, h, m, mely, szintek) => { for (const q of [-1, 1]) s.doboz(M.tolgy, mely, m, 0.03, x, 0, z + q * (h / 2 - 0.015), { r: 0.003 }); for (const y of szintek) s.doboz(M.tolgy, mely - 0.006, 0.025, h - 0.06, x, y - 0.025, z, { r: 0.002 }); s.doboz(M.tolgy, 0.012, m - 0.08, h - 0.06, x + mely / 2 - 0.008, 0.04, z, { r: 0.002 }); s.utkozo(x, z, mely, h, 0, m); });
// Falnyi könyvespolc a nyugati fal előtt
const konyvfal = egyben((s, xf, z0, z1, m) => {
  const D = 0.3, x = xf + D / 2, L = z1 - z0, n = 4, l = L / n, Y = [0.12, 0.5, 0.86, 1.21, 1.56, 1.9]; s.doboz(M.dio, D - 0.03, 0.1, L - 0.03, x, 0, (z0 + z1) / 2, { r: 0.002 }); for (let i = 0; i <= n; i++) s.doboz(M.dio, D, m, 0.032, x, 0, z0 + i * l + (i ? i === n ? -0.016 : 0 : 0.016), { r: 0.003 }); s.doboz(M.dio, 0.012, m - 0.02, L - 0.03, xf + 0.007, 0.01, (z0 + z1) / 2, { r: 0.001 });
  for (const y of Y) for (let i = 0; i < n; i++) s.doboz(M.dio, D - 0.014, 0.024, l - 0.03, x, y - 0.024, z0 + (i + 0.5) * l, { r: 0.002 }); s.doboz(M.dio, D + 0.05, 0.05, L + 0.04, x + 0.012, m, (z0 + z1) / 2, { r: 0.012 }); s.utkozo(x, (z0 + z1) / 2, D, L, 0, m + 0.05);
  Y.forEach((y, j) => { for (let i = 0; i < n; i++) if (j !== 2 || i !== 2) { const h = l / 2 - 0.03; konyvsor(s, -h, h - s.rnd() * 0.14, y, 0, PI / 2, [xf + 0.115, z0 + (i + 0.5) * l]); } }); return [x, z0 + 2.5 * l, Y[2]];
});
const ny = (f, k, w = 0.9, t = 2.1, a = 0) => ({ f, k, w, a, t });
export function pihenoSzobak(uj) { uj('teakonyha', -8, -4.4, -4.6, -0.2, 8, 2.9); uj('olvasoszoba', -12.6, -8.2, -5.2, -0.2, 8, 3.1); }
export function piheno(e, ablak, ajto, festmeny) {
  const { teakonyha: k, olvasoszoba: o, emelet: f } = e.sz, W = -PI / 2, B = PI / 2;
  ajto(e, 'teakonyha', 'emelet', 'teakonyha', 'x', -1.4, -4.3, 8, 0.9, 2.1, 'fa', { felirat: 'Teakonyha', nev: 'Teakonyha', ir: -1 }); ajto(e, 'olvasoszoba', 'teakonyha', 'olvasoszoba', 'x', -1.4, -8.1, 8, 0.9, 2.1, 'fa', { felirat: 'Olvasószoba', nev: 'Olvasószoba', ir: -1 });
  felirat(f, 'Teakonyha', -4.2, 1.62, -0.62, B, { w: 0.36 });

  // ---------- teakonyha
  k.hej(szines(M.kockako, 0xc2b8a2), szines(M.falfeher, 0xc9bd9d), M.plafon, [ny('k', -1.4), ny('n', -1.4), ny('e', -6.2, 1.3, 2.45, 1.0)], { labanyag: M.szurke, lab: 0.08 }); ablak(k, 'e', -6.2, 1.3, 1.0, 2.45, { utca: 'udvar' });
  { const s = k; panel(s, -6.2, -1.5, 20, { szin: 0xffe9cb, arny: 1 }); panel(s, -6.3, -3.3, 9, { szin: 0xffe9cb });
    huto(s, -7.62, -0.49, PI); const { sx, zk } = pult(s, -7.3, -5.52, -0.2);
    { const g = s.csop(sx, 0.898, -0.262, { ry: PI }), t = T3(s, g), N = nemes(); t(N, HEN(0.022, 0.026, 0.05), 0, 0.025, 0); t(N, cso([[0, 0.05, 0], [0, 0.22, 0.01], [0, 0.27, 0.07], [0, 0.25, 0.15], [0, 0.2, 0.17]], 0.011), 0, 0, 0); t(N, dobozGeo(0.014, 0.012, 0.08, 0.004), 0.045, 0.045, 0.01, { rz: 0.3 }); t(N, HEN(0.01, 0.01, 0.05).rotateZ(PI / 2), 0.03, 0.035, 0);
      const v = t(new THREE.MeshStandardMaterial({ color: 0xcfe2ea, roughness: 0.05, transparent: true, opacity: 0.55 }), HEN(0.006, 0.008, 0.37, 12), 0, 0.015, 0.17); v.visible = false; kezel('konyhacsap', async () => { if (v.visible) return; v.visible = true; zaj('vizcsap', hely(g)); await animal(2600, () => {}); v.visible = false; }); targy(s, g, 'konyhacsap', 'Konyhai csap'); }
    kavefozo(s, -5.75, 0.898, -0.42, PI); laza(s, 'vintage_electric_kettle', -6.13, 0.898, -0.44, { nev: 'Vízforraló', anyag: 'fem', ry: 2.6, tomeg: 1 }); s.modell('wooden_cutting_board', -7.12, 0.898, -0.5, B, { s: 0.85 }); laza(s, 'croissant', -7.12, 0.932, -0.56, { nev: 'Kifli', anyag: 'puha', ry: 0.5, tomeg: 0.08 }); laza(s, 'lemon', -7.1, 0.932, -0.36, { nev: 'Citrom', anyag: 'puha', tomeg: 0.12, rz: B });
    nez(s, s.modell('electric_stove', -5.23, 0, -0.545, PI, { u: 1 }), 'Tűzhely', 'A bal hátsó lap régóta nem melegszik. A levest ezért hívják itt türelemjátéknak.'); laza(s, 'holland_fazek', -5.23, 0.862, -0.52, { nev: 'Öntöttvas lábas', anyag: 'fem', tomeg: 3.5, ry: 0.2 });
    nez(s, s.test(M.rez, dobozGeo(0.12, 0.035, 0.004, 0.001), -6.41, 2.03, -0.534), 'Bögrés szekrény', 'Minden bögrén név. Nem segít: mindig a tiéd van a mosogatóban.');
    // nyitott edényespolc a keleti falnál
    polc(s, -4.602, -3.55, 1.7, 1.62, 0.4, [0.14, 0.56, 0.94, 1.3, 1.62]);
    for (const [n, y, z, nev, anyag, tomeg, m = {}] of [['wok', 0.14, -4.06, 'Wok', 'fem', 1.4], ['nagy_fazek', 0.14, -3.52, 'Nagy fazék', 'fem', 2.2], ['vasserpenyo', 0.14, -3.02, 'Vasserpenyő', 'fem', 2.4], ['tagine', 0.56, -4.12, 'Agyagedény', SP, 1.6, { torik: 2.4 }], ['szuroedeny', 0.56, -3.62, 'Szűrőedény', 'fem', 0.7], ['keverotalak', 0.56, -3.1, 'Keverőtálak', SP, 1.1, { torik: 2.6 }], ['rezserpenyo', 0.94, -4.05, 'Rézserpenyő', 'fem', 1.3], ['nyeles_labas', 0.94, -3.52, 'Nyeles lábas', 'fem', 0.9], ['sutotal', 0.94, -3.04, 'Sütőtál', SP, 1.2, { torik: 2.4 }], ['pitetal', 1.3, -4.12, 'Pitetál', SP, 0.9, { torik: 2.4 }], ['muffinsuto', 1.3, -3.66, 'Muffinsütő', 'fem', 0.6], ['brass_pot_01', 1.62, -3.95, 'Rézkondér', 'fem', 1.5]]) laza(s, n, -4.615, y, z, { nev, anyag, tomeg, ry: B, ...m });
    s.modell('long_life_food', -4.6, 1.3, -3.1, W, {}); s.modell('wicker_basket_02', -4.6, 1.62, -3.2, B, { mag: 0.22 });
    // étkezőasztal
    s.modell('round_wooden_table_02', -6.3, 0, -2.95, 0, { u: 1 }); s.modell('szek_kavehazi', -6.95, 0, -2.95, B, { u: 1 }); s.modell('szek_kavehazi', -5.66, 0, -3.02, W - 0.1, { u: 1 }); s.modell('szek_dio', -6.28, 0, -3.62, 0.06, { u: 1 });
    nez(s, s.modell('carrot_cake', -6.3, 0.75, -3.0, 0.4), 'Répatorta', 'A cetli szerint közös. A késnyomok szerint nem mindenkinek egyformán.'); laza(s, 'kek_bogre', -6.52, 0.75, -2.82, { nev: 'Kék bögre', anyag: SP, torik: 2.6, tomeg: 0.35, ry: 2.4 }); laza(s, 'kek_bogre', -6.08, 0.75, -3.16, { nev: 'Kék bögre', anyag: SP, torik: 2.6, tomeg: 0.35, ry: 0.7 });
    // tálaló a nyugati falnál
    s.modell('painted_wooden_cabinet', -7.655, 0, -3.35, B, { u: 1 }); laza(s, 'plastic_thermos', -7.72, 1.18, -3.72, { nev: 'Termosz', anyag: 'puha', tomeg: 0.6, ry: B }); s.modell('antique_ceramic_vase_01', -7.74, 1.18, -2.98, 0, { mag: 0.27 }); laza(s, 'wooden_bowl_02', -7.6, 1.18, -3.38, { nev: 'Fatálka', anyag: 'fa', tomeg: 0.2 }); laza(s, 'wooden_spoon', -7.5, 1.18, -3.6, { nev: 'Fakanál', anyag: 'fa', tomeg: 0.1, ry: 0.3 }); laza(s, 'yellow_onion', -7.52, 1.18, -3.16, { nev: 'Vöröshagyma', anyag: 'puha', tomeg: 0.15 });
    tabla(s, 0.78, 0.46, -7.985, 1.82, -3.35, B, kiir('KONYHAI REND\n\nAki az utolsót issza, újat főz.\nA csésze magától nem lesz tiszta.\nA zöld dobozos teához kérj engedélyt.', { meret: 52, hatter: '#cdbb90', szin: '#17100a' })); { const m = s.modell('vintage_telephone_wall_clock', -4.4, 1.5, -2.35, W, { fal: 1 }); let n = 0, megy = 0; kezel('rogzito', async () => { if (megy) return; megy = 1; const u = ROGZITO[n++ % ROGZITO.length]; zaj('retesz', hely(m)); await beszed(u.hang, u.sz, { telefon: true }); megy = 0; }); targy(s, m, 'rogzito', 'Üzenetrögzítő'); } kuka(s, -4.66, -2.3, 0.4, 0.42, { u: 0.3 }); s.modell('postcard_set_01', -4.41, 1.6, -3.3, W, { mag: 0.52, fal: 1 });
  }
  // ---------- olvasószoba
  o.hej(M.parketta, szines(M.falzold, 0x6f7f74), M.plafon, [ny('k', -1.4), ny('e', -10.4, 1.5, 2.6, 0.9)], { lambéria: M.dio, parkany: 1 }); ablak(o, 'e', -10.4, 1.5, 0.9, 2.6, { utca: 'udvar' });
  { const s = o; s.modell('Chandelier_03', -10.2, 2.3, -2.75, 0, { mag: 0.8, nemArnyek: 1 }); s.lampa(-10.2, 2.1, -2.75, 0xffcf9c, 27, 9, { arny: 1, szog: 1.35 });
    const [px, pz, py] = konyvfal(s, -12.578, -5.08, -0.86, 2.26); s.modell('dutch_ship_medium', px, py, pz, B, { mag: 0.28 });
    { const b = s.test(M.rez, dobozGeo(0.004, 0.035, 0.12, 0.001), -12.277, 1.548, -2.97); let n = 0; kezel('konyvespolc', () => { zaj('konyvlap', hely(b)); szol(['Beleolvasok egybe. A 31. oldalon valaki aláhúzta azt, hogy „na”.', 'Egy könyvjelző villamosjegyből. A lyukasztás szerint 1998-ban szálltak le róla.', 'Szépirodalom, ábécérendben. Kivéve azokat, amiket szeretnek.'][n++ % 3]); }); targy(s, b, 'konyvespolc', 'Könyvespolc'); }
    s.doboz(M.jacquard, 1.95, 0.012, 2.5, -10.2, 0, -2.75, { r: 0.004 }); s.modell('round_wooden_table_02', -10.2, 0.012, -2.75, 0, { u: 1 }); s.modell('szek_windsor', -10.2, 0.012, -3.42, 0, { u: 1 }); s.modell('szek_windsor', -10.24, 0.012, -2.08, PI + 0.12, { u: 1 });
    { const m = s.modell('chess_set', -10.2, 0.762, -2.75, 0, { s: 0.85 }); let n = 0; kezel('sakk', () => { zaj('sakk', hely(m)); szol(['Félbehagyott parti. Mellette cetli: „Most te jössz. Ráérsz.”', 'Visszateszem, ahol volt. Egy félbehagyott játszmába nem nyúl bele az ember.'][n++ % 2]); }); targy(s, m, 'sakk', 'Sakktábla'); }
    s.modell('fotel_fules', -11.5, 0, -4.35, 0.7, { u: 1 }); s.modell('side_table_tall_01', -10.76, 0, -4.68, 0, { u: 1 }); bankarlampa(s, -10.76, 0.76, -4.7, 0.6, { ero: 4, tav: 4.5 }); s.modell('fotel_oliva', -11.64, 0, -1.85, B, { u: 1 }); s.modell('fotel_dongas', -10.4, 0, -0.7, PI - 0.1, { u: 1 }); s.modell('side_table_01', -9.62, 0, -0.52, 0, { u: 1 });
    { const m = s.modell('hintaszek_kek', -10.04, 0, -4.4, B - 0.25, { u: 1 }); m.userData.mozog = 1; let megy = 0; kezel('hintaszek', async () => { if (megy) return; megy = 1; zaj('szek_nyikorog', hely(m)); const r = m.rotation.clone(); m.rotation.order = 'YXZ'; await animal(3600, q => { m.rotation.x = Math.sin(q * 6 * PI) * 0.055 * (1 - q); }); m.rotation.copy(r); megy = 0; }); targy(s, m, 'hintaszek', 'Hintaszék', 'hasznal', { tav: 2.6 }); }
    { const m = s.modell('scandinavian_masonry_heater', -8.69, 0, -4.45, W); s.utkozo(-8.88, -4.59, 1.34, 1.18, 0, 2.36); kezel('kalyha', () => { zaj('kalyha', hely(m)); szol('Kihűlt cserépkályha. Ma már a radiátor fűt helyette, de róla legalább lehet mesélni.'); }); targy(s, m, 'kalyha', 'Cserépkályha', 'hasznal', { tav: 1.9 }); }
    s.modell('chinese_cabinet', -11.65, 0, -0.49, PI, { u: 1 }); konyvkupac(s, -9.72, 0.55, -0.5, 4); laza(s, 'round_spectacles', -9.48, 0.55, -0.46, { nev: 'Szemüveg', anyag: 'fem', tomeg: 0.05, ry: 2.8 });
    { const p = s.modell('agyagfazek', -8.55, 0, -0.52, 0, { mag: 0.34 }), a = s.modell('szaraz_ag', -8.55, 0.05, -0.52, 0.5, { mag: 0.95 }); p.updateMatrixWorld(true); p.attach(a); delete a.userData.nev; } s.utkozo(-8.55, -0.52, 0.42, 0.36, 0, 0.9);
    festmeny(s, 'folyonal', 1.2, -10.2, 1.85, -0.215, PI); festmeny(s, 'fasor', 0.8, -8.215, 1.85, -2.9, W);
    for (const x of [-11.02, -9.38]) { s.modell('industrial_wall_sconce', x, 1.66, -0.2, PI, { fal: 1 }); s.lampa(x, 1.72, -0.6, 0xffc48a, 1.3, 4.5); }
    tabla(s, 0.42, 0.3, -8.22, 1.62, -0.6, W, kiir('Itt halkan olvasunk.\nKorrektorok magukban\nis csak suttogva.', { meret: 44 }));
  }
}
