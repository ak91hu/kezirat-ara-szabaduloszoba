---
name: eszkoztar
description: 3D modellek, textúrák és hangok keresése, letöltése, átalakítása és licencének nyilvántartása. Akkor használd, ha új tárgy vagy felület kell a világba.
---
# Eszköztár

1. **Előbb a meglévő:** `assets/models/CREDITS.csv` és a `MODELLEK` lista.
2. **Keresés licenc szerint:** Poly Haven (CC0) az első. NVIDIA SimReady (CC BY 4.0, 506 GB): soha ne töltsd le egészben, csak egy tárgy mappáját, USD → GLB átalakítással.
3. **Letöltés igény szerint, ismétlés nélkül:** `npm run assets`. Új tétel: a MOD vagy TEX listába a `tools/assets/polyhaven.mjs`-ben.
4. **Átvételi próba:** valódi méret méterben, talppont y=0, van színe és normálképe, 1 MB alatt van, ütköződoboza egyszerű.
5. **Licencsor kötelező.** Az `npm test` hibát jelez, ha hiányzik. CC BY-NC tilos.

Forrás: Jackmudr (SimReady eszközskill).
