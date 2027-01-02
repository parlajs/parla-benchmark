// Installed versions, so every result names what it measured.
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { libraryDir, root } from './paths.js';

/** In the tables' order. */
export const libraryIds = [
  'parla',
  'i18next',
  'i18next-icu',
  'react-intl',
  'lingui',
  'paraglide',
] as const;
export type LibraryId = (typeof libraryIds)[number];

interface Manifest {
  version: string;
  benchmark: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}
const manifestOf = (dir: string): Manifest =>
  JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as Manifest;
// A pack carries the last published version: the commit tells it apart. `packs.ts` adds the overrides.
const packed = readFileSync(path.join(root, 'pnpm-workspace.yaml'), 'utf8').includes(
  '\noverrides:',
);
const hash = packed ? readFileSync(path.join(root, '.packs/commit'), 'utf8').trim() : '';
const commit = hash && ` (${hash})`;

const installed = (dir: string, pkg: string): string => {
  const found = manifestOf(path.join(dir, 'node_modules', pkg)).version;
  return pkg.startsWith('@parlajs/') ? found + commit : found;
};

/** The version of `pkg` that library `id` uses. */
export const version = (id: LibraryId, pkg: string): string => installed(libraryDir(id), pkg);

/** Parla's version, or its commit until it is published. */
export const parlaVersion = (): string => hash || version('parla', '@parlajs/core');

/** `parla 0.1.0 (fb483a2)` */
export const named = (id: LibraryId): string =>
  `${id} ${version(id, manifestOf(libraryDir(id)).benchmark)}`;

/** Every direct dependency, the tools' and the libraries'. */
export const dependencies = (): Array<string> => [
  ...new Set(
    [root, ...libraryIds.map((id) => libraryDir(id))]
      .flatMap((dir) => {
        const manifest = manifestOf(dir);
        return Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }).map(
          (pkg) => `${pkg} ${installed(dir, pkg)}`,
        );
      })
      .toSorted((a, b) => a.localeCompare(b)),
  ),
];
