// The overview image: one bar chart per metric, best first.
import type { Metrics, Run, Sections } from '../results.ts';

import { columns, format, libraryOf, metricName, rowsOf } from './tables.ts';
import type { Print } from './tables.ts';

const WIDTH = 900;
const GAP = 40;
const PADDING = 28;
const PANEL = (WIDTH - 2 * PADDING - GAP) / 2;
const LABEL = 142;
const VALUE = 70;
const ROW = 22;
const BAR = 12;
const TOP = 74;
const HEAD = 34;

/** Each library's logo color, and its dark one where that sinks into the dark surface. */
const brand: Record<string, { light: string; dark?: string }> = {
  parla: { light: '#2563eb', dark: '#60a5fa' },
  i18next: { light: '#009688' },
  'react-intl': { light: '#6f3c97', dark: '#7d47a8' },
  lingui: { light: '#ef4242' },
  paraglide: { light: '#e3a324' },
};
// i18next-icu has i18next's brand: hatched, to tell the two apart.
const HATCHED = { 'i18next-icu': 'i18next' };

const colors = (mode: 'light' | 'dark'): string =>
  Object.entries(brand)
    .filter(([, color]) => color[mode])
    .map(([id, color]) => `--${id}: ${color[mode]}`)
    .join('; ');
const fills = [
  ...Object.keys(brand).map((id) => `.${id} { fill: var(--${id}) }`),
  ...Object.keys(HATCHED).map((id) => `.${id} { fill: url(#${id}) }`),
].join('\n');
const hatches = Object.entries(HATCHED)
  .map(
    ([id, of]) =>
      `<pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="${of}" width="4" height="4" opacity="0.35"/><rect class="${of}" width="2" height="4"/></pattern>`,
  )
  .join('\n');

interface Point {
  x: number;
  y: number;
}
interface Bar {
  id: string;
  value: number;
}
interface Plot {
  print: Print;
  bars: Array<Bar>;
}
interface Chart extends Plot {
  title: string;
  hint: string;
}

/** The column each section is charted by. */
const charted: Array<[keyof Metrics, string, Print]> = [
  ['runtime', 'gzip', columns.runtime.gzip],
  ['chunk', 'gzip', columns.chunk.gzip],
  ['types', 'check', columns.types.check],
  ['heap', 'formatted', columns.heap.formatted],
  ['start', 'ready', columns.start.ready],
];

const chart = (section: keyof Sections, key: string, { print, bars }: Plot): Chart => {
  const up = section === 'speed';
  return {
    title: metricName(section, key),
    hint: up ? 'higher is better' : 'lower is better',
    print,
    bars: bars.toSorted((a, b) => (up ? b.value - a.value : a.value - b.value)),
  };
};

const charts = (data: Run): Array<Chart> => [
  ...charted
    // an older run measured fewer
    .filter(([section]) => data[section])
    .map(([section, key, print]) => {
      const rows = rowsOf(data, section).filter(({ id }) => id !== 'baseline');
      const bars = rows.flatMap(({ id, cells }) =>
        cells.filter((cell) => cell.key === key).map(({ value }) => ({ id, value })),
      );
      return chart(section, key, { print, bars });
    }),
  ...(data.speed ?? []).map(({ id, ...rates }) => {
    const bars = Object.entries(rates).map(([library, value]) => ({ id: library, value }));
    return chart('speed', id, { print: format.perSecond, bars });
  }),
];

const escape = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Square at the baseline, rounded at the end. */
const bar = ({ x, y, width, id }: Point & { width: number; id: string }): string => {
  const round = Math.min(4, width);
  return `<path class="bar ${libraryOf(id)}" d="M${x} ${y}h${(width - round).toFixed(1)}a${round} ${round} 0 0 1 ${round} ${round}v${BAR - 2 * round}a${round} ${round} 0 0 1 ${-round} ${round}h${(-(width - round)).toFixed(1)}z"/>`;
};

const panel = ({ title, hint, bars, print }: Chart, { x, y }: Point): string => {
  const max = Math.max(...bars.map(({ value }) => value));
  const start = x + LABEL;
  const rows = bars.map(({ id, value }, i) => {
    const top = y + HEAD + i * ROW;
    const width = Math.max(1, (value / max) * (PANEL - LABEL - VALUE));
    const own = id === 'parla';
    const text = `y="${top + BAR - 2}"${own ? ' class="strong"' : ''}`;
    return [
      `<text x="${start - 10}" ${text} text-anchor="end">${escape(id)}</text>`,
      bar({ x: start, y: top, width, id }),
      `<text x="${(start + width + 8).toFixed(1)}" ${text}>${escape(print(value))}</text>`,
    ].join('\n');
  });
  return [
    `<text x="${x}" y="${y + 16}" class="title">${escape(title)}</text>`,
    `<text x="${x + PANEL}" y="${y + 16}" class="muted" text-anchor="end">${hint}</text>`,
    ...rows,
  ].join('\n');
};

export function overview(data: Run): string {
  const panels = charts(data);
  const rows = Math.max(...panels.map(({ bars }) => bars.length));
  const step = HEAD + rows * ROW + 22;
  const height = TOP + Math.ceil(panels.length / 2) * step + 6;
  const place = (i: number): Point => ({
    x: PADDING + (i % 2) * (PANEL + GAP),
    y: TOP + Math.floor(i / 2) * step,
  });
  const subtitle = `Parla ${data.parla}, ${data.date.slice(0, 10)}, ${data.cpu}, Node ${data.node}. Linear scales.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" aria-label="Parla against other i18n libraries">
<style>
svg { --surface: #fcfcfb; --ink: #0b0b0b; --muted: #52514e; --bar: #c3c2b7; ${colors('light')} }
@media (prefers-color-scheme: dark) {
  svg { --surface: #1a1a19; --ink: #f0efec; --muted: #c3c2b7; --bar: #5c5b57; ${colors('dark')} }
}
text { font: 12px system-ui, -apple-system, 'Segoe UI', sans-serif; fill: var(--muted) }
.strong, .title, .head { fill: var(--ink); font-weight: 600 }
.title { font-size: 13px }
.head { font-size: 18px }
.bar { fill: var(--bar) }
${fills}
</style>
<defs>
${hatches}
</defs>
<rect width="100%" height="100%" rx="8" fill="var(--surface)"/>
<text x="${PADDING}" y="34" class="head">Parla against other i18n libraries</text>
<text x="${PADDING}" y="54">${escape(subtitle)}</text>
${panels.map((each, i) => panel(each, place(i))).join('\n')}
</svg>
`;
}
