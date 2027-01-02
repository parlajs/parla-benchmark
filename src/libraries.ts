// What each library is measured by: `library.ts` says how to measure it; `adapter.js` loads it.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { Plugin } from 'rolldown';

import { library as i18nextIcu } from '../libraries/i18next-icu/library.ts';
import { library as i18next } from '../libraries/i18next/library.ts';
import { library as lingui } from '../libraries/lingui/library.ts';
import { library as paraglide } from '../libraries/paraglide/library.ts';
import { library as parla } from '../libraries/parla/library.ts';
import { library as reactIntl } from '../libraries/react-intl/library.ts';

import { bundle } from './build.ts';
import { adapterUrl, libraryDir } from './paths.js';
import { libraryIds } from './versions.ts';
import type { LibraryId } from './versions.ts';

/** The files of a project for tsc, `usage.ts` among them. */
export type Project = (write: {
  /** Every message's call, as `call` writes one from its key and params. */
  calls: (call: (key: string, params: string) => string) => string;
  object: (catalog: object, suffix?: string) => string;
}) => Record<string, string>;

/** What a `library.ts` exports. */
export interface Library {
  /** Its compile step, into `dir`. */
  setup: (dir: string) => void | Promise<void>;
  runtime: { label: string; entry: string };
  /** One locale's messages: a file to weigh, or the code itself. */
  chunk: { label: string } & ({ file: string } | { code: () => Promise<Buffer> });
  types: Project;
  /** Other typings, by name: a row each. */
  variants?: Record<string, Project>;
  plugins?: Array<Plugin>;
  define?: Record<string, string>;
}

export interface Params {
  name?: string;
  count?: number;
}
export type Call = (params?: Params) => string | Promise<string>;
export interface Calls {
  plain: Call;
  interpolation: Call;
  plural: Call;
  cold?: Call;
}

/** What an `adapter.js` exports. */
interface Adapter {
  formatter: () => Promise<(key: string, params: Params) => string>;
  calls: () => Promise<Calls>;
}

/** Loads the library's production build: after `setup()`. */
export const loadAdapter = async (id: LibraryId): Promise<Adapter> =>
  (await import(adapterUrl(id))) as Adapter;

/** Every library: tsc asks for what `libraryIds` has and this lacks. */
export const libraries: Record<LibraryId, Library> = {
  parla,
  i18next,
  'i18next-icu': i18nextIcu,
  'react-intl': reactIntl,
  lingui,
  paraglide,
};

/** Every compile step, then every build; also vitest's globalSetup. */
export async function setup(): Promise<void> {
  await Promise.all(
    libraryIds.map(async (id) => {
      const library = libraries[id];
      const dir = path.join(libraryDir(id), '.tmp');
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      await library.setup(dir);
      writeFileSync(path.join(dir, 'runtime.js'), library.runtime.entry);
      await bundle(id, {
        input: { adapter: 'adapter.js' },
        plugins: library.plugins,
        define: library.define,
        dir: '.tmp/build',
      });
    }),
  );
}
