// Az ajtók mértana böngésző nélkül: lap és ember, lap és lap, nyitva és csukva, minden szögben.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ajtok, fulkeajtok, lap, lapTav, pontTav, metszi, akadalyok, ajtoLep, kilincsLep, JARAS, lapUtban, szog, KOZ, R0, VAST } from '../../src/vilag/ajtolap.js';
const ajto = (id, vz, k, fix, w, ir = 1, y = 0, tobb = {}) => ({ id, vz, k, fix, w, ir, y, nyit: 0, cel: 0, z: { position: vz ? { x: k - w / 2 + 0.01, z: fix } : { x: fix, z: k - w / 2 + 0.01 } }, ...tobb });
const fel = (...l) => { ajtok.push(...l); return l; };
beforeEach(() => { ajtok.length = fulkeajtok.length = 0; });
const jatekos = (x, z, szabad = () => true) => ({ x, z, y: 0, r: R0, lephet: szabad });
const fut = (d, e, n = 400) => { let min = 9; for (let i = 0; i < n; i++) { const r = [e.x, e.z]; ajtoLep(d, [e], 0.02); const l = lap(d); min = Math.min(min, pontTav(l, e.x, e.z)); assert.ok(!metszi(l, [...r, e.x, e.z]), 'a játékos nem ugrik át a lapon'); } return min; };

test('a lap csukva a falnyílásban áll, nyitva a megadott oldalra fordul', () => {
  for (const vz of [true, false]) for (const ir of [1, -1]) { const d = ajto('a', vz, 0, 0, 1, ir), c = lap(d, 0), n = lap(d, 0.5); assert.ok(Math.abs(vz ? c[3] : c[2]) < 1e-9); assert.equal(Math.sign(vz ? n[3] : n[2]), ir); assert.ok(Math.abs(Math.hypot(n[2] - n[0], n[3] - n[1]) - 0.98) < 1e-9); }
});
test('a fülkeajtó a saját, kisebb szögéig nyílik', () => { const d = ajto('f', false, 0, 0, 0.62, -1, 0, { szog: 1.45 }); assert.ok(Math.abs(Math.abs(szog(d, 1)) - 1.45) < 1e-9); });
test('két szakasz távolsága: metszéskor nulla, egyébként a legközelebbi pontoké', () => { assert.equal(lapTav([0, 0, 2, 0], [1, -1, 1, 1]), 0); assert.ok(Math.abs(lapTav([0, 0, 2, 0], [0, 0.5, 2, 1]) - 0.5) < 1e-9); });

test('nyitáskor és csukáskor sem megy át a játékoson, bárhol álljon', () => {
  let db = 0; for (const vz of [true, false]) for (const ir of [1, -1]) for (const tol of [0, 1]) for (let a = -0.3; a <= 1.3; a += 0.1) for (let b = -1.2; b <= 1.2; b += 0.1) {
    ajtok.length = 0; const [d] = fel(ajto('a', vz, 0.5, 0, 1, ir)); d.nyit = tol; d.cel = 1 - tol; const e = jatekos(vz ? a : b, vz ? b : a); if (pontTav(lap(d), e.x, e.z) < R0 + VAST) continue; db++;
    const min = fut(d, e, 180); assert.ok(min > R0 + VAST - 1e-3, `vz ${vz} ir ${ir} ${tol}→${1 - tol} (${a.toFixed(1)}, ${b.toFixed(1)}): ${min.toFixed(3)}`);
  } assert.ok(db > 1500);
});
test('falhoz szorított játékosnál az ajtó megáll, és ha elmegy onnan, befejezi az útját', () => {
  const [d] = fel(ajto('a', true, 0.5, 0, 1, 1)); d.cel = 1; const e = jatekos(0.5, 0.35, () => false); fut(d, e); assert.ok(d.nyit > 0 && d.nyit < 0.6, 'megállt: ' + d.nyit); const allt = d.nyit; fut(d, e); assert.equal(d.nyit, allt); e.x = 5; fut(d, e); assert.equal(d.nyit, 1);
});
test('más szinten álló ember nem akasztja meg', () => { const [d] = fel(ajto('a', true, 0.5, 0, 1, 1)); d.cel = 1; const e = { ...jatekos(0.5, 0.35, () => false), y: 4 }; for (let i = 0; i < 100; i++) ajtoLep(d, [e], 0.02); assert.equal(d.nyit, 1); });
test('mozdíthatatlan szereplőn nem megy át', () => { const [d] = fel(ajto('a', true, 0.5, 0, 1, 1)); d.cel = 1; const e = { x: 0.6, z: 0.7, y: 0, r: 0.25 }; for (let i = 0; i < 200; i++) ajtoLep(d, [e], 0.02); assert.ok(d.nyit < 1); assert.ok(pontTav(lap(d), e.x, e.z) >= 0.25 + VAST - 1e-6); });

test('nyitott ajtónak nem lehet nekimenni, de távolodni tőle igen', () => {
  const [d] = fel(ajto('a', true, 0.5, 0, 1, 1)); d.nyit = d.cel = 1; const l = lap(d), mx = (l[0] + l[2]) / 2, mz = (l[1] + l[3]) / 2;
  assert.equal(lapUtban(mx + 0.5, mz, mx + 0.1, mz, 0), d); assert.equal(lapUtban(mx + 0.3, mz, mx - 0.3, mz, 0), d, 'nagy lépéssel sem ugorható át'); assert.equal(lapUtban(mx + 0.1, mz, mx + 0.2, mz, 0), null); assert.equal(lapUtban(mx + 0.5, mz, mx + 0.1, mz, 4), null);
});
test('két szemközti ajtó nem nyílik át egymáson: a másik előbb becsukódik', () => {
  const [a, b] = fel(ajto('a', true, 0.5, 0, 1, 1), ajto('b', true, 0.5, 1.4, 1, -1)); b.nyit = b.cel = 1; a.cel = 1; const u = akadalyok(a); assert.deepEqual(u.map(o => o.id), ['b']); for (const o of u) o.cel = 0; a.varo = u; let min = 9;
  for (let i = 0; i < 300; i++) { for (const d of ajtok) ajtoLep(d, [], 0.02); min = Math.min(min, lapTav(lap(a), lap(b))); } assert.ok(min >= KOZ - 1e-6, 'legkisebb rés: ' + min); assert.equal(a.nyit, 1); assert.equal(b.nyit, 0);
});
test('egyszerre indított ajtók is megállnak egymás előtt', () => { const [a, b] = fel(ajto('a', true, 0.5, 0, 1, 1), ajto('b', true, 0.5, 1.4, 1, -1)); a.cel = b.cel = 1; for (let i = 0; i < 300; i++) { for (const d of ajtok) ajtoLep(d, [], 0.02); assert.ok(lapTav(lap(a), lap(b)) >= KOZ - 1e-6); } });
test('távoli ajtó nem akadály', () => { const [a, b] = fel(ajto('a', true, 0, 0, 1, 1), ajto('b', true, 5, 0, 1, 1)); b.nyit = b.cel = 1; assert.deepEqual(akadalyok(a), []); });

// Egy teljes mozgás felvétele: idő, állás, sebesség, kilincs.
const felvesz = (d, cel, dt = 1 / 60) => { d.cel = cel; const l = [], hir = []; for (let i = 0; i < 400 && (d.nyit !== cel || !i); i++) { const e = d.nyit; ajtoLep(d, [], dt); if (d.hir) hir.push(d.hir); kilincsLep(d, dt); d.hir = 0; l.push({ t: (i + 1) * dt, ny: d.nyit, v: Math.abs(d.nyit - e) / dt, kil: d.kil }); } return { l, hir, ido: l.at(-1).t }; };
test('nyitáskor előbb a kilincs nyomódik le, a lap csak utána mozdul, és résnyi nyílás után a kilincs visszaugrik', () => {
  for (const st of ['fa', 'acel', 'racs']) { const [d] = fel(ajto('a' + st, true, 0, 0, 1, 1, 0, { st })); const { l } = felvesz(d, 1), elso = l.find(x => x.ny > 0); assert.ok(elso.t >= JARAS[st].kil - 0.02, st); assert.ok(elso.kil > 0.9, `${st}: a kilincs ${elso.kil}`); assert.ok(l.at(-1).kil < 0.01, st); ajtok.length = 0; }
});
test('az ajtó lassan indul, nem ugrik, és megállás előtt fékez', () => {
  for (const st of Object.keys(JARAS)) { const [d] = fel(ajto('b' + st, true, 0, 0, 1, 1, 0, st === 'fulke' ? { fal: {} } : { st })); for (const cel of [1, 0]) { const { l } = felvesz(d, cel), v = l.map(x => x.v), max = Math.max(...v); assert.ok(max <= JARAS[st].v + 1e-6); const i = l.findIndex(x => x.v > 0); assert.ok(v[i] < max * 0.25, `${st} ${cel}: hirtelen indul`); for (let k = i + 1; k < v.length - 2; k++) assert.ok(Math.abs(v[k] - v[k - 1]) < 0.16, `${st} ${cel}: ugrás ${v[k - 1].toFixed(2)} → ${v[k].toFixed(2)}`); if (cel) assert.ok(v.at(-2) < max * 0.3, st + ': nem fékez'); else assert.ok(v.at(-2) > 0.1, st + ': nem csattan be a nyelv'); } ajtok.length = 0; }
});
test('a nehéz ajtó lassabb a fánál, de két és fél másodperc alatt az is kinyílik', () => { const ido = st => { ajtok.length = 0; const [d] = fel(ajto('c', true, 0, 0, 1, 1, 0, { st })); return felvesz(d, 1).ido; }; const fa = ido('fa'); assert.ok(fa > 0.8 && fa < 1.6, 'fa ' + fa); for (const st of ['acel', 'bizt']) { const t = ido(st); assert.ok(t > fa * 1.3 && t < 2.5, st + ' ' + t); } });
test('a hang a mozdulathoz tartozik: egyszer indul, és csak becsukódáskor kattan a zár', () => { const [d] = fel(ajto('d', true, 0, 0, 1, 1)); assert.deepEqual(felvesz(d, 1).hir, ['indul', 'koppan']); assert.deepEqual(felvesz(d, 0).hir, ['indul', 'csuk']); });
test('lassan vezetett ajtó csendben halad, és a végén egyet kattan', () => { const [d] = fel(ajto('e', true, 0, 0, 1, 1)); d.nyit = d.cel = 1; const hir = []; for (let i = 1; i <= 600; i++) { d.cel = Math.max(0, 1 - i / 500); ajtoLep(d, [], 0.02); if (d.hir) hir.push(d.hir); d.hir = 0; } assert.deepEqual(hir, ['indul', 'csuk']); assert.equal(d.nyit, 0); });
test('zárt ajtó megzörren, de nem nyílik ki', () => { const [d] = fel(ajto('f', true, 0, 0, 1, 1)); d.zorog = 0.62; let kil = 0, moz = 0; for (let i = 0; i < 60; i++) { moz = Math.max(moz, Math.abs(kilincsLep(d, 1 / 60))); kil = Math.max(kil, d.kil); } assert.ok(kil > 0.6); assert.ok(moz > 0.003 && moz < 0.02); assert.equal(d.nyit, 0); assert.ok(d.kil < 0.01); });
