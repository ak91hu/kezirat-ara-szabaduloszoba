// Közös ElevenLabs-hívó. A nyers válasz a node_modules/.cache/hang mappában marad, így egy hangért csak egyszer kell fizetni.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
for (const f of ['.env', '.env.local', '.env.local.txt']) try { process.loadEnvFile(f); } catch { /* nincs ilyen fájl */ }
const TAR = 'node_modules/.cache/hang'; fs.mkdirSync(TAR, { recursive: true });
export let kredit = 0;
const all = ms => new Promise(r => setTimeout(r, ms));
export async function ker(ut, test, formatum = 'mp3_44100_128') {
  const f = `${TAR}/${createHash('sha256').update(JSON.stringify([ut, test, process.env.VALTOZAT || ''])).digest('hex').slice(0, 24)}.mp3`; if (fs.existsSync(f)) return f;
  const kulcs = process.env.ELEVENLABS_API_KEY; if (!kulcs) { console.error('Nincs ELEVENLABS_API_KEY a .env fájlban.'); process.exit(2); }
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/${ut}?output_format=${formatum}`, { method: 'POST', headers: { 'xi-api-key': kulcs, 'content-type': 'application/json' }, body: JSON.stringify(test) });
    if (r.ok) { fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); kredit += +r.headers.get('character-cost') || 0; return f; }
    const sz = (await r.text()).slice(0, 300); if (r.status !== 429 && r.status < 500) { const e = new Error(`${r.status} ${sz}`); e.vege = r.status === 401 || r.status === 402 || /quota/.test(sz); throw e; } await all(3000 * (i + 1));
  }
  throw new Error('Túl sok próbálkozás.');
}
export async function sorban(l, szal = 3) { const q = [...l]; let hiba = 0; await Promise.all(Array.from({ length: szal }, async () => { while (q.length) try { await q.shift()(); } catch (e) { hiba++; console.error('Kimaradt:', e.message); if (e.vege) q.length = 0; } })); console.log(`Kész. Felhasznált kredit: ${Math.round(kredit)}, kimaradt: ${hiba}`); if (hiba) process.exitCode = 3; }
