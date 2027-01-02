// A játék percenként elküldi a statisztikát a készítőjének; a címlap ezt megmondja, és kikapcsolva semmi nem megy el.
import { test, expect } from '@playwright/test'; import { readFileSync } from 'node:fs';
let p, az = ''; const hibak = [], kuldesek = [];
test.describe.configure({ mode: 'default' });
const kulcs = () => readFileSync('.adatok/uzemelteto-kulcs.txt', 'utf8').trim(), api = (ut, data) => p.request.post('/api/' + ut, { data, headers: { authorization: 'Bearer ' + kulcs() } });
test.beforeAll(async ({ browser }) => {
  test.setTimeout(180000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); p.on('request', r => { if (r.url().includes('/api/statisztika')) kuldesek.push(r.postDataJSON()); });
  await p.addInitScript(() => { window.__kuldes = true; }); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.vak = true; J.hatter.length = 0; });
});
test.afterAll(async () => { if (az) await api('uzemelteto/torol', { az }); await p?.close(); });
test('a címlap megmondja, hogy a játék statisztikát küld, és belépésig nem küld', async () => { await expect(p.locator('.kozles')).toContainText('elküldi a készítőjének'); await p.waitForTimeout(3000); expect(kuldesek).toEqual([]); });
test('belépés után a játékidő, a hely és az események megérkeznek', async () => {
  test.setTimeout(60000); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0); await p.waitForTimeout(2500); await p.evaluate(async () => { const j = window.__jatek; j.J.iratNez(j.allapot.lathatoFajlok()[0].f); }); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.evaluate(() => window.__jatek.ellenoriz('lecsuszott-szam', { ev: 1234 })); await expect.poll(() => kuldesek.length, { timeout: 30000 }).toBeGreaterThan(0);
  const k = kuldesek[0]; az = k.s.az; expect(k.gep.rendszer).toBe('Windows'); expect(JSON.stringify(k)).not.toContain('token'); await expect.poll(async () => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); const r = await api('uzemelteto/jatekos', { az }); return r.ok() ? (await r.json()).esemenyek.map(e => e[1]).join() : ''; }, { timeout: 10000 }).toMatch(/valasz.*irat.*be/); const r = await (await api('uzemelteto/jatekos', { az })).json(); expect(r.jatekos.ido).toBeGreaterThan(2); expect(r.jatekos.allas.rejt).toBe('lecsuszott-szam'); expect(r.esemenyek.find(e => e[1] === 'valasz')[2]).toBe('lecsuszott-szam|0|{"ev":1234}');
});
test('a játékos kikapcsolhatja és töröltetheti', async () => {
  test.setTimeout(30000); await p.keyboard.press('o'); const b = p.locator('.beallitas'); await expect(b).toBeVisible(); await b.getByLabel('Így szólítson a készítő').fill('Joi'); await p.keyboard.press('Tab'); await expect(b).toBeVisible(); expect(await p.evaluate(() => JSON.parse(localStorage.getItem('kezirat-ara-kuldes')).nev)).toBe('Joi'); if (process.env.KEP) { await b.locator('#adatok').scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.KEP + '/uz3.png' }); }
  await b.getByRole('button', { name: 'Töröltetem, amit eddig elküldtem' }).click(); await p.locator('.valaszto').getByRole('button', { name: 'Töröltetem', exact: true }).click(); await expect(b.locator('p[role=status]')).toHaveText('Törölve. A küldést is kikapcsoltam.'); await expect(b.getByLabel('Elküldöm a statisztikát')).not.toBeChecked(); expect((await api('uzemelteto/jatekos', { az })).status()).toBe(404); await p.waitForTimeout(500); const n = kuldesek.length; await p.evaluate(async () => { document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('pagehide')); }); await p.waitForTimeout(1500); expect(kuldesek.slice(n).filter(x => x.s)).toEqual([]); expect((await api('uzemelteto/jatekos', { az })).status()).toBe(404);
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
