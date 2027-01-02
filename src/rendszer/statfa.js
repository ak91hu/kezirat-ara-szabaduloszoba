// A statisztika számfái. A játék és a szerver ugyanezzel fésül össze, ezért itt nincs böngésző- vagy tárolókód.
// Három fa: o összeadódó számok, mn legkorábbi, mx legkésőbbi időpontok. Így két lap vagy két gép adata egyszerűen összefésülhető.
export const fa = v => v && typeof v === 'object' && !Array.isArray(v);
export const ures = () => ({ v: 1, az: Math.random().toString(36).slice(2, 12), o: {}, mn: {}, mx: {} });
// Csak véges, nem negatív számok és fák maradhatnak meg; minden más sérülés.
const tiszta = t => Object.fromEntries(Object.entries(fa(t) ? t : {}).map(([k, v]) => [k, fa(v) ? tiszta(v) : v]).filter(([k, v]) => k !== '__proto__' && (fa(v) || (Number.isFinite(v) && v >= 0))));
export const rendez = s => (s?.v === 1 && typeof s.az === 'string' && fa(s.o) ? { v: 1, az: s.az, o: tiszta(s.o), mn: tiszta(s.mn), mx: tiszta(s.mx) } : null);
export const fesul = (a, b, f) => { const ki = { ...a }; for (const [k, v] of Object.entries(b)) ki[k] = fa(v) ? fesul(fa(ki[k]) ? ki[k] : {}, v, f) : typeof ki[k] === 'number' ? f(ki[k], v) : v; return ki; };
export const osszead = (a, b) => ({ v: 1, az: a.az, o: fesul(a.o, b.o, (x, y) => x + y), mn: fesul(a.mn, b.mn, Math.min), mx: fesul(a.mx, b.mx, Math.max) });
// Ugyanannak a gyűjtésnek két példánya: minden számból a nagyobb a teljesebb.
export const teljesebb = (a, b) => ({ ...a, o: fesul(a.o, b.o, Math.max), mn: fesul(a.mn, b.mn, Math.min), mx: fesul(a.mx, b.mx, Math.max) });
export const jatekido = s => s?.o?.mind?.ido?.ossz || 0;
