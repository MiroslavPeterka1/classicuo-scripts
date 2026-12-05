// Kontrola po buildu:
//  - dist/knihovna.ts je jeden řádek a projde typovou kontrolou,
//  - každá ukázková akce ze src/actions projde s knihovnou na 1. řádku (jako ve hře),
//  - dist/aktualizace.js je platný JavaScript.
// Typy klienta: stub types/classicuo-env.d.ts
import { readdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const tsc = resolve('node_modules/typescript/bin/tsc');
const stub = resolve('types/classicuo-env.d.ts');
const lib = readFileSync('dist/knihovna.ts', 'utf8');
const tmp = mkdtempSync(join(tmpdir(), 'cuo-check-'));
let failed = 0;

if (lib.trimEnd().includes('\n')) { failed++; console.log('ERR dist/knihovna.ts má víc než jeden řádek'); }

const soubory = [['knihovna.ts', lib]];
for (const f of readdirSync('src/actions').filter(f => f.endsWith('.ts')).sort()) {
  soubory.push([f, lib + readFileSync(join('src/actions', f), 'utf8')]);
}
for (const [nazev, obsah] of soubory) {
  const cesta = join(tmp, nazev);
  writeFileSync(cesta, obsah);
  try {
    execFileSync(process.execPath, [tsc, '--noEmit', '--strict', '--target', 'es2020', '--lib', 'es2020', stub, cesta], { stdio: 'inherit' });
    console.log('OK  ' + nazev);
  } catch { failed++; console.log('ERR ' + nazev); }
}

try {
  execFileSync(process.execPath, ['--check', 'dist/aktualizace.js'], { stdio: 'inherit' });
  console.log('OK  aktualizace.js');
} catch { failed++; console.log('ERR aktualizace.js'); }

rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
