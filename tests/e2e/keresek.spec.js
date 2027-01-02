// Zseblámpa a kézben, hirdetőtáblák a falon, félreeső emeleti mosdók, ép arcok. Megoldást nem tartalmaz.
import { test, expect } from '@playwright/test';
let p; const hibak = [];
test.beforeAll(async ({ browser }) => {
  test.setTimeout(600000); p = await browser.newPage(); p.on('pageerror', e => hibak.push(e.message)); await p.goto('/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 270000 });
  await p.evaluate(() => { const j = window.__jatek, { J } = j; J.hatter.length = 0; document.querySelector('.cimlap')?.remove(); window.__rogzitett = 1; J.vak = true; J.kesz = false; J.mod = 'jatek'; j.A().beall.megszolitas = false; window.lepj = n => { for (let i = 0; i < n; i++) J.lep(0.033); }; });
});
test.afterAll(async () => { await p?.close(); });
test('bekapcsoláskor valódi zseblámpa emelkedik a játékos kezébe, a fény csak utána gyullad ki', async () => {
  const r = await p.evaluate(() => { const j = window.__jatek, { J, G, THREE: T } = j, ki = {}; j.hova('folyoso', -1, -1.4, 0); lepj(3); ki.elotte = J.lampaAllas(); J.zseblampa(); lepj(3); ki.kozben = J.lampaAllas(); lepj(30); ki.utana = J.lampaAllas(); ki.ero = G.zsebfeny.intensity;
    const k = G.kezScene.children.find(o => o.userData.l); G.kezScene.updateMatrixWorld(true); G.kezKamera.updateMatrixWorld(true); const v = o => o.getWorldPosition(new T.Vector3()).project(G.kezKamera), l = v(k.userData.l); ki.kepen = [l.x, l.y]; const cs = k.userData.k.children[0].children[0].userData.csont, t = k.userData.l.getWorldPosition(new T.Vector3()), irany = new T.Vector3(0, 1, 0).transformDirection(k.userData.l.matrixWorld); ki.elore = irany.z; ki.ujj = ['finger2-3', 'finger3-3', 'finger4-3', 'finger1-3'].map(n => { const a = cs[n].getWorldPosition(new T.Vector3()).sub(t); return a.sub(irany.clone().multiplyScalar(a.dot(irany))).length(); });
    J.zseblampa(); lepj(30); ki.vege = J.lampaAllas(); ki.sotet = G.zsebfeny.intensity; return ki; });
  expect(r.elotte).toMatchObject({ t: 0, latszik: false, feny: 0 }); expect(r.kozben.latszik).toBe(true); expect(r.kozben.feny).toBe(0); expect(r.utana).toMatchObject({ t: 1, latszik: true, oldal: 1 }); expect(r.ero).toBeGreaterThan(20); expect(r.kepen[0]).toBeGreaterThan(0.1); expect(r.kepen[0]).toBeLessThan(1); expect(r.kepen[1]).toBeGreaterThan(-1); expect(r.kepen[1]).toBeLessThan(-0.2); expect(r.elore).toBeLessThan(-0.9); for (const u of r.ujj) { expect(u).toBeLessThan(0.045); expect(u).toBeGreaterThan(0.008); }
  expect(r.vege).toMatchObject({ t: 0, latszik: false, feny: 0 }); expect(r.sotet).toBe(0);
});
test('vitt tárgy mellett a lámpa a bal kézbe kerül, olvasás közben nincs útban, de világít', async () => {
  const r = await p.evaluate(() => { const j = window.__jatek, { J } = j, ki = {}; J.zseblampa(); lepj(30); const t = j.targyak.find(t => t.laza || /^laza/.test(t.id || '')); ki.van = !!t; J.mod = 'vizsgal'; J.lep(0.033); ki.olvas = J.lampaAllas(); J.mod = 'jatek'; return ki; });
  expect(r.olvas.latszik).toBe(false); expect(r.olvas.feny).toBeGreaterThan(0.9);
  const b = await p.evaluate(async () => { const j = window.__jatek, { THREE: T } = j, Z = await j.modul('/src/vilag/zseblampa.js'), k = new T.PerspectiveCamera(70, 1.6, 0.1, 10), kk = new T.PerspectiveCamera(42, 1.6, 0.01, 10), f = new T.SpotLight(), s = new T.Scene(), o = (bal, n) => { for (let i = 0; i < n; i++) Z.lampaLep(0.033, { be: true, bal, latszik: true, yaw: 0, pitch: 0, lep: 0, ido: 0, scene: s, kezKamera: kk, kamera: k, feny: f, kattan() {} }); return Z.lampaAllas(); }; o(false, 30); const e = o(false, 1), bal = o(true, 40), x = f.position.x, jobb = o(false, 40); return { e, bal, x, jobb, X: f.position.x }; });
  expect(b.e.oldal).toBe(1); expect(b.bal).toMatchObject({ t: 1, oldal: -1 }); expect(b.x).toBeLessThan(0); expect(b.jobb).toMatchObject({ t: 1, oldal: 1 }); expect(b.X).toBeGreaterThan(0); await p.evaluate(() => { const { J } = window.__jatek; if (J.zseb) J.zseblampa(); lepj(30); });
});
test('minden falra tűzött papír mögött parafatábla van, és semmi nem takarja', async () => {
  test.setTimeout(600000);
  const r = await p.evaluate(async () => { const j = window.__jatek, { THREE: T, J } = j, hiba = [], rc = new T.Raycaster(), { falilapok } = await j.modul('/src/vilag/papirok.js'); j.G.scene.updateMatrixWorld(true); let db = 0; const gyujt = new Map();
    const egyeb = j.targyak.filter(t => (t.id || '').startsWith('irat:') && t.o.userData.fali && !t.o.userData.kep && !falilapok.some(l => l.m === t.o)).map(t => ({ m: t.o, s: t.sz })); 
    for (const l of [...falilapok, ...egyeb]) { db++; const s = l.s; if (!gyujt.has(s)) { const a = []; s.g.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) a.push(o); }); gyujt.set(s, a); } const elore = new T.Vector3(0, 0, 1).applyQuaternion(l.m.getWorldQuaternion(new T.Quaternion())), b = new T.Box3().setFromObject(l.m), c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3()), old = new T.Vector3(0, 1, 0).cross(elore), fel = Math.max(sz.x, sz.z) / 2, nev = l.f?.f || 'egyéb irat';
      const sajat = o => { for (let q = o; q; q = q.parent) if (q === l.m) return true; return false; };
      const ut = (u, v) => { rc.set(c.clone().addScaledVector(old, u).add(new T.Vector3(0, v, 0)).addScaledVector(elore, 0.45), elore.clone().negate()); rc.far = 0.6; return rc.intersectObjects(gyujt.get(s), false).filter(h => h.object.visible); };
      const kozep = ut(0.03, 0.03); if (!kozep[0] || !sajat(kozep[0].object)) hiba.push(nev + ': takarja valami'); const mell = ut(fel + 0.012, 0)[0]; if (!mell || mell.distance < 0.43 || mell.distance > 0.47 || !mell.object.material.bumpMap) hiba.push(`${nev}: nincs mögötte tábla (${mell?.distance.toFixed(3)})`); }
    return { hiba, db }; });
  expect(r.hiba).toEqual([]); expect(r.db).toBeGreaterThan(80);
});
test('az emeleten a lépcsőtől nézve a mosdók a legtávolabbi ajtók, Marika a női mosdóban van', async () => {
  const r = await p.evaluate(() => { const j = window.__jatek, a = {}; for (const d of j.ajtok) if (d.a === 'emelet' || d.b === 'emelet') { const b = new j.THREE.Box3().setFromObject(d.g).getCenter(new j.THREE.Vector3()); a[d.id] = [b.x, b.z]; } const l = a.emelet, t = {}; for (const id in a) if (id !== 'emelet') t[id] = Math.hypot(a[id][0] - l[0], a[id][1] - l[1]); const m = j.szereplok.find(n => n.h.id === 'takarito'); return { t, m: m.s.id }; });
  expect(r.m).toBe('noimosdo'); for (const w of ['noimosdo', 'ferfimosdo']) { expect(r.t[w], w).toBeGreaterThan(6); for (const i of ['ertekesites', 'grafika']) expect(r.t[w]).toBeGreaterThan(r.t[i] + 2); }
});
test('mindenkinek saját csukott szeme és szájvonala van, és pislogáskor nem marad fekete folt', async () => {
  test.setTimeout(600000);
  const r = await p.evaluate(async () => { const j = window.__jatek, { J } = j, hiba = [], sorok = new Set(); await J.haziakMind(); const t = j.szereplok[0].arc.arB.value; for (let i = 0; i < 100 && !t.image; i++) await new Promise(r => setTimeout(r, 50)); if (!t.image) return { hiba: ['nincs kép'] }; const c = document.createElement('canvas'); c.width = t.image.width; c.height = t.image.height; const q = c.getContext('2d'); q.drawImage(t.image, 0, 0); const H = c.height / j.szereplok.length;
    for (const n of j.szereplok) { const s = n.arc.arT2.value.z, v = n.arc.arV.value, m = n.arc.arM.value; sorok.add(s); if (Math.abs(v.x + v.y * m.x + v.z * m.x * m.x - m.y) > 0.008) hiba.push(n.h.id + ': a szájvonal messze van a szájtól'); for (const jo of [0, 1]) { const d = q.getImageData(jo * 256 + 90, s * H + H * 0.36, 76, 10).data; let f = 0; for (let i = 0; i < d.length; i += 4) f += d[i]; f /= d.length / 4; if (f < 45) hiba.push(`${n.h.id}: sötét szemhéj (${f.toFixed(0)})`); } } return { hiba, db: sorok.size }; });
  expect(r.hiba).toEqual([]); expect(r.db).toBe(28);
});
test('közben nem volt hiba', () => { expect(hibak).toEqual([]); });
