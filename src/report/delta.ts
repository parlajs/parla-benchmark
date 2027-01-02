// `node src/report/delta.ts [base.json head.json]`: what changed between two runs, by default the
// newest and the one before it, as markdown.
import { allRuns, readRun } from '../results.ts';
import type { Metrics, Run, Sections } from '../results.ts';

import { columns, format, libraryOf, metricName, number, rowsOf, table } from './tables.ts';
import type { Print } from './tables.ts';

export type Measured = Sections & Pick<Run, 'parla'>;

/** Two runs of one Parla differ by less: throughput by 14% on a quiet Mac, type-check times by 27%. */
const NOISE = { heap: 0.1, speed: 0.2, types: 0.3 };
const bytes = (value: number): string => `${number(value)} B`;

interface Rule {
  noise: number;
  floor?: number;
  up?: boolean;
  print?: Print;
}
/** By how a value prints. Below `floor`, a timing's rounding exceeds its noise; `up`: more is better. */
const rules = new Map<Print, Rule>([
  // kB would print a small change as none.
  [format.kb, { noise: 0, print: bytes }],
  [format.count, { noise: 0 }],
  [format.heap, { noise: NOISE.heap }],
  [format.mb, { noise: NOISE.heap }],
  [format.ms, { noise: NOISE.types, floor: 10 }],
  [format.start, { noise: NOISE.speed, floor: 0.2 }],
  [format.perSecond, { noise: NOISE.speed, up: true }],
]);

const percent = (from: number, to: number): string =>
  from === 0 ? '' : `${to > from ? '+' : ''}${number((to / from - 1) * 100, 1)}%`;

const differs = ({ noise, floor }: Cell, from: number, to: number): boolean =>
  Math.abs(to / from - 1) > noise && Math.abs(to - from) >= floor;

interface Cell extends Required<Rule> {
  library: string;
  value: number;
}

const cell = (library: string, value: number, print: Print): Cell => {
  const rule = rules.get(print);
  if (!rule) {
    throw new Error(`no delta rule for ${print.name}`);
  }
  return { library, value, print, floor: 0, up: false, ...rule };
};

/** Every row's numbers, by a name of the tables' words: `Type-check, memory: parla`. */
const cells = (run: Measured): Map<string, Cell> =>
  new Map([
    ...(Object.keys(columns) as Array<keyof Metrics>).flatMap((section) =>
      rowsOf(run, section).flatMap((row) =>
        row.cells.map(
          ({ key, print, value }) =>
            [
              `${metricName(section, key)}: ${row.id}`,
              cell(libraryOf(row.id), value, print),
            ] as const,
        ),
      ),
    ),
    ...(run.speed ?? []).flatMap(({ id, ...rates }) =>
      Object.entries(rates).map(
        ([library, value]) =>
          [
            `${metricName('speed', id)}: ${library}`,
            cell(library, value, format.perSecond),
          ] as const,
      ),
    ),
  ]);

const changeOf = (from?: Cell, to?: Cell): string => {
  if (!from || !to) {
    return to ? 'new' : 'removed';
  }
  const better = to.value > from.value === to.up;
  return `${percent(from.value, to.value)} ${better ? 'better' : '**worse**'}`;
};

interface Change {
  library: string;
  row: Array<string>;
}

const changes = (rows: Array<Change>): string =>
  table(
    ['', 'before', 'after', 'change'],
    rows.map(({ row }) => row),
  );

export function delta(base: Measured, head: Measured): string {
  const before = cells(base);
  const after = cells(head);
  const rows: Array<Change> = [];
  for (const name of new Set([...before.keys(), ...after.keys()])) {
    const from = before.get(name);
    const to = after.get(name);
    if (!from || !to || differs(to, from.value, to.value)) {
      const { library } = (to ?? from) as Cell;
      const shown = [from, to].map((side) => (side ? side.print(side.value) : ''));
      rows.push({ library, row: [name, ...shown, changeOf(from, to)] });
    }
  }
  const note = `Shown: any change in sizes and type counts; heap and type-check memory over ${NOISE.heap * 100}%; throughput and start over ${NOISE.speed * 100}%; type-check times over ${NOISE.types * 100}%.`;
  const title = `## Delta: Parla ${base.parla} → ${head.parla}`;
  if (rows.length === 0) {
    return `${title}\n\nNo change. ${note}`;
  }
  const parla = rows.filter(({ library }) => library === 'parla');
  return [
    title,
    parla.length > 0 ? changes(parla) : 'No change for Parla.',
    `<details><summary>Every library: ${rows.length} ${rows.length === 1 ? 'change' : 'changes'}</summary>\n\n${changes(rows)}\n\n</details>`,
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
