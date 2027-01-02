// A titkos tartalmat a szerverfüggvényhez köti. Kulcs nélkül a játék eleje a lenyomatokból ellenőrizhető.
import fs from 'node:fs';
const ki = 'functions/_titkos.js', hj = 'public/assets/hang/jegyzek.json'; if (!fs.existsSync(hj)) { fs.mkdirSync('public/assets/hang', { recursive: true }); fs.writeFileSync(hj, '{}'); }
if (fs.existsSync('private/content/index.js')) fs.writeFileSync(ki, "export * from '../private/content/index.js';\n");
else {
  const h = JSON.parse(fs.readFileSync('content/lenyomatok.json', 'utf8'));
  fs.writeFileSync(ki, `const h=${JSON.stringify(h)};
export const LANC=Object.keys(h.lanc),PARBESZEDEK=[],FAJLOK=[],UZENETEK={},VALASZOK={},FALIRAS={},SZOVEGEK={},BEFEJEZESEK={},SZEREPLOK={},HANGOK={};
export const MEGOLDASOK={...Object.fromEntries(Object.entries(h.lanc).map(([k,v])=>[k,{hash:v,reszHash:h.resz[k]}])),...Object.fromEntries(Object.entries(h.titok).map(([k,v])=>[k,{hash:v,elo:'lehetetlen-riasztas'}]))};\n`);
}
