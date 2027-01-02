// Az első két rész válaszainak lenyomata a titkos kulcs nélküli fejlesztéshez.
import fs from 'node:fs';
import { lenyomat } from '../../functions/_mag.js';
const { V } = await import('../../private/tests/valaszok.mjs');
const L = ['lecsuszott-szam', 'csoposta', 'makett', 'lehetetlen-riasztas', 'atteve-a-valosagra', 'deli-harangszo', 'arnyekmagassag', 'penteki-asztal', 'huszonnegy-lap', 'kezi-szedes'];
const T = ['marginalia', 'het-ures-ev', 'ot-gerinc', 'szef'];
const f = async k => Promise.all([].concat(V[k]).map(lenyomat));
const o = async a => Object.fromEntries(await Promise.all(a.map(async k => [k, await f(k)])));
fs.writeFileSync('content/lenyomatok.json', JSON.stringify({ lanc: await o(L), titok: await o(T), resz: { csoposta: await Promise.all([1, 2, 3, 4].map(n => lenyomat({ sorrend: V.csoposta.sorrend.slice(0, n) }))), 'kezi-szedes': [await lenyomat({ szo: V['kezi-szedes'].szo })] } }, null, 1) + '\n');
