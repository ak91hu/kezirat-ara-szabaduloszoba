// Az üzemeltetői lap számításai, felület nélkül.
export const MOST = 150000; // ennyi ezredmásodpercen belül jelentkezett: most játszik
export const kozep = l => { const r = l.filter(Number.isFinite).sort((a, b) => a - b), n = r.length; return n ? (n % 2 ? r[n >> 1] : (r[n / 2 - 1] + r[n / 2]) / 2) : 0; };
export const nevOf = j => j.cimke || j.nev || `${j.sorszam}. játékos`;
// Aki egy másik gépének a statisztikáját is beolvasta, annál már benne van a másik; az összesítésben ne számítson kétszer.
export function egyediek(l) { const benne = new Set(l.flatMap(j => j.be || [])); return l.filter(j => !benne.has(j.az)); }
const bele = (ki, o) => { for (const [k, v] of Object.entries(o || {})) ki[k] = (ki[k] || 0) + v; return ki; };
export function osszesit(l, sor, most = Date.now()) {
  const jt = l.filter(j => j.ido >= 1), o = { jatekosok: jt.length, most: jt.filter(j => most - j.utolso < MOST).length, het: jt.filter(j => most - j.utolso < 7 * 864e5).length, ido: 0, kozepido: kozep(jt.map(j => j.ido)), vegzett: jt.filter(j => Object.keys(j.vege).length).length, nap: {}, fo: {}, ora: {}, mod: {}, szoba: {}, ember: {}, vege: {}, gep: {}, hibak: {} };
  for (const j of jt) {
    o.ido += j.ido; bele(o.nap, j.nap); bele(o.ora, j.ora); bele(o.mod, j.mod); bele(o.szoba, j.szoba); bele(o.ember, j.ember); for (const d of Object.keys(j.nap)) o.fo[d] = (o.fo[d] || 0) + 1; for (const v of Object.keys(j.vege)) o.vege[v] = (o.vege[v] || 0) + 1;
    const g = `${j.gep?.bongeszo || 'Ismeretlen'} · ${j.gep?.rendszer || 'ismeretlen'}`, q = o.gep[g] ||= { db: 0, fps: [] }; q.db++; if (j.gep?.fps) q.fps.push(j.gep.fps); for (const h of j.gep?.hibak || []) (o.hibak[h] ||= []).push(nevOf(j));
  }
  // Rejtélyenként: hányan dolgoztak rajta, hányan oldották meg, és kinél áll most a játék.
  o.rejt = sor.map(id => { const r = jt.map(j => j.rejt[id]).filter(Boolean), k = r.filter(x => x.kesz); return { id, dolgozott: r.length, megoldotta: k.length, ido: kozep(k.map(x => x.ido)), teves: r.reduce((a, x) => a + x.teves, 0), sugo: r.reduce((a, x) => a + x.sugo, 0), itt: jt.filter(j => j.allas?.rejt === id).length }; });
  return o;
}
// Alkalmakra bontja az eseménynaplót: új alkalom kezdődik belépéskor vagy félórás szünet után. A legutóbbi van elöl.
export function alkalmak(e) { const ki = []; for (const x of [...e].sort((a, b) => a[0] - b[0])) { const u = ki.at(-1); if (!u || x[1] === 'be' || x[0] - u.at(-1)[0] > 1800000) ki.push([x]); else u.push(x); } return ki.reverse(); }
// Egy válasz olvasható alakja; a játék szerkezetei különböző alakú válaszokat küldenek.
export function valaszSzoveg(s) { let v; try { v = JSON.parse(s); } catch { return s; } const f = x => (Array.isArray(x) ? x.map(f).join(', ') : x && typeof x === 'object' ? Object.entries(x).map(([k, y]) => `${k}: ${f(y)}`).join('; ') : x === true ? 'igen' : x === false ? 'nem' : x === null ? '–' : String(x)); return f(v); }
// Táblázatkezelőbe való fájl. A képletnek látszó szöveg elé aposztróf kerül, hogy megnyitáskor ne fusson le.
export const csv = sorok => '\ufeff' + sorok.map(r => r.map(c => { let s = String(c ?? ''); if (typeof c === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n') + '\r\n';
