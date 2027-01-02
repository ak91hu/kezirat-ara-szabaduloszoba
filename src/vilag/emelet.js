// A II. emelet hátsó szárnya: folyosó, a lépcső mellett grafika és értékesítés, a folyosó túlsó végén a női és a férfi mosdó. Semmi nem kell belőle a megoldáshoz.
import { jatekgep } from './jatekgep.js';
import * as THREE from 'three';
import { M, kepTextura, szines } from './anyagok.js';
import { dobozGeo } from './epit.js';
import { bankarlampa, fiokos, keret, kiir, konyvkupac, konyvsor, kuka, lapok, tabla, targy } from './butor.js';
import { BETU } from './irat.js';
import { boritok } from './boritok.js';
import { iroasztal, pacol, talalo } from './irodabutor.js';
import { laza } from './fizika.js';
import { alu, billentyuzet, kijelzo, monitor, sotet } from './korszeru.js';
import { betettarto, felirat, fulkek, mosdo, nez, panel, vizeldefal, szappan, szarito, tisztasagiVodor, torlo, tukor, wc, wckefe } from './szaniter.js';
export { felirat, nez, panel };
const PI = Math.PI;
const NYILAS = { emelet: () => [{ f: 'd', k: 5.4, w: 1.05, a: 0, t: 2.15 }, ...[-3.55, -1.0, 2.6, 7.4].map(k => ({ f: 'e', k, w: 0.9, a: 0, t: 2.1 })), { f: 'n', k: -1.4, w: 0.9, a: 0, t: 2.1 }] };
export function emeletSzobak(uj) { uj('emelet', -4.2, 8.6, -2.6, -0.2, 8, 3.1); uj('ertekesites', 0.8, 4.7, -7.6, -2.8, 8, 3.1); uj('grafika', 4.9, 8.6, -7.6, -2.8, 8, 3.1); uj('noimosdo', -4.2, -1.9, -9.2, -2.8, 8, 2.8); uj('ferfimosdo', -1.7, 0.6, -11, -2.8, 8, 2.8); }
export function emelet(e, ablak, ajto, festmeny) {
  const { emelet: f, ertekesites: er, grafika: gr, noimosdo: no, ferfimosdo: fe } = e.sz, ny = (k, w = 0.9, t = 2.1) => ({ f: 'd', k, w, a: 0, t }), T = 'z';
  // ---------- folyosó
  f.hej(M.parketta, M.falbezs, M.plafon, NYILAS.emelet(), { lambéria: M.dio, parkany: 1 });
  { const s = f; for (const x of [-2.6, 1.6, 6.2]) panel(s, x, -1.4, 9, { szin: 0xffe0b4 }); s.doboz(M.jacquard, 11.2, 0.012, 1.15, 2.2, 0, -1.4, { r: 0.004 });
    talalo(s, 0.8, -2.33, 0);
    laza(s, 'brass_vase_01', -0.15, 0.68, -2.3, { nev: 'Rézváza', anyag: 'fem', mag: 0.3, tomeg: 0.8 }); konyvkupac(s, 0.45, 0.68, -2.3, 5); s.modell('horse_statue_01', 0.9, 0.68, -2.32, 0.5, { mag: 0.26 }); s.modell('potted_plant_04', 1.86, 0.68, -2.3, 0, { mag: 0.32 }); s.modell('standing_picture_frame_02', 1.35, 0.68, -2.32, 0.15);
    for (const x of [1.3, 2.05]) s.modell('dining_chair_02', x, 0, -0.62, PI, { u: 1 }); s.modell('side_table_01', 2.75, 0, -0.52, 0, { mag: 0.55, u: 1 }); lapok(s, 2.75, 0.55, -0.52, 3, 0.02); s.modell('potted_plant_01', 8.2, 0, -2.1, 0.4, { mag: 1.2, u: 1 });
    festmeny(s, 'holdkelte', 0.95, -2.3, 1.75, -0.215, PI); festmeny(s, 'okt_szel', 1.1, 0.2, 1.8, -0.215, PI); festmeny(s, 'majalis', 1.0, 0.8, 1.75, -2.585, 0); festmeny(s, 'erdo_melye', 0.6, 8.585, 1.7, -1.1, -PI / 2);
    felirat(s, 'II. emelet', 6.35, 1.62, -0.2, PI, { w: 0.4 }); felirat(s, 'Mosdók →', 4.5, 1.62, -0.2, PI, { w: 0.4 }); s.modell('takaritokocsi', -3.2, 0, -0.52, 0, { u: 1 });
  }
  ajto(e, 'emelet', 'lepcso', 'emelet', T, 5.4, -0.1, 8, 1.05, 2.15, 'fa', { ir: -1, felirat: 'Irodák, mosdók' });
  for (const [id, k, nev] of [['ertekesites', 2.6, 'Értékesítés'], ['grafika', 7.4, 'Grafika'], ['noimosdo', -3.55, 'Női mosdó'], ['ferfimosdo', -1.0, 'Férfi mosdó']]) ajto(e, id, 'emelet', id, T, k, -2.7, 8, 0.9, 2.1, 'fa', { ...({ noimosdo: { jel: 'lany' }, ferfimosdo: { jel: 'fiu' } }[id] || { felirat: nev }), nev, ir: -1 });

  // ---------- értékesítés
  er.hej(M.parketta, szines(M.falfeher, 0xb7ab95), M.plafon, [ny(2.6), { f: 'e', k: 2.75, w: 1.5, a: 0.9, t: 2.6 }], { parkany: 1 }); ablak(er, 'e', 2.75, 1.5, 0.9, 2.6, { utca: 'udvar' });
  { const s = er; panel(s, 2.75, -5.2, 44, { arny: 1 });
    for (const [x, q, kep] of [[1.3, 1, 0], [4.2, -1, 1]]) { iroasztal(s, x, -5.55, q * PI / 2); s.modell(q > 0 ? 'szek_windsor' : 'szek_dio', x + q * 0.82, 0, -5.55, -q * PI / 2, { u: 1 }); monitor(s, x - q * 0.2, 0.76, -5.55, q * PI / 2, kepernyo(kep)); billentyuzet(s, x + q * 0.2, 0.76, -5.55, q * PI / 2); }
    s.modell('stationery_supplies', 1.25, 0.76, -6.2, 0.6, { mag: 0.14 }); laza(s, 'rubber_duck_toy', 1.2, 0.76, -5.02, { nev: 'Gumikacsa', anyag: 'puha', s: 0.32, ry: 1.9, tomeg: 0.05 }); konyvkupac(s, 4.25, 0.76, -6.2, 5); konyvkupac(s, 4.28, 0.76, -4.85, 3); csesze(s, 1.55, 0.76, -6.1); csesze(s, 3.95, 0.76, -4.95, 2); s.modell('clipboard', 1.4, 0.76, -4.86, 1.3); s.modell('book_encyclopedia_set_01', 4.48, 1.137, -7.26, PI); laza(s, 'wooden_bowl_01', 3.75, 1.118, -7.23, { nev: 'Fatál', anyag: 'fa', tomeg: 0.4 }); s.modell('binder_notebook', 4.38, 1.757, -7.26, 0, { s: 0.6 });
    pacol(s.modell('wooden_display_shelves_01', 1.01, 0, -3.62, 0, { u: 1 })); for (const y of [0.052, 0.416, 0.792, 1.164]) for (const [a, c] of [[-0.48, -0.2], [-0.15, 0.15], [0.2, 0.48]]) if (y < 1 || a) konyvsor(s, a, c - s.rnd() * 0.08, y, 0, PI / 2, [1, -3.62]); s.modell('marble_bust_01', 1.01, 1.54, -3.62, PI / 2, { mag: 0.36 });
    pacol(s.modell('drawer_cabinet', 4.115, 0, -7.25, 0, { u: 1 })); s.modell('cardboard_box_01', 3.95, 1.757, -7.25, 0.05, { mag: 0.3 }); s.modell('potted_plant_02', 1.3, 0, -7.08, 0.3, { mag: 0.95, u: 1 }); kuka(s, 4.35, -4.25, 0.5, 0.38, { u: 0.3 }); s.modell('wall_clock', 3.9, 2.0, -2.83, PI, { mag: 0.34 });
    for (const [x, z, r, m] of [[4.38, -3.2, 0.1, 0.32], [3.95, -3.15, -0.12, 0.28]]) s.modell('cardboard_box_01', x, 0, z, r, { mag: m, u: 1 });
    tabla(s, 1.15, 0.8, 0.8, 1.72, -5.55, PI / 2, terv, { rough: 0.35 }); keret(s, 0.42, 0.6, 4.7, 1.72, -5.0, -PI / 2, BOR()[0]); keret(s, 0.42, 0.6, 4.7, 1.72, -5.75, -PI / 2, BOR()[1]);
  }
  // ---------- grafika
  gr.hej(M.parketta, szines(M.falzold, 0x8a9489), M.plafon, [ny(7.4), { f: 'e', k: 6.75, w: 1.5, a: 0.9, t: 2.6 }], { parkany: 1 }); ablak(gr, 'e', 6.75, 1.5, 0.9, 2.6, { utca: 'udvar' });
  { const s = gr; panel(s, 6.75, -5.2, 44, { arny: 1 });
    s.modell('sofa_02', 5.36, 0, -4.35, PI / 2, { u: 1 }); s.modell('CoffeeTable_01', 6.36, 0, -4.35, PI / 2, { s: 0.82, u: 1 }); konyvkupac(s, 6.3, 0.43, -4.62, 4); csesze(s, 6.5, 0.43, -4.05, 2); laza(s, 'throw_pillows_01', 5.36, 0.41, -4.8, { res: (n, p) => /pillow01/.test(n + ' ' + p), nev: 'Párna', anyag: 'puha', s: 0.7 });
    iroasztal(s, 8.1, -5.55, -PI / 2); s.modell('szek_dio', 7.25, 0, -5.55, PI / 2, { u: 1 }); { const k = kepernyo(2); monitor(s, 8.3, 0.76, -5.7, -PI / 2, k, { w: 0.62, h: 0.36 }); jatekgep(s, k, [7.98, s.y + 0.775, -5.2], -PI / 2 + 0.3); } billentyuzet(s, 7.9, 0.76, -5.7, -PI / 2); s.modell('desk_lamp_arm_01', 8.3, 0.76, -4.96, -PI / 2, { mag: 0.58 }); s.lampa(8.1, 1.16, -4.96, 0xffdcae, 3, 4); s.modell('stationery_supplies', 8.2, 0.76, -6.3, 2, { mag: 0.14 });
    lapok(s, 7.95, 0.76, -5.0, 3, 0.02); laza(s, 'magnifying_glass_01', 7.86, 0.76, -6.2, { nev: 'Nagyító', anyag: 'fem', rx: -PI / 2, ry: 0.6, tomeg: 0.2 }); fiokos(s, 'rajz', 5.62, 0, -7.26, 1.15, 0.86, 0.62, 7, 0, M.dio); lapok(s, 5.5, 0.86, -7.17, 5, 0.03); s.modell('vintage_microscope', 5.2, 0.86, -7.3, 0.4); for (let i = 0; i < 4; i++) s.henger(M.papirfeher, 0.028, 0.028, 0.5, 5.92, 0.612 + 0.028 - 0.0005 + (i === 3 ? 0.049 : 0), -7.36 + (i === 3 ? 0.057 : i * 0.057), { rz: PI / 2 }); s.modell('Shelf_01', 5.72, 0, -2.822, PI, { u: 1 }); [0.383, 0.665, 0.945, 1.225, 1.51].forEach((y, i) => konyvsor(s, 5.3, i % 2 ? 5.95 : 6.15, y, -2.95, 0, null, 0.24));
    s.modell('painted_wooden_shelves', 8.578, 0, -3.72, -PI / 2, { u: 1 }); konyvsor(s, -0.2, 0.2, 0.465, 0, PI / 2, [8.42, -3.72], 0.24); s.modell('dutch_ship_medium', 8.4, 0.742, -3.72, PI / 2, { mag: 0.4 }); kuka(s, 7.75, -6.75, 0.2, 0.38, { u: 0.3 });
    keret(s, 0.42, 0.6, 4.9, 1.75, -3.75, PI / 2, BOR()[2]); keret(s, 0.42, 0.6, 4.9, 1.75, -4.4, PI / 2, BOR()[3]); keret(s, 0.42, 0.6, 4.9, 1.75, -5.05, PI / 2, BOR()[4]);
    ['konyvpres', 'fenykepezo'].forEach((n, i) => keret(s, 0.5, 0.467, 8.6, 1.8, -5.25 - i * 0.66, -PI / 2, kepTextura(`/assets/kep/gyujtemeny/${n}.webp`), M.feketefem));
  }
  // ---------- mosdók
  const kozos = (s, k, lz) => { s.hej(szines(M.kockako, 0xc9c4b8), M.csempe, M.plafon, [ny(k)], { labanyag: M.szurke, lab: 0.08 }); lz.forEach((z, i) => panel(s, s.x0 + 0.75, z, [11, 9, 9][i], { szin: 0xeef2ee, arny: i ? 0 : 1 })); const rz = s.z0 + 1; s.doboz(alu(), 0.34, 0.012, 0.34, s.x1 - 0.65, s.h - 0.012, rz, { r: 0.003 }); for (let i = 0; i < 7; i++) s.doboz(sotet(), 0.27, 0.004, 0.018, s.x1 - 0.65, s.h - 0.0155, rz - 0.12 + i * 0.04, { r: 0.001 }); s.henger(alu(), 0.06, 0.06, 0.004, s.x0 + 0.7, 0, -4.9); };
  kozos(no, -3.55, [-4.2, -7.4]); kozos(fe, -1, [-4.2, -7.0, -9.8]);
  { const s = no, W = -PI / 2, B = PI / 2; fulkek(s, -1.9, 1.35, -9.2, 4, 0.92, M.lakk, [0, 1, 1, 0]); for (let i = 0; i < 4; i++) { const z = -9.2 + (i + 0.5) * 0.92; wc(s, -1.903, z, W, i !== 1, 1); wckefe(s, -2.02, z + 0.36); tisztasagiVodor(s, -2.18, z - 0.32, W); }
    mosdo(s, -1.903, -4.6, W); mosdo(s, -1.903, -3.9, W); tukor(s, 1.3, -1.9, -4.25, W); szappan(s, -1.9, 1.02, -4.25, W); torlo(s, -4.2, 1.35, -5.0, B); szarito(s, -2.45, 1.25, -2.8, PI); kuka(s, -3.98, -5.0, 0.3, 0.42, { u: 0.3 }); betettarto(s, -4.2, 1.3, -4.45, B);
    s.modell('wicker_basket_02', -3.88, 0, -8.66, B, { mag: 0.36, u: 1 }); s.modell('painted_wooden_stool', -3.95, 0, -7.35, 0.2, { u: 1 }); for (const [n, x, z, nev] of [['all_purpose_cleaner', -3.98, -7.43, 'Tisztítóspray'], ['multi_cleaner_bottle', -3.88, -7.3, 'Tisztítószer'], ['cleaner_tin_01', -4.01, -7.27, 'Súrolópor']]) laza(s, n, x, 0.58, z, { nev, anyag: 'puha', ry: 1.3, tomeg: 0.6 }); laza(s, 'plunger', -3.98, 0, -8.2, { nev: 'Pumpa', anyag: 'puha', tomeg: 0.4 }); laza(s, 'bleach_bottle', -4, 0, -7.85, { nev: 'Fehérítő', anyag: 'puha', ry: 1.4, tomeg: 0.8 }); s.modell('felmosovodor', -2.31, 0, -5.24, 0, { u: 1 }); laza(s, 'WetFloorSign_01', -2.3, 0, -3.2, { nev: 'Csúszásveszély tábla', anyag: 'fa', ry: 0.3, tomeg: 0.9 }); felirat(s, 'Kérjük, a csapot zárja el!', -1.9, 2.1, -4.25, W, { w: 0.6, h: 0.1, meret: 60 });
  }
  { const s = fe, W = -PI / 2, B = PI / 2; fulkek(s, 0.6, 1.35, -11, 2, 0.95, M.lakk, [1, 0]); for (let i = 0; i < 2; i++) { const z = -11 + (i + 0.5) * 0.95; wc(s, 0.597, z, W, i === 1, 1); wckefe(s, 0.48, z + 0.37); } vizeldefal(s, 0.597, -6.56, W, 5);
    for (const z of [-6.9, -6.2, -5.5]) mosdo(s, -1.697, z, B); tukor(s, 2.0, -1.7, -6.2, B); for (const z of [-6.55, -5.85]) szappan(s, -1.7, 1.02, z, B); szarito(s, -1.7, 1.25, -4.75, B); torlo(s, -1.7, 1.35, -7.65, B); kuka(s, -1.48, -7.65, 0.3, 0.42, { u: 0.3 });
    laza(s, 'multi_cleaner_5_litre', -1.48, 0, -8.4, { nev: 'Tisztítószeres kanna', anyag: 'puha', tomeg: 2 }); felirat(s, 'Kérjük, öblítsen!', 0.6, 1.62, -6.2, W, { w: 0.4, h: 0.13, meret: 64 });
  }
}
let bor; const BOR = () => bor ||= boritok(5).map(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const csesze = (s, x, y, z, k = 1) => laza(s, 'tea_set_01', x, y, z, { res: (n, p) => new RegExp('cup_small_0' + k).test(n + ' ' + p), nev: 'Csésze', anyag: 'keramia', torik: 2.6, ry: s.rnd() * 6 });
// Képernyők: péntek este mindenki bekapcsolva hagyta.
const kepernyo = i => kijelzo(1024, 600, (q, W, H) => {
  q.fillStyle = ['#e9ecef', '#f2efe8', '#2a2c30'][i]; q.fillRect(0, 0, W, H); q.textAlign = 'left';
  if (i === 0) { q.fillStyle = '#1f5c44'; q.fillRect(0, 0, W, 46); q.fillStyle = '#fff'; q.font = `26px ${BETU.ui}`; q.fillText('Könyvhét – rendelések.xlsx', 18, 32); q.font = `20px ${BETU.ui}`; ['Bolt', 'Kötet', 'Darab', 'Állapot'].forEach((t, k) => { q.fillStyle = '#334'; q.fillText(t, 30 + k * 250, 84); }); [['Margó Könyvesbolt', 'Vaskor', '40', 'elküldve'], ['Sarki Antikvárium', 'Dunai mesék', '12', 'elküldve'], ['Lapozó', 'Télikert', '60', 'vár'], ['Kisvárosi Könyves', 'Kávé után', '25', 'elküldve'], ['Vasúti Hírlap', 'Az utolsó villamos', '80', 'vár'], ['Egyetemi Jegyzetbolt', 'Vaskor', '15', 'elküldve']].forEach((r, y) => { if (y % 2) { q.fillStyle = '#dfe5e2'; q.fillRect(0, 104 + y * 62, W, 62); } r.forEach((t, k) => { q.fillStyle = t === 'vár' ? '#a4401f' : '#222'; q.fillText(t, 30 + k * 250, 142 + y * 62); }); }); }
  if (i === 1) { q.fillStyle = '#3c2a1c'; q.font = `38px ${BETU.konyv}`; q.fillText('Őrszó Könyvkiadó – őszi katalógus', 40, 74); ['#23353b', '#d8b04c', '#7a221b', '#4b2a1e', '#1c2b22'].forEach((c, k) => { q.fillStyle = c; q.fillRect(44 + k * 192, 130, 160, 230); q.fillStyle = '#e9dcc0'; q.fillRect(70 + k * 192, 290, 108, 8); q.fillRect(84 + k * 192, 310, 80, 6); q.fillStyle = '#3c2a1c'; q.fillRect(44 + k * 192, 384, 140, 9); q.fillRect(44 + k * 192, 406, 104, 7); }); q.fillStyle = '#7a221b'; q.fillRect(44, 480, 230, 56); q.fillStyle = '#fff'; q.font = `24px ${BETU.ui}`; q.fillText('Megrendelem', 84, 516); }
  if (i === 2) { q.fillStyle = '#3a3d42'; q.fillRect(0, 0, 70, H); q.fillRect(W - 210, 0, 210, H); q.fillStyle = '#1c2b22'; q.fillRect(290, 50, 340, 490); q.fillStyle = q.strokeStyle = '#bfd0a8'; q.lineWidth = 4; for (let k = 0; k < 7; k++) { q.beginPath(); q.moveTo(460, 350); q.quadraticCurveTo(330 + k * 42, 250, 330 + k * 43, 110 + Math.abs(k - 3) * 26); q.stroke(); } q.textAlign = 'center'; q.font = `700 44px ${BETU.konyv}`; q.fillText('Télikert', 460, 420); q.textAlign = 'left'; q.font = `18px ${BETU.ui}`; q.fillStyle = '#c8cbd0'; ['Szöveg', 'Levelek', 'Szár', 'Háttér'].forEach((t, k) => q.fillText(t, W - 190, 50 + k * 40)); ['#1c2b22', '#bfd0a8', '#7a8f63', '#e6ddc8'].forEach((c, k) => { q.fillStyle = c; q.fillRect(W - 190 + k * 44, 260, 36, 36); }); }
}, 0.85);
// Éves terv a falon
function terv(q, W, H) { q.fillStyle = '#f3f1ea'; q.fillRect(0, 0, W, H); q.fillStyle = '#262018'; q.textAlign = 'center'; q.font = `700 ${H * 0.075}px ${BETU.konyv}`; q.fillText('Megjelenési terv, 2026', W / 2, H * 0.1); const h = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'], cw = W * 0.94 / 6, ch = H * 0.4; q.lineWidth = 2; q.strokeStyle = '#8c8676'; h.forEach((t, i) => { const x = W * 0.03 + i % 6 * cw, y = H * 0.15 + (i / 6 | 0) * ch; q.strokeRect(x, y, cw, ch); q.font = `600 ${H * 0.045}px ${BETU.konyv}`; q.fillStyle = '#262018'; q.fillText(t, x + cw / 2, y + H * 0.06); }); [[1, 'Vaskor', '#d9a89f'], [3, 'Dunai\nmesék', '#e4cf8d'], [5, 'Könyvhét', '#b9cdb2'], [8, 'Kávé\nután', '#cdb39b'], [10, 'Télikert', '#a9bfb0'], [11, 'Leltár', '#c9c4b8']].forEach(([i, t, c]) => { const x = W * 0.03 + i % 6 * cw, y = H * 0.15 + (i / 6 | 0) * ch; q.fillStyle = c; q.fillRect(x + cw * 0.08, y + ch * 0.27, cw * 0.84, ch * 0.5); q.fillStyle = '#262018'; q.font = `${H * 0.052}px ${BETU.levente}`; t.split('\n').forEach((l, k, a) => q.fillText(l, x + cw / 2, y + ch * (0.55 + (k - (a.length - 1) / 2) * 0.17))); }); }
