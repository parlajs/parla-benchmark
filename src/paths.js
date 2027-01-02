import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const root = join(import.meta.dirname, '..');
export const tmp = join(root, '.tmp');
/** @type {(id: string) => string} */
export const libraryDir = (id) => join(root, 'libraries', id);

/** @type {(id: string) => string} The library's production build, to `import()`. */
export const adapterUrl = (id) => pathToFileURL(join(libraryDir(id), '.tmp/build/adapter.js')).href;
