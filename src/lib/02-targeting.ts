// ============================================================================
//  TARGETING – aliasy cílů (Orion TargetingEx / TargetResult)
//
//  Cíl se zadává jako:
//    'self' | 'lastattack' | 'hover' | 'manual' | ...   jeden alias
//    'hover|lastattack|self'                            první platný z řady
//    'lastattack,12'                                    alias s max. vzdáleností
//    0x00375C22                                         přímo serial
//
//  Podporované aliasy:
//    self, selfinjured, lastattack, lasttarget, lasttargetmobile, hover,
//    manual, mount, nearinjuredpet, mostinjuredpet, nearinjuredalie,
//    mostinjuredalie (+ varianty *los – kontrola výhledu v ClassicUO není,
//    chovají se stejně jako bez 'los')
//  Nepodporované: laststatus, laststatusenemy (klient je nezná)
// ============================================================================

type TargetSpec = string | number | undefined;

interface TargetResult {
  serial?: number;
  tile?: { x: number; y: number; z: number };
  x: number;
  y: number;
  z: number;
  mobile: boolean;
}

function targetFromSerial(serial: number | undefined, maxDistance: number, cond?: (o: any) => boolean): TargetResult | null {
  const o = findObj(serial);
  if (!o) return null;
  if (tileDist(o) > maxDistance) return null;
  if (cond && !cond(o)) return null;
  return { serial: o.serial, x: o.x, y: o.y, z: o.z, mobile: isMobileObj(o) };
}

function isInjured(m: any): boolean {
  return !!m && !m.isDead && (m.hits < m.maxHits || m.isPoisoned);
}

function nearbyMobiles(maxDistance: number): any[] {
  const raw: any[] = C.getMobiles ? C.getMobiles() || [] : [];
  return raw
    .map(m => (typeof m === 'number' ? findObj(m) : m))
    .filter(m => m && m.serial !== player.serial && tileDist(m) <= maxDistance);
}

/** Vlastní pety (náhrada Orion CanChangeName) */
function myPets(maxDistance: number): any[] {
  return nearbyMobiles(maxDistance).filter(m => !m.isDead && C.mobileIsRenamable(m.serial));
}

/** Friendi z CONFIG.friends + jezdítko */
function myAllies(maxDistance: number): any[] {
  const serials = [...CONFIG.friends];
  if (CONFIG.mount) serials.push(CONFIG.mount);
  return serials
    .map(s => findObj(s))
    .filter(o => o && !o.isDead && tileDist(o) <= maxDistance);
}

function pickFrom(list: any[], cond: (o: any) => boolean, sort: (a: any, b: any) => number): TargetResult | null {
  const f = list.filter(cond).sort(sort);
  if (!f.length) return null;
  const o = f[0];
  return { serial: o.serial, x: o.x, y: o.y, z: o.z, mobile: true };
}

const byDistance = (a: any, b: any) => tileDist(a) - tileDist(b);
const byHits = (a: any, b: any) => a.hits - b.hits;

/** Ruční výběr kurzorem (Orion WaitForAddObject) */
function queryTarget(): TargetResult | null {
  const r: any = target.query();
  dbg('target.query: ' + JSON.stringify(r));
  if (!r) return null;
  const s = typeof r.serial === 'number' ? r.serial : r.entity && r.entity.serial;
  if (typeof s === 'number' && s > 0) {
    const o = findObj(s);
    return {
      serial: s,
      x: o ? o.x : r.x,
      y: o ? o.y : r.y,
      z: o ? o.z : r.z,
      mobile: isMobileObj(o),
    };
  }
  if (typeof r.x === 'number' && typeof r.y === 'number' && (r.x || r.y)) {
    const z = typeof r.z === 'number' ? r.z : player.z;
    return { tile: { x: r.x, y: r.y, z }, x: r.x, y: r.y, z, mobile: false };
  }
  return null;
}

/** Poslední cíl útoku: poslední combatant, jinak poslední zaměřený cíl */
function lastAttackSerial(): number | undefined {
  const a = C.getLastCombatantSerial ? C.getLastCombatantSerial() : 0;
  if (a && findObj(a)) return a;
  return target.lastSerial || undefined;
}

function resolveAlias(alias: string, maxDistance: number): TargetResult | null {
  switch (alias) {
    case 'self':
      return targetFromSerial(player.serial, 99);
    case 'selfinjured':
      return targetFromSerial(player.serial, 99, isInjured);
    case 'lastattack':
      return targetFromSerial(lastAttackSerial(), maxDistance);
    case 'lasttarget':
      return targetFromSerial(target.lastSerial, maxDistance);
    case 'lasttargetmobile':
      return targetFromSerial(target.lastSerial, maxDistance, isMobileObj);
    case 'hover': {
      const cur: any = C.getEntityOrControlAtCursor ? C.getEntityOrControlAtCursor() : null;
      dbg('hover: ' + JSON.stringify(cur));
      if (!cur || !cur.serial) return null; // healthbar vrací serial 0
      return targetFromSerial(cur.serial, maxDistance);
    }
    case 'manual':
      return queryTarget();
    case 'mount':
      return targetFromSerial(CONFIG.mount, maxDistance);
    case 'nearinjuredpet':
    case 'nearinjuredpetlos':
      return pickFrom(myPets(maxDistance), isInjured, byDistance);
    case 'mostinjuredpet':
    case 'mostinjuredpetlos':
      return pickFrom(myPets(maxDistance), isInjured, byHits);
    case 'nearinjuredalie':
    case 'nearinjuredalielos':
      return pickFrom(myAllies(maxDistance), isInjured, byDistance);
    case 'mostinjuredalie':
    case 'mostinjuredalielos':
      return pickFrom(myAllies(maxDistance), isInjured, byHits);
    case 'laststatus':
    case 'laststatusenemy':
      sysPrint(`Alias '${alias}' není v ClassicUO podporován`, Hue.orange);
      return null;
    default: {
      const s = parseInt(alias, alias.startsWith('0x') ? 16 : 10);
      return isNaN(s) ? null : targetFromSerial(s, maxDistance);
    }
  }
}

/** Najde první platný cíl ze specifikace (Orion TargetingEx.resolveTraget) */
function resolveTarget(spec: TargetSpec, maxDistance = CONFIG.maxTargetDistance): TargetResult | null {
  if (spec === undefined || spec === null || spec === '') return null;
  if (typeof spec === 'number') return targetFromSerial(spec, maxDistance);
  for (const part of spec.split('|')) {
    const [aliasRaw, distRaw] = part.split(',');
    const alias = aliasRaw.trim().toLowerCase();
    const dist = distRaw && parseInt(distRaw) > 0 ? parseInt(distRaw) : maxDistance;
    const r = resolveAlias(alias, dist);
    if (r) return r;
  }
  return null;
}

/** Počká na zaměřovací kurzor a zaměří cíl */
function applyTarget(tr: TargetResult | null, timeoutMs = CONFIG.targetTimeoutMs): boolean {
  if (!tr) return false;
  if (tr.serial) return target.waitTargetEntity(tr.serial, timeoutMs);
  if (tr.tile) {
    if (!target.wait(timeoutMs)) return false;
    target.terrain(tr.tile.x, tr.tile.y, tr.tile.z);
    return true;
  }
  return false;
}

/** Zruší otevřený kurzor (Orion CancelTarget) */
function cancelOpenTarget() {
  if (target.open) target.cancel();
}
