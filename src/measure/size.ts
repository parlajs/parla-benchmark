// Runtime and per-locale payload sizes, in bytes.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

import { bundle } from '../build.ts';
import { libraries } from '../libraries.ts';
import { libraryDir } from '../paths.js';
import type { Row, Sizes } from '../results.ts';
import { libraryIds } from '../versions.ts';
import type { LibraryId } from '../versions.ts';

const sizes = (code: Buffer): Sizes => ({
  min: code.length,
  gzip: gzipSync(code, { level: 9 }).length,
  brotli: brotliCompressSync(code).length,
});

const bundled = async (id: LibraryId, file: string): Promise<Buffer> => {
  const { plugins, define } = libraries[id];
  const { code } = await bundle(id, { input: { code: file }, plugins, define });
  return code;
};

const minifiedJson = (id: LibraryId, file: string): Buffer => {
  const data = JSON.parse(readFileSync(path.join(libraryDir(id), file), 'utf8')) as unknown;
  return Buffer.from(JSON.stringify(data));
};

const chunkCode = async (id: LibraryId): Promise<Buffer> => {
  const { chunk } = libraries[id];
  if ('code' in chunk) {
    return chunk.code();
  }
  return chunk.file.endsWith('.json') ? minifiedJson(id, chunk.file) : bundled(id, chunk.file);
};

const measure = async (
  section: 'runtime' | 'chunk',
  code: (id: LibraryId) => Promise<Buffer>,
): Promise<Array<Row & Sizes>> =>
  Promise.all(
    libraryIds.map(async (id) => ({
      id,
      label: libraries[id][section].label,
      ...sizes(await code(id)),
    })),
  );

export const measureRuntime = async (): Promise<Array<Row & Sizes>> =>
  measure('runtime', async (id) => bundled(id, './.tmp/runtime.js'));

export const measureChunk = async (): Promise<Array<Row & Sizes>> => measure('chunk', chunkCode);
