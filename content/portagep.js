// A porta gépének saját adatai. Ami a nyomozáshoz tartozik, az az iratokban van; itt a ház hétköznapja látszik.
import { ALKALMI, HAZIAK } from './szereplok.js'; import { SZOBAK } from './beallitas.js';
export const MA = '2026.10.19.', PENTEK = '2026.10.16.';
const ERKEZES = { portas: '15:00', takarito: '15:10', futo: '15:25', judit: '15:40', iren: '16:20', tibor: '16:35', bori: '17:05', hangmester: '17:30', gyakornok: '18:10', amina: '16:05', kristof: '16:45', sara: '17:15', zoltan: '17:50', dorka: '18:25', rita: '17:20', andras: '18:50', adam: '19:05', petra: '19:10', mori: '16:30', bela: '18:35', dezi: '15:50', sanyi: '19:25', samuel: '17:40', ede: '18:15', tarik: '15:55', somi: '18:00', hari: '16:10', arjun: '15:20' };
export const BENT = [...HAZIAK, ...ALKALMI].map(h => { const [nev, szerep] = h.nev.split(', '); return [nev, szerep, h.jaro ? 'a házat járja' : SZOBAK[h.sz], ERKEZES[h.id]]; }).sort((a, b) => a[3].localeCompare(b[3]));
export const MAI_NAPLO = [...BENT.map(([nev, , , ido]) => [ido, nev, 'Be']), ['20:05', 'Külső korrektor', 'Be']];
export const UZENOFAL = [
  ['19:20', 'Kun Judit', 'Teát főztem. Aki kér, jöjjön fel, a portára nem viszek le.'],
  ['18:45', 'Szendrei Bori', 'A piros ernyő a tartóban az enyém. Aki elviszi, annak kinyomtatom a nevét. Plakátra.'],
  ['18:05', 'Kocsis Marika', 'Az emeleti női mosdóban vizes a padló. Kitettem a táblát, tessék is elolvasni.'],
  ['17:40', 'Bokor Gyuri', 'Próbálok a tárgyalóban. Ha furcsa hangot hallotok, az én vagyok, nem a cső.'],
  ['16:50', 'Vadas Tibor', 'Ma ötször kerestek a boltok. Ha hatodszor is hívnak, azt mondjátok, a nyomdában vagyok.'],
  ['16:25', 'Halmos Irén', 'Köszönöm a széket. A régit is szerettem, de ez nem dől el.'],
  ['15:45', 'Deák Laci', 'A kazán megy, 1,5 bar. Ha valahol hideg a radiátor, szóljatok, ne kopogjatok rajta.'],
  ['15:05', 'Kónya Ernő', 'A házat délután visszakaptuk. Aki bejön, húzza le a kártyáját, akkor is, ha ismerem.']
];
export const IDOJARAS = [['20 óra', 'eső', '9 fok'], ['22 óra', 'eső', '8 fok'], ['0 óra', 'eső', '8 fok'], ['2 óra', 'gyenge eső', '7 fok'], ['4 óra', 'felhős', '7 fok'], ['6 óra', 'köd', '6 fok']];
export const TELEFON = [['Info vonal', '211', 'Éjjel-nappal felveszik. Nekik van türelmük.'], ['Segélyhívó', '112', 'Mentő, tűzoltó, rendőrség.'], ['Házi készülékek', '–', 'Ma este csak a 211-et kapcsolják. Akit keres, ahhoz menjen fel.']];
export const HAZREND = [['Utcai kapu', '20:00 után csukva, belülről a portás nyitja'], ['Belső kapu', 'csak kártyával nyílik'], ['Vendégkártya', 'név ellenében jár, távozáskor visszakérjük'], ['Kulcs', 'aláírásra adjuk, a füzet a pulton fekszik'], ['Lift', 'nincs; a teherfelvonó csak könyvet visz'], ['Utolsó kör', 'éjfélkor, lámpával']];
