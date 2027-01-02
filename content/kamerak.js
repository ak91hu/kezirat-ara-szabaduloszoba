// A ház kamerái: hol függenek, merre néznek. Élő képet adnak, felvétel csak a földszinti folyosóról készül. Mosdóban, öltözőben, sötétkamrában nincs.
// poz, cel: [x, magasság a padlótól, z]
export const KAMERAK = [
  { id: 'CAM01', sz: 'porta', poz: [3.7, 2.56, 6.62], cel: [-1.4, 0.9, 2.2], megvan: 1 },
  { id: 'CAM02', sz: 'folyoso', poz: [8.25, 2.7, -0.55], cel: [-0.5, 0.95, -1.75], megvan: 1 },
  { id: 'CAM03', sz: 'kezirattar', poz: [3.7, 2.5, 4.6], cel: [0, 0.6, 0], megvan: 1, nema: 'Nincs jel péntek óta. Kihúzott kábel?' },
  { id: 'CAM04', sz: 'lepcso', poz: [8.42, 6.75, 0.3], cel: [5.2, 4.7, 1.6] },
  { id: 'CAM05', sz: 'ruhatar', poz: [-7.22, 2.72, 0.2], cel: [-5.5, 0.7, 4.6] },
  { id: 'CAM06', sz: 'nyomda', poz: [8.26, 3.2, -3.2], cel: [0.6, 0.6, -8.6] },
  { id: 'CAM07', sz: 'szerkesztoseg', poz: [-5.8, 2.75, 6.8], cel: [-0.8, 0.6, 1.8] },
  { id: 'CAM08', sz: 'hangszoba', poz: [8.42, 2.6, -0.38], cel: [3, 0.7, -3.6] },
  { id: 'CAM09', sz: 'targyalo', poz: [-0.38, 2.68, -0.38], cel: [-3.6, 0.7, -3.2] },
  { id: 'CAM10', sz: 'iroda', poz: [3.82, 2.85, 0.2], cel: [-0.6, 0.6, 4.2] },
  { id: 'CAM11', sz: 'emelet', poz: [8.42, 2.68, -2.42], cel: [0.5, 0.8, -1.3] },
  { id: 'CAM12', sz: 'ertekesites', poz: [0.98, 2.68, -7.42], cel: [3.2, 0.8, -4.2] },
  { id: 'CAM13', sz: 'grafika', poz: [5.08, 2.68, -7.42], cel: [7.3, 0.7, -4.3] },
  { id: 'CAM14', sz: 'teakonyha', poz: [-4.58, 2.52, -4.42], cel: [-6.8, 0.8, -1.4] },
  { id: 'CAM15', sz: 'olvasoszoba', poz: [-8.4, 2.72, -0.42], cel: [-11, 0.6, -3.3] },
  { id: 'CAM16', sz: 'kazanhaz', poz: [8.98, 2.62, 0.22], cel: [12.6, 0.6, 4.6] },
  { id: 'CAM17', sz: 'konyvkoteszet', poz: [14.42, 2.62, -0.38], cel: [11.4, 0.7, -3.8] }
];
