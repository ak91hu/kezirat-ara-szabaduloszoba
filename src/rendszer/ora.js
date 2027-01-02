// A történetbeli idő a haladással telik.
import { A, parbeszed } from './allapot.js';
export const oraja = () => { const p = 20 * 60 + 8 + Math.min(A.megoldva.filter(id => !parbeszed(id)?.titok).length, 18) * 13; return `${String(p / 60 | 0).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`; };
