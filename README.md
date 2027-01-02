# A kézirat ára

**Éjszakai nyomozás egy budapesti könyvkiadóban.** Belső nézetes, valósághű, magyar nyelvű 3D játék a böngészőben.

> Négyen is magukat okolják a haláláért. Az ötödik hallgat.

[![Telepítés](https://github.com/ak91hu/kezirat-ara-szabaduloszoba/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/ak91hu/kezirat-ara-szabaduloszoba/actions/workflows/deploy.yml)
[![Éles oldal](https://img.shields.io/website?url=https%3A%2F%2Fkezirat-ara.pages.dev&label=j%C3%A1t%C3%A9k&up_message=el%C3%A9rhet%C5%91&down_message=nem%20el%C3%A9rhet%C5%91)](https://kezirat-ara.pages.dev)
[![Utolsó commit](https://img.shields.io/github/last-commit/ak91hu/kezirat-ara-szabaduloszoba?label=utols%C3%B3%20commit)](https://github.com/ak91hu/kezirat-ara-szabaduloszoba/commits/main)
![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?logo=threedotjs)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white)
![Nyelv: magyar](https://img.shields.io/badge/nyelv-magyar-7a1f1f)

## [Játék a böngészőben: kezirat-ara.pages.dev](https://kezirat-ara.pages.dev)

Asztali gép, egér és billentyűzet kell hozzá. Az első betöltés eltarthat egy-két percig.

![A címlap: esős pesti utca éjjel, előtérben egy kézirat a kövezeten](docs/kepek/cimlap.webp)

**Tartalom:** [A történet](#a-történet) · [Képek](#képek) · [Mit tud a játék](#mit-tud-a-játék) · [Irányítás](#irányítás) · [Technológia](#technológia) · [Futtatás helyben](#futtatás-helyben) · [Telepítés](#telepítés) · [Mappák](#mappák) · [Források és licencek](#források-és-licencek)

## A történet

2026 októbere. Az Őrszó Könyvkiadó alapítóját holtan találják a pincei kézirattárban, egy nappal azelőtt, hogy bejelentette volna, ki írta valójában a ház legnagyobb sikerét.

Te vagy a külső korrektor. Egyetlen éjszakád van, hogy tisztázd, mi mond ellent egymásnak a ház papírjaiban, és összeállítsd a dossziét. Reggel 9.40-re kérik a nyomozók.

*Ez a README nem árul el megoldást.*

## Képek

| | |
| --- | --- |
| ![A portás a pultja mögött, a falon festmény és kulcstábla](docs/kepek/portas.webp) | ![A fametsző a könyvkötészetben, mellette könyvprés](docs/kepek/fametszo.webp) |
| **A porta.** Itt kezdődik az éjszaka. | **A könyvkötészet.** A ház lakói megszólíthatók, és maguktól is beszélgetnek. |
| ![A nyugalmazott irattáros az olvasószoba könyvespolcai előtt](docs/kepek/irattaros.webp) | ![Kék folyosó, előtérben a játékos keze a zseblámpával](docs/kepek/zseblampa.webp) |
| **Az olvasószoba.** Alul a mostani teendő cetlije és az eszköztár. | **A földszinti folyosó.** A zseblámpát a játékos a kezében tartja. |
| ![A nyomda gerendás mennyezettel, papírkötegekkel és a gyorssajtóval](docs/kepek/nyomda.webp) | ![Az igazgatói iroda vörös falakkal és csillárral](docs/kepek/iroda.webp) |
| **A nyomda** | **Az igazgatói iroda** |
| ![A szerkesztőség íróasztalokkal és könyvespolcokkal](docs/kepek/szerkesztoseg.webp) | ![A kazánház a kazánnal és a csövekkel](docs/kepek/kazanhaz.webp) |
| **A szerkesztőség** | **A kazánház a pincében** |

A dossziéban minden megtalált irat gyorsnézettel látszik, mappánként rendezve:

![A dosszié: bal oldalt mappák, középen az iratok kis képei](docs/kepek/dosszie.webp)

## Mit tud a játék

- **Bejárható 3D épület:** porta, nyomda, szerkesztőség, hangszoba, igazgatói iroda, kézirattár, a második emeleten irodák, teakonyha, olvasószoba és berendezett mosdók, a földszinten ruhatár, könyvkötészet és vendégmosdók, az elsőn tárgyaló, a pincében kazánház
- **Élő ház:** tizenhét megszólítható férfi és nő, eltérő magassággal, saját emlékekkel; öten közülük nem állnak egy helyben, hanem a folyosókat járják, hol itt, hol ott ülnek le, egy ideges rádiós a lépcsőházban jár fel és alá, egy színésznő az előtérben várakozik; mindenkinek saját arca, járása és kézmozdulatai vannak
- **Illemtudó ház:** aki rohangál, tör-zúz, dobálózik, a másik arcába világít vagy nyitva hagyja a mosdó ajtaját, arra kedvesen rászólnak; a megszólításokkal együtt kikapcsolható
- **Körbeforgatható makett a portán:** részletes homlokzat, tűzfal, udvar és berendezett belső; a szintekre kattintva előjön az alaprajzuk
- **Tárgyi nyomok:** a szobákban elhagyott apróságok; amit megnézel, azt leírod magadnak a dosszié Nyomok mappájába
- **Kamerarendszer:** a portás gépén élő kép a ház helyiségeiből, a mosdók kivételével
- **Tolható székek:** kattintásra félreállnak, és maguk előtt tolhatók
- **Alaprajzok a dossziéban:** szintenként és metszetben
- **Kézzelfogható rejtélyek:** csőposta, ólomszedés, árnyékmérés, magnószalag, öröknaptár
- **Fájlböngésző:** iratok, fényképek és hangfelvételek
- **Jegyzetek:** szöveg, rajz, nyomozótábla, idővonal
- **Segéd:** szabályalapú chatbot, amely kérésre az egész játékon végigvezet, mesterséges intelligencia nélkül
- **Info vonal (211-es mellék):** telefonos menü, amely mindig arról a rejtélyről beszél, amin a játékos éppen dolgozik, és minden lépéshez részletes útmutatást ad
- **Eszköztár a képernyő alján:** a mostani teendő cetlije, jegyzetfüzet, Info vonal, dosszié, táska, üzenetek, zseblámpa
- **Eligazító iratok a szobákban:** a megbízólevélből, cédulákból és házirendekből derül ki, mi a dolgod
- **Berendezett ház:** korabeli festmények és több mint száz tárgy, amelyet kézbe vehetsz, eldobhatsz vagy összetörhetsz
- **Zene:** baljós címdallam és ritkásan megszólaló aláfestés, külön hangerővel
- **Hangok:** mind a 24 helyiségnek saját folyamatos alapzaja és ritka neszei vannak; a lépés, az ajtó, a fiók, a szék és a ruha a saját anyagán szól, a szomszéd szobákból tompán áthallatszik a munka
- **Statisztika:** másodpercre pontos játékidő, naponta, óránként, helyiségenként és rejtélyenként, továbbá az, hogy hogyan játszott a játékos; a címlapról és a beállításokból nyílik, az adatok a böngészőben két helyen vannak elmentve, és fájlba is letölthetők
- **Üzemeltetői oldal** (`/uzemelteto`, kulccsal): minden játékos külön lapon, eseménynaplóval, téves válaszokkal, géppel és hibákkal; összesítve az is látszik, melyik rejtélynél akadnak el. A játék percenként küldi az adatokat véletlen azonosítóval; a címlap ezt megmondja, a játékos kikapcsolhatja és töröltetheti
- **Zseblámpa:** bekapcsoláskor a játékos a kezébe veszi, a fény a lámpa fejéből indul
- **Hirdetőtáblák:** a kifüggesztett papírok szobánként, téma szerint rendezve, parafatáblán
- **Döntések, amelyek számítanak**

## Irányítás

| Billentyű | Művelet |
| --- | --- |
| `W` `A` `S` `D` | Mozgás |
| Egér | Nézelődés |
| `Shift` | Gyorsabb járás |
| `C` | Guggolás |
| `Q` / `R` | Kihajolás balra / jobbra |
| `E` vagy bal kattintás | Tárgy felvétele, használata, szék odébb tolása; a célpont jele és felirata megmondja, mi fog történni |
| Bal kattintás vagy `G`, tárggyal a kézben | Eldobás (`E`: letétel) |
| Jobb gomb vagy `Z` nyomva tartva | Közelebbről nézed, ami előtted van (falra tűzött papírok) |
| Jobb gomb + egér, tárggyal a kézben | A kézben tartott tárgy forgatása |
| Görgő | Közelítés |
| `F` | Zseblámpa |
| `Tab` | Táblagép: fájlok, jegyzetek, Segéd |
| `J` | Jegyzetfüzet |
| `I` | Info vonal |
| `B` | Táska |
| `T` | Telefon, üzenetek |
| `Alt` | Egérmutató az eszköztárhoz és vissza |
| `Esc` | Szünet, beállítások |

Akadálymentes beállítások: feliratok minden hanghoz, sima szöveges iratnézet, kikapcsolható időmérő és fejmozgás.

További beállítások: fényerő, képszemcse, a kép sötétedő széle, képkockaszámláló, a felirat mérete és háttere, célkereszt, fordított függőleges nézés, futás és guggolás átkapcsolással, valamint hogy a ház lakói megszólíthatnak-e maguktól. Egy gomb mindent visszaállít.

## Technológia

| Terület | Eszköz |
| --- | --- |
| 3D megjelenítés | Three.js, WebGL |
| Modellek és textúrák | Poly Haven (CC0), BlendSwap (CC0 és CC BY 4.0), a karcok és foltok az ambientCG szkenjeiből (CC0), néhány gép és tárgy Tripo AI-val, Meshy-referenciaképekből; a többi kódból épül |
| Töltőképek | Saját csendéletek Poly Haven-modellekből (CC0), `node tools/render/cimkep.mjs`; a címlap képe ElevenLabs |
| Kéz | MakeHuman (CC0), saját fogásokkal |
| Szereplők a házban és a képeken | OpenGame Game Character Database, szerephez illő ruhában, követett mozdulatokkal; a modellek csak titkosítva vannak a tárolóban |
| Járművek az utcán | Free Game 3D Assets (CC0, részben generatív MI-vel készült), magyar rendszámmal; `node tools/assets/jarmuvek.mjs` tölti le |
| Festmények | Közkincs, Wikimedia Commons |
| Fizika | cannon-es |
| Fény | Valós idejű, szobánként számolt környezeti fénnyel |
| Beszéd, zene, zörejek | ElevenLabs, szereplőnként külön magyar férfi és női hang |
| Szerveroldali ellenőrzés | Cloudflare Pages Functions |
| Tárhely | Cloudflare Pages |
| Játékosok statisztikája | Cloudflare D1; helyben SQLite (`.adatok/`) |
| Tesztek | Egységtesztek, Playwright; a hely- és fizikaőr a valódi hálókat méri: lebegés, átfedés, takarás, ajtóív, kilátás; külön próba nézi az iratok olvashatóságát, az arcokat minden oldalról, a szobák fényét, a megszólításokat és a beállításokat; a hibapróbák elveszett kapcsolattal, letiltott grafikával, sérült mentéssel és elakadó képkockával futnak |
| Hibakezelés | Időkorlát és ismételt próbálkozás minden letöltésnél, tartalék mentés, valódi okot megnevező hibaüzenet, letölthető hibajegyzék (`src/rendszer/hiba.js`) |
| Renderelés, build, telepítés | GitHub Actions |

## Futtatás helyben

Minden, ami a játékhoz kell, ebben a tárolóban van. Szükséges: Node.js 22 vagy újabb, bash és `gpg` (Windowson mindkettő a Git része).

```bash
git clone https://github.com/ak91hu/kezirat-ara-szabaduloszoba.git
cd kezirat-ara-szabaduloszoba
npm ci
SPOILER_KEY=... bash tools/private/unpack.sh
npm run dev
```

Ezután a játék a `http://localhost:5173` címen nyílik. **Semmit nem kell letölteni máshonnan vagy renderelni.**

| Elem | Hol van |
| --- | --- |
| Bútorok, textúrák, járművek, festmények, képek, zene, zörejek | `public/assets/` |
| Szereplők, beszéd, generált gépek, a játék vége | `titkos/`, titkosítva: a megoldást nem árulja el, a modelleket pedig a licencük szerint tilos továbbadni |

Kulcs nélkül a játék eleje futtatható. Ilyenkor a beszédet felirat pótolja, a szereplőket pedig a `node tools/assets/alakok.mjs` és a `node tools/assets/szereplok.mjs` tölti le az eredeti forrásukból.

Ha a `private/` mappa vagy egy titkosított elem változik, commit előtt futtasd: `bash tools/private/pack.sh`. Csak a megváltozott csomagot készíti újra.

| Parancs | Mit csinál |
| --- | --- |
| `npm run dev` | Fejlesztői szerver |
| `npm test` | Egység- és konzisztencia-tesztek. `SPOILER_KEY` nélkül négy teszt hibát jelez, mert hiányzik a beszéd |
| `npm run test:e2e` | Böngészőtesztek. A teljes végigjátszáshoz `SPOILER_KEY` kell |
| `npm run build` | Éles build a `dist/` mappába |
| `npm run check:assets` | Fájlméret-ellenőrzés |
| `npm run hangok` | A beszéd elkészítése (`ELEVENLABS_API_KEY` kell hozzá) |
| `npm run zajok` | A zene és a zörejek elkészítése (ugyanazzal a kulccsal) |

Az üzemeltetői oldal helyben a `http://localhost:5173/uzemelteto` címen nyílik. Helyben a jelszava az első indításkor készül, és a `.adatok/uzemelteto-kulcs.txt` fájlban van. Az éles oldalon a repó `ADMIN_LOGIN` titka a jelszó; ha megváltozik, a következő telepítés élesíti.

## Renderelés

A modellek, textúrák, nyomozási képek és felvételek csomagja a GitHub Actionsben készül: *Actions → Render → Run workflow*. Az eredmény visszakerül a tárolóba, és a játék magától újratelepül. Ehhez és a telepítéshez előbb az [egyszeri beállítás](#egyszeri-beállítás) kell.

Előre sütött fény (Blender, Cycles) egyelőre nincs a projektben.

### Hangok

1. `npx -y @elevenlabs/cli@latest onboard init` a böngészős jóváhagyás után a `.env` fájlba teszi az `ELEVENLABS_API_KEY` kulcsot.
2. `npm run hangok` a történet mondatait, `npm run hangok -- info` az Info vonaléit készíti el, `npm run zajok` a zenét és a zörejeket. A nyers hang a `node_modules/.cache/hang` mappában marad, ezért megszakítás után nem kell újra fizetni érte.

A szereposztás a `content/szereposztas.js` fájlban van. Amelyik mondathoz nincs felvétel, ahhoz felirat jelenik meg.

## Telepítés

Minden feltöltött commit után a GitHub Actions magától kiteszi a játékot a Cloudflare Pagesre.

| Ág | Eredmény |
| --- | --- |
| `main` | Frissül az éles oldal: <https://kezirat-ara.pages.dev> |
| Más ág | Külön előnézeti cím |
| Hibás build | Nincs telepítés, az előző változat marad |

Az egységtesztek a telepítés után futnak: a hibájuk pirosra állítja a jelvényt, de nem tartja vissza a változatot. A böngészőtesztek is minden feltöltés után lefutnak, több gépen párhuzamosan: *Actions → Bongeszotesztek*.

### Egyszeri beállítás

1. Bejelentkezés: `gh auth login` és `npx wrangler login`.
2. `bash tools/setup.sh`: létrehozza a Pages-projektet és a kulcsokat, és beállítja a GitHub- és Cloudflare-titkokat. A kulcsok másolata a `.env.local` fájlban marad, amely soha nem kerül a repóba.
3. Egy Cloudflare API-token *Account, Cloudflare Pages, Edit* joggal, `CLOUDFLARE_API_TOKEN` néven a repó titkai közé (*Settings → Secrets and variables → Actions*).
4. Az üzemeltetői oldal jelszava `ADMIN_LOGIN` néven ugyanott.

A statisztika D1-adatbázisát a `wrangler.toml` köti az oldalhoz.

## Mappák

```text
.github/workflows/   Telepítés és renderelés
assets/              Források és licencek listája
content/             Nyilvános iratok és párbeszédek
functions/           Szerveroldali ellenőrzés
public/assets/       Modellek, textúrák, képek, zene, zörejek
src/                 A játék kódja
tests/               Egység-, konzisztencia- és böngészőtesztek
tools/               Renderelő és csomagoló szkriptek
docs/                Arculat és a README képei
titkos/              Titkosított csomagok: megoldások, későbbi iratok, beszéd, szereplők
```

A `private/` mappa csak titkosítva kerül a repóba, magát a mappát a `.gitignore` kizárja.

## Közreműködés

- Hibajegyben és commitüzenetben ne legyen megoldás, fordulat vagy a rejtélyek száma.
- Új hang vagy modell csak licencadattal kerülhet be.
- Beolvasztás előtt minden tesztnek át kell mennie.

## Források és licencek

A felhasznált hangok listája: `assets/audio/CREDITS.csv`, a modelleké és textúráké: `assets/models/CREDITS.csv`. A zörejek az ElevenLabs hangeffektjei.

A README képei a játékból valók; a rajtuk látható szereplők az [OpenGame Game Character Database](https://opengame.io/gcd) modelljei. A gyűjtemény tárgyképei Meshy-vel készültek (CC BY 4.0).

A játék kódjának licence még nincs kiválasztva. Amíg nincs `LICENSE` fájl, minden jog fenntartva.

A történet szereplői, cégei és iratai kitaláltak.
