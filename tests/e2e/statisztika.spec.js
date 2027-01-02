// A statisztika a valódi időt méri, a lapja olvasható, és az adatok túlélik az újratöltést és a tároló törlését.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.describe.configure({ mode: 'default' });
test.beforeAll(async ({ browser }) => {
  test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.vak = true; J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0);
});
test.afterAll(async () => { await p?.close(); });
const stat = () => p.evaluate(() => window.__jatek.stat.osszes());
test('a játékidő megegyezik az órával mért idővel', async () => {
  test.setTimeout(600000); const a = (await stat()).o.mind?.ido?.ossz || 0, t = Date.now(); await p.evaluate(() => { window.__jatek.J.tetlen = 0; }); await p.waitForTimeout(12000); const b = (await stat()).o.mind, e = (Date.now() - t) / 1000;
  expect(Math.abs(b.ido.ossz - a - e)).toBeLessThan(2.5); const o = f => Object.values(f).reduce((x, y) => x + y, 0), sz = o(Object.fromEntries(Object.entries(b.szoba).map(([k, v]) => [k, v.ido || 0]))); for (const [n, v] of [['tevékenység', o(b.mod)], ['óra', o(b.ora)], ['szoba', sz]]) expect(Math.abs(v - b.ido.ossz), n).toBeLessThan(0.01);
});
test('a séta, az ajtó, az irat és a szünet is bekerül', async () => {
  test.setTimeout(600000); await p.evaluate(() => { const j = window.__jatek; j.hova('porta', 0.2, 5.5, 0); }); await p.keyboard.down('w'); await p.waitForTimeout(2500); await p.keyboard.up('w'); await p.evaluate(() => { const j = window.__jatek; j.J.hasznal(j.targyKeres('ajto:folyoso')); j.J.iratNez(j.allapot.lathatoFajlok()[0].f); }); await p.waitForTimeout(600); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.keyboard.press('o'); await expect(p.locator('.beallitas')).toBeVisible(); const e = (await stat()).o.mind.ido; await p.waitForTimeout(3300); const u = (await stat()).o.mind; expect(u.ido.ossz - e.ossz).toBeLessThan(1.5); expect(u.ido.szunet).toBeGreaterThan(2); expect(u.tav.jar).toBeGreaterThan(1); expect(u.db.lepes).toBeGreaterThan(1); expect(u.db.ajto).toBe(1); expect(Object.keys(u.irat).length).toBeGreaterThan(0);
});
test('a lap megnyílik a beállításokból, nincs rajta százalék, és semmi nem lóg ki', async () => {
  await p.getByRole('button', { name: 'Játékstatisztika' }).click(); const l = p.locator('.statisztika'); await expect(l).toBeVisible(); await expect(l.locator('.nagyszam')).toHaveText(/^(\d+ óra ?)?(\d+ perc ?)?(\d+ másodperc)?$/); await l.getByRole('button', { name: 'Minden játék' }).click(); for (const c of ['Az utolsó három hét', 'Mivel telt az idő', 'Hol jártál', 'Hogyan játszottál']) await expect(l.getByRole('heading', { name: c })).toBeVisible();
  expect(await l.innerText()).not.toMatch(/%|\d+\s*\/\s*\d+|undefined|NaN|hátra van/); expect(await p.evaluate(() => { const l = document.querySelector('.statlap'); return [l.scrollWidth - l.clientWidth, ...[...l.querySelectorAll('section')].map(s => s.scrollWidth - s.clientWidth)].filter(x => x > 2); })).toEqual([]);
  const o = l.locator('.racs2 button').nth(20); await o.hover(); await expect(l.locator('.oszlopok output').first()).toHaveText(/perc|mp|óra/);
});
test('az adatok a tároló törlése és az újratöltés után is megvannak', async () => {
  test.setTimeout(600000); await p.evaluate(() => window.__jatek.stat.mentes(true)); await p.waitForTimeout(800); const e = (await stat()).o.mind.ido.ossz; expect(e).toBeGreaterThan(10);
  await p.addInitScript(() => { if (!sessionStorage.getItem('torolt')) { sessionStorage.setItem('torolt', 1); localStorage.clear(); } }); await p.reload(); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); await expect.poll(async () => (await stat()).o.mind?.ido?.ossz || 0).toBeGreaterThanOrEqual(e - 0.01);
  await p.getByRole('button', { name: 'Statisztika', exact: true }).click(); await expect(p.locator('.statisztika .nagyszam')).toBeVisible(); await p.getByRole('button', { name: 'Vissza', exact: true }).click(); await expect(p.locator('.statisztika')).toHaveCount(0);
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
