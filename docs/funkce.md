# Soupis funkcí – stav převodu

Značky převoditelnosti: ✅ skoro 1:1 · ⚠️ s náhradou · ❌ API chybí · 🔒 menu/craft, odloženo
Stav: **hotovo** = napsáno, **ověřeno** = otestováno ve hře, prázdné = nezačato

| # | Funkce | Převod | Stav | Poznámka |
|---|---|---|---|---|
| **Autostart** |||||
| 1 | Autostart – výpis změn HP | ⚠️ | | smyčka na pozadí |
| 2 | Autostart – world save | ⚠️ | | čas dopočítat od hlášky, bez HTTP |
| 3 | Autostart – status bary | ❌ | | |
| 4 | `ws()` | ⚠️ | | |
| 5 | `version()`, `terminateAll()` | ❌ | | |
| **Lektvary** |||||
| 6 | `drink(potion, warMode, timers, refillLimit, invisLong)` | ⚠️ | | časovače jako odpočet |
| 7 | `drinkFill(...)` | ⚠️ | | |
| 8 | `fillPotion(potion, warMode)` | ✅ | | |
| 9 | `light(shouldCast)` | ✅ | | |
| 10 | `lavaBomb()` | ✅ | | |
| 11 | `useShrinkKad()` | ✅ | | |
| 12 | `createKad(...)`, `createKade(...)` | ✅ | | |
| **Léčení, medik, klerik** |||||
| 13 | `bandageSelf(minWarn, failedMsg)` | ⚠️ | | bez zvuku |
| 14 | `bandageTarget(targets, showTarget, minWarn)` | ⚠️ | | |
| 15 | `turboRess()`, `turboRessFull()` | ✅ | | |
| 16 | `KPZPull()`, `KPZJump()`, `KPZHpSwitch()` | ✅ | | |
| 17 | `medikHiding(forced)` | ✅ | | |
| 18 | `bishopToggle()` | ✅ | | |
| **Kouzla a svitky** |||||
| 19 | `cast(spell, target)` | ✅ | hotovo | `src/lib/10-spells.ts` |
| 20 | `castScroll(scroll, target, backupCast, opts)` | ⚠️ | hotovo | odpočet parametrizovatelný |
| 21 | `castNecroScroll(scroll, target, opts)` | ⚠️ | hotovo | |
| 22 | `summon(creature, target)` | 🔒 | | menu |
| 23 | `wos()`, `ef()`, `efMount()` | ⚠️ | hotovo | čeká na ověření `target.query()` |
| 24 | `necroMystic(message)` | ✅ | | |
| **Boj, zbraně, equip** |||||
| 25 | `attackLast()` | ⚠️ | | |
| 26 | `attackTarget(targets)` | ✅ | | |
| 27 | `switchWeapon()`, `switchShield()` | ✅ | | |
| 28 | `equipSlotWeapon(slot, type, opts)` | ⚠️ | | bez sdílené paměti |
| 29 | `nextWeapon()`, `previousWeapon()`, `resetWeapons()` | ⚠️ | | |
| 30 | `saveEquip()`, `equip()` | ⚠️ | | |
| 31 | `resetStats()` | 🔒 | | |
| 32 | `craftBandana()` | ✅ | | |
| 33 | `useRR()`, `useGGR()` | ✅ | | |
| 34 | `use(object, name, minWarn)` | ✅ | | |
| **Targeting** |||||
| 35 | `targetNext()`, `targetPrevious()` | ⚠️ | | bez zvýraznění |
| 36 | `manualTarget(opts)` | ✅ | | |
| 37 | friendi (`friend`, `friendAdd`, `friendRemove`, `allFriends`, `resetFriends`) | ⚠️ | | `CONFIG.friends` |
| 38 | `enemy()`, `resetEnemies()` | ⚠️ | | |
| – | aliasy cílů (`resolveTarget`) | ⚠️ | hotovo | `src/lib/02-targeting.ts` |
| **Pety, klamáci, mount** |||||
| 39 | `useKlamak(lvl, aim, priority, ignore)` | ⚠️ | | |
| 40 | `mobGo()`, `mobCome()`, `mobStop()` | ✅ | | |
| 41 | `mobKill()`, `mobKillAll()` | ⚠️ | | `mobileIsRenamable` |
| 42 | `shrinkOne()`, `shrinkAll()` | ⚠️ | | |
| 43 | `mount()`, `addMount()` | ⚠️ | | |
| 44 | auto-rename petů | ❌ | | |
| 45 | `taming()`, `tamingTrain()` | ⚠️ | | chodítko |
| 46 | `harp()`, `lute()`, `drum()` | ✅ | | |
| 47 | `vampRakevLow/Medium/High()` | 🔒 | | |
| **Cestování** |||||
| 48 | `nbRune()` | ✅ | | |
| 49 | `travelBook(selection)` | ✅ | | oprava statů 🔒 |
| 50 | `cestovniKniha(selection, dest)` | ✅ | | |
| **Loot** |||||
| 51 | `loot(cut, silent, closeGumps)` | ⚠️ | | výpis přes porovnání batohu |
| 52 | `lootAll(delay)` | ✅ | | |
| 53 | `carveBody()`, `addCutWeapon()`, `addLootBag()` | ✅ | | |
| 54 | `ocaruj(dusty)`, `rozbij(ingy, kolik)` | ✅ | | |
| **Přesuny, kontejnery** |||||
| 55 | `mm()`, `mmc()` | ⚠️ | | počet parametrem |
| 56 | `moveRegs()`, `regy(count)` | ⚠️ | | |
| 57 | `refill(stuff, paths, clean)` | ⚠️ | | chodítko |
| 58 | `cleanObjectInBag()`, `sortBackpackCaleb()` | ✅ | | |
| 59 | `openContainer()` | ⚠️ | | klíč přes jméno |
| 60 | `uklid()`, `uklizeno()` | ❌ | | soubor na disku |
| 61 | `vendorBuy()`, `vendorSell()` | ✅ | | |
| **Výroba** |||||
| 62 | `make()`, `craftNext()`, `craftSelect()` | 🔒 | | |
| 63 | `alch()`, `alchemy()`, `mix()`, `gmMortar()` | 🔒 | | |
| 64 | `inscription()`, `cartography()` | 🔒 | | |
| 65 | `blacksmithyTrain()`, `bowcraftTrain()`, `tailoringTrain()` | 🔒 | | |
| 66 | `mysticCounter()` | ❌ | | |
| 67 | `repair()`, `repairPlease()` | ✅ | | |
| 68 | `repairTrade()`, opravy přes trade | ❌ | | |
| **Tréninky** |||||
| 69 | `hiding(allowRehid, doubleTap)` | ⚠️ | | |
| 70 | `stealing()`, `autoStealing()` | ✅ | | |
| 71 | `poisonTrain()`, `poisonLastAttack()`, `poisonGuns()` | ✅ | | |
| 72 | `lockpicking()`, `unlock()` | ✅ | | |
| 73 | `lumber()` | ✅ | | existuje samostatná ClassicUO verze |
| 74 | `fishTrain(waypoints)` | ⚠️ | | |
| 75 | `autoAmmoRefill()` | ✅ | | |
| 76 | `webDestroyer()` | ✅ | | |
| 77 | `lilith()` | ✅ | | |
| **Tracking** |||||
| 78 | `tracking(who)` | 🔒 | | |
| 79 | `trackingRadar(filter)` | ❌ | | |
| **UI** |||||
| 120 | `statusBar()` | ❌ | | |
| 121 | `statusAll(...)` | ❌ | | |
| 122 | `closeStandardStatusBars(...)` | ⚠️ | | |
| 123 | `hoverCheck()` | ❌ | | |
| 124 | `tbGump()` | ❌ | | |
| 125 | `hideAll()` | ❌ | | |
| 126 | `transparency()` | ⚠️ | | |
