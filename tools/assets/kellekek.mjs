// Takarítóeszközök: Free Game 3D Assets (https://3d.freegameui.net), CC0. Letölti a készleteket, és tárgyanként egy webes méretű GLB-t készít.
// Használat: node tools/assets/kellekek.mjs
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import sharp from 'sharp';
import { NodeIO, getBounds } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dedup, flatten, join, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
const LE = 'node_modules/.cache/kellek', KI = 'public/assets/ph'; fs.mkdirSync(LE, { recursive: true });
// [készlet, a tárgy darabjainak neve, háromszög]
const LISTA = { felmoso: ['room-cleaning-tools-kit', /^MP_(Bolt|Ears|Foot|Grip|Shaft|Socket|Knuckle)/, 1500], felmosofej: ['room-cleaning-tools-kit', /^MP_(Fringe|Pad|Plate)/, 5500], felmosovodor: ['office-janitor-cart-kit', /^MPW_/, 7000], takaritokocsi: ['office-janitor-cart-kit', /^LGC_/, 8000] };
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]); const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }), sorok = [];
for (const [nev, [k, elo, cel]] of Object.entries(LISTA)) {
  const f = path.join(LE, k, k + '.glb'); if (!fs.existsSync(f)) execSync(`npx -y freegame3d@1 download model/${k} --format glb --out ${LE}`);
  const d = await io.read(f), r = d.getRoot(), db = () => r.listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  await d.transform(flatten()); for (const n of r.listNodes()) if (n.getMesh() && !elo.test(n.getName())) n.dispose(); await d.transform(prune());
  const s = r.listScenes()[0], b = getBounds(s); for (const n of s.listChildren()) { const t = n.getTranslation(); n.setTranslation([t[0] - (b.min[0] + b.max[0]) / 2, t[1] - b.min[1], t[2] - (b.min[2] + b.max[2]) / 2]); }
  await d.transform(dedup(), join(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, cel / db()), error: 0.002 }), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 84 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${KI}/${nev}.glb`, d); console.log(nev, db(), 'háromszög', Math.round(fs.statSync(`${KI}/${nev}.glb`).size / 1024), 'KB', b.max.map((v, i) => (v - b.min[i]).toFixed(2)).join(' × ')); sorok.push(`ph/${nev}.glb,${k},Free Game 3D Assets (részben generatív MI-vel készült),https://3d.freegameui.net/models/${k},CC0,${new Date().toISOString().slice(0, 10)}`);
}
const CR = 'assets/models/CREDITS.csv', regi = fs.readFileSync(CR, 'utf8').split('\n').filter(l => l && !Object.keys(LISTA).some(n => l.startsWith(`ph/${n}.glb,`))); fs.writeFileSync(CR, [...regi, ...sorok].join('\n') + '\n');
