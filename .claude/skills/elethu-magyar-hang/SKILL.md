---
name: elethu-magyar-hang
description: Élethű, szereplőnként eltérő magyar férfi és női beszédhang készítése (ElevenLabs), szereposztással és soronkénti játékutasítással. Akkor használd, ha új mondat, szereplő vagy bemondás kerül a játékba, vagy ha egy hang gépies.
---
# Élethű magyar hang

1. A szöveg a tartalomfájlokban él. Szerep = a sor eleje (`DÉNES: …`), szerep nélkül az Info vonal beszél.
2. Szereposztás: `content/szereposztas.js`. Egy szereplő = egy hang, mindig ugyanaz.
3. Az előadásmód angol jel szögletes zárójelben a sor előtt: `[tired] [quietly]` jó, `[dramatically]` rossz. Legfeljebb kettő, és a kimondás módját írja le, ne mozdulatot.
4. Késői sor utasítása csak a `private/content/rendezes.js`-be kerülhet.
5. Próba kérés nélkül: `node tools/hang/general.mjs minden --proba`. Készítés: `npm run hangok` (`tortenet`, `info` vagy `minden`). Megszakítás után folytatható.
6. Hallgasd meg mindet. Ha egy mondat rossz: töröld a bejegyzését a jegyzékből, írd át a stílusát, futtasd újra.

A kulcs (`ELEVENLABS_API_KEY`) a `.env` fájlban van, az `onboard connect` tette oda. Soha ne kérd el, ne írd ki. Felvétel híján a játék feliratot mutat, gépi felolvasót nem.
