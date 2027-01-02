// A Segéd és az Info vonal közös, szabályalapú magja. Ugyanarra a helyzetre mindig ugyanazt válaszolja.
import { KOZOS } from '../../content/parbeszedek.js';
import { A, aktualis, figyel, felbukkant, kovLepes, parbeszedek, megoldott, parbeszed } from './allapot.js';
export const egyszeru = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const talal = (kulcsok, q) => { let p = 0; for (const k of kulcsok.split(',')) { const e = egyszeru(k); if (e && (' ' + q).includes(' ' + e)) p += e.length; } return p; };
export const GOMBOK = ['Mi a feladatom?', 'Hol keressem?', 'Kérek egy tippet', 'Vezess végig', 'Mutasd a megoldást', 'Mit tudok eddig?', 'Másik rejtély'];
const SZANDEK = [['megoldas,megfejtes,valasz mi', 4], ['hany van,mennyi van,hatra van,meddig tart,hany feladat,hany rejtely', 'hatra'], ['mi a feladat,mit kell,mi a dolgom,feladatom', 0], ['hol keres,hova menj,merre,hol van,hol a,hol az', 1], ['tipp,segits,segitseg,elakadtam,nem megy', 2], ['vezess,lepesenkent,lepesrol', 3], ['mit tudok,osszefogl,eddig', 5], ['masik,mas rejtely,valts', 6]];
export let valasztott = null; export const valt = id => { valasztott = id; };
figyel('erint', id => { if (valasztott !== id) valasztott = null; });
export function most(szoba) { if (valasztott && (megoldott(valasztott) || !felbukkant().some(p => p.id === valasztott))) valasztott = null; return valasztott ? parbeszed(valasztott) : aktualis(szoba); }
export const lepesSzoveg = p => { const l = kovLepes(p); return l ? l[1] + '\n\n' + l[2] : 'Minden lépés megvan.'; };
// Visszaad: {sz: szöveg, gombok: [...], megoldas: id | undefined, vezet: bool}
export function valasz(be, szoba) {
  const p = most(szoba), q = egyszeru(be); let g = GOMBOK.indexOf(be);
  if (be.startsWith('Rejtély: ')) { const r = felbukkant().find(x => x.nev === be.slice(9)); if (r) { valt(r.id); return { sz: `Rendben, akkor ${r.nev}. ${r.cel}`, gombok: GOMBOK.slice(1, 5) }; } }
  if (be === 'Igen, mutasd') return p ? { megoldas: p.id, sz: '', gombok: GOMBOK.slice(5) } : { sz: 'Most nincs nyitott rejtély.', gombok: [] };
  if (be === 'Mégsem, inkább egy tipp') g = 2;
  if (g < 0) {
    if (p) { const k = p.kerdesek.map(([a, v]) => [talal(a, q), v]).sort((a, b) => b[0] - a[0])[0]; if (k?.[0] > 3) return { sz: k[1], gombok: GOMBOK.slice(1, 5) }; }
    const gy = KOZOS.gyik.map(([a, v]) => [talal(a, q), v]).sort((a, b) => b[0] - a[0])[0], sz = SZANDEK.map(([a, i]) => [talal(a, q), i]).sort((a, b) => b[0] - a[0])[0];
    const r = felbukkant().map(x => [talal(x.kulcs, q) + (q.includes(egyszeru(x.nev)) ? 20 : 0), x]).sort((a, b) => b[0] - a[0])[0];
    if (sz[0] && sz[0] >= (gy?.[0] || 0)) { if (sz[1] === 'hatra') return { sz: KOZOS.hatra + (p ? p.nev + '.' : 'a ház maga.'), gombok: GOMBOK.slice(0, 4) }; if (r?.[0]) valt(r[1].id); return valasz(GOMBOK[sz[1]], szoba); }
    if (gy?.[0] && gy[0] >= (r?.[0] || 0)) return { sz: gy[1], gombok: GOMBOK.slice(0, 4) };
    if (r?.[0]) { valt(r[1].id); return { sz: `${r[1].nev}: ${r[1].hol}`, gombok: GOMBOK.slice(0, 5) }; }
    return { sz: KOZOS.nemertem, gombok: [...felbukkant().slice(0, 1).map(x => 'Rejtély: ' + x.nev), 'Mi a feladatom?', 'Kérek egy tippet'].slice(0, 3) };
  }
  if (g === 5) { const k = parbeszedek().filter(x => megoldott(x.id)).map(x => x.ossze); return { sz: k.length ? k.join('\n\n') : 'Egyelőre csak annyit, hogy a dosszié hiányos, és ma este mindenki tud valamit.', gombok: GOMBOK.slice(0, 4) }; }
  if (g === 6) { const l = felbukkant(); return { sz: l.length ? 'Melyik érdekel?' : 'Most nincs nyitott rejtély.', gombok: l.map(x => 'Rejtély: ' + x.nev) }; }
  if (!p) return { sz: A.vege ? 'A dosszié kész. A ház még bejárható.' : 'Most nincs nyitott rejtély.', gombok: [GOMBOK[5]] };
  return [{ sz: p.cel, gombok: GOMBOK.slice(1, 5) }, { sz: p.hol, gombok: GOMBOK.slice(2, 5) }, { sz: p.tipp, gombok: GOMBOK.slice(3, 5) }, { sz: lepesSzoveg(p), vezet: true, gombok: ['Mutasd a megoldást', 'Másik rejtély'] }, { sz: 'Biztosan látni szeretnéd a teljes megoldást?', gombok: ['Igen, mutasd', 'Mégsem, inkább egy tipp'] }][g];
}
// Info vonal: ugyanaz a tartalom bemondva
import { INFOUDV, INFOMENU, infoItt, infoSor } from './infoszoveg.js'; export { INFOMENU, infoItt };
export const infoKoszones = p => (p ? `${INFOUDV}\n${infoItt(p)}\n${kovLepes(p)[1]}` : INFOUDV);
export const infoSzoveg = (p, n) => (n === 3 ? kovLepes(p).slice(1).join('\n') + '\n' + p.tipp : infoSor(p, n));
