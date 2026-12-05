// ============================================================================
//  DUNG / KOUZLA A SVITKY
//  cast, castScroll, castNecroScroll, wos, ef, efMount
// ============================================================================

// Timery svitků podle Magery (práh magery -> ms)
const SCROLL_TIMERS: { [type: string]: { [magery: number]: number } } = {
  ivm: { 90: 5000, 86: 8000, 81: 11000, 75: 16000, 71: 18000, 66: 19000, 61: 22000, 0: 25000 },
  regular: { 91: 5000, 86: 8000, 81: 12000, 75: 15000, 71: 19000, 66: 22000, 61: 25000, 0: 28000 },
  bladeSpirit: { 96: 4000, 75: 18000, 0: 28000 },
};

interface TeleportTimer {
  moving: number;
  standing: number;
  bonus?: { moving: number; standing: number };
}

const TELEPORT_TIMERS: { [character: string]: TeleportTimer } = {
  gangrel: { moving: 548500, standing: 11200, bonus: { moving: 14200, standing: 13500 } },
  sharpshooter: { moving: 68226, standing: 14851, bonus: { moving: 14846, standing: 11684 } },
  brujah: { moving: 14697, standing: 14015 },
  medic: { moving: 548316, standing: 11403 },
  cleric: { moving: 548027, standing: 11193 },
  iskariot: { moving: 548400, standing: 11685 },
  teuton: { moving: 551381, standing: 11347 },
  paladin: { moving: 551381, standing: 11347 },
  destoyer: { moving: 552564, standing: 11345 },
  guardian: { moving: 552564, standing: 11345 },
  witchHunter: { moving: 552564, standing: 11345 },
  warrior: { moving: 552564, standing: 11345 },
  mage: { moving: 4317, standing: 4315 },
  necromancer: { moving: 4821, standing: 4318 },
  druid: { moving: 4317, standing: 4318 },
  shaman: { moving: 4316, standing: 4820 },
  golemMaster: { moving: 823617, standing: 22873 },
  magicMiner: { moving: 823617, standing: 22873 },
  craftman: { moving: 823617, standing: 22873 },
};

// --------------------------- názvy kouzel -> Spells -------------------------

const SPELL_ALIASES: { [k: string]: string } = {
  'summcreature': 'SummonCreature',
  'summ.creature': 'SummonCreature',
};

let _spellIndex: { [k: string]: number } | undefined;

/** 'Magic Arrow' / 'magic arrow' / Spells.MagicArrow -> číslo kouzla */
function spellId(spell: string | number): number | undefined {
  if (typeof spell === 'number') return spell;
  if (!_spellIndex) {
    _spellIndex = {};
    const S = Spells as any;
    for (const k of Object.keys(S)) {
      if (typeof S[k] === 'number') _spellIndex[k.toLowerCase()] = S[k];
    }
  }
  const norm = spell.toLowerCase().replace(/[^a-z.]/g, '');
  const alias = SPELL_ALIASES[norm];
  if (alias) return (Spells as any)[alias];
  return _spellIndex[norm.replace(/\./g, '')];
}

// --------------------------------- cast -------------------------------------

/**
 * Seslání kouzla z hlavy na cíl.
 *   cast('Magic Arrow', 'lastattack')
 *   cast('Greater Heal', 'hover|self')
 *   cast('Night Sight')                 – bez cíle, kurzor zůstane tobě
 */
function cast(spell: string | number, targets?: TargetSpec) {
  const id = spellId(spell);
  if (id === undefined) {
    sysPrint(`Neznámé kouzlo: '${spell}'`, Hue.red);
    return;
  }
  cancelOpenTarget();
  const tr = resolveTarget(targets);
  if (targets && !tr) sysPrint(`Cíl nenalezen: '${targets}'`, Hue.orange);
  player.cast(id);
  if (tr) applyTarget(tr);
}

// ------------------------------ castScroll ----------------------------------

function getScrollTimer(s: ScrollDef): number {
  if (!s.timerType) return s.timer || 0;
  if (s.timerType === 'teleport') {
    const t = getTeleportTimer();
    return t ? t.standing : 0;
  }
  const table = SCROLL_TIMERS[s.timerType];
  const magery = skillValue(Skills.Magery);
  const thresholds = Object.keys(table).map(Number).sort((a, b) => b - a);
  for (const th of thresholds) if (magery >= th) return table[th];
  return 0;
}

/** Teleport timer podle povolání (spellbook) a bonusového itemu */
function getTeleportTimer(): { standing: number; moving: number } | undefined {
  const character = determineCharacter();
  if (!character) return undefined;
  const t = TELEPORT_TIMERS[character];
  if (!t) return undefined;
  const bonusItem =
    character === 'gangrel' ? ITEMS.vampMystic : character === 'sharpshooter' ? ITEMS.teleporter : undefined;
  const hasBonus = !!bonusItem && !!findFirst(bonusItem) && !!t.bonus;
  return hasBonus ? t.bonus! : { standing: t.standing, moving: t.moving };
}

/** Odpočet teleportu: když se pohneš, přepne se na delší timer "v pohybu" */
function teleportCountdown(opts: TimerOpts) {
  const t = getTeleportTimer();
  if (!t) return;
  const start = Date.now();
  const sx = player.x;
  const sy = player.y;
  let moved = false;
  countdown('Teleport', t.standing, opts, undefined, () => {
    if (!moved && (player.x !== sx || player.y !== sy)) {
      moved = true;
      return start + t.moving;
    }
  });
}

const SCROLL_MESSAGES = ["You can't cast", 'Select Target', 'Select ghost', 'An anti-magic field disturbs', 'You lack sufficient mana'];

/**
 * Seslání ze svitku. Při běžícím timeru (nebo bez svitků) sešle záložní kouzlo z hlavy.
 *   castScroll('kvf', 'lastattack')
 *   castScroll('kvf', 'lastattack', 'Flame Strike')
 *   castScroll('para', 'hover|lastattack', undefined, { timer: 'chat' })
 */
function castScroll(scroll: string, targets?: TargetSpec, backupHeadCast?: string, opts: TimerOpts = {}, preResolved?: TargetResult | null) {
  const s = SCROLLS.standard[scroll];
  if (!s) {
    sysPrint(`Neznámý svitek: '${scroll}'`, Hue.red);
    return;
  }
  if (s.minMana && s.minMana > player.mana) {
    playerPrint('!! MANA !!', Hue.red);
    return;
  }
  if (countItems({ graphic: s.graphic }) < 1) {
    if (backupHeadCast) cast(backupHeadCast, targets);
    else playerPrint('NEMAS SVITKY', Hue.red);
    return;
  }

  cancelOpenTarget();
  const tr = preResolved !== undefined ? preResolved : resolveTarget(targets);
  if (targets && !tr) sysPrint(`Cíl nenalezen: '${targets}'`, Hue.orange);

  journal.clear();
  player.useType(s.graphic, undefined, backpackSerial());
  const m = waitJournal(SCROLL_MESSAGES, 3000);

  if (m === 0) {
    // "You can't cast" = běží timer svitků
    if (backupHeadCast) cast(backupHeadCast, targets);
    else playerPrint('TIMER', Hue.red);
    return;
  }
  if (m === 3 || m === 4) {
    playerPrint(m === 3 ? 'ANTI-MAGIC FIELD' : '!! MANA !!', Hue.red);
    return;
  }
  if (tr) applyTarget(tr);

  if (s.timerType === 'teleport') teleportCountdown(opts);
  else countdown(scroll, getScrollTimer(s), opts);
}

// ---------------------------- castNecroScroll -------------------------------

/**
 * Necro svitek na cíl.
 *   castNecroScroll('vfp', 'lastattack')
 */
function castNecroScroll(scroll: string, targets?: TargetSpec, opts: TimerOpts = {}) {
  const s = SCROLLS.necro[scroll];
  if (!s) {
    sysPrint(`Neznámý necro svitek: '${scroll}'`, Hue.red);
    return;
  }
  if (s.minMana && s.minMana > player.mana) {
    playerPrint('!! MANA !!', Hue.red);
    return;
  }
  const serial = findFirst(s);
  if (!serial) {
    playerPrint('NEMAS SVITKY ' + scroll, Hue.red);
    return;
  }
  cancelOpenTarget();
  const tr = resolveTarget(targets);
  if (targets && !tr) sysPrint(`Cíl nenalezen: '${targets}'`, Hue.orange);

  journal.clear();
  player.use(serial);
  const m = waitJournal(['Select Target', "You can't cast"], 3000);
  if (m === 0) {
    if (tr) applyTarget(tr);
    countdown(scroll, s.timer || 0, opts);
  } else {
    playerPrint('TIMER', Hue.red);
  }
}

// ------------------------------- wos / ef -----------------------------------

const WALL_FAIL = ['Target is not in line of sight', 'The spell fizzles'];

/** Počká, až se na x,y objeví nová zeď, a vrátí její serial */
function waitForNewWall(graphics: number[], before: number[], x: number, y: number, range: number, timeoutMs: number): number | undefined {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (journal.containsText(WALL_FAIL[0]) || journal.containsText(WALL_FAIL[1])) return undefined;
    for (const g of graphics) {
      for (const w of findGroundItems(g, 0x0000, range)) {
        if (before.indexOf(w.serial) === -1 && w.x === x && w.y === y) return w.serial;
      }
    }
    sleep(50);
  }
  return undefined;
}

function wallSerials(graphics: number[], range: number): number[] {
  const res: number[] = [];
  for (const g of graphics) for (const w of findGroundItems(g, 0x0000, range)) res.push(w.serial);
  return res;
}

/** Společná logika pro WoS a EF */
function castWall(label: string, spell: string, scrollKey: string, graphics: number[], tr: TargetResult, scroll: boolean, timerMs: number, opts: TimerOpts) {
  const range = tr.serial === player.serial ? 0 : 18;
  const before = wallSerials(graphics, 18);
  journal.clear();
  if (scroll) castScroll(scrollKey, undefined, undefined, { timer: 'off' }, tr);
  else {
    const id = spellId(spell)!;
    cancelOpenTarget();
    player.cast(id);
    applyTarget(tr);
  }
  if (tr.mobile && tr.serial !== player.serial) return; // na postavu se odpočet nedělá

  const x = tr.serial === player.serial ? player.x : tr.x;
  const y = tr.serial === player.serial ? player.y : tr.y;
  const wall = waitForNewWall(graphics, before, x, y, range, 5000);
  if (!wall) {
    dbg(`${label}: zeď nenalezena`);
    return;
  }
  countdown(label, timerMs, opts, wall, undefined, `[ ${label} konec ]`);
}

/**
 * Wall of Stone s odpočtem nad zdí. Cíl vybereš kurzorem.
 *   wos()              – z hlavy
 *   wos(true)          – ze svitku
 */
function wos(scroll = false, timer = 70000, opts: TimerOpts = {}) {
  const tr = queryTarget();
  if (!tr) return;
  castWall('WoS', 'Wall of Stone', 'wos', [0x0080], tr, scroll, timer, opts);
}

/**
 * Energy Field s odpočtem nad zdí.
 *   ef()               – cíl vybereš kurzorem
 *   ef(true)           – na sebe
 *   ef(false, true)    – ze svitku
 */
function ef(self = false, scroll = false, timer = 70000, opts: TimerOpts = {}, targetSerial?: number) {
  let tr: TargetResult | null;
  if (targetSerial) tr = targetFromSerial(targetSerial, 99);
  else if (self) tr = targetFromSerial(player.serial, 99);
  else tr = queryTarget();
  if (!tr) return;
  castWall('EF', 'Energy Field', 'ef', [0x3947, 0x3956], tr, scroll, timer, opts);
}

/** Energy Field na jezdítko (CONFIG.mount). Když sedíš, nejdřív sesedne. */
function efMount(scroll = false, timer = 70000, opts: TimerOpts = {}) {
  if (!CONFIG.mount || !findObj(CONFIG.mount)) {
    const mounted = player.equippedItems && (player.equippedItems as any).mount;
    if (!mounted) {
      sysPrint('Nemáš nastavené jezdítko (CONFIG.mount)', Hue.red);
      return;
    }
  }
  if (player.equippedItems && (player.equippedItems as any).mount) {
    player.use(player.serial); // sesednout
    sleep(300);
  }
  if (!findObj(CONFIG.mount)) {
    sysPrint('Jezdítko nenalezeno (CONFIG.mount)', Hue.red);
    return;
  }
  ef(false, scroll, timer, opts, CONFIG.mount);
}
