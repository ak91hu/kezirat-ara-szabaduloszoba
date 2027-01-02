// Személyzeti öltöző a földszinten, mosdó az első emeleten és a pincében.
import * as THREE from 'three';
import { M, modell, szines } from './anyagok.js';
import { meretUV } from './epit.js';
import { kiir, kuka, tabla } from './butor.js';
import { BETU, feliratTex } from './irat.js';
import { laza } from './fizika.js';
import { alu, nemes } from './korszeru.js';
import { felirat, fulkek, mosdo, nez, panel, szappan, szarito, torlo, tukor, wc, wckefe } from './szaniter.js';
import { kabat, kalap } from './targyformak.js';
const PI = Math.PI, W = -PI / 2, B = PI / 2, ny = (f, k, w = 0.9, t = 2.1, a = 0) => ({ f, k, w, a, t });
export function ujSzobak(uj) { uj('dolgozoi', -9.4, -4.4, -2.8, -0.2, 0, 2.8); uj('emeletimosdo', 8.8, 12.4, 0, 3.2, 4, 2.9); uj('pincemosdo', 15, 18, 1.6, 5, -4, 2.6); }

// Szekrénysor egyetlen modellből: a zártak egy hálóban, a nyitott ajtaja külön fordul.
function szekrenyek(s, x0, zf, db, nyitva) {
  const m = modell('szekreny'), Z = szines(M.zoldfem, 0xe4efe6), N = nemes(), resz = {}; m.updateMatrixWorld(true); m.traverse(o => { if (o.isMesh) (resz[/Chrome|chrome/.test(o.material.name) ? 'krom' : /ajto/.test(o.name + o.parent?.name) ? 'ajto' : 'test'] ||= []).push(o); });
  const geo = (l, tol) => l.map(o => { const g = o.geometry.clone().applyMatrix4(o.matrixWorld); if (tol) g.translate(-0.131, 0, -0.142); return meretUV(g.index ? g.toNonIndexed() : g, 1.1); }), nevek = ['SOMI', 'LACI', 'MARIKA', '', 'GÁBOR', 'PANNI', '', 'ERNŐ', ''];
  for (let i = 0; i < db; i++) {
    const x = x0 + 0.15 + i * 0.302, z = zf + 0.155; for (const g of geo(resz.test)) s.geo(Z, g, x, 0, z); if (i !== nyitva) { for (const g of geo(resz.ajto)) s.geo(Z, g, x, 0, z); for (const g of geo(resz.krom || [])) s.geo(N, g, x, 0, z); }
    else { const a = s.csop(x + 0.131, 0, z + 0.142, { ry: 1.75 }); a.userData.mozog = 1; for (const g of geo(resz.ajto, 1)) s.test(Z, g, 0, 0, 0, { szulo: a, uv: 1 }); for (const g of geo(resz.krom || [], 1)) s.test(N, g, 0, 0, 0, { szulo: a, uv: 1 }); s.r.szekrenyajto = a; continue; }
    tabla(s, 0.1, 0.034, x - 0.02, 1.52, z + 0.1572, 0, kiir(nevek[i] || '–', { meret: 64, hatter: '#e4dcc4', szin: '#1d1712', betu: BETU.gep })); if (i % 3 !== 2) { s.doboz(M.rezkopott, 0.026, 0.03, 0.012, x - 0.1, 0.862, z + 0.161, { r: 0.004 }); }
  }
  s.utkozo(x0 + db * 0.151, zf + 0.16, db * 0.302, 0.33, 0, 1.78); nez(s, s.g.children[s.g.children.length - 1], 'Öltözőszekrény', 'Névre szóló szekrények. Amelyiken nincs név, abban is van cipő.');
}
// Frottír: sűrű, apró hurkok, kék szegélycsíkkal.
const frottir = () => { const a = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, map: feliratTex(512, 896, (q, w, h) => { q.fillStyle = '#d9d4c6'; q.fillRect(0, 0, w, h); q.fillStyle = '#39597c'; for (const y of [60, 84, h - 84, h - 60]) q.fillRect(0, y, w, y === 60 || y === h - 84 ? 14 : 6); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = Math.sin(x * 12.9 + y * 78.2) * 43758.5, r = v - Math.floor(v); q.fillStyle = r > 0.5 ? `rgba(255,255,255,${(r - 0.5) * 0.3})` : `rgba(40,34,24,${(0.5 - r) * 0.34})`; q.fillRect(x, y, 3, 3); } }) }); a.bumpMap = a.map; a.bumpScale = 1.6; return a; };

export function ujhelyek(e, ajto) {
  const { dolgozoi: d, emeletimosdo: em, pincemosdo: pi, lepcso, kazanhaz } = e.sz;
  ajto(e, 'dolgozoi', 'folyoso', 'dolgozoi', 'x', -1.9, -4.3, 0, 0.9, 2.1, 'fa', { felirat: 'Öltöző', nev: 'Személyzeti öltöző', ir: -1 });
  ajto(e, 'emeletimosdo', 'lepcso', 'emeletimosdo', 'x', 0.9, 8.7, 4, 0.9, 2.1, 'fa', { felirat: 'Mosdó', nev: 'Mosdó' });
  ajto(e, 'pincemosdo', 'kazanhaz', 'pincemosdo', 'x', 3.05, 14.9, -4, 0.85, 2.1, 'acel', { felirat: 'Mosdó', nev: 'Pincei mosdó' });

  // ---------- SZEMÉLYZETI ÖLTÖZŐ
  d.hej(szines(M.nyomdapadlo, 0xa9a59a), szines(M.falzold, 0x9aa393), M.plafon, [ny('k', -1.9)], { labanyag: M.szurke, lab: 0.1 });
  { const s = d; panel(s, -6.0, -1.5, 15, { szin: 0xf3e9d4, arny: 1 }); panel(s, -8.3, -1.5, 11, { szin: 0xf3e9d4 }); const nyitva = 7; szekrenyek(s, -9.1, -2.8, 12, nyitva);
    // a nyitott szekrényben: ing, kabát, bakancs; az ajtaján törölköző
    const x = -9.1 + 0.15 + nyitva * 0.302; kabat(s, x - 0.005, 1.52, -2.632, B, 0x3d4a5c, 0.72).scale.set(0.42, 1, 0.9); s.henger(alu(), 0.005, 0.005, 0.296, x, 1.406, -2.632, { rz: PI / 2 }); s.doboz(M.karton, 0.2, 0.1, 0.16, x, 0.002, -2.66, { r: 0.004 }); s.r.torolkozoAnyag = frottir(); s.r.torolkozoFog = { p: new THREE.Vector3(x + 0.2, s.y + 1.42, -2.33), ry: B + 0.35 };
    // pad, akasztósor, tükör, cipők
    s.modell('painted_wooden_bench', -7.7, 0, -0.5, PI, { u: 1 }); s.doboz(M.dio, 2.2, 0.1, 0.022, -7.7, 1.62, -0.211, { r: 0.004 }); for (let i = 0; i < 7; i++) { const X = -8.66 + i * 0.32; s.henger(M.rezkopott, 0.007, 0.007, 0.13, X, 1.61, -0.285, { rx: PI / 2 }); s.geo(M.rezkopott, new THREE.SphereGeometry(0.014, 14, 10), X, 1.675, -0.352); }
    kabat(s, -8.66, 1.6425, -0.33, PI - 0.05, 0x4a5560, 0.82); kabat(s, -8.02, 1.6425, -0.33, PI - 0.05, 0x77613f, 0.7); kalap(s, -7.92, 0.651, -0.52, 0x2e2a26, 0.4);
    { const g = new THREE.PlaneGeometry(0.34, 0.8, 20, 30), v = g.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, Math.sin(v.getX(i) * 40) * 0.014 * (0.5 - v.getY(i)) + Math.abs(v.getX(i)) * -0.05); g.computeVertexNormals(); s.test(s.r.torolkozoAnyag, g, -6.74, 1.272, -0.29, { ry: PI, uv: 1 }); }
    tukor(s, 0.62, -5.55, -0.2, PI); mosdo(s, -5.55, -0.203, PI); szappan(s, -5.12, 1.05, -0.2, PI);
    s.modell('wicker_basket_02', -9.12, 0, -1.0, B, { mag: 0.42, u: 1 }); kuka(s, -4.68, -0.46, 0.3, 0.36, { u: 0.28 }); s.modell('wall_clock', -9.38, 2.1, -1.5, B, { mag: 0.3 }); s.modell('cardboard_box_01', -8.75, 1.761, -2.63, 0.1, { mag: 0.24 }); s.modell('cardboard_box_01', -6.1, 1.761, -2.63, -0.12, { mag: 0.2 }); s.modell('painted_wooden_stool', -9.1, 0, -1.78, 0, { u: 1 });
    laza(s, 'plastic_bottle_gallon', -7.4, 0.652, -0.52, { nev: 'Vizespalack', anyag: 'puha', mag: 0.24, tomeg: 0.5 });
    tabla(s, 0.56, 0.4, -9.388, 1.62, -2.1, B, kiir('ÖLTÖZŐREND\nKopogni kötelező.\nA zoknit mindenki\nhazaviszi.', { meret: 64, hatter: '#ece5d0', szin: '#241b13', betu: BETU.gep })); }

  const kozos = (s, n, k, lz, sz) => { s.hej(szines(M.kockako, sz), M.csempe, M.plafon, [ny('n', k, n)], { labanyag: M.szurke, lab: 0.08 }); lz.forEach(([x, z, f], i) => panel(s, x, z, f, { szin: 0xeef2ee, arny: i ? 0 : 1 })); };
  // ---------- I. EMELETI MOSDÓ
  kozos(em, 0.9, 0.9, [[9.9, 1.5, 12], [11.7, 1.6, 7]], 0xc9c4b8);
  { const s = em, sz = 3.2 / 3; fulkek(s, 12.4, 1.35, 0, 3, sz, M.lakk, [0, 1, 0]); for (let i = 0; i < 3; i++) { const z = (i + 0.5) * sz; wc(s, 12.397, z, W, i !== 2, 1); wckefe(s, 12.28, z - 0.38); } s.henger(alu(), 0.06, 0.06, 0.004, 10.2, 0, 1.6);
    for (const x of [9.6, 10.3]) mosdo(s, x, 3.197, PI); tukor(s, 1.35, 9.95, 3.2, PI); szappan(s, 9.95, 1.02, 3.2, PI); szarito(s, 8.8, 1.25, 2.55, B); torlo(s, 9.9, 1.35, 0, 0); kuka(s, 9.9, 0.24, 0.3, 0.42, { u: 0.3 }); s.modell('potted_plant_02', 10.6, 0, 0.3, 0.6, { mag: 0.7, u: 1 }); s.modell('wicker_basket_01', 9.14, 0, 1.9, 0.2, { mag: 0.16 }); felirat(s, 'Kérjük, húzza meg a láncot!', 10.35, 2.1, 0, 0, { w: 0.6, h: 0.1, meret: 60 }); }
  // ---------- PINCEI MOSDÓ
  kozos(pi, 0.85, 3.05, [[16.1, 3.2, 11]], 0xa9a498);
  { const s = pi; fulkek(s, 18, 1.35, 1.6, 2, 1, szines(M.zoldfem, 0x8fa39b), [1, 0]); for (let i = 0; i < 2; i++) { const z = 2.1 + i; wc(s, 17.997, z, W, i === 1, 1); wckefe(s, 17.88, z - 0.36); } for (const x of [15.8, 16.5]) mosdo(s, x, 4.997, PI); tukor(s, 1.1, 16.15, 5, PI); szappan(s, 16.15, 1.02, 5, PI); torlo(s, 15.0, 1.35, 4.2, B); kuka(s, 15.24, 4.15, 0.3, 0.42, { u: 0.3 }); laza(s, 'plunger', 17.5, 0, 3.95, { nev: 'Pumpa', anyag: 'puha', tomeg: 0.4 }); s.modell('wooden_bucket_01', 17.55, 0, 4.55, 0.3, { mag: 0.34, u: 1 });
    s.cso(szines(M.kopfem, 0x38587c), [[15.06, 2.42, 1.7], [15.06, 2.42, 4.92], [17.9, 2.42, 4.92]], 0.035, { n: 40 }); s.cso(M.feketefem, [[17.8, 2.5, 1.653], [15.1, 2.5, 1.653]], 0.05, { n: 2 }); s.henger(alu(), 0.06, 0.06, 0.004, 15.9, 0, 3.4); }
}
