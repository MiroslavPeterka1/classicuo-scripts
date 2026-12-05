// Test sdíleného kanálu mezi scripty – PŘÍJEMCE. Vložit BEZ knihovny (šetří místo).
// 1) Spusť tento script.  2) Do 60 s spusť test-kanal2-odeslani.  3) Pošli log obou scriptů.
// Zkouší dva kanály: značky na mapě (worldMap.markers) a ignore list (ignoreList.values).
const K2_PRIKAZ = 0x7fffff00; // serialy 0x7FFFFF00–0x7FFFFFFF = povely
const k2Start = Date.now();
log('markerů na mapě: ' + worldMap.markers.length + ', v ignore listu: ' + ignoreList.values.length);
log('Čekám 60 s na test-kanal2-odeslani…');
let k2Marker = false;
let k2Ignore = false;
while (Date.now() - k2Start < 60000 && !(k2Marker && k2Ignore)) {
  if (!k2Marker) {
    for (const m of worldMap.markers) {
      if (String(m.name).startsWith('##')) {
        const poslano = parseInt(String(m.name).split(' ')[1]);
        log('MAPA: přijato "' + m.name + '" po ' + (Date.now() - poslano) + ' ms, marker: ' + JSON.stringify(m));
        log('MAPA: odebráno: ' + worldMap.removeMarker(m.name));
        k2Marker = true;
      }
    }
  }
  if (!k2Ignore) {
    for (const s of ignoreList.values) {
      if (s >= K2_PRIKAZ) {
        log('IGNORE: přijato 0x' + s.toString(16) + ', odebráno: ' + ignoreList.remove(s));
        k2Ignore = true;
      }
    }
  }
  sleep(100);
}
log('konec: mapa ' + k2Marker + ', ignore ' + k2Ignore + ' | markerů teď: ' + worldMap.markers.length + ', v ignore listu: ' + ignoreList.values.length);
