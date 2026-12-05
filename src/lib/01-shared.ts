// ============================================================================
//  SHARED – konfigurace, data a obecné pomocné funkce
//  (převod z msviha/orionuo pro ClassicUO Web)
// ============================================================================

// ------------------------------- KONFIGURACE --------------------------------

type TimerMode = 'head' | 'chat' | 'off';

const CONFIG = {
  // Seriály friendů pro aliasy *alie (nearinjuredalie, mostinjuredalie…)
  friends: [] as number[],
  // Serial jezdítka (alias 'mount', efMount). 0 = nenastaveno
  mount: 0,
  // Výchozí zobrazení časovačů, lze přepsat parametrem { timer: 'chat' } apod.
  timerMode: 'head' as TimerMode,
  // Jak často se obnovuje odpočet nad hlavou (ms)
  timerStepMs: 1000,
  // Výchozí maximální vzdálenost cíle
  maxTargetDistance: 20,
  // Jak dlouho se čeká na zaměřovací kurzor po seslání (ms)
  targetTimeoutMs: 5000,
  // Hloubka hledání v batohu (podbatohy)
  searchDepth: 3,
  // true = vypisuje ladicí informace do logu
  debug: false,
};

const RESPONSE_DELAY = 350;

// Barvy (Orion ColorEnum)
const Hue = {
  none: undefined as number | undefined,
  red: 0x0021,
  green: 0x0044,
  orange: 0x002c,
  pureWhite: 0x0b1d,
  yellow: 0x0034,
  blue: 0x0002,
};

// ---------------------------------- DATA -----------------------------------

interface ItemDef {
  graphic: number;
  hue?: number; // undefined = libovolná barva
  name?: string;
}

interface ScrollDef extends ItemDef {
  minMana?: number;
  timer?: number;
  timerType?: 'ivm' | 'regular' | 'bladeSpirit' | 'teleport';
}

const SCROLLS: { standard: { [k: string]: ScrollDef }; necro: { [k: string]: ScrollDef } } = {
  standard: {
    kvf: { graphic: 0x1f5f, hue: 0x0000, timer: 5000, minMana: 20 },
    bolt: { graphic: 0x1f56, hue: 0x0000 },
    pog: { graphic: 0x1f4a, hue: 0x0000, timer: 4000, minMana: 5 },
    ijs: { graphic: 0x1f50, hue: 0x0000, timer: 9600, minMana: 7 },
    port: { graphic: 0x1f42, hue: 0x0000, minMana: 4, timerType: 'teleport' },
    ef: { graphic: 0x1f5e, hue: 0x0000 },
    para: { graphic: 0x1f52, hue: 0x0000, timer: 4000, minMana: 7 },
    wos: { graphic: 0x1f44, hue: 0x0000 },
    ivm: { graphic: 0x1f49, hue: 0x0000, minMana: 5, timerType: 'ivm' },
    ress: { graphic: 0x1f67, hue: 0x0000, minMana: 25, timerType: 'regular' },
    recall: { graphic: 0x1f4c, hue: 0x0000 },
    heal: { graphic: 0x1f31, hue: 0x0000, minMana: 3 },
    react: { graphic: 0x1f2d, hue: 0x0000 },
    str: { graphic: 0x1f3c, hue: 0x0000 },
    bless: { graphic: 0x1f3d, hue: 0x0000 },
    pf: { graphic: 0x1f5b, hue: 0x0000 },
    dispel: { graphic: 0x1f55, hue: 0x0000 },
    bs: { graphic: 0x1f4d, hue: 0x0000, timerType: 'bladeSpirit' },
    protect: { graphic: 0x1f3b, hue: 0x0000 },
    eelm: { graphic: 0x1f6a, hue: 0x0000 },
  },
  necro: {
    vfp: { name: 'Fire Bolt scroll', graphic: 0x0e35, hue: 0x0070, minMana: 20 },
    haluze: { graphic: 0x0e35, hue: 0x0010 },
    kalnox: { name: 'Summon Undead scroll', graphic: 0x0e35, hue: 0x0005 },
  },
};

// Spellbooky – podle nich se pozná povolání (teleport timer)
const BOOKS: { def: ItemDef; character: string }[] = [
  { def: { graphic: 0x0efa, hue: 0x0413 }, character: 'necromancer' },
  { def: { graphic: 0x0efa, hue: 0x0021 }, character: 'mage' },
  { def: { graphic: 0x0efa, hue: 0x0b88 }, character: 'gangrel' },
  { def: { graphic: 0x0efa, hue: 0x016f }, character: 'craftman' },
  { def: { graphic: 0x0efa, hue: 0x07d0 }, character: 'medic' },
  { def: { graphic: 0x0efa, hue: 0x0856 }, character: 'sharpshooter' },
  { def: { graphic: 0x0efa, hue: 0x00bd }, character: 'paladin' },
  { def: { graphic: 0x0efa, hue: 0x0037 }, character: 'warrior' },
  { def: { graphic: 0x0efa, hue: 0x0b89 }, character: 'brujah' },
  { def: { graphic: 0x0efa, hue: 0x0b78 }, character: 'druid' },
  { def: { graphic: 0x0efa, hue: 0x0835 }, character: 'cleric' },
  { def: { graphic: 0x0efa, hue: 0x08a1 }, character: 'shaman' },
  { def: { graphic: 0x0efa, hue: 0x0b7c }, character: 'shaman' },
  { def: { graphic: 0x0efa, hue: 0x0799 }, character: 'shaman' },
  { def: { graphic: 0x0efa, hue: 0x0b43 }, character: 'shaman' },
];

const ITEMS = {
  vampMystic: { graphic: 0x1402, hue: 0x0b40 } as ItemDef,
  teleporter: { graphic: 0x1ae4, hue: 0x0846 } as ItemDef,
};

// ------------------------------ ZÁKLADNÍ UTILITY ----------------------------

const C = client as any; // nedokumentované funkce klienta

function dbg(msg: string) {
  if (CONFIG.debug) log('[dbg] ' + msg);
}

function hex(n: number | undefined): string {
  return typeof n === 'number' ? '0x' + n.toString(16).toUpperCase() : String(n);
}

/** Výpis nad hlavou hráče (Orion playerPrint) */
function playerPrint(msg: string, hue?: number) {
  client.headMsg(msg, player.serial, hue);
}

/** Výpis nad libovolnou entitou (Orion CharPrint) */
function charPrint(serial: number, msg: string, hue?: number) {
  client.headMsg(msg, serial, hue);
}

/** Výpis do chatu (Orion Print) */
function sysPrint(msg: string, hue?: number) {
  client.sysMsg(msg, hue);
}

function findObj(serial: number | undefined): any {
  if (!serial) return undefined;
  const o = client.findObject(serial);
  return o || undefined;
}

function isMobileObj(o: any): boolean {
  return !!o && o._tag === 'Mobile';
}

/** Vzdálenost v políčkách (UO počítá max(dx, dy)) */
function tileDist(o: { x: number; y: number }): number {
  return Math.max(Math.abs(o.x - player.x), Math.abs(o.y - player.y));
}

function backpackSerial(): number | undefined {
  return player.backpack ? player.backpack.serial : undefined;
}

/** Všechny předměty daného typu v batohu (včetně podbatohů) */
function findItems(def: ItemDef, container?: number): any[] {
  const src = container ?? backpackSerial();
  const res = client.findAllItemsOfType(def.graphic, def.hue, src, undefined, CONFIG.searchDepth);
  return res || [];
}

/** Všechny předměty daného typu na zemi v okruhu */
function findGroundItems(graphic: number, hue: number | undefined, range: number): any[] {
  const res = client.findAllItemsOfType(graphic, hue, undefined, undefined, range);
  return (res || []).filter((i: any) => !i.container || i.container === 0xffffffff || i.container === -1);
}

function findFirst(def: ItemDef, container?: number): number | undefined {
  const items = findItems(def, container);
  return items.length ? items[0].serial : undefined;
}

/** Počet kusů (součet amount) – Orion Count */
function countItems(def: ItemDef, container?: number): number {
  return findItems(def, container).reduce((s: number, i: any) => s + (i.amount || 1), 0);
}

/** Skill jako číslo s desetinnou čárkou (např. 98.5) */
function skillValue(skill: any): number {
  const s: any = player.getSkill(skill);
  return s ? s.value / 10 : 0;
}

// --------------------------------- JOURNAL ----------------------------------

/**
 * Čeká na jednu z hlášek. Vrací index hlášky v poli, nebo -1 při timeoutu.
 * (náhrada Orion waitWhileSomethingInJournal)
 */
function waitJournal(texts: string[], timeoutMs = 3000): number {
  const hit: any = journal.waitForTextAny(texts, undefined, timeoutMs);
  if (hit === null || hit === undefined) return -1;
  const i = texts.indexOf(hit);
  if (i >= 0) return i;
  return texts.findIndex(t => String(hit).indexOf(t) >= 0);
}

// -------------------------------- ČASOVAČE ----------------------------------

interface TimerOpts {
  timer?: TimerMode; // 'head' | 'chat' | 'off'
  timerHue?: number;
}

/**
 * Odpočet (náhrada Orion AddDisplayTimer). Blokuje script po dobu odpočtu.
 * onSerial – nad čím se odpočet vypisuje (výchozí hráč); když objekt zmizí, odpočet skončí.
 * onTick   – volá se každý krok; může vrátit nový čas konce (Date.now() + ms).
 */
function countdown(
  label: string,
  ms: number,
  opts: TimerOpts = {},
  onSerial?: number,
  onTick?: () => number | void,
  readyText?: string,
) {
  const mode = opts.timer ?? CONFIG.timerMode;
  if (mode === 'off' || !ms || ms <= 0) return;
  const hue = opts.timerHue ?? Hue.yellow;
  const serial = onSerial ?? player.serial;
  let end = Date.now() + ms;

  if (mode === 'chat') sysPrint(`${label}: ${Math.ceil(ms / 1000)}s`, hue);

  while (true) {
    const left = end - Date.now();
    if (left <= 0) break;
    if (onSerial && !findObj(onSerial)) return; // zeď/objekt zmizel
    if (mode === 'head') charPrint(serial, `${label} ${Math.ceil(left / 1000)}s`, hue);
    sleep(Math.min(CONFIG.timerStepMs, left));
    if (onTick) {
      const newEnd = onTick();
      if (newEnd) end = newEnd;
    }
  }

  const ready = readyText ?? `[ ${label} OK ]`;
  if (mode === 'head') playerPrint(ready, Hue.green);
  else sysPrint(ready, Hue.green);
}

// ------------------------------- POSTAVA ------------------------------------

/** Povolání podle spellbooku v batohu (Orion determineCharacter) */
function determineCharacter(): string | undefined {
  for (const b of BOOKS) {
    if (findFirst(b.def)) return b.character;
  }
  return undefined;
}
