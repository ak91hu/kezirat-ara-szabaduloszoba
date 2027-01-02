// A generált tárgymodellek (Tripo) webes méretre csomagolása.
// Használat: node tools/assets/targyak.mjs <mappa a nyers .glb fájlokkal>
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';

// név: [cím, háromszögek, textúra mérete]
const TARGY = { nyomogep: ['Gyorssajtó', 32000, 1024], telefon: ['Tárcsás telefon', 7000, 512], nagyito: ['Nagyítógép', 10000, 512], irogep: ['Írógép', 12000, 1024], hangfal: ['Stúdióhangfal', 4000, 512], radiator: ['Öntöttvas radiátor', 6000, 512], oltopalack: ['Oltópalackok', 12000, 1024], nyomtato: ['Irodai nyomtató', 9000, 1024] };
const BE = process.argv[2], KI = 'public/assets/targy', CR = 'assets/models/CREDITS.csv';
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]); await fs.mkdir(KI, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
let cr = await fs.readFile(CR, 'utf8');
for (const [n, [cim, cel, px]] of Object.entries(TARGY)) {
  if (!existsSync(`${BE}/${n}.glb`)) continue;
  const d = await io.read(`${BE}/${n}.glb`), db = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() || 0) / 3, 0), e = db();
  await d.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, cel / e), error: 0.003 }), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px], quality: 84 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${KI}/${n}.glb`, d);
  if (!cr.includes(`\ntargy/${n}.glb,`)) cr = cr.replace(/\n?$/, '\n') + `targy/${n}.glb,${cim},Tripo AI (referenciakép: ${n === 'nyomtato' ? 'ElevenLabs' : 'Meshy'}),https://www.tripo3d.ai,"Tripo ingyenes csomag: forrásmegjelöléssel, nem kereskedelmi célra",${new Date().toISOString().slice(0, 10)}\n`;
  console.log(n, Math.round(e), '->', Math.round(db()), Math.round((await fs.stat(`${KI}/${n}.glb`)).size / 1024) + ' KB');
}
await fs.writeFile(CR, cr);
