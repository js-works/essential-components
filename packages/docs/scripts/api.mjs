// The API data of the packages for the site, into `.generated/`: TypeDoc's JSON of every package with a
// `typedoc.json` (`api/<package>.json`; TypeDoc from `tools/typedoc/`, with its own TypeScript 6, see `AGENTS.md`),
// and the Custom Elements Manifest of every package with a `custom-elements-manifest.config.mjs` (the analyzer writes
// it into the package's own `.generated/`, where its `package.json`'s `customElements` points; copied to
// `cem/<package>/custom-elements.json`).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { home, packages } from './packages.mjs';

const tool = join(home, 'tools/typedoc');
const out = join(home, '.generated');
const cem = join(home, 'node_modules/.bin/cem');

execFileSync('npm', ['install', '--prefix', tool, '--silent'], { stdio: 'inherit' });
mkdirSync(join(out, 'api'), { recursive: true });

for (const { name, dir } of packages()) {
  if (existsSync(join(dir, 'typedoc.json'))) {
    execFileSync(join(tool, 'node_modules/.bin/typedoc'), [
      '--json',
      join(out, 'api', `${name}.json`),
      '--logLevel',
      'Warn',
    ], {
      cwd: dir,
      stdio: 'inherit',
    });
  }

  if (existsSync(join(dir, 'custom-elements-manifest.config.mjs'))) {
    // `--outdir` is relative to the package (an absolute one too).
    execFileSync(cem, ['analyze', '--outdir', '.generated'], { cwd: dir, stdio: 'inherit' });
    mkdirSync(join(out, 'cem', name), { recursive: true });
    copyFileSync(join(dir, '.generated/custom-elements.json'), join(out, 'cem', name, 'custom-elements.json'));
  }
}
