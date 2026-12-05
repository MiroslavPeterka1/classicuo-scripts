# ClassicUO Web – zjištění o API

Oficiální dokumentace: https://classicuo.org/scripting/globals
Dokumentace je neúplná, klient umí víc. Níže je, co jsme ověřili ve hře.

## Globální objekty
`client, player, target, journal, ignoreList, popupMenu, prompt, worldMap, Gump`,
funkce `log, sleep, exit`, `console`, enumy (`Spells, Skills, Layers, Notorieties,
Directions, BuffDebuffs, SearchEntity*…`).
**Nejsou:** `localStorage`, `setTimeout`/`setInterval`, `fetch`.

## Nedokumentované funkce `client` (ověřené)
| Funkce | Výsledek |
|---|---|
| `getEntityOrControlAtCursor()` | Nad postavou ve světě: `{type:'Mobile', serial, x, y, z, graphic, hue}`. Nad healthbarem: `{type:'HealthBarGumpCustom', serial:0, …}` – serial chybí. Classic healthbary zatím netestovány. |
| `mobileIsRenamable(serial)` | Pro hráče `false`. Pro vlastního peta zatím neověřeno, očekává se `true`. |
| `entityGetDistanceFromPlayer(serial)` | Vrací **eukleidovskou** vzdálenost (desetinné číslo). Pro UO dosah se používá `tileDist()` = max(dx, dy). |

## Nedokumentované funkce `client` (zatím neověřené, podle názvu)
`getLastCombatantSerial, getLastEnemySerial, getLastTargetSerial, getMobiles, getItems,
castSpell, castSpellTo, targetTileRelative, waitForTargetOpen, queryClientTarget,
playSoundPreview, processMacro, executeCommand, menuPopup*, itemIsContainer,
waitForItemInContainer, getRecentSounds, playerGetHunger …`
Úplný výpis vlastností je v historii: `target`, `client`, `player`, `globals` (viz test v issue/chatu).

## Zjištěné chování
- Opakovaný stisk zkratky běžícího scriptu ho zastaví.
- Scripty nesdílejí `globalThis`.
- `player.getSkill(Skills.X).value` je skill × 10 (98.5 → 985).
- Gump: `Gump.findOrWait(serialNeboText, timeout)`, `gump.setCheckbox`, `gump.reply` funguje (mining script).
- `journal.waitForTextAny` porovnává podřetězce (ověřeno v mining scriptu na `'You put the'`).
- `client.selectEntity` mění aktuální cíl klienta, proto se pro hledání používá `findAllMobilesOfType`/`getMobiles`.
- Pathfinding není, chůze přes `player.walk(direction)` po krocích (viz mining script).

## Prostředí scriptu (ověřeno `test-prostredi`, 2026-12)
Script běží v izolovaném JS enginu (podle `InternalError` v globálech nejspíš QuickJS),
každý script ve vlastním kontextu. `globalThis` obsahuje jen standardní JS a herní API:
`console, client, player, journal, target, ignoreList, popupMenu, prompt, worldMap,
sleep, log, exit`, třídy `GameObject, Entity, Mobile, Player, Item, Gump, Journal, Target…`
a enumy `Abilities, BuffDebuffs, Constant, Directions, Layers, MessageType, Notorieties,
SearchEntity*, SkillLock, Skills, Spells, Virtues`.
- **Není:** `importScripts`, `XMLHttpRequest`, `fetch`, `WebSocket`, `BroadcastChannel`,
  `postMessage`, `localStorage`, `indexedDB`, `setTimeout`, `queueMicrotask`, `window`,
  `document`, `location`, `require`. Žádná síť ani úložiště.
- **Je:** `eval` a `new Function` fungují, `Promise` existuje (bez časovačů prakticky k ničemu),
  `SharedArrayBuffer` existuje (ale jen v rámci jednoho scriptu).
- `client.processMacro` a `client.executeCommand` existují jako funkce, parametry neznámé.

## Komunikace mezi scripty (ověřeno `test-kanal-*`, 2026-12)
- Script vidí ve svém journalu vlastní `client.sysMsg` i `client.headMsg`.
- Výpisy `sysMsg`/`headMsg` **jiného** scriptu ve svém journalu nevidí.
  Journal je pro klientské výpisy oddělený pro každý script, sdílené jsou jen zprávy ze serveru.
- Journal tedy jako kanál mezi scripty nefunguje. Načíst knihovnu odjinud taky nejde,
  protože není síť. **Knihovna musí být vložená v každém scriptu.**

## Okno Scripting z pohledu prohlížeče (ověřeno v DevTools, 2026-12)
Cíl: pomocník spuštěný v konzoli prohlížeče, který aktualizuje knihovnu ve všech scriptech.
- Scripty a nastavení se ukládají **na server k účtu** (přihlášení přes Discord) a synchronizují
  se mezi počítači. V IndexedDB jsou jen herní soubory (~1,5 GB), scripty tam nehledat.
- Stránka přepisuje `console.log` (vrací `false`, nic nevypíše). Kód pro konzoli
  musí výsledek **vracet** (poslední výraz, `await (async () => {…})()`), ne logovat.
- UI je React + Mantine, okno Scripting je normální HTML (žádný iframe ani shadow DOM).
- Editor je Monaco, dostupný jako `window.monaco`. Jeden editor
  (`monaco.editor.getEditors()[0]`) a **model pro každý script**: `file:///<název>.ts`.
  Načtené jsou všechny modely najednou (135 modelů na 136 položek seznamu).
- Seznam scriptů: `a.mantine-NavLink-root[title="<název>"]`. Seznam není virtualizovaný,
  v DOM jsou všechny položky. Kliknutí (pointer/mouse události + `click`) přepne editor
  na model daného scriptu.
- Tlačítka okna nemají `title` ani `aria-label`. Tlačítko klávesové zkratky ukazuje text
  zkratky, nebo `Not bound`.
- Komponenty kolem editoru: `Scripting()` → `CodeView(files, runStop, script, onChange)` →
  `@monaco-editor/react` (`path, keepCurrentModel, onMount, onChange…`). Stav aplikace drží
  `assistantStateRegistry` / Jotai atomy, klávesové zkratky obsluhují posluchače na `window`/`document`.
- **Ukládání** (zjištěno ze zdrojáku `onMount`/`onChange` přes React fiber, 2026-12-05):
  - `onChange` editoru jen aktualizuje script ve stavu aplikace (`updateScripts`), na server nic nepošle.
    Změna přes `editor.executeEdits` z konzole se proto po obnovení stránky ztratí.
  - `onMount` registruje `editor.addCommand(KeyMod.CtrlCmd | KeyCode.KeyS, …)`: spustí
    `editor.action.formatDocument` a pak uloží. `CtrlCmd` = Cmd na Macu, Ctrl jinde.
    `CtrlCmd+R` uloží a spustí script.
  - Umělý `keydown` Cmd/Ctrl+S (s `keyCode` 83) na textarea editoru (`document.activeElement`
    po `editor.focus()`) by měl příkaz spustit. Na `__test2` změna obnovení stránky přežila,
    na `__lib2` ne – není jisté, že uložení způsobilo právě Cmd+S (viz níže).
  - Formátování jde při ukládání z konzole vypnout dočasným přepsáním `editor.getAction`,
    které pro `editor.action.formatDocument` vrátí `null` (příkaz volá `getAction(…)?.run()`).
  - Pozor: Cmd+S v editoru formátuje dokument. Když ho hráč zmáčkne ve scriptu s knihovnou,
    formátovač může 1. řádek změnit. Funkčně to nevadí, aktualizace ho příště prostě přepíše.
- Knihovna na jednom řádku (~20 kB, `dist/knihovna.ts`) funguje: klient ji uloží i spustí
  (ověřeno scriptem `__lib`, 2026-12-05).
- `dist/aktualizace.js` bez Ctrl+S: záloha se stáhla, ale změna se neuložila.
- `dist/aktualizace.js` s umělým Cmd+S a Ctrl+S (formátování vypnuté): hlásí
  „aktualizováno 1: __lib2“, ale `__lib2` po F5 (i po 5 min čekání) knihovnu nemá. **Nevyřešeno.**
- Sledování odesílaných dat (2026-12-05, změna `__test2` přes `executeEdits`):
  - Hned po změně (0,5 s) odejdou **2 zprávy do Web Workeru** (`Worker.postMessage`, ~370 B)
    s celým scriptem. Žádný fetch/XHR/WebSocket/localStorage z hlavního vlákna.
    Na server tedy posílá worker, z hlavního vlákna to vidět není.
  - Umělé Cmd+S už nic dalšího neposlalo. Cmd+S nejspíš jen formátuje, ukládání je
    automatické přes `onChange` → `updateScripts` → worker.
  - Změny `__test2` (malý komentář) obnovení stránky přežijí, 3× ověřeno.
  - Tedy: malá změna se uloží, změna `__lib2` na ~20 kB ne. `__lib` (~20 kB, vložený ručně)
    se ale uložil. Podezření: limit celkové velikosti scriptů na serveru (záloha 137 scriptů
    ~150 kB), nebo nesoulad klíče a `name` u `__lib2` (`updateScripts` mění jen
    `scripts[script.name]`, jinak nic neudělá).

## Čeká na ověření
- Tvar výsledku `target.query()` (TargetInfo) – na něm stojí alias `manual`, `wos`, `ef`.
  Test: `src/actions/test-targeting.ts` (vložit pod knihovnu).
- Co přesně vrací `getLastCombatantSerial` a `getLastEnemySerial`.
- Co vrací `journal.waitForTextAny` při nálezu (hledaný text, nebo celý řádek?).
  Při timeoutu vrací `undefined`.
