// Térhatású zajok felvételből (ami nem töltődött be, azt a gép állítja elő); a beszéd kész hangfájlból szól, ha van.
import { letoltve } from './hiba.js';
import { A, kesobbi } from './allapot.js';
import { hangKulcs } from './hangkulcs.js';
import { NESZEK, SZOMSZED } from '../../content/neszek.js';
let elemzo; const hullam = new Uint8Array(256);
// A beszédhang pillanatnyi ereje, 0–1: ehhez mozog a beszélő szája.
export function beszedEro() { if (!elemzo) return 0; elemzo.getByteTimeDomainData(hullam); let o = 0; for (const x of hullam) o += (x - 128) ** 2; const g = beszedSin.gain.value || 1; return Math.min(1, Math.sqrt(o / 256) / 128 / g * 7); }
let ctx, fo, zajSin, beszedSin, zeneSin, visszhang, zajP;
const kesz = () => ctx && ctx.state === 'running';
export const hangCtx = () => ctx;
export function indit() {
  if (ctx) { ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const korlat = ctx.createDynamicsCompressor(); korlat.threshold.value = -3; korlat.knee.value = 0; korlat.ratio.value = 20; korlat.attack.value = 0.002; korlat.release.value = 0.2; korlat.connect(ctx.destination); fo = ctx.createDynamicsCompressor(); fo.threshold.value = -14; fo.connect(korlat);
  zajSin = ctx.createGain(); zajSin.connect(fo); beszedSin = ctx.createGain(); beszedSin.connect(korlat); elemzo = ctx.createAnalyser(); elemzo.fftSize = 512; beszedSin.connect(elemzo); zeneSin = ctx.createGain(); zeneSin.connect(korlat);
  visszhang = ctx.createConvolver(); const vg = ctx.createGain(); vg.gain.value = 0.35; visszhang.connect(vg).connect(zajSin);
  const n = ctx.sampleRate * 2; zajP = ctx.createBuffer(1, n, ctx.sampleRate); const d = zajP.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  terem('kozepes'); hangero(); mintakBe();
}
// Háttérbe tett lapon a ház is elhallgat.
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
// A csúszka négyzetesen hat, így a teljes útján egyenletesnek hallatszik.
export function hangero() { if (!ctx) return; const b = A.beall; const n = x => x * x, h = n(b.hang); zajSin.gain.value = h * n(b.zaj) * 1.6; beszedSin.gain.value = h * n(b.beszed) * 1.5; zeneSin.gain.setTargetAtTime(h * n(b.zene ?? 0.7) * 1.8, ctx.currentTime, 0.08); }
export function terem(t) {
  if (!ctx) return;
  const [s, h] = { szaraz: [0.12, 6], kozepes: [0.7, 3], visszhangos: [1.9, 2.2] }[t] || [0.7, 3];
  const n = ctx.sampleRate * s | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** h; }
  visszhang.buffer = b;
}
export function fulHelye(p, i) {
  if (!ctx) return; const l = ctx.listener;
  if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = i.x; l.forwardY.value = i.y; l.forwardZ.value = i.z; }
  else { l.setPosition(p.x, p.y, p.z); l.setOrientation(i.x, i.y, i.z, 0, 1, 0); }
}
// ref: ennyi méterig teljes erejű; tompa: falon át hallatszik, a magas hangok elvesznek.
function ki(hely, ero = 1, { ref = 1.4, tompa = 0 } = {}) {
  const be = ctx.createGain(); be.gain.value = ero; let g = be; if (tompa) { g = ctx.createBiquadFilter(); g.type = 'lowpass'; g.frequency.value = tompa; g.Q.value = 0.4; be.connect(g); }
  if (hely) { const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.3; p.positionX.value = hely[0]; p.positionY.value = hely[1]; p.positionZ.value = hely[2]; g.connect(p); p.connect(zajSin); p.connect(visszhang); }
  else { g.connect(zajSin); }
  return be;
}
const hang = (o, f, t, h, e, tip = 'sine', f2) => { const a = ctx.createOscillator(), g = ctx.createGain(); a.type = tip; a.frequency.setValueAtTime(f, t); if (f2) a.frequency.exponentialRampToValueAtTime(f2, t + h); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(e, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + h); a.connect(g).connect(o); a.start(t); a.stop(t + h + 0.05); };
const suhog = (o, t, h, e, f, q = 1, f2, tip = 'bandpass') => { const s = ctx.createBufferSource(); s.buffer = zajP; s.loop = true; const b = ctx.createBiquadFilter(); b.type = tip; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + h); b.Q.value = q; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(e, t + Math.min(0.02, h / 4)); g.gain.exponentialRampToValueAtTime(0.0008, t + h); s.connect(b).connect(g).connect(o); s.start(t, Math.random()); s.stop(t + h + 0.05); };
const Z = {
  kattan: [null, (o, t) => { suhog(o, t, 0.03, 0.5, 3200, 2); hang(o, 1400, t, 0.03, 0.12, 'square'); }],
  retesz: ['[kattan a zár]', (o, t) => { suhog(o, t, 0.05, 0.7, 1800, 2); hang(o, 240, t + 0.04, 0.12, 0.4); suhog(o, t + 0.09, 0.05, 0.5, 2600, 3); }],
  nyilik: ['[elfordul a zár]', (o, t) => { for (const k of [0, 0.22]) { suhog(o, t + k, 0.05, 0.9, 1900, 2); hang(o, 250, t + k + 0.03, 0.1, 0.5); } }],
  kilincs: [null, (o, t) => suhog(o, t, 0.06, 0.7, 1500, 2)],
  csippan: ['[a kártyaolvasó csippan]', (o, t) => { hang(o, 1760, t, 0.16, 0.25); suhog(o, t + 0.25, 0.05, 0.8, 1700, 2); }],
  tilt: ['[a kártyaolvasó elutasít]', (o, t) => { for (const k of [0, 0.2]) hang(o, 310, t + k, 0.13, 0.3, 'square'); }],
  villa: [null, (o, t) => { suhog(o, t, 0.05, 0.8, 1500, 2); hang(o, 190, t + 0.03, 0.1, 0.4); }],
  szefajto: ['[nyílik a széf]', (o, t) => { hang(o, 110, t, 0.3, 0.7); suhog(o, t, 0.08, 0.7, 1300, 2); }],
  papir: [null, (o, t) => { for (let i = 0; i < 4; i++) suhog(o, t + i * 0.045 + Math.random() * 0.02, 0.09, 0.22, 3500 + Math.random() * 2500, 0.8); }],
  rez: ['[sárgaréz csendül a betonon]', (o, t) => { for (const [f, h] of [[2110, 1.1], [3370, 0.8], [5230, 0.5], [820, 0.25]]) hang(o, f, t, h, 0.12); hang(o, 2110, t + 0.16, 0.6, 0.06); suhog(o, t, 0.05, 0.5, 2500); }],
  csuszik: ['[fém csúszik a kövön]', (o, t) => { suhog(o, t, 0.5, 0.35, 2400, 4, 1500); hang(o, 1900, t + 0.45, 0.5, 0.1); }],
  lepes_ko: [null, (o, t) => { suhog(o, t, 0.06, 0.24, 700 + Math.random() * 300, 1.2); hang(o, 95, t, 0.07, 0.24); suhog(o, t + 0.07, 0.05, 0.07, 2600); }],
  lepes_fa: [null, (o, t) => { hang(o, 130 + Math.random() * 25, t, 0.1, 0.3); suhog(o, t, 0.05, 0.13, 500); if (Math.random() < 0.08) hang(o, 420, t + 0.05, 0.22, 0.025, 'sawtooth', 340); }],
  lepes_beton: [null, (o, t) => { suhog(o, t, 0.08, 0.26, 420 + Math.random() * 160, 1); hang(o, 75, t, 0.08, 0.2); }],
  ajto: [null, (o, t) => { hang(o, 260, t, 0.5, 0.03, 'sawtooth', 190); suhog(o, t, 0.05, 0.4, 1500, 2); }],
  ajto_csuk: [null, (o, t) => { hang(o, 85, t, 0.22, 0.6); suhog(o, t, 0.08, 0.5, 700); }],
  oblit: ['[lezúdul a víz]', (o, t) => { suhog(o, t, 3, 0.5, 900, 0.8, 400); }],
  vizcsap: ['[folyik a csap]', (o, t) => { suhog(o, t, 2, 0.25, 2600, 0.7); }],
  futty: ['[valaki fütyörészik]', (o, t) => { [1175, 1480, 1760, 1568, 1319, 1175].forEach((f, i) => hang(o, f, t + i * 0.42, 0.45, 0.06)); }],
  kezszarito: ['[zúg a kézszárító]', (o, t) => { suhog(o, t, 3, 0.4, 1200, 0.6); }],
  fiok: [null, (o, t) => { suhog(o, t, 0.28, 0.22, 600, 1.5, 900); hang(o, 160, t + 0.27, 0.07, 0.25); }],
  cso: ['[zúg a csőposta]', (o, t) => { suhog(o, t, 1.3, 0.5, 300, 2, 1900); hang(o, 180, t + 1.25, 0.15, 0.5); }],
  kikop: ['[a cső visszaköpi a hüvelyt]', (o, t) => { suhog(o, t, 0.5, 0.5, 1700, 2, 260); hang(o, 120, t + 0.45, 0.2, 0.7); hang(o, 1700, t + 0.46, 0.2, 0.08); }],
  csorges: ['[csörög a házi telefon]', (o, t) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 22; i++) { const u = t + r * 1.6 + i * 0.042; hang(o, i % 2 ? 1180 : 1420, u, 0.12, 0.14); hang(o, i % 2 ? 2950 : 3400, u, 0.07, 0.05); } }],
  harang: ['[harangszó, távolról]', (o, t) => { for (let i = 0; i < 4; i++) for (const [f, h, e] of [[196, 3.4, 0.2], [392, 2.6, 0.14], [466, 2, 0.1], [588, 1.6, 0.08], [784, 1.1, 0.05]]) hang(o, f, t + i * 1.9, h, e); }],
  szirena: ['[sziréna, tompán]', (o, t) => { for (let i = 0; i < 4; i++) hang(o, 520, t + i * 0.9, 0.85, 0.12, 'triangle', 780); }],
  pres: ['[lecsap a nyomógép]', (o, t) => { suhog(o, t, 0.5, 0.18, 400, 2); hang(o, 60, t + 0.45, 0.4, 0.9); suhog(o, t + 0.45, 0.12, 0.7, 1100); suhog(o, t + 0.9, 0.35, 0.16, 700, 3); }],
  nyomdagep: ['[nyomdagép ütemes zaja]', (o, t) => { for (let i = 0; i < 6; i++) { hang(o, 70, t + i * 0.55, 0.2, 0.5); suhog(o, t + i * 0.55, 0.1, 0.3, 900); suhog(o, t + i * 0.55 + 0.27, 0.14, 0.18, 2200, 2); } }],
  leporello: ['[a régi vezérlő kattogva nyomtat]', (o, t) => { for (let s = 0; s < 8; s++) for (let i = 0; i < 9; i++) suhog(o, t + s * 0.3 + i * 0.024, 0.018, 0.28, 2800 + (i % 3) * 500, 3); }],
  tarcsa: [null, (o, t) => suhog(o, t, 0.02, 0.35, 4200, 4)],
  rugo: ['[a zár visszapattan]', (o, t) => { hang(o, 320, t, 0.4, 0.2, 'triangle', 900); suhog(o, t + 0.02, 0.06, 0.4, 2400); }],
  szalag: ['[a szalagos magnó elindul]', (o, t) => { suhog(o, t, 0.05, 0.5, 1600, 2); suhog(o, t + 0.05, 1.4, 0.07, 5200, 0.7); }],
  belyegzo: [null, (o, t) => { hang(o, 110, t, 0.12, 0.8); suhog(o, t, 0.05, 0.5, 900); }],
  ceruza: [null, (o, t) => suhog(o, t, 0.28, 0.16, 3000, 1.4)],
  kreta: ['[kréta csikordul valahol]', (o, t) => { for (let i = 0; i < 4; i++) suhog(o, t + i * 0.22, 0.16, 0.16, 3600, 5); }],
  sip: ['[sípol az igazgatói nyomtató]', (o, t) => { for (let i = 0; i < 3; i++) hang(o, 1046, t + i * 0.35, 0.2, 0.16, 'square'); }],
  uzenet: ['[üzenet érkezett]', (o, t) => { hang(o, 880, t, 0.14, 0.12); hang(o, 1174, t + 0.12, 0.25, 0.12); }],
  zuzda: ['[beindul a zúzda]', (o, t) => { suhog(o, t, 3.5, 0.5, 180, 1); hang(o, 48, t, 3.5, 0.5, 'sawtooth', 62); for (let i = 0; i < 9; i++) suhog(o, t + 0.5 + i * 0.32, 0.12, 0.3, 1400, 2); }],
  lift: ['[nyikorog a teherlift]', (o, t) => { hang(o, 62, t, 2.6, 0.4, 'sawtooth', 70); hang(o, 410, t + 0.4, 0.8, 0.03, 'sawtooth', 330); }],
  sutog: [null, (o, t) => suhog(o, t, 0.5, 0.12, 5200, 0.6)],
  gumi: [null, (o, t) => { suhog(o, t, 0.6, 0.2, 900, 1.6, 600); }],
  lamp: [null, (o, t) => { suhog(o, t, 0.02, 0.5, 2600, 2); hang(o, 100, t, 0.4, 0.05, 'sawtooth'); }],
  bongas: ['[búg a vonal]', (o, t) => hang(o, 425, t, 2.5, 0.12)],
  gomb: [null, (o, t) => { hang(o, 770, t, 0.1, 0.1); hang(o, 1336, t, 0.1, 0.1); }],
  lepes_csempe: [null, (o, t) => { suhog(o, t, 0.05, 0.22, 1100, 1.4); hang(o, 105, t, 0.06, 0.2); }],
  lepes_szonyeg: [null, (o, t) => { suhog(o, t, 0.08, 0.14, 320, 1); hang(o, 80, t, 0.08, 0.14); }],
  huto_nyit: ['[nyílik a hűtő, összekoccannak az üvegek]', (o, t) => { suhog(o, t, 0.12, 0.4, 500, 1.4); hang(o, 1900, t + 0.2, 0.12, 0.05); }],
  huto_csuk: ['[becsukódik a hűtő]', (o, t) => { hang(o, 85, t, 0.14, 0.6); suhog(o, t, 0.08, 0.3, 700); }],
  kave: ['[lefő a kávé]', (o, t) => { hang(o, 100, t + 0.1, 3.8, 0.12, 'sawtooth'); suhog(o, t + 1.2, 3, 0.1, 2400, 0.8); suhog(o, t + 4.3, 0.6, 0.25, 5200, 0.6); }],
  csesze_koccan: [null, (o, t) => { hang(o, 2300, t, 0.16, 0.12); hang(o, 3650, t, 0.08, 0.06); }],
  szek_nyikorog: ['[nyikorog a hintaszék]', (o, t) => { for (let i = 0; i < 5; i++) hang(o, 300 + (i % 2) * 90, t + i * 0.62, 0.3, 0.05 - i * 0.008, 'sawtooth', 240); }],
  sakk: [null, (o, t) => { hang(o, 420, t, 0.06, 0.4); suhog(o, t, 0.03, 0.3, 1500, 2); }],
  kalyha: ['[nyikordul a kályhaajtó]', (o, t) => { hang(o, 640, t, 0.4, 0.05, 'sawtooth', 820); suhog(o, t + 0.8, 0.08, 0.6, 1300, 2); hang(o, 210, t + 0.8, 0.3, 0.3); }],
  konyvlap: [null, (o, t) => { for (let i = 0; i < 5; i++) suhog(o, t + i * 0.2, 0.14, 0.16, 3200, 0.8); }],
  // A ház magától is él: ezeket nem írja ki a felirat, mert egyik sem jelent semmit.
  menny: [null, (o, t) => suhog(o, t, 4, 0.3, 90, 0.8, 50)], recseg: [null, (o, t) => hang(o, 210, t, 0.8, 0.03, 'sawtooth', 160)], csopog: [null, (o, t) => { for (const k of [0, 0.8]) hang(o, 900, t + k, 0.09, 0.12, 'sine', 1500); }],
  csokopp: [null, (o, t) => { for (const k of [0, 0.35, 0.9]) hang(o, 740, t + k, 0.1, 0.07); }], villamos: [null, (o, t) => suhog(o, t, 5, 0.1, 420, 2)],
  taska: [null, (o, t) => suhog(o, t, 0.25, 0.2, 1200, 1)],
  zene: ['[várakozó zene]', (o, t) => [523, 659, 784, 659, 523, 440, 523, 392].forEach((f, i) => hang(o, f, t + i * 0.24, 0.35, 0.09, 'triangle'))],
  por: ['[por hullik a mennyezetről]', (o, t) => suhog(o, t, 0.9, 0.12, 4200, 0.5, 2000)],
  viasz: [null, (o, t) => { hang(o, 90, t, 0.25, 0.6); suhog(o, t, 0.2, 0.15, 500); }],
  drama: ['[mély, elnyújtott zene]', (o, t) => { for (const f of [55, 82.4, 110, 130.8]) hang(o, f, t, 6, 0.11, 'triangle'); }]
};
// Zene: folyamatosan olvasott fájlok, átúszással; beszéd alatt lehalkul.
const zenek = {}; let szoloZene = null, zeneVar = 0;
// A zene is memóriából szól (a hangelem lejátszását a böngésző magától megállíthatja); egyszerre legfeljebb az éppen szóló és az elhalkuló tétel foglal helyet.
export function zene(n, { ismetel = true, ero = 1, be = 3, ki = 3, vege } = {}) {
  if (!ctx || szoloZene === n) return; const r = zenek[szoloZene]; if (r) { r.g.gain.setTargetAtTime(0, ctx.currentTime, ki / 3); if (r.s) { r.s.onended = null; r.s.stop(ctx.currentTime + ki * 1.6); } delete zenek[szoloZene]; }
  szoloZene = n; if (!n) return; const z = zenek[n] = { ero, g: ctx.createGain() }; z.g.gain.value = 0; z.g.connect(zeneSin);
  letoltve(`/assets/zene/${n}.mp3`, 60000).then(v => v.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { if (zenek[n] !== z) return; const s = z.s = ctx.createBufferSource(); s.buffer = b; s.loop = ismetel; s.onended = () => { delete zenek[n]; vege?.(); }; s.connect(z.g); s.start(); z.g.gain.setTargetAtTime(ero, ctx.currentTime, be / 3); }).catch(() => { if (zenek[n] === z) { delete zenek[n]; szoloZene = null; zeneVar = performance.now() + 30000; } });
}
// A házban a tételek között hosszabb csend van; az alsó szinteken sötétebb darabok szólnak.
const FENT = ['romok', 'zongora', 'billentyuk'], LENT = ['karok', 'vonosok', 'romok']; let elozoZene = '';
export function hazZene(mely) { if (!ctx || performance.now() < zeneVar || (szoloZene && szoloZene !== 'cim')) return; const l = (mely ? LENT : FENT).filter(x => x !== elozoZene), n = l[Math.random() * l.length | 0]; elozoZene = n; zene(n, { ismetel: false, ero: 0.55, be: 9, ki: 5, vege: () => { szoloZene = null; zeneVar = performance.now() + 25000 + Math.random() * 45000; } }); }
const halkit = b => { const z = zenek[szoloZene]; if (z) z.g.gain.setTargetAtTime((z.ero ?? 1) * (b ? 0.25 : 1), ctx.currentTime, 0.4); };
// Felvételek: egy hanghoz több változat tartozik, és ugyanaz nem szól kétszer egymás után.
const minta = {}, elozoMinta = {}; let mintaKesz = Promise.resolve();
const dekod = n => letoltve(`/assets/zaj/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)); let hangDb = {};
// A folyamatos alapzaj és a ritka nesz csak akkor töltődik be, amikor megszólal; a többi előre, hogy azonnal szóljon.
function mintakBe() { mintaKesz = letoltve('/assets/zaj/jegyzek.json').then(r => r.json()).then(j => { hangDb = j; const sor = Object.entries(j).filter(([n]) => !n.startsWith('h_') && !RITKA.has(n)).flatMap(([n, db]) => Array.from({ length: db }, (_, i) => [i, n])).sort((a, b) => a[0] - b[0]);
  // Egyszerre nyolc letöltés: több száz párhuzamos kérést a böngésző elutasít, a várakozó kérések ideje pedig lejár. Elöl minden hang első változata jön.
  const visz = async () => { for (let x; (x = sor.shift());) await dekod(`${x[1]}_${x[0] + 1}`).then(b => { (minta[x[1]] ||= []).push(b); }).catch(() => {}); }; return Promise.all(Array.from({ length: 8 }, visz)); }).catch(() => {}); }
function szolj(n, o, t, seb = 1, szor = 0.05) {
  const l = minta[n]; if (!l?.length) return false; let i = Math.random() * l.length | 0; if (l.length > 1 && i === elozoMinta[n]) i = (i + 1) % l.length; elozoMinta[n] = i;
  const s = ctx.createBufferSource(); s.buffer = l[i]; s.playbackRate.value = seb * (1 - szor + Math.random() * 2 * szor); s.connect(o); s.start(t); return s;
}
const TOR = { uveg: 'tor_uveg', keramia: 'tor_keramia' };
export function utodes(anyag, hely, ero, tomeg = 0.5, tort) {
  if (!kesz()) return; const t = ctx.currentTime + 0.005; if (tort) feliratFn(anyag === 'uveg' ? '[üveg törik]' : '[cserép törik]', 1800);
  const n = tort && TOR[anyag] || (anyag === 'papir' ? 'papir' : anyag === 'fem' && tomeg > 1.2 ? 'ut_nagyfem' : 'ut_' + anyag); szolj(minta[n] ? n : 'ut_fa', ki(hely, tort ? 1.5 : ero * (anyag === 'papir' ? 0.4 : 0.9)), t, tort ? 1 : Math.min(1.35, Math.max(0.8, 1.15 - tomeg * 0.08)), 0.1);
}
if (import.meta.env?.DEV) window.__zene = () => ({ nev: szoloZene, szol: !!zenek[szoloZene]?.s && ctx.state === 'running' });
let feliratFn = () => {};
export const feliratozo = f => { feliratFn = f; };
const NEMA = [null, () => {}];
export function zaj(n, hely, ero = 1, o_) { const z = Z[n] || NEMA; if (z[0]) feliratFn(z[0], 2600); if (!kesz()) return; const o = ki(hely, ero, o_), t = ctx.currentTime + 0.01; if (n === 'harang' && minta.harang) { for (let i = 0; i < 4; i++) szolj(n, o, t + i * 1.9, 1, 0); return; } if (!szolj(n, o, t, 1, n.startsWith('lepes') ? 0.07 : 0.03)) z[1](o, t); }

// Folyamatos hangok szobánként. A szám a felvétel erősítése; minden szobának van saját alapzaja, így sehol nincs néma csend.
const huzott = {}, HATTER = { eso: 3, zug: 5, neon: 10, huto: 5, szel: 5, csarnok: 5, iroda: 6, csempe: 5, pince: 5, kazan: 2.5, varos: 5, studio: 14, csovek: 6 };
// Varratmentes hurok: a felvétel vége átúszik az elejébe, a tömörítés okozta rövid csendet levágjuk.
function hurok(b) {
  const sz = b.sampleRate, le = sz * 0.06 | 0, x = sz * 1.5 | 0, n = b.length - 2 * le - x, u = ctx.createBuffer(b.numberOfChannels, n, sz);
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c).subarray(le, b.length - le), k = u.getChannelData(c); k.set(d.subarray(0, n)); for (let i = 0; i < x; i++) { const a = i / x * Math.PI / 2; k[i] = d[i] * Math.sin(a) + d[n + i] * Math.cos(a); } } return u;
}
async function folyamatos(n, h) { h.tolt = true; try { const s = ctx.createBufferSource(), e = ctx.createGain(); s.buffer = hurok(await dekod(`h_${n}_1`)); s.loop = true; e.gain.value = HATTER[n]; s.connect(e).connect(h.g); s.start(0, Math.random() * s.buffer.duration); h.s = s; } catch { h.hiba = true; } h.tolt = false; }
// Hosszabb dallam, amelyik félbehagyható.
export function dallam(n, hely, ero = 1) { if (!kesz() || !minta[n]) return null; feliratFn(Z[n][0], 2600); const o = ki(hely, ero), t = ctx.currentTime + 0.02, s = szolj(n, o, t, 1, 0), v = t + s.buffer.duration; return { vege: () => ctx.currentTime > v, all: () => { o.gain.setTargetAtTime(0, ctx.currentTime, 0.06); s.stop(ctx.currentTime + 0.4); } }; }
export function hatter(l) {
  if (!ctx) return; for (const n of ['ora', ...Object.keys(HATTER)]) {
    const e = l[n] || 0; let h = huzott[n]; if (!h) { if (!e) continue; h = huzott[n] = { g: ctx.createGain() }; h.g.gain.value = 0; h.g.connect(zajSin); if (n === 'ora') setInterval(() => { if (h.g.gain.value > 0.01 && kesz()) szolj('ora', h.g, ctx.currentTime, 1, 0.01) || suhog(h.g, ctx.currentTime, 0.02, 0.5, 2600, 5); }, 1000); }
    clearTimeout(h.var); h.g.gain.setTargetAtTime(e, ctx.currentTime, 0.7); if (n === 'ora') continue;
    if (e && !h.s && !h.tolt) folyamatos(n, h); if (!e) h.var = setTimeout(() => { h.s?.stop(); h.s?.disconnect(); h.s = null; }, 15000); // ami régóta nem szól, az nem foglal memóriát
  }
}

// A ház és a város neszei: néhány másodpercenként más, és a legutóbbi öt nem ismétlődik. Egyik sem nyom, ezért nincs feliratuk.
const RITKA = new Set([...Object.values(NESZEK).flat(), 'lapok', 'toll', 'gepel', 'eger_kattan', 'kortyol', 'szerszam']), FENTI = new Set(['lepes_fent', 'recseg', 'galamb']), LENTI = new Set(['padlo', 'eger', 'radiator', 'csopog']), frissNesz = []; let neszVar = 3;
export async function neszek(dt, p, id, mellett = []) {
  if ((neszVar -= dt) > 0 || !kesz()) return; if (szol) { neszVar = 2; return; } neszVar = 5 + Math.random() * 8; const m = mellett.filter(([q]) => SZOMSZED[q]), [hol, kozep] = m[Math.random() * m.length | 0] || [];
  if (hol && Math.random() < 0.3) { const n = SZOMSZED[hol][Math.random() * SZOMSZED[hol].length | 0]; if (!frissNesz.includes(n)) { frissNesz.push(n); if (frissNesz.length > 5) frissNesz.shift(); try { await megszol(n, kozep, 2.2, { ref: 5, tompa: 1300 }); } catch { /* kimarad */ } return; } }
  const l = (NESZEK[id] || NESZEK.alagut).filter(n => hangDb[n] && !frissNesz.includes(n)); if (!l.length) return;
  const n = l[Math.random() * l.length | 0], a = Math.random() * 6.28, r = 4 + Math.random() * 3; frissNesz.push(n); if (frissNesz.length > 5) frissNesz.shift();
  try { await megszol(n, [p.x + Math.cos(a) * r, p.y + (FENTI.has(n) ? 3 : LENTI.has(n) ? 0.2 : 1.5), p.z + Math.sin(a) * r], 1.3 + Math.random() * 0.7, { ref: 6 }); } catch { /* a következő nesz néhány másodperc múlva jön */ }
}
let naplo = null;
async function megszol(n, hol, ero, o) { const b = minta[n] ? minta[n][Math.random() * minta[n].length | 0] : await dekod(`${n}_${1 + Math.random() * hangDb[n] | 0}`), s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = 0.95 + Math.random() * 0.1; s.connect(ki(hol, ero, o)); s.start(); naplo?.push(n); }
// A próbák ezzel mérik a kimenő hangerőt: a zajsín pillanatnyi effektív értéke decibelben.
if (import.meta.env?.DEV) window.__hang = { tolt: () => Object.values(huzott).some(h => h.tolt), naplo: () => (naplo = []), zajszint: async (mp = 1) => { const e = ctx.createAnalyser(); e.fftSize = 32768; zajSin.connect(e); await new Promise(r => setTimeout(r, mp * 1000)); const d = new Float32Array(e.fftSize); e.getFloatTimeDomainData(d); zajSin.disconnect(e); let o = 0; for (const x of d) o += x * x; return 10 * Math.log10(o / d.length + 1e-12); }, allapot: () => ctx?.state, kesz: () => mintaKesz, mintak: () => Object.fromEntries(Object.entries(minta).map(([k, v]) => [k, v.length])), mp: () => Object.values(minta).flat().reduce((a, b) => a + b.duration * b.numberOfChannels, 0) };

// Beszéd: kész felvétel, enélkül csak felirat. Gépi felolvasó szándékosan nincs.
let jegyzek = null, most = 0, szol = null, folyik = -1; export const beszedben = () => folyik === most;
export const beszedJegyzek = fetch('/assets/hang/jegyzek.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => (jegyzek = j));
export function elhallgat() { most++; if (ctx) halkit(false); szol?.stop?.(); szol = null; feliratFn('', 0); }
const varj = ms => new Promise(r => setTimeout(r, ms));
export async function beszed(id, szoveg, { telefon = false, sor } = {}) {
  elhallgat(); const en = folyik = most; if (ctx) halkit(true); const sorok = szoveg.split('\n').filter(Boolean); await beszedJegyzek;
  for (let i = 0; i < sorok.length; i++) {
    if (en !== most) return false;
    const s = sorok[i], leiras = s.startsWith('['), tiszta = s.replace(/^[A-ZÁÉÍÓÖŐÚÜŰ]+: /, '');
    sor?.(i); let ido = 900 + tiszta.length * 62;
    const kk = hangKulcs(s), url = jegyzek?.[kk] || kesobbi.hangok[kk];
    if (url && !leiras && ctx) {
      try {
        const b = await ctx.decodeAudioData(await (await letoltve(url)).arrayBuffer()); if (en !== most) return false;
        const q = ctx.createBufferSource(); q.buffer = b; let v = q;
        if (telefon) { const a = ctx.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 380; const c = ctx.createBiquadFilter(); c.type = 'lowpass'; c.frequency.value = 3000; q.connect(a).connect(c); v = c; suhog(beszedSin, ctx.currentTime, b.duration, 0.012, 2500, 0.5); }
        v.connect(beszedSin); const vege = new Promise(r => { q.onended = r; }); q.start(); szol = q; feliratFn(s, b.duration * 1000 + 550, true); await vege; await varj(350); continue;
      } catch { /* marad a felirat */ }
    }
    feliratFn(s, ido + 200, true); await varj(ido);
  }
  if (en === most) { folyik = -1; if (ctx) halkit(false); } return en === most;
}
export const kapcsolSzunet = b => { if (ctx) b ? ctx.suspend() : ctx.resume(); };
