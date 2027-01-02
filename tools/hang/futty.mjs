// A férfimosdóban fütyörésző vendég dallama: saját dallam, számolt füttyhanggal (tiszta hang, levegőzörej, csúszás, vibrato, csempés visszhang). Használat: node tools/hang/futty.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const SR = 44100, KI = 'public/assets/zaj', hz = m => 440 * 2 ** ((m - 69) / 12); let mag = 11; const r = () => (mag = (mag * 16807) % 2147483647) / 2147483647 * 2 - 1;
// [hangmagasság (MIDI), ütem]; 0: levegővétel
const DAL = [
  [[86, 1], [90, 0.67], [93, 0.33], [91, 1], [88, 1], [90, 0.67], [88, 0.33], [86, 0.67], [83, 0.33], [81, 1.6], [0, 0.5], [83, 0.67], [86, 0.33], [88, 1], [91, 0.67], [90, 0.33], [88, 0.67], [85, 0.33], [86, 2.2]],
  [[93, 0.67], [91, 0.33], [90, 1], [86, 0.67], [88, 0.33], [90, 1.4], [0, 0.45], [91, 0.67], [90, 0.33], [88, 0.67], [86, 0.33], [85, 0.67], [88, 0.33], [81, 1.5], [0, 0.4], [86, 0.5], [88, 0.5], [90, 0.67], [88, 0.33], [86, 1.9]]
];
DAL.forEach((dal, v) => {
  const U = 0.44, n = Math.ceil((dal.reduce((a, [, h]) => a + h, 0) * U + 1.6) * SR), x = new Float32Array(n); let i = 0, f = hz((dal[0][0] || 86) - 2), fazis = 0, e = 0, sz = 0, l1 = 0, l2 = 0;
  for (const [m, h] of dal) { const db = Math.round(h * U * SR), cel = m ? hz(m + r() * 0.07) : f, ero = m ? 0.78 + 0.16 * r() : 0; for (let k = 0; k < db && i < n; k++, i++) {
    const t = k / SR, v = m && h > 0.9 ? Math.min(1, Math.max(0, (t - 0.16) / 0.25)) : 0; f += (cel - f) * (m ? 1 / (0.019 * SR) : 0); sz += r() * 0.006 - sz * 0.0009; const F = f * (1 + 0.0062 * v * Math.sin(2 * Math.PI * 5.4 * i / SR) + 0.0006 * sz);
    const all = ero * (k > db - 0.055 * SR ? 0.25 : 1) * (1 + 0.09 * v * Math.sin(2 * Math.PI * 5.4 * i / SR + 0.8)); e += (all - e) / ((all > e ? 0.018 : 0.03) * SR); fazis += 2 * Math.PI * F / SR;
    // a levegő a száj rezgőüregén szűrődik át: keskeny sáv a hang körül
    const w = 2 * Math.PI * F / SR, R = 0.985, z = r() * 0.03 + 2 * R * Math.cos(w) * l1 - R * R * l2; l2 = l1; l1 = z;
    x[i] = e * (Math.sin(fazis) * (1 + 0.05 * sz) + 0.045 * Math.sin(2 * fazis) + 0.012 * Math.sin(3 * fazis)) * 0.5 + (0.25 + e) * z * 0.11 + (m ? e : 0.5) * r() * 0.006;
  } }
  // csempés szoba: néhány korai visszaverődés és sűrű, gyorsan elhaló zengés
  const ki = new Float32Array(n); for (const [ms, g] of [[0, 1], [7.3, 0.3], [11.9, 0.26], [17.1, 0.2], [23.7, 0.16]]) { const d = Math.round(ms * SR / 1000); for (let k = d; k < n; k++) ki[k] += x[k - d] * g; }
  const zeng = new Float32Array(n); for (const [ms, g] of [[29.7, 0.83], [37.1, 0.81], [41.1, 0.8], [43.7, 0.78]]) { const d = Math.round(ms * SR / 1000), b = new Float32Array(n); let a = 0; for (let k = 0; k < n; k++) { const q = k >= d ? b[k - d] : 0; a += (q - a) * 0.55; b[k] = x[k] + a * g; zeng[k] += b[k] * 0.25; } }
  for (const ms of [5, 1.7]) { const d = Math.round(ms * SR / 1000), b = new Float32Array(n); for (let k = 0; k < n; k++) { const q = k >= d ? b[k - d] : 0, be = zeng[k]; b[k] = be + 0.7 * q; zeng[k] = q - 0.7 * b[k]; } }
  let cs = 0; for (let k = 0; k < n; k++) { ki[k] += zeng[k] * 0.3; cs = Math.max(cs, Math.abs(ki[k])); } const W = Buffer.alloc(44 + n * 2); W.write('RIFF', 0); W.writeUInt32LE(36 + n * 2, 4); W.write('WAVEfmt ', 8); W.writeUInt32LE(16, 16); W.writeUInt16LE(1, 20); W.writeUInt16LE(1, 22); W.writeUInt32LE(SR, 24); W.writeUInt32LE(SR * 2, 28); W.writeUInt16LE(2, 32); W.writeUInt16LE(16, 34); W.write('data', 36); W.writeUInt32LE(n * 2, 40); for (let k = 0; k < n; k++) W.writeInt16LE(Math.round(ki[k] / cs * 0.7 * 32767), 44 + k * 2);
  const t = path.join(os.tmpdir(), `futty_${v}.wav`), f2 = `${KI}/futty_${v + 1}.mp3`; fs.writeFileSync(t, W); const s = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', t, '-af', 'highpass=f=300,loudnorm=I=-24:TP=-3:LRA=9', '-ar', '44100', '-ac', '1', '-b:a', '96k', f2]); fs.unlinkSync(t); if (s.status) throw new Error(String(s.stderr)); console.log(f2, (n / SR).toFixed(1), 'mp');
});
const J = KI + '/jegyzek.json', j = JSON.parse(fs.readFileSync(J, 'utf8')); j.futty = DAL.length; fs.writeFileSync(J, JSON.stringify(j));
const CR = 'assets/audio/CREDITS.csv', c = fs.readFileSync(CR, 'utf8').split('\n').filter(l => l && !l.startsWith('futty_')); fs.writeFileSync(CR, [...c, ...DAL.map((_, i) => `futty_${i + 1}.mp3,"Zörej: futty",saját,tools/hang/futty.mjs,"saját dallam, számolt hang",${new Date().toISOString().slice(0, 10)}`)].join('\n') + '\n');
