// A porta monitorának képe: áttekintő lap a pénteki naplóval, az estével és a ház állapotával. Belépő kattintásra a teljes gép nyílik meg (ui/portagep.js).
import { fajl } from '../rendszer/allapot.js';
import { BENT, IDOJARAS, MA, PENTEK, UZENOFAL } from '../../content/portagep.js';
import { BETU } from './irat.js';
const T = '#1b2023', H = '#5b6468', BO = '#4a1518';
export function portaKijelzo(q, W, H_) {
  const ir = (sz, x, y, m = 26, szin = T, vastag = 400, szel) => { q.fillStyle = szin; q.font = `${vastag} ${m}px ${BETU.ui}`; q.fillText(sz, x, y, szel); }, doboz = (x, y, w, h, cim) => { q.fillStyle = '#fbfbf8'; q.fillRect(x, y, w, h); q.strokeStyle = '#c3c9c6'; q.lineWidth = 2; q.strokeRect(x, y, w, h); if (cim) { ir(cim, x + 18, y + 38, 26, BO, 700); q.fillStyle = '#d9dedb'; q.fillRect(x + 18, y + 52, w - 36, 2); } };
  q.fillStyle = '#e6eae7'; q.fillRect(0, 0, W, H_); q.fillStyle = BO; q.fillRect(0, 0, W, 68); ir('Őrszó házfelügyelet', 26, 46, 34, '#f4ead2', 700); q.textAlign = 'right'; ir(`${MA} hétfő`, W - 26, 45, 28, '#f4ead2'); q.textAlign = 'left';
  q.fillStyle = '#2b3236'; q.fillRect(0, 68, 236, H_ - 68); ['Áttekintés', 'Beléptető', 'Ki van bent?', 'Üzenőfal', 'Ajtók', 'Kamera', 'Fűtés', 'Időjárás', 'Telefon', 'Házrend'].forEach((n, i) => { if (i === 1) { q.fillStyle = '#e6eae7'; q.fillRect(0, 88 + i * 66, 236, 58); } ir(n, 26, 126 + i * 66, 27, i === 1 ? BO : '#d7dedb', i === 1 ? 700 : 400); });
  // Beléptető: ugyanaz a napló, mint az iratban
  doboz(256, 88, 760, 508, `Beléptető napló, ${PENTEK}`); fajl('belepteto_porta_20261016.csv').sz.split('\n').map(s => s.split('|')).forEach((l, i) => { const y = 178 + i * 53; if (i % 2) { q.fillStyle = '#edf0ed'; q.fillRect(266, y - 36, 740, 52); } l.forEach((s, k) => ir(s, [280, 420, 900][k], y, 31, i ? T : H, i ? 400 : 700)); if (i) { q.fillStyle = l[2] === 'Be' ? '#2f7d4f' : '#a1512c'; q.beginPath(); q.arc(876, y - 11, 10, 0, 7); q.fill(); } });
  doboz(1036, 88, 544, 508, 'Ki van bent ma este?'); ir(`és még ${BENT.length - 8} ember`, 1054, 178 + 8 * 46, 25, H); BENT.slice(0, 8).forEach(([nev, , szoba], i) => { const y = 178 + i * 46; ir(nev, 1054, y, 27); q.textAlign = 'right'; ir(szoba, 1562, y, 25, H, 400, 240); q.textAlign = 'left'; });
  doboz(256, 616, 760, 292, 'Üzenőfal'); UZENOFAL.slice(0, 3).forEach(([ido, ki, sz], i) => { const y = 706 + i * 72; ir(`${ido}  ${ki}`, 274, y, 25, BO, 700); ir(sz, 274, y + 32, 25, T, 400, 724); });
  doboz(1036, 616, 544, 292, 'Időjárás'); IDOJARAS.slice(0, 4).forEach((s, i) => { const y = 710 + i * 50; ir(s[0], 1054, y, 28); ir(s[1], 1200, y, 28); q.textAlign = 'right'; ir(s[2], 1562, y, 28, T, 700); q.textAlign = 'left'; });
}
