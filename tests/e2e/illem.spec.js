// A forgatható makett, a szintenkénti alaprajz, a váltakozó töltőképek, és hogy a ház lakói rászólnak a rosszalkodóra. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.describe.configure({ mode: 'default' });
test.beforeAll(async ({ browser }) => {
  test.setTimeout(180000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.addInitScript(() => { window.__diak = new Set(); setInterval(() => { for (const i of document.querySelectorAll('.diak img')) if (i.complete && i.naturalWidth && +getComputedStyle(i).opacity > 0.5) window.__diak.add(i.src); }, 200); });
  await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
});
test.afterAll(async () => { await p?.close(); });
test('töltés közben váltakoznak a képek, a végén a címlap képe marad', async () => {
  expect(await p.locator('.diak img').count()).toBe(5); expect(await p.evaluate(() => [...document.querySelectorAll('.diak img')].every(i => i.naturalWidth >= 1280))).toBe(true); expect(await p.evaluate(() => window.__diak.size)).toBeGreaterThan(0); await expect(p.locator('.diak')).toBeHidden();
});
test('a makett körbefordul, és minden szintjéről előjön az alaprajz', async () => {
  await belep();
  const r = await p.evaluate(async () => {
    const j = window.__jatek, { J } = j, ki = [], reszek = () => j.kozelben().o.reszek.map(o => o.userData.k); J.kesz = false; J.gyors = true; const lep = async n => { for (let i = 0; i < n; i++) { J.lep(0.05); await Promise.resolve(); } }; j.hova('porta', 1.9, 6, 0); J.hasznal(j.targyKeres('makett')); await lep(5);
    for (const sz of ['Pince', 'Földszint', 'I. emelet', 'II. emelet']) { reszek().find(k => k.nev === sz + ': alaprajz').kattint(); await lep(5); ki.push([J.mod, document.querySelector('.eszkozok .cim').textContent]); [...document.querySelectorAll('.eszkozok button')].find(b => b.textContent === 'Leteszem').click(); await lep(3); }
    const m = j.targyKeres('makett').o, gomb = n => [...document.querySelectorAll('.eszkozok button')].find(b => b.textContent === n).click(); gomb('Körbefordítom'); await lep(6); const hatul = Math.cos(m.rotation.y); gomb('Hátralépek'); await lep(6); return { ki, hatul, vissza: Math.cos(m.rotation.y), mod: J.mod };
  });
  expect(r.ki).toEqual(['pince', 'földszint', 'I. emelet', 'II. emelet'].map(n => ['vizsgal', 'Alaprajz – ' + n])); expect(r.hatul).toBeCloseTo(-1, 3); expect(r.vissza).toBeCloseTo(1, 3); expect(r.mod).toBe('jatek');
});
const belep = async () => { if (await p.locator('.cimlap').count()) { await p.evaluate(() => { const j = window.__jatek; j.J.zarNelkul = true; j.J.vak = true; j.J.hatter.length = 0; }); await p.getByRole('button', { name: 'Belépek' }).click(); await expect(p.locator('.cimlap')).toHaveCount(0); } await p.evaluate(() => { window.__jatek.J.kesz = false; }); };
test('futásért, törésért, dobálásért, vakításért és nyitva hagyott mosdóajtóért rászólnak', async () => {
  test.setTimeout(150000); await belep(); const r = await p.evaluate(async () => {
    const j = window.__jatek, { J } = j, { HAZIAK } = await window.__jatek.modul('/content/szereplok.js'), ki = {}; await J.haziakMind(); for (let i = 0; i < 9; i++) for (let k = 0; k < 9; k++) j.jel(`szolit:${HAZIAK[i].id}:${k}`); await J.haziakMind(); J.gyors = false; J.mod = 'jatek';
    const mind = Object.fromEntries(['fut', 'tor', 'dob', 'lampa', 'wc'].map(f => [f, HAZIAK.flatMap(h => (h.raszol[f] || []).map(m => m))])), fel = document.querySelector('.felirat'), var_ = async (f, tesz, mp = 9) => { ki[f] = ''; for (let i = 0; i < mp * 20; i++) { tesz?.(i); J.lep(0.05); await new Promise(r => setTimeout(r, 4)); const t = fel.textContent.replace(/^[A-ZÁÉÍÓÖŐÚÜŰ]+: /, ''), m = mind[f].find(m => t && (m === t || m.startsWith(t) || t.includes(m))); if (m) { ki[f] = m; break; } } for (let i = 0; i < 1200 && fel.textContent; i++) { J.lep(0.05); await new Promise(r => setTimeout(r, 20)); } }, { kuld } = window.__jatek.allapot;
    j.hova('porta', 0, 4, 0); await var_('fut', i => { const p = J.jatekosHely().p; p.z = 4 + Math.abs((i * 0.165 + 1.2) % 4.8 - 2.4) - 1.2; });
    j.hova('porta', 0, 4, 0); await var_('tor', i => { if (i === 5) kuld('tort'); }); await var_('dob', i => { if (i === 130) kuld('dob'); }, 14);
    J.zseb = true; await var_('lampa', () => { const n = j.szereplok.find(n => n.h.id === 'portas'); const e = J.jatekosHely().p; j.nez(Math.atan2(-(n.x - e.x), -(n.z - e.z)), -0.05); }); J.zseb = false;
    const d = j.ajtok.find(d => d.id === 'vendegferfi'); d.cel = d.nyit = 1; j.hova('vendegferfi', -11, 1.4, 0); await var_('wc', null, 12); return { ki, wc: !!d };
  });
  expect(Object.entries(r.ki).filter(([, m]) => !m).map(([f]) => f)).toEqual([]);
});
test('csukott mosdóajtónál, sétálva és kikapcsolt megszólításnál csend van', async () => {
  await belep();
  const r = await p.evaluate(async () => { const j = window.__jatek, { J } = j, fel = document.querySelector('.felirat'), { kuld } = window.__jatek.allapot, szolt = async (mp, f) => { let sz = ''; for (let i = 0; i < mp * 20; i++) { f?.(i); J.lep(0.05); await new Promise(r => setTimeout(r, 2)); const m = fel.textContent.match(/^[A-ZÁÉÍÓÖŐÚÜŰ]+: (.+)/)?.[1]; if (m && rasz.includes(m.slice(0, 40))) sz = m; } fel.textContent = ''; return sz; }, rasz = JSON.stringify(j.szereplok.map(n => n.h.raszol ?? '')); const { athelyez } = await window.__jatek.modul('/src/vilag/jarok.js'); for (const n of j.szereplok) if (n.h.jaro) { n.hely = 1e6; if (n.s.id === 'porta') athelyez(n, 'emelet'); } await szolt(2); fel.textContent = ''; const d = j.ajtok.find(d => d.id === 'vendegferfi'); d.cel = d.nyit = 0; j.hova('porta', 0, 4, 0); await szolt(1); j.hova('vendegferfi', -11, 1.4, 0); const csukva = await szolt(8); j.hova('porta', 0, 4, 0); await szolt(1); const seta = await szolt(8, i => { J.jatekosHely().p.z = 4 + Math.sin(i * 0.05) * 1.2; }); j.A().beall.megszolitas = false; kuld('tort'); const ki = await szolt(8); j.A().beall.megszolitas = true; return { csukva, seta, ki }; });
  expect(r).toEqual({ csukva: '', seta: '', ki: '' });
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
