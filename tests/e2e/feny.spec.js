// A szobák fénye állandó: ugyanaz a látvány nem változhat attól, hogy a játékos az ajtó melyik oldalán áll.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.beforeAll(async ({ browser }) => { test.setTimeout(600000); p = await browser.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => hibak.push(e.message)); p.on('console', m => m.type() === 'error' && hibak.push(m.text().slice(0, 300))); await p.goto('/'); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); });
test.afterAll(() => p.close());
test('az ajtón átlépve egyik szoba színe és fényereje sem ugrik', async () => {
  const l = await p.evaluate(async () => {
    const j = window.__jatek, { J, G, ajtok } = j, K = G.kamera.clone(), ki = []; J.mod = 'proba'; window.__rogzitett = 1; const sz = j.epulet().sz, W = 96, H = 54;
    for (const d of ajtok.filter(d => sz[d.a] && sz[d.b])) {
      d.g.visible = false; const A = sz[d.a], B = sz[d.b], x = d.vz ? d.k : d.fix, z = d.vz ? d.fix : d.k, cx = (A.x0 + A.x1) / 2 - x, cz = (A.z0 + A.z1) / 2 - z, ir = Math.sign(d.vz ? cz : cx) || 1;
      K.fov = 70; K.aspect = W / H; K.updateProjectionMatrix(); K.position.set(x + (d.vz ? 0 : ir * 0.9), d.y + 1.6, z + (d.vz ? ir * 0.9 : 0)); K.lookAt(x, d.y + 1.3, z); K.updateMatrixWorld();
      const k = [G.fotoRajz([A, B], K, W, H), G.fotoRajz([B, A], K, W, H)]; d.g.visible = true; let most = 0, szin = 0, n = 0; const o = [[0, 0, 0], [0, 0, 0]];
      for (let i = 0; i < W * H * 4; i += 4) { const e = Math.max(...[0, 1, 2].map(c => Math.abs(k[0][i + c] - k[1][i + c]))); most += e > 24; n++; for (const q of [0, 1]) for (const c of [0, 1, 2]) o[q][c] += k[q][i + c]; }
      szin = Math.abs(Math.log((o[0][0] / o[0][2]) / (o[1][0] / o[1][2]))); ki.push({ ajto: d.id, elter: +(most / n).toFixed(3), szin: +szin.toFixed(3), feny: +Math.abs(Math.log((o[0][0] + o[0][1] + o[0][2]) / (o[1][0] + o[1][1] + o[1][2]))).toFixed(3) });
    } return ki;
  });
  console.log(JSON.stringify(l)); expect(l.length).toBeGreaterThan(8);
  for (const a of l) { expect(a.szin, `${a.ajto}: a fény színe`).toBeLessThan(0.05); expect(a.feny, `${a.ajto}: a fény ereje`).toBeLessThan(0.05); expect(a.elter, `${a.ajto}: eltérő képpontok`).toBeLessThan(0.06); }
});
test('járkálás közben a lámpák rendje és ereje nem változik', async () => {
  const l = await p.evaluate(async () => { const j = window.__jatek, { J, G } = j, { elsoSzoba } = await j.modul('/src/vilag/szobafeny.js'); const ki = []; for (const s of Object.values(j.epulet().sz)) { const v = new Set(); for (const [a, b] of [[0.15, 0.15], [0.85, 0.15], [0.5, 0.5], [0.15, 0.85], [0.85, 0.85]]) { const szem = { x: s.x0 + (s.x1 - s.x0) * a, y: s.y + 1.6, z: s.z0 + (s.z1 - s.z0) * b }; G.lampak([s], szem); v.add(JSON.stringify(elsoSzoba())); } ki.push([s.id, v.size]); } return ki; });
  for (const [id, n] of l) expect(n, id).toBe(1);
});
test('hibamentes', () => expect(hibak).toEqual([]));
