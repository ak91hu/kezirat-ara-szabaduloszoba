// Gyalogpróba: a játékos valódi billentyűkkel, ugrás nélkül jut át minden ajtón, oda és vissza. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
test('minden ajtón át lehet menni gyalog, mindkét irányban', async ({ page: p }) => {
  test.setTimeout(600000); const hibak = []; p.on('pageerror', e => hibak.push(e.message));
  const pont = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'); await p.route(/assets\/(kep|ph)\/.*\.webp/, r => r.fulfill({ contentType: 'image/png', body: pont })); // a járáshoz nem kell kép, így kevés memória is elég
  await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.vak = true; J.hatter.length = 0; J.kesz = false; document.querySelector('.cimlap')?.remove(); });
  const rossz = await p.evaluate(() => {
    const j = window.__jatek, { J, ajtok } = j, ki = [], gomb = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c })); J.kesz = false; J.mod = 'jatek';
    for (const d of ajtok) {
      d.zarva = null; for (const irany of [1, -1]) {
        const honnan = irany > 0 ? d.a : d.b, hova = irany > 0 ? d.b : d.a, s = j.epulet().sz[honnan], q = j.epulet().sz[hova];
        const jel = Math.sign((d.vz ? (q.z0 + q.z1) - (s.z0 + s.z1) : (q.x0 + q.x1) - (s.x0 + s.x1))), t = 0.75;
        const x = d.vz ? d.k : d.fix - jel * t, z = d.vz ? d.fix - jel * t : d.k; j.hova(honnan, x, z, d.vz ? (jel > 0 ? Math.PI : 0) : (jel > 0 ? -Math.PI / 2 : Math.PI / 2), d.y);
        d.nyit = d.cel = 0; J.mozdul(0.02); J.hasznal(j.targyak.find(t => t.ajto === d)); for (let i = 0; i < 170 && d.nyit < 1; i++) J.mozdul(0.02);
        gomb('keydown', 'KeyW'); for (let i = 0; i < 75; i++) J.mozdul(0.02); gomb('keyup', 'KeyW'); for (let i = 0; i < 10; i++) J.lep(0.02);
        const h = J.jatekosHely().p; if (J.sz.id !== hova || Math.abs(h.y - d.y) > 0.3) ki.push(`${d.id}: ${honnan} -> ${hova}, itt maradt: ${J.sz.id} (${h.x.toFixed(2)}, ${h.y.toFixed(2)}, ${h.z.toFixed(2)})`); d.nyit = d.cel = 0;
      }
    } return ki;
  });
  expect(rossz).toEqual([]); expect(hibak).toEqual([]);
});
