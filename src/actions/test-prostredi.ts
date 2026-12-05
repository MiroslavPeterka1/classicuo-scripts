// Test: co je dostupné v prostředí scriptu (načtení knihovny odjinud, komunikace mezi scripty).
// Nic nesesílá, jen vypíše do logu. Pošli celý výstup.
const g: any = globalThis as any;
const jmena = ['importScripts', 'XMLHttpRequest', 'fetch', 'WebSocket', 'BroadcastChannel', 'MessageChannel',
  'postMessage', 'eval', 'Function', 'SharedArrayBuffer', 'Atomics', 'indexedDB', 'caches', 'localStorage',
  'sessionStorage', 'navigator', 'location', 'self', 'window', 'document', 'require', 'module', 'Promise',
  'queueMicrotask', 'setTimeout'];
for (const n of jmena) {
  let t: string;
  try { t = typeof g[n]; } catch (e) { t = 'chyba: ' + e; }
  log(n + ': ' + t);
}
try { log('new Function(): ' + new Function('return 1 + 1')()); } catch (e) { log('new Function() chyba: ' + e); }
try { const ev = g.eval; log('eval(): ' + ev('2 + 2')); } catch (e) { log('eval() chyba: ' + e); }
try { log('origin: ' + String(g.location && g.location.origin)); } catch (e) { log('origin chyba: ' + e); }
try { log('globalThis: ' + Object.getOwnPropertyNames(g).join(', ')); } catch (e) { log('globalThis chyba: ' + e); }
log('client.processMacro: ' + typeof C.processMacro + ', client.executeCommand: ' + typeof C.executeCommand);
