// A BlendSwapról letöltött készletekből tárgyanként egy webes méretű GLB. Használat: node tools/assets/blendswap.mjs <a letöltések mappája>
// A fájlok a BlendSwap-fiókból tölthetők le (szám a hivatkozás végén), és ebben a mappában így hívják őket: cook/cookware.glb, chairs/chairs.glb, pot/pot.glb, ruscus/ruscus.glb, mug/mug.glb
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, textureCompress, meshopt, join, flatten, clearNodeTransform } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
const KONYHA = ['cook/cookware.glb', 37178, 'CC0', 'horrd'], SZEK = ['chairs/chairs.glb', 37177, 'CC0', 'horrd'];
// [fájl, a készlet darabjának sorszáma, háromszög, magasság méterben (ha a forrás mérete nem valódi), szín (ha a forrásé rikító)]
const LISTA = {
  holland_fazek: [...KONYHA, 1, 3000], vasserpenyo: [...KONYHA, 2, 2500], nyeles_labas: [...KONYHA, 3, 2500], nagy_fazek: [...KONYHA, 4, 3000], rezserpenyo: [...KONYHA, 5, 2500], wok: [...KONYHA, 6, 2800], szuroedeny: [...KONYHA, 10, 4500], keverotalak: [...KONYHA, 11, 3000], sutotal: [...KONYHA, 12, 2500], pitetal: [...KONYHA, 13, 2500], tagine: [...KONYHA, 20, 3000], muffinsuto: [...KONYHA, 15, 3000],
  szek_dio: [...SZEK, 1, 6000], szek_windsor: [...SZEK, 3, 7000], szek_kavehazi: [...SZEK, 6, 7000], fotel_dongas: [...SZEK, 13, 7000], fotel_fules: [...SZEK, 14, 8000], fotel_oliva: [...SZEK, 17, 7000], hintaszek_kek: [...SZEK, 18, 7000],
  agyagfazek: ['pot/pot.glb', 34963, 'CC0', 'bir7', 0, 2500], szaraz_ag: ['ruscus/ruscus.glb', 37445, 'CC BY 4.0', 'tinkerlane_studio', 0, 5000], kek_bogre: ['mug/mug.glb', 32399, 'CC0', 'pol_kek', 0, 2500, 0.095, [0.035, 0.09, 0.2, 1]]
};
const BE = process.argv[2], KI = 'public/assets/ph'; if (!BE) throw new Error('Add meg a letöltések mappáját.');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const db = doc => doc.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() || p.getAttribute('POSITION').getCount()) / 3, 0), sorok = [], nap = new Date().toISOString().slice(0, 10);
for (const [nev, [f, szam, licenc, szerzo, sor, cel, mag, szin]] of Object.entries(LISTA)) {
  const doc = await io.read(`${BE}/${f}`), sz = doc.getRoot().listScenes()[0];
  if (sor) for (const n of sz.listChildren()) if (!n.getName().trim().startsWith(String(sor).padStart(2, '0') + ' ')) { const k = [n]; while (k.length) { const x = k.pop(); k.push(...x.listChildren()); x.dispose(); } }
  await doc.transform(prune(), flatten()); for (const n of sz.listChildren()) if (n.getMesh()) clearNodeTransform(n); await doc.transform(dedup(), join({ keepNamed: false }), weld()); const elotte = db(doc);
  for (const e of [0.004, 0.012, 0.03]) if (db(doc) > cel * 1.1) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: cel / db(doc), error: e }));
  // valódi méret, középpont az origóban, talp y = 0-n
  const h = getBounds(sz), k = mag ? mag / (h.max[1] - h.min[1]) : 1, gy = doc.createNode(nev).setScale([k, k, k]).setTranslation([-(h.min[0] + h.max[0]) / 2 * k, -h.min[1] * k, -(h.min[2] + h.max[2]) / 2 * k]); for (const n of sz.listChildren()) gy.addChild(n); sz.addChild(gy);
  await doc.transform(prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: cel < 5000 ? [384, 384] : [512, 512], quality: 80 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(`${KI}/${nev}.glb`, doc);
  if (szin) { for (const m of doc.getRoot().listMaterials()) m.setBaseColorFactor(szin).setRoughnessFactor(0.3).setMetallicFactor(0); await io.write(`${KI}/${nev}.glb`, doc); }
  const v = getBounds(sz); console.log(nev.padEnd(15), Math.round(elotte), '->', Math.round(db(doc)), Math.round((await fs.stat(`${KI}/${nev}.glb`)).size / 1024) + ' KB', [0, 1, 2].map(i => ((h.max[i] - h.min[i]) * k).toFixed(2)).join(' × '), doc.getRoot().listMaterials().length + ' anyag');
  sorok.push(`${nev}.glb,${nev} (${szerzo}),BlendSwap,https://blendswap.com/blend/${szam},${licenc},${nap}`);
}
const CR = 'assets/models/CREDITS.csv', regi = (await fs.readFile(CR, 'utf8')).split('\n').filter(l => l && !LISTA[l.split(',')[0].replace('.glb', '')]); await fs.writeFile(CR, [...regi, ...sorok].join('\n') + '\n');
