# classicuo-scripts
Scripts for web client for Ultima online - Dark Paradise shard

Převod Orion scriptů (msviha/orionuo) pro ClassicUO Web.

## Použití
1. Vyber hotový script v `dist/` (např. `dist/cast-magicarrow-lastattack.ts`).
2. V ClassicUO otevři okno Scripting, založ nový script a vlož celý obsah souboru.
3. Nahoře nastav klávesovou zkratku.

Nastavení (friendi, jezdítko, výchozí zobrazení odpočtů) je v `CONFIG` v `src/lib/01-shared.ts`.
Po změně spusť `node build.mjs` a vlož znovu.

## Vývoj
- `src/lib/` – sdílené moduly, `src/actions/` – scripty pro zkratky
- `node build.mjs` – sestaví `dist/`
- `npm install` a `npm run check` – kontrola typů
- Stav převodu: `docs/funkce.md`, poznatky o API: `docs/classicuo-api.md`
