// Production builds: what `size.ts` weighs, and what the tests, the bench and `memory.ts` run.
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { rolldown } from 'rolldown';
import type { OutputOptions, Plugin } from 'rolldown';

import { libraryDir } from './paths.js';
import type { LibraryId } from './versions.ts';

// Dropped where unused: react-intl's core needs none of it.
const react: Plugin = {
  name: 'react',
  resolveId: {
    filter: { id: /^react(?:-dom)?(?:\/|$)/ },
    handler: (id) => ({ id, external: true, moduleSideEffects: false }),
  },
};

// As Vite emits JSON over 10 kB.
const json: Plugin = {
  name: 'json-parse',
  load: {
    filter: { id: /\.json$/ },
    handler(id) {
      const data = JSON.stringify(JSON.parse(readFileSync(id, 'utf8')));
      return { code: `export default JSON.parse(${JSON.stringify(data)});`, moduleType: 'js' };
    },
  },
};

interface Bundle<Name extends string> {
  input: Record<Name, string>;
  plugins?: Array<Plugin> | undefined;
  define?: Record<string, string> | undefined;
  dir?: string;
}

/** Bundles `input` (`{ name: path }`) of library `id`, into `dir` or else to `{ name: code }`. */
export async function bundle<Name extends string>(
  id: LibraryId,
  { input, plugins = [], define, dir }: Bundle<Name>,
): Promise<Record<Name, Buffer>> {
  const build = await rolldown({
    cwd: libraryDir(id),
    input,
    plugins: [...plugins, react, json],
    platform: 'browser',
    // Every library for React is a client module.
    onLog(level, log, print) {
      if (log.code !== 'MODULE_LEVEL_DIRECTIVE') {
        print(level, log);
      }
    },
    transform: { define: { 'process.env.NODE_ENV': '"production"', ...define } },
  });
  const options: OutputOptions = { format: 'esm', minify: true };
  const { output } = dir
    ? await build.write({ ...options, dir: path.join(libraryDir(id), dir) })
    : await build.generate(options);
  await build.close();
  const code = (name: string): Buffer => {
    const chunk = output.find(({ fileName }) => fileName === `${name}.js`);
    if (chunk?.type !== 'chunk') {
      throw new Error(`${id}: no ${name}.js was built`);
    }
    return Buffer.from(chunk.code);
  };
  return Object.fromEntries(Object.keys(input).map((name) => [name, code(name)])) as Record<
    Name,
    Buffer
  >;
}
