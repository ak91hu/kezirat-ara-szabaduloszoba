// Használati nyomok: a tárgyak kopottak, de nem egyformán, a feliratok pedig épek maradnak.
import { test, expect, chromium } from '@playwright/test';
let b, p; const hibak = [];
test.beforeAll(async () => {
  test.setTimeout(600000); b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }); p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', e => hibak.push(e.message)); p.on('console', m => /THREE|shader|WebGL|Hiányzó/i.test(m.text()) && m.type() !== 'log' && !/GL Driver Message|KHR_parallel_shader_compile/.test(m.text()) && hibak.push(m.text().slice(0, 300)));
  await p.goto('/'); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { window.__kop = []; for (const s of Object.values(window.__jatek.epulet().sz)) s.g.traverse(o => o.userData.nev && window.__kop.push({ sz: s.id, nev: o.userData.nev, e: o.userData.kopas || null })); });
});
test.afterAll(() => b?.close());
test('sok tárgy kopott, és a mértékük eltér', async () => {
  const l = await p.evaluate(() => window.__kop.filter(k => k.e)); expect(l.length).toBeGreaterThan(60);
  expect(new Set(l.map(k => k.e.map(v => v.toFixed(2)).join())).size).toBeGreaterThan(30);
  const r = l.map(k => k.e[2]); expect(r.filter(v => v > 0.3).length, 'repedt').toBeGreaterThan(8); expect(r.filter(v => v === 0).length, 'nem repedt').toBeGreaterThan(20);
});
test('az óra, a kép és a figyelmeztető tábla ép marad', async () => { expect(await p.evaluate(() => window.__kop.filter(k => k.e && /clock|picture_frame|WetFloor|clipboard|encyclopedia|notebook|notepad|alarm/.test(k.nev)))).toEqual([]); });
test('a kopás a képen is látszik, a tárgy mégsem lesz fekete', async () => {
  const m = await p.evaluate(async () => {
    const { J, G, hova } = window.__jatek, c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); c.width = 320; c.height = 180; J.kesz = false; J.mod = 'jatek'; document.querySelector('.cimlap')?.remove(); window.__rogzitett = 1;
    const ki = {}; for (const [n, s, x, z, y] of [['öltözőszekrény', 'oltozo', -6.4, -5.4, 1.0], ['kopott polc', 'alagut', 6.2, -11.4, 0]]) {
      hova(s, x, z, y); for (let i = 0; i < 6; i++) J.lep(0.05);
      const kep = () => { G.rajzol(1); q.drawImage(G.R.domElement, 0, 0, 320, 180); return q.getImageData(0, 0, 320, 180).data; }, a = kep(), regi = []; const l = new Set(); G.scene.traverse(o => { for (const v of [].concat(o.material || [])) if (v.userData?.kopas?.ero?.isVector3) l.add(v.userData.kopas.ero); });
      for (const v of l) { regi.push([v, v.clone()]); v.set(0, 0, 0); } const e = kep(); for (const [v, w] of regi) v.copy(w);
      let k = 0, f = 0; for (let i = 0; i < a.length; i += 4) { k += Math.abs(a[i] - e[i]) > 8; f += a[i] + a[i + 1] + a[i + 2]; } ki[n] = { elter: k / (320 * 180), fenyes: f / (3 * 320 * 180) };
    } return ki; });
  for (const [n, v] of Object.entries(m)) { expect(v.elter, n).toBeGreaterThan(0.01); expect(v.fenyes, n).toBeGreaterThan(6); }
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
