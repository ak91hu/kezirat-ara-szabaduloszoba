// Közös ábrák és számkiírások a játékos és az üzemeltető statisztikájához.
const $ = (t, k, sz) => { const e = document.createElement(t); if (k) e.className = k; if (sz != null) e.textContent = sz; return e; };
export const HO = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'], ket = n => String(n).padStart(2, '0');
export const tartam = mp => { const s = Math.round(mp), o = s / 3600 | 0, p = s % 3600 / 60 | 0; return o ? `${o} óra${p ? ` ${p} perc` : ''}` : p ? `${p} perc${p < 10 && s % 60 ? ` ${s % 60} mp` : ''}` : `${s} mp`; };
export const pontosan = mp => { const s = Math.round(mp), l = [[s / 3600 | 0, 'óra'], [s % 3600 / 60 | 0, 'perc'], [s % 60, 'másodperc']].filter(x => x[0]); return l.map(x => x.join(' ')).join(' ') || 'egy pillanat'; };
export const datum = (t, ora = true) => { const d = new Date(t); return `${d.getFullYear()}. ${HO[d.getMonth()]} ${d.getDate()}.${ora ? ` ${ket(d.getHours())}:${ket(d.getMinutes())}` : ''}`; };
export const tavolsag = m => (m < 1000 ? `${Math.round(m)} méter` : `${(m / 1000).toFixed(1).replace('.', ',')} kilométer`), szam = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' '), ossz = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
export const MOD = { jaras: 'Járkálás, nézelődés', szerkezet: 'Szerkezetek előtt', irat: 'Irat vagy tárgy a kézben', beszelgetes: 'Beszélgetés', dosszie: 'Táblagép: dosszié, jegyzetek', telefon: 'Telefon, Info vonal', egyeb: 'Táska és egyéb', tetlen: 'Tétlenül, egy percnél tovább' };
export const SUGO = { seged: 'a Segédtől', info: 'az Info vonaltól', ember: 'a ház lakóitól' };

// Vízszintes sávok valódi táblázatban: a név, a sáv és a kiírt érték együtt olvasható, külön adattábla nem kell hozzá.
export function savok(fej, sorok) {
  const t = $('table', 'savok'), h = $('tr'); for (const f of fej) h.append($('th', '', f)); t.append($('thead')); t.tHead.append(h); const b = $('tbody'), max = Math.max(...sorok.map(s => s.ertek), 1e-9);
  for (const s of sorok) { const r = $('tr'), c = $('td', 'sav-c'), v = $('i'); v.style.width = `${Math.max(0.4, s.ertek / max * 100)}%`; c.append(v); r.append($('th', '', s.nev), c, ...s.adat.map(a => $('td', '', a))); b.append(r); } t.append(b); return t;
}
// Oszlopok: rámutatva vagy billentyűvel rálépve a fejlécben olvasható a pontos érték.
export function oszlopok(nev, l, alap, { ir = tartam, semmi = 'nem játszottál', lepcso = [60, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400, 172800, 360000, 720000, 1800000, 3600000] } = {}) {
  const d = $('div', 'oszlopok'), ki = $('output', '', alap), racs = $('div', 'racs2'), max = Math.max(...l.map(x => x.ertek)), lep = lepcso.find(x => max / x <= 3) || lepcso.at(-1), teto = Math.ceil(max / lep || 1) * lep; d.setAttribute('role', 'group'); d.setAttribute('aria-label', nev);
  for (let v = lep; v <= teto; v += lep) { const q = $('span', 'vonal', ir(v)); q.style.bottom = `${v / teto * 100}%`; racs.append(q); }
  for (const x of l) { const b = $('button'), i = $('i'), mond = () => { ki.textContent = `${x.teljes}: ${x.ertek ? ir(x.ertek) : semmi}`; }; b.type = 'button'; i.style.height = x.ertek ? `max(3px,${x.ertek / teto * 100}%)` : '0'; b.append(i, $('small', '', x.jel)); b.setAttribute('aria-label', `${x.teljes}: ${x.ertek ? ir(x.ertek) : semmi}`); b.onpointerenter = b.onfocus = mond; b.onpointerleave = b.onblur = () => { ki.textContent = alap; }; racs.append(b); }
  racs.style.setProperty('--n', l.length); d.append(ki, racs); return d;
}
export const resz = (cim, ...t) => { const s = $('section'); s.append($('h3', '', cim), ...t); return s; };
