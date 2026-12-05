// Test sdíleného kanálu mezi scripty – ODESÍLATEL. Vložit BEZ knihovny.
// Spusť, zatímco běží test-kanal2-prijem.
const k2Marker = worldMap.addMarker({ name: '##test ' + Date.now(), x: player.x, y: player.y });
log('mapa: přidán marker ' + JSON.stringify(k2Marker));
log('ignore: přidáno ' + ignoreList.add(0x7fffff01));
