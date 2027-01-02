---
name: mozgas-biomechanika
description: Szereplők, kezek és ajtók mozgásának elkészítése és ellenőrzése Three.js-ben (járásciklus, IK, ízülethatár, időeltolás). Akkor használd, ha bármi mozog és hihetőnek kell lennie, vagy ha a láb csúszik, az ízület ugrik, a mozdulat gépies.
---
# Mozgás biomechanikai alapon

1. **Előbb a valóság.** Írd le számokkal a mozgást: lépésszám percenként, lépéshossz, törzsdőlés, mekkora ív, mennyi idő. Csak ezután kódolj.
2. **Paraméterek egy helyen:** `lepesszam`, `lepeshossz`, `doles`, `karlenges`. Sebesség = lépésszám × lépéshossz / 60, ne két külön állítható szám legyen.
3. **Ízülethatár mindenhol.** Térd és könyök egy irányba hajlik (0–150°), a csukló legfeljebb ±70°, az ujj ízületenként 0–95°.
4. **Láb: IK, csípő: FK.** A talajon álló láb világkoordinátája rögzített. A test mozog fölötte.
5. **Ellenmozgás:** a medence és a mellkas ellentétesen fordul, a fej a világhoz képest marad stabil.
6. **Időeltolás a láncban:** váll → könyök → csukló, nagyjából 40–80 ms késéssel. Egyszerre induló ízületek = bábu.
7. **Automatikus próba:** (a) talajon álló láb elcsúszása < 5 mm, (b) ízület szögsebessége két kocka közt nem ugrik, (c) a ciklus első és utolsó póza egyezik.

## Ebben a projektben
- Alak és kéz: `src/vilag/alak.js`. Időzítés: `animal(ms, f)` a `src/jatek.js`-ben, mindig lassuló görbével.
- Fejmozgás: legfeljebb 2 cm, kikapcsolható (`A.beall.fejmozgas`).
- Nehéz tárgy (prés, rács) lassan indul, a végén megáll; könnyű (papír) gyorsan indul.

Forrás: maxt3chno hét tippje; további olvasnivaló: `na-bey/gait-motion` (MIT). Kódot nem vettünk át.
