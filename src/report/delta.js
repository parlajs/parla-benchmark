// `node src/report/delta.js [base.json head.json]`: what changed between two runs, by default the
// newest and the one before it, as markdown.
import { allRuns, readRun } from '../results.js';

import { columns, format } from './tables.js';

/** Two runs of one Parla differ by less: speed by 14% on a quiet Mac, tsc's timings by 27%. */
const NOISE = { heap: 0.1, speed: 0.2, types: 0.3 };
const noiseOf = {
  check: NOISE.types,
  total: NOISE.types,
  speed: NOISE.speed,
  ...Object.fromEntries(Object.keys(columns.start).map((key) => [key, NOISE.speed])),
};
/** Below these, a timing's rounding exceeds `NOISE`. */
const FLOOR = { check: 10, total: 10, import: 0.2, load: 0.2, first: 0.2, ready: 0.2, large: 0.2 };
/** Sizes and type counts do not vary. */
const sizes = new Set(['min', 'gzip', 'brotli']);
const exact = new Set([...sizes, 'types', 'instantiations']);
const bytes = (value) => `${value.toLocaleString('en-US')} B`;

const percent = (from, to) =>
  from === 0 ? '' : `${to > from ? '+' : ''}${((to / from - 1) * 100).toFixed(1)}%`;

const differs = (key, from, to) => {
  if (exact.has(key)) {
    return from !== to;
  }
  return (
    Math.abs(to / from - 1) > (noiseOf[key] ?? NOISE.heap) &&
    Math.abs(to - from) >= (FLOOR[key] ?? 0)
  );
};

/** Every row's numbers: `{ library, key, value, print, up }`, `up` when more is better. */
const cells = (run) =>
  new Map([
    ...Object.entries(columns).flatMap(([section, keys]) =>
      (run[section] ?? []).flatMap((row) =>
        Object.entries(keys).map(([key, print]) => [
          `${section} ${key}: ${row.id}`,
          // kB would print a small change as none.
          {
            library: row.id,
            key,
            value: row[key],
            print: sizes.has(key) ? bytes : print,
            up: false,
          },
        ]),
      ),
    ),
    ...(run.speed ?? []).flatMap(({ id, ...rates }) =>
      Object.entries(rates).map(([library, value]) => [
        `speed, ${id}: ${library}`,
        { library, key: 'speed', value, print: format.perSecond, up: true },
      ]),
    ),
  ]);

const table = (rows) =>
  [
    '| | before | after | change |',
    '| --- | ---: | ---: | ---: |',
    ...rows.map(({ cells: row }) => `| ${row.join(' | ')} |`),
  ].join('\n');

export function delta(base, head) {
  const before = cells(base);
  const after = cells(head);
  const rows = [];
  for (const name of new Set([...before.keys(), ...after.keys()])) {
    const from = before.get(name);
    const to = after.get(name);
    if (!from || !to) {
      const only = to ?? from;
      rows.push({
        library: only.library,
        cells: [
          name,
          from ? only.print(only.value) : '',
          to ? only.print(only.value) : '',
          to ? 'new' : 'removed',
        ],
      });
    } else if (differs(to.key, from.value, to.value)) {
      const better = to.value > from.value === to.up;
      rows.push({
        library: to.library,
        cells: [
          name,
          from.print(from.value),
          to.print(to.value),
          `${percent(from.value, to.value)} ${better ? 'better' : '**worse**'}`,
        ],
      });
    }
  }
  const note = `Sizes and type counts: any change. Heap and tsc's memory: over ${NOISE.heap * 100}%. Speed and start: over ${NOISE.speed * 100}%. tsc's timings: over ${NOISE.types * 100}%.`;
  const title = `## Delta: Parla ${base.parla} → ${head.parla}`;
  if (rows.length === 0) {
    return `${title}\n\nNo change. ${note}`;
  }
  const parla = rows.filter(({ library }) => library === 'parla' || library.startsWith('parla '));
  return [
    title,
    parla.length > 0 ? table(parla) : 'No change for Parla.',
    `<details><summary>Every library: ${rows.length} ${rows.length === 1 ? 'change' : 'changes'}</summary>\n\n${table(rows)}\n\n</details>`,
    note,
  ].join('\n\n');
}

if (import.meta.main) {
  const [base, head] = process.argv.slice(2);
  if (base && head) {
    console.log(delta(readRun(base), readRun(head)));
  } else if (base) {
    throw new Error('delta takes two runs, or none');
  } else {
    const [newest, previous = newest] = allRuns();
    console.log(
      `${delta(previous.data, newest.data)}\n\nFrom \`results/${previous.id}\` to \`results/${newest.id}\`.`,
    );
  }
}
