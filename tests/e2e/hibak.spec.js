import { test, expect } from '@playwright/test';
// Hibapróbák: elveszett kapcsolat, letiltott grafika, sérült mentés, elakadó képkocka. Megoldást nem tartalmaz.
const kesz = p => p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }), K = 'kezirat-ara-mentes';
test.setTimeout(600000);

test('letiltott grafikánál a valódi okot írja ki, teendőkkel és gombbal', async ({ page: p }) => {
  await p.addInitScript(() => { const r = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : r.call(this, t, ...a); }; });
  await p.goto('/'); await expect(p.locator('.cimlap')).toHaveAttribute('data-hiba', 'webgl', { timeout: 270000 }); await expect(p.locator('.allapot')).toContainText('nem tud térben rajzolni'); expect(await p.locator('.tanacs li').count()).toBeGreaterThan(1); await expect(p.getByRole('button', { name: 'Újra megpróbálom' })).toBeFocused();
  const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Letöltöm a hibajegyzéket' }).click()]); expect(d.suggestedFilename()).toBe('kezirat-hibajegyzek.txt');
});

test('ha a modellek nem érkeznek meg, hálózati hibát ír, és újrapróbálva kinyílik a ház', async ({ page: p }) => {
  await p.route(/\.glb/, r => r.abort()); await p.goto('/'); await expect(p.locator('.cimlap')).toHaveAttribute('data-hiba', 'halozat', { timeout: 270000 }); await expect(p.locator('.allapot')).not.toContainText(/WebGL|grafik/i);
  await p.unroute(/\.glb/); await p.getByRole('button', { name: 'Újra megpróbálom' }).click(); await kesz(p); await expect(p.getByRole('button', { name: 'Belépek' })).toBeVisible();
});

test('egy-egy hiányzó modell és zaj nem állítja meg a játékot', async ({ page: p }) => {
  let n = 0; await p.route(/lemon\.glb|croissant\.glb|\/assets\/zaj\/.*_1\.mp3/, r => { n++; return r.abort(); }); const h = []; p.on('pageerror', e => h.push(e.message)); await p.goto('/'); await kesz(p); await p.evaluate(() => { window.__jatek.J.zarNelkul = true; }); await p.getByRole('button', { name: 'Belépek' }).click(); await p.waitForFunction(() => window.__jatek.J.mod === 'jatek'); await p.waitForTimeout(1500); expect(n).toBeGreaterThan(5); expect(h).toEqual([]);
});

test('sérült mentésnél szól, és játszható marad', async ({ page: p }) => {
  await p.goto('/'); await p.evaluate(K => { localStorage.setItem(K, '{"v":1,"megoldva":['); }, K); await p.reload(); await kesz(p); await expect(p.locator('.allapot')).toContainText('megsérült'); expect(await p.evaluate(K => localStorage.getItem(K + '-serult'), K)).toBe('{"v":1,"megoldva":['); await p.getByRole('button', { name: 'Belépek' }).click(); await p.waitForFunction(() => window.__jatek.J.mod === 'jatek');
});

test('szerverkimaradás, elakadó képkocka és hibás háttérmunka: a játék szól, ment és folytatható', async ({ page: p }) => {
  await p.goto('/'); await kesz(p); await p.evaluate(() => { window.__jatek.J.zarNelkul = true; }); await p.getByRole('button', { name: 'Belépek' }).click(); await p.waitForFunction(() => window.__jatek.J.mod === 'jatek');
  // a szerver kétszer hibázik, harmadszorra válaszol
  let n = 0; await p.route('**/api/ellenoriz', r => (++n < 3 ? r.fulfill({ status: 503, body: '' }) : r.continue())); expect(await p.evaluate(async () => { const r = await window.__jatek.ellenoriz('lecsuszott-szam', { ev: 1 }); return [r.ok, !!r.hiba]; })).toEqual([false, false]); expect(n).toBe(3); await p.unroute('**/api/ellenoriz');
  // végleges kiesés: jelez, a haladás nem változik
  await p.route('**/api/**', r => r.abort()); expect(await p.evaluate(async () => { const r = await window.__jatek.ellenoriz('lecsuszott-szam', { ev: 2 }); return [r.ok, r.hiba, window.__jatek.A().megoldva.length]; })).toEqual([false, true, 0]); await p.unroute('**/api/**');
  // egy hibás háttérmunka nem akasztja meg a többit
  expect(await p.evaluate(async () => { const { J } = window.__jatek; let fut = 0; J.hatter.unshift(() => { throw new Error('próba'); }, () => { fut = 1; }); for (let i = 0; i < 60 && !fut; i++) await new Promise(r => setTimeout(r, 100)); return fut; })).toBe(1);
  // sorozatos képkockahiba: ablak, mentés, folytatás
  await p.evaluate(() => { const { J } = window.__jatek; window.__lep = J.lep; J.lep = () => { throw new Error('próbahiba'); }; }); const t = p.getByRole('button', { name: 'Folytatom' }); await expect(t).toBeFocused({ timeout: 45000 }); const sz = p.getByRole('alertdialog').locator('p'); await expect(sz).toContainText('mentve van'); await expect(sz).toHaveCSS('opacity', '1');
  await p.evaluate(() => { window.__jatek.J.lep = window.__lep; }); await t.click(); const i0 = await p.evaluate(() => window.__jatek.J.ido); await p.waitForTimeout(700); expect(await p.evaluate(() => window.__jatek.J.ido)).toBeGreaterThan(i0); await expect(p.getByRole('alertdialog')).toHaveCount(0);
  // elkapatlan ígéret: a játékos magyar mondatot kap
  await p.evaluate(() => { window.__sz = []; new MutationObserver(() => window.__sz.push(document.querySelector('.felirat').textContent)).observe(document.querySelector('.felirat'), { childList: true, characterData: true, subtree: true }); Promise.reject(new Error('próbaígéret')); }); await p.waitForFunction(() => window.__sz.some(s => /a munkád mentve van/.test(s)), null, { timeout: 45000 });
});
