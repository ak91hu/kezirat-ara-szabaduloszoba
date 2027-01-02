// A falra tűzött papírok hirdetőtáblákon. fal: 1 a nyugati (x0), -1 a keleti (x1), 0 az északi (z0), 2 a déli (z1) falon; hol: a tábla közepe a fal mentén; szint: ennyivel a szoba alja fölött van a padló.
// A sorokban [irat, magasság méterben]. A képeslap mérete kötött.
export const KOZ = 0.045, SZEGELY = 0.05;
const T = (sz, fal, hol, cim, sorok, o = {}) => ({ sz, fal, hol, cim, sorok, ...o });
export const TABLAK = [
  T('porta', 0, 2.55, 'Hirdetmények', [[['hazirend_vendegek.pdf', 0.5], ['vendegkartyak_rendje.pdf', 0.5], ['kulcskiadas_rendje.pdf', 0.5]], [['porta_szolgalat_jegyzet.pdf', 0.45], ['elveszett_ernyok.pdf', 0.54]]]),
  T('lepcso', 0, 7.2, 'Ma este a házban', [[['lepcsohaz_szamok.pdf', 0.45], ['ma_este_bent.pdf', 0.5], ['csopogo_radiator.pdf', 0.45]]], { szint: 4 }),
  T('folyoso', 2, -2.3, 'Raktár', [[['ido_rajzszogek.pdf', 0.5], ['polc_figyelmeztetes.pdf', 0.5]]]),
  T('nyomda', -1, -8.5, 'Műhelyrend', [[['szedo_abc.pdf', 0.5], ['kotesi_munkalap.pdf', 0.5], ['hengermosas.pdf', 0.45], ['nyomda_gepnaplo_2026_10.pdf', 0.45]]]),
  T('oltozo', 1, -3.33, '', [[['oltozo_talalt_ruha.pdf', 0.45]]]),
  T('sotetkamra', 1, -8.55, '', [[['elohivas_sorrend.pdf', 0.5]]]),
  T('szerkesztoseg', 0, -5.19, 'Olvasóink írják', [[['olvasoi_level_kacsa.pdf', 0.45], ['olvasoi_level_kesztyu.pdf', 0.45], ['level_berend_eloleg.pdf', 0.45], ['kutas_mondat.pdf', 0.45]], [['vesszo_vita.pdf', 0.45], ['korrektor_tanacsok.pdf', 0.45], ['fogas_esernyo.pdf', 0.45]]]),
  T('szerkesztoseg', 1, 0.7, 'Válaszok és minták', [[['valasz_berend_eloleg.pdf', 0.5], ['valasz_harcsa.pdf', 0.5], ['elutasitas_minta.pdf', 0.5]], [['fordito_kerdesei.pdf', 0.5], ['valasz_forditonak.pdf', 0.5], ['sajtohiba_gyujtemeny.pdf', 0.5]]]),
  T('szerkesztoseg', -1, 2.45, '', [[['korrektura_jelek.pdf', 0.54]]]),
  T('hangszoba', 2, 7.6, 'Stúdiórend', [[['hangszoba_nyelvtoro.pdf', 0.5], ['hangszoba_kohogesek.pdf', 0.54], ['szalagok_cimkezese.pdf', 0.5], ['harangszo_plebania.pdf', 0.5]]]),
  T('iroda', 0, -0.5, '', [[['recept_guba.pdf', 0.45], ['iroda_takaritas_cedula.pdf', 0.45]]]),
  T('kezirattar', -1, 2.9, 'Irattári rend', [[['kezirattar_kesztyu.pdf', 0.5], ['kotelespeldany.pdf', 0.5], ['dobozok_cimkezese.pdf', 0.5]]]),
  T('alagut', 1, -0.6, '', [[['rakodo_padlo.pdf', 0.5]]]),
  T('emelet', 0, 4.1, 'Közlemények', [[['emeleti_szobak.pdf', 0.54], ['kave_beosztas.pdf', 0.54], ['takaritoszer_rendeles.pdf', 0.54]], [['mikro_szabalyzat.pdf', 0.5], ['mosdo_kiiras.pdf', 0.5], ['viragontozes.pdf', 0.45]]]),
  T('emelet', 0, 5.8, 'Posta és emlékeztetők', [[['nyugdij_iren.pdf', 0.5], ['iskolai_meghivas.pdf', 0.5], ['iskolai_koszonet.pdf', 0.45]], [['emlekezteto_hetfo.pdf', 0.5], ['emlekezteto_joghurt.pdf', 0.45], ['kepeslap_iren.jpg', 0.27]]]),
  T('ertekesites', -1, -3.8, 'Eladás', [[['terjesztesi_kor.pdf', 0.54], ['jubileumi_rendelesek.pdf', 0.54], ['konyvtar_kaposvar.pdf', 0.5], ['valasz_konyvtar.pdf', 0.5]], [['konyvhet_leltar.pdf', 0.54], ['kacsa_statisztika.pdf', 0.54], ['nyomda_kecskemet.pdf', 0.5], ['valasz_nyomdanak.pdf', 0.45]]]),
  T('ertekesites', 1, -6.8, '', [[['szerzodes_megjegyzes.pdf', 0.5], ['kepeslap_kolozsvar.jpg', 0.27]]]),
  T('grafika', 1, -6.15, 'Borítók', [[['reklamacio_boritoszin.pdf', 0.5], ['valasz_boritoszin.pdf', 0.45], ['szinproba_jegyzet.pdf', 0.54], ['kepeslap_pecs.jpg', 0.27]], [['borito_alapelvek.pdf', 0.45], ['ki_neve_a_boriton.pdf', 0.45], ['gyakornok_naplo.pdf', 0.45]]]),
  T('noimosdo', 1, -3.12, '', [[['noi_mosdo_cedula.pdf', 0.45]]]),
  T('ferfimosdo', 1, -3.16, '', [[['mosdo_ellenorzo_emelet.pdf', 0.54]]]),
  T('teakonyha', 1, -2.4, '', [[['hianyzo_cseszek.pdf', 0.45], ['huto_polcrend.pdf', 0.5]]]),
  T('olvasoszoba', -1, -3.7, '', [[['kolcsonzesi_fuzet.pdf', 0.45]]]),
  T('ruhatar', 1, 5.58, '', [[['ruhatar_szabaly.pdf', 0.5]]]),
  T('vendegferfi', -1, 0.5, '', [[['marika_vegzett.pdf', 0.45]]]),
  T('targyalo', 0, -1.1, '', [[['targyalo_foglalas.pdf', 0.54], ['jubileum_forgatokonyv.pdf', 0.5]]]),
  T('kazanhaz', 1, 5.1, 'Karbantartás', [[['ajtok_karbantartasa.pdf', 0.54], ['futesi_korok.pdf', 0.54], ['munkacipok.pdf', 0.5], ['kolcsonadott_szerszam.pdf', 0.54]]]),
  T('dolgozoi', 1, -0.78, '', [[['oltozoszekrenyek.pdf', 0.54], ['oltozo_kerelem.pdf', 0.45]]]),
  T('emeletimosdo', 0, 10.3, '', [[['emeleti_mosdo_lanc.pdf', 0.5]]]),
  T('pincemosdo', 0, 15.95, '', [[['pincei_mosdo_naplo.pdf', 0.54]]])
];
// A tábla mérete és a lapok helye a tábla közepéhez képest: u a fal mentén (szemből nézve jobbra), v fölfelé
export function elrendez(t) {
  const lap = ([f, m]) => /^kepeslap/.test(f) ? { f, m, w: 0.2, h: 0.143 } : { f, m, w: m / 1.414, h: m }, sorok = t.sorok.map(s => s.map(lap)), wk = sorok.map(s => s.reduce((a, l) => a + l.w, 0) + KOZ * (s.length - 1)), hk = sorok.map(s => Math.max(...s.map(l => l.h))), W = Math.max(...wk) + 2 * SZEGELY, H = hk.reduce((a, b) => a + b, 0) + KOZ * (sorok.length - 1) + 2 * SZEGELY, lapok = [];
  let v = H / 2 - SZEGELY; sorok.forEach((s, i) => { const res = (W - 2 * SZEGELY - wk[i]) / (s.length + 1); let u = -W / 2 + SZEGELY + res; s.forEach((l, k) => { const j = (i * 5 + k * 3 + t.sz.length) % 5 - 2; lapok.push({ ...l, u: u + l.w / 2, v: v - hk[i] / 2 + Math.min(j * 0.003, (hk[i] - l.h) / 2 + 0.004) }); u += l.w + KOZ + res; }); v -= hk[i] + KOZ; });
  return { W, H, y: t.y ?? (sorok.length > 1 ? 1.05 + H / 2 : 1.55), lapok };
}
