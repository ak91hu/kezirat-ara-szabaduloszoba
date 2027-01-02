// Hibakezelés: egy helyen dől el, mi történt, és mit tehet a játékos. Megoldás, kulcs és mentés sosem kerül a hibajegyzékbe.
export class Hiba extends Error { constructor(fajta, m, ujra = false) { super(m); this.fajta = fajta; this.ujra = ujra; } }
const varj = ms => new Promise(r => setTimeout(r, ms));
export function hibaFajta(e) {
  if (e?.fajta) return e.fajta; const s = `${e?.name || ''} ${e?.message || e || ''}`;
  if (/webgl|graphics context/i.test(s)) return 'webgl';
  if (/memory|allocation failed|QuotaExceeded/i.test(s)) return 'memoria';
  if (/fetch|network|load failed|TimeoutError|AbortError|responded with|dynamically imported/i.test(s)) return 'halozat';
  return 'egyeb';
}
const LAPOK = {
  webgl: ['A böngésző nem tud térben rajzolni.', ['A böngésző beállításaiban kapcsold be a grafikus (hardveres) gyorsítást, és indítsd újra a böngészőt.', 'Frissítsd a böngészőt és a videokártya illesztőprogramját.', 'Ha így sem megy, próbáld meg egy másik böngészőben.']],
  halozat: ['Megszakadt a kapcsolat, és a ház egy része nem érkezett meg.', ['Nézd meg, van-e internet.', 'Aztán próbáld újra: ami már megjött, azt nem kell még egyszer letölteni.']],
  szerver: ['Nem érem el a kiadó szerverét.', ['A mentésed megvan ezen a gépen.', 'Várj egy percet, aztán próbáld újra.']],
  memoria: ['A gépnek kevés a szabad memóriája.', ['Csukj be néhány böngészőlapot és programot.', 'A beállításokban válaszd az alacsony képminőséget.']],
  egyeb: ['Valami elromlott, mielőtt kinyílt volna a ház.', ['Próbáld újra.', 'Ha megint ez történik, töltsd le a hibajegyzéket. Abból látszik, hol akadt el.']]
};
export const hibaLap = e => { const fajta = hibaFajta(e), [cim, tanacs] = LAPOK[fajta] || LAPOK.egyeb; return { fajta, cim, tanacs }; };
// Átmeneti hibánál néhányszor újra, egyre hosszabb szünettel; a végleges hibát azonnal továbbadja.
export async function ujra(fn, { db = 3, szunet = 400, ido = 0, kell = () => true } = {}) {
  for (let i = 1; ; i++) {
    let o; try { return await (ido ? Promise.race([fn(), new Promise((_, r) => { o = setTimeout(() => r(new Hiba('halozat', 'Időtúllépés.', true)), ido); })]) : fn()); }
    catch (e) { if (i >= db || !kell(e)) throw e; await varj(szunet * 2 ** (i - 1)); } finally { clearTimeout(o); }
  }
}
// Letöltés időkorláttal: a félbemaradt kérés nem lóg örökké.
export async function keres(url, o = {}, ido = 12000) {
  let r; try { r = await fetch(url, { ...o, signal: AbortSignal.timeout(ido) }); } catch (e) { throw new Hiba('halozat', `${url}: ${e.name === 'TimeoutError' ? 'időtúllépés' : 'nincs kapcsolat'}`, true); }
  if (!r.ok) throw new Hiba(r.status >= 500 || r.status === 429 ? 'szerver' : 'kérés', `${url}: ${r.status}`, r.status >= 500 || r.status === 429); return r;
}
export const letoltve = (url, ido) => ujra(() => keres(url, {}, ido), { kell: e => e.ujra });
const lista = [];
export function feljegyez(hol, e) { const m = String(e?.message || e).slice(0, 300), u = lista.at(-1); if (u?.m === m && u.hol === hol) { u.db++; return; } lista.push({ t: new Date().toISOString(), hol, m, hely: String(e?.stack || '').split('\n').slice(1, 5).map(s => s.trim().replace(/\?[^:)]*/g, '')).join(' | '), db: 1 }); if (lista.length > 30) lista.shift(); }
export const hibalista = () => lista;
export const hibajegyzek = () => `A kézirat ára – hibajegyzék\nBöngésző: ${globalThis.navigator?.userAgent || '–'}\n\n${lista.map(h => `${h.t}  ${h.hol}${h.db > 1 ? ` (${h.db} alkalommal)` : ''}\n  ${h.m}\n  ${h.hely}`).join('\n') || 'Eddig nem történt hiba.'}\n`;
