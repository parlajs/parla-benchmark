import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { catalogs } from '../../src/fixtures.js';
import type { Library, Project } from '../../src/libraries.ts';
import { named, version } from '../../src/versions.ts';

/** Also i18next-icu's, which i18next types. */
export const typed =
  (catalog: object, options: string, call: (key: string) => string): Project =>
  ({ calls, object }) => ({
    // `as const` lets i18next infer params.
    'resources.ts': object(catalog, ' as const'),
    'usage.ts': `import i18next from 'i18next';
import type resources from './resources.js';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof resources };
    keySeparator: false;
    nsSeparator: false;
    ${options}
  }
}
${calls((key, params) => `i18next.t(${call(key)}${params && `, ${params}`})`)}`,
  });

export const library: Library = {
  setup(dir) {
    writeFileSync(path.join(dir, 'en.json'), JSON.stringify(catalogs.i18next));
  },
  runtime: {
    label: `i18next ${version('i18next', 'i18next')} + react-i18next ${version('i18next', 'react-i18next')}`,
    entry: `import i18next from 'i18next'; export { i18next }; export { initReactI18next, useTranslation, I18nextProvider } from 'react-i18next';`,
  },
  chunk: {
    label: `${named('i18next')} JSON (\`{{var}}\`, \`_one\`/\`_other\` plurals)`,
    file: './.tmp/en.json',
  },
  types: typed(catalogs.i18next, '', (key) => `'${key}'`),
  // 'optimize' takes exact keys, which a plural's `_one` and `_other` are not.
  variants: {
    selector: typed(catalogs.i18next, 'enableSelector: true;', (key) => `($) => $.${key}`),
  },
};
