// Jelenetek, amelyekre a játékos rányit: a mosdók minden szinten, az öltöző, a teakonyha, a grafika és a kazánház. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
test.describe.configure({ mode: 'default' }); let p; const hibak = [];
test.beforeAll(async ({ browser }) => {
  test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); p.on('console', m => m.text().startsWith('Hiányzó szereplő') && hibak.push(m.text())); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.vak = true; J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0);
  await p.evaluate(async () => {
    const j = window.__jatek, { J } = j, V = j.THREE.Vector3; J.kesz = false; J.mod = 'jatek'; j.A().beall.megszolitas = false; await J.haziakMind(); window.__ki = id => j.szereplok.find(n => n.h.id === id);
    window.__kez = (n, k) => { n.g.updateMatrixWorld(true); return n.o.getObjectByName(k + 'Hand').getWorldPosition(new V()); };
    // A léptetés gyorsabb a valós időnél, a beszéd nem: ezért a mondat itt két és fél léptetett másodperc után véget ér.
    // Lépteti a jelenetet, és feljegyzi az állomásait; figyel(n) minden lépés után fut.
    window.__nez = async (id, [x, z, yaw], mp, figyel) => {
      const n = window.__ki(id), ut = [], fel = []; let u = '', kint = 0, besz = 0; const { beszedben } = await j.modul('/src/rendszer/hang.js'); for (let i = 0; i < 400 && beszedben(); i++) await new Promise(r => setTimeout(r, 100)); document.querySelector('.felirat').textContent = ''; for (const s of Object.values(j.epulet().sz)) if (s === n.s) { j.hova(s.id, x, z, yaw, n.y); }
      for (let i = 0; i < mp * 25; i++) { J.lep(0.04); besz = n.beszel ? besz + 1 : 0; if (besz > 60) n.beszel = 0; if (n.lepes !== ut.at(-1)) ut.push(n.lepes); const t = document.querySelector('.felirat').textContent; if (t && t !== u) fel.push(u = t); if (n.x < n.s.x0 || n.x > n.s.x1 || n.z < n.s.z0 || n.z > n.s.z1) kint++; figyel?.(n, i); if (i % 20 === 0) await new Promise(r => setTimeout(r, 15)); }
      return { ut, fel: fel.join(' '), kint, lepes: n.lepes };
    };
  });
});
test.afterAll(async () => { await p?.close(); });

test('minden szinten van mosdó, fülkével és mosdókagylóval', async () => {
  expect(await p.evaluate(() => Object.fromEntries([-4, 0, 4, 8].map(y => [y, Object.values(window.__jatek.epulet().sz).filter(s => Math.abs(s.y - y) < 0.5 && s.r.wck?.length && s.r.csapok?.length).length > 0])))).toEqual({ '-4': true, 0: true, 4: true, 8: true });
});
for (const [id, hol] of Object.entries({ bela: [-10.3, 1.0, 1.2], dezi: [-3.6, -3.4, -0.3], sanyi: [-1.25, -10.6, 3.6], ede: [9.4, 0.8, -1.7], tarik: [15.5, 2.3, -1.6] })) test(`${id}: lehúzza a vécét, kijön a fülkéből, és kezet mos`, async () => {
  const r = await p.evaluate(async ([id, hol]) => { const o = { le: 0, kez: 9, bujt: 0, elotte: window.__ki(id).lepes || 'var' }, V = window.__jatek.THREE.Vector3, L = new V(); let k = 0; Object.assign(o, await window.__nez(id, hol, 24, n => { const f = n.fulke; if (!f) return; const y = f.lanc.userData.y - f.lanc.position.y; if (y > 0.05 && !k) { k = 1; o.le = y; f.lanc.getWorldPosition(L); L.y -= f.lanc.userData.h; const K = window.__kez(n, 'Right'); o.kez = K.distanceTo(L); o.hol = [K, L, n.o.getObjectByName('RightArm').getWorldPosition(new V())].map(v => v.toArray().map(x => +x.toFixed(2)).join(' ')).join(' | '); } if (n.lepes === 'ki' && f.ajto.nyit < 0.8 && Math.hypot(n.x - n.h.x, n.z - n.h.z) > 0.12 && !n.pont) o.bujt++; })); return o; }, [id, hol]);
  expect(r.elotte).toBe('var'); expect(r.ut.filter(l => l !== 'var')).toEqual(['keszul', 'huz', 'ki', 'mos', 'kesz']); expect(r.le, 'a lánc lejjebb jön').toBeGreaterThan(0.05); expect(r.kez, 'a kéz a fogantyún: ' + r.hol).toBeLessThan(0.16); expect(r.bujt, 'csukott ajtón nem megy át').toBe(0); expect(r.kint).toBe(0); expect(r.fel).toContain('lezúdul a víz'); expect(r.fel).toContain('folyik a csap');
});
test('a piszoárnál az úr háttal áll, befejezi, öblít, és csak azután fordul meg', async () => {
  const r = await p.evaluate(async () => { const o = { hatal: true }; Object.assign(o, await window.__nez('samuel', [-1.1, -3.5, -0.4], 20, n => { if (['var', 'zar', 'huz'].includes(n.lepes) && Math.abs(Math.atan2(Math.sin(n.ir - n.h.ir), Math.cos(n.ir - n.h.ir))) > 0.15) o.hatal = false; })); o.mond = window.__ki('samuel').h.rajta; return o; });
  expect(r.hatal).toBe(true); expect(r.ut.filter(l => l !== 'var')).toEqual(['zar', 'huz', 'ki', 'mos', 'kesz']); expect(r.fel).toContain(r.mond.slice(0, 18)); expect(r.kint).toBe(0);
});
test('az öltözőben a törölköző a rajtakapott elé kerül, és szóvá is teszi', async () => {
  const r = await p.evaluate(async () => { const n = window.__ki('somi'), s = n.s, o = { szekreny: 0 }; s.g.traverse(m => { if (/szekreny/.test(m.name)) o.szekreny++; }); Object.assign(o, await window.__nez('somi', [-5.0, -0.9, 1.1], 8)); n.g.updateMatrixWorld(true); const V = window.__jatek.THREE.Vector3, t = n.g.worldToLocal(new window.__jatek.THREE.Box3().setFromObject(n.tor).getCenter(new V())); o.elotte = t.z; o.kozepen = Math.abs(t.x); o.kezek = ['Left', 'Right'].map(k => n.g.worldToLocal(window.__kez(n, k)).z); o.mond = n.h.rajta; o.ajto = !!s.r.szekrenyajto; return o; });
  expect(r.ajto, 'nyitott öltözőszekrény').toBe(true); expect(r.ut.filter(l => l !== 'var')).toEqual(['riad', 'takar']); expect(r.elotte).toBeGreaterThan(0.12); expect(r.kozepen).toBeLessThan(0.1); for (const z of r.kezek) expect(z).toBeGreaterThan(0.1); expect(r.fel).toContain(r.mond.slice(0, 18));
});
test('a hűtőt dézsmáló becsapja az ajtót, amikor meglátják', async () => {
  const r = await p.evaluate(async () => { const n = window.__ki('hari'), h = n.s.r.huto, o = { nyitva: 0 }; Object.assign(o, await window.__nez('hari', [-6.0, -1.0, 1.3], 9, n => { if (n.lepes === 'var' && h.ny()) o.nyitva = 1; })); for (let i = 0; i < 40 && h.ny(); i++) await new Promise(r => setTimeout(r, 50)); o.zarva = !h.ny(); o.mond = n.h.rajta; return o; });
  expect(r.nyitva, 'előbb nyitva').toBe(1); expect(r.zarva).toBe(true); expect(r.ut.filter(l => l !== 'var')).toEqual(['csap', 'szol', 'kesz']); expect(r.fel).toContain(r.mond.slice(0, 18)); expect(r.kint).toBe(0);
});
test('a grafikán a játszó feláll a géptől, és a képernyőre visszakerül a munka', async () => {
  const r = await p.evaluate(async () => { const n = window.__ki('arjun'), g = n.s.r.jatekgep, o = { ult: 0, ment: 0 }; Object.assign(o, await window.__nez('arjun', [5.0, -4.4, -0.9], 7, n => { if (n.lepes === 'var') { o.ult = Math.max(o.ult, n.ul); o.ment = Math.max(o.ment, g.megy ? 1 : 0); } })); o.ul = n.ul; o.megy = !!g.megy; o.fej = n.o.getObjectByName('Head').getWorldPosition(new window.__jatek.THREE.Vector3()).y - n.y; o.mond = n.h.rajta; return o; });
  expect(r.ult).toBe(1); expect(r.ment, 'megy a játék').toBe(1); expect(r.ut.filter(l => l !== 'var')).toEqual(['riad', 'kesz']); expect(r.ul).toBe(0); expect(r.megy).toBe(false); expect(r.fej, 'áll').toBeGreaterThan(1.4); expect(r.fel).toContain(r.mond.slice(0, 18));
});
test('a karbantartó leteszi az újságot, és munkához lát', async () => {
  const r = await p.evaluate(async () => { const n = window.__ki('futo'), o = {}; Object.assign(o, await window.__nez('futo', [9.9, 3.4, -0.9], 18)); n.g.updateMatrixWorld(true); const b = new window.__jatek.THREE.Box3().setFromObject(n.ujs); o.y = b.min.y - n.y; o.vast = b.max.y - b.min.y; o.dolg = n.dolg; return o; });
  expect(r.ut.filter(l => l !== 'var')).toEqual(['hajt', 'padhoz', 'letesz', 'satuhoz', 'dolgozik']); expect(r.y, 'a padon fekszik').toBeGreaterThan(0.8); expect(r.y).toBeLessThan(0.95); expect(r.vast).toBeLessThan(0.1); expect(r.dolg).toBe(1); expect(r.kint).toBe(0);
});
test('ha a játékos elment, legközelebb elölről kezdődnek a jelenetek', async () => {
  expect(await p.evaluate(async () => { const j = window.__jatek, n = window.__ki('somi'); await window.__nez('somi', [-5.0, -0.9, 1.1], 5); const elotte = n.lepes, s = j.epulet().sz.konyvkoteszet; j.hova('konyvkoteszet', (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 0); n.beszel = 0; for (const d of j.ajtok) d.cel = d.nyit = 0; for (let i = 0; i < 28 * 25; i++) j.J.lep(0.04); return [elotte, n.lepes]; })).toEqual(['takar', 'var']);
});
test('a cseppek csorognak az üvegen, és az eső mozog', async () => {
  const r = await p.evaluate(async () => { const j = window.__jatek, { J, G } = j, c = document.createElement('canvas'); c.width = 320; c.height = 180; const q = c.getContext('2d', { willReadFrequently: true }), kep = () => { G.rajzol(0.02); q.drawImage(G.R.domElement, 0, 0, 320, 180); return q.getImageData(0, 0, 320, 180).data; }; j.hova('iroda', -2.2, 5.2, Math.PI, 4); let eso = 0; G.scene.traverse(o => { if (o.userData.esik) eso++; }); for (let i = 0; i < 6; i++) J.lep(0.04); const a = kep().slice(); for (let i = 0; i < 12; i++) J.lep(0.04); const b = kep(); let v = 0, l = 0; for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i + 1] - b[i + 1]) > 4) v++; l += a[i + 1]; } return { eso, v, l: l / (a.length / 4) }; });
  expect(r.eso).toBeGreaterThan(0); expect(r.v, 'változó képpontok').toBeGreaterThan(40); expect(r.l, 'nem fekete').toBeGreaterThan(4);
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
