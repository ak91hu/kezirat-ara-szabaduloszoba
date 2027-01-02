// Szereposztás a felvételekhez. A hangok részben az ElevenLabs magyar könyvtárából valók, részben a szereplők korához és megjelenéséhez tervezettek; a szögletes zárójeles jelek az előadásmódot adják meg.
export const SZEREPEK = {
  DÉNES: { hang: 'qYnhMe5zZrHYHGW8doE1', nev: 'Dénes (idősebb férfi)', nem: 'férfi', jel: '[tired] [quietly]' },
  VÁRADI: { hang: 'WYg5oajoUHxVa6ikQXec', nev: 'Freddy', nem: 'férfi', jel: '[restrained] [softly]' },
  MŰSORVEZETŐ: { hang: 'rlxsbADLInnFyRAXDQLB', nev: 'Andris', nem: 'férfi', jel: '[warmly] [relaxed]' },
  LEVENTE: { hang: 'cMsXlIKXHl8d4otxIJz2', nev: 'Neo Atti', nem: 'férfi', jel: '[softly] [sad]' },
  KLÁRA: { hang: 'E8fGKK3OUNrGTdmkyRdt', nev: 'Réka', nem: 'női', jel: '[calm] [warmly]' },
  LILLA: { hang: '9QppwToemG29A6UTSbwz', nev: 'Vivianna', nem: 'női', jel: '[restrained anger] [quietly]' },
  IRÉN: { hang: 'VBtKeiYWsuywRVH5aogq', nev: 'Irén (idős nő)', nem: 'női', jel: '[elderly] [warmly]' },
  TIBOR: { hang: '2AoFdiz8RQ5WsYLYuMnp', nev: 'László', nem: 'férfi', jel: '[cheerful] [relaxed]' },
  BORI: { hang: 'LHd1o0sXDSOHnsdcjLbM', nev: 'Zsófia', nem: 'női', jel: '[dry humor] [quickly]' },
  PALI: { hang: 'oQsodwfKgtViOWP2TDJC', nev: 'János', nem: 'férfi', jel: '[elderly] [chuckles]' },
  JUDIT: { hang: '6hq2ExGkhd5zSObvcLhX', nev: 'Foxi', nem: 'női', jel: '[mock serious]' },
  PORTÁS: { hang: '1ySJmS3JDhK2mGxEl6qv', nev: 'Ernő (idős férfi)', nem: 'férfi', jel: '[warmly] [unhurried]' },
  PANNI: { hang: 'yR1mSPQubLq7xjKsNWaN', nev: 'Panni (fiatal nő)', nem: 'női', jel: '[cheerful] [casual]' },
  MARIKA: { hang: 'hRXkSbfALtsHy4GP7qsK', nev: 'Marika (idősebb nő)', nem: 'női', jel: '[chatty] [warmly]' },
  LACI: { hang: 'mgTuboj6FtEYr1kcnKVG', nev: 'Laci (idősebb férfi)', nem: 'férfi', jel: '[calm] [dry humor]' },
  GYURI: { hang: 'KW9yWdU1yNspk9qOdWEp', nev: 'Gyuri (érett férfi)', nem: 'férfi', jel: '[relaxed] [friendly]' },
  AMINA: { hang: 'LyouIMFyg1spfY8LmeBe', nev: 'Amina (fiatal nő)', nem: 'női', jel: '[friendly] [calm]' },
  DORKA: { hang: 'zALxZFfHcbRlDKffOgqT', nev: 'Dorka (érett nő)', nem: 'női', jel: '[confident] [dry humor]' },
  SÁRA: { hang: 'kXbtk6r7gKNfNAXAath2', nev: 'Sára (fiatal nő)', nem: 'női', jel: '[playful] [quickly]' },
  KRISTÓF: { hang: 'onOtHHeNNVOxLFI7203r', nev: 'Kristóf (érett férfi)', nem: 'férfi', jel: '[calm] [polite]' },
  ZOLTÁN: { hang: 'GzB45oGfnnyQj4K40TrA', nev: 'Zoltán (érett férfi)', nem: 'férfi', jel: '[thoughtful] [unhurried]' },
  RITA: { hang: 'uDr18W1kYmFN63b4PqWp', nev: 'Rita (nő)', nem: 'női', jel: '[tired] [warmly] [slowly]' },
  ANDRÁS: { hang: 'rlxsbADLInnFyRAXDQLB', nev: 'Andris', nem: 'férfi', jel: '[nervous] [quietly]' },
  ÁDÁM: { hang: 'cL7lId6C9ToC4Az5UejM', nev: 'Ádám (érett férfi)', nem: 'férfi', jel: '[cheerful]' },
  PETRA: { hang: 'd8V0HTGFaSP4jZw6liiZ', nev: 'Petra (nő)', nem: 'női', jel: '[amused]' },
  NACUKO: { hang: 'HVpUSspMQKnPdcdP8POY', nev: 'Nacuko (idős nő)', nem: 'női', jel: '[calm] [quiet amusement]' },
  INFO: { hang: '3w3wekuD5gl2p2VY6XPZ', nev: 'Noémi', nem: 'női', jel: '[polite]' }
};
// Soronkénti előadásmód a nyilvános felvételekhez (a sor eleje szerint).
export const RENDEZES = {
  'DÉNES: Ha közben': '[tired] [quietly]',
  'VÁRADI: Nem teheted': '[furious] [quietly]',
  'DÉNES: Veled?': '[cold amusement]',
  'VÁRADI: Ma este': '[threatening] [quietly]',
  'DÉNES: Gyere.': '[tired] [unimpressed]',
  'VÁRADI: Nem tudom. Mintha': '[charming] [chuckles]',
  'VÁRADI: Meglöktem': '[exhausted] [trembling voice]',
  'VÁRADI: Tudja, mi': '[broken] [slowly]',
  'VÁRADI: Én meg arra': '[bitter] [exhales]'
};
