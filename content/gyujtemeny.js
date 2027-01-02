// A kiadó hétköznapjai: tárgykatalógus, könyvborítók, házfotók, levelek, házi papírok. Hangulat és háttér; egyetlen feladat megoldásához sem kellenek.
const G = (kep, h, c, d, sz) => ({ f: `gyujtemeny_${kep}.pdf`, m: 12, st: 'katalogus', kep: `gyujtemeny/${kep}`, ny: 'be:' + h, h, d, ki: 'Halmos Irén', c, sz });
export const TARGYAK = [
G('konyvpres', 'grafika', 'Könyvprés', '1996.06.03.', 'Gy. 1 – Öntöttvas, kézikerekes. A kiadó első bútora: hamarabb megvolt, mint az íróasztal.\n\nMa is használjuk, igaz, többnyire falevelet préselnek benne.'),
G('festekhenger', 'nyomda', 'Festékhenger', '1996.09.12.', 'Gy. 2 – Fa nyél, gumi henger. Próbanyomáshoz.\n\nA nyelén két bevágás: két gyakornok, két nyár.'),
G('olombetuk', 'nyomda', 'Ólombetűk', '1997.01.20.', 'Gy. 3 – Garamond, 12 pontos, hiányos készlet.\n\nAz „ű” mindig elfogyott. Aki tud még belőle, szóljon.'),
G('papirvago', 'nyomda', 'Papírvágó', '1997.03.04.', 'Gy. 4 – Karos, léccel. Egyenesen vág, ha az ember is egyenesen tartja.\n\nHasználat után a kart le kell hajtani. Ezt nem viccből írtuk ki.'),
G('tintatarto', 'iroda', 'Kettős tintatartó', '1998.10.02.', 'Gy. 5 – Üveg és sárgaréz, két kalamárissal. Ajándék az első szerzőnktől.\n\nAz egyikben fekete volt, a másikban piros. A piros fogyott gyorsabban.'),
G('csengo', 'porta', 'Pultcsengő', '1999.02.15.', 'Gy. 6 – Nikkelezett, asztali. A portáról került be, amikor a kaputelefont felszerelték.\n\nA hangja azóta is hiányzik.'),
G('itatos', 'iroda', 'Itatóshenger', '1999.04.08.', 'Gy. 7 – Diófa, cserélhető itatóspapírral.\n\nAz utolsó papíron tükörírással olvasható: „szívélyes üdvözlettel”.'),
G('tollhegyek', 'szerkesztoseg', 'Tollhegyek', '2000.05.11.', 'Gy. 8 – Tizenkét darab acél tollhegy bádogdobozban.\n\nTizenegy karcol. A tizenkettedikkel írták alá az összes szerződést.'),
G('csohuvely', 'iroda', 'Csőpostahüvely', '2000.11.23.', 'Gy. 9 – Bőrfejű rézhenger. Egy lap fér bele, vagy fél pogácsa.\n\nAz utóbbit kipróbálták.'),
G('csontkes', 'nyomda', 'Hajtogatócsont és ár', '2001.02.06.', 'Gy. 10 – Marhacsont, fa nyelű ár. Pali bácsi keze már belekopott.\n\nKölcsönadni nem szabad, még Pali bácsinak sem.'),
G('fuzokeret', 'nyomda', 'Fűzőkeret', '2001.02.06.', 'Gy. 11 – Bükkfa keret kézi fűzéshez.\n\nEgy kötet fél napot vett el az ember életéből, cserébe ötven évig nem esett szét.'),
G('csomag', 'ertekesites', 'Visszaküldött csomag', '2002.12.19.', 'Gy. 12 – Barna papír, spárga, három különböző bélyegző. Kétszer járta meg Kolozsvárt.\n\nNem bontottuk ki. Már így kerek a története.'),
G('fokonyvek', 'ertekesites', 'Főkönyvek', '2003.01.10.', 'Gy. 13 – Vászonkötésű, kézzel vezetett könyvek a számítógép előtti évekből.\n\nEgy kávéfolt végigmegy negyvenhat oldalon. Az évet arról ismerjük meg.'),
G('hegyezo', 'szerkesztoseg', 'Asztali hegyező', '2003.09.01.', 'Gy. 14 – Tekerős, asztalra szerelhető.\n\nA korrektúra ott kezdődött, ahol elhallgatott.'),
G('diavetito', 'grafika', 'Diavetítő', '2004.03.17.', 'Gy. 15 – Körtáras, zúg. Borítótervek bemutatására vettük.\n\nHa valakinek nem tetszett a terv, azt mondta, túl hangos a gép.'),
G('aktataska', 'ertekesites', 'Aktatáska', '2004.10.05.', 'Gy. 16 – Marhabőr, kopott sarkokkal. Vadas Tibor ezzel járta a boltokat.\n\nTizenkét könyv fért bele meg egy szendvics.'),
G('magnoszalag', 'hangszoba', 'Magnószalag', '2013.05.28.', 'Gy. 17 – Tartalék orsó az első hangoskönyv idejéből. Üres.\n\nAz üreset is meg kell őrizni. Egyszer majd kerül rá valami.'),
G('mikrofon', 'hangszoba', 'Stúdiómikrofon', '2013.06.14.', 'Gy. 18 – Szalagos, a rádiótól vettük, használtan.\n\nAz előző tulajdonosa szerint két miniszter és egy papagáj is beszélt bele.'),
G('fenykepezo', 'sotetkamra', 'Kihuzatos fényképezőgép', '1998.05.21.', 'Gy. 19 – Bőr kihuzat, rézkeretes lencse. A szerzői portrékhoz.\n\nMozdulatlanul kellett ülni. A prózaíróknak jobban ment.'),
G('meropohar', 'sotetkamra', 'Mérőpohár és csipesz', '1998.05.21.', 'Gy. 20 – Az előhívó kiméréséhez. A csipeszen piros szalag: ez a fixálóé.\n\nA kettőt nem cseréljük össze.'),
G('katalogusfiok', 'kezirattar', 'Katalógusfiók', '2005.02.18.', 'Gy. 21 – Tölgyfa fiók, rézfogóval. A cédulák időrendben, nem betűrendben állnak.\n\nHogy miért, azt csak Irén tudta. Irén pedig nyugdíjba ment.'),
G('szarazbelyegzo', 'iroda', 'Szárazbélyegző', '1996.05.20.', 'Gy. 22 – A cég első bélyegzője, festék nélkül, csak nyomással dolgozik.\n\nUjjal is olvasható.'),
G('szamologep', 'ertekesites', 'Összeadógép', '1997.11.03.', 'Gy. 23 – Karos, papírszalagos. Szoroz is, ha az ember türelmes.\n\nAz utolsó szalagon az áll: 12, és mellette ceruzával: „ennyi?”'),
G('ventilator', 'grafika', 'Asztali ventilátor', '2003.07.14.', 'Gy. 24 – Három fokozat. Az elsőn nem indul, a harmadikon elviszi a kéziratot.\n\nMaradt a második.'),
G('toltotoll', 'szerkesztoseg', 'Töltőtoll', '2002.04.23.', 'Gy. 25 – Fekete, arany kupakgyűrűvel. A könyv világnapjára kaptuk, nem tudjuk, kitől.\n\nSzivárog. Ezért ilyen szépek a régi levelek.'),
G('szinhazi_latcso', 'emelet', 'Színházi látcső', '2010.03.09.', 'Gy. 26 – Gyöngyház burkolat, bőrtok. Az Előszoba című drámakötet bemutatójáról maradt itt.\n\nA harmadik sorból kérték kölcsön.'),
G('ongyujto', 'porta', 'Öngyújtó és kulcsok', '2014.12.01.', 'Gy. 27 – A talált tárgyak dobozából, két év várakozás után.\n\nA kulcsok egyik zárba sem illenek. Kipróbáltuk mindet.'),
G('levelkoteg', 'emelet', 'Olvasói levelek', '2015.12.15.', 'Gy. 28 – Szalaggal átkötött köteg, százhuszonhat levél.\n\nMindre válaszoltunk. Volt, akinek a válaszunkra is érkezett válasz, azokat külön kötöttük át.')
];
const K = (f, h, c, al, d, ki, terv, hat) => ({ f: `borito_${f}.jpg`, m: 13, st: 'borito', ny: 'be:' + h, h, d, ki, c, sz: al, terv, hat });
export const KONYVEK = [
K('utolso_villamos', 'grafika', 'Az utolsó villamos', 'regény', '2017.05.02.', 'Szendrei Bori', ['#23353b', '#e2cf9f', 'sinek'], 'Egy kalauz harminc éve ugyanazon a vonalon jár, és egy este nem száll le a végállomáson.\n\nA villamos sem.'),
K('dunai_mesek', 'grafika', 'Dunai mesék', 'gyerekeknek', '2012.11.20.', 'Szendrei Bori', ['#d8b04c', '#2b2f4c', 'hullam'], 'Tizenkét mese a folyóról, a komphajóról és a harcsáról, aki mindent jobban tud.\n\nHatéves kortól, meg fölötte.'),
K('vaskor', 'grafika', 'Vaskor', 'versek', '2018.03.21.', 'Szendrei Bori', ['#e6ddc8', '#7a221b', 'oszlop'], 'Negyven vers a gyárról, ahol már nem dolgozik senki.\n\n„A csend is műszakban jár.”'),
K('kave_utan', 'grafika', 'Kávé után', 'novellák', '2019.09.12.', 'Szendrei Bori', ['#4b2a1e', '#e9d6b4', 'gyuru'], 'Kilenc novella, kilenc csésze. A nyolcadik kihűl.'),
K('telikert', 'grafika', 'Télikert', 'krimi', '2026.02.10.', 'Szendrei Bori', ['#1c2b22', '#bfd0a8', 'levelek'], 'A gróf a pálmák között fekszik, a kertész pedig azt mondja, a pálma nem beszél.\n\nPedig de.'),
K('vasarnapi_levesek', 'szerkesztoseg', 'Vasárnapi levesek', 'szakácskönyv', '1997.05.09.', 'Kiadó', ['#b6452c', '#f3e3c0', 'gozok'], 'Hatvan leves, hatvan vasárnap. A többi hétre főzeléket ajánlunk.\n\nAz első könyvünk, amelyik elfogyott.'),
K('kek_haz', 'szerkesztoseg', 'A kék ház', 'regény', '2000.03.15.', 'Kiadó', ['#2f5a7c', '#efe2c4', 'haz'], 'Egy család, három emelet, egyetlen fürdőszoba.\n\nA borító végül tényleg kék lett.'),
K('versek_hajnalra', 'szerkesztoseg', 'Versek hajnalra', 'versek', '2014.04.11.', 'Kiadó', ['#33304f', '#e8b48a', 'nap'], 'Rövid versek azoknak, akik korán kelnek, és azoknak, akik még le sem feküdtek.'),
K('budapest_esoben', 'porta', 'Budapest esőben', 'útikönyv', '2025.05.23.', 'Kiadó', ['#56646c', '#e9e2cf', 'eso'], 'Harminc séta fedett kapualjtól fedett kapualjig.\n\nEsernyőt nem adunk hozzá. Kérték, nem adunk.'),
K('eloszoba', 'emelet', 'Előszoba', 'három dráma', '2010.02.26.', 'Kiadó', ['#5b2733', '#e8cf9a', 'fuggony'], 'Három színdarab, mindegyik az előszobában játszódik. Beljebb senkit nem hívnak.'),
K('zsebre_vagott_kezek', 'emelet', 'Zsebre vágott kezek', 'kisregény', '2016.10.06.', 'Kiadó', ['#cfa93f', '#29241d', 'kockak'], 'Egy fiú hazafelé tart, és közben eszébe jut, miért indult el.'),
K('kis_kerti_naptar', 'ertekesites', 'Kis kerti naptár', 'ismeretterjesztő', '2021.01.18.', 'Kiadó', ['#dfe0c2', '#4d6b3c', 'pottyok'], 'Mit ültessünk, mikor, és mit hagyjunk békén.\n\nMárciusban leginkább mindent.'),
K('hogyan_javitsuk', 'ertekesites', 'Hogyan javítsuk meg?', 'kézikönyv', '2020.08.27.', 'Kiadó', ['#e4e0d6', '#b3541e', 'fogas'], 'Csöpögő csap, nyikorgó ajtó, lelazult polc. Rajzokkal.\n\nA szerző háza közben összedőlt, de az nem a könyv hibája.'),
K('a_harcsa_visszater', 'ertekesites', 'A harcsa visszatér', 'gyerekeknek', '2024.11.22.', 'Szendrei Bori', ['#2f6f73', '#f0d9a2', 'hal'], 'A Dunai mesék folytatása. A harcsa most sem kér bocsánatot.')
];
const H = (n, h, c, sz) => ({ f: `haz_${n}.jpg`, m: 14, st: 'hazfoto', kep: `haz/${n}`, ny: 'be:' + h, h, d: '2026.09.08.', ki: 'Szendrei Bori', c, sz: 'Az őszi katalógushoz készült felvétel.', hat: sz });
export const HAZ = [
H('porta', 'porta', 'A porta', 'Itt mindenki megáll. Van, aki csak azért, mert esik.'),
H('lepcso', 'lepcso', 'A lépcsőház', 'Lift nincs. Aki a másodikra kéziratot hoz, az komolyan gondolja.'),
H('folyoso', 'folyoso', 'A földszinti folyosó', 'Bori: „Hosszabbnak látszik, mint amilyen. Ne vágjuk le!”'),
H('nyomda', 'nyomda', 'A régi nyomda', 'Már nem nyomunk itt könyvet, de a festék szaga nem hajlandó elköltözni.'),
H('nyomda_hatul', 'nyomda', 'A nyomda hátulja', 'Bori: „Az üvegeket vigye el valaki, mielőtt kép lesz belőlük.” Kép lett belőlük.'),
H('szerkesztoseg', 'szerkesztoseg', 'A szerkesztőség', 'Kivételesen rend volt. Két órát pakoltunk hozzá.'),
H('iroda', 'iroda', 'Az igazgatói iroda', 'Az igazgató úr nem akart rajta lenni. Azt mondta, a szoba magától is elég komoly.'),
H('hangszoba', 'hangszoba', 'A hangszoba', 'A szivacsot nem szabad megnyomkodni. Mindenki megnyomkodja.'),
H('emelet', 'emelet', 'A II. emelet', 'Bal oldalt az irodák, a végén a mosdók. A mikró Juditék nélkül is működik.'),
H('teakonyha', 'teakonyha', 'A teakonyha', 'Aki itt leül öt percre, az fél órát marad. Ezt mindenki tudja, mégis leül.'),
H('olvasoszoba', 'olvasoszoba', 'Az olvasószoba', 'A sakkparti márciusban kezdődött. Mindkét játékos azt hiszi, a másik jön.'),
H('ertekesites', 'ertekesites', 'Az értékesítés', 'A sárga kacsa neve Forgalom. Ha felborul, rossz hét jön.'),
H('grafika', 'grafika', 'A grafika', 'Itt készülnek a borítók. A kanapén is készülnek.'),
H('ruhatar', 'ruhatar', 'A ruhatár', 'Bori: „A kabátokat nem rendeztem. Ilyen szépen lógnak maguktól.”'),
H('vendegmosdo', 'vendegnoi', 'A női vendégmosdó', 'Ez végül nem került a katalógusba. A csempe miatt kár.'),
H('ferfimosdo', 'ferfimosdo', 'A férfi mosdó', 'Marika kérte, hogy legyen róla kép, amíg tiszta.'),
{ ...H('targyalo', 'targyalo', 'A tárgyaló', 'Bori: „A bemutató próbája előtt. A kancsóban csak víz van, sajnos.”'), d: '2026.10.15.' },
H('kazanhaz', 'kazanhaz', 'A kazánház', 'Laci szerint ez a ház legszebb szobája. Le kellett fényképezni, különben megsértődik.')
];
const L = (f, st, h, d, ki, c, sz, m = 15, hat) => ({ f, m, st, ny: 'be:' + h, h, d, ki, c, sz, ...(hat && { hat }) });
export const LEVELEK = [
L('level_berend_eloleg.pdf', 'kezes', 'szerkesztoseg', '1999.11.04.', 'Berend Tamás', 'Előleg ügyében', 'Kedves Szerkesztőség!\n\nA regény jól halad. Megvan az eleje, megvan a vége, és tudom, miről nem szól. Ha az előleg második fele megjönne, a közepét is ideadnám.\n\nÖleléssel: Tamás\n\nUi.: A főhős közben meghalt, de megoldom.'),
L('valasz_berend_eloleg.pdf', 'gep', 'szerkesztoseg', '1999.11.11.', 'Szerkesztőség', 'Válasz Berend Tamásnak', 'Kedves Tamás!\n\nAz előleg második fele elment postán. Kérünk, a főhőst támaszd fel, mert a borítón ő van.\n\nA közepét karácsonyig várjuk. Az idei karácsonyra gondolunk.\n\nHalmos Irén'),
L('olvasoi_level_kacsa.pdf', 'kezes', 'szerkesztoseg', '2013.02.18.', 'Olvasó', 'Levél a harcsának', 'Tisztelt Harcsa!\n\nA Dunai mesékben tetszett, hogy maga mindent tud. Azt szeretném kérdezni, hogy tudja-e, hol a kék kesztyűm. Az egyik megvan.\n\nPeti, 6 éves\n\n(Apa írta le, de én mondtam.)'),
L('valasz_harcsa.pdf', 'level', 'szerkesztoseg', '2013.02.25.', 'A harcsa', 'A harcsa válasza', 'Kedves Peti!\n\nNézd meg a radiátor mögött. Ha ott sincs, akkor az óvodában, a pad alatt. Ha ott sincs, akkor nálam van, de nem adom vissza, mert fázik az uszonyom.\n\nTisztelettel:\na Harcsa'),
L('olvasoi_level_kesztyu.pdf', 'kezes', 'szerkesztoseg', '2013.03.04.', 'Olvasó', 'Még egy levél a harcsának', 'Tisztelt Harcsa!\n\nA radiátor mögött volt. Köszönöm.\nA másikat is odaadom, ha fázik.\n\nPeti'),
L('konyvtar_kaposvar.pdf', 'level', 'ertekesites', '2015.10.12.', 'Városi könyvtár', 'Elázott kötetek', 'Tisztelt Kiadó!\n\nCsőtörésünk volt. A polcon hagyott százhúsz könyvből negyven megmaradt, köztük mind a tizenkét szakácskönyvük. A levesnek úgy látszik, nem árt a víz.\n\nHa van raktáron sérült példányuk, fuvart küldünk érte.\n\nÜdvözlettel: a könyvtár dolgozói'),
L('valasz_konyvtar.pdf', 'gep', 'ertekesites', '2015.10.14.', 'Vadas Tibor', 'Válasz a könyvtárnak', 'Tisztelt Könyvtár!\n\nSérült példányunk nincs, úgyhogy épeket küldünk, nyolcvanat. Fuvar nem kell, arra járok.\n\nEgy kávét viszont elfogadok.\n\nVadas Tibor\nértékesítés'),
L('elutasitas_minta.pdf', 'gep', 'szerkesztoseg', '2011.02.07.', 'Halmos Irén', 'Elutasító levél, minta', 'Tisztelt Szerző!\n\nKéziratát elolvastuk. Tényleg elolvastuk, a végéig.\n\nKiadni nem tudjuk, de a hetvenedik oldalon van egy mondat a kútról. Ha azzal kezdené, mi is kíváncsiak lennénk a folytatásra.\n\nÜdvözlettel: a Szerkesztőség\n\n[Megjegyzés Iréntől: a mondatot minden levélben meg kell keresni. Mindegyikben van egy.]'),
L('kutas_mondat.pdf', 'kezes', 'szerkesztoseg', '2012.05.30.', 'Szerző', 'A kútról', 'Tisztelt Halmos Irén!\n\nTavaly azt írta, kezdjem a kúttal. Azzal kezdtem. Mellékelem.\n\nHa ez sem jó, akkor is köszönöm. Előtte tizenegy kiadó küldte vissza, és egyik sem írta meg, hogy melyik mondat.'),
L('fordito_kerdesei.pdf', 'level', 'szerkesztoseg', '2018.09.19.', 'Fordító', 'Kérdések a fordítótól', 'Kedves Szerkesztőség!\n\nHárom dologban akadtam el a német kiadással.\n\n1. Mi az a pogácsa? Süteménynek kicsi, kenyérnek is kicsi.\n2. A nagymama a 31. oldalon azt mondja: „na”. Mit jelent?\n3. A 94. oldalon megint azt mondja. Ugyanazt jelenti?\n\nKöszönettel: Anke'),
L('valasz_forditonak.pdf', 'level', 'szerkesztoseg', '2018.09.21.', 'Szerkesztőség', 'Válasz a fordítónak', 'Kedves Anke!\n\n1. Küldünk egy dobozzal. Kóstolás után könnyebb lefordítani.\n2. Azt, hogy üljön le.\n3. Nem. Itt azt jelenti, hogy álljon fel.'),
L('nyomda_kecskemet.pdf', 'gep', 'ertekesites', '2016.04.18.', 'Nyomda', 'Színeltérés', 'Tisztelt Megrendelő!\n\nA borítón kért „közepesen szomorú szürke” festékünk nincs. Van 40 és 60 százalékos.\n\nKérjük, válasszanak.'),
L('valasz_nyomdanak.pdf', 'kezes', 'ertekesites', '2016.04.19.', 'Szendrei Bori', 'Válasz a nyomdának', 'Ötven.\n\nB.'),
L('nyugdij_iren.pdf', 'level', 'emelet', '2017.12.20.', 'Halmos Irén', 'Búcsú', 'Kedveseim!\n\nHuszonegy év után hazaviszem a papucsomat. A cserepes növény marad, hetente kétszer kér vizet, és nem szereti, ha beszélnek hozzá.\n\nA katalógus rendjét leírtam egy cédulára. A cédulát a katalógusba tettem.\n\nIrén'),
L('kepeslap_iren.jpg', 'kepeslap', 'emelet', '2018.06.27.', 'Halmos Irén', 'Hévíz', 'Jól vagyok, a víz meleg, a mellettem úszó úr krimit ír. Megígértem, hogy elolvassa valaki. Vigyázzatok a növényre! Irén'),
L('kepeslap_kolozsvar.jpg', 'kepeslap', 'ertekesites', '2002.10.08.', 'Vadas Tibor', 'Kolozsvár', 'Tizennégy könyvet adtam el és hármat elajándékoztam. A három után többet kérdeztek. Tibor'),
L('kepeslap_pecs.jpg', 'kepeslap', 'grafika', '2019.07.03.', 'Szendrei Bori', 'Pécs', 'Itt minden tető más piros. Lefényképeztem mind a negyvenet. Jó lesz valamire. Bori'),
L('szerzodes_megjegyzes.pdf', 'gep', 'ertekesites', '2003.05.15.', 'Jogász', 'Észrevétel a szerződéshez', 'A 9. pontban az áll, hogy a szerző „a kéziratot lelkiismerete szerint, de legkésőbb szeptemberig” adja le.\n\nJavaslom, hogy a lelkiismeretet hagyjuk ki. A szeptembert számon tudjuk kérni.'),
L('iskolai_meghivas.pdf', 'level', 'emelet', '2022.03.10.', 'Általános iskola', 'Meghívás', 'Kedves Kiadó!\n\nA negyedik bé szeretné megnézni, hogyan készül a könyv. Huszonhatan vagyunk, két tanítóval. Ketten allergiásak a mogyoróra, egy gyerek pedig a versekre, de arra csak ő hivatkozik.'),
L('iskolai_koszonet.pdf', 'fuzet', 'emelet', '2022.04.05.', 'A 4. b', 'Köszönjük!', 'A legjobb a nyomda volt.\nA második legjobb a pogácsa.\nA harmadik legjobb, hogy Zsombor beszorult a papírok közé.\nKönyvet is kaptunk.\n\na 4. b osztály')
];
const I = (f, st, h, d, ki, c, sz, hat) => L(f, st, h, d, ki, c, sz, 16, hat);
export const HAZIPAPIR = [
I('emlekezteto_hetfo.pdf', 'gep', 'emelet', '2023.03.06.', 'Kun Judit', 'EMLÉKEZTETŐ, hétfői megbeszélés', 'Jelen: mindenki, aki talált széket.\n\n1. Az őszi címek közül kettő csúszik. A harmadik is, de az még nem tudja.\n2. A nyomtató papírt kér. Adtunk neki. Másikat kér.\n3. Bori szerint a sárga nem sárga. Szavaztunk: sárga.\n4. Egyebek: valaki megette Judit joghurtját.\n\nHatáridő mindenre: péntek.'),
I('emlekezteto_joghurt.pdf', 'kezes', 'emelet', '2023.03.07.', 'Kun Judit', 'A hűtőre', 'Aki megette a joghurtot, annak üzenem: lejárt volt.\n\nJudit\n\n[Alatta, más írással:] Köszönöm, most már értem.'),
I('mikro_szabalyzat.pdf', 'gep', 'emelet', '2024.01.15.', 'Kun Judit', 'A MIKRÓ HASZNÁLATA', '1. Halat ne.\n2. Tojást ne.\n3. Halat akkor se, ha „csak egy kicsi”.\n4. Aki kifröccsenti, feltörli.\n5. A kijelzőn látszó idő nem a pontos idő. Ne ahhoz igazodjanak.'),
I('kave_beosztas.pdf', 'tabla', 'emelet', '2026.09.01.', 'Kun Judit', 'Kávéfőzés, szeptember', 'Nap|Ki főz|Megjegyzés\nHétfő|Tibor|erős\nKedd|Bori|gyenge\nSzerda|Judit|jó\nCsütörtök|Tibor|erős\nPéntek|aki elsőnek ér be|kiszámíthatatlan'),
I('viragontozes.pdf', 'kezes', 'emelet', '2018.01.08.', 'Kun Judit', 'A növény', 'Hétfő és csütörtök, egy pohár víz.\nBeszélni nem kell hozzá.\n\n[Más írással:] Én szoktam. Nő tőle.\n\n[Megint más írással:] Nem tőled nő, én is locsolom.\n\n[Judit:] Hányan locsoljátok??'),
I('mosdo_kiiras.pdf', 'gep', 'emelet', '2025.03.24.', 'Gondnokság', 'A MOSDÓKRÓL', 'A férfi mosdó bal oldali csapja újra jó. Aki közben megszerette a jobb oldalit, maradhat annál.\n\nA női mosdóban a középső fülke zárja szorul. Belülről meg kell emelni az ajtót, akkor kinyílik.\n\nAki bent rekedt, az kopogjon. Kihozzuk.'),
I('takaritoszer_rendeles.pdf', 'tabla', 'emelet', '2026.08.31.', 'Gondnokság', 'Takarítószerek', 'Megnevezés|Darab|Megjegyzés\nFelmosófej|2|az egyik most is jó\nFehérítő|4|a borítótervekhez NE\nSúrolópor|3|\nSzemeteszsák|60|erősebbet\nKézszárító|0|van, csak hangos'),
I('hazirend_vendegek.pdf', 'gep', 'porta', '2016.02.01.', 'Porta', 'VENDÉGEKNEK', 'Kérjük, a táskájukat ne tegyék a radiátorra.\nA könyvespolc kóstoló: aki elkezdte, megveheti.\nKutyát behozhatnak, ha csendesebb, mint a gazdája.\n\nHa várniuk kell, üljenek le. Ha sokat kell várniuk, szóljanak, akkor elfelejtettük Önöket.'),
I('porta_szolgalat_jegyzet.pdf', 'kezes', 'porta', '2019.12.11.', 'Portás', 'Portai jegyzetek', 'Hétfő: egy úr hozott egy kéziratot. Mondtam, másodikra. Elment.\nKedd: visszajött az úr. Nem mert felmenni.\nSzerda: felkísértem.\nPéntek: az úr köszönt. Először.'),
I('elveszett_ernyok.pdf', 'tabla', 'porta', '2024.11.29.', 'Porta', 'Ernyők a tartóban', 'Szín|Mióta|Kié\nFekete|három éve|senkié\nFekete|tavaly óta|az előzőé\nPiros|kedd óta|Borié, tudja\nÁtlátszó|ismeretlen|csak most vettük észre'),
I('terjesztesi_kor.pdf', 'tabla', 'ertekesites', '2023.10.02.', 'Vadas Tibor', 'Terjesztői kör, ősz', 'Város|Bolt|Megjegyzés\nGyőr|2|az egyikben van kávé\nPécs|3|parkolni a dombon\nDebrecen|2|délután menni\nSzeged|1|halászlé előtte, nem utána\nEger|1|a boltos verset kér'),
I('kacsa_statisztika.pdf', 'tabla', 'ertekesites', '2026.07.17.', 'Kun Judit', 'A Forgalom nevű kacsa', 'Hét|Kacsa|Eladás\n25.|áll|jó\n26.|áll|jó\n27.|felborult|gyenge\n28.|megtámasztva|jó\n\n|Összefüggés:|nincs, de ne nyúljatok hozzá'),
I('konyvhet_leltar.pdf', 'tabla', 'ertekesites', '2025.06.16.', 'Vadas Tibor', 'Könyvhét, ami visszajött', 'Tétel|Vittük|Hoztuk\nDunai mesék|60|2\nVaskor|40|19\nKávé után|50|11\nToll|20|3\nSámli|1|0\nPogácsa|200|0'),
I('reklamacio_boritoszin.pdf', 'level', 'grafika', '2017.04.10.', 'Vadas Tibor', 'A villamosról', 'Bori!\n\nA boltosok azt kérdezik, miért nincs villamos Az utolsó villamos borítóján. Mondtam, hogy sínek vannak. Azt mondták, azt látják.\n\nLehetne rajta egy kicsi?\n\nTibor'),
I('valasz_boritoszin.pdf', 'kezes', 'grafika', '2017.04.10.', 'Szendrei Bori', 'Válasz Tibornak', 'Nem.\nElment.\nAz volt az utolsó.\n\nBori'),
I('borito_alapelvek.pdf', 'kezes', 'grafika', '2020.10.21.', 'Szendrei Bori', 'Borítók, magamnak', 'Két szín elég. A harmadik már alkudozás.\nHa a cím elfér egy sorban, örülj.\nHa a szerző neve nagyobb, mint a cím, akkor híres. Ha nem híres, kérdezd meg, miért nagyobb.\nHalott embert ne. Széket se, azt mindenki rajzol.'),
I('szinproba_jegyzet.pdf', 'tabla', 'grafika', '2026.01.13.', 'Szendrei Bori', 'Télikert, színpróba', 'Zöld|Milyen|Marad?\n1.|kórházi|nem\n2.|uborka|nem\n3.|régi biliárdasztal|majdnem\n4.|ugyanaz, éjjel|ez az'),
I('gyakornok_naplo.pdf', 'fuzet', 'grafika', '2021.07.09.', 'Gyakornok', 'Gyakornoki napló, első hét', 'Hétfő: megmutatták, hol a kávé.\nKedd: én mutattam meg valakinek, hol a kávé.\nSzerda: kivágtam negyven darab levelet papírból. Harminckilenc jó.\nCsütörtök: a negyvenedik került a borítóra.\nPéntek: maradnék.'),
I('szedo_abc.pdf', 'gep', 'nyomda', '1998.03.30.', 'Pali bácsi', 'KEZDŐ SZEDŐKNEK', 'A betű a szekrényben tükörkép. Az ember az első héten fejjel lefelé álmodik.\n\nA „b”, a „d”, a „p” és a „q” testvérek, és hazudnak egymás helyett. Mindig a talpukat nézd.\n\nKezet mosni evés előtt. Az ólom nem fűszer.'),
I('kotesi_munkalap.pdf', 'gep', 'nyomda', '2002.09.24.', 'Kötészet', 'MUNKALAP – kötészet', '340 példány, vászon, kék.\n\nA 12. ív fejjel lefelé van. Mind a 340-ben.\nMegoldás: a vevőnek azt mondjuk, ritkaság.'),
I('hengermosas.pdf', 'kezes', 'nyomda', '2003.10.17.', 'Pali bácsi', 'Hengermosás', 'Nem másnap. Most.\n\nTudom, hogy péntek van.'),
I('korrektor_tanacsok.pdf', 'kezes', 'szerkesztoseg', '2016.11.14.', 'Halmos Irén', 'Új korrektornak', 'Hátulról is olvasd el, akkor nem visz magával a történet.\nA címlapot nézd meg kétszer. Ott senki nem keres hibát, ezért ott van.\nA szerzőnek van igaza, amíg be nem bizonyítod, hogy nincs. Utána is legyél kedves.'),
I('sajtohiba_gyujtemeny.pdf', 'gep', 'szerkesztoseg', '2015.04.01.', 'Szerkesztőség', 'KEDVENC SAJTÓHIBÁINK', '„A gróf lóra ült, és elvágtatott a nővel” (helyesen: a ködben)\n„Két deci tejfölt lassan hozzáadunk a nagymamához” (helyesen: a nagymama levéhez)\n„A tenger felől friss szél fújt, tehén szaga volt”\n„Köszönet mindenkinek, aki nélkül hamarabb elkészült volna”\n\nAz utolsóról kiderült, hogy nem hiba.'),
I('vesszo_vita.pdf', 'kezes', 'szerkesztoseg', '2022.10.05.', 'Szerkesztőség', 'Vita a vesszőről', 'Ide kell vessző.\n\n[Más írással:] Nem kell.\n\n[Az első:] A szabályzat 243. pontja.\n\n[A másik:] A fül.\n\n[Harmadik írás:] Írjátok át a mondatot, és menjetek ebédelni.'),
I('hangszoba_nyelvtoro.pdf', 'gep', 'hangszoba', '2014.03.19.', 'Hangmester', 'BEMELEGÍTÉS FELVÉTEL ELŐTT', 'Háromszor, egyre gyorsabban:\n\nÖt török öt görögöt dögönyöz örökös örömök között.\nMegy a gőzös lefelé, Kanizsa a neve, de nem áll meg.\nA szerkesztő szerencsére szertartásosan szereti a szeptembert.\n\nAki elsőre hibátlan, az gyanús.'),
I('hangszoba_kohogesek.pdf', 'tabla', 'hangszoba', '2019.02.28.', 'Hangmester', 'Kivágott zajok, február', 'Zaj|Darab\nKöhögés|41\nSzéknyikorgás|17\nGyomorkorgás|9\nMobil|3\nTaps (saját magának)|1'),
I('kezirattar_kesztyu.pdf', 'gep', 'kezirattar', '2006.03.13.', 'Halmos Irén', 'KESZTYŰ', 'A kéziratokhoz csak tiszta kézzel vagy tiszta kesztyűben nyúljanak.\n\nA „csak megnézem” is hozzányúlás.'),
I('kotelespeldany.pdf', 'level', 'kezirattar', '2021.11.08.', 'Kiadó', 'Köteles példányok', 'Minden könyvünkből hat példány jár a könyvtáraknak. Kérem, ne a sérülteket küldjük.\n\nSzáz év múlva abból a hatból fogják megtudni, hogy mi itt egyáltalán dolgoztunk.'),
I('recept_guba.pdf', 'kezes', 'iroda', '2016.05.09.', 'Szakács', 'Mákos guba, ahogy kérték', 'Tíz kifli, szikkadt.\nEgy liter tej, vanília.\nMák annyi, hogy sok legyen.\nMéz.\n\nMaradt két tepsivel. Aki viszi, hozza vissza a tepsit.'),
I('ido_rajzszogek.pdf', 'gep', 'folyoso', '2009.01.26.', 'Gondnokság', 'A KÉPEKRŐL', 'A folyosón lévő festmények nem ferdék. A fal ferde.\n\nKérjük, ne igazítsák meg őket. Vízmértékkel tettük fel, és utána sokáig vitatkoztunk.'),
I('polc_figyelmeztetes.pdf', 'gep', 'folyoso', '2018.10.15.', 'Gondnokság', 'DOBOZOK', 'Dobozt a polcra tenni, nem elé.\nNehéz alulra.\nAmire az van írva, hogy „törékeny”, az könyv. Attól még ne dobálják.'),
I('lepcsohaz_szamok.pdf', 'kezes', 'lepcso', '2020.01.20.', 'Gyakornok', 'Megszámoltam', 'A földszintről a másodikra minden nap ugyanannyi lépcső, mégis hétfőn több.')
];
// A teakonyhai telefon üzenetrögzítője. Hétköznapi üzenetek, nyomot egyik sem hordoz.
const U = (n, d, ki, c, sz) => ({ f: `uzenet_${n}_telefon.mp3`, m: 9, st: 'hang', hang: 'uz_' + n, ny: 'be:teakonyha', h: 'teakonyha', d, ki, c, sz });
export const ROGZITO = [
U('iren', '2026.10.05.', 'Halmos Irén', 'Üzenetrögzítő: Irén', 'IRÉN: Juditkám, Irén vagyok. Él még a növényem? Csak azért kérdezem, mert a múltkor azt mondtad, nőtt. Az nálam húsz év alatt nem nőtt.'),
U('tibor', '2026.10.07.', 'Vadas Tibor', 'Üzenetrögzítő: Tibor', 'TIBOR: Tibor vagyok, Pécsről. Eladtam tizenegy könyvet, és megittam négy kávét. A tizenkettediket a pincérnő kérte el. Nekiadtam, úgy olvasta már.'),
U('bori', '2026.10.08.', 'Szendrei Bori', 'Üzenetrögzítő: Bori', 'BORI: Bori vagyok. A sárga az sárga. Ha a nyomda megint azt mondja, hogy okker, tegyétek le a telefont.'),
U('pali', '2026.10.12.', 'Pali bácsi', 'Üzenetrögzítő: Pali bácsi', 'PALI: Halló, itt Pali bácsi. Viszem a pogácsát. A tetejét ne nézzétek, a sütő megint erősebb volt nálam.'),
U('judit', '2026.10.14.', 'Kun Judit', 'Üzenetrögzítő: Judit', 'JUDIT: Judit vagyok, a szomszéd szobából. Aki a zöld dobozos teámat issza, annak üzenem: tudom, ki vagy. Egészségedre.')
];
export const KIADO = [...ROGZITO, ...TARGYAK, ...KONYVEK, ...HAZ, ...LEVELEK, ...HAZIPAPIR];
