// The API data of the packages for the site: TypeDoc's JSON of every package with a `typedoc.json`, into
// `.generated/api/<package>.json` (TypeDoc from `tools/typedoc/`, with its own TypeScript 6; see the root's
// `CLAUDE.md`), and the Custom Elements Manifest of every package with a `custom-elements-manifest.config.mjs`, into
// `.generated/cem/<package>/custom-elements.json` (the analyzer of this project).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tool = join(root, 'tools/typedoc');
const out = join(root, 'docs-site/.generated/api');
const cem = join(root, 'docs-site/node_modules/.bin/cem');

execFileSync('npm', ['install', '--prefix', tool, '--silent'], { stdio: 'inherit' });
mkdirSync(out, { recursive: true });

for (const kind of readdirSync(join(root, 'packages'))) {
  for (const name of readdirSync(join(root, 'packages', kind))) {
    const dir = join(root, 'packages', kind, name);

    if (existsSync(join(dir, 'typedoc.json'))) {
      execFileSync(
        join(tool, 'node_modules/.bin/typedoc'),
        ['--json', join(out, `${name}.json`), '--logLevel', 'Warn'],
        {
          cwd: dir,
          stdio: 'inherit',
        },
      );
    }

    if (existsSync(join(dir, 'custom-elements-manifest.config.mjs'))) {
      // `--outdir` is relative to the package (an absolute one too).
      execFileSync(cem, ['analyze', '--outdir', relative(dir, join(root, 'docs-site/.generated/cem', name))], {
        cwd: dir,
        stdio: 'inherit',
      });
    }
  }
}
