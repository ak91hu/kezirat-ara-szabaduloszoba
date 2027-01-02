// Képi és kezelési őrszem: hiányzó textúra, átfedő bútor, fekete vagy villódzó kép, eszköztár. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
const nyit = async (p, belep = true) => {
  const napl = []; p.on('pageerror', e => napl.push(e.message)); p.on('console', m => /Hiányzó|shader|WebGL: INVALID/i.test(m.text()) && !/KHR_parallel_shader_compile/.test(m.text()) && napl.push(m.text().slice(0, 200)));
  await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); await p.evaluate(() => { window.__jatek.J.zarNelkul = true; window.__jatek.J.hatter.length = 0; });
  if (belep) { await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0); } return napl;
};

test('a ház képe hibátlan: anyagok, bútorok, kilátás', async ({ page: p }) => {
  test.setTimeout(600000); await p.setViewportSize({ width: 960, height: 540 }); const napl = await nyit(p);
  expect(await p.evaluate(() => {
    const { G, epulet } = window.__jatek, rossz = [];
    for (const s of Object.values(epulet().sz)) s.g.traverse(o => { if (!o.isMesh) return; for (const m of [o.material].flat()) { if (!m) rossz.push(s.id + ': anyag nélküli test'); if (/_glass$/i.test(m?.name) && !/camera|fluorescent/.test(m.name) && !(m.transparent && m.opacity < 0.5)) rossz.push(`${s.id}: tömör üveg ${m.name}`); for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) if (m?.[k] && !m[k].image && !m[k].source?.data && !m[k].isRenderTargetTexture) rossz.push(`${s.id}: üres ${k} (${o.name || o.geometry.type})`); } const e = o.matrixWorld.elements; if (e.some(v => !Number.isFinite(v))) rossz.push(s.id + ': hibás hely'); o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); if (!Number.isFinite(o.geometry.boundingSphere.radius)) rossz.push(s.id + ': hibás háló'); });
    void G; return [...new Set(rossz)];
  }), 'anyagok és hálók').toEqual([]);
  // Két bútor nem állhat egymásban. A falak vékonyak vagy szoba magasak; a szék az asztal alá tolható.
  expect(await p.evaluate(() => {
    const ki = [], { epulet } = window.__jatek; for (const s of Object.values(epulet().sz)) { const l = s.utk.filter(u => u.x1 - u.x0 > 0.24 && u.z1 - u.z0 > 0.24 && u.y1 - u.y0 < 2.45); for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) { const a = l[i], b = l[k], f = (n, m) => Math.min(a[m], b[m]) - Math.max(a[n], b[n]), x = f('x0', 'x1'), y = f('y0', 'y1'), z = f('z0', 'z1'); const h = a.ules || b.ules ? 0.45 : 0.2; if (Math.min(x, z) > h && y > 0.05) ki.push(`${s.id}: (${a.x0.toFixed(2)}, ${a.z0.toFixed(2)}) és (${b.x0.toFixed(2)}, ${b.z0.toFixed(2)}), ${x.toFixed(2)} x ${z.toFixed(2)}`); } } return ki;
  }), 'egymásba érő bútorok').toEqual([]);
  // Minden ajtó előtt és mögött szabad a hely.
  expect(await p.evaluate(() => { const { epulet, ajtok } = window.__jatek, ki = []; for (const d of ajtok) for (const n of [-1, 1]) { const sz = epulet().sz, x = d.vz ? d.k : d.fix + n * 0.6, z = d.vz ? d.fix + n * 0.6 : d.k; for (const s of [sz[d.a], sz[d.b]]) for (const u of s.utk) if (!u.ki && u.y1 > d.y + 0.22 && u.y0 < d.y + 1.7 && x > u.x0 - 0.23 && x < u.x1 + 0.23 && z > u.z0 - 0.23 && z < u.z1 + 0.23) ki.push(`${d.id} (${x.toFixed(2)}, ${z.toFixed(2)})`); } return ki; }), 'elállt ajtók').toEqual([]);
  // Képpontok: minden szoba látszik, és az ablak előtt lépkedve a kinti kép nem villódzik (a csorgó eső szándékos, azt kihagyjuk; a lépés kicsi, hogy a közeli lámpaoszlop elmozdulása ne számítson villódzásnak).
  const kep = await p.evaluate(async () => {
    const j = window.__jatek, { J, G } = j, c = document.createElement('canvas'), W = c.width = 480, H = c.height = 270, q = c.getContext('2d', { willReadFrequently: true }); J.kesz = false; J.mod = 'jatek'; window.__rogzitett = 1; const v = G.R.domElement;
    const lum = () => { G.rajzol(1); q.drawImage(v, 0, 0, W, H); const d = q.getImageData(0, 0, W, H).data, l = new Float32Array(W * H); for (let i = 0; i < l.length; i++) l[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]; return l; }; const o = { sotet: [], villog: {} };
    for (const [sz, x, z] of [['porta', 0, 4], ['lepcso', 5.4, 0.9], ['folyoso', 2, -1.4], ['szerkesztoseg', -0.6, 3], ['hangszoba', 4, -2], ['iroda', 0.3, 5.6], ['kezirattar', 0, 0.5], ['nyomda', 1.5, -8]]) for (let y = 0; y < 4; y++) { j.hova(sz, x, z, y * Math.PI / 2 + 0.3); for (let i = 0; i < 3; i++) J.lep(0.03); const l = lum(), f = l.filter(a => a < 5).length / l.length; if (f > 0.6) o.sotet.push(`${sz} ${y}: ${(f * 100).toFixed(0)}%`); await new Promise(r => setTimeout(r)); }
    for (const [sz, x, z, irany] of [['szerkesztoseg', -0.4, 4.4, Math.PI], ['iroda', -2.2, 5.2, Math.PI], ['porta', -2.9, 5.4, Math.PI]]) { j.hova(sz, x, z, irany); for (let i = 0; i < 8; i++) J.lep(0.05); const el = []; j.epulet().sz[sz].g.traverse(m => { if (m.isMesh && m.visible && !((m.material.type === 'ShaderMaterial' && m.userData.kint && !m.userData.esik) || (m.material.type === 'MeshBasicMaterial' && m.material.map && !m.material.fog))) { m.visible = false; el.push(m); } }); G.scene.traverse(m => { if (m.userData.esik && m.visible) { m.visible = false; el.push(m); } }); /* a szomszéd szoba esője is ide látszik */ const l = []; for (let k = 0; k < 10; k++) { J.ido += 0.033; G.kamera.position.x = x + k * 0.006; l.push(lum()); } let r = 0, n = 0; for (let k = 1; k < 9; k++) for (let i = 0; i < W * H; i++) { n++; if (Math.min(Math.abs(l[k][i] - l[k - 1][i]), Math.abs(l[k][i] - l[k + 1][i])) > 30 && (l[k][i] - l[k - 1][i]) * (l[k][i] - l[k + 1][i]) > 0) r++; } o.villog[sz] = r / n; for (const m of el) m.visible = true; o.kint = Math.min(o.kint ?? 99, l[0].reduce((a, b) => a + b, 0) / (W * H)); }
    return o;
  });
  console.log('felvillanó képpontok aránya:', JSON.stringify(kep.villog)); expect(kep.kint, 'látszik az utca').toBeGreaterThan(8); expect(kep.sotet, 'fekete kép').toEqual([]); for (const [k, v] of Object.entries(kep.villog)) expect(v, 'villódzás: ' + k).toBeLessThan(0.0005);
  expect(napl).toEqual([]);
});

test('eszköztár, Info vonal és teendő az első perctől', async ({ page: p }) => {
  test.setTimeout(600000); const napl = await nyit(p); const t = p.locator('.talca');
  await expect(t).toBeVisible(); await expect(t.getByRole('button')).toHaveText([/Jegyzetfüzet/, /Info vonal/, /Dosszié/, /Táska/, /Üzenetek/, /Zseblámpa/, /Beállítások/]); await expect(p.locator('.cetli .mit')).toContainText('belső kapu');
  expect(await t.innerText(), 'a hátralévő feladatok száma titok').not.toMatch(/\d+\s*%|\d+\s*\/\s*\d+/);
  expect(await p.evaluate(() => [...document.querySelectorAll('.szerszam canvas')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n > 400; })), 'minden ikon kész').toEqual(Array(7).fill(true));
  // Játék közben az egér a nézelődésé; az Alt engedi el, ahogy a játékos is teszi.
  await expect(p.locator('.altjel')).toBeVisible();
  const kattint = async nev => { if (await p.waitForFunction(() => document.pointerLockElement, null, { timeout: 45000 }).catch(() => 0)) { await p.keyboard.press('Alt'); await p.waitForFunction(() => !document.pointerLockElement, null, { timeout: 45000 }); } await t.getByRole('button', { name: nev }).click({ timeout: 180000 }); };
  const mod = m => p.waitForFunction(m => window.__jatek.J.mod === m, m, { timeout: 45000 });
  await kattint('Info vonal'); await mod('ui'); await expect(p.locator('.telefon h2')).toHaveText('Info vonal'); await expect(p.locator('.bemondas')).toContainText('Info vonalán', { timeout: 45000 }); await p.locator('.tarcsalo button', { hasText: '1' }).first().click(); await expect(p.locator('.bemondas')).toContainText('belső kapun'); await p.keyboard.press('Escape'); await mod('jatek');
  await kattint('Jegyzetfüzet'); await mod('ui'); await expect(p.locator('.tablagep')).toContainText('Jegyzetet írok'); await p.keyboard.press('Escape'); await mod('jatek');
  for (const [k, mi] of [['KeyI', '.telefon'], ['KeyJ', '.tablagep .jegyzet'], ['KeyB', '.taska'], ['KeyT', '.telefon']]) { await p.keyboard.press(k); await expect(p.locator(mi).first(), k).toBeVisible(); await p.keyboard.press('Escape'); await mod('jatek'); }
  await kattint('Zseblámpa'); expect(await p.evaluate(() => window.__jatek.J.zseb)).toBe(true);
  // közelnézet gombjai és a felirat nem csúsznak a tálcára, semmi nem lóg ki
  await p.evaluate(() => { const j = window.__jatek; j.J.hasznal(j.targyKeres('alapitotabla')); j.U.szol('Próbafelirat, amely elég hosszú ahhoz, hogy két sorba törjön, és közben mégse érjen rá az alsó tálcára vagy a gombokra.', 20000, true); });
  for (const [w, h] of [[1920, 1080], [1280, 720], [1024, 640], [760, 560]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); expect(await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), t = r('.talca'), e = r('.eszkozok'), f = r('.felirat'), c = r('.cetli'), sz = r('.szerszam'), ki = []; if (e.bottom > t.top + 1) ki.push('gombok a tálcán'); if (f.bottom > e.top + 2) ki.push('felirat a gombokon'); if (c.right > sz.left) ki.push('cetli az eszközökön'); if (sz.right > innerWidth + 1 || c.left < 0) ki.push('kilóg'); if (c.top < t.top - 60 || c.bottom > innerHeight) ki.push('cetli helye'); return ki; }), `${w}x${h}`).toEqual([]); }
  expect(napl).toEqual([]);
});

test('a címlap állókép a házról, képernyő nélkül, és a belépés azonnal indul', async ({ page: p }) => {
  test.setTimeout(600000); await nyit(p, false); await expect(p.locator('.cimlap')).toHaveClass(/elo/); await expect(p.getByRole('button', { name: 'Belépek' })).toBeFocused();
  expect(await p.evaluate(() => { const j = window.__jatek, i = document.querySelector('.allokep'); return j.J.sz.id === 'porta' && j.J.jatekosHely().p.z > 5 && i.naturalWidth > 1000 && getComputedStyle(i).opacity === '1' && /haz\.webp$/.test(i.src); })).toBe(true);
  await p.keyboard.press('Enter'); await p.waitForFunction(() => window.__jatek.J.mod === 'jatek', null, { timeout: process.env.CI ? 45000 : 1500 }); await expect(p.locator('.talca')).toBeVisible(); const h = await p.evaluate(() => ({ ...window.__jatek.J.jatekosHely().p })); expect(Math.hypot(h.x - 0.2, h.z - 5.9)).toBeLessThan(0.3);
});

test('ha a gép elveszi a grafikus kapcsolatot, a játék a mentésből folytatható', async ({ page: p }) => {
  test.setTimeout(600000); await nyit(p); await p.evaluate(() => { const j = window.__jatek; j.hova('porta', 1.2, 4, 1); j.J.lep(0.02); j.G.R.getContext().getExtension('WEBGL_lose_context').loseContext(); });
  const g = p.getByRole('button', { name: 'Visszakapcsolom a villanyt' }); await expect(g).toBeFocused(); await g.click(); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.getByRole('button', { name: 'Folytatom' }).click(); await p.waitForFunction(() => window.__jatek.J.mod === 'jatek', null, { timeout: 45000 }); const h = await p.evaluate(() => ({ ...window.__jatek.J.jatekosHely().p })); expect(Math.hypot(h.x - 1.2, h.z - 4)).toBeLessThan(0.3);
});
