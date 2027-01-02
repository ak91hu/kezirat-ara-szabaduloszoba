// Az Info vonal bemondásai: ugyanebből dolgozik a játék és a hangkészítő.
export const INFOUDV = 'Üdvözöljük az Őrszó Könyvkiadó Info vonalán. Hívása számunkra fontos.';
export const infoItt = p => `Ön jelenleg ennél a rejtélynél tart: ${p.nev}${/[?!.]$/.test(p.nev) ? '' : '.'}`;
export const INFOMENU = 'Ha szeretné tudni, mi a feladat, nyomja meg az 1-es gombot. Hogy hol keresse a nyomokat: 2-es. Részletes útmutatásért a következő lépéshez: 3-as. A teljes megoldásért: 4-es. Ismétléshez: 5-ös. Másik rejtélyhez nyomjon csillagot. Ha a Segéddel beszélne: 0.';
export const infoSor = (p, n) => (n === 1 ? p.cel : n === 2 ? p.hol : p.tipp);
export const KOZOS = [INFOUDV, INFOMENU, 'Most nincs nyitott rejtély. A viszonthallásra.', 'A megoldás most nem érhető el.'];
