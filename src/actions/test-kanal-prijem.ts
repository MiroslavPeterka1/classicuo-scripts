// Test komunikace mezi scripty přes journal – PŘÍJEMCE.
// 1) Spusť tento script.  2) Do 60 s spusť test-kanal-odeslani.  3) Pošli log obou scriptů.

// Vidí script vlastní výpisy v journalu?
journal.clear();
client.sysMsg('##vlastni-sys');
client.headMsg('##vlastni-head', player.serial);
sleep(300);
log('vlastní sysMsg v journalu: ' + journal.containsText('##vlastni-sys'));
log('vlastní headMsg v journalu: ' + journal.containsText('##vlastni-head'));

// Vidí výpisy jiného scriptu?
journal.clear();
log('Čekám 60 s na test-kanal-odeslani… (' + Date.now() + ')');
const zacatek = Date.now();
const prijato: any = journal.waitForTextAny(['##cizi-sys', '##cizi-head'], undefined, 60000);
log('přijato v ' + Date.now() + ' (po ' + (Date.now() - zacatek) + ' ms)');
log('waitForTextAny vrátil: ' + typeof prijato + ' ' + JSON.stringify(prijato));
sleep(500);
log('cizí sysMsg v journalu: ' + journal.containsText('##cizi-sys'));
log('cizí headMsg v journalu: ' + journal.containsText('##cizi-head'));
