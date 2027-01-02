// Látványpróba: képek a megadott nézőpontokból. Használat: node tools/render/proba.mjs <kimenet> nev=szoba,x,z,yaw[,pitch,szem] …
import { chromium } from '@playwright/test';
const [ki, ...n] = process.argv.slice(2), url = process.env.URL || 'http://localhost:5173/';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } });
p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.type(), m.text().slice(0, 9000))); p.on('pageerror', e => console.log('HIBA', e.stack?.slice(0, 700)));
p.on('response', r => r.status() === 404 && console.log('404', r.url()));
await p.addInitScript(() => { window.__idok = []; }); let cdp; if (process.env.PROFIL) { cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
const t = Date.now(); await p.goto(url); await p.waitForFunction(() => window.__jatek?.J.kesz || /nem nyílik/.test(document.body.textContent), null, { timeout: 60000 }); if (!await p.evaluate(() => window.__jatek?.J.kesz)) { await b.close(); process.exit(1); } console.log('betöltés', Date.now() - t, 'ms', JSON.stringify(await p.evaluate(() => window.__idok)));
if (cdp) { const { profile: f } = await cdp.send('Profiler.stop'), n = new Map(f.nodes.map(x => [x.id, x])), o = {}; f.samples.forEach((i, k) => { const c = n.get(i).callFrame, q = c.functionName + ' ' + c.url.split('/').pop().split('?')[0] + ':' + c.lineNumber; o[q] = (o[q] || 0) + f.timeDeltas[k] / 1000; }); console.log(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => Math.round(v) + ' ' + k).join('\n')); }
if (!process.env.LUSTA) await p.evaluate(() => { while (window.__jatek.J.hatter?.length) window.__jatek.J.hatter.shift()(); });
if (process.env.ELO) await p.evaluate(process.env.ELO);
await p.evaluate(() => { document.querySelector('.cimlap')?.remove(); window.__rogzitett = 1; window.__jatek.J.mod = 'jatek'; });
for (const s of n) { const [nev, h] = s.split('='), [sz, x, z, y, pi, sm] = h.split(','); const i = await p.evaluate(([sz, x, z, y, pi, sm]) => { const j = window.__jatek; j.hova(sz, +x, +z, +y); j.nez(+y, +(pi || 0)); for (let i = 0; i < 12; i++) j.J.lep(0.05); const a = performance.now(); for (let i = 0; i < 20; i++) j.J.lep(0.016); j.G.R.getContext().finish(); return { ms: ((performance.now() - a) / 20).toFixed(1), rajz: j.G.R.info.render.calls, haromszog: j.G.R.info.render.triangles, szint: j.G.szintNev }; }, [sz, x, z, y, pi, sm]); console.log(nev, JSON.stringify(i)); await p.screenshot({ path: `${ki}/${nev}.png` }); }
await b.close();
