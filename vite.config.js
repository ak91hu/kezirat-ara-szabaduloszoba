import { defineConfig } from 'vite';
import { readFileSync, existsSync } from 'node:fs';
import { helyi, KULCSFAJL } from './tools/adattar.mjs';
// Helyben ugyanaz a szerverkód fut, mint a Cloudflare Pagesen.
const api = () => {
  const env = existsSync('.env.local') ? readFileSync('.env.local', 'utf8').match(/^STATE_SIGNING_KEY=(.+)$/m)?.[1] : null; let tar = null;
  const kozep = async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next();
    const valasz = (kod, o) => { res.statusCode = kod; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    try {
      const [{ kezel }, { kezelUzem, MERETHATAR }] = await Promise.all([import('./functions/_mag.js'), import('./functions/_uzem.js')]), ut = req.url.slice(5).split('?')[0];
      const l = []; let n = 0; for await (const d of req) { if ((n += d.length) > MERETHATAR) return valasz(413, { hiba: 'Túl nagy kérés.' }); l.push(d); }
      let be; try { be = JSON.parse(Buffer.concat(l).toString('utf8') || '{}'); } catch { return valasz(400, { hiba: 'Hibás kérés.' }); }
      const uz = await kezelUzem(ut, be, { ...(tar ||= helyi()), jegy: req.headers.authorization }); if (uz) return valasz(...uz);
      const ki = await kezel(ut, be, env || 'csak-helyi-fejlesztes'); valasz(ki ? 200 : 404, ki || {});
    } catch (e) { console.error('[api]', e); valasz(500, { hiba: 'Szerverhiba.' }); }
  };
  const kiir = s => { s.middlewares.use(kozep); s.httpServer?.once('listening', () => setTimeout(() => { tar ||= helyi(); console.log(`  Üzemeltetői statisztika: http://localhost:${s.httpServer.address()?.port}/uzemelteto  (a belépési kulcs: ${KULCSFAJL})\n`); }, 300)); };
  return { name: 'helyi-api', configureServer: kiir, configurePreviewServer: kiir };
};
export default defineConfig({ plugins: [api()], build: { target: 'es2022', chunkSizeWarningLimit: 1500, rollupOptions: { input: ['index.html', 'uzemelteto.html'] } }, optimizeDeps: { include: ['three-mesh-bvh'] }, server: { port: 5173, watch: { ignored: ['**/private/**', '**/public/assets/**', '**/.adatok/**'] } } });
