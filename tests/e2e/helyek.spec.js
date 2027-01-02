// Hely- és fizikaőr: a ház valódi hálóit méri (nem az ütközőket). Semmi nem lebeghet, nem lóghat le, nem csúszhat egymásba, és nem takarhat feliratot. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.describe.configure({ mode: 'default' });
const nyit = () => p.goto('/', { waitUntil: 'domcontentloaded' }).then(() => p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 })).then(() => p.evaluate(async () => { const j = window.__jatek; j.J.zarNelkul = true; j.J.vak = true; j.J.hatter.length = 0; j.J.kesz = false; j.J.mod = 'jatek'; document.querySelector('.cimlap')?.remove(); const m = window.__m = await import('/tests/e2e/mertan.js'); window.__D = {}; for (const s of Object.values(j.epulet().sz)) window.__D[s.id] = m.darabok(s); }));
test.beforeAll(async ({ browser }) => { test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await nyit(); });
test.afterAll(async () => { await p?.close(); });

const SZOBAK = ['porta', 'lepcso', 'folyoso', 'nyomda', 'oltozo', 'sotetkamra', 'szerkesztoseg', 'hangszoba', 'iroda', 'kezirattar', 'alagut', 'emelet', 'ertekesites', 'grafika', 'noimosdo', 'ferfimosdo', 'teakonyha', 'olvasoszoba', 'ruhatar', 'vendegferfi', 'vendegnoi', 'targyalo', 'kazanhaz', 'konyvkoteszet', 'dolgozoi', 'emeletimosdo', 'pincemosdo'];
test('minden szoba szerepel a mérésben', async () => { expect(await p.evaluate(l => ({ hianyzik: Object.keys(window.__D).filter(k => !l.includes(k)), ures: Object.entries(window.__D).filter(([, d]) => d.length < 8).map(a => a[0]) }), SZOBAK)).toEqual({ hianyzik: [], ures: [] }); });
for (const id of SZOBAK) test.describe(id, () => {
  const mer = (f) => p.evaluate(([id, f]) => { const s = window.__jatek.epulet().sz[id], d = window.__D[id], m = window.__m; if (!s) return ['nincs ilyen szoba']; return ({ lebeg: () => m.lebeg(d), alatt: () => m.alatamaszt(d, q => q.fajta === 'laza' || q.fajta === 'modell'), egymasban: () => m.egymasban(d), falban: () => m.falban(s, d), takart: () => m.takart(s, d) })[f](); }, [id, f]);
  test('semmi nem lebeg', async () => { expect(await mer('lebeg')).toEqual([]); });
  test('minden tárgy alatt van valami, és nem billenne le', async () => { expect(await mer('alatt')).toEqual([]); });
  test('a tárgyak nem csúsznak egymásba', async () => { expect(await mer('egymasban')).toEqual([]); });
  test('semmi nem lóg át a falon', async () => { expect(await mer('falban')).toEqual([]); });
  test('a képek és feliratok teljesen látszanak', async () => { expect(await mer('takart')).toEqual([]); });
});

// A mérő maga is próbára téve: ha szándékosan elrontunk valamit, jeleznie kell.
test('a mérő észreveszi a lebegő, az egymásba tolt és a takaró tárgyat', async () => {
  const r = await p.evaluate(() => { const m = window.__m, { THREE, epulet } = window.__jatek, s = epulet().sz.iroda, doboz = (x, y, z, w, h, d) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); q.position.set(x, s.y + y, z); s.g.add(q); q.updateMatrixWorld(true); return q; };
    const a = doboz(1.5, 1.4, 3.5, 0.2, 0.2, 0.2), lebeg = m.lebeg(m.darabok(s)).length; a.position.y = s.y + 0.1; a.updateMatrixWorld(true); const all = m.lebeg(m.darabok(s)).length; const b = doboz(1.55, 0.1, 3.52, 0.2, 0.2, 0.2), egyben = m.egymasban(m.darabok(s)).length; s.g.remove(a, b); return { lebeg, all, egyben: egyben > 0, vegul: m.egymasban(m.darabok(s)).length }; });
  expect(r).toEqual({ lebeg: 1, all: 0, egyben: true, vegul: 0 });
});

test('a nyíló ajtók semmit nem érnek el', async () => { expect(await p.evaluate(() => window.__m.ajtoiv(window.__jatek.lapok(), window.__D))).toEqual([]); });
test('egyik ajtó elé sem kerül bútor', async () => {
  expect(await p.evaluate(() => { const { epulet, ajtok } = window.__jatek, sz = epulet().sz, ki = []; for (const d of ajtok) for (const n of [-1, 1]) for (const t of [0.35, 0.6]) { const x = d.vz ? d.k : d.fix + n * t, z = d.vz ? d.fix + n * t : d.k; for (const s of Object.values(sz)) for (const u of s.utk) if (Math.abs(s.y - d.y) < 0.5 && x > u.x0 - 0.2 && x < u.x1 + 0.2 && z > u.z0 - 0.2 && z < u.z1 + 0.2 && u.y0 < d.y + 1.5 && u.y1 > d.y + 0.2) ki.push(`${d.id} (${x.toFixed(2)}, ${z.toFixed(2)})`); } return ki; })).toEqual([]);
});
test('az ajtó nem megy át az útjában álló játékoson', async () => {
  test.setTimeout(600000); expect(await p.evaluate(async () => { const j = window.__jatek, { J, ajtok } = j, ki = [], v = new j.THREE.Vector3(); for (const d of ajtok) { await new Promise(r => requestAnimationFrame(r)); d.zarva = null; d.nyit = d.cel = 0; const s = j.epulet().sz; for (const o of [-1, 1]) { const x = d.vz ? d.k + 0.1 : d.fix + o * 0.42, z = d.vz ? d.fix + o * 0.42 : d.k + 0.1, sz = [s[d.a], s[d.b]].find(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1); if (!sz) continue; d.nyit = d.cel = 0; j.hova(sz.id, x, z, 0, d.y); J.lep(0.02); d.cel = 1; for (let i = 0; i < 70; i++) { J.lep(0.02); const h = J.jatekosHely().p; v.set(h.x, d.y + 1, h.z); d.z.updateWorldMatrix(true, true); d.z.worldToLocal(v); const [h2, n] = d.vz ? [v.x, v.z] : [v.z, v.x], tav = Math.hypot(Math.max(0, -h2, h2 - d.w), n); if (tav < 0.15) { ki.push(`${d.id} ${o}: ${tav.toFixed(2)}`); break; } } } d.nyit = d.cel = 0; } return ki; })).toEqual([]);
});

test('a két mosdó be van rendezve, és minden darabja működik', async () => {
  test.setTimeout(600000); const r = await p.evaluate(() => { const j = window.__jatek, db = {}; for (const id of ['noimosdo', 'ferfimosdo']) { db[id] = {}; for (const t of j.targyak.filter(t => t.sz === j.epulet().sz[id] || t.s === j.epulet().sz[id] || t.szoba === id || t.o && (() => { let o = t.o; while (o && o !== j.epulet().sz[id].g) o = o.parent; return !!o; })())) db[id][t.nev] = (db[id][t.nev] || 0) + 1; } return db; });
  expect(r.noimosdo).toMatchObject({ 'WC-öblítő': 4, Fülkeajtó: 4, Mosdókagyló: 2, Kézszárító: 1 }); expect(r.noimosdo.Piszoár).toBeUndefined(); expect(r.ferfimosdo).toMatchObject({ 'WC-öblítő': 2, Fülkeajtó: 2, 'Vizeldefal, húzós öblítővel': 1, Mosdókagyló: 3, Kézszárító: 1 });
});

test('a laza tárgyak nyugalomban maradnak, amikor a fizika elindul', async () => {
  test.setTimeout(600000); expect(await p.evaluate(async () => { const j = window.__jatek, { J, THREE } = j, ki = [], v = new THREE.Vector3(); for (const [id, s] of Object.entries(j.epulet().sz)) { j.hova(id, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 0); const l = j.targyak.filter(t => t.laza && (() => { let o = t.o; while (o && o !== s.g) o = o.parent; return !!o; })()), e = l.map(t => t.o.getWorldPosition(new THREE.Vector3())); for (let i = 0; i < 90; i++) J.lep(0.033); l.forEach((t, i) => { const d = t.o.getWorldPosition(v).distanceTo(e[i]); if (d > 0.03) ki.push(`${id}: ${t.nev} ${(d * 100).toFixed(1)} cm-t mozdult`); }); await new Promise(r => setTimeout(r)); } return ki; })).toEqual([]);
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
