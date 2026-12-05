// Vypíše, kam by mířily jednotlivé aliasy (nic nesesílá)
CONFIG.debug = true;
for (const a of ['self', 'selfinjured', 'lastattack', 'lasttarget', 'hover', 'mount', 'nearinjuredpet', 'mostinjuredalie']) {
  const r = resolveTarget(a);
  log(a + ': ' + (r ? (r.serial ? hex(r.serial) + ' ' + (findObj(r.serial)?.name || '') : `tile ${r.x},${r.y}`) : '-'));
}
log('kouzla: Magic Arrow=' + spellId('Magic Arrow') + ', Summ. Creature=' + spellId('Summ. Creature'));
log('magery: ' + skillValue(Skills.Magery) + ', povolání: ' + determineCharacter());
log('KVF svitků: ' + countItems({ graphic: 0x1f5f }));
log('manual – klikni na cíl:');
const q = queryTarget();
log('manual: ' + JSON.stringify(q));
