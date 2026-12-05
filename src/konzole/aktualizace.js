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
//  Ukládání: klient ukládá script sám při každé změně textu v editoru.
// =============================================================================
await (async () => {
  const KNIHOVNA = "__KNIHOVNA__";
  const ZNACKA = "__ZNACKA__";
  const VERZE = "__VERZE__";

  const cekej = ms => new Promise(r => setTimeout(r, ms));
  if (!window.monaco || !monaco.editor.getEditors().length) return 'Nejdřív otevři ve hře okno Scripting.';
  const ed = monaco.editor.getEditors()[0];
  const nazev = m => decodeURIComponent(m.uri.path).replace(/^\//, '').replace(/\.ts$/, '');
  const polozka = n => [...document.querySelectorAll('a.mantine-NavLink-root')].find(a => a.title === n);
  const klik = e => {
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
      e.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window }));
    }
  };
  // Přepne editor na script (kliknutím v seznamu, jako by klikl hráč)
  const prepni = async m => {
    const p = polozka(nazev(m));
    if (!p) return false;
    klik(p);
    for (let i = 0; i < 30 && ed.getModel() !== m; i++) await cekej(100);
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
  const hotovo = [], aktualni = [], chyby = [];
  for (const m of scripty) {
    const r1 = m.getLineContent(1);
    if (!r1.startsWith(ZNACKA)) continue;
    const n = nazev(m);
    if (r1 === KNIHOVNA) { aktualni.push(n); continue; }
    if (!(await prepni(m))) { chyby.push(n + ' (nepřepnulo se)'); continue; }
    ed.executeEdits('aktualizace-knihovny', [{ range: new monaco.Range(1, 1, 1, m.getLineMaxColumn(1)), text: KNIHOVNA }]);
    await cekej(500);
    (m.getLineContent(1) === KNIHOVNA ? hotovo : chyby).push(n);
  }
  if (puvodni && ed.getModel() !== puvodni) await prepni(puvodni);
  await cekej(1000);

  return [
    `Knihovna verze ${VERZE}`,
    `aktualizováno ${hotovo.length}: ${hotovo.join(', ') || '-'}`,
    `už aktuální ${aktualni.length}: ${aktualni.join(', ') || '-'}`,
    `chyby ${chyby.length}: ${chyby.join(', ') || '-'}`,
    `záloha ${scripty.length} scriptů: ${odkaz.download}`,
  ].join(' | ');
})()
