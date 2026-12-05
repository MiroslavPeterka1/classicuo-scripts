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
- **Ukládání** (zjištěno ze zdrojáku přes React fiber a testy, 2026-12-05):
  - `onChange` editoru → `CodeView.onChange` → `updateScripts` mění script ve stavu aplikace
    (`assistantStateRegistry`, mapa `{ [název]: { name, type: 'code', code } }`).
    Změnu stavu klient sám uloží na server. Jak, z hlavního vlákna vidět není
    (žádný fetch/XHR/WebSocket/localStorage). Zprávy `vsWorker` do Web Workeru jsou jen
    jazyková služba TypeScriptu v Monacu, s ukládáním nesouvisí.
  - Stav jde číst z konzole: komponenta `Scripting` má v hoocích gettery
    `()=>assistantStateRegistry.get(…)`. Jeden vrací mapu scriptů, jiný název aktivního scriptu.
  - `onMount` registruje `CtrlCmd+S` (formátuje dokument, pak volá nepovinné `a?.()`)
    a `CtrlCmd+R` (spustí script). Umělé Cmd+S po změně z konzole nic neposlalo,
    ukládání na něm nezávisí.
  - Ověřeno: změna přes `editor.executeEdits` po přepnutí na script kliknutím v seznamu
    obnovení stránky přežije. Malý komentář v `__test2` a `__lib2` i 20 kB řádek v `__test3`
    (celkem ~181 kB scriptů) přežily, takže do této velikosti ukládání funguje. Názvy scriptů a klíče
    ve stavu souhlasí.
  - Neověřeno: první dvě verze aktualizace změnu `__lib2` neuložily. Jediný zjištěný rozdíl:
    `__lib2` byl v tu chvíli **aktivní script** a aktualizace na něj jen znovu klikla
    (bez přepnutí). Třetí verze (přepnutí přes jiný script) skončila „nepřepnulo se“:
    porovnávala model editoru a položku seznamu podle objektu získaného **před** přepnutím.
    Po přepnutí ale React seznam překreslí a/nebo editor dostane nový objekt modelu,
    takže staré odkazy neplatí. **Scripty proto vždy identifikovat podle názvu**
    (`title` položky, `uri.path` modelu) a položku hledat znovu těsně před kliknutím.
  - Úplný seznam scriptů je ve stavu aplikace (137), modely v editoru nemusí existovat
    pro všechny (135). Záloha i výběr scriptů pro aktualizaci se proto berou ze stavu.
- **Podezření na limit velikosti všech scriptů ~200 kB** (2026-12-05, neověřeno):
  4. verze aktualizace změnu `__lib2` ve stavu aplikace potvrdila, ale po F5 byla pryč.
  Stav (JSON mapy scriptů) by tím vzrostl ze 181 168 B na 200 837 B (UTF-8). Uložený
  maximální stav zatím 181 168 B (s 20kB testovacím řádkem v `__test3`). Limit by tedy
  ležel mezi 181 a 201 kB, nejspíš 200 000 B. Ověření: smazat testovací řádek v `__test3`
  (~161 kB) a zopakovat aktualizaci (~181 kB).
  Pokud platí, knihovna (~20 kB, bez typů ~17 kB) se vejde jen do pár scriptů.
  Ostatní scripty hráče mají ~141 kB.
- **Sdílený stav mezi scripty – kandidáti** (podle oficiální dokumentace, neověřeno ve hře):
  - `ignoreList` (`values: number[]`, `add/remove/contains/clear/replace`). Dokumentace
    u `clear()` píše „cross-script“, tedy jeden seznam pro všechny scripty.
  - `worldMap.markers` (`addMarker({ name, x, y, color?, mapId?, zoomLevel? })`,
    `removeMarker(název)`, `removeAllMarkers()`). Značky na mapě jsou nejspíš společné pro klienta.
  - Kdyby fungovaly, šel by původní nápad: jeden hlavní script s knihovnou běžící na pozadí
    a malé scripty na klávesy, které jen pošlou povel. Test: `src/actions/test-kanal2-*.ts`
    (vkládat bez knihovny).
- Knihovna na jednom řádku (~20 kB, `dist/knihovna.ts`) funguje: klient ji uloží i spustí
  (ověřeno scriptem `__lib`, 2026-12-05).
- Monaco bere všechny scripty jako jeden projekt: stejné názvy na nejvyšší úrovni ve dvou
  scriptech editor podtrhne jako „Cannot redeclare block-scoped variable“ (už teď
  u `man-autoloot`). Jsou to jen chyby v editoru, ne při běhu. U knihovny ve více scriptech
  se tak objeví všude – zkusit `export {}` (script jako modul)? Neověřeno, jestli to klient spustí.

## Čeká na ověření
- Tvar výsledku `target.query()` (TargetInfo) – na něm stojí alias `manual`, `wos`, `ef`.
  Test: `src/actions/test-targeting.ts` (vložit pod knihovnu).
- Co přesně vrací `getLastCombatantSerial` a `getLastEnemySerial`.
- Co vrací `journal.waitForTextAny` při nálezu (hledaný text, nebo celý řádek?).
  Při timeoutu vrací `undefined`.
