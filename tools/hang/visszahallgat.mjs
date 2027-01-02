// A felvételek ellenőrzése: visszaírja szöveggé őket, és az eredeti mondattal veti össze. Csak kulcsot és pontszámot ír ki, szöveget soha.
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import { sorban } from './eleven.mjs';
const [be] = process.argv.slice(2), l = JSON.parse(fs.readFileSync(be, 'utf8')), TAR = 'node_modules/.cache/hang', ki = [];
const tiszta = s => s.toLowerCase().replace(/\[[^\]]*\]/g, '').replace(/[^a-záéíóöőúüű0-9]+/g, ' ').trim();
const tav = (a, b) => { let e = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const u = [i]; for (let j = 1; j <= b.length; j++) u[j] = Math.min(e[j] + 1, u[j - 1] + 1, e[j - 1] + (a[i - 1] !== b[j - 1])); e = u; } return e[b.length]; };
await sorban(l.map(s => async () => {
  const b = fs.readFileSync(s.f), c = `${TAR}/${createHash('sha256').update(b).digest('hex').slice(0, 24)}.txt`; let t;
  if (fs.existsSync(c)) t = fs.readFileSync(c, 'utf8'); else for (let i = 0; i < 5; i++) { const q = new FormData(); q.set('model_id', 'scribe_v2'); q.set('language_code', 'hun'); q.set('tag_audio_events', 'false'); q.set('file', new Blob([b], { type: 'audio/mpeg' }), 'a.mp3'); const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, body: q }); if (r.ok) { t = (await r.json()).text; fs.writeFileSync(c, t); break; } if (r.status !== 429 && r.status < 500) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`); await new Promise(z => setTimeout(z, 3000 * (i + 1))); }
  if (t === undefined) throw new Error('nincs válasz'); const a = tiszta(s.t), v = tiszta(t); ki.push([+(tav(a, v) / Math.max(a.length, 1)).toFixed(2), s.k, s.sz, a.length, v.length]);
}), 6);
ki.sort((a, b) => b[0] - a[0]); console.log('átlag', (ki.reduce((n, x) => n + x[0], 0) / ki.length).toFixed(3), 'db', ki.length, '\n' + ki.filter(x => x[0] > 0.15).map(x => x.join(' ')).join('\n'));
