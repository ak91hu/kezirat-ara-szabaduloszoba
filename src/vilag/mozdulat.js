// Egyéni mozgás: ugyanabból a felvételből mindenkinek saját járása, tartása és kézmozgása készül.
import * as THREE from 'three';
const { Quaternion: Q, Vector3: V } = THREE, FOK = Math.PI / 180;
// sz: lépés percenként; lab, kar (bal, jobb), csipo, torzs: a kilengés aránya; dol: előredőlés, fej: a fej oldalra billentése (fok)
// allas: álló tartások, a: a tempójuk; besz: beszéd közbeni kézmozdulatok, g: a nagyságuk, sz2: szünet két mozdulat között (mp); kez: hol tartja a kezét, amikor áll
export const MOZGASOK = {
  portas: { sz: 84, lab: 0.76, kar: [0.6, 0.7], csipo: 0.6, torzs: 0.5, dol: 2, fej: 1, allas: ['all', 'sem'], a: 0.86, besz: ['legy', 'bolint'], g: 0.8, sz2: 3.4, kez: 'hatul' },
  takarito: { sz: 104, lab: 0.84, kar: [0.75, 0.45], csipo: 0.7, torzs: 0.7, dol: 3, fej: -2, allas: ['sem', 'var'], a: 1, besz: ['vallvon', 'legy', 'beszel'], g: 1, sz2: 1.4 },
  iren: { sz: 78, lab: 0.66, kar: [0.45, 0.45], csipo: 0.5, torzs: 0.4, dol: 6, fej: 3, allas: ['var', 'all'], a: 0.76, besz: ['bolint', 'kosz'], g: 0.65, sz2: 4, kez: 'elol' },
  tibor: { sz: 100, lab: 1.03, kar: [1, 0.85], csipo: 0.55, torzs: 0.6, dol: -2, fej: 0, allas: ['var', 'sem', 'un'], a: 1.05, besz: ['beszel', 'mutat', 'legy', 'vallvon'], g: 1.1, sz2: 1 },
  bori: { sz: 108, lab: 0.9, kar: [0.6, 0.6], csipo: 0.65, torzs: 0.6, dol: 2, fej: -4, allas: ['un', 'sem'], a: 1, besz: ['vallvon', 'bolint'], g: 0.8, sz2: 3 },
  judit: { sz: 112, lab: 0.86, kar: [0.5, 0.5], csipo: 0.6, torzs: 0.5, dol: -2, fej: 1.5, allas: ['var', 'all'], a: 0.95, besz: ['legy', 'mutat', 'bolint'], g: 0.75, sz2: 2.6, kez: 'elol' },
  futo: { sz: 86, lab: 1.0, kar: [0.8, 0.9], csipo: 0.6, torzs: 0.65, dol: 4, fej: 0, allas: ['all', 'un'], a: 0.88, besz: ['bolint', 'vallvon'], g: 0.8, sz2: 3.6 },
  hangmester: { sz: 94, lab: 0.92, kar: [0.8, 0.6], csipo: 0.6, torzs: 0.7, dol: 2, fej: 5, allas: ['un', 'var', 'sem'], a: 0.94, besz: ['bolint', 'beszel'], g: 0.8, sz2: 2.8 },
  gyakornok: { sz: 116, lab: 0.94, kar: [1, 1.05], csipo: 0.75, torzs: 0.8, dol: 1, fej: -3, allas: ['sem', 'all', 'var'], a: 1.08, besz: ['kosz', 'beszel', 'vallvon'], g: 1, sz2: 1.2 },
  amina: { sz: 92, lab: 0.96, kar: [0.65, 0.7], csipo: 0.7, torzs: 0.55, dol: -2, fej: 2, allas: ['all', 'var'], a: 0.9, besz: ['kosz', 'legy'], g: 0.85, sz2: 2.8 },
  dorka: { sz: 110, lab: 0.92, kar: [0.35, 0.8], csipo: 0.85, torzs: 0.5, dol: -3, fej: 0, allas: ['var', 'sem'], a: 1, besz: ['mutat', 'legy', 'beszel'], g: 0.95, sz2: 1.7 },
  sara: { sz: 111, lab: 0.88, kar: [0.75, 0.4], csipo: 0.7, torzs: 0.75, dol: 3, fej: -5, allas: ['un', 'sem', 'var'], a: 1.1, besz: ['mutat', 'vallvon', 'kosz'], g: 1, sz2: 1.3 },
  kristof: { sz: 96, lab: 1.02, kar: [0.7, 0.75], csipo: 0.5, torzs: 0.45, dol: -1, fej: 0, allas: ['var', 'all'], a: 0.92, besz: ['mutat', 'bolint', 'beszel'], g: 0.8, sz2: 2.4 },
  zoltan: { sz: 88, lab: 0.84, kar: [0.5, 0.5], csipo: 0.5, torzs: 0.45, dol: 3, fej: 3, allas: ['all', 'var'], a: 0.82, besz: ['bolint', 'legy', 'kosz'], g: 0.75, sz2: 3.4, kez: 'hatul' },
  rita: { szemuveg: true, sz: 98, lab: 0.92, kar: [0.8, 0.8], csipo: 0.8, torzs: 0.5, dol: -1, fej: 4, allas: ['all', 'var'], a: 0.88, besz: ['kosz', 'legy', 'vallvon'], g: 0.9, sz2: 2.2 },
  andras: { sz: 106, lab: 0.96, kar: [0.65, 0.8], csipo: 0.55, torzs: 0.6, dol: 5, fej: -1, allas: ['un', 'sem'], a: 1.12, besz: ['legy', 'vallvon', 'mutat'], g: 0.9, sz2: 1.1 },
  adam: { szemuveg: true, sz: 97, lab: 0.95, kar: [0.85, 0.8], csipo: 0.6, torzs: 0.55, dol: -1, fej: 2.5, allas: ['un', 'all', 'sem'], a: 1.02, besz: ['vallvon', 'legy', 'bolint'], g: 0.9, sz2: 2 },
  petra: { sz: 103, lab: 0.93, kar: [0.7, 0.75], csipo: 0.75, torzs: 0.6, dol: 0, fej: -2, allas: ['all', 'un'], a: 0.97, besz: ['legy', 'bolint', 'mutat'], g: 0.85, sz2: 2.1 },
  mori: { sz: 82, lab: 0.72, kar: [0.4, 0.55], csipo: 0.5, torzs: 0.42, dol: 5, fej: -1.5, allas: ['all', 'var'], a: 0.8, besz: ['bolint', 'kosz', 'mutat'], g: 0.6, sz2: 3.7, kez: 'elol' },
  bela: { sz: 87, lab: 0.9, kar: [0.6, 0.65], csipo: 0.55, torzs: 0.5, dol: 2, fej: 1.5, allas: ['all', 'un'], a: 0.84, besz: ['bolint', 'vallvon'], g: 0.75, sz2: 3.1 },
  dezi: { sz: 105, lab: 0.87, kar: [0.55, 0.65], csipo: 0.7, torzs: 0.5, dol: -1, fej: -1, allas: ['var', 'all'], a: 1, besz: ['mutat', 'bolint', 'legy'], g: 0.85, sz2: 2 },
  sanyi: { sz: 114, lab: 0.91, kar: [0.9, 0.85], csipo: 0.6, torzs: 0.7, dol: 3, fej: -2.5, allas: ['un', 'sem'], a: 1.08, besz: ['vallvon', 'beszel'], g: 0.95, sz2: 1.5 },
  samuel: { sz: 90, lab: 1.01, kar: [0.55, 0.6], csipo: 0.5, torzs: 0.45, dol: -2, fej: 0, allas: ['all', 'var'], a: 0.86, besz: ['legy', 'bolint', 'kosz'], g: 0.75, sz2: 2.9 },
  ede: { sz: 85, lab: 0.95, kar: [0.75, 0.6], csipo: 0.65, torzs: 0.55, dol: -2, fej: 3.5, allas: ['un', 'all'], a: 0.85, besz: ['bolint', 'mutat'], g: 0.8, sz2: 3.3 },
  tarik: { sz: 99, lab: 0.97, kar: [0.85, 0.9], csipo: 0.6, torzs: 0.65, dol: 1, fej: -0.5, allas: ['sem', 'un'], a: 0.98, besz: ['beszel', 'vallvon', 'bolint'], g: 0.95, sz2: 1.9 },
  somi: { sz: 109, lab: 0.93, kar: [0.95, 0.95], csipo: 0.65, torzs: 0.75, dol: 2, fej: 0.5, allas: ['all', 'sem'], a: 1.06, besz: ['vallvon', 'kosz', 'beszel'], g: 1, sz2: 1.6 },
  hari: { sz: 101, lab: 0.89, kar: [0.6, 0.7], csipo: 0.55, torzs: 0.5, dol: 2, fej: -1.5, allas: ['var', 'sem'], a: 1.03, besz: ['legy', 'vallvon'], g: 0.85, sz2: 1.8 },
  arjun: { sz: 107, lab: 0.9, kar: [0.7, 0.65], csipo: 0.55, torzs: 0.6, dol: 4, fej: 2, allas: ['sem', 'un'], a: 1.07, besz: ['vallvon', 'mutat', 'legy'], g: 0.9, sz2: 1.4 }
};
export const felso = nev => /^(Neck|Head|(Left|Right)(Shoulder|Arm|ForeArm|Hand))/.test(nev);
const reszAranya = (c, p) => { const o = /^Left/.test(c) ? 0 : 1; return /Shoulder|Arm|Hand/.test(c) ? p.kar?.[o] ?? 1 : /UpLeg|Leg|Foot|Toe/.test(c) ? p.lab ?? 1 : /Hips/.test(c) ? p.csipo ?? 1 : /Spine/.test(c) ? p.torzs ?? 1 : 1; };
const q = new Q(), a = new Q(), d = new Q(), E0 = new Q(), X = new V(1, 0, 0), Z = new V(0, 0, 1);
// A középhelyzet körüli kilengést arányosan szűkíti, majd hozzáadja az egyéni tartást. A ciklus eleje és vége így is egybeesik.
export function egyeni(klip, p) {
  const k = klip.clone(); for (const t of k.tracks) {
    const [c, mi] = t.name.split('.'), r = reszAranya(c, p), v = t.values = Float32Array.from(t.values), n = v.length / t.getValueSize();
    if (mi === 'position') { const m = [0, 0, 0]; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m[j] += v[i * 3 + j] / n; for (let i = 0; i < n; i++) { v[i * 3] = m[0] + (v[i * 3] - m[0]) * r; v[i * 3 + 1] = m[1] + (v[i * 3 + 1] - m[1]) * (p.lab ?? 1); } continue; }
    if (mi !== 'quaternion') continue; const m = new Q(0, 0, 0, 0); q.fromArray(v, 0); const e = q.clone(); for (let i = 0; i < n; i++) { q.fromArray(v, i * 4); const s = q.dot(e) < 0 ? -1 : 1; m.set(m.x + q.x * s, m.y + q.y * s, m.z + q.z * s, m.w + q.w * s); } m.normalize();
    const tart = new Q(); if (/^Spine2?$/.test(c)) tart.setFromAxisAngle(X, (p.dol || 0) / 2 * FOK); else if (c === 'Head') tart.setFromAxisAngle(Z, (p.fej || 0) * FOK).multiply(q.setFromAxisAngle(X, -(p.dol || 0) * 0.7 * FOK));
    a.copy(m).invert(); for (let i = 0; i < n; i++) { d.fromArray(v, i * 4).premultiply(a); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w); if (r <= 1) d.slerp(E0, 1 - r); else { const w = 2 * Math.acos(Math.min(1, d.w)), h = Math.hypot(d.x, d.y, d.z); if (h > 1e-6) d.setFromAxisAngle(new V(d.x / h, d.y / h, d.z / h), w * r); } d.premultiply(m).multiply(tart).toArray(v, i * 4); }
  } return k;
}
// Alsó és felső test külön: beszéd közben csak a karok és a fej gesztikulálnak, a derék és a láb nyugodtan áll.
export function ketfele(klip) { const f = klip.clone(), l = klip.clone(); f.tracks = f.tracks.filter(t => felso(t.name.split('.')[0])); l.tracks = l.tracks.filter(t => !felso(t.name.split('.')[0])); f.name += ':felso'; l.name += ':also'; return [l, f]; }
const kozt = THREE.MathUtils.clamp, simul = t => t * t * (3 - 2 * t);
// Egy láb helye a fokok fölött: csak attól függ, hol tart a test, ezért a letett talp nem csúszhat el.
export function labhely(c, par, ki) { const h = (c + 0.1 - par) / 2, m = Math.floor(h), f = (h - m) * 2, k = 2 * m + par, s = f < 1.2 ? 0 : (f - 1.2) / 0.8, y = j => kozt(j + 1, 0, 12) / 6; ki.c = k + 0.5 + 2 * simul(kozt((s - 0.12) / 0.88, 0, 1)); ki.y = y(k) + (y(k + 2) - y(k)) * simul(kozt(s * 1.3, 0, 1)) + 0.044 * Math.sin(Math.PI * s); ki.all = !s; return ki; }
