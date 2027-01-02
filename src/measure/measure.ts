// `node src/measure/measure.ts [--out=file] [section…]`: prints tables, and writes the data to `file`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';

import { catalogs } from '../fixtures.js';
import { setup } from '../libraries.ts';
import { sections, START_RUNS, tables } from '../report/tables.ts';
import type { Run, Sections } from '../results.ts';
import { dependencies, libraryIds, named, parlaVersion } from '../versions.ts';

import { measureHeap } from './memory.ts';
import { measureChunk, measureRuntime } from './size.ts';
import { measureSpeed } from './speed.ts';
import { measureStart } from './start.ts';
import { measureTypes, typescript } from './types.ts';

const runs = 5;
const measures: {
  [Section in keyof Sections]-?: () => Sections[Section] | Promise<Sections[Section]>;
} = {
  runtime: measureRuntime,
  chunk: measureChunk,
  types: () => measureTypes(runs),
  heap: () => measureHeap(runs),
  start: () => measureStart(START_RUNS),
  speed: measureSpeed,
};

const { values, positionals } = parseArgs({
  options: { out: { type: 'string' } },
  allowPositionals: true,
});
const isSection = (name: string): name is keyof Sections => Object.hasOwn(measures, name);
const unknown = positionals.filter((name) => !isSection(name));
const chosen = positionals.length > 0 ? positionals.filter((name) => isSection(name)) : sections;
if (unknown.length > 0) {
  throw new Error(`unknown section: ${unknown.join(', ')} (${sections.join(', ')})`);
}

await setup();

const data: Run = {
  date: new Date().toISOString(),
  parla: parlaVersion(),
  cpu: cpus()[0]?.model ?? 'unknown CPU',
  platform: `${process.platform}-${process.arch}`,
  node: process.version,
  typescript: typescript(),
  versions: dependencies(),
  names: Object.fromEntries(libraryIds.map((id) => [id, named(id)])) as Run['names'],
  messages: Object.keys(catalogs.icu).length,
  runs,
};
// One at a time: each would slow the others down.
for (const section of chosen) {
  // oxlint-disable-next-line no-await-in-loop -- see above
  Object.assign(data, { [section]: await measures[section]() });
}

console.log(tables(data));
if (values.out) {
  mkdirSync(dirname(values.out), { recursive: true });
  writeFileSync(values.out, `${JSON.stringify(data, null, 2)}\n`);
}
