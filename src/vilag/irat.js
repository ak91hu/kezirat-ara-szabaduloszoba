// Iratok: a szöveg kódból kerül a papírra, így ékezethelyes és közelről is olvasható.
import * as THREE from 'three';
import { veletlen } from './epit.js';
import { elenged } from './anyagok.js';
import { fajl, A, T } from '../rendszer/allapot.js';
import { boritoVaszon } from './boritok.js';
import { fotoVaszon, fotoLap, elohivando, vanKep, ARCOK } from './fotok.js';
const B = { gep: '"Courier Prime"', konyv: '"EB Garamond"', lilla: '"Caveat"', klara: '"Marck Script"', vera: '"Kalam"', levente: '"Patrick Hand"', kezes: '"Patrick Hand"', mono: '"IBM Plex Mono"', ui: '"IBM Plex Sans"' };
export const betuk = async () => { await Promise.all(Object.values(B).flatMap(f => [document.fonts.load(`32px ${f}`, 'őűáé'), document.fonts.load(`700 32px ${f}`, 'őűáé')])); await document.fonts.ready; };
const S = { karton: ['gep', '#cdb88c', '#2a2119'], gep: ['gep', '#e9e1cd', '#1f1b18'], level: ['konyv', '#efe9da', '#1c1a18'], kezes: ['kezes', '#ece2c8', '#1b2a52'], kezes_klara: ['klara', '#ece5d3', '#1a1a2e'], fuzet: ['vera', '#e9e8dc', '#20356e'], tabla: ['ui', '#f1eee6', '#1d1f22'], leporello: ['mono', '#e6e9dd', '#24262b'], sms: ['ui', '#e8e5de', '#1b1c1e'], diszes: ['konyv', '#efe6cf', '#451216'], konyv: ['konyv', '#ece0c4', '#1e1812'], ujsag: ['konyv', '#d8ccb0', '#191714'], vazlat: ['kezes', '#e9e6da', '#7c1414'], kepeslap: ['levente', '#e3d5b4', '#23304a'], katalogus: ['konyv', '#ece4d0', '#1e1a15'], hang: ['gep', '#d9ccb0', '#1f1b18'] };
export function papir(ctx, w, h, szin, mag = 1, o = {}) {
  const r = veletlen(mag); ctx.fillStyle = szin; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * h, R = 160 + r() * 420, g = ctx.createRadialGradient(x, y, 0, x, y, R); const c = r() < 0.6 ? '90,60,20' : '255,250,235'; g.addColorStop(0, `rgba(${c},${0.015 + r() * 0.03})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R); }
  ctx.lineWidth = 1; for (let i = 0; i < 700; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 4 + r() * 16; ctx.strokeStyle = r() < 0.5 ? 'rgba(80,60,30,.07)' : 'rgba(255,255,245,.12)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, 0, w, 0); const g2 = ctx.createLinearGradient(0, 0, 0, h); for (const q of [g, g2]) { q.addColorStop(0, 'rgba(70,45,15,.15)'); q.addColorStop(0.03, 'rgba(70,45,15,.02)'); q.addColorStop(0.97, 'rgba(70,45,15,.02)'); q.addColorStop(1, 'rgba(70,45,15,.15)'); ctx.fillStyle = q; ctx.fillRect(0, 0, w, h); }
  if (o.folt) { ctx.strokeStyle = 'rgba(92,52,18,.17)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(w * (0.2 + r() * 0.6), h * (0.55 + r() * 0.3), 74, 0.3 + r(), 6 + r()); ctx.stroke(); }
}
// Hajtásnyom: a gerinc egyik oldala világos, a másik árnyékos.
function hajtas(x, w, y, vissza) { const g = x.createLinearGradient(0, y - 26, 0, y + 26), v = 'rgba(255,252,240,', s = 'rgba(60,42,18,'; g.addColorStop(0, s + '0)'); g.addColorStop(0.46, (vissza ? v : s) + (vissza ? '.3)' : '.13)')); g.addColorStop(0.5, s + '.26)'); g.addColorStop(0.54, (vissza ? s : v) + (vissza ? '.13)' : '.3)')); g.addColorStop(1, s + '0)'); x.fillStyle = g; x.fillRect(0, y - 26, w, 52); }
const lyuk = (x, a, b) => { x.fillStyle = '#4a4238'; x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); x.fillStyle = '#6d6456'; x.beginPath(); x.arc(a + 2, b + 3, 12.5, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,252,240,.6)'; x.lineWidth = 2; x.beginPath(); x.arc(a, b, 16, 0.3, 2.2); x.stroke(); };
// A házon kívülről érkezett levelek fejléce nem a kiadóé.
const HAZON = /^(Szerkesztőség|Kiadó|Titkárság|Gondnokság|Porta|Portás|Kötészet|Hangszoba|Hangmester|Épületfelügyelet|Személyzet|Szerzői osztály|Igazgatóság|Kun Judit|Vadas Tibor|Szendrei Bori|Halmos Irén|Bokor Gyuri|Kocsis Marika|Pali bácsi|Kárpáti .*|Bencze Gábor|Deák Laci|Somogyi Panni)$/;
function fejlec(x, f, bal, w, tinta) {
  const haz = HAZON.test(f.ki || '') && !f.f.endsWith('.eml'); x.fillStyle = tinta; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  if (haz) { x.strokeStyle = x.fillStyle = '#7a1d18'; x.lineWidth = 3; x.strokeRect(bal, 58, 52, 52); x.font = `700 42px ${B.konyv}`; x.textAlign = 'center'; x.fillText('Ő', bal + 26, 100); x.textAlign = 'left'; x.font = `700 31px ${B.konyv}`; x.fillText('ŐRSZÓ KÖNYVKIADÓ', bal + 70, 84); x.fillStyle = tinta; x.font = `italic 27px ${B.konyv}`; x.fillText(f.ki, bal + 70, 112); }
  else { x.font = `700 34px ${B.konyv}`; x.fillText((f.f.endsWith('.eml') ? 'Kinyomtatott e-mail · ' : '') + (f.ki || ''), bal, 98); }
  x.textAlign = 'right'; x.font = `27px ${B.konyv}`; x.fillText(f.d || '', w - bal, 104); x.textAlign = 'left'; x.fillStyle = 'rgba(122,29,24,.7)'; x.fillRect(bal, 128, w - 2 * bal, 2.5); x.fillRect(bal, 134, w - 2 * bal, 1); return 212;
}
export function tordel(ctx, s, max) { const ki = []; for (const be of s.split('\n')) { let sor = ''; for (const sz of be.split(/(?<= )/)) { if (sor && ctx.measureText((sor + sz).trimEnd()).width > max) { ki.push(sor.trimEnd()); sor = sz; } else sor += sz; } ki.push(sor); } return ki; }
const tisztit = s => s.replace(/<\/?[a-z]+>/g, '').replace(/~~/g, '');
export const iratSzoveg = f => {
  let s = f.sz; if (s === '@uzenetek') s = A.uzenet.map(u => u.t + (u.en ? '\nÉn: ' : '\nSzabó Nóra: ') + u.sz).join('\n\n') || 'Még nincs üzenet.'; else if (s[0] === '@') s = T[s.slice(1)] || '';
  return s;
};
export const simaSzoveg = f => `${f.c}\n\n${tisztit(iratSzoveg(f)).replace(/\|/g, ' – ')}${f.hat ? '\n\nA hátoldalon:\n' + tisztit(f.hat) : ''}`;

// Képes iratok (gyűjtemény, házfotók): a kép a háttérben töltődik, addig üres keret látszik.
const kepek = new Map(); export const kepes = f => f.st === 'katalogus' || f.st === 'hazfoto'; export function kepKesz(f) { if (!kepes(f)) return Promise.resolve(); if (!kepek.has(f.kep)) { const k = new Image(); k.src = `/assets/kep/${f.kep}.webp`; kepek.set(f.kep, k); k.kesz = k.decode().catch(() => {}); } return kepek.get(f.kep).kesz; }
const kepbe = (x, f, a, b, w, h) => { kepKesz(f); const k = kepek.get(f.kep); x.fillStyle = '#d9d0ba'; x.fillRect(a, b, w, h); if (k.complete && k.naturalWidth) { const m = Math.max(w / k.naturalWidth, h / k.naturalHeight), sw = w / m, sh = h / m; x.drawImage(k, (k.naturalWidth - sw) / 2, (k.naturalHeight - sh) / 2, sw, sh, a, b, w, h); } };
// Kóddal rajzolt ábrák és alaprajzok; a rajzolók maguk jelentkeznek be.
export const rajzok = {};
// Oszlopszélesség a tartalom arányában; a leghosszabb szó mindig elfér, különben null: kisebb betű kell.
const oszlop = (x, so, mx) => { const sz = t => x.measureText(t).width, sul = so[0].map((_, i) => Math.max(...so.map(s => sz(s[i] || ''))) + 34), min = so[0].map((_, i) => Math.max(...so.flatMap(s => (s[i] || '').split(' ').map(sz))) * 1.04 + 24), o = sul.reduce((a, b) => a + b), mo = min.reduce((a, b) => a + b); if (mo > mx) return null; const k = sul.map((v, i) => Math.max(min[i], v * mx / o)), tobb = k.reduce((a, b) => a + b) - mx, laza = k.reduce((a, v, i) => a + v - min[i], 0); return k.map((v, i) => v - (laza ? (v - min[i]) / laza * tobb : 0)); };
// fal: távolról olvasott, kitűzött példány; vastagabb betű, keskeny margó, nagyobb szöveg.
export const vastagit = (x, m = 0.034) => { const ir = x.fillText.bind(x); x.fillText = (...a) => { ir(...a); const v = x.lineWidth, s = x.strokeStyle; x.lineWidth = parseFloat(x.font.match(/([\d.]+)px/)?.[1] || 30) * m; x.strokeStyle = x.fillStyle; x.lineJoin = 'round'; x.strokeText(...a); x.lineWidth = v; x.strokeStyle = s; }; };
export function iratVaszon(f, hat = false, fal = false) {
  if (f.st === 'rajz') return rajzok[f.rajz](f);
  if (f.st === 'borito' && !hat) return boritoVaszon(f);
  if (f.st === 'hazfoto' && !hat) { const c = document.createElement('canvas'); c.width = 1280; c.height = 860; const x = c.getContext('2d'); x.fillStyle = '#efe9da'; x.fillRect(0, 0, 1280, 860); kepbe(x, f, 34, 34, 1212, 792); return c; }
  if (['foto', 'kamera'].includes(f.st)) return hat ? hatlap(f) : fotoVaszon(f.kep);
  const [bt, szin, tinta] = S[f.st] || S.gep, w = f.st === 'karton' || f.st === 'kepeslap' ? 1400 : 1024, h = f.st === 'karton' || f.st === 'kepeslap' ? 1000 : 1448;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), mag = f.f.length * 97 + f.f.charCodeAt(3) * 13;
  papir(x, w, h, szin, mag, { folt: mag % 3 === 0 }); if (fal) vastagit(x); const r = veletlen(mag);
  if (hat) { x.fillStyle = 'rgba(40,40,46,.85)'; x.font = `52px ${B.levente}`; let y = 170; for (const s of tordel(x, f.hat || '', w - 200)) { x.fillText(s, 100, y); y += 66; } return c; }
  if (f.st === 'fuzet') { x.strokeStyle = 'rgba(60,90,160,.22)'; x.lineWidth = 1.4; for (let i = 0; i < w; i += 36) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i < h; i += 36) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }
  if (f.st === 'leporello') { x.fillStyle = 'rgba(90,150,110,.12)'; for (let i = 0; i < h; i += 88) x.fillRect(60, i, w - 120, 44); x.fillStyle = '#1b1a19'; for (let i = 26; i < h; i += 52) for (const k of [28, w - 28]) { x.beginPath(); x.arc(k, i, 9, 0, 7); x.fill(); } }
  if (f.st === 'diszes') { x.strokeStyle = '#9a7a3c'; x.lineWidth = 4; x.strokeRect(46, 46, w - 92, h - 92); x.lineWidth = 1.5; x.strokeRect(58, 58, w - 116, h - 116); }
  const bal = f.st === 'diszes' ? 130 : fal ? 62 : 96, kozep = f.st === 'diszes'; let y = f.st === 'karton' ? 110 : 150; if (['gep', 'level', 'tabla'].includes(f.st)) y = fejlec(x, f, bal, w, tinta); if (f.st === 'katalogus') { kepbe(x, f, bal, 80, w - 2 * bal, 776); x.strokeStyle = 'rgba(60,45,20,.5)'; x.lineWidth = 2; x.strokeRect(bal, 80, w - 2 * bal, 776); y = 930; }
  x.fillStyle = tinta; x.textBaseline = 'alphabetic';
  const cim = f.st === 'katalogus' ? 54 : f.st === 'ujsag' ? 60 : f.st === 'diszes' ? 58 : f.st === 'karton' || f.st === 'leporello' ? 38 : 50; x.font = `700 ${cim}px ${B[bt]}`;
  if (f.st === 'ujsag') { x.font = `italic 30px ${B.konyv}`; x.fillText(`Napi Krónika   ·   ${f.d}`, bal, 90); x.fillRect(bal, 104, w - 2 * bal, 3); x.font = `700 60px ${B.konyv}`; y = 176; }
  if (f.st !== 'konyv' || !f.sz.startsWith(f.c.toUpperCase())) for (const s of tordel(x, f.c, w - 2 * bal)) { x.textAlign = kozep ? 'center' : 'left'; x.fillText(s, kozep ? w / 2 : bal, y); y += cim * 1.18; }
  x.fillRect(bal, y - 14, w - 2 * bal, 2); y += 48;
  const meret0 = { karton: 34, leporello: 27, tabla: 27, kezes: 40, kezes_klara: 44, fuzet: 38, ujsag: 34, konyv: 38, diszes: 40, katalogus: 38, level: 36, sms: 32, kepeslap: 46, vazlat: 42, hang: 32 }[f.st] || 32; let sz = iratSzoveg(f);
  // A betű akkora, hogy a szöveg kitöltse a lapot: rövid cédulán nagy, hosszú naplóban kisebb.
  const NO = ['gep', 'level', 'tabla', 'kezes', 'kezes_klara', 'fuzet', 'vazlat', 'sms', 'kepeslap', 'ujsag', 'konyv', 'hang'].includes(f.st), hely = h * (f.st === 'gep' ? 0.85 : 0.94) - y, mx0 = w - 2 * bal, magas = m => { x.font = `${m}px ${f.st === 'tabla' ? B.ui : B[bt]}`; if (f.st === 'tabla') { const so = sz.split('\n').map(s => s.split('|')), sul = oszlop(x, so, mx0); if (!sul) return 1e9; return so.reduce((a, s) => a + Math.max(...s.map((t, j) => tordel(x, t || '', sul[j] - 20).length)) * m * 1.4 + m * 0.8, 0); } if (sz.split('\n').some(l => l.split(' – ').length > 3 && x.measureText(l).width > mx0)) return 1e9; return sz.split('\n').reduce((a, be) => a + tordel(x, tisztit(be), mx0).reduce((q, s) => q + m * 1.42 * (s ? 1 : 0.55), 0), 0); }; let meret = meret0; if (NO && !/<lilla>/.test(sz)) for (let m = Math.round(meret0 * (fal ? 2.7 : f.st === 'tabla' ? 2 : 1.9)); m > meret0; m -= 2) if (magas(m) < hely * 0.92) { meret = m; break; } if (/<lilla>/.test(sz)) meret = 44; y += Math.max(0, meret - 40); const koz = meret * 1.42;
  if (f.st === 'tabla') {
    const so = sz.split('\n').map(s => s.split('|')); x.font = `${meret}px ${B.ui}`; const mx = w - 2 * bal, k = oszlop(x, so, mx) || so[0].map(() => mx / so[0].length), sm = meret * 1.4, fent = y - meret * 1.25;
    so.forEach((s, i) => { x.font = `${i ? 400 : 700} ${meret}px ${B.ui}`; const cel = s.map((t, j) => tordel(x, t || '', k[j] - 20)), m = Math.max(...cel.map(v => v.length)), sor = m * sm + meret * 0.8; x.fillStyle = i ? (i % 2 ? 'rgba(60,45,20,.045)' : 'rgba(255,255,250,.25)') : 'rgba(110,28,24,.16)'; x.fillRect(bal, y - meret * 1.25, mx, sor); x.fillStyle = tinta; let px = bal; cel.forEach((v, j) => { v.forEach((t, l) => x.fillText(t, px + 10, y + l * sm)); px += k[j]; }); y += sor; x.fillStyle = 'rgba(40,30,20,.35)'; x.fillRect(bal, y - meret * 1.25, mx, i ? 1.2 : 2.5); x.fillStyle = tinta; });
    x.strokeStyle = 'rgba(40,30,20,.35)'; x.lineWidth = 1.5; let px = bal; for (const v of [...k, 0]) { x.beginPath(); x.moveTo(px, fent); x.lineTo(px, y - meret * 1.25); x.stroke(); px += v; }
  } else {
    const kis = f.st === 'ujsag' ? 1 : 1; x.font = `${meret * kis}px ${B[bt]}`;
    if (['kezes', 'kezes_klara'].includes(f.st) && mag % 2) { x.strokeStyle = 'rgba(60,90,150,.17)'; x.lineWidth = 1.5; for (let v = y + koz * 0.16; v < h - 60; v += koz) { x.beginPath(); x.moveTo(50, v); x.lineTo(w - 50, v); x.stroke(); } }
    for (const be of sz.split('\n')) {
      const lilla = /<lilla>/.test(be), ath = be.match(/~~(.+?)~~/); x.font = `${lilla && be.trim().startsWith('<') ? 64 : meret}px ${lilla && be.trim().startsWith('<') ? B.lilla : B[bt]}`;
      if (lilla && !be.trim().startsWith('<')) { let px = bal; for (const d of be.split(/(<lilla>.*?<\/lilla>)/)) { const l = d.startsWith('<'); x.font = `${l ? meret * 1.3 : meret}px ${l ? B.lilla : B.kezes}`; const t = tisztit(d); if (px + x.measureText(t).width > w - bal) { px = bal + 60; y += koz; } x.fillText(t, px, y); px += x.measureText(t).width; } y += koz * 1.15; continue; }
      for (const s of tordel(x, tisztit(be), w - 2 * bal)) { x.save(); x.translate(kozep ? w / 2 : bal, y); if (['kezes', 'kezes_klara', 'fuzet', 'kepeslap', 'vazlat'].includes(f.st)) x.rotate((r() - 0.5) * 0.008); if (f.st === 'gep' || f.st === 'karton') x.globalAlpha = 0.82 + r() * 0.18; x.textAlign = kozep ? 'center' : 'left'; x.fillText(s, 0, 0); x.restore(); y += s ? koz : koz * 0.55; }
      if (ath) { const el = x.measureText(tisztit(be.split('~~')[0])).width; x.fillRect(bal + el - 4, y - koz - 12, x.measureText(ath[1]).width + 8, 4); }
    }
  }
  if (f.st === 'karton' && !/HIÁNYZIK|hiányzik/.test(f.sz)) { x.save(); x.translate(w - 330, 170); x.rotate(0.02); x.fillStyle = '#b9ab8d'; x.fillRect(0, 0, 220, 290); portre(x, f, 220, 290); x.strokeStyle = 'rgba(110,60,30,.8)'; x.lineWidth = 5; x.strokeRect(60, -10, 34, 22); x.restore(); }
  if (f.st === 'karton' && /hiányzik/.test(f.sz)) { x.fillStyle = 'rgba(130,64,24,.55)'; x.fillRect(w - 270, 170, 40, 12); x.fillRect(w - 180, 172, 40, 12); }
  if (['gep', 'karton'].includes(f.st) && (f.st === 'karton' || HAZON.test(f.ki || ''))) { x.save(); x.translate(w - 250, h - 170); x.rotate(-0.16 + r() * 0.2); x.strokeStyle = x.fillStyle = 'rgba(110,20,26,.55)'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 62, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = `700 30px ${B.konyv}`; x.fillText('ŐRSZÓ', 0, 4); x.font = `20px ${B.konyv}`; x.fillText('Könyvkiadó', 0, 30); x.restore(); }
  if (['gep', 'level', 'kezes', 'kezes_klara'].includes(f.st) && mag % 4) { hajtas(x, w, h / 3, mag % 2); hajtas(x, w, h * 2 / 3, !(mag % 2)); } if (f.st === 'tabla' || f.st === 'gep' && mag % 4 === 0) for (const q of [-0.055, 0.055]) lyuk(x, 40, h * (0.5 + q));
  return c;
}
// Kitalált arc: durva raszteres igazolványkép
function portre(x, f, w, h) {
  const arc = ARCOK.find(n => f.f.includes(n)); if (arc && vanKep('arc_' + arc)) { x.drawImage(fotoVaszon('arc_' + arc), 8, 8, w - 16, h - 16); x.fillStyle = 'rgba(150,125,85,.16)'; x.fillRect(8, 8, w - 16, h - 16); return; }
  const fe = /Klára|Emma|Lilla|Vera/.test(f.c + f.sz.slice(0, 60)), r = veletlen(f.f.length * 31), c = document.createElement('canvas'); c.width = 55; c.height = 72; const p = c.getContext('2d');
  p.fillStyle = '#a9a08c'; p.fillRect(0, 0, 55, 72); p.fillStyle = '#2b2824'; p.beginPath(); p.ellipse(27, 76, 24, 24, 0, 0, 7); p.fill(); p.fillStyle = '#857a69'; p.fillRect(22, 44, 11, 12); p.fillStyle = fe ? '#28201a' : '#3a342c'; p.beginPath(); p.ellipse(27, fe ? 32 : 26, fe ? 17 : 14, fe ? 23 : 16, 0, 0, 7); p.fill();
  p.fillStyle = '#b3a791'; p.beginPath(); p.ellipse(27, 33, 11, 15, 0, 0, 7); p.fill(); p.fillStyle = '#4a4238'; p.fillRect(20, 30, 5, 2); p.fillRect(30, 30, 5, 2); p.fillStyle = '#8d8270'; p.fillRect(27, 33, 2, 6); p.fillStyle = '#5d4f44'; p.fillRect(23, 42, 9, 1.6); if (r() < 0.4) { p.strokeStyle = '#222'; p.strokeRect(19, 28, 7, 5); p.strokeRect(29, 28, 7, 5); }
  const g = p.createLinearGradient(0, 0, 55, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); p.fillStyle = g; p.fillRect(0, 0, 55, 72);
  x.save(); x.imageSmoothingQuality = 'high'; x.filter = 'blur(1.5px)'; x.drawImage(c, 8, 8, w - 16, h - 16); x.filter = 'none'; x.globalAlpha = 0.2; for (let i = 0; i < 1500; i++) { x.fillStyle = r() < 0.5 ? '#000' : '#fff'; x.fillRect(8 + r() * (w - 18), 8 + r() * (h - 18), 2, 2); } x.restore();
}
function hatlap(f) { const c = document.createElement('canvas'); c.width = 1200; c.height = 800; const x = c.getContext('2d'); papir(x, 1200, 800, '#d9d0ba', 5); x.fillStyle = '#28345c'; x.font = `64px ${B.vera}`; let y = 260; for (const s of tordel(x, f.hat || '', 1000)) { x.fillText(s, 90, y); y += 84; } return c; }

const kt = new Map();
export function iratTextura(nev, hat) { const f = typeof nev === 'string' ? fajl(nev) : nev; const k = f.f + !!hat; if (f.sz !== '@uzenetek' && f.rajz !== 'alaprajz' && kt.has(k)) return kt.get(k); const ur = !hat && ['foto', 'kamera'].includes(f.st) && fotoLap(f.kep), t = vaszonTex(ur || iratVaszon(f, hat)); if (ur) elohivando.push(() => { ur.getContext('2d').drawImage(fotoVaszon(f.kep), 0, 0); t.needsUpdate = true; }); else if (hat || !['foto', 'kamera'].includes(f.st)) elenged(t); kt.get(k)?.dispose(); kt.set(k, t); return t; }
export function vaszonTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// Enyhén hajló papírlap elő- és hátlappal
export function lapGeo(w, h, hajl = 0.012) { const g = new THREE.PlaneGeometry(w, h, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, y = p.getY(i) / h; p.setZ(i, hajl * (Math.sin(x * 3.1 + 0.6) * 0.7 + 1.6 * x * y + y * y)); } g.computeVertexNormals(); return g; }
// A szobában heverő lap fele akkora képet kap; kézbe véve a teljes felbontású készül el.
// Távolról nézett lap: a papír világos marad, a tinta sötét és kissé vastagabb, különben a kicsinyített betű elhalványul.
const SZINT = Uint8ClampedArray.from({ length: 256 }, (_, v) => 246 * Math.min(1, Math.max(0, (v - 96) / 122)) ** 1.15 + 6);
export const telt = (q, n, w, h) => { q.imageSmoothingQuality = 'high'; q.drawImage(n, 0, 0, w, h); q.globalCompositeOperation = 'darken'; for (const [a, b] of [[0.7, 0], [0, 0.7]]) q.drawImage(n, a, b, w, h); q.globalCompositeOperation = 'source-over'; const k = q.getImageData(0, 0, w, h), d = k.data; for (let i = 0; i < d.length; i += 4) { d[i] = SZINT[d[i]]; d[i + 1] = SZINT[d[i + 1]]; d[i + 2] = SZINT[d[i + 2]]; } q.putImageData(k, 0, 0); };
const kist = new Map(); function kicsi(f) { if (['foto', 'kamera'].includes(f.st) || f.sz === '@uzenetek') return iratTextura(f); if (!kist.has(f.f)) { const n = iratVaszon(f), c = document.createElement('canvas'); c.width = n.width >> 1; c.height = n.height >> 1; const q = c.getContext('2d'); telt(q, n, c.width, c.height); n.width = n.height = 0; kist.set(f.f, elenged(vaszonTex(c))); } return kist.get(f.f); }
export function iratMesh(nev, mag = 0.297, kis) {
  const f = typeof nev === 'string' ? fajl(nev) : nev, t = kis ? kicsi(f) : iratTextura(f), a = t.image.width / t.image.height, g = new THREE.Group(), w = mag * Math.min(a, 1.4), h = w / a, fo = ['foto', 'kamera'].includes(f.st);
  const geo = lapGeo(w, h, fo ? 0.004 : 0.01), e = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: fo ? 0.32 : 0.9 })), b = new THREE.Mesh(geo.clone().rotateY(Math.PI), null);
  const hg = geo.clone(), ix = hg.index.array; for (let i = 0; i < ix.length; i += 3) { const s = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = s; } const uv = hg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); hg.computeVertexNormals();
  b.geometry = hg; b.material = new THREE.MeshStandardMaterial(f.hat && !kis ? { map: iratTextura(f, true), roughness: 0.9 } : { color: 0xd8cfb9, roughness: 0.95 }); b.position.z = -0.0006;
  e.castShadow = true; g.add(e, b); g.userData.irat = f; return g;
}
// Felirat bármilyen felületre
export function feliratTex(w, h, rajz) { const c = document.createElement('canvas'); c.width = w; c.height = h; rajz(c.getContext('2d'), w, h); return elenged(vaszonTex(c)); }
export { B as BETU };
