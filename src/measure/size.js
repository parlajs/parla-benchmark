// Runtime and per-locale payload sizes, in bytes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

import { bundle } from '../build.js';
import { libraries } from '../libraries.js';
import { libraryDir } from '../paths.js';
import { libraryIds } from '../versions.js';

const sizes = (code) => ({
  min: code.length,
  gzip: gzipSync(code, { level: 9 }).length,
  brotli: brotliCompressSync(code).length,
});

const bundled = async (id, file) => {
  const { plugins, define } = libraries[id];
  const { code } = await bundle(id, { input: { code: file }, plugins, define });
  return code;
};

const minifiedJson = (id, file) => {
  const data = JSON.parse(readFileSync(join(libraryDir(id), file), 'utf8'));
  return Buffer.from(JSON.stringify(data));
};

const chunkCode = async (id) => {
  const { chunk } = libraries[id];
  if ('code' in chunk) {
    return chunk.code();
  }
  return chunk.file.endsWith('.json') ? minifiedJson(id, chunk.file) : bundled(id, chunk.file);
};

const measure = async (section, code) =>
  Promise.all(
    libraryIds.map(async (id) => ({
      id,
      label: libraries[id][section].label,
      ...sizes(await code(id)),
    })),
  );

export const measureRuntime = async () =>
  measure('runtime', async (id) => bundled(id, './.tmp/runtime.js'));

export const measureChunk = async () => measure('chunk', chunkCode);
