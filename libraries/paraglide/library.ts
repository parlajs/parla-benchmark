import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { bundle } from '../../src/build.ts';
import { catalogs } from '../../src/fixtures.js';
import type { Library } from '../../src/libraries.ts';
import { named } from '../../src/versions.ts';

// What Paraglide's own per-locale build passes, and defines per locale.
const staticLocale = '/** @type {any} */ (globalThis).__PARAGLIDE_STATIC_LOCALE__';

const define = { 'globalThis.__PARAGLIDE_STATIC_LOCALE__': '"en"' };

export const library: Library = {
  async setup(dir) {
    const { compile } = await import('@inlang/paraglide-js');
    mkdirSync(path.join(dir, 'project.inlang'));
    mkdirSync(path.join(dir, 'messages'));
    writeFileSync(path.join(dir, 'messages/en.json'), JSON.stringify(catalogs.paraglide));
    writeFileSync(
      path.join(dir, 'project.inlang/settings.json'),
      JSON.stringify({
        baseLocale: 'en',
        locales: ['en'],
        // Local, never a CDN.
        modules: [createRequire(import.meta.url).resolve('@inlang/plugin-message-format')],
        'plugin.inlang.messageFormat': { pathPattern: './messages/{locale}.json' },
      }),
    );
    await compile({
      project: path.join(dir, 'project.inlang'),
      outdir: path.join(dir, 'out'),
      isServer: 'false',
      isDevelopment: 'false',
      experimentalStaticLocale: staticLocale,
      // For the types project.
      emitTsDeclarations: true,
      emitGitIgnore: false,
      emitPrettierIgnore: false,
      emitReadme: false,
    });
    // Names each message without keeping its key, as an app's calls do.
    writeFileSync(
      path.join(dir, 'app.js'),
      `import { m } from './out/messages.js';\nexport default [${Object.keys(catalogs.paraglide)
        .map((key) => `m.${key}`)
        .join(', ')}];\n`,
    );
  },
  define,
  runtime: {
    label: `${named('paraglide')} (generated runtime, no React binding)`,
    entry: `export { getLocale, setLocale, locales } from './out/runtime.js'; export { plural } from './out/registry.js';`,
  },
  chunk: {
    label: `${named('paraglide')} message functions (minified JS, one locale's build)`,
    // Bundled with the runtime, which then is in a chunk of its own.
    code: async () => {
      const { app } = await bundle('paraglide', {
        input: { app: './.tmp/app.js', runtime: './.tmp/runtime.js' },
        define,
      });
      return app;
    },
  },
  types: ({ calls }) => ({
    'usage.ts': `import { m } from '../out/messages.js';
${calls((key, params) => `m.${key}(${params})`)}`,
  }),
};
