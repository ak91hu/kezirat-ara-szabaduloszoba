// Helyi adattár: a node beépített SQLite-ja a Cloudflare D1 felületével, hogy helyben ugyanaz a szerverkód fusson. Az adatok az .adatok mappában maradnak.
import { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
export function adattar(fajl) {
  const d = new DatabaseSync(fajl); if (fajl !== ':memory:') d.exec('PRAGMA journal_mode = WAL');
  const allitas = (s, a = []) => ({ bind: (...b) => allitas(s, b), first: async () => d.prepare(s).get(...a) ?? null, all: async () => ({ results: d.prepare(s).all(...a) }), run: async () => { d.prepare(s).run(...a); return { success: true }; } });
  return { prepare: s => allitas(s), close: () => d.close() };
}
const MAPPA = '.adatok';
export const KULCSFAJL = `${MAPPA}/uzemelteto-kulcs.txt`;
export function helyi() {
  mkdirSync(MAPPA, { recursive: true }); if (!existsSync(KULCSFAJL)) writeFileSync(KULCSFAJL, randomBytes(18).toString('base64url') + '\n');
  return { db: adattar(`${MAPPA}/statisztika.db`), kulcs: readFileSync(KULCSFAJL, 'utf8').trim() };
}
