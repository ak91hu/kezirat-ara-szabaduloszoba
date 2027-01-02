import { kezel } from '../_mag.js';
import { kezelUzem, MERETHATAR } from '../_uzem.js';
export async function onRequestPost({ request, env, params }) {
  const ut = [].concat(params.ut).join('/'), nemTarol = { headers: { 'cache-control': 'no-store' } };
  if (+request.headers.get('content-length') > MERETHATAR) return Response.json({ hiba: 'Túl nagy kérés.' }, { status: 413 });
  let be; try { be = await request.json(); } catch { return Response.json({ hiba: 'Hibás kérés.' }, { status: 400 }); }
  const uz = await kezelUzem(ut, be, { db: env.ADATTAR, kulcs: env.UZEMELTETO_KULCS, jegy: request.headers.get('authorization'), cim: request.headers.get('cf-connecting-ip') });
  if (uz) return Response.json(uz[1], { status: uz[0], ...nemTarol });
  if (!env.STATE_SIGNING_KEY) return Response.json({ hiba: 'Hiányzik a STATE_SIGNING_KEY.' }, { status: 500 });
  const ki = await kezel(ut, be, env.STATE_SIGNING_KEY);
  return ki ? Response.json(ki, nemTarol) : Response.json({ hiba: 'Nincs ilyen végpont.' }, { status: 404 });
}
