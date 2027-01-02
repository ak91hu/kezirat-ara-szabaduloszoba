// A porta gépe teljes képernyőn: lapok, keresés és élő adatok. Csak azt mutatja, ami a portán amúgy is látszik; semmire nem hívja fel a figyelmet.
import { elem as $ } from './felulet.js';
import { fajl, lathatoFajlok, van } from '../rendszer/allapot.js';
import { SZOBAK } from '../../content/beallitas.js';
import { BENT, HAZREND, IDOJARAS, MA, MAI_NAPLO, PENTEK, TELEFON, UZENOFAL } from '../../content/portagep.js';
import { ajtok } from '../vilag/ajtolap.js';
import { oraja } from '../rendszer/ora.js';
import { KAMERAK } from '../../content/kamerak.js';
import { eloKep, latja } from '../vilag/kamerak.js';
import { iratNez } from '../jatek.js'; import { zar } from './panelek.js';
const NAPLO = 'belepteto_porta_20261016.csv', sorok = f => fajl(f).sz.split('\n').map(s => s.split('|'));
const ajtosor = () => ajtok.filter(d => (van('be:' + d.a) || van('be:' + d.b)) && SZOBAK[d.a] && SZOBAK[d.b]).map(d => [SZOBAK[d.a], SZOBAK[d.b], d.nyit > 0.05 ? 'nyitva' : 'csukva']);
const futes = () => sorok('futesi_korok.pdf').slice(1).map(([k, h, b]) => [k, h, b]);
// Minden lap: cím, oszlopok, sorok. A keresés ugyanezeken megy végig.
const LAPOK = {
  belepteto: { nev: 'Beléptető', reszek: () => [[`Napló, ${PENTEK} péntek`, sorok(NAPLO)[0], sorok(NAPLO).slice(1), NAPLO], [`Napló, ${MA} hétfő`, sorok(NAPLO)[0], MAI_NAPLO]] },
  bent: { nev: 'Ki van bent?', reszek: () => [['Ma este a házban', ['Név', 'Beosztás', 'Hol van', 'Érkezett'], BENT]] },
  uzenofal: { nev: 'Üzenőfal', reszek: () => [['Mai üzenetek', ['Idő', 'Ki írta', 'Üzenet'], UZENOFAL]] },
  ajtok: { nev: 'Ajtók', reszek: () => [['Ajtók, ahol ma este már járt', ['Honnan', 'Hová', 'Állapot'], ajtosor()]] },
  kamera: { nev: 'Kamera', reszek: () => { const l = lathatoFajlok().filter(f => f.st === 'kamera').sort((a, b) => a.f.localeCompare(b.f)); return [['CAM02, földszinti folyosó, felvételek', ['Kép', 'Mi látszik rajta'], l.map(f => [f.c, f.sz.split('\n')[0]]), null, 'Itt azok a képek látszanak, amelyek már a dossziéban vannak. Most egy sincs köztük.']]; } },
  futes: { nev: 'Fűtés', reszek: () => [['Fűtési körök', ['Kör', 'Hová megy', 'Beállítás'], futes()], ['Kazán', ['Mi', 'Érték'], [['Nyomás', '1,5 bar'], ['Állapot', 'üzemel'], ['Felelős', 'Deák Laci, kazánház']]]] },
  idojaras: { nev: 'Időjárás', reszek: () => [[`Budapest, ${MA} este`, ['Mikor', 'Mi várható', 'Hőmérséklet'], IDOJARAS]] },
  telefon: { nev: 'Telefon', reszek: () => [['Hívható számok', ['Kicsoda', 'Szám', 'Megjegyzés'], TELEFON]] },
  hazrend: { nev: 'Házrend', reszek: () => [['Amit a portán tudni kell', ['Mi', 'Hogyan'], HAZREND]] }
};
const tabla = ([cim, fej, sor, irat, ures]) => { const d = $('section'), t = $('table'), tr = $('tr'); d.append($('h3', '', cim)); for (const c of fej) tr.append($('th', '', c)); t.append(tr); for (const s of sor) { const r = $('tr'); for (const c of s) { const m = $('td', '', c); if (c === 'Be' || c === 'Ki') m.className = c === 'Be' ? 'be' : 'ki'; r.append(m); } t.append(r); } d.append(sor.length ? t : $('p', 'ures', ures || 'Itt most nincs semmi.')); if (irat) { const b = $('button', 'megnyit', 'Kinyomtatva is elolvasom'); b.onclick = () => { zar(); iratNez(irat); }; d.append(b); } return d; };
// Élő kamerakép: bal oldalt a kamerák, jobb oldalt a kiválasztott kép. Másodpercenként frissül, amíg a lap nyitva van.
function elo() {
  const d = $('section', 'elo'), l = $('div', 'kamlista'), kp = $('figure'), v = $('canvas'), al = $('figcaption'), ures = $('p', 'nincskep'); let most = KAMERAK.find(k => latja(k)) || KAMERAK[0]; v.width = 480; v.height = 270; v.setAttribute('role', 'img');
  const rajz = () => { const jo = latja(most); v.hidden = !jo; ures.hidden = jo; ures.textContent = most.nema || 'Itt még senki nem kapcsolt villanyt. Sötétben a kamera nem lát.'; al.textContent = `${most.id}   ${SZOBAK[most.sz]}   ${MA} ${oraja()}`; v.setAttribute('aria-label', `Élő kép: ${SZOBAK[most.sz]}`); if (jo) eloKep(most, v); for (const b of l.children) b.setAttribute('aria-current', String(b.dataset.k === most.id)); };
  for (const k of KAMERAK) { const b = $('button', latja(k) ? '' : 'sotet'); b.dataset.k = k.id; b.append($('b', '', k.id), $('span', '', SZOBAK[k.sz])); b.onclick = () => { most = k; rajz(); }; l.append(b); }
  kp.append(v, ures, al); d.append($('h3', '', 'Élő kép'), l, kp, $('p', 'jegyzet', 'Felvétel csak a földszinti folyosóról készül. A többi kamera élő képet ad, és semmit nem őriz meg.')); setTimeout(rajz); const t = setInterval(() => { if (!d.isConnected) return clearInterval(t); if (latja(most)) rajz(); }, 1000); return d;
}
export function portagep(el) {
  const fej = $('header'), cim = $('b', '', 'Őrszó házfelügyelet'), ora = $('span', 'ora', `${MA} ${oraja()}`), ki = $('button', 'bezar', 'Felállok a géptől'), nav = $('nav'), lap = $('div', 'lap'), k = $('input'); ki.onclick = zar; k.type = 'search'; k.placeholder = 'Keresés a gépen'; k.setAttribute('aria-label', 'Keresés a gépen'); nav.setAttribute('aria-label', 'A gép lapjai'); lap.tabIndex = 0;
  let most = 'attekintes'; const gomb = (id, nev) => { const b = $('button', '', nev); b.dataset.k = id; b.onclick = () => { k.value = ''; valt(id); }; nav.append(b); };
  const attekintes = () => { const b = (id, n, ...r) => { const d = $('button', 'csempe'); d.append($('h3', '', n), ...r.map(s => $('p', '', s))); d.onclick = () => valt(id); return d; }, r = $('div', 'csempek'), e = BENT.length + 1; r.append(b('belepteto', 'Beléptető', `Pénteki napló: ${sorok(NAPLO).length - 1} sor`, `Mai napló: ${MAI_NAPLO.length} sor`), b('bent', 'Ki van bent?', `${e} ember van a házban, Önnel együtt.`), b('uzenofal', 'Üzenőfal', `${UZENOFAL[0][1]}, ${UZENOFAL[0][0]}`, UZENOFAL[0][2]), b('idojaras', 'Időjárás', `${IDOJARAS[0][0]}: ${IDOJARAS[0][1]}, ${IDOJARAS[0][2]}`), b('futes', 'Fűtés', 'A kazán üzemel, 1,5 bar.'), b('ajtok', 'Ajtók', `Nyitva: ${ajtosor().filter(s => s[2] === 'nyitva').length}`), b('kamera', 'Kamera', `${KAMERAK.length} kamera, élő kép`, 'Felvétel: földszinti folyosó'), b('telefon', 'Telefon', 'Info vonal: 211')); return r; };
  const valt = id => { most = id; for (const b of nav.children) b.setAttribute('aria-current', String(b.dataset.k === id)); lap.replaceChildren(...(id === 'attekintes' ? [attekintes()] : [...(id === 'kamera' ? [elo()] : []), ...LAPOK[id].reszek().map(tabla)])); lap.scrollTop = 0; };
  const keres = () => { const m = k.value.trim().toLocaleLowerCase('hu'); if (m.length < 2) return valt(most); const t = Object.values(LAPOK).flatMap(l => l.reszek().map(([c, f, s]) => [`${l.nev}: ${c}`, f, s.filter(r => r.join(' ').toLocaleLowerCase('hu').includes(m))])).filter(r => r[2].length); lap.replaceChildren(...(t.length ? t.map(tabla) : [$('p', 'ures', 'Erre a gép nem talált semmit.')])); };
  k.oninput = keres; gomb('attekintes', 'Áttekintés'); for (const id in LAPOK) gomb(id, LAPOK[id].nev); fej.append(cim, k, ora, ki); const test = $('div', 'kozep'); test.append(nav, lap); el.append(fej, test); valt('attekintes');
}
