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
//  Proto se každý script přepne kliknutím v seznamu (vždy přes jiný script)
//  a změna se ověří přímo ve stavu aplikace.
// =============================================================================
await (async () => {
  const KNIHOVNA = "__KNIHOVNA__";
  const ZNACKA = "__ZNACKA__";
  const VERZE = "__VERZE__";

  const cekej = ms => new Promise(r => setTimeout(r, ms));
  if (!window.monaco || !monaco.editor.getEditors().length) return 'Nejdřív otevři ve hře okno Scripting.';
  const ed = monaco.editor.getEditors()[0];
  const nazev = m => decodeURIComponent(m.uri.path).replace(/^\//, '').replace(/\.ts$/, '');
  const polozky = () => [...document.querySelectorAll('a.mantine-NavLink-root')];
  const polozka = n => polozky().find(a => a.title === n);
  const klik = e => {
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      e.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window }));
    }
  };

  // Stav aplikace: mapa scriptů { [název]: { name, type, code } } z getterů komponenty Scripting
  const scriptyVeStavu = (() => {
    let el = document.querySelector('.monaco-editor');
    while (el && !Object.keys(el).some(k => k.startsWith('__reactFiber'))) el = el.parentElement;
    let f = el && el[Object.keys(el).find(k => k.startsWith('__reactFiber'))];
    while (f && !(f.type && f.type.name === 'Scripting')) f = f.return;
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
  const stavDostupny = !!scriptyVeStavu();
  const prvniRadekVeStavu = n => { const s = scriptyVeStavu(); return s && s[n] ? String(s[n].code).split('\n')[0] : undefined; };

  // Přepne editor na script kliknutím v seznamu. Aktivní script se přepne přes jiný
  // (změna aktivního scriptu bez přepnutí se dřív neuložila).
  const prepni = async m => {
    const p = polozka(nazev(m));
    if (!p) return false;
    if (ed.getModel() === m) {
      const jina = polozky().find(a => a.title !== nazev(m));
      if (jina) {
        klik(jina);
        for (let i = 0; i < 30 && ed.getModel() === m; i++) await cekej(100);
      }
    }
    klik(p);
    for (let i = 0; i < 30 && ed.getModel() !== m; i++) await cekej(100);
    await cekej(300); // ať aplikace dokončí přepnutí
    return ed.getModel() === m;
  };

  const scripty = monaco.editor.getModels().filter(m => m.uri.scheme === 'file' && polozka(nazev(m)));

  // 1) Záloha všech scriptů
  const zaloha = {};
  for (const m of scripty) zaloha[nazev(m)] = m.getValue();
  const odkaz = document.createElement('a');
  odkaz.href = URL.createObjectURL(new Blob([JSON.stringify(zaloha, null, 2)], { type: 'application/json' }));
  odkaz.download = 'classicuo-scripty-zaloha-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
  odkaz.click();

  // 2) Výměna 1. řádku ve scriptech s knihovnou
  const puvodni = ed.getModel();
  const hotovo = [], neovereno = [], aktualni = [], chyby = [];
  for (const m of scripty) {
    const r1 = m.getLineContent(1);
    if (!r1.startsWith(ZNACKA)) continue;
    const n = nazev(m);
    if (r1 === KNIHOVNA && (!stavDostupny || prvniRadekVeStavu(n) === KNIHOVNA)) { aktualni.push(n); continue; }
    if (!(await prepni(m))) { chyby.push(n + ' (nepřepnulo se)'); continue; }
    ed.executeEdits('aktualizace-knihovny', [{ range: new monaco.Range(1, 1, 1, m.getLineMaxColumn(1)), text: KNIHOVNA }]);
    if (!stavDostupny) {
      await cekej(500);
      (m.getLineContent(1) === KNIHOVNA ? neovereno : chyby).push(n);
      continue;
    }
    let ok = false;
    for (let i = 0; i < 30 && !ok; i++) { await cekej(100); ok = prvniRadekVeStavu(n) === KNIHOVNA; }
    if (ok) hotovo.push(n);
    else chyby.push(n + ' (v editoru ano, ve stavu aplikace ne)');
  }
  if (puvodni && ed.getModel() !== puvodni) await prepni(puvodni);
  await cekej(1000);

  return [
    `Knihovna verze ${VERZE}`,
    `aktualizováno ${hotovo.length}: ${hotovo.join(', ') || '-'}`,
    ...(stavDostupny ? [] : [`stav aplikace nenalezen, změněno jen v editoru ${neovereno.length}: ${neovereno.join(', ') || '-'}`]),
    `už aktuální ${aktualni.length}: ${aktualni.join(', ') || '-'}`,
    `chyby ${chyby.length}: ${chyby.join(', ') || '-'}`,
    `záloha ${scripty.length} scriptů: ${odkaz.download}`,
  ].join(' | ');
})()
