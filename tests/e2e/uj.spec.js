// A címlap, a beállítólap, a zene és a dobálható tárgyak működése valódi kattintásokkal.
import { test, expect } from '@playwright/test';
const var_ = p => p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
// A panel minden látható eleme a panelen belül van, és tényleg az van legfelül a képernyőn.
const takaras = p => p.evaluate(() => { const l = document.querySelector('.beallitas'), t = l.querySelector('.lapos'), rossz = []; for (const e of l.querySelectorAll('label input,label select,.gombok button:not([hidden]),.bezar,h2')) { if (t.contains(e)) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, f = document.elementFromPoint(x, y); if (!(f && (e === f || e.contains(f) || f.contains(e) && l.contains(f)))) rossz.push((e.textContent || e.type) + ' takarva: ' + f?.className); if (r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) rossz.push((e.textContent || e.type) + ' kilóg'); } const b = [...l.querySelectorAll('.lapos label>span:first-child')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => 'levágva: ' + e.textContent); return [...rossz, ...b]; });
test('címlap, beállítások, tárgyak', async ({ page: p }) => {
  test.setTimeout(520000); const hibak = []; p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(p.locator('[data-k=szedes] b')).toHaveText(/^\d+ \/ \d+ darab$/); await var_(p); await expect(p.locator('.cimlap')).toHaveClass(/kesz/);
  await p.getByRole('button', { name: 'Beállítások' }).click();
  for (const [w, h] of [[1440, 810], [1024, 640], [700, 560]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(200); expect(await takaras(p), `${w}x${h}`).toEqual([]); } await p.setViewportSize({ width: 1280, height: 720 });
  // minden szabályzó ír és hat
  const be = k => p.evaluate(k => window.__jatek.A().beall[k], k), huz = async (n, v) => p.locator('.beallitas').getByLabel(n, { exact: false }).first().evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  for (const [n, k, v] of [['Összes hang', 'hang', 0.5], ['Zene', 'zene', 0.3], ['Zajok és terek', 'zaj', 0.4], ['Beszéd', 'beszed', 0.6], ['Látószög', 'latoszog', 82], ['Egér érzékenysége', 'erzekeny', 1.8], ['Betűméret', 'meret', 1.6]]) { await huz(n, v); expect(await be(k), n).toBeCloseTo(v); }
  expect(await p.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('25.6px'); expect(await takaras(p), 'legnagyobb betű').toEqual([]); await huz('Betűméret', 1);
  for (const [n, k] of [['Fejmozgás járás közben', 'fejmozgas'], ['Feliratok', 'felirat'], ['Tárgyak neve a célpontnál', 'targynevek'], ['Időre menő részek időmérővel', 'idomero']]) { const e = !!await be(k); await p.getByLabel(n).click(); expect(!!await be(k), n).toBe(!e); await p.getByLabel(n).click(); }
  await p.getByLabel('Részletesség').selectOption('kozepes'); await expect(p.getByRole('button', { name: 'Újranyitom a házat most' })).toBeVisible(); await p.getByLabel('Részletesség').selectOption('auto');
  await p.getByRole('button', { name: 'Források és licencek' }).click(); await expect(p.locator('.sima .lap')).toContainText('elevenlabs.io'); await p.getByRole('button', { name: 'Becsukom' }).click();
  await p.getByRole('button', { name: 'Vissza a címlapra' }).click(); await expect(p.locator('.beallitas')).toHaveCount(0);
  expect(await p.evaluate(() => window.__zene?.())).toMatchObject({ nev: 'cim', szol: true });
  await p.evaluate(() => { window.__jatek.J.zarNelkul = true; window.__jatek.J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0); expect(await be('latoszog')).toBe(82); await expect.poll(() => p.evaluate(() => window.__jatek.G.kamera.fov), { message: 'a látószög belépéskor érvényesül' }).toBe(82);
  // váza: felvétel, dobás, cserepek
  const db = () => p.evaluate(() => window.__jatek.targyak.filter(t => t.id.startsWith('laza:')).length), kez = () => p.evaluate(() => window.__jatek.J.kezben()?.l.nev ?? null);
  const nez = (sz, x, z, c) => p.evaluate(([sz, x, z, c]) => { const j = window.__jatek; j.hova(sz, x, z, 0); const s = j.epulet().sz[sz], o = j.G.kamera.position; for (let i = 0; i < 3; i++) j.J.lep(0.03); const d = [c[0] - o.x, s.y + c[1] - o.y, c[2] - o.z]; j.nez(Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))); for (let i = 0; i < 4; i++) j.J.lep(0.03); }, [sz, x, z, c]);
  await nez('porta', 2.6, 3.3, [3.72, 1.0, 3.15]); const n0 = await db(); await p.keyboard.press('KeyE'); expect(await kez()).toBe('Porcelánváza'); await p.evaluate(() => window.__jatek.nez(1.2, 0.05)); await p.mouse.click(500, 300); expect(await kez()).toBe(null); await expect.poll(db, { timeout: 15000 }).toBe(n0 - 1);
  // könyv: felvétel és letétel nem töri össze
  await nez('szerkesztoseg', -3.2, 4.4, [-3.3, 0.03, 3.4]); await p.keyboard.press('KeyE'); expect(await kez()).toBe('Könyv'); await p.keyboard.press('KeyE'); expect(await kez()).toBe(null); expect(await db()).toBe(n0 - 1);
  // minden laza tárgy helyben marad, ha felébresztjük: nem esik át semmin, nem robban szét
  const mozdult = await p.evaluate(async () => { const { targyak, J } = window.__jatek, l = targyak.filter(t => t.laza).map(t => t.laza); J.vak = 1; const h = l.map(q => q.b.position.clone()); for (const q of l) q.b.wakeUp(); for (let i = 0; i < 90; i++) J.lep(1 / 30); J.vak = 0; return l.map((q, i) => q.b ? [q.sz.id + ':' + q.nev, +q.b.position.distanceTo(h[i]).toFixed(2), q.tort ? 'TÖRÖTT' : ''] : [q.nev, 'eltűnt']).filter(q => q[1] > 0.12 || q[2] || q[1] === 'eltűnt'); });
  expect(mozdult).toEqual([]); expect(hibak).toEqual([]);
});
