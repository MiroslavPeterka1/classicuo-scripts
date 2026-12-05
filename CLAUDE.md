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
src/lib/        knihovna, moduly se spojují podle abecedy názvu
  01-shared.ts    CONFIG, data (svitky, knihy…), utility, journal, odpočty
  02-targeting.ts aliasy cílů (self, lastattack, hover, manual…)
  10-spells.ts    kouzla a svitky
src/actions/    ukázkové akce = co se píše pod knihovnu (obvykle 1 řádek), testy test-*.ts
src/konzole/    šablona kódu pro konzoli prohlížeče (aktualizace.js)
dist/           vygenerováno buildem, needitovat ručně:
  knihovna.ts     celá knihovna na JEDNOM řádku se značkou a verzí
  aktualizace.js  kód pro konzoli: záloha scriptů + výměna 1. řádku za novou knihovnu
reference/      původní Orion scripty jako předloha (staré ClassicUO scripty: git 5958bf8^:scripts/)
types/          stub typů pro kontrolu TypeScriptem
build.mjs       sestavení dist/
check.mjs       kontrola: knihovna + každá akce ze src/actions (jako ve hře) + syntaxe aktualizace.js
```

Příkazy (`npm install` jednou předem, build potřebuje TypeScript):
- `node build.mjs` – sestaví `dist/`
- `npm run check` – kontrola typů a syntaxe

Po každé změně v `src/` spustit build a check a výsledné `dist/` commitnout.

Jak to používá uživatel:
- Nový script v ClassicUO: 1. řádek = obsah `dist/knihovna.ts`, pod něj akce (např. obsah `src/actions/<akce>.ts`).
- Po změně knihovny vloží `dist/aktualizace.js` do konzole prohlížeče (F12) s otevřeným oknem
  Scripting. Kód stáhne zálohu a ve všech scriptech se značkou na 1. řádku vymění knihovnu.
  Jak to funguje: `docs/classicuo-api.md`, oddíl Okno Scripting.
- Knihovna nesmí obsahovat víceřádkové template literály (build to hlídá).
- Akce smí nastavovat `CONFIG.x = …` pod knihovnou; řádek knihovny musí zůstat všude stejný.

## Omezení ClassicUO Web (ověřeno ve hře)
- Každý script běží **izolovaně**. `globalThis` se nesdílí, `localStorage` neexistuje.
  Scripty si nemůžou předávat data. Ani přes journal: `sysMsg`/`headMsg` jednoho scriptu
  druhý script nevidí. Síť (`fetch`, `XMLHttpRequest`, `importScripts`) taky není.
- Script **nemůže spustit jiný script** ani načíst kód odjinud, proto je knihovna na 1. řádku
  každého scriptu (`dist/knihovna.ts`).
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
