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
//  Proto se každý script přepne kliknutím v seznamu (aktivní přes jiný script)
//  a změna se ověří přímo ve stavu aplikace.
// =============================================================================
await (async () => {
  const KNIHOVNA = "__KNIHOVNA__";
  const ZNACKA = "__ZNACKA__";
  const VERZE = "__VERZE__";

  const cekej = ms => new Promise(r => setTimeout(r, ms));
  if (!window.monaco || !monaco.editor.getEditors().length) return 'Nejdřív otevři ve hře okno Scripting.';
  const ed = monaco.editor.getEditors()[0];
  const nazev = m => (m ? decodeURIComponent(m.uri.path).replace(/^\//, '').replace(/\.ts$/, '') : '-');
  const aktivni = () => nazev(ed.getModel());
  // Položky seznamu hledat vždy znovu: po přepnutí je React může překreslit
  const polozky = () => [...document.querySelectorAll('a.mantine-NavLink-root')];
  const polozka = n => polozky().find(a => a.title === n);
  const klik = e => {
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      e.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window }));
    }
  };

  // React komponenty okna Scripting (stav aplikace, ladění)
  const komponenta = jmeno => {
    let el = document.querySelector('.monaco-editor');
    while (el && !Object.keys(el).some(k => k.startsWith('__reactFiber'))) el = el.parentElement;
    let f = el && el[Object.keys(el).find(k => k.startsWith('__reactFiber'))];
    while (f && !(f.type && typeof f.type !== 'string' && (f.type.displayName || f.type.name) === jmeno)) f = f.return;
    return f || null;
  };
  // Stav aplikace: mapa scriptů { [název]: { name, type, code } } z getterů komponenty Scripting
  const scriptyVeStavu = (() => {
    const f = komponenta('Scripting');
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
  const stav0 = scriptyVeStavu();
  const prvniRadekVeStavu = n => { const s = scriptyVeStavu(); return s && s[n] ? String(s[n].code).split('\n')[0] : undefined; };

  // Přepne editor na script kliknutím v seznamu. Aktivní script se přepne přes jiný
  // (změna aktivního scriptu bez přepnutí se dřív neuložila).
  const prepni = async n => {
    if (aktivni() === n) {
      const jina = polozky().find(a => a.title !== n);
      if (jina) {
        klik(jina);
        for (let i = 0; i < 30 && aktivni() === n; i++) await cekej(100);
        await cekej(300);
      }
    }
    const p = polozka(n);
    if (!p) return false;
    klik(p);
    for (let i = 0; i < 30 && aktivni() !== n; i++) await cekej(100);
    await cekej(300); // ať aplikace dokončí přepnutí
    return aktivni() === n;
  };

  // Všechny scripty: ze stavu aplikace (úplné), jinak z modelů editoru
  const vsechny = {};
  if (stav0) for (const [n, s] of Object.entries(stav0)) vsechny[n] = String(s.code ?? '');
  else for (const m of monaco.editor.getModels()) if (m.uri.scheme === 'file' && polozka(nazev(m))) vsechny[nazev(m)] = m.getValue();

  // 1) Záloha všech scriptů
  const odkaz = document.createElement('a');
  odkaz.href = URL.createObjectURL(new Blob([JSON.stringify(vsechny, null, 2)], { type: 'application/json' }));
  odkaz.download = 'classicuo-scripty-zaloha-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
  odkaz.click();

  // 2) Výměna 1. řádku ve scriptech s knihovnou
  const puvodni = aktivni();
  const hotovo = [], neovereno = [], aktualni = [], chyby = [];
  let stavSeNezmenil = false;
  for (const [n, kod] of Object.entries(vsechny)) {
    const r1 = kod.split('\n')[0];
    if (!r1.startsWith(ZNACKA)) continue;
    if (r1 === KNIHOVNA) { aktualni.push(n); continue; }
    if (!(await prepni(n))) { chyby.push(`${n} (nepřepnulo se, v editoru je ${aktivni()})`); continue; }
    const m = ed.getModel();
    ed.executeEdits('aktualizace-knihovny', [{ range: new monaco.Range(1, 1, 1, m.getLineMaxColumn(1)), text: KNIHOVNA }]);
    if (!stav0) {
      await cekej(500);
      (m.getLineContent(1) === KNIHOVNA ? neovereno : chyby).push(n);
      continue;
    }
    let ok = false;
    for (let i = 0; i < 30 && !ok; i++) { await cekej(100); ok = prvniRadekVeStavu(n) === KNIHOVNA; }
    if (ok) hotovo.push(n);
    else {
      stavSeNezmenil = true;
      chyby.push(`${n} (v editoru ${m.getLineContent(1) === KNIHOVNA ? 'ano' : 'ne'}, ve stavu aplikace ne)`);
    }
  }
  if (puvodni !== '-' && aktivni() !== puvodni) await prepni(puvodni);
  await cekej(1000);

  const vysledek = [
    `Knihovna verze ${VERZE}`,
    `aktualizováno ${hotovo.length}: ${hotovo.join(', ') || '-'}`,
    ...(stav0 ? [] : [`stav aplikace nenalezen, změněno jen v editoru ${neovereno.length}: ${neovereno.join(', ') || '-'}`]),
    `už aktuální ${aktualni.length}: ${aktualni.join(', ') || '-'}`,
    `chyby ${chyby.length}: ${chyby.join(', ') || '-'}`,
    `záloha ${Object.keys(vsechny).length} scriptů: ${odkaz.download}`,
  ];
  if (stavSeNezmenil) {
    // Ladění: jak editor předává změny do stavu (pošli tento text celý)
    const cv = komponenta('CodeView');
    vysledek.push('LADĚNÍ CodeView: ' + (cv ? String(cv.type).replace(/\s+/g, ' ').slice(0, 4000) : 'nenalezen'));
  }
  return vysledek.join(' | ');
})()
