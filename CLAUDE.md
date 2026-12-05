# CLAUDE.md – classicuo-scripts

Převod Orion scriptů (`reference/orion-scripts.js`, projekt msviha/orionuo 1.9.0 s úpravami)
pro **ClassicUO Web** klienta, shard **Dark Paradise**.

## Jak pracovat
- Komunikace s uživatelem **česky**, komentáře v kódu česky.
- Funkce se převádějí **postupně, podle zadání uživatele**. Nepřevádět nic navíc.
- Stav převodu se vede v `docs/funkce.md` – po každé změně aktualizovat.
- Ověřená zjištění o API klienta zapisovat do `docs/classicuo-api.md`.
- Testovat ve hře umí jen uživatel. Když něco není jisté, napiš malý testovací script
  do `src/actions/test-*.ts` a požádej o výstup logu (tlačítko „Copy logs“ v okně Scripting).
- Hodnoty specifické pro hráče (seriály, friendi, jezdítko) patří do `CONFIG` v `src/lib/01-shared.ts`.

## Struktura
```
src/lib/        sdílené moduly, spojují se podle abecedy názvu
  01-shared.ts    CONFIG, data (svitky, knihy…), utility, journal, odpočty
  02-targeting.ts aliasy cílů (self, lastattack, hover, manual…)
  10-spells.ts    kouzla a svitky
src/actions/    malé scripty pro klávesové zkratky (obvykle 1 řádek)
dist/           vygenerované scripty: lib + akce v jednom souboru (needitovat ručně)
reference/      původní Orion scripty a další staré scripty jako předloha
types/          stub typů pro kontrolu TypeScriptem
build.mjs       sestavení dist/
```

Příkazy:
- `node build.mjs` – sestaví `dist/`
- `npm run check` – kontrola typů všech `dist/*.ts` (`npm install` jednou předem)

Po každé změně v `src/` spustit build a check a výsledné `dist/` commitnout.
Uživatel kopíruje obsah `dist/<akce>.ts` do nového scriptu v ClassicUO a nastaví mu klávesu.

## Omezení ClassicUO Web (ověřeno ve hře)
- Každý script běží **izolovaně**. `globalThis` se nesdílí, `localStorage` neexistuje.
  Scripty si nemůžou předávat data. Ani přes journal: `sysMsg`/`headMsg` jednoho scriptu
  druhý script nevidí. Síť (`fetch`, `XMLHttpRequest`, `importScripts`) taky není.
- Script **nemůže spustit jiný script**, proto se knihovny vkládají buildem do každé akce.
- Víc scriptů může běžet současně.
- Opakovaný stisk zkratky běžícího scriptu ho **zastaví** (pokud není zapnuté „Do not interrupt“).
- Odpočty (`countdown`) blokují script, dokud neskončí. Je to záměr, nahrazují Orion `AddDisplayTimer`.
- Vlastní gumpy/okna, pathfinding, soubory, HTTP a trade API v klientu nejsou.
- Journal umí jen `clear`, `containsText`, `waitForText*`. Celý text řádku se nedá přečíst.

Podrobnosti a nedokumentované funkce klienta: `docs/classicuo-api.md`.

## Konvence převodu z Orionu
- Seriály a grafiky jako čísla (`0x1F5F`), ne řetězce.
- `hue: undefined` = libovolná barva (Orion `0xFFFF` / `'any'`).
- Orion pre-hook `WaitTargetObject` → nejdřív akce (`player.cast` / `player.use`), pak `applyTarget()`.
- `Orion.CharPrint/PrintFast` → `charPrint` / `playerPrint` (`client.headMsg`), `Orion.Print` → `sysPrint`.
- `waitWhileSomethingInJournal` → `waitJournal(texts, timeoutMs)`, před akcí `journal.clear()`.
- Časovače jsou parametrizovatelné: `{ timer: 'head' | 'chat' | 'off' }`.
- Nedokumentované metody klienta volat přes `C` (`const C = client as any`).
- Odložené: crafting a stará menu (uživatel má staré scripty s příklady, dodá je).
