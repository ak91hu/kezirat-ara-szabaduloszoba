// Hamis stáblista és befejezések.
import { A, figyel, kuld, jel, van, megoldott, ment, mentMost, T, uj } from './rendszer/allapot.js';
import { befejezes } from './rendszer/szerver.js';
import * as H from './rendszer/hang.js';
import { elem as $, valaszt, szol } from './ui/felulet.js';
import { kezel, hova, varj, kioldas, fogas, kozelVege } from './jatek.js';
import { kesobbi, parbeszedek } from './rendszer/allapot.js';
// Ha a befejezés szövege nem jön meg, a játékos nem marad a sötétben: addig próbálhatja, amíg sikerül.
async function vegso(melyik, f) { for (;;) { try { const b = await befejezes(melyik); if (b) return b; } catch { /* alább újra lehet próbálni */ } const d = $('div'), g = $('button', '', 'Újra megpróbálom'); d.append($('p', 'lat', 'Nem érem el a kiadó szerverét. A mentésed megvan, innen folytatjuk.'), g); f.append(d); g.focus(); await new Promise(r => { g.onclick = r; }); d.remove(); } }
const fekete = () => { const f = $('div', 'fekete'); f.style.opacity = 0; document.body.append(f); requestAnimationFrame(() => { f.style.opacity = 1; }); return f; }; const var_ = ms => new Promise(r => setTimeout(r, window.__gyors ? 5 : ms));
export async function vege(J, melyik, kesz) {
  J.mod = 'ui'; kioldas(); const f = fekete(), b = kesz || await vegso(melyik, f); await var_(1400); f.append($('h1', '', b.cim)); f.querySelector('h1').style.alignSelf = 'end'; const d = $('div'); f.append(d); for (const s of b.sz) { const p = $('p', '', s); d.append(p); await var_(200); p.classList.add('lat'); await var_(2600); }
  if (melyik === 'stet' || melyik === 'nevvel') { await var_(1500); f.replaceChildren(); await H.beszed('H8_denes_utolso', T.H8 || ''); H.zaj('csorges'); const titkok = kesobbi.parbeszedek.concat(parbeszedek()).filter((p, i, a) => p.titok && a.findIndex(q => q.id === p.id) === i), o = $('span', 'orszo', titkok.every(p => megoldott(p.id)) ? T.orszo : ' '); f.append(o); await var_(3500); if (o.textContent.trim()) { const p = $('p', '', T.elsoMondat); f.append(p); await var_(300); p.classList.add('lat'); await var_(4500); } A.vege = melyik; kuld('vege', melyik); jel('vege-volt'); mentMost(); }
  const k = $('button', '', melyik === 'stet' || melyik === 'nevvel' ? 'Még maradok a házban' : 'Visszalépek a döntés elé'); f.append(k); k.focus(); f.dataset.vege = melyik; await new Promise(r => { k.onclick = r; }); f.style.opacity = 0; setTimeout(() => f.remove(), 1200); J.mod = 'jatek'; fogas();
}
export function kosd(J) {
  J.vege = (m, k) => vege(J, m, k);
  figyel('stablista', async () => {
    J.mod = 'ui'; kioldas(); const f = fekete(), s = $('div', 'stab'); H.zaj('drama', null, 0.8); const sor = ['A KÉZIRAT ÁRA', '', 'Írta: Váradi Márton', 'Kiadta: Őrszó Könyvkiadó', '', 'Szedés és tördelés: Bencze Gábor', 'Rádiófelvétel: Kárpáti Emma', 'Címlapfotó: Fekete Lilla', 'Jogtisztaság: Szabó Nóra', '', ['marad', T.stabNev || ''], '', 'Korrektor: Ön', '', 'Köszönjük, hogy velünk dolgozott.']; for (const t of sor) s.append(Array.isArray(t) ? $('div', t[0], t[1]) : $('div', '', t || ' ')); f.append(s); await var_(1500); const h = innerHeight + s.offsetHeight, t0 = performance.now(), D = window.__gyors ? 60 : 21000; const m = s.querySelector('.marad'); await new Promise(r => { const l = n => { const t = Math.min(1, (n - t0) / D); s.style.transform = `translateY(${-h * t}px)`; t < 1 ? requestAnimationFrame(l) : r(); }; requestAnimationFrame(l); });
    f.append($('p', 'lat', 'Utcára nyíló kapu. Eső.')); f.querySelector('p').classList.add('kis'); jel('stablista:volt'); hova('porta', 0.1, 4.6, Math.PI); await var_(1500); f.style.opacity = 0; setTimeout(() => f.remove(), 1200); J.mod = 'jatek'; fogas(); J.uzen('kezi-szedes'); setTimeout(() => szol(`A kapu üvegén, a párában friss írás: „${T.stabV || ''}”`, 6000), 1500);
  });
  kezel('fokapu', async () => { if (!van('stablista:volt') || van('oroknaptar')) return szol(van('stablista:volt') ? 'Még nem mehetsz el. A dosszié nincs kész.' : 'A kapu zárva. Reggel nyitják.'); const v = await valaszt('A kapu nyitva. Odakint esik.', ['Kilépek az utcára', 'Még visszafordulok']); if (v === 0) vege(J, 'masodik'); });
}
