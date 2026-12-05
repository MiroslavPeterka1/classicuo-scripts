// Test komunikace mezi scripty přes journal – ODESÍLATEL.
// Spusť, zatímco běží test-kanal-prijem.
log('odesílám v ' + Date.now());
client.sysMsg('##cizi-sys ' + Date.now());
client.headMsg('##cizi-head ' + Date.now(), player.serial);
