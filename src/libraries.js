// Every library, in the tables' order. `library.js` says how to measure it; `adapter.js` loads it.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { bundle } from './build.js';
import { adapterUrl, libraryDir } from './paths.js';
import { libraryIds } from './versions.js';

/** Loads the library's production build: after `setup()`. */
export const loadAdapter = async (id) => import(adapterUrl(id));

export const libraries = Object.fromEntries(
  await Promise.all(
    libraryIds.map(async (id) => [id, await import(`../libraries/${id}/library.js`)]),
  ),
);

/** Every compile step, then every build; also vitest's globalSetup. */
export async function setup() {
  await Promise.all(
    libraryIds.map(async (id) => {
      const library = libraries[id];
      const dir = join(libraryDir(id), '.tmp');
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      await library.setup(dir);
      writeFileSync(join(dir, 'runtime.js'), library.runtime.entry);
      await bundle(id, {
        input: { adapter: 'adapter.js' },
        plugins: library.plugins,
        define: library.define,
        dir: '.tmp/build',
      });
    }),
  );
}
