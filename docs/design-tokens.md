# Tervezési értékek

| Név | Érték | Hol |
| --- | --- | --- |
| `--arany` | `#a5813f` | `src/ui/stilus.css` |
| `--bordo2` | `#6b2a2c` | `src/ui/stilus.css` |
| `--bordo` | `#4a1518` | `src/ui/stilus.css` |
| `--ejjel` | `#0e0c0b` | `src/ui/stilus.css` |
| `--gep` | `"Courier Prime",monospace` | `src/ui/stilus.css` |
| `--halk` | `#6d6050` | `src/ui/stilus.css` |
| `--konyv` | `"EB Garamond",Georgia,serif` | `src/ui/stilus.css` |
| `--meret` | `1` | `src/ui/stilus.css` |
| `--papir2` | `#d8ccb0` | `src/ui/stilus.css` |
| `--papir` | `#e8dfc9` | `src/ui/stilus.css` |
| `--tinta` | `#231c16` | `src/ui/stilus.css` |
| `--ui` | `"IBM Plex Sans",system-ui,sans-serif` | `src/ui/stilus.css` |

- Anyagok: papír, bakelit, képernyő, ceruza. Nincs üveghatás, izzó körvonal, pontszám.
- Címlap: esős esti utca a nyitott kapuval (`public/assets/cim/haz.webp`), végig állókép, fölötte csak betű (IM Fell Double Pica, `--fell`). Betöltés közben egy sorban a nyomda munkarendje fut (Szedés, Tördelés, Festékezés, Levonat).
- Alsó tálca (`--tal`): balra a teendő kézírásos cetlije, jobbra az eszközök. Az ikonok a játék saját 3D tárgyairól készülnek betöltéskor. A teendő sosem mond számot, és nem árulja el, mennyi van hátra.
- A ház historizáló, a technika 2026-os: lapos monitorok, kártyaolvasók, forgókaros beléptető (`src/vilag/korszeru.js`).
- Gomb: kézzel vágott papírcsík írógépbetűvel, rámutatva piros ceruzavonal (`--firka`). Papírszemcse: `--szemcse`. Javítópiros: `--piros` `#b01c18`.
- Betűk: könyvbetű (EB Garamond), írógép (Courier Prime), felület (IBM Plex Sans); kézírás szereplőnként egy.
- Irat betűmérete 1080p-n legalább 18 képpont. A felület mérete a beállításokban nagyítható.
- Dosszié: balra mappafülek, középen a lapok valódi bélyegképei, jobbra olvasólap könyvbetűvel (legalább 18 képpont). Az olvasatlan lapot piros ceruzás „új” jelöli. Számláló nincs. Nagy nézetben nyíllal lapozható, az Esc egy szintet lép vissza.
- Tárgy csak alátámasztva, átfedés nélkül állhat; kép és felirat előtt nem állhat semmi (`tests/e2e/mertan.js`, `tests/e2e/helyek.spec.js`).
- Kopás: `src/vilag/kopas.js` ad karcot, koszt és repedést a tárgyaknak, darabonként más erővel. Óra, kép, felirat és irat ép marad.

## Célpont, bútor, kamera

- **Célpont:** 38 képpontos, sötét szegélyű jel a képernyő közepén, amely a teendő szerint vált (szem, kéz, ajtó, tolás, beszéd, ceruza). Alatta a tárgy neve és az ige. Másfél másodperc után halványodik, hogy ne takarjon.
- **Bútor:** diófa, bőr- vagy filcbetét, kopott réz (`src/vilag/irodabutor.js`). A mai technika (gép, monitor, kamera) erre kerül rá; mai irodabútor nincs.
- **Ablak:** ólomüveg felülvilágító, faragott tok (`src/vilag/ablakdisz.js`). A díszesebb szobákban dió, máshol elefántcsont.
- **Kamerakép:** 480 × 270, szürkészöld, soros, másodpercenként frissül. Ahol a játékos még nem járt, ott sötét.
