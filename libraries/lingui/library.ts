import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { catalogs } from '../../src/fixtures.js';
import type { Library } from '../../src/libraries.ts';
import { named, version } from '../../src/versions.ts';

export const library: Library = {
  /** Writes what `lingui compile` writes. */
  async setup(dir) {
    const { createCompiledCatalog } = await import('@lingui/cli/api');
    const { source, errors } = createCompiledCatalog('en', catalogs.icu, {
      namespace: 'es',
      strict: true,
    });
    if (errors.length > 0) {
      throw new Error(`lingui: ${errors.map((error) => error.id).join(', ')}`);
    }
    writeFileSync(path.join(dir, 'en.js'), source);
  },
  runtime: {
    label: ['@lingui/core', '@lingui/react']
      .map((pkg) => `${pkg} ${version('lingui', pkg)}`)
      .join(' + '),
    entry: `export { i18n, setupI18n } from '@lingui/core'; export { I18nProvider, useLingui, Trans } from '@lingui/react';`,
  },
  chunk: {
    label: `${named('lingui')} compiled catalog (minified JS)`,
    file: './.tmp/en.js',
  },
  types: ({ calls, object }) => ({
    'messages.ts': object(catalogs.icu),
    'usage.ts': `import { setupI18n } from '@lingui/core';
import type messages from './messages.js';

declare module '@lingui/core' {
  interface Register {
    messageIds: keyof typeof messages;
  }
}
const i18n = setupI18n();
${calls((key, params) => `i18n._('${key}'${params && `, ${params}`})`)}`,
  }),
};
