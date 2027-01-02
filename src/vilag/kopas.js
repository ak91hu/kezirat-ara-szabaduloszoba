// Használati nyomok a modelleken: karcok, lepattant festék, kosz és repedések, tárgyanként más erővel és elhelyezéssel.
import * as THREE from 'three';
import { M, kepTextura } from './anyagok.js';
// [karc, kosz, repedés]. Ami nincs itt, ép marad: óra, kép, tábla, irat, képernyő felirata mindig tisztán látszik.
const FAJTA = [
  [[0.75, 0.55, 0.55], 'wooden_bookshelf_worn SchoolDesk_01 painted_wooden_cabinet painted_wooden_chair_01 painted_wooden_shelves painted_wooden_stool painted_wooden_bench SchoolChair_01 wooden_crate_01 wooden_crate_02 wooden_stool_01 wooden_ladder WoodenTable_01 wooden_table_02 folding_wooden_stool Barrel_01 wooden_bucket_01 wooden_broom'],
  [[0.5, 0.35, 0.3], 'small_wooden_table_01 wooden_display_shelves_01 Shelf_01 chinese_cabinet Rockingchair_01 ClassicNightstand_01 vintage_day_bed vintage_cabinet_01 GothicCabinet_01 GothicCommode_01 dining_chair_02 vintage_wooden_drawer_01 round_wooden_table_01 side_table_01 side_table_tall_01 drawer_cabinet ClassicConsole_01 wooden_bowl_01 carved_wooden_elephant round_wooden_table_02 szek_windsor szek_dio hintaszek_kek wooden_bowl_02'],
  [[0.85, 0.6, 0], 'electric_stove szek_kavehazi nagy_fazek nyeles_labas rezserpenyo vasserpenyo brass_pot_01 worn_metal_rack steel_frame_shelves_02 steel_frame_shelves_03 metal_stool_01 metal_tool_chest metal_toolbox industrial_storage_cart tool_cart hand_truck old_drill_press metal_trash_can power_box_01 utility_box_01 CashRegister_01 vintage_radio_transceiver Drill_01 Lantern_01 Megaphone_01 pipe_wrench adjustable_wrench cross_pein_hammer vintage_hand_drill oil_tin small_oil_can_01 metal_jerrycan watering_can_metal_01 metal_jug pot_enamel_01 vintage_electric_kettle vintage_flashlight filmstrip_projector_8mm vintage_microscope Television_01 boombox vintage_microwave plastic_crate_01'],
  [[0.6, 0.45, 0], 'fotel_fules fotel_dongas fotel_oliva ArmChair_01 GreenChair_01 Sofa_01 sofa_02 Ottoman_01 vintage_suitcase'],
  [[0.3, 0.5, 0.95], 'ceramic_vase_01 ceramic_vase_02 ceramic_vase_03 ceramic_vase_04 antique_ceramic_vase_01 jug_01 ceramic_pot planter_pot_clay agyagfazek tagine pitetal keverotalak marble_bust_01 concrete_cat_statue horse_statue_01 tea_set_01']
];
const TIPUS = new Map(FAJTA.flatMap(([e, l]) => l.split(' ').map(n => [n, e])));
const SZOBA = { nyomda: 1.3, oltozo: 1.3, alagut: 1.45, sotetkamra: 1.2, kezirattar: 1.15, folyoso: 1.1, dolgozoi: 1.1, iroda: 0.75, porta: 0.85, ertekesites: 0.7, grafika: 0.7, teakonyha: 0.9, olvasoszoba: 0.8 };
const vel = x => { const s = Math.sin(x * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const kep = { value: null };
function kopott(a, ero, meret, skala, mag) {
  if (!kep.value) { kep.value = kepTextura('/assets/kep/kopas.webp'); kep.value.anisotropy = 1; kep.value.colorSpace = THREE.NoColorSpace; }
  const k = a.userData.kopas = { ero: new THREE.Vector3(...ero), meret, skala: skala.clone(), tol: new THREE.Vector3(vel(mag), vel(mag + 1), vel(mag + 2)) };
  a.onBeforeCompile = s => {
    Object.assign(s.uniforms, { kopKep: kep, kopEro: { value: k.ero }, kopSk: { value: k.skala.clone().divideScalar(meret) }, kopTol: { value: k.tol } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 kopSk, kopTol; varying vec3 vKopP, vKopN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKopP = position * kopSk + kopTol; vKopN = normal;');
    // Egyetlen mintavétel a felület uralkodó iránya szerint; a deriváltak kézzel mennek át, így az irányváltásnál nincs varrat.
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D kopKep; uniform vec3 kopEro; varying vec3 vKopP, vKopN;')
      .replace('#include <map_fragment>', `#include <map_fragment>
vec3 kN = abs(vKopN), kX = dFdx(vKopP), kY = dFdy(vKopP); vec3 kop = kN.y >= kN.x && kN.y >= kN.z ? textureGrad(kopKep, vKopP.xz, kX.xz, kY.xz).rgb : kN.x >= kN.z ? textureGrad(kopKep, vKopP.zy, kX.zy, kY.zy).rgb : textureGrad(kopKep, vKopP.xy, kX.xy, kY.xy).rgb;
float kLe = smoothstep(0.72, 0.9, kop.b) * kopEro.x;
kop = vec3(kop.r * 0.95, smoothstep(0.06, 0.32, kop.g), smoothstep(0.3, 0.95, 1.0 - kop.b)) * kopEro;
float kVil = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
diffuseColor.rgb = mix(diffuseColor.rgb, kVil > 0.35 ? diffuseColor.rgb * vec3(0.62, 0.52, 0.42) : diffuseColor.rgb * 1.35 + 0.035, 0.75 * kLe);
diffuseColor.rgb *= 1.0 - 0.55 * kop.b * vec3(0.85, 0.95, 1.1);
diffuseColor.rgb = mix(diffuseColor.rgb, kVil > 0.35 ? diffuseColor.rgb * 0.45 : diffuseColor.rgb * 1.5 + 0.13, min(1.0, kop.r));
diffuseColor.rgb *= 1.0 - 0.88 * min(1.0, kop.g);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.25 * kop.b + 0.3 * kop.g + 0.15 * kop.r, 0.0, 1.0);');
  };
  a.customProgramCacheKey = () => 'kopas'; return a;
}
// m: a lehelyezett modell; ero: kézzel megadott [karc, kosz, repedés]
export function koptat(m, nev, szoba, mag, s, ero) {
  const t = ero || TIPUS.get(nev); if (!t) return;
  const h = vel(mag), e = ero ? [...ero] : t.map(v => Math.min(1, v * (0.6 + h * 0.8) * (SZOBA[szoba] || 1))); if (!ero && vel(mag + 5) < 0.4) e[2] = 0;
  const b = m.userData.b.getSize(new THREE.Vector3()).multiplyScalar(s), meret = Math.min(1.1, Math.max(0.28, Math.max(b.x, b.y, b.z) * 1.3)), kesz = new Map(), sk = new THREE.Vector3(); m.updateMatrixWorld(true);
  m.traverse(q => { if (!q.isMesh) return; q.getWorldScale(sk); const cs = a => { if (a.transparent || !a.isMeshStandardMaterial) return a; const k = a.uuid + sk.x.toFixed(5); if (!kesz.has(k)) { const u = a.clone(); u.name = a.name; kesz.set(k, kopott(u, e, meret, sk, mag)); }; return kesz.get(k); }; q.material = Array.isArray(q.material) ? q.material.map(cs) : cs(q.material); });
  m.userData.kopas = e;
}
// A kódból épített bútorok, burkolatok és szaniterek anyagai finomabb kopást kapnak.
export function anyagKopas() {
  const egy = new THREE.Vector3(1, 1, 1);
  for (const [n, e] of Object.entries({ dio: [0.35, 0.25, 0], tolgy: [0.5, 0.35, 0.15], lakk: [0.4, 0.25, 0], kapufa: [0.55, 0.45, 0.2], bor: [0.6, 0.4, 0], kopfem: [0.6, 0.45, 0], kekfem: [0.4, 0.45, 0], zoldfem: [0.3, 0.4, 0], feketefem: [0.3, 0.2, 0], porcelan: [0.12, 0.12, 0.55] })) kopott(M[n], e, 0.9, egy, n.length * 3.7);
}
