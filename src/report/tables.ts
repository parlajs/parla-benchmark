// Markdown tables from a run's data.
import type { Metrics, Row, Run, Sections, SpeedRow } from '../results.ts';
import type { LibraryId } from '../versions.ts';

/** How a column prints its numbers. */
export type Print = (value: number) => string;

const kb = (bytes: number, digits = 1): string => `${(bytes / 1024).toFixed(digits)} kB`;
const perSecond = (hz: number): string => {
  if (hz >= 1e6) {
    return `${(hz / 1e6).toFixed(1)}M/s`;
  }
  return `${hz >= 1e3 ? `${(hz / 1e3).toFixed(0)}k` : hz.toFixed(0)}/s`;
};
const versus = (parla: number, other: number): string => {
  const ratio = parla / other;
  return ratio >= 1
    ? `parla ${ratio.toFixed(1)}× faster`
    : `parla ${(1 / ratio).toFixed(1)}× slower`;
};

type Format = 'kb' | 'heap' | 'ms' | 'start' | 'mb' | 'count' | 'perSecond';

export const format: Record<Format, Print> = {
  kb,
  heap: (bytes) => kb(bytes, 0),
  ms: (ms) => `${ms.toFixed(0)} ms`,
  start: (ms) => `${ms.toFixed(2)} ms`,
  mb: (mb) => `${mb.toFixed(0)} MB`,
  count: String,
  perSecond,
};

/** Each section's columns: a key of its rows, and how it prints. */
export const columns: { [Section in keyof Metrics]: Record<keyof Metrics[Section], Print> } = {
  runtime: { min: format.kb, gzip: format.kb, brotli: format.kb },
  chunk: { min: format.kb, gzip: format.kb, brotli: format.kb },
  types: {
    check: format.ms,
    total: format.ms,
    memory: format.mb,
    types: format.count,
    instantiations: format.count,
  },
  heap: { loaded: format.heap, formatted: format.heap },
  start: {
    import: format.start,
    load: format.start,
    first: format.start,
    ready: format.start,
    large: format.start,
  },
};

interface Cells extends Row {
  cells: Array<{ key: string; print: Print; value: number }>;
}

/** A section's rows, each with its columns' numbers. */
export const rowsOf = (data: Sections, section: keyof Metrics): Array<Cells> =>
  (data[section] ?? []).map((row: Row) => ({
    ...row,
    cells: Object.entries(columns[section]).map(([key, print]) => ({
      key,
      print,
      value: (row as unknown as Record<string, number>)[key] as number,
    })),
  }));

const headings: Record<string, string> = {
  'chunk.min': 'raw',
  'heap.formatted': 'after formatting all 200',
  'start.first': 'first 3 messages',
  'start.ready': 'total',
  'start.large': 'total, counting 1,234',
};

/** A variant's row, `i18next selector`, is its library's. */
export const libraryOf = (id: string): string => id.split(' ')[0] as string;

/** Processes per library: their times vary more than the rest. */
export const START_RUNS = 31;

/** A table whose first column is text, the rest numbers. */
export const table = (head: Array<string>, rows: Array<Array<string>>): string =>
  [head, ['---', ...head.slice(1).map(() => '---:')], ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');

const sectionTable = (data: Run, section: keyof Metrics): string =>
  table(
    ['', ...Object.keys(columns[section]).map((key) => headings[`${section}.${key}`] ?? key)],
    rowsOf(data, section).map(({ label, cells }) => [
      label,
      ...cells.map(({ print, value }) => print(value)),
    ]),
  );

const speedCell = (row: SpeedRow, id: LibraryId): string => {
  const rate = row[id];
  if (rate === undefined || row.parla === undefined) {
    return 'none';
  }
  return id === 'parla' ? perSecond(row.parla) : `${perSecond(rate)} (${versus(row.parla, rate)})`;
};

const speedTable = ({ speed = [], names }: Run): string =>
  table(
    ['', ...Object.values(names)],
    speed.map((row) => [
      row.id,
      ...(Object.keys(names) as Array<LibraryId>).map((id) => speedCell(row, id)),
    ]),
  );

const titles: Record<keyof Sections, (run: Run) => string> = {
  runtime: () => 'Runtime (minified, React excluded)',
  chunk: ({ messages }) => `One locale, one namespace (${messages} messages)`,
  types: ({ typescript, runs }) => `Type-check (${typescript}, median of ${runs} runs)`,
  heap: ({ node, runs }) => `Heap (Node ${node}, median of ${runs} fresh processes)`,
  start: ({ node }) => `Start (Node ${node}, median of ${START_RUNS} fresh processes, counting 3)`,
  speed: ({ node, platform }) => `Throughput (Node ${node}, ${platform})`,
};

export const sections = Object.keys(titles) as Array<keyof Sections>;

/** A run's sections that were measured, under headings of `level`. */
export const tables = (data: Run, level = 2): string =>
  sections
    .filter((section) => data[section])
    .map(
      (section) =>
        `${'#'.repeat(level)} ${titles[section](data)}\n\n${
          section === 'speed' ? speedTable(data) : sectionTable(data, section)
        }`,
    )
    .join('\n\n');

/** What the README and a run's page show. */
export const report = (
  data: Run,
  level: number,
): string => `${data.date.slice(0, 10)} ${data.date.slice(11, 16)} UTC, ${data.cpu}, ${data.platform}. Ratios are against Parla.

Versions: ${data.versions.join(', ')}.

${tables(data, level)}`;
