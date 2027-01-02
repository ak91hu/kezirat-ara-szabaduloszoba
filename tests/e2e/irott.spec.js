// Az írott anyagok, a beszélő szereplők, a fények és a beállítások őre. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
// vak: a ház nem rajzolódik, ahol a teszt nem néz képpontot
// a jelenetek lezajlottak: a rajtakapottak már mindent elmondtak
const utana = p => p.evaluate(() => { for (const n of window.__jatek.szereplok) if (n.h.jelenet) { n.lepes = 'kesz'; n.mi = 9; n.beszel = 0; if (n.h.jelenet === 'jatszik') { n.ul = n.ulve = 0; if (n.szek) n.szek.ul = null; } } });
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
    const M = await j.modul('/src/vilag/jarok.js'); for (const n of j.szereplok) { for (const q of j.szereplok) if (q.h.jaro) { q.hely = 1e6; if (q !== n && q.s === (n.h.jaro ? j.epulet().sz.teakonyha : n.s)) M.athelyez(q, n.s.id === 'konyvkoteszet' || n.h.jaro ? 'folyoso' : 'konyvkoteszet'); } if (n.h.jaro) M.athelyez(n, 'teakonyha'); for (const q of j.szereplok) q.h.szolit.forEach((_, i) => { if (q === n) delete j.A().jel[`szolit:${q.h.id}:${i}`]; else j.A().jel[`szolit:${q.h.id}:${i}`] = 1; }); oda(n); if (n.h.szolit.length) { for (let i = 0; i < 40 && !n.h.szolit.some(s => fel().includes(s.slice(0, 20))); i++) { j.spontan(2); await varj(60); } const elso = fel(); if (!n.h.szolit.some(s => elso.includes(s.slice(0, 20)))) { ki.push(`${n.h.id}: nem szólalt meg (${elso.slice(0, 40)})`); continue; } for (let i = 0; i < 40; i++) j.spontan(2); await varj(120); if (fel() !== elso) ki.push(n.h.id + ': a saját szavába vágott'); } J.hasznal(j.targyak.find(t => t.id === 'szereplo:' + n.h.id)); await varj(250); if (!fel().includes(n.h.koszon.slice(0, 15))) ki.push(n.h.id + ': beszélgetéskor nem köszön'); const g = [...document.querySelectorAll('.eszkozok button')]; if (n.h.temak?.length && !g.some(b => b.textContent === n.h.temak[0][0])) ki.push(n.h.id + ': hiányzik a saját témája'); g.at(-1).click(); await varj(60); }
    return ki;
  }); expect(r).toEqual([]); expect(napl).toEqual([]);
});

test('beszélgetés közben a felirat és a gombok nem takarják az arcot', async ({ page: p }) => {
  test.setTimeout(600000); await p.setViewportSize({ width: 1280, height: 720 }); await nyit(p, true); await utana(p);
  const r = await p.evaluate(async () => { const j = window.__jatek, { J, G, THREE } = j, ki = [], v = new THREE.Vector3(), varj = ms => new Promise(r => setTimeout(r, ms)); for (const n of j.szereplok) { J.mod = 'jatek'; const jo = [[0, 1.1], [1.1, 0], [-1.1, 0], [0, -1.1]].map(([x, z]) => [n.x + x, n.z + z]).find(([a, b]) => a > n.s.x0 + 0.3 && a < n.s.x1 - 0.3 && b > n.s.z0 + 0.3 && b < n.s.z1 - 0.3); j.hova(n.s.id, ...jo, 0, n.y); J.lep(0.02); J.hasznal(j.targyak.find(t => t.id === 'szereplo:' + n.h.id)); await varj(1500); n.csontok[2][0].getWorldPosition(v); v.y -= 0.02; v.project(G.kamera); const all = (1 - v.y) / 2 * innerHeight, f = document.querySelector('.felirat').getBoundingClientRect(); if (f.height && f.top < all) ki.push(`${n.h.id}: a felirat teteje ${Math.round(f.top)}, az álla ${Math.round(all)}`); if (all < 60) ki.push(n.h.id + ': az arc kilóg a képből'); [...document.querySelectorAll('.eszkozok button')].at(-1)?.click(); await varj(60); } return ki; }); expect(r).toEqual([]);
});

test('minden arc minden oldalról világos marad', async ({ page: p }) => {
  test.setTimeout(1500000); await p.setViewportSize({ width: 480, height: 270 }); await nyit(p);
  const r = await p.evaluate(async () => {
    const j = window.__jatek, { J, G, THREE } = j, ki = [], v = new THREE.Vector3(), c = document.createElement('canvas'), W = c.width = 240, H = c.height = 135, q = c.getContext('2d', { willReadFrequently: true }); window.__rogzitett = 1; J.kesz = false; let t = 1;
    for (const n of j.szereplok) for (let k = -2, alap = n.h.ir ?? n.ir; k <= 2; k++) { if (n.h.id === 'rita' && k === -2) continue; /* innen az arcát teljesen eltakarja a sötét haja */ J.mod = 'jatek'; const a = alap + k * Math.PI / 4, x = n.x + Math.sin(a) * 0.9, z = n.z + Math.cos(a) * 0.9; if (x < n.s.x0 + 0.15 || x > n.s.x1 - 0.15 || z < n.s.z0 + 0.15 || z > n.s.z1 - 0.15 || n.s.utk.some(u => !u.ki && x > u.x0 && x < u.x1 && z > u.z0 && z < u.z1 && u.y1 > n.y + 1.5)) continue; j.hova(n.s.id, x, z, a, n.y); for (let i = 0; i < 3; i++) J.lep(0.016); n.ir = alap; n.csontok[2][0].getWorldPosition(v); v.y += 0.07; G.kamera.position.set(x, v.y, z); G.kamera.lookAt(v); G.kamera.updateMatrixWorld(true); G.lampak(J.lathato, G.kamera.position); for (let i = 0; i < 3; i++) { G.rajzol(t += 0.6); await new Promise(r => setTimeout(r, 40)); } G.rajzol(t += 0.05); q.drawImage(G.R.domElement, 0, 0, W, H); const d = q.getImageData(W * 0.42, H * 0.36, W * 0.16, H * 0.3).data; let o = 0; for (let i = 0; i < d.length; i += 4) o += 0.21 * d[i] + 0.72 * d[i + 1] + 0.07 * d[i + 2]; o /= d.length / 4; if (o < 38) ki.push(`${n.h.id} ${k * 45}°: ${o.toFixed(0)}`); }
    return ki;
  }); expect(r).toEqual([]);
});

test('minden szoba valószerűen megvilágított: se koromsötét, se kiégett, és lépésre nem ugrik', async ({ page: p }) => {
  test.setTimeout(1500000); await p.setViewportSize({ width: 640, height: 360 }); await nyit(p);
  const r = await p.evaluate(async () => {
    const j = window.__jatek, { J, G } = j, ki = [], c = document.createElement('canvas'), W = c.width = 192, H = c.height = 108, q = c.getContext('2d', { willReadFrequently: true }); window.__rogzitett = 1; J.kesz = false; let t = 1; const varj = ms => new Promise(r => setTimeout(r, ms));
    const mer = () => { G.rajzol(t += 0.01); q.drawImage(G.R.domElement, 0, 0, W, H); const d = q.getImageData(0, 0, W, H).data; let o = 0, s = 0, f = 0; const fk = []; for (let i = 0; i < d.length; i += 4) { const y = 0.21 * d[i] + 0.72 * d[i + 1] + 0.07 * d[i + 2]; fk.push(y); o += y; if (y < 5) s++; if (y > 249) f++; } const n = d.length / 4; return [o / n, s / n, f / n, fk]; }, kozep = (a, b) => a.map((v, i) => v - b[i]).sort((x, y) => x - y)[a.length >> 1]; // a képpontonkénti változás középértéke: egy kilépő ajtófélfa nem számít, a fény változása igen
    let kontroll = null;
    for (const s of Object.values(j.epulet().sz)) { let hely = null; for (let x = s.x0 + 0.6; x < s.x1 - 0.6 && !hely; x += 0.3) for (let z = s.z0 + 0.6; z < s.z1 - 0.6; z += 0.3) if (!s.utk.some(u => x > u.x0 - 0.35 && x < u.x1 + 0.35 && z > u.z0 - 0.35 && z < u.z1 + 0.35 && u.y1 > s.y + 0.2 && u.y0 < s.y + 1.7) && !j.szereplok.some(n => n.s === s && Math.hypot(n.x - x, n.z - z) < 1.2)) { hely = [x, z]; break; } if (!hely) continue; const kx = (s.x0 + s.x1) / 2, kz = (s.z0 + s.z1) / 2, yaw = Math.atan2(hely[0] - kx, hely[1] - kz); let elozo = null;
      for (let i = 0; i < 6; i++) { J.mod = 'jatek'; j.hova(s.id, hely[0] + i * 0.02 * Math.sign(kx - hely[0]), hely[1], yaw, s.y); j.nez(yaw, 0); J.lep(0.016); const r = i ? 1 : 28; for (let k = 0; k < r; k++) { G.rajzol(t += i ? 0.02 : 0.1); await varj(i ? 5 : 60); } const m = mer(); if (!i) { if (m[0] < (s.id === 'sotetkamra' ? 8 : 24)) ki.push(`${s.id}: sötét ${m[0].toFixed(0)}`); if (m[0] > 190) ki.push(`${s.id}: túl világos ${m[0].toFixed(0)}`); if (m[1] > (s.id === 'sotetkamra' ? 0.7 : 0.4)) ki.push(`${s.id}: fekete rész ${(m[1] * 100).toFixed(0)}%`); if (m[2] > 0.1) ki.push(`${s.id}: kiégett rész ${(m[2] * 100).toFixed(0)}%`); } else { const v = kozep(m[3], elozo); if (Math.abs(v) > 6) ki.push(`${s.id}: ugrik a fény ${v.toFixed(1)}`); } elozo = m[3]; if (i === 5 && s.id === 'porta') { const e = G.szemFeny.most; G.szemFeny.most = G.szemFeny.cel = e * 1.25; kontroll = kozep(mer()[3], elozo); G.szemFeny.most = G.szemFeny.cel = e; } } }
    return { ki, kontroll };
  }); expect(r.ki).toEqual([]); expect(r.kontroll, 'a szándékosan elrontott fényt észre kell venni').toBeGreaterThan(6);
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
