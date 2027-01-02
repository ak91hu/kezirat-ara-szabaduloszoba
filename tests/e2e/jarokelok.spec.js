// A folyosókat járó vendégek: bejárják a házat, leülnek, kérdezhetők, és nem torlaszolnak el semmit. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
let p; const hibak = []; const KI = ['amina', 'dorka', 'sara', 'kristof', 'zoltan'];
test.beforeAll(async ({ browser }) => {
  test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(async () => { const j = window.__jatek, { J } = j; J.hatter.length = 0; document.querySelector('.cimlap')?.remove(); window.__rogzitett = 1; J.mod = 'jatek'; J.vak = true; window.M = await window.__jatek.modul('/src/vilag/jarok.js'); window.jar = () => j.szereplok.filter(n => n.h.jaro); window.tolt = async n => { j.hova(n.s.id, (n.s.x0 + n.s.x1) / 2, (n.s.z0 + n.s.z1) / 2, 0); J.lep(0.03); await J.toltSzoba(n.s.id); for (let i = 0; i < 200 && !n.o; i++) await new Promise(r => setTimeout(r, 50)); }; });
});
test.afterAll(async () => { await p?.close(); });
test('induláskor öten vannak, öt külön helyen', async () => {
  const r = await p.evaluate(() => window.jar().map(n => [n.h.id, n.s.id])); expect(r.map(x => x[0]).sort()).toEqual([...KI].sort()); expect(new Set(r.map(x => x[1])).size).toBe(5);
});
test('minden bejárt helyen van hová menni, és minden út szabad padlón vezet', async () => {
  expect(await p.evaluate(() => { const j = window.__jatek, n = window.jar()[0], ki = []; for (const id of Object.keys(M.ZONAK)) { const s = j.epulet().sz[id], g = M.racs(s, n), l = M.megallok(g); if (l.length < 12) { ki.push(`${id}: ${l.length} hely`); continue; } let ut = 0; for (let i = 0; i < 40; i++) { const a = l[i * 7919 % l.length], b = l[i * 104729 % l.length], u = M.utvonal(g, a, b); if (!u) continue; ut++; let x = g.x(a), z = g.z(a); if (!u.length) ki.push(id + ': üres út'); for (const [c, d] of u) { for (let t = 0; t <= 1; t += 0.05) { const q = x + (c - x) * t, w = z + (d - z) * t; for (const e of s.utk) if (!e.ki && e.y0 < s.y + 1.7 && e.y1 > s.y + 0.1 && q > e.x0 - 0.15 && q < e.x1 + 0.15 && w > e.z0 - 0.15 && w < e.z1 + 0.15) { ki.push(`${id}: bútorba ütközik (${q.toFixed(1)}, ${w.toFixed(1)})`); t = 2; break; } } x = c; z = d; } } if (ut < 20) ki.push(`${id}: csak ${ut} út járható`); } return ki; })).toEqual([]);
});
test('leülnek: a csípő a széken, a talp a padlón, a térd természetes szögben', async () => {
  test.setTimeout(600000);
  const r = await p.evaluate(async () => { const j = window.__jatek, { J } = j, ki = [], T = j.THREE, v = () => new T.Vector3(); let ult = 0; for (const [i, n] of window.jar().entries()) { const id = ['konyvkoteszet', 'olvasoszoba', 'konyvkoteszet', 'olvasoszoba', 'konyvkoteszet'][i]; for (const q of window.jar()) { q.hely = 1e6; if (q !== n && q.s.id === id) M.athelyez(q, 'emelet'); } M.athelyez(n, id); n.hely = 1e6; await window.tolt(n); j.hova('porta', 0, 5, 0); { const [x, z] = (id === 'konyvkoteszet' ? [[14.1, -2.9], [9.4, -5]] : [[-8.8, -3.4], [-8.8, -1]]).sort((a, b) => Math.hypot(b[0] - n.x, b[1] - n.z) - Math.hypot(a[0] - n.x, a[1] - n.z))[0]; j.hova(id, x, z, 0); } if (!n.ulve && !M.ulj(n)) { ki.push(n.h.id + ' nem talál széket'); continue; } let k = 0; for (; k < 1200 && !(n.ul >= 1); k++) { n.beszel = 0; if (!n.szek) M.ulj(n); J.lep(0.05); } if (n.ul < 1) { ki.push(`${n.h.id} nem ült le (${n.x.toFixed(1)}, ${n.z.toFixed(1)})`); continue; } for (let q = 0; q < 50; q++) J.lep(0.04); ult++; n.g.updateMatrixWorld(true); const c = x => n.o.getObjectByName(x).getWorldPosition(v()), cs = c('Hips').y - n.y; if (cs < 0.42 || cs > 0.72) ki.push(`${n.h.id} csípő ${cs.toFixed(2)}`); for (const o of ['Left', 'Right']) { const a = c(o + 'UpLeg'), t = c(o + 'Leg'), b = c(o + 'Foot'), f = a.sub(t).angleTo(b.clone().sub(t)) * 180 / Math.PI; if (f < 65 || f > 130) ki.push(`${n.h.id} térd ${f.toFixed(0)}`); const u = c(o + 'ToeBase').y - n.y; if (u < -0.02 || u > 0.06) ki.push(`${n.h.id} lábujj ${u.toFixed(3)}`); } } return { ki, ult }; });
  expect(r).toEqual({ ki: [], ult: 5 });
});
test('idővel máshol bukkannak fel, de sosem a játékos szeme előtt', async () => {
  const r = await p.evaluate(() => { const j = window.__jatek, { J } = j, l = window.jar(), hol = Object.fromEntries(l.map(n => [n.h.id, new Set()])), ki = []; j.hova('kazanhaz', 11, 4, 0); for (let i = 0; i < 4; i++) J.lep(0.03); M.kezdohelyek(l); for (const n of l) { n.beszel = 0; n.hely = Math.random() * 20; } for (let i = 0; i < 3000; i++) { const regi = l.map(n => [n.s, J.lathato.includes(n.s) || J.sz === n.s]); M.vandorol(l, 0.5); l.forEach((n, k) => { if (n.s !== regi[k][0] && (regi[k][1] || J.lathato.includes(n.s) || J.sz === n.s)) ki.push(n.h.id + ' a szem láttára'); hol[n.h.id].add(n.s.id); }); if (l.some(n => n.beszel)) ki.push('beszéd ragadt be'); if (new Set(l.map(n => n.s.id)).size !== l.length) ki.push('ketten egy helyen'); } return { ki: [...new Set(ki)], hol: Object.values(hol).map(s => s.size) }; });
  expect(r.ki).toEqual([]); for (const n of r.hol) expect(n).toBeGreaterThanOrEqual(3);
});
test('mindegyikük megszólítható, van mit kérdezni tőle, és akihez a játékost küldik, az megvárja', async () => {
  test.setTimeout(600000);
  const r = await p.evaluate(async () => { const j = window.__jatek, { J } = j, ki = []; for (const n of window.jar()) { J.mod = 'jatek'; for (const q of window.jar()) q.hely = 1e6; await window.tolt(n); J.hasznal(j.targyak.find(t => t.id === 'szereplo:' + n.h.id)); await new Promise(r => setTimeout(r, 200)); const g = [...document.querySelectorAll('.eszkozok button')].map(b => b.textContent); if (g.length < 5) ki.push(`${n.h.id}: ${g.join('; ')}`); if (!g.some(t => /péntek/i.test(t))) ki.push(n.h.id + ' péntekről nem kérdezhető'); j.kozelben() && [...document.querySelectorAll('.eszkozok button')].at(-1).click(); await new Promise(r => setTimeout(r, 60)); } return ki; }); expect(r).toEqual([]);
});
test('játékos szeméből rájuk lehet célozni, állva is, ülve is', async () => {
  test.setTimeout(600000);
  expect(await p.evaluate(async () => { const j = window.__jatek, { J } = j, ki = []; for (const n of window.jar()) for (const ules of [false, true]) { J.mod = 'jatek'; for (const q of window.jar()) { q.hely = 1e6; if (q !== n && q.s.id === 'konyvkoteszet') M.athelyez(q, 'emelet'); } M.athelyez(n, 'konyvkoteszet'); n.hely = 1e6; await window.tolt(n); if (ules) { for (let k = 0; k < 6 && !n.ulve && !M.ulj(n); k++) M.athelyez(n, 'konyvkoteszet'); if (!n.ulve && !n.szek) { ki.push(n.h.id + ' nem talál széket'); continue; } j.hova('konyvkoteszet', 14.1, -4, 0); for (let k = 0; k < 1200 && !(n.ul >= 1); k++) J.lep(0.05); } let ok = false; for (let i = 0; i < 16 && !ok; i++) { const a = n.ir + i * Math.PI / 8, x = n.x + Math.sin(a) * 1.3, z = n.z + Math.cos(a) * 1.3; if (x < 9.1 || x > 14.3 || z < -6 || z > -0.5) continue; j.hova('konyvkoteszet', x, z, 0); const h = J.jatekosHely().p; j.nez(Math.atan2(-(n.x - h.x), -(n.z - h.z)), n.ul > 0.5 ? -0.5 : -0.2); for (let k = 0; k < 3; k++) { J.lep(0.03); j.G.kamera.updateMatrixWorld(); n.g.updateMatrixWorld(true); } ok = J.cel?.t.id === 'szereplo:' + n.h.id; } if (!ok) ki.push(`${n.h.id} ${ules ? 'ülve' : 'állva'}: ${J.cel?.t.id}`); } return ki; })).toEqual([]);
});
test('az öt magasság a házban is különbözik', async () => {
  const r = await p.evaluate(async () => { for (const n of window.jar()) await window.tolt(n); return window.jar().filter(n => n.o).map(n => +(n.o.scale.y * 180).toFixed(1)); }); expect(new Set(r).size).toBe(r.length); expect(r.length).toBe(5);
});
test('aki a lépcsőn jár, félreáll a pihenőn, a fokokon visszafordul, és utána folytatja az útját', async () => {
  const r = await p.evaluate(async () => {
    const j = window.__jatek, { J } = j, L = await j.modul('/src/vilag/lepcsojaro.js'), n = j.szereplok.find(n => n.h.lepcso), ki = []; J.mod = 'jatek'; n.beszel = 0;
    const tesz = (i, d, x, z, y) => { Object.assign(n, { i, d, x, z, y, var: 0, felre: 0, utban: 0, siet: 0, torlasz: 0, vart: 9, seb: 0, ir: 0 }); }, fut = mp => { for (let t = 0; t < mp; t += 0.05) n.ir = L.lepcsoz(n, 0.05, J.jatekosHely().p, false).ir; };
    for (const [i, d, x, z, y, jx, jz] of [[7, -1, 6.95, 1.3, 8, 6.85, 1.85], [0, 1, 5.85, 1.3, 0, 5.85, 1.9], [3, 1, 6.95, 1.3, 4, 6.9, 1.9], [4, 1, 5.85, 1.3, 4, 5.85, 1.9], [1, 1, 5.85, 5.75, 2, 5.85, 5.1]]) {
      tesz(i, d, x, z, y); j.hova('lepcso', jx, jz, 0, y); fut(4); const t = Math.hypot(n.x - x, n.z - z); if (t < 0.6) ki.push(`${y} m: nem állt félre (${n.x.toFixed(2)}, ${n.z.toFixed(2)})`); j.hova('porta', 0.2, 5.9, 0); fut(8); if (n.felre) ki.push(y + ' m: félreállva maradt');
    }
    tesz(7, -1, 6.95, 3.2, 8 - (3.2 - 1.8) / (3.4 / 12) / 6); const y0 = n.y; j.hova('lepcso', 6.95, 3.95, 0, y0 - 0.45); let fel = 0; for (let k = 0; k < 24; k++) { fut(0.5); fel = Math.max(fel, n.y); } if (fel < 7.9) ki.push('a fokokon nem fordult vissza: ' + fel.toFixed(2)); return ki;
  }); expect(r).toEqual([]);
});

test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
