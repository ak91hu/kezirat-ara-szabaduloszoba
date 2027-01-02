import { test, expect } from '@playwright/test';
// Kezelési próba: valódi billentyűk és kattintások, megoldás nélkül.
test('belépés, járás, táblagép, telefon, beállítás, mentés', async ({ page }) => {
  const hibak = []; page.on('pageerror', e => hibak.push(e.message));
  await page.goto('/'); await page.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await page.evaluate(() => { window.__jatek.J.zarNelkul = true; }); await page.getByRole('button', { name: 'Belépek' }).click(); await expect(page.locator('.cimlap')).toHaveCount(0);
  const h0 = await page.evaluate(() => ({ ...window.__jatek.J.jatekosHely().p })); /* fókuszváltáskor a játék elengedi a billentyűket, ezért ismétel */ await expect.poll(async () => { await page.keyboard.down('KeyW'); return page.evaluate(h => { const { J } = window.__jatek, q = J.jatekosHely().p; return J.mod !== 'jatek' ? J.mod : Math.hypot(q.x - h.x, q.z - h.z) > 0.45; }, h0); }, { timeout: 45000 }).toBe(true); await page.keyboard.up('KeyW');
  const h1 = await page.evaluate(() => ({ ...window.__jatek.J.jatekosHely().p })); expect(Math.hypot(h1.x - h0.x, h1.z - h0.z)).toBeGreaterThan(0.4);
  await page.keyboard.press('KeyF'); expect(await page.evaluate(() => window.__jatek.J.zseb)).toBe(true);
  for (const [gomb, mi] of [['Tab', 'táblagép'], ['KeyT', 'telefon'], ['KeyB', 'táska'], ['KeyO', 'beállítás']]) { await page.keyboard.press(gomb); await page.waitForFunction(() => window.__jatek.J.mod === 'ui', null, { timeout: 45000 }).catch(() => { throw new Error('Nem nyílt meg: ' + mi); }); await page.keyboard.press('Escape'); await page.waitForFunction(() => window.__jatek.J.mod === 'jatek', null, { timeout: 45000 }).catch(() => { throw new Error('Nem csukódott be: ' + mi); }); }
  const sz = await page.evaluate(() => document.body.innerText); expect(sz).not.toMatch(/\d+\s*%|\d+\s*\/\s*\d+ (rejtély|feladat)|feladat teljesítve/i);
  await page.evaluate(() => window.__jatek.hova('porta', 1.2, 4.4, 1)); await page.waitForTimeout(400); await page.reload(); await page.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); await expect(page.getByRole('button', { name: /^Folytatom/ })).toBeVisible();
  expect(hibak).toEqual([]);
});
