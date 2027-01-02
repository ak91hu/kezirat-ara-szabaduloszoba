// Hangpróbák a kész játék kimenetén mérve: egyik szoba sem néma, a neszek jönnek, a lépés és az ajtó a saját anyagán szól.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.describe.configure({ mode: 'default' });
test.beforeAll(async ({ browser }) => {
  test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const { J } = window.__jatek; J.zarNelkul = true; J.vak = true; J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0);
});
test.afterAll(async () => { await p?.close(); });
const SZOBAK = ['porta', 'lepcso', 'folyoso', 'nyomda', 'oltozo', 'sotetkamra', 'szerkesztoseg', 'hangszoba', 'iroda', 'kezirattar', 'alagut', 'emelet', 'ertekesites', 'grafika', 'noimosdo', 'ferfimosdo', 'teakonyha', 'olvasoszoba', 'ruhatar', 'vendegferfi', 'vendegnoi', 'targyalo', 'kazanhaz', 'konyvkoteszet', 'dolgozoi', 'emeletimosdo', 'pincemosdo'];
test('a játék minden szobájában folyamatosan hallatszik valami, de sehol nem harsány', async () => {
  test.setTimeout(600000); const r = await p.evaluate(async l => { const j = window.__jatek, H = window.__hang; j.A().beall.megszolitas = false; await H.kesz(); j.J.kesz = false; const ki = {}; for (const id of l) { const s = j.epulet().sz[id]; j.J.sz = null; j.hova(id, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 0); await new Promise(r => setTimeout(r, 400)); for (let i = 0; i < 60 && H.tolt(); i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 1500)); ki[id] = +(await H.zajszint(0.75)).toFixed(1); } j.J.kesz = true; return ki; }, SZOBAK);
  console.log('zajszint dB:', JSON.stringify(r)); for (const [id, d] of Object.entries(r)) { expect(d, id).toBeGreaterThan(-44); expect(d, id).toBeLessThan(-18); }
});
test('fél perc alatt több, egymástól különböző nesz szól', async () => { test.setTimeout(600000); const l = await p.evaluate(async () => { window.__jatek.hova('szerkesztoseg', 0, 3.5, 0); const l = window.__hang.naplo(); await new Promise(r => setTimeout(r, 34000)); return [...l]; }); console.log('neszek:', l.join(', ')); expect(l.length).toBeGreaterThanOrEqual(2); expect(new Set(l).size).toBe(l.length); });
test('a felvételek dekódolva is elférnek a memóriában', async () => { const r = await p.evaluate(() => ({ mp: window.__hang.mp(), m: window.__hang.mintak() })); console.log('előre betöltött hang, másodperc:', r.mp.toFixed(0)); expect(r.mp).toBeLessThan(420); for (const n of ['szek_tol', 'ajto_fem', 'ajto_uveg_csuk', 'felmos', 'ruha']) expect(r.m[n], n).toBeGreaterThan(2); expect(Object.keys(r.m).some(n => n.startsWith('h_'))).toBe(false); });
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
