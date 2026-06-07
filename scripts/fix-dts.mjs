// Strip side-effect CSS imports (e.g. `import './styles/index.css';`) from the
// emitted declaration files. The CSS import exists only so Vite bundles the
// stylesheet; in a .d.ts it would resolve to a non-existent file and break
// downstream `tsc` (TS2307). Consumers import the CSS explicitly:
//   import 'tulih-editor/style.css';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../dist/types', import.meta.url).pathname;
const CSS_IMPORT = /^\s*import\s+['"][^'"]+\.css['"];?\s*$/gm;

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else if (full.endsWith('.d.ts')) {
      const src = readFileSync(full, 'utf8');
      const out = src.replace(CSS_IMPORT, '');
      if (out !== src) writeFileSync(full, out);
    }
  }
}

walk(ROOT);
console.log('fix-dts: stripped CSS imports from declarations');
