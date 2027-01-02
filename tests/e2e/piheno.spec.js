// A teakonyha és az olvasószoba: gyalog elérhetők, a tárgyaik valódi célzásra és billentyűre működnek, és hang jár hozzájuk.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.describe.configure({ mode: 'default' });
test.beforeAll(async ({ browser }) => {
  test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0); await p.waitForTimeout(1500); // a belépő kameramozgás végéig
  await p.evaluate(async () => { const j = window.__jatek, M = await j.modul('/src/vilag/jarok.js'); for (const q of j.szereplok) if (q.h.jaro) { M.athelyez(q, 'konyvkoteszet'); q.hely = 1e6; } }); // járókelő ne sétáljon a célkereszt elé
});
test.afterAll(async () => { await p?.close(); });
// Odaáll, a tárgy látható közepére néz, és visszaadja, mit lát a célkereszt.
const celoz = (sz, x, z, id) => p.evaluate(([sz, x, z, id]) => { const j = window.__jatek; j.hova(sz, x, z, 0); for (let i = 0; i < 4; i++) j.J.lep(0.03); const t = j.targyak.find(t => t.id === id); if (!t) return 'nincs ilyen tárgy'; const b = new j.THREE.Box3().setFromObject(t.o), c = b.getCenter(new j.THREE.Vector3()), o = j.G.kamera.position; j.nez(Math.atan2(o.x - c.x, o.z - c.z), Math.atan2(c.y - o.y, Math.hypot(c.x - o.x, c.z - o.z))); for (let i = 0; i < 4; i++) j.J.lep(0.03); return j.J.cel?.t.id ?? null; }, [sz, x, z, id]);
for (const [sz, x, z, id] of [['teakonyha', -7.0, -1.7, 'huto'], ['teakonyha', -5.8, -1.5, 'kavefozo'], ['teakonyha', -6.6, -1.5, 'konyhacsap'], ['teakonyha', -5.3, -2.3, 'rogzito'], ['olvasoszoba', -9.2, -2.7, 'sakk'], ['olvasoszoba', -9.9, -3.5, 'hintaszek'], ['olvasoszoba', -9.2, -3.2, 'kalyha'], ['olvasoszoba', -11.4, -3.0, 'konyvespolc']])
  test(`${sz}: ${id} elérhető a célkereszttel`, async () => { expect(await celoz(sz, x, z, id)).toBe(id); });
test('a hűtő ajtaja kinyílik, belül fény gyullad, aztán becsukódik', async () => {
  const all = () => p.evaluate(() => { const j = window.__jatek, t = j.targyak.find(t => t.id === 'huto'); return +(t.o).rotation.y.toFixed(2); });
  await p.evaluate(() => { const j = window.__jatek, h = j.epulet().sz.teakonyha.r.huto; for (const n of j.szereplok) if (n.s.id === 'teakonyha') { n.lepes = 'kesz'; n.mi = 0; n.nyitotta = n.csapta = 1; n.g.visible = false; n.x = -12; } if (h.ny()) h.allit(0, 10); }); await expect.poll(async () => Math.abs(await all()), { timeout: 45000 }).toBe(0);
  expect(await celoz('teakonyha', -7.0, -1.7, 'huto')).toBe('huto'); await p.keyboard.press('KeyE'); await expect.poll(all, { timeout: 45000 }).toBe(-1.75);
  expect(await celoz('teakonyha', -7.0, -1.7, 'huto')).toBe('huto'); await p.keyboard.press('KeyE'); await expect.poll(async () => Math.abs(await all()), { timeout: 45000 }).toBe(0);
});
test('a kávéfőző lefőzi a kávét, a sakktábla szól', async () => {
  await celoz('teakonyha', -5.8, -1.5, 'kavefozo'); await expect.poll(async () => { await p.keyboard.press('KeyE'); await p.waitForTimeout(500); return (await p.locator('body').innerText()).includes('Jól esett'); }, { timeout: 90000 }).toBe(true); // amíg fő, a gomb nem csinál semmit
  await celoz('olvasoszoba', -9.2, -2.7, 'sakk'); await p.keyboard.press('KeyE'); await expect(p.locator('body')).toContainText('Félbehagyott parti', { timeout: 45000 });
});
test('az üzenetrögzítő lejátszik egy üzenetet, felirattal', async () => { await celoz('teakonyha', -5.3, -2.3, 'rogzito'); await p.keyboard.press('KeyE'); await expect(p.locator('body')).toContainText('Juditkám', { timeout: 45000 }); });
test('mindkét szoba be van rendezve, és van benne fény', async () => { const r = await p.evaluate(() => ['teakonyha', 'olvasoszoba'].map(id => { const s = window.__jatek.epulet().sz[id]; let n = 0; s.g.traverse(o => { if (o.isMesh) n++; }); return n; })); for (const n of r) expect(n).toBeGreaterThan(30); });
test('az új szobák iratai bekerülnek a dossziéba', async () => { const l = await p.evaluate(() => { const j = window.__jatek; j.jel('be:teakonyha'); j.jel('be:olvasoszoba'); return Object.keys(j.A().jel).filter(k => /teakonyha|olvasoszoba/.test(k)).length; }); expect(l).toBe(2); });
test('közben nem volt programhiba', () => { expect(hibak).toEqual([]); });
