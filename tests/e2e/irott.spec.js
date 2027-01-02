// Az írott anyagok, a beszélő szereplők, a fények és a beállítások őre. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
// vak: a ház nem rajzolódik, ahol a teszt nem néz képpontot
// a jelenetek lezajlottak: a rajtakapottak már mindent elmondtak. Aki messze van, magától újrakezdené, ezért minden szereplő előtt megismételjük.
const utana = p => p.evaluate(() => { window.__utana = () => { for (const n of window.__jatek.szereplok) if (n.h.jelenet) { n.tavol = 0; n.lepes = 'kesz'; n.mi = 9; n.beszel = 0; if (n.h.jelenet === 'jatszik') { n.ul = n.ulve = 0; if (n.szek) n.szek.ul = null; } } }; window.__utana(); });
const nyit = async (p, vak) => { const napl = []; p.on('pageerror', e => napl.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); await p.evaluate(async vak => { const { J } = window.__jatek; J.vak = vak; J.zarNelkul = true; J.hatter.length = 0; await J.haziakMind(); document.querySelector('.cimlap')?.remove(); document.body.classList.remove('cimen'); J.mod = 'jatek'; }, !!vak); return napl; };

test('minden irat olvasható: sötét tinta, világos papír, semmi nem lóg ki', async ({ page: p }) => {
  test.setTimeout(600000); const napl = await nyit(p, true);
  const r = await p.evaluate(async () => {
    const { iratVaszon } = window.__jatek, { FAJLOK, HANGULATI } = await window.__jatek.modul('/content/fajlok.js'), rossz = []; let db = 0;
    const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), Y = (a, i) => 0.2126 * lin(a[i]) + 0.7152 * lin(a[i + 1]) + 0.0722 * lin(a[i + 2]);
    for (const f of [...FAJLOK, ...HANGULATI].filter(f => ['gep', 'level', 'tabla', 'kezes', 'fuzet', 'kepeslap'].includes(f.st) && !f.sz.startsWith('@'))) {
      const c = iratVaszon(f), W = c.width, H = c.height, a = c.getContext('2d').getImageData(0, 0, W, H).data, l = []; for (let i = 0; i < a.length; i += 4 * 37) l.push(Y(a, i)); l.sort((x, y) => x - y); const papir = l[l.length >> 1]; let tinta = 1, also = 0, szel = 0;
      for (let y = 40; y < H - 40; y += 2) for (let x = 90; x < W - 8; x += 2) { const v = Y(a, (y * W + x) * 4); if (v < tinta) tinta = v; if (v < papir * 0.3) { if (y > also && x < W * 0.6) also = y; if (x > W - 22) szel++; } }
      const k = (papir + 0.05) / (tinta + 0.05); if (k < 7) rossz.push(`${f.f}: kontraszt ${k.toFixed(1)}`); if (szel > 3) rossz.push(`${f.f}: a szöveg a lap széléig ér`); if (also < H * 0.18) rossz.push(`${f.f}: üres lap`); if (also > H - 46) rossz.push(`${f.f}: lelóg a lap aljáról`); db++; c.width = c.height = 0; if (db % 12 === 0) await new Promise(r => setTimeout(r, 0));
    } return { db, rossz };
  }); expect(r.rossz).toEqual([]); expect(r.db).toBeGreaterThan(110); expect(napl).toEqual([]);
});

test('a falra tűzött papírok a falon vannak, kirajzolódnak, és kattintásra megnyílnak', async ({ page: p }) => {
  test.setTimeout(600000); const napl = await nyit(p);
  const r = await p.evaluate(async () => {
    const j = window.__jatek, { J, G, THREE } = j, rossz = [], v = new THREE.Vector3(), n = new THREE.Vector3(), rc = new THREE.Raycaster(); rc.camera = G.kamera; window.__rogzitett = 1; J.kesz = false; const varj = ms => new Promise(r => setTimeout(r, ms)); const szoba = Map.groupBy(j.falilapok, l => l.s);
    for (const [s, lapok] of szoba) for (const l of lapok) {
      l.m.updateWorldMatrix(true, false); l.m.getWorldPosition(v); n.set(0, 0, 1).applyQuaternion(l.m.getWorldQuaternion(new THREE.Quaternion())); const tav = Math.min(Math.abs(v.x - s.x0), Math.abs(v.x - s.x1), Math.abs(v.z - s.z0), Math.abs(v.z - s.z1)); if (tav > 0.02) rossz.push(`${l.f.f}: ${(tav * 100).toFixed(1)} cm-re a faltól`);
      if (v.x + n.x < s.x0 || v.x + n.x > s.x1 || v.z + n.z < s.z0 || v.z + n.z > s.z1) rossz.push(l.f.f + ': a falnak fordul');
      J.mod = 'jatek'; j.hova(s.id, v.x + n.x * 0.9, v.z + n.z * 0.9, Math.atan2(n.x, n.z), s.y); for (const q of Object.values(j.epulet().sz)) q.g.visible = q === s; s.g.updateMatrixWorld(true);
      rc.set(v.clone().addScaledVector(n, 0.75), n.clone().negate()); rc.far = 0.9; const t = rc.intersectObject(s.g, true).find(h => h.object.visible && h.object.material?.visible !== false); if (t && t.object !== l.m && t.distance < 0.72) rossz.push(`${l.f.f}: eltakarja ${t.object.userData.nev || t.object.name || t.object.geometry.type}`);
      G.kamera.position.copy(v).addScaledVector(n, 0.8); G.kamera.lookAt(v); G.kamera.updateMatrixWorld(true); G.rajzol(1); for (let i = 0; i < 40 && !l.kesz; i++) await varj(25); if (!l.kesz) rossz.push(l.f.f + ': nem készült el a képe');
    }
    J.kesz = true; return { db: j.falilapok.length, rossz, el: j.falilapok.filter(l => l.kesz).length };
  }); expect(r.rossz).toEqual([]); expect(r.db).toBeGreaterThan(75); expect(r.el, 'a régen látott lapok helye felszabadul').toBeLessThanOrEqual(36);
  const nev = await p.evaluate(() => { const j = window.__jatek, l = j.falilapok[0]; j.J.mod = 'jatek'; j.J.hasznal(j.targyak.find(t => t.id === 'irat:' + l.f.f)); return l.f.c; }); await expect.poll(() => p.evaluate(() => window.__jatek.J.mod)).not.toBe('jatek'); expect(nev).toBeTruthy(); expect(napl).toEqual([]);
});

test('a ház lakói maguktól megszólítanak, de egymás szavába nem vágnak, és ki lehet kapcsolni', async ({ page: p }) => {
  test.setTimeout(600000); const napl = await nyit(p, true); await utana(p);
  const r = await p.evaluate(async () => {
    const j = window.__jatek, { J } = j, ki = [], fel = () => document.querySelector('.felirat').textContent, varj = ms => new Promise(r => setTimeout(r, ms)), oda = n => { J.mod = 'jatek'; for (const [x, z] of [[0, 1.6], [1.6, 0], [-1.6, 0], [0, -1.6], [1.2, 1.2], [-1.2, 1.2]]) { const a = n.x + x, b = n.z + z; if (a > n.s.x0 + 0.3 && a < n.s.x1 - 0.3 && b > n.s.z0 + 0.3 && b < n.s.z1 - 0.3) { j.hova(n.s.id, a, b, 0, n.y); return; } } };
    j.A().beall.megszolitas = false; oda(j.szereplok[0]); for (let i = 0; i < 40; i++) j.spontan(2); await varj(300); if (/^[A-ZÁÉÍÓÖŐÚÜŰ]+: /.test(fel())) ki.push('kikapcsolva is beszél'); j.A().beall.megszolitas = true;
    const M = await j.modul('/src/vilag/jarok.js'); for (const n of j.szereplok) { window.__utana(); for (const q of j.szereplok) if (q.h.jaro) { q.hely = 1e6; if (q !== n && q.s === (n.h.jaro ? j.epulet().sz.teakonyha : n.s)) M.athelyez(q, n.s.id === 'konyvkoteszet' || n.h.jaro ? 'folyoso' : 'konyvkoteszet'); } if (n.h.jaro) M.athelyez(n, 'teakonyha'); for (const q of j.szereplok) q.h.szolit.forEach((_, i) => { if (q === n) delete j.A().jel[`szolit:${q.h.id}:${i}`]; else j.A().jel[`szolit:${q.h.id}:${i}`] = 1; }); oda(n); if (n.h.szolit.length) { for (let i = 0; i < 40 && !n.h.szolit.some(s => fel().includes(s.slice(0, 20))); i++) { j.spontan(2); await varj(60); } const elso = fel(); if (!n.h.szolit.some(s => elso.includes(s.slice(0, 20)))) { ki.push(`${n.h.id}: nem szólalt meg (${elso.slice(0, 40)})`); continue; } for (let i = 0; i < 40; i++) j.spontan(2); await varj(120); if (fel() !== elso) ki.push(n.h.id + ': a saját szavába vágott'); } J.hasznal(j.targyak.find(t => t.id === 'szereplo:' + n.h.id)); await varj(250); if (!fel().includes(n.h.koszon.slice(0, 15))) ki.push(n.h.id + ': beszélgetéskor nem köszön'); const g = [...document.querySelectorAll('.eszkozok button')]; if (n.h.temak?.length && !g.some(b => b.textContent === n.h.temak[0][0])) ki.push(n.h.id + ': hiányzik a saját témája'); g.at(-1).click(); await varj(60); }
    return ki;
  }); expect(r).toEqual([]); expect(napl).toEqual([]);
});

test('beszélgetés közben a felirat és a gombok nem takarják az arcot', async ({ page: p }) => {
  test.setTimeout(600000); await p.setViewportSize({ width: 1280, height: 720 }); await nyit(p, true); await utana(p);
  const r = await p.evaluate(async () => { const j = window.__jatek, { J, G, THREE } = j, ki = [], v = new THREE.Vector3(), varj = ms => new Promise(r => setTimeout(r, ms)); for (const n of j.szereplok) { window.__utana(); J.mod = 'jatek'; const jo = [[0, 1.1], [1.1, 0], [-1.1, 0], [0, -1.1]].map(([x, z]) => [n.x + x, n.z + z]).find(([a, b]) => a > n.s.x0 + 0.3 && a < n.s.x1 - 0.3 && b > n.s.z0 + 0.3 && b < n.s.z1 - 0.3); j.hova(n.s.id, ...jo, 0, n.y); J.lep(0.02); J.hasznal(j.targyak.find(t => t.id === 'szereplo:' + n.h.id)); await varj(1500); n.csontok[2][0].getWorldPosition(v); v.y -= 0.02; v.project(G.kamera); const all = (1 - v.y) / 2 * innerHeight, f = document.querySelector('.felirat').getBoundingClientRect(); if (f.height && f.top < all) ki.push(`${n.h.id}: a felirat teteje ${Math.round(f.top)}, az álla ${Math.round(all)}`); if (all < 60) ki.push(n.h.id + ': az arc kilóg a képből'); [...document.querySelectorAll('.eszkozok button')].at(-1)?.click(); await varj(60); } return ki; }); expect(r).toEqual([]);
});

test('a férfimosdókban régi vizeldefal van, és a takarítónő éppen felmos', async ({ page: p }) => {
  test.setTimeout(600000); await nyit(p, true);
  const r = await p.evaluate(() => { const j = window.__jatek, { J, THREE } = j, ki = []; for (const id of ['ferfimosdo', 'vendegferfi']) { const t = j.targyak.filter(t => t.id.startsWith('vizelde:') && t.sz.id === id); if (t.length !== 1) { ki.push(`${id}: ${t.length} vizeldefal`); continue; } const d = new THREE.Box3().setFromObject(t[0].o).getSize(new THREE.Vector3()); if (Math.max(d.x, d.z) < 4.5 || d.y < 2.1 || Math.min(d.x, d.z) > 0.6) ki.push(`${id}: ${d.toArray().map(v => v.toFixed(2))}`); }
    const n = j.szereplok.find(n => n.h.id === 'takarito'); if (n.s.id !== 'noimosdo') ki.push('Marika nincs a női mosdóban'); J.mod = 'jatek'; j.hova('noimosdo', n.x, n.z + 1.6, 0, n.y); n.vart = 0; for (let i = 0; i < 90; i++) J.lep(0.033); j.G.scene.updateMatrixWorld(true); const e = n.eszk, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); if (!e) return [...ki, 'nincs felmosója']; e.jobb[2].getWorldPosition(a); e.nyel.getWorldPosition(b); c.set(0, 1, 0).applyQuaternion(e.nyel.getWorldQuaternion(new THREE.Quaternion())); const d = a.clone().sub(b).cross(c).length(); if (d > 0.16) ki.push(`a keze ${(d * 100).toFixed(0)} cm-re van a nyéltől`); e.fej.getWorldPosition(a); if (Math.abs(a.y - n.y) > 0.08) ki.push('a felmosófej nem éri a padlót'); return ki; }); expect(r).toEqual([]);
});

test('a beállítások élnek, megmaradnak, és egy gombbal visszaállnak', async ({ page: p }) => {
  test.setTimeout(600000); await nyit(p, true); const be = k => p.evaluate(k => window.__jatek.A().beall[k], k), nyisd = () => p.evaluate(() => window.__jatek.panel('beallitas')); await nyisd();
  const huz = (n, v) => p.locator('.beallitas').getByLabel(n).first().evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v), PIPA = [['Filmszemcse', 'szemcse'], ['Sötétebb képszélek', 'sotetszel'], ['Képfrissítés kiírása', 'kepido'], ['Sötét sáv a felirat mögött', 'felirathatter'], ['A ház lakói maguktól is megszólítanak', 'megszolitas'], ['Fordított függőleges egérmozgás', 'forditott'], ['Sietés: egy nyomás be, egy nyomás ki', 'futasvalto'], ['Guggolás csak lenyomva tartva', 'guggoltart'], ['Célpont a kép közepén', 'celkereszt']], elott = {};
  await huz('Fényerő', 1.3); await huz('Felirat mérete', 1.6); await huz('Összes hang', 0); for (const [n, k] of PIPA) { elott[k] = await be(k); await p.getByLabel(n).click(); expect(await be(k), n).toBe(!elott[k]); }
  expect(await p.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--felm'), document.documentElement.classList.contains('felsav'), document.documentElement.classList.contains('nincscel'), document.documentElement.classList.contains('kepidos')])).toEqual(['1.6', false, true, true]);
  await p.waitForTimeout(1500); await p.reload(); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 }); expect([await be('fenyero'), await be('feliratmeret'), await be('hang')]).toEqual([1.3, 1.6, 0]); for (const [n, k] of PIPA) expect(await be(k), n + ' újratöltés után').toBe(!elott[k]);
  await nyisd(); await p.getByRole('button', { name: 'Visszaállítom az alapbeállításokat' }).click(); await p.getByRole('button', { name: 'Visszaállítom', exact: true }).click(); await expect.poll(() => be('fenyero')).toBe(1); for (const [n, k] of PIPA) expect(await be(k), n + ' alaphelyzetben').toBe(elott[k]); await expect(p.getByLabel('Célpont a kép közepén')).toBeChecked();
});
