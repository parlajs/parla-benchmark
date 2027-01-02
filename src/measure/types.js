// tsc time and memory on 200 typed calls per library.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { params } from '../fixtures.js';
import { libraries } from '../libraries.js';
import { libraryDir, root, tmp } from '../paths.js';
import { named } from '../versions.js';

import { medians } from './samples.js';

const tsc = join(root, 'node_modules/.bin/tsc');

export const typescript = () =>
  execFileSync(tsc, ['--version'], { encoding: 'utf8' }).trim().replace('Version', 'TypeScript');

const args = { '': '', name: "{ name: 'Ada' }", count: '{ count: 3 }' };
const calls = (call) =>
  `export const out: string[] = [\n${Object.entries(params)
    .map(([key, param]) => `  ${call(key, args[param])},`)
    .join('\n')}\n];\n`;
const object = (catalog, suffix = '') =>
  `export default ${JSON.stringify(catalog, null, 2)}${suffix};\n`;

// Each library typed its documented way, where its own packages resolve.
const projects = () => [
  {
    id: 'baseline',
    label: 'baseline (200 string literals)',
    dir: join(tmp, 'types'),
    files: { 'usage.ts': calls((key) => `'${key}'`) },
  },
  ...Object.entries(libraries).flatMap(([id, { types, variants = {} }]) => [
    {
      id,
      label: named(id),
      dir: join(libraryDir(id), '.tmp/types'),
      files: types({ calls, object }),
    },
    ...Object.entries(variants).map(([name, variant]) => ({
      id: `${id} ${name}`,
      label: `${named(id)}, ${name} API`,
      dir: join(libraryDir(id), `.tmp/types-${name}`),
      files: variant({ calls, object }),
    })),
  ]),
];

const tsconfig = {
  compilerOptions: {
    strict: true,
    noEmit: true,
    target: 'es2022',
    module: 'esnext',
    moduleResolution: 'bundler',
    lib: ['es2022', 'dom'],
    types: [],
    skipLibCheck: true,
  },
  files: ['usage.ts'],
};

const diagnostics = (dir) => {
  // Throws on a type error.
  const out = execFileSync(tsc, ['-p', dir, '--extendedDiagnostics'], { encoding: 'utf8' });
  const field = (name) =>
    Number(new RegExp(`${name}:\\s+(?<value>[\\d.]+)`).exec(out).groups.value);
  return {
    check: field('Check time') * 1000,
    total: field('Total time') * 1000,
    memory: field('Memory used') / 1024,
    types: field('Types'),
    instantiations: field('Instantiations'),
  };
};

export const measureTypes = (runs) =>
  projects().map(({ id, label, dir, files }) => {
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify(tsconfig));
    for (const [file, contents] of Object.entries(files)) {
      writeFileSync(join(dir, file), contents);
    }
    return { id, label, ...medians(Array.from({ length: runs }, () => diagnostics(dir))) };
  });
