// The packages next to the site (`docs.config.mjs`'s `packages`): every folder `<packages>/<kind>/<name>` with a
// `package.json`, this site's own folder left out.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import config from '../docs.config.mjs';

export { home, packages, packagesDir };

/** This site's folder. */
const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The folder of the packages. */
const packagesDir = resolve(home, config.packages);

const folders = (dir) => readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory());

/** `{ kind, name, dir }` of every package, by kind and name. */
function packages() {
  return folders(packagesDir)
    .filter((kind) => join(packagesDir, kind) !== home)
    .sort()
    .flatMap((kind) =>
      folders(join(packagesDir, kind))
        .sort()
        .map((name) => ({ kind, name, dir: join(packagesDir, kind, name) }))
        .filter((pkg) => pkg.dir !== home && existsSync(join(pkg.dir, 'package.json')))
    );
}
