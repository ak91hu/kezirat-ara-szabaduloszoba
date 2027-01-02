import { A, ment, kuld, kesobbi } from './allapot.js';
import { Hiba, feljegyez, keres, ujra } from './hiba.js';
// Az ellenőrzés mellékhatás nélküli, ezért átmeneti hibánál nyugodtan ismételhető.
const hiv = (ut, be) => ujra(async () => { const r = await keres('/api/' + ut, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: A.token, ...be }) }); try { return await r.json(); } catch { throw new Hiba('szerver', `/api/${ut}: olvashatatlan válasz`, true); } }, { db: 3, szunet: 500, kell: e => e.ujra });
const baj = e => { feljegyez('szerver', e); kuld('szerverhiba', e.fajta); };
const atvesz = cs => { if (cs) Object.assign(kesobbi, cs); };
// Megkezdett játéknál a folytatás szövege a szerverről jön: nélküle a ház hiányos lenne, ezért a hiba továbbmegy a betöltőhöz.
export async function indul() {
  if (!A.token) return;
  try { const r = await hiv('allapot', {}); if (r.megoldva.length >= A.megoldva.length) A.megoldva = r.megoldva; atvesz(r.csomag); }
  catch (e) { feljegyez('szerver', e); throw new Hiba('szerver', e.message); }
}
// A választ a szerver bírálja el. Siker esetén a következő rész tartalma is innen jön.
const futo = new Set();
export async function ellenoriz(feladat, valasz) {
  if (A.megoldva.includes(feladat)) return { ok: false, mar: true };
  const k = feladat + JSON.stringify(valasz); if (futo.has(k)) return { ok: false, mar: true };
  futo.add(k);
  try {
    const r = await hiv('ellenoriz', { feladat, valasz });
    if (r.ok) { A.token = r.token; A.megoldva = r.megoldva; atvesz(r.csomag); ment(); kuld('megoldva', feladat); }
    kuld('proba', feladat, !!r.ok, valasz); return r;
  } catch (e) { baj(e); return { ok: false, hiba: true }; } finally { futo.delete(k); }
}
export const megoldas = async feladat => { try { const r = await hiv('megoldas', { feladat }); Object.assign(kesobbi.hangok, r.hangok); return r.szoveg; } catch (e) { feljegyez('szerver', e); return null; } };
export const befejezes = async melyik => (await hiv('befejezes', { melyik })).befejezes;
