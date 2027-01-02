// CC0 textúrák és modellek letöltése a Poly Havenről, webes méretre csomagolva.
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, textureCompress, meshopt, join, flatten } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';

const TEX = `poly_wool_herringbone dirty_carpet quatrefoil_jacquard_fabric oak_veneer_01 floor_tiles_06 concrete_floor_worn_001 herringbone_parquet worn_concrete_floor worn_plaster_wall fine_grained_wood lacquered_cherry_wood oak_wood_planks green_metal_rust metal_plate_02 brown_leather blue_metal_plate cobblestone_floor_04 long_white_tiles marble_01 bitumen dark_brick_wall corrugated_iron_02`.split(" ").filter(Boolean);
const MOD = `exterior_aircon_unit gamepad ornate_mirror_01 Chandelier_02 painted_wooden_nightstand gallinera_chair CoffeeTable_01 ArmChair_01 GreenChair_01 vintage_cabinet_01 GothicCabinet_01 worn_metal_rack vintage_grandfather_clock_01 wall_clock mantel_clock_01 security_camera_01 industrial_wall_lamp hanging_industrial_lamp cardboard_box_01 book_encyclopedia_set_01 binder_notebook clipboard stationery_supplies magnifying_glass_01 standing_picture_frame_01 tea_set_01 metal_trash_can power_box_01 utility_box_01 wooden_ladder wooden_crate_01 metal_stool_01 wooden_stool_01 dining_chair_02 marble_bust_01 potted_plant_01 vintage_suitcase cassette_player classic_laptop metal_tool_chest vintage_wooden_drawer_01 round_wooden_table_01 wooden_table_02 WoodenTable_01 industrial_storage_cart side_table_01 metal_toolbox vintage_stapler drawer_cabinet Sofa_01 ClassicConsole_01 Ottoman_01 fancy_picture_frame_01 fancy_picture_frame_02 hand_truck side_table_tall_01 filmstrip_projector_8mm folding_wooden_stool Barrel_01 old_drill_press fire_alarm throw_pillows_01 Chandelier_01 Chandelier_03 GothicCommode_01 painted_wooden_bench security_camera_02 potted_plant_02 potted_plant_04 tool_cart steel_frame_shelves_03 small_wooden_table_01 wooden_display_shelves_01 Shelf_01 sofa_02 painted_wooden_shelves street_lamp_01 bench_vice_01 planter_box_01 chinese_cabinet Rockingchair_01 ClassicNightstand_01 vintage_day_bed wooden_crate_02 steel_frame_shelves_02  wooden_bookshelf_worn electric_stove round_wooden_table_02 scandinavian_masonry_heater painted_wooden_cabinet standing_chalkboard_01 `.split(" ").filter(Boolean);
const APRO = `postcard_set_01 drain_cleaner garden_gloves_01 desk_lamp_arm_01 ceramic_vase_01 ceramic_vase_02 antique_ceramic_vase_01 brass_vase_01 jug_01 wine_bottles_01 alarm_clock_01 vintage_oil_lamp vintage_binocular cigarette_case office_notepads vintage_electric_kettle pot_enamel_01 metal_jug wicker_basket_01 wooden_bucket_01 ceramic_pot vintage_lighter vintage_video_camera Camera_01 vintage_microscope lightbulb_01 brass_candleholders wooden_candlestick carved_wooden_elephant horse_statue_01 small_oil_can_01 oil_tin adjustable_wrench cross_pein_hammer screwdriver wooden_bowl_01 wooden_broom dustpan round_spectacles vintage_flashlight metal_jerrycan planter_pot_clay brass_goblets vintage_hand_drill plastic_crate_01 watering_can_metal_01 brass_vase_02 brass_vase_03 lion_head horse_head measuring_tape_01 medical_box plastic_bottle_gallon rubber_boots WetFloorSign_01 modified_thermos digital_wrist_watch chemistry_set all_purpose_cleaner bleach_bottle multi_cleaner_bottle multi_cleaner_5_litre plunger cleaner_tin_01 trashbag wicker_basket_02 standing_picture_frame_02 rubber_duck_toy dutch_ship_medium boombox handsaw_wood pipe_wrench hand_plane_no4 retro_multimeter medical_tape water_manhole_cover pocket_watch painted_wooden_stool wooden_cutting_board wooden_spoon lemon croissant yellow_onion long_life_food brass_pot_01 chess_set plastic_thermos carrot_cake wooden_bowl_02 vintage_telephone_wall_clock industrial_wall_sconce Television_01 vintage_radio_transceiver Drill_01 can_rusted Lantern_01 Megaphone_01 mousetrap spray_paint_bottles ceramic_vase_03 ceramic_vase_04 lubricant_spray russian_food_cans_01`.split(" ").filter(Boolean); // kézbe vehető apróságok: kisebb háló és textúra
const KI = path.resolve('public/assets/ph');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const fej = { 'User-Agent': 'jatek-asset-letolto' };
async function le(url) { for (let i = 0; ; i++) { try { const r = await fetch(url, { headers: fej }); if (!r.ok) throw new Error(r.status + ' ' + url); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 800 * (i + 1))); } } }
const lista = async id => JSON.parse(await le('https://api.polyhaven.com/files/' + id));
await fs.mkdir(KI, { recursive: true });

async function textura(id) {
  if (existsSync(`${KI}/${id}_arm.webp`)) return;
  const f = await lista(id);
  for (const [k, n] of [['Diffuse', 'diff'], ['nor_gl', 'nor'], ['arm', 'arm']]) {
    const t = f[k]?.['1k']; if (!t) { console.log('nincs', id, k); continue; }
    await sharp(await le((t.jpg || t.png).url)).webp({ quality: n === 'nor' ? 88 : 80 }).toFile(`${KI}/${id}_${n}.webp`);
  }
  console.log('textúra', id);
}
async function modell(id) {
  if (existsSync(`${KI}/${id}.glb`)) return;
  const g = (await lista(id)).gltf['1k'].gltf;
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ph-'));
  await fs.writeFile(`${dir}/m.gltf`, await le(g.url));
  for (const [p, v] of Object.entries(g.include)) { const c = path.join(dir, p); if (!c.startsWith(dir)) throw new Error('rossz út'); await fs.mkdir(path.dirname(c), { recursive: true }); await fs.writeFile(c, await le(v.url)); }
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.read(`${dir}/m.gltf`);
  const db = () => doc.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() || 0) / 3, 0);
  const kicsi = APRO.includes(id), elotte = db(), cel = kicsi ? 3000 : 6000;
  const lepes = [dedup(), weld()];
  if (elotte > cel) lepes.push(simplify({ simplifier: MeshoptSimplifier, ratio: cel / elotte, error: 0.004 }));
  lepes.push(prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: kicsi ? [384, 384] : [512, 512], quality: 80 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await doc.transform(...lepes);
  await io.write(`${KI}/${id}.glb`, doc);
  await fs.rm(dir, { recursive: true });
  console.log('modell', id, Math.round(elotte), '->', Math.round(db()), Math.round((await fs.stat(`${KI}/${id}.glb`)).size / 1024) + ' KB');
}
async function sor(a, n, f) { const q = [...a]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const x = q.shift(); try { await f(x); } catch (e) { console.log('HIBA', x, e.message); process.exitCode = 1; } } })); }
await Promise.all([sor(TEX, 2, textura), sor([...MOD, ...APRO], 4, modell)]);
// Falak: a festett vakolat színtelen részletképe (0.5 az átlag), hogy bármely szobaszín ráfesthető legyen; a málló réteg képe: R festék, G kilátszó vakolat, B a vakolat világossága.
const FAL = { vakolat: 'blue_plaster_wall', mallas: 'peeling_painted_wall' };
async function fal(nev, id) {
  if (existsSync(`${KI}/${nev}_nor.webp`)) return; const f = await lista(id), kep = async k => sharp(await le((f[k]['1k'].jpg || f[k]['1k'].png).url)).removeAlpha(), { data: q, info } = await (await kep('Diffuse')).raw().toBuffer({ resolveWithObject: true }), lin = v => (v / 255) ** 2.2, ki = v => Math.round(255 * Math.min(1, v) ** (1 / 2.2)), n = q.length / 3, L = new Float32Array(n), P = new Float32Array(n); let a = 0, b = 0, na = 0, nb = 0;
  for (let i = 0; i < n; i++) { const [r, g, k] = [lin(q[i * 3]), lin(q[i * 3 + 1]), lin(q[i * 3 + 2])]; L[i] = r * 0.3 + g * 0.6 + k * 0.1; P[i] = nev === 'mallas' ? Math.min(1, Math.max(0, (0.42 - (r - g) / (r + 1e-3)) / 0.14)) : 0; if (P[i] < 0.5) { a += L[i]; na++; } else { b += L[i]; nb++; } }
  a /= na; b /= nb || 1; for (let i = 0; i < n; i++) { const v = ki(0.5 * L[i] / a); q[i * 3] = v; q[i * 3 + 1] = nev === 'mallas' ? Math.round(255 * P[i]) : v; q[i * 3 + 2] = nev === 'mallas' ? ki(0.5 * L[i] / b) : v; }
  await sharp(q, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 88 }).toFile(`${KI}/${nev}_diff.webp`); if (nev === 'vakolat') await (await kep('arm')).webp({ quality: 80 }).toFile(`${KI}/${nev}_arm.webp`); await (await kep('nor_gl')).webp({ quality: 90 }).toFile(`${KI}/${nev}_nor.webp`); console.log('fal', nev, 'vakolat aránya', (nb / n).toFixed(3));
}
for (const [n, id] of Object.entries(FAL)) await fal(n, id);
const d = new Date().toISOString().slice(0, 10), CR = 'assets/models/CREDITS.csv';
await fs.mkdir('assets/models', { recursive: true });
const regi = existsSync(CR) ? await fs.readFile(CR, 'utf8') : 'fajlnev,cim,forras,link,licenc,letoltes\n';
const sorok = [...TEX.map(t => [t + '_*.webp', t]), ...Object.entries(FAL).map(([n, id]) => [n + '_*.webp', id]), ...[...MOD, ...APRO].map(t => [t + '.glb', t])].filter(([a]) => !regi.includes('\n' + a + ',')).map(([a, t]) => `${a},${t},Poly Haven,https://polyhaven.com/a/${t},CC0,${d}\n`);
await fs.writeFile(CR, regi.replace(/\n?$/, '\n') + sorok.join(''));
