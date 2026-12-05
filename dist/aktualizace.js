// =============================================================================
//  Aktualizace knihovny ve scriptech ClassicUO Web
//  (šablona – build.mjs doplní knihovnu a výsledek uloží do dist/aktualizace.js)
//
//  Použití: ve hře otevři okno Scripting, v prohlížeči F12 → Console,
//  vlož CELÝ obsah dist/aktualizace.js a odešli. Výsledek se objeví pod kódem.
//
//  1) Stáhne zálohu všech scriptů (JSON soubor).
//  2) Ve scriptech, které mají na 1. řádku knihovnu (začíná značkou), nahradí
//     1. řádek touto verzí. Ostatních scriptů se nedotkne.
//  Ukládání: změnu v editoru klient zapíše do svého stavu a sám ji uloží na server.
//  Proto se každý script přepne kliknutím v seznamu (aktivní přes jiný script)
//  a změna se ověří přímo ve stavu aplikace.
// =============================================================================
await (async () => {
  const KNIHOVNA = "/* classicuo-scripts knihovna cdba3740 – needitovat, aktualizuje se přes dist/aktualizace.js */ type TimerMode = 'head' | 'chat' | 'off'; const CONFIG = { friends: [] as number[], mount: 0, timerMode: 'head' as TimerMode, timerStepMs: 1000, maxTargetDistance: 20, targetTimeoutMs: 5000, searchDepth: 3, debug: false, }; const RESPONSE_DELAY = 350; const Hue = { none: undefined as number | undefined, red: 0x0021, green: 0x0044, orange: 0x002c, pureWhite: 0x0b1d, yellow: 0x0034, blue: 0x0002, }; interface ItemDef { graphic: number; hue?: number; name?: string; } interface ScrollDef extends ItemDef { minMana?: number; timer?: number; timerType?: 'ivm' | 'regular' | 'bladeSpirit' | 'teleport'; } const SCROLLS: { standard: { [k: string]: ScrollDef; }; necro: { [k: string]: ScrollDef; }; } = { standard: { kvf: { graphic: 0x1f5f, hue: 0x0000, timer: 5000, minMana: 20 }, bolt: { graphic: 0x1f56, hue: 0x0000 }, pog: { graphic: 0x1f4a, hue: 0x0000, timer: 4000, minMana: 5 }, ijs: { graphic: 0x1f50, hue: 0x0000, timer: 9600, minMana: 7 }, port: { graphic: 0x1f42, hue: 0x0000, minMana: 4, timerType: 'teleport' }, ef: { graphic: 0x1f5e, hue: 0x0000 }, para: { graphic: 0x1f52, hue: 0x0000, timer: 4000, minMana: 7 }, wos: { graphic: 0x1f44, hue: 0x0000 }, ivm: { graphic: 0x1f49, hue: 0x0000, minMana: 5, timerType: 'ivm' }, ress: { graphic: 0x1f67, hue: 0x0000, minMana: 25, timerType: 'regular' }, recall: { graphic: 0x1f4c, hue: 0x0000 }, heal: { graphic: 0x1f31, hue: 0x0000, minMana: 3 }, react: { graphic: 0x1f2d, hue: 0x0000 }, str: { graphic: 0x1f3c, hue: 0x0000 }, bless: { graphic: 0x1f3d, hue: 0x0000 }, pf: { graphic: 0x1f5b, hue: 0x0000 }, dispel: { graphic: 0x1f55, hue: 0x0000 }, bs: { graphic: 0x1f4d, hue: 0x0000, timerType: 'bladeSpirit' }, protect: { graphic: 0x1f3b, hue: 0x0000 }, eelm: { graphic: 0x1f6a, hue: 0x0000 }, }, necro: { vfp: { name: 'Fire Bolt scroll', graphic: 0x0e35, hue: 0x0070, minMana: 20 }, haluze: { graphic: 0x0e35, hue: 0x0010 }, kalnox: { name: 'Summon Undead scroll', graphic: 0x0e35, hue: 0x0005 }, }, }; const BOOKS: { def: ItemDef; character: string; }[] = [ { def: { graphic: 0x0efa, hue: 0x0413 }, character: 'necromancer' }, { def: { graphic: 0x0efa, hue: 0x0021 }, character: 'mage' }, { def: { graphic: 0x0efa, hue: 0x0b88 }, character: 'gangrel' }, { def: { graphic: 0x0efa, hue: 0x016f }, character: 'craftman' }, { def: { graphic: 0x0efa, hue: 0x07d0 }, character: 'medic' }, { def: { graphic: 0x0efa, hue: 0x0856 }, character: 'sharpshooter' }, { def: { graphic: 0x0efa, hue: 0x00bd }, character: 'paladin' }, { def: { graphic: 0x0efa, hue: 0x0037 }, character: 'warrior' }, { def: { graphic: 0x0efa, hue: 0x0b89 }, character: 'brujah' }, { def: { graphic: 0x0efa, hue: 0x0b78 }, character: 'druid' }, { def: { graphic: 0x0efa, hue: 0x0835 }, character: 'cleric' }, { def: { graphic: 0x0efa, hue: 0x08a1 }, character: 'shaman' }, { def: { graphic: 0x0efa, hue: 0x0b7c }, character: 'shaman' }, { def: { graphic: 0x0efa, hue: 0x0799 }, character: 'shaman' }, { def: { graphic: 0x0efa, hue: 0x0b43 }, character: 'shaman' }, ]; const ITEMS = { vampMystic: { graphic: 0x1402, hue: 0x0b40 } as ItemDef, teleporter: { graphic: 0x1ae4, hue: 0x0846 } as ItemDef, }; const C = client as any; function dbg(msg: string) { if (CONFIG.debug) log('[dbg] ' + msg); } function hex(n: number | undefined): string { return typeof n === 'number' ? '0x' + n.toString(16).toUpperCase() : String(n); } function playerPrint(msg: string, hue?: number) { client.headMsg(msg, player.serial, hue); } function charPrint(serial: number, msg: string, hue?: number) { client.headMsg(msg, serial, hue); } function sysPrint(msg: string, hue?: number) { client.sysMsg(msg, hue); } function findObj(serial: number | undefined): any { if (!serial) return undefined; const o = client.findObject(serial); return o || undefined; } function isMobileObj(o: any): boolean { return !!o && o._tag === 'Mobile'; } function tileDist(o: { x: number; y: number; }): number { return Math.max(Math.abs(o.x - player.x), Math.abs(o.y - player.y)); } function backpackSerial(): number | undefined { return player.backpack ? player.backpack.serial : undefined; } function findItems(def: ItemDef, container?: number): any[] { const src = container ?? backpackSerial(); const res = client.findAllItemsOfType(def.graphic, def.hue, src, undefined, CONFIG.searchDepth); return res || []; } function findGroundItems(graphic: number, hue: number | undefined, range: number): any[] { const res = client.findAllItemsOfType(graphic, hue, undefined, undefined, range); return (res || []).filter((i: any) => !i.container || i.container === 0xffffffff || i.container === -1); } function findFirst(def: ItemDef, container?: number): number | undefined { const items = findItems(def, container); return items.length ? items[0].serial : undefined; } function countItems(def: ItemDef, container?: number): number { return findItems(def, container).reduce((s: number, i: any) => s + (i.amount || 1), 0); } function skillValue(skill: any): number { const s: any = player.getSkill(skill); return s ? s.value / 10 : 0; } function waitJournal(texts: string[], timeoutMs = 3000): number { const hit: any = journal.waitForTextAny(texts, undefined, timeoutMs); if (hit === null || hit === undefined) return -1; const i = texts.indexOf(hit); if (i >= 0) return i; return texts.findIndex(t => String(hit).indexOf(t) >= 0); } interface TimerOpts { timer?: TimerMode; timerHue?: number; } function countdown(label: string, ms: number, opts: TimerOpts = {}, onSerial?: number, onTick?: () => number | void, readyText?: string) { const mode = opts.timer ?? CONFIG.timerMode; if (mode === 'off' || !ms || ms <= 0) return; const hue = opts.timerHue ?? Hue.yellow; const serial = onSerial ?? player.serial; let end = Date.now() + ms; if (mode === 'chat') sysPrint(`${label}: ${Math.ceil(ms / 1000)}s`, hue); while (true) { const left = end - Date.now(); if (left <= 0) break; if (onSerial && !findObj(onSerial)) return; if (mode === 'head') charPrint(serial, `${label} ${Math.ceil(left / 1000)}s`, hue); sleep(Math.min(CONFIG.timerStepMs, left)); if (onTick) { const newEnd = onTick(); if (newEnd) end = newEnd; } } const ready = readyText ?? `[ ${label} OK ]`; if (mode === 'head') playerPrint(ready, Hue.green); else sysPrint(ready, Hue.green); } function determineCharacter(): string | undefined { for (const b of BOOKS) { if (findFirst(b.def)) return b.character; } return undefined; } type TargetSpec = string | number | undefined; interface TargetResult { serial?: number; tile?: { x: number; y: number; z: number; }; x: number; y: number; z: number; mobile: boolean; } function targetFromSerial(serial: number | undefined, maxDistance: number, cond?: (o: any) => boolean): TargetResult | null { const o = findObj(serial); if (!o) return null; if (tileDist(o) > maxDistance) return null; if (cond && !cond(o)) return null; return { serial: o.serial, x: o.x, y: o.y, z: o.z, mobile: isMobileObj(o) }; } function isInjured(m: any): boolean { return !!m && !m.isDead && (m.hits < m.maxHits || m.isPoisoned); } function nearbyMobiles(maxDistance: number): any[] { const raw: any[] = C.getMobiles ? C.getMobiles() || [] : []; return raw .map(m => (typeof m === 'number' ? findObj(m) : m)) .filter(m => m && m.serial !== player.serial && tileDist(m) <= maxDistance); } function myPets(maxDistance: number): any[] { return nearbyMobiles(maxDistance).filter(m => !m.isDead && C.mobileIsRenamable(m.serial)); } function myAllies(maxDistance: number): any[] { const serials = [...CONFIG.friends]; if (CONFIG.mount) serials.push(CONFIG.mount); return serials .map(s => findObj(s)) .filter(o => o && !o.isDead && tileDist(o) <= maxDistance); } function pickFrom(list: any[], cond: (o: any) => boolean, sort: (a: any, b: any) => number): TargetResult | null { const f = list.filter(cond).sort(sort); if (!f.length) return null; const o = f[0]; return { serial: o.serial, x: o.x, y: o.y, z: o.z, mobile: true }; } const byDistance = (a: any, b: any) => tileDist(a) - tileDist(b); const byHits = (a: any, b: any) => a.hits - b.hits; function queryTarget(): TargetResult | null { const r: any = target.query(); dbg('target.query: ' + JSON.stringify(r)); if (!r) return null; const s = typeof r.serial === 'number' ? r.serial : r.entity && r.entity.serial; if (typeof s === 'number' && s > 0) { const o = findObj(s); return { serial: s, x: o ? o.x : r.x, y: o ? o.y : r.y, z: o ? o.z : r.z, mobile: isMobileObj(o), }; } if (typeof r.x === 'number' && typeof r.y === 'number' && (r.x || r.y)) { const z = typeof r.z === 'number' ? r.z : player.z; return { tile: { x: r.x, y: r.y, z }, x: r.x, y: r.y, z, mobile: false }; } return null; } function lastAttackSerial(): number | undefined { const a = C.getLastCombatantSerial ? C.getLastCombatantSerial() : 0; if (a && findObj(a)) return a; return target.lastSerial || undefined; } function resolveAlias(alias: string, maxDistance: number): TargetResult | null { switch (alias) { case 'self': return targetFromSerial(player.serial, 99); case 'selfinjured': return targetFromSerial(player.serial, 99, isInjured); case 'lastattack': return targetFromSerial(lastAttackSerial(), maxDistance); case 'lasttarget': return targetFromSerial(target.lastSerial, maxDistance); case 'lasttargetmobile': return targetFromSerial(target.lastSerial, maxDistance, isMobileObj); case 'hover': { const cur: any = C.getEntityOrControlAtCursor ? C.getEntityOrControlAtCursor() : null; dbg('hover: ' + JSON.stringify(cur)); if (!cur || !cur.serial) return null; return targetFromSerial(cur.serial, maxDistance); } case 'manual': return queryTarget(); case 'mount': return targetFromSerial(CONFIG.mount, maxDistance); case 'nearinjuredpet': case 'nearinjuredpetlos': return pickFrom(myPets(maxDistance), isInjured, byDistance); case 'mostinjuredpet': case 'mostinjuredpetlos': return pickFrom(myPets(maxDistance), isInjured, byHits); case 'nearinjuredalie': case 'nearinjuredalielos': return pickFrom(myAllies(maxDistance), isInjured, byDistance); case 'mostinjuredalie': case 'mostinjuredalielos': return pickFrom(myAllies(maxDistance), isInjured, byHits); case 'laststatus': case 'laststatusenemy': sysPrint(`Alias '${alias}' není v ClassicUO podporován`, Hue.orange); return null; default: { const s = parseInt(alias, alias.startsWith('0x') ? 16 : 10); return isNaN(s) ? null : targetFromSerial(s, maxDistance); } } } function resolveTarget(spec: TargetSpec, maxDistance = CONFIG.maxTargetDistance): TargetResult | null { if (spec === undefined || spec === null || spec === '') return null; if (typeof spec === 'number') return targetFromSerial(spec, maxDistance); for (const part of spec.split('|')) { const [aliasRaw, distRaw] = part.split(','); const alias = aliasRaw.trim().toLowerCase(); const dist = distRaw && parseInt(distRaw) > 0 ? parseInt(distRaw) : maxDistance; const r = resolveAlias(alias, dist); if (r) return r; } return null; } function applyTarget(tr: TargetResult | null, timeoutMs = CONFIG.targetTimeoutMs): boolean { if (!tr) return false; if (tr.serial) return target.waitTargetEntity(tr.serial, timeoutMs); if (tr.tile) { if (!target.wait(timeoutMs)) return false; target.terrain(tr.tile.x, tr.tile.y, tr.tile.z); return true; } return false; } function cancelOpenTarget() { if (target.open) target.cancel(); } const SCROLL_TIMERS: { [type: string]: { [magery: number]: number; }; } = { ivm: { 90: 5000, 86: 8000, 81: 11000, 75: 16000, 71: 18000, 66: 19000, 61: 22000, 0: 25000 }, regular: { 91: 5000, 86: 8000, 81: 12000, 75: 15000, 71: 19000, 66: 22000, 61: 25000, 0: 28000 }, bladeSpirit: { 96: 4000, 75: 18000, 0: 28000 }, }; interface TeleportTimer { moving: number; standing: number; bonus?: { moving: number; standing: number; }; } const TELEPORT_TIMERS: { [character: string]: TeleportTimer; } = { gangrel: { moving: 548500, standing: 11200, bonus: { moving: 14200, standing: 13500 } }, sharpshooter: { moving: 68226, standing: 14851, bonus: { moving: 14846, standing: 11684 } }, brujah: { moving: 14697, standing: 14015 }, medic: { moving: 548316, standing: 11403 }, cleric: { moving: 548027, standing: 11193 }, iskariot: { moving: 548400, standing: 11685 }, teuton: { moving: 551381, standing: 11347 }, paladin: { moving: 551381, standing: 11347 }, destoyer: { moving: 552564, standing: 11345 }, guardian: { moving: 552564, standing: 11345 }, witchHunter: { moving: 552564, standing: 11345 }, warrior: { moving: 552564, standing: 11345 }, mage: { moving: 4317, standing: 4315 }, necromancer: { moving: 4821, standing: 4318 }, druid: { moving: 4317, standing: 4318 }, shaman: { moving: 4316, standing: 4820 }, golemMaster: { moving: 823617, standing: 22873 }, magicMiner: { moving: 823617, standing: 22873 }, craftman: { moving: 823617, standing: 22873 }, }; const SPELL_ALIASES: { [k: string]: string; } = { 'summcreature': 'SummonCreature', 'summ.creature': 'SummonCreature', }; let _spellIndex: { [k: string]: number; } | undefined; function spellId(spell: string | number): number | undefined { if (typeof spell === 'number') return spell; if (!_spellIndex) { _spellIndex = {}; const S = Spells as any; for (const k of Object.keys(S)) { if (typeof S[k] === 'number') _spellIndex[k.toLowerCase()] = S[k]; } } const norm = spell.toLowerCase().replace(/[^a-z.]/g, ''); const alias = SPELL_ALIASES[norm]; if (alias) return (Spells as any)[alias]; return _spellIndex[norm.replace(/\\./g, '')]; } function cast(spell: string | number, targets?: TargetSpec) { const id = spellId(spell); if (id === undefined) { sysPrint(`Neznámé kouzlo: '${spell}'`, Hue.red); return; } cancelOpenTarget(); const tr = resolveTarget(targets); if (targets && !tr) sysPrint(`Cíl nenalezen: '${targets}'`, Hue.orange); player.cast(id); if (tr) applyTarget(tr); } function getScrollTimer(s: ScrollDef): number { if (!s.timerType) return s.timer || 0; if (s.timerType === 'teleport') { const t = getTeleportTimer(); return t ? t.standing : 0; } const table = SCROLL_TIMERS[s.timerType]; const magery = skillValue(Skills.Magery); const thresholds = Object.keys(table).map(Number).sort((a, b) => b - a); for (const th of thresholds) if (magery >= th) return table[th]; return 0; } function getTeleportTimer(): { standing: number; moving: number; } | undefined { const character = determineCharacter(); if (!character) return undefined; const t = TELEPORT_TIMERS[character]; if (!t) return undefined; const bonusItem = character === 'gangrel' ? ITEMS.vampMystic : character === 'sharpshooter' ? ITEMS.teleporter : undefined; const hasBonus = !!bonusItem && !!findFirst(bonusItem) && !!t.bonus; return hasBonus ? t.bonus! : { standing: t.standing, moving: t.moving }; } function teleportCountdown(opts: TimerOpts) { const t = getTeleportTimer(); if (!t) return; const start = Date.now(); const sx = player.x; const sy = player.y; let moved = false; countdown('Teleport', t.standing, opts, undefined, () => { if (!moved && (player.x !== sx || player.y !== sy)) { moved = true; return start + t.moving; } }); } const SCROLL_MESSAGES = [\"You can't cast\", 'Select Target', 'Select ghost', 'An anti-magic field disturbs', 'You lack sufficient mana']; function castScroll(scroll: string, targets?: TargetSpec, backupHeadCast?: string, opts: TimerOpts = {}, preResolved?: TargetResult | null) { const s = SCROLLS.standard[scroll]; if (!s) { sysPrint(`Neznámý svitek: '${scroll}'`, Hue.red); return; } if (s.minMana && s.minMana > player.mana) { playerPrint('!! MANA !!', Hue.red); return; } if (countItems({ graphic: s.graphic }) < 1) { if (backupHeadCast) cast(backupHeadCast, targets); else playerPrint('NEMAS SVITKY', Hue.red); return; } cancelOpenTarget(); const tr = preResolved !== undefined ? preResolved : resolveTarget(targets); if (targets && !tr) sysPrint(`Cíl nenalezen: '${targets}'`, Hue.orange); journal.clear(); player.useType(s.graphic, undefined, backpackSerial()); const m = waitJournal(SCROLL_MESSAGES, 3000); if (m === 0) { if (backupHeadCast) cast(backupHeadCast, targets); else playerPrint('TIMER', Hue.red); return; } if (m === 3 || m === 4) { playerPrint(m === 3 ? 'ANTI-MAGIC FIELD' : '!! MANA !!', Hue.red); return; } if (tr) applyTarget(tr); if (s.timerType === 'teleport') teleportCountdown(opts); else countdown(scroll, getScrollTimer(s), opts); } function castNecroScroll(scroll: string, targets?: TargetSpec, opts: TimerOpts = {}) { const s = SCROLLS.necro[scroll]; if (!s) { sysPrint(`Neznámý necro svitek: '${scroll}'`, Hue.red); return; } if (s.minMana && s.minMana > player.mana) { playerPrint('!! MANA !!', Hue.red); return; } const serial = findFirst(s); if (!serial) { playerPrint('NEMAS SVITKY ' + scroll, Hue.red); return; } cancelOpenTarget(); const tr = resolveTarget(targets); if (targets && !tr) sysPrint(`Cíl nenalezen: '${targets}'`, Hue.orange); journal.clear(); player.use(serial); const m = waitJournal(['Select Target', \"You can't cast\"], 3000); if (m === 0) { if (tr) applyTarget(tr); countdown(scroll, s.timer || 0, opts); } else { playerPrint('TIMER', Hue.red); } } const WALL_FAIL = ['Target is not in line of sight', 'The spell fizzles']; function waitForNewWall(graphics: number[], before: number[], x: number, y: number, range: number, timeoutMs: number): number | undefined { const end = Date.now() + timeoutMs; while (Date.now() < end) { if (journal.containsText(WALL_FAIL[0]) || journal.containsText(WALL_FAIL[1])) return undefined; for (const g of graphics) { for (const w of findGroundItems(g, 0x0000, range)) { if (before.indexOf(w.serial) === -1 && w.x === x && w.y === y) return w.serial; } } sleep(50); } return undefined; } function wallSerials(graphics: number[], range: number): number[] { const res: number[] = []; for (const g of graphics) for (const w of findGroundItems(g, 0x0000, range)) res.push(w.serial); return res; } function castWall(label: string, spell: string, scrollKey: string, graphics: number[], tr: TargetResult, scroll: boolean, timerMs: number, opts: TimerOpts) { const range = tr.serial === player.serial ? 0 : 18; const before = wallSerials(graphics, 18); journal.clear(); if (scroll) castScroll(scrollKey, undefined, undefined, { timer: 'off' }, tr); else { const id = spellId(spell)!; cancelOpenTarget(); player.cast(id); applyTarget(tr); } if (tr.mobile && tr.serial !== player.serial) return; const x = tr.serial === player.serial ? player.x : tr.x; const y = tr.serial === player.serial ? player.y : tr.y; const wall = waitForNewWall(graphics, before, x, y, range, 5000); if (!wall) { dbg(`${label}: zeď nenalezena`); return; } countdown(label, timerMs, opts, wall, undefined, `[ ${label} konec ]`); } function wos(scroll = false, timer = 70000, opts: TimerOpts = {}) { const tr = queryTarget(); if (!tr) return; castWall('WoS', 'Wall of Stone', 'wos', [0x0080], tr, scroll, timer, opts); } function ef(self = false, scroll = false, timer = 70000, opts: TimerOpts = {}, targetSerial?: number) { let tr: TargetResult | null; if (targetSerial) tr = targetFromSerial(targetSerial, 99); else if (self) tr = targetFromSerial(player.serial, 99); else tr = queryTarget(); if (!tr) return; castWall('EF', 'Energy Field', 'ef', [0x3947, 0x3956], tr, scroll, timer, opts); } function efMount(scroll = false, timer = 70000, opts: TimerOpts = {}) { if (!CONFIG.mount || !findObj(CONFIG.mount)) { const mounted = player.equippedItems && (player.equippedItems as any).mount; if (!mounted) { sysPrint('Nemáš nastavené jezdítko (CONFIG.mount)', Hue.red); return; } } if (player.equippedItems && (player.equippedItems as any).mount) { player.use(player.serial); sleep(300); } if (!findObj(CONFIG.mount)) { sysPrint('Jezdítko nenalezeno (CONFIG.mount)', Hue.red); return; } ef(false, scroll, timer, opts, CONFIG.mount); }";
  const ZNACKA = "/* classicuo-scripts knihovna";
  const VERZE = "cdba3740";

  const cekej = ms => new Promise(r => setTimeout(r, ms));
  if (!window.monaco || !monaco.editor.getEditors().length) return 'Nejdřív otevři ve hře okno Scripting.';
  const ed = monaco.editor.getEditors()[0];
  const nazev = m => (m ? decodeURIComponent(m.uri.path).replace(/^\//, '').replace(/\.ts$/, '') : '-');
  const aktivni = () => nazev(ed.getModel());
  // Položky seznamu hledat vždy znovu: po přepnutí je React může překreslit
  const polozky = () => [...document.querySelectorAll('a.mantine-NavLink-root')];
  const polozka = n => polozky().find(a => a.title === n);
  const klik = e => {
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      e.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window }));
    }
  };

  // React komponenty okna Scripting (stav aplikace, ladění)
  const komponenta = jmeno => {
    let el = document.querySelector('.monaco-editor');
    while (el && !Object.keys(el).some(k => k.startsWith('__reactFiber'))) el = el.parentElement;
    let f = el && el[Object.keys(el).find(k => k.startsWith('__reactFiber'))];
    while (f && !(f.type && typeof f.type !== 'string' && (f.type.displayName || f.type.name) === jmeno)) f = f.return;
    return f || null;
  };
  // Stav aplikace: mapa scriptů { [název]: { name, type, code } } z getterů komponenty Scripting
  const scriptyVeStavu = (() => {
    const f = komponenta('Scripting');
    const gettery = [];
    for (let h = f && f.memoizedState; h; h = h.next) {
      const s = h.memoizedState;
      const fn = typeof s === 'function' ? s : Array.isArray(s) && typeof s[0] === 'function' ? s[0] : null;
      if (fn && /^\(\)=>assistantStateRegistry\.get/.test(String(fn))) gettery.push(fn);
    }
    return () => {
      for (const g of gettery) {
        try {
          const s = g();
          if (s && typeof s === 'object' && Object.values(s).some(v => v && typeof v === 'object' && 'code' in v)) return s;
        } catch (e) { /* další getter */ }
      }
      return null;
    };
  })();
  const stav0 = scriptyVeStavu();
  const prvniRadekVeStavu = n => { const s = scriptyVeStavu(); return s && s[n] ? String(s[n].code).split('\n')[0] : undefined; };

  // Přepne editor na script kliknutím v seznamu. Aktivní script se přepne přes jiný
  // (změna aktivního scriptu bez přepnutí se dřív neuložila).
  const prepni = async n => {
    if (aktivni() === n) {
      const jina = polozky().find(a => a.title !== n);
      if (jina) {
        klik(jina);
        for (let i = 0; i < 30 && aktivni() === n; i++) await cekej(100);
        await cekej(300);
      }
    }
    const p = polozka(n);
    if (!p) return false;
    klik(p);
    for (let i = 0; i < 30 && aktivni() !== n; i++) await cekej(100);
    await cekej(300); // ať aplikace dokončí přepnutí
    return aktivni() === n;
  };

  // Všechny scripty: ze stavu aplikace (úplné), jinak z modelů editoru
  const vsechny = {};
  if (stav0) for (const [n, s] of Object.entries(stav0)) vsechny[n] = String(s.code ?? '');
  else for (const m of monaco.editor.getModels()) if (m.uri.scheme === 'file' && polozka(nazev(m))) vsechny[nazev(m)] = m.getValue();

  // 1) Záloha všech scriptů
  const odkaz = document.createElement('a');
  odkaz.href = URL.createObjectURL(new Blob([JSON.stringify(vsechny, null, 2)], { type: 'application/json' }));
  odkaz.download = 'classicuo-scripty-zaloha-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
  odkaz.click();

  // 2) Výměna 1. řádku ve scriptech s knihovnou
  const puvodni = aktivni();
  const hotovo = [], neovereno = [], aktualni = [], chyby = [];
  let stavSeNezmenil = false;
  for (const [n, kod] of Object.entries(vsechny)) {
    const r1 = kod.split('\n')[0];
    if (!r1.startsWith(ZNACKA)) continue;
    if (r1 === KNIHOVNA) { aktualni.push(n); continue; }
    if (!(await prepni(n))) { chyby.push(`${n} (nepřepnulo se, v editoru je ${aktivni()})`); continue; }
    const m = ed.getModel();
    ed.executeEdits('aktualizace-knihovny', [{ range: new monaco.Range(1, 1, 1, m.getLineMaxColumn(1)), text: KNIHOVNA }]);
    if (!stav0) {
      await cekej(500);
      (m.getLineContent(1) === KNIHOVNA ? neovereno : chyby).push(n);
      continue;
    }
    let ok = false;
    for (let i = 0; i < 30 && !ok; i++) { await cekej(100); ok = prvniRadekVeStavu(n) === KNIHOVNA; }
    if (ok) hotovo.push(n);
    else {
      stavSeNezmenil = true;
      chyby.push(`${n} (v editoru ${m.getLineContent(1) === KNIHOVNA ? 'ano' : 'ne'}, ve stavu aplikace ne)`);
    }
  }
  if (puvodni !== '-' && aktivni() !== puvodni) await prepni(puvodni);
  await cekej(1000);

  const vysledek = [
    `Knihovna verze ${VERZE}`,
    `aktualizováno ${hotovo.length}: ${hotovo.join(', ') || '-'}`,
    ...(stav0 ? [] : [`stav aplikace nenalezen, změněno jen v editoru ${neovereno.length}: ${neovereno.join(', ') || '-'}`]),
    `už aktuální ${aktualni.length}: ${aktualni.join(', ') || '-'}`,
    `chyby ${chyby.length}: ${chyby.join(', ') || '-'}`,
    `záloha ${Object.keys(vsechny).length} scriptů: ${odkaz.download}`,
  ];
  if (stavSeNezmenil) {
    // Ladění: jak editor předává změny do stavu (pošli tento text celý)
    const cv = komponenta('CodeView');
    vysledek.push('LADĚNÍ CodeView: ' + (cv ? String(cv.type).replace(/\s+/g, ' ').slice(0, 4000) : 'nenalezen'));
  }
  return vysledek.join(' | ');
})()
