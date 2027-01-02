---
name: valosaghu-latvany
description: Valósághű beltéri kép Three.js-ben gyenge gépen is - PBR anyag, fény, expozíció, levegő, tükröződés, mélységélesség. Akkor használd, ha egy szoba lapos, műanyag, túl sötét, narancsos vagy játékszerű.
---
# Valósághű látvány

**Sorrend:** arány → anyag → fény → expozíció → levegő → utómunka. A későbbi lépés nem javítja meg a korábbit.

- **Anyag:** beszkennelt szín + normál + ARM kép, valódi méterben megadott csempemérettel. A tökéletes felület hamis: kell kopás, ujjnyom, por, eltérő fényesség.
- **Fény:** minden fénynek legyen látható forrása. Egy fő fény árnyékkal, mellette gyenge kiegészítők. Meleg lámpa + hideg ablak.
- **Környezeti fény:** szobánként egy lekért kockatérkép (`kornyezet()`), különben a fém fekete.
- **Levegő:** halvány por a fénykúpban, távolsággal csökkenő kontraszt.
- **Tónusgörbe egyszer.** A felragyogás csak a valóban fényes képpontokra hasson.
- **Mélységélesség:** csak közelnézetnél, a kézben tartott tárgy mögött.

## Két kötelező javítókör szobánként
1. Kép: `node tools/render/proba.mjs <mappa> nev=szoba,x,z,yaw[,pitch]`.
2. Nézd meg, nevezd meg a **legrosszabb** hibát, azt javítsd, új kép. Kétszer.

## Buktatók, amelyekbe már beleszaladtunk
- Sötét fa: a szkennelt kép sötétebb a kelleténél, a színszorzó mehet 1 fölé.
- Minden szoba külön árnyalóváltozatot fordított: a kezdeti üres környezet egységesíti.
- A textúra a GPU-n és a memóriában is ott van: `elenged()` feltöltés után eldobja a másolatot.
- Két böngészőpróba egyszerre 6 GB memórián összeomlik. Egymás után futtasd.

Forrás: mikewty fogalomlistája (térfogati fény, PBR, síktükör, légtávlat, filmes mélységélesség).

## Tapasztalatok ebből a projektből

- **Letöltött üveg = kétszeres kép.** A `transmission` anyag miatt a Three.js az egész jelenetet még egyszer kirajzolja. A betöltő ezért sima átlátszóságra váltja (48 ms → 27 ms).
- **Sötét és lapos szoba:** előbb a lámpák ereje és a környezeti fény, csak utána a tónusgörbe. A fénypont ne a búrában legyen, hanem alatta, különben a búra belseje kiég.
- **Egy síkban fekvő lapok** (ablakonként külön utcakép) csíkoznak: falanként egy elég.
- **Térárnyékolás** fél felbontáson, a mélységképből: a sarkokat és a tárgyak tövét ez köti a padlóhoz.
- **Bútorra tett laza tárgy** kapjon alátámasztást az ülés vagy a polc magasságában; a játékos ütköződoboza ehhez túl magas.
