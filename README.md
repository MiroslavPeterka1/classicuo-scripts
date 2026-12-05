# classicuo-scripts
Scripts for web client for Ultima online - Dark Paradise shard

Převod Orion scriptů (msviha/orionuo) pro ClassicUO Web.

## Použití
Celá knihovna je v jednom souboru `dist/knihovna.ts` – na **jednom řádku**.

1. V ClassicUO otevři okno Scripting a založ nový script.
2. Na 1. řádek vlož celý obsah `dist/knihovna.ts`.
3. Pod něj napiš akci, například:
   ```ts
   castScroll('kvf', 'lastattack', 'Flame Strike');
   ```
   Další příklady jsou v `src/actions/`.
4. Nahoře nastav klávesovou zkratku.

Nastavení (friendi, jezdítko, výchozí zobrazení odpočtů) je v `CONFIG` v `src/lib/01-shared.ts`.
Jednotlivý script si ho může upravit pod knihovnou, např. `CONFIG.timerMode = 'chat';`.

## Aktualizace knihovny ve všech scriptech
1. Ve hře otevři okno Scripting.
2. V prohlížeči otevři F12 → Console (Chrome napoprvé chce napsat `allow pasting`).
3. Vlož celý obsah `dist/aktualizace.js` a odešli.

Kód nejdřív stáhne zálohu všech scriptů (JSON) a pak ve scriptech, které mají knihovnu
na 1. řádku, nahradí tento řádek novou verzí. Ostatních scriptů se nedotkne.

## Vývoj
- `src/lib/` – knihovna, `src/actions/` – ukázkové akce, `src/konzole/` – šablona aktualizace
- `npm install` (jednou), `node build.mjs` – sestaví `dist/`, `npm run check` – kontrola
- Stav převodu: `docs/funkce.md`, poznatky o API: `docs/classicuo-api.md`
