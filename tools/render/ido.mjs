// Valódi képkockaidők belépés után, másodpercenként; és járás közben szobáról szobára.
import { chromium } from '@playwright/test';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } });
await p.goto(process.env.URL || 'http://localhost:5173/'); await p.waitForFunction(() => window.__jatek?.J.kesz, null, { timeout: 60000, polling: 100 });
await p.evaluate(() => { const l = window.l = []; let e = performance.now(); const f = n => { l.push([n, n - e, window.__jatek.J.hatter.length]); e = n; requestAnimationFrame(f); }; requestAnimationFrame(f); [...document.querySelectorAll('.cimlap button')].at(0).click(); });
await p.waitForTimeout(9000); const ki = async n => { const r = await p.evaluate(() => { const l = window.l.splice(0), o = []; let k = []; let t = l[0][0]; for (const [n, d, h] of l) { k.push(d); if (n - t > 1500) { k.sort((a, b) => a - b); o.push(`${k.length}db med ${k[k.length >> 1].toFixed(0)} p95 ${k[k.length * .95 | 0].toFixed(0)} max ${k.at(-1).toFixed(0)} h${h}`); k = []; t = n; } } return o; }); console.log(n + '\n  ' + r.join('\n  ')); };
await ki('belépés');
for (const s of ['folyoso', 'iroda', 'szerkesztoseg', 'nyomda', 'kezirattar']) { await p.evaluate(s => { const q = window.__jatek.epulet().sz[s]; window.__jatek.hova(s, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, 0.6); }, s); await p.waitForTimeout(3300); await ki(s); }
console.log(await p.evaluate(() => JSON.stringify([window.__jatek.G.szintNev, window.__jatek.G.R.getDrawingBufferSize(new window.__jatek.THREE.Vector2())]))); await b.close();
