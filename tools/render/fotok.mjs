// Használat: node tools/render/fotok.mjs [képnév …]
// A nyilvános iratokhoz tartozó fényképek elkészítése a játék saját világából. A késői képeket kihagyja, azokat a játék rajzolja.
import { chromium } from '@playwright/test'; import fs from 'node:fs'; import sharp from 'sharp';
import { FAJLOK, HANGULATI } from '../../content/fajlok.js';
const KI = 'public/assets/foto'; fs.mkdirSync(KI, { recursive: true });
const args = ['--use-angle=' + (process.env.CI ? 'swiftshader' : 'd3d11'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'].concat(process.env.CI ? [] : ['--headless=new']);
const TELJES = 'node_modules/.cache/alak-teljes'; let b, p;
async function nyit() {
  await b?.close(); b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args }); p = await b.newPage({ viewport: { width: 640, height: 360 } });
  await p.route('**/assets/alak/*.glb', r => { const f = `${TELJES}/${r.request().url().split('/').pop()}`; return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'model/gltf-binary' }) : r.continue(); }); await p.route('**/assets/foto/jegyzek.json', r => r.fulfill({ json: [] }));
  await p.goto(process.env.URL || 'http://localhost:5173/'); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 180000, polling: 200 });
  return p.evaluate(async () => { const { J, G } = window.__jatek; await J.alakok; J.hatter.length = 0; J.kesz = false; const l = []; G.scene.traverse(o => o.userData.foto && l.push(o.userData.foto)); return l; });
}
const falon = await nyit(), l = [...new Set([...[...FAJLOK, ...HANGULATI].filter(f => ['foto', 'kamera'].includes(f.st)).map(f => f.kep).filter(Boolean), ...falon, ...['denes', 'gabor', 'klara', 'emma', 'varadi', 'lilla'].map(n => 'arc_' + n)])], csak = process.argv.slice(2), kepek = [];
// Kevés memóriánál a böngésző elveszti a grafikus kapcsolatot, és fekete kép jön: ilyenkor új böngészővel folytatjuk.
for (const k of csak.length ? csak : l) for (let proba = 1; ; proba++) {
  const u = await p.evaluate(k => { try { const c = window.__jatek.fotoVaszon(k); return !c || window.__jatek.G.R.getContext().isContextLost() ? null : c.toDataURL('image/png'); } catch { return null; } }, k).catch(() => null), kep = u && Buffer.from(u.split(',')[1], 'base64');
  if (kep && (await sharp(kep).stats()).channels[0].mean > 12) { kepek.push([k, await sharp(kep).webp({ quality: 88 }).toBuffer()]); break; }
  if (proba === 3) throw new Error('Nem készült el: ' + k); console.log('újra:', k); await nyit();
}
await b.close(); for (const [k, a] of kepek) fs.writeFileSync(`${KI}/${k}.webp`, a); if (!csak.length) fs.writeFileSync(KI + '/jegyzek.json', JSON.stringify(kepek.map(q => q[0]))); console.log(kepek.length, 'kép kész');
