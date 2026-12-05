// Sestaví:
//   dist/knihovna.ts    – všechny src/lib/*.ts (podle názvu) jako JEDEN řádek se značkou a verzí.
//                         Vkládá se jako 1. řádek scriptu v ClassicUO, akce se píše pod něj.
//   dist/aktualizace.js – kód pro konzoli prohlížeče (šablona src/konzole/aktualizace.js):
//                         zazálohuje scripty a v těch s knihovnou na 1. řádku ji nahradí touto verzí.
// Spuštění: node build.mjs   (jednou předem npm install)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import ts from 'typescript';

// Podle tohoto začátku 1. řádku pozná aktualizace scripty s knihovnou. Neměnit.
const ZNACKA = '/* classicuo-scripts knihovna';

const root = new URL('.', import.meta.url).pathname;
const libDir = join(root, 'src', 'lib');
const outDir = join(root, 'dist');

/** TypeScript bez komentářů na jeden řádek. Typy zůstávají (napovídání v editoru klienta). */
function naJedenRadek(src) {
  const sf = ts.createSourceFile('knihovna.ts', src, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TS);
  const chyby = [];
  if (sf.parseDiagnostics && sf.parseDiagnostics.length) chyby.push('syntaktická chyba v src/lib');
  (function projdi(n) {
    const sablona = ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n);
    if (sablona && n.getText(sf).includes('\n')) {
      chyby.push(`víceřádkový template literál (řádek ${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1})`);
    }
    ts.forEachChild(n, projdi);
  })(sf);
  if (chyby.length) throw new Error('Knihovnu nejde dát na jeden řádek: ' + chyby.join(', '));

  const vytisteno = ts.createPrinter({ removeComments: true }).printFile(sf);
  const radek = vytisteno.split('\n').map(l => l.trim()).filter(Boolean).join(' ');

  // Pojistka: jednořádková verze musí mít stejné příkazy jako původní kód
  const kontrola = ts.createSourceFile('kontrola.ts', radek, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TS);
  if ((kontrola.parseDiagnostics && kontrola.parseDiagnostics.length) || kontrola.statements.length !== sf.statements.length) {
    throw new Error('Jednořádková knihovna se liší od zdroje, zkontroluj build.mjs');
  }
  return radek;
}

const lib = readdirSync(libDir).filter(f => f.endsWith('.ts')).sort()
  .map(f => readFileSync(join(libDir, f), 'utf8')).join('\n');
const kod = naJedenRadek(lib);
const verze = createHash('sha1').update(kod).digest('hex').slice(0, 8);
const radekKnihovny = `${ZNACKA} ${verze} – needitovat, aktualizuje se přes dist/aktualizace.js */ ${kod}`;

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

writeFileSync(join(outDir, 'knihovna.ts'), radekKnihovny + '\n');

const sablona = readFileSync(join(root, 'src', 'konzole', 'aktualizace.js'), 'utf8');
const aktualizace = sablona
  .replace('"__KNIHOVNA__"', () => JSON.stringify(radekKnihovny))
  .replace('"__ZNACKA__"', () => JSON.stringify(ZNACKA))
  .replace('"__VERZE__"', () => JSON.stringify(verze));
if (aktualizace.includes('__KNIHOVNA__') || aktualizace.includes('__ZNACKA__') || aktualizace.includes('__VERZE__')) {
  throw new Error('V šabloně src/konzole/aktualizace.js chybí zástupný text');
}
writeFileSync(join(outDir, 'aktualizace.js'), aktualizace);

console.log(`dist/knihovna.ts     verze ${verze}, ${radekKnihovny.length} znaků`);
console.log('dist/aktualizace.js');
