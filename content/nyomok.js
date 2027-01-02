// Tárgyi nyomok a szobákban. Csak azt írják le, ami látszik; következtetés és későbbi tény nem kerülhet ide.
// x, y, z: hely a szobában; rend: a helyszínelők sorszámtáblája, ha ők is észrevették.
export const NYOMOK = [
  { id: 'kordon', sz: 'porta', x: 3.45, y: 0, z: 1.95, ry: 0.5, fajta: 'szalag', nev: 'Letépett kordonszalag', szoveg: 'Kék-fehér kordonszalag, összegyűrve. Délután háromig ezzel volt lezárva a belső kapu. Aki letépte, nagyon szeretett volna már bejutni.' },
  { id: 'biletak', sz: 'ruhatar', x: -6.05, y: 0.652, z: 6.12, ry: 0.2, fajta: 'tomb', nev: 'Pénteki bilétatömb', szoveg: 'Péntek délutántól egyetlen szelvényt sem téptek le. Aki este jött, magán hagyta a kabátját.' },
  { id: 'por', sz: 'folyoso', x: -0.98, y: 1.25, z: -2.797, ry: 0, rend: 4, fajta: 'por', nev: 'Ujjlenyomatpor', szoveg: 'Fekete por a nyomdai ajtó mellett. Több kéz nyoma van egymáson, ezt a falat évek óta mindenki megfogja.' },
  { id: 'surolas', sz: 'lepcso', x: 4.206, y: 1.32, z: 1.92, ry: Math.PI / 2, rend: 7, tabla: [-0.45, 0, 0.2], fajta: 'karc', nev: 'Friss súrolás a falon', szoveg: 'Vállmagasságban lejött a festék. Aki itt ment föl, sietett, és nekiesett a falnak. A lehullott vakolatot még nem taposták szét.' },
  { id: 'fulvedo', sz: 'nyomda', x: 7.6, y: 0.695, z: -7.1, ry: 0.6, fajta: 'fulvedo', nev: 'Fülvédő', szoveg: 'Vastag, kifakult fülvédő. Aki ezt viseli a gép mellett, az se telefont, se szirénát nem hall.' },
  { id: 'pohar', sz: 'hangszoba', x: 4.75, y: 0.79, z: -4.12, ry: 0, fajta: 'pohar', nev: 'Elhagyott kávéspohár', szoveg: 'Papírpohár, beszáradt kávé az alján. A matricán: „okt. 14., 11:20, M. úr”. Azóta itt senki nem ürített szemetest.' },
  { id: 'ceruza', sz: 'iroda', x: 2.75, y: 0.006, z: 4.3, ry: 0.9, rend: 11, fajta: 'ceruza', nev: 'Kettétört piros ceruza', szoveg: 'Nem leejtették: kézzel törték el. A két fél egy lépésre van egymástól, mintha az egyiket el is hajították volna.' },
  { id: 'kreta', sz: 'kezirattar', x: 2.2, y: 0.004, z: 0.75, ry: 0.3, rend: 1, fajta: 'kreta', nev: 'Krétakereszt a padlón', szoveg: 'Itt találták meg pénteken éjjel. A jegyzőkönyv szerint a bokája eltört, más sérülése nem volt. Az ajtó innen pár lépés.' },
  { id: 'nevkartyak', sz: 'targyalo', x: -3.29, y: 0.768, z: -2.93, ry: 0.1, fajta: 'kartyak', nev: 'Üres névkártyák', szoveg: 'A szombati bejelentésre készültek. Az elsőn csak ennyi áll: „a szerző”. A nevet kihagyták.' },
  { id: 'meghivok', sz: 'ertekesites', x: 4.2, y: 0.76, z: -5.13, ry: -0.2, fajta: 'boritekok', nev: 'Meghívóköteg', szoveg: 'Egy köteg meghívó a szombati ünnepségre. A felsőn ez áll: „a könyv végre az igazi szerző nevét viselje”. Valaki aláhúzta az „igazi” szót.' },
  { id: 'cedula', sz: 'olvasoszoba', x: -11.05, y: 0.003, z: -0.78, ry: 0.7, fajta: 'cedula', nev: 'Leesett kölcsönzőcédula', szoveg: 'A csend ára, házi példány. Utoljára Kárpáti Dénes vitte ki, október 14-én. A visszahozatal rovata üres.' },
  { id: 'borito', sz: 'grafika', x: 8.05, y: 0.76, z: -6.2, ry: -0.3, fajta: 'borito', nev: 'Borítóterv', szoveg: 'A csend ára, jubileumi kiadás. A cím kész, a szerző helyén üres fehér csík.' },
  { id: 'elismerveny', sz: 'szerkesztoseg', x: -0.77, y: 0.76, z: 1.3, ry: 0.03, fajta: 'papir', nev: 'Rendőrségi elismervény', szoveg: 'A rendőrség szombaton elvitte a komód iratait és Dénes telefonját. Mindenről másolatot hagytak itt: abból áll össze a dosszié.' }
];
