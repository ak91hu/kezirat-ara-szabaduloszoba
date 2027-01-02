// Ajtótáblák, piktogramok, címlap: a forrás szintjén ellenőrizhető ígéretek.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const o = f => fs.readFileSync(f, 'utf8'), html = o('index.html');
test('a címlap képe létezik, és forrása fel van jegyezve', () => { const k = [...html.matchAll(/\/assets\/(cim\/[\w.]+)/g)].map(m => m[1]); assert.ok(k.length >= 2 && new Set(k).size === 1); assert.ok(fs.statSync('public/assets/' + k[0]).size > 60000); assert.match(o('assets/models/CREDITS.csv'), new RegExp(k[0])); });
test('a mosdók ajtaján és falán nincs szöveges felirat', () => { for (const f of ['src/vilag/emelet.js', 'src/vilag/terek.js']) assert.doesNotMatch(o(f), /felirat(\(s, |: )'(Női|Férfi)( mosdó)?'/); });
test('a betöltési hiba üzenete nem fogja mindenre a WebGL-t', () => assert.doesNotMatch(o('src/main.js'), /A játékhoz WebGL 2 kell/));
