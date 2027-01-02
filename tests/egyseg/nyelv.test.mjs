// A magyar szövegek őre: tipográfia, névelő, beragadt idegen szavak, és hogy a Segéd valódi gombokra hivatkozzon.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { FAJLOK, HANGULATI } from '../../content/fajlok.js'; import * as P from '../../content/parbeszedek.js'; import { HAZIAK } from '../../content/szereplok.js'; import { UZENETEK, FALIRAS } from '../../content/uzenetek.js'; import * as Info from '../../src/rendszer/infoszoveg.js';
const bejar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? bejar(path.join(d, e.name)) : path.join(d, e.name))), l = [], be = (h, s) => typeof s === 'string' && l.push([h, s]);
for (const f of [...FAJLOK, ...HANGULATI]) { be(f.f, f.c); be(f.f, f.sz); be(f.f, f.hat); }
for (const p of P.PARBESZEDEK) { for (const k of ['most', 'nev', 'cel', 'hol', 'tipp', 'ossze']) be(p.id, p[k]); p.lepesek.forEach(x => be(p.id, x[1])); p.kerdesek.forEach(x => be(p.id, x[1])); be(p.id, Info.infoItt(p)); }
for (const h of HAZIAK) Object.values(h.raszol).flat().forEach(s => be(h.id, s));
P.KOZOS.gyik.forEach(x => be('gyik', x[1])); Object.entries({ ...UZENETEK, ...FALIRAS }).forEach(([k, v]) => [v].flat().forEach(s => be(k, s)));
for (const f of bejar('src').filter(f => f.endsWith('.js'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) if (/[áéíóöőúüű]/i.test(m[1]) && / /.test(m[1])) be(f, m[1].replace(/\\n/g, '\n'));
const hibas = (re, ki = () => false) => l.filter(([h, s]) => re.test(s) && !ki(h, s)).map(([h, s]) => `${h}: …${s.slice(Math.max(0, s.search(re) - 20), s.search(re) + 40)}…`.replace(/\n/g, ' '));
test('van mit vizsgálni', () => assert.ok(l.length > 600, String(l.length)));
test('magánhangzó előtt „az” a névelő', () => assert.deepEqual(hibas(/(^|[\s„(])[Aa] (?![IVX]+\.)(?=[aáeéiíoóöőuúüű])/iu), []));
test('a rejtélyek neve elé sehol nem kerül odaragasztott névelő', () => { for (const p of P.PARBESZEDEK) assert.ok(!/\ba (A|Az|[AÁEÉIÍOÓÖŐUÚÜŰ])/.test(Info.infoItt(p)), p.nev); });
test('az idézőjelek magyarok és párban állnak', () => { assert.deepEqual(hibas(/(?<=[\s(])"(?=\p{L})|“/u), []); assert.deepEqual(l.filter(([h, s]) => !h.startsWith('src') && (s.match(/„/g) || []).length !== (s.match(/”/g) || []).length).map(a => a[0]), []); });
test('nincs szóköz írásjel előtt, és nincs három különálló pont', () => { assert.deepEqual(hibas(/\p{L} [,;!?](\s|$)/u), []); assert.deepEqual(hibas(/\p{L}\.\.\./u), []); });
test('vessző után szóköz áll', () => assert.deepEqual(hibas(/\p{Ll},\p{L}/u, h => h.startsWith('src')), []));
test('nem ismétlődik szó egymás után', () => assert.deepEqual(hibas(/(?<!\p{L})(\p{Ll}{2,}) \1(?!\p{L})/u), []));
test('nem ragadt bent idegen szó', () => assert.deepEqual(hibas(/(?<!\p{L})(click|kattints ide|error|loading|settings|save|inventory|feedback|scrollolj|checkol|releváns|implementál|proaktív|prioritizál)/iu), []));
test('a „hogy” és a „kérlek” körül rendben a vessző', () => assert.deepEqual(hibas(/\p{Ll} kérlek, (ne|légy|hozd|nézd)|(tudja|tudom|hiszem|mondta|kiderült|megígértem) hogy /u), []));
test('a Segéd csak létező gombot nevez meg', () => { const ui = bejar('src/ui').map(f => fs.readFileSync(f, 'utf8')).join('\n'); for (const [, s] of P.KOZOS.gyik) for (const m of s.matchAll(/„([^”]+)” gomb/g)) assert.ok(ui.includes(m[1]), m[1]); });
test('a modellek és hangok licence megengedi a nyilvános felhasználást', () => { for (const f of ['assets/models/CREDITS.csv', 'assets/audio/CREDITS.csv']) for (const s of fs.readFileSync(f, 'utf8').trim().split('\n').slice(1)) assert.ok(!/(BY|CC)[- ]?NC|NonCommercial|personal|d5works/i.test(s), s.slice(0, 120)); });
