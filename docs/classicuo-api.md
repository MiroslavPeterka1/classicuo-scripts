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

## Čeká na ověření
- Tvar výsledku `target.query()` (TargetInfo) – na něm stojí alias `manual`, `wos`, `ef`.
  Test: `dist/test-targeting.ts`.
- Co přesně vrací `getLastCombatantSerial` a `getLastEnemySerial`.
- Sdílení kódu mezi scripty (cíl: jeden hlavní script + malé scripty na klávesy).
  Oficiální dokumentace o importu, sdílení ani událostech nic neříká.
  - Načtení knihovny z URL (`importScripts`, `XMLHttpRequest`, `eval`/`Function`): test `dist/test-prostredi.ts`.
  - Journal jako kanál mezi scripty (vidí script `sysMsg`/`headMsg` jiného scriptu?
    co vrací `waitForTextAny` – hledaný text, nebo celý řádek?): `dist/test-kanal-prijem.ts`
    + `dist/test-kanal-odeslani.ts`.
