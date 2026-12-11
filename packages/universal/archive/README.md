# @local/archive

A ZIP, a TAR (also gzipped) or a gzipped file, made in the browser without dependencies.

```ts
import { createGzip, createTar, createZip } from '@local/archive';

const zip = await createZip([{ name: 'notes/readme.txt', data: 'Hello' }]);
const tgz = await createTar([{ name: 'notes/readme.txt', data: 'Hello' }], { gzip: true });
const gz = await createGzip('Hello');
```

It needs `CompressionStream`: the latest Chrome, Edge, Firefox or Safari, or Node.

The documentation (guide, a live example, API): https://js-works.github.io/essential-components/docs/universal/archive/,
its source in `docs/` of this package.
