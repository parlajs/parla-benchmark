import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const root = path.join(import.meta.dirname, '..');
export const tmp = path.join(root, '.tmp');
/** @type {(id: string) => string} */
export const libraryDir = (id) => path.join(root, 'libraries', id);

/** @type {(id: string) => string} The library's production build, to `import()`. */
export const adapterUrl = (id) =>
  pathToFileURL(path.join(libraryDir(id), '.tmp/build/adapter.js')).href;
