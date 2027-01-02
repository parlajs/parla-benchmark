import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

import type { ResolvedId } from 'rolldown';

import { catalogs, params } from '../../src/fixtures.js';
import type { Library } from '../../src/libraries.ts';
import { named } from '../../src/versions.ts';

const args = {
  '': '{}',
  name: '{ readonly name: string }',
  count: '{ readonly count: number | bigint }',
};

export const library: Library = {
  // https://formatjs.github.io/docs/guides/advanced-usage
  setup(dir) {
    const source = path.join(dir, 'source.json');
    writeFileSync(source, JSON.stringify(catalogs.icu));
    execFileSync(
      path.join(import.meta.dirname, 'node_modules/.bin/formatjs'),
      ['compile', source, '--format', 'simple', '--ast', '--out-file', path.join(dir, 'en.json')],
      { stdio: 'inherit' },
    );
  },
  /** The documented alias for precompiled messages. */
  plugins: [
    {
      name: 'no-parser',
      resolveId: {
        filter: { id: /^@formatjs\/icu-messageformat-parser$/ },
        async handler(id, importer): Promise<ResolvedId | null> {
          return this.resolve(`${id}/no-parser.js`, importer);
        },
      },
    },
  ],
  runtime: {
    label: `${named('react-intl')} (without the ICU parser)`,
    entry: `export { createIntl, createIntlCache, IntlProvider, RawIntlProvider, useIntl, FormattedMessage } from 'react-intl';`,
  },
  chunk: {
    label: `${named('react-intl')} JSON (precompiled ASTs)`,
    file: './.tmp/en.json',
  },
  types: ({ calls }) => ({
    'usage.ts': `import { createIntl } from 'react-intl';

declare global {
  namespace FormatjsIntl {
    interface MessageArguments {
${Object.entries(params)
  .map(([key, param]) => `      ${key}: ${args[param]};`)
  .join('\n')}
    }
    interface Message {
      ids: keyof MessageArguments;
    }
  }
}
const intl = createIntl({ locale: 'en' });
${calls((key, values) => `intl.formatMessage({ id: '${key}' }${values && `, ${values}`})`)}`,
  }),
};
