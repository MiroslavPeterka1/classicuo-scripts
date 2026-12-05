// Kontrola typů: každý dist/*.ts zvlášť se stubem types/classicuo-env.d.ts
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
let failed = 0;
for (const f of readdirSync('dist').filter(f => f.endsWith('.ts'))) {
  try {
    execFileSync('npx', ['tsc', '--noEmit', '--strict', '--target', 'es2020', '--lib', 'es2020',
      'types/classicuo-env.d.ts', 'dist/' + f], { stdio: 'inherit' });
    console.log('OK  ' + f);
  } catch { failed++; console.log('ERR ' + f); }
}
process.exit(failed ? 1 : 0);
