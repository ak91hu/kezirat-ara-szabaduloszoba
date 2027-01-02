// Az új berendezések és jelenetek: a két mosdó vendégei, a magától csukódó belső kapu, a kapu, a lábtörlő, a tiszta padló és a vakító csillogás. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
test.describe.configure({ mode: 'default' }); let p; const hibak = [];
test.beforeAll(async ({ browser }) => {
  test.setTimeout(180000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.vak = true; J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0);
  await p.evaluate(async () => { const j = window.__jatek, { J } = j; J.kesz = false; await J.haziakMind(); J.mod = 'jatek'; j.A().beall.megszolitas = false; window.__ki = id => j.szereplok.find(n => n.h.id === id); window.__ajto = id => j.ajtok.find(d => d.id === id); window.__megvar = async f => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 50)); return !!f(); }; window.__lep = mp => { for (let i = 0; i < mp * 25; i++) J.lep(0.04); }; });
});
test.afterAll(async () => { await p?.close(); });
test('a női mosdóban a hölgy csak az ajtónyitásra húzza meg a láncot, aztán kezet mos', async () => {
  const r = await p.evaluate(async () => {
    const j = window.__jatek, n = window.__ki('petra'), d = window.__ajto('vendegnoi'), fel = []; let u = ''; j.hova('ruhatar', -6.6, 4.6, 0); const van = await window.__megvar(() => n.o); window.__lep(3); const elotte = n.lepes || 'var', lanc = n.s.r.lancok[0], y0 = lanc.userData.y; d.cel = d.nyit = 1; let le = 0, kez = 9, V = new j.THREE.Vector3(), L = new j.THREE.Vector3();
    for (let i = 0; i < 500; i++) { j.J.lep(0.04); d.nyit = d.cel = 1; const t = document.querySelector('.felirat').textContent; if (t !== u) fel.push(u = t); le = Math.max(le, y0 - lanc.position.y); if (le > 0.05 && kez === 9) { n.g.updateMatrixWorld(true); n.o.getObjectByName('RightHand').getWorldPosition(V); lanc.getWorldPosition(L); L.y -= lanc.userData.h; kez = V.distanceTo(L); } }
    return { van, elotte, le, kez, utana: n.lepes, hely: [n.x, n.z], fel: fel.join(' '), lancok: n.s.r.lancok.length };
  });
  expect(r.van).toBe(true); expect(r.elotte).toBe('var'); expect(r.le).toBeGreaterThan(0.05); expect(r.kez, 'a kéz a fogantyún').toBeLessThan(0.16); expect(r.fel).toContain('lezúdul a víz'); expect(r.fel).toContain('folyik a csap'); expect(r.utana).toBe('kesz'); expect(Math.hypot(r.hely[0] + 10.1, r.hely[1] - 3.74)).toBeLessThan(0.3); expect(r.lancok).toBe(4);
});
test('ha a játékos elment és az ajtó csukva van, a jelenet elölről kezdődik', async () => {
  expect(await p.evaluate(() => { const n = window.__ki('petra'), d = window.__ajto('vendegnoi'); d.cel = d.nyit = 0; window.__jatek.hova('porta', 0, 4, 0); window.__lep(30); return [n.lepes, n.x, n.z]; })).toEqual(['var', -11.7, 3.56]);
});
test('a férfimosdóban az úr fütyörészik, megszólításkor abbahagyja', async () => {
  const r = await p.evaluate(async () => { const j = window.__jatek, n = window.__ki('adam'); window.__ajto('vendegferfi').cel = 0; j.hova('vendegferfi', -9.2, 1.5, 0); const van = await window.__megvar(() => n.o); let szol = 0; for (let i = 0; i < 300 && !n.futtyol; i++) { window.__lep(0.2); await new Promise(r => setTimeout(r, 20)); } szol = n.futtyol; n.beszel = 1; window.__lep(0.3); const kozben = n.futtyol; n.beszel = 0; return { van, szol, kozben, hely: [n.x, n.z], t: document.querySelector('.felirat').textContent, kesz: j.J.hangkesz }; });
  expect(r.van).toBe(true); expect(r.hely).toEqual([-10.5, 2.2]); expect(r.kozben).toBe(false); expect(r.szol).toBe(true);
});
test('a belső kapu magától visszacsukódik, de senkire nem csukódik rá', async () => {
  const r = await p.evaluate(() => { const j = window.__jatek, d = window.__ajto('belsokapu'), x = d.vz ? d.k : d.fix, z = d.vz ? d.fix : d.k, out = {}; for (const n of j.szereplok) if (Math.hypot(n.x - x, n.z - z) < 2 && !n.h.jelenet) { n.x += 50; } d.zar = 0; d.cel = d.nyit = 1; j.hova(d.a, x, z, 0); window.__lep(6); out.allok = d.cel; j.hova('porta', 3, 5.5, 0); window.__lep(1.2); out.meg = d.cel; window.__lep(6); out.vege = [d.cel, d.nyit]; return out; });
  expect(r.allok, 'rácsukódna a játékosra').toBe(1); expect(r.meg).toBe(1); expect(r.vege).toEqual([0, 0]);
});
test('a portán nincs tócsa, van kapu, lábtörlő, és a beállítások ceruzája kidolgozott', async () => {
  const r = await p.evaluate(() => { const j = window.__jatek, s = j.epulet().sz.porta, v = { tocsa: 0, haromszog: 0, labtorlo: 0 }; j.G.scene.traverse(o => { if (!o.isMesh) return; if (o.name === 'labtorlo') v.labtorlo++; const b = new j.THREE.Vector3(); o.getWorldPosition(b); if (/^viz/.test([].concat(o.material)[0]?.name || '') && b.x > s.x0 && b.x < s.x1 && b.z > s.z0 && b.z < s.z1 && Math.abs(b.y) < 0.1) v.tocsa++; }); const k = j.G.scene.getObjectByName('fokapu'); k.traverse(o => { if (o.isMesh) v.haromszog += (o.geometry.index || o.geometry.attributes.position).count / 3; }); return v; });
  expect(r.tocsa).toBe(0); expect(r.labtorlo).toBe(1); expect(r.haromszog).toBeGreaterThan(20000);
});
test('a parkettán nem villan vakító fehér folt', async () => {
  // Ugyanaz a kép feketére vett parkettával is: ami csak az eredetin fehér, az a parketta csillanása.
  const r = await p.evaluate(() => { const j = window.__jatek, { G, J } = j, ki = {}, pa = new Set(); G.scene.traverse(o => { for (const m of [].concat(o.material || [])) if (/^parketta/.test(m.name)) pa.add(m); }); const k = document.createElement('canvas'); k.width = 960; k.height = 540; const q = k.getContext('2d', { willReadFrequently: true }), kep = () => { G.rajzol(0.01); q.drawImage(G.R.domElement, 0, 0, 960, 540); return q.getImageData(0, 0, 960, 540).data; };
    for (const [sz, x, z, cx, cz, y] of [['targyalo', -0.9, -0.9, -4, -3, 4], ['szerkesztoseg', 1, 5.5, -2, 1, 4], ['grafika', 5.5, -3.6, 8, -7, 8]]) { j.hova(sz, x, z, 0, y); const e = J.jatekosHely().p; j.nez(Math.atan2(-(cx - e.x), -(cz - e.z)), -0.5); window.__lep(0.5); const a = kep().slice(), regi = [...pa].map(m => [m, m.color.clone(), m.roughness, m.envMapIntensity]); for (const m of pa) { m.color.setScalar(0); m.roughness = 30; m.envMapIntensity = 0; } const b = kep(); for (const [m, c, r, v] of regi) { m.color.copy(c); m.roughness = r; m.envMapIntensity = v; } let f = 0, padlo = 0; for (let i = 0; i < a.length; i += 4) { const A = a[i] + a[i + 1] + a[i + 2], B = b[i] + b[i + 1] + b[i + 2]; if (A - B > 20) padlo++; if (A > 690 && A - B > 120) f++; } ki[sz] = [f, padlo]; } return ki; });
  for (const [sz, [f, padlo]] of Object.entries(r)) { expect(padlo, sz + ' padlója látszik').toBeGreaterThan(5000); expect(f, sz).toBeLessThan(12); }
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
