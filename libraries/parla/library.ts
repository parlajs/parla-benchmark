import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { catalogs } from '../../src/fixtures.js';
import type { Library } from '../../src/libraries.ts';
import { named, version } from '../../src/versions.ts';

export const library: Library = {
  async setup(dir) {
    const { build } = await import('@parlajs/compiler');
    mkdirSync(path.join(dir, 'locales/en'), { recursive: true });
    writeFileSync(path.join(dir, 'locales/en/app.json'), JSON.stringify(catalogs.icu));
    writeFileSync(
      path.join(dir, 'parla.config.ts'),
      `import { icu } from '@parlajs/format-icu';\nexport default { locales: ['en'], namespaces: { app: { format: icu, path: 'locales/{locale}/app.json' } } };\n`,
    );
    const { diagnostics } = await build({ cwd: dir });
    // A build with errors leaves messages out, and a smaller chunk would be measured.
    const errors = diagnostics.filter((diagnostic) => diagnostic.level === 'error');
    if (errors.length > 0) {
      throw new Error(
        `parla build: ${errors.map((error) => `${error.code} ${error.message}`).join('; ')}`,
      );
    }
  },
  runtime: {
    label: `@parlajs/react ${version('parla', '@parlajs/react')}, includes core`,
    entry: `export { createParla, ParlaProvider, useParla, useLocale } from '@parlajs/react';`,
  },
  chunk: {
    label: `${named('parla')} compiled chunk (minified JS)`,
    file: './.tmp/src/parla/messages/en/app.js',
  },
  types: ({ calls }) => ({
    'usage.ts': `import { createParla } from '@parlajs/core';
import { catalog } from '../src/parla/catalog.js';
import { app } from '../src/parla/namespaces/app.js';

const { app: t } = await createParla({ catalog }).load([app]);
${calls((key, params) => `t.${key}(${params})`)}`,
  }),
};
