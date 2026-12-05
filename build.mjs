// Sestaví hotové scripty pro ClassicUO Web:
//   src/lib/*.ts (podle názvu) + src/actions/<akce>.ts  ->  dist/<akce>.ts
// Spuštění: node build.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('.', import.meta.url).pathname;
const libDir = join(root, 'src', 'lib');
const actDir = join(root, 'src', 'actions');
const outDir = join(root, 'dist');
mkdirSync(outDir, { recursive: true });

const lib = readdirSync(libDir).filter(f => f.endsWith('.ts')).sort()
  .map(f => readFileSync(join(libDir, f), 'utf8')).join('\n');

for (const f of readdirSync(actDir).filter(f => f.endsWith('.ts')).sort()) {
  const action = readFileSync(join(actDir, f), 'utf8');
  const out = `// ===== ${f} – vygenerováno build.mjs, needitovat ručně =====\n` +
    lib + '\n// ============================== AKCE ==============================\n' + action;
  writeFileSync(join(outDir, f), out);
  console.log('dist/' + f);
}
