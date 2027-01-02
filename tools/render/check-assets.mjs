// A Cloudflare Pages korlátai: 25 MiB fájlonként, legfeljebb 20 000 fájl.
import fs from 'node:fs'; import path from 'node:path';
const bejar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? bejar(path.join(d, e.name)) : [path.join(d, e.name)])), l = bejar(process.argv[2] || 'dist'), nagy = l.filter(f => fs.statSync(f).size > 25 * 1024 * 1024);
console.log(`${l.length} fájl, ${(l.reduce((a, f) => a + fs.statSync(f).size, 0) / 1e6).toFixed(1)} MB`); if (nagy.length || l.length > 20000) { console.error('Túl nagy:', nagy.join(', ') || l.length + ' fájl'); process.exit(1); }
