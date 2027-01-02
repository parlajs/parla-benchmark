// Each library's start, one process each, taking turns so a busy moment slows them all.
import type { Metrics, Sections } from '../results.ts';
import { libraryIds, named } from '../versions.ts';
import type { LibraryId } from '../versions.ts';

import { median, medians, probe } from './samples.ts';

type Sample = Omit<Metrics['start'], 'large'>;

const start = (id: LibraryId, count: number): Sample =>
  probe('start-probe.js', id, String(count)) as Sample;

export function measureStart(runs: number): Sections['start'] {
  const libraries = libraryIds.map((id) => ({
    id,
    small: [] as Array<Sample>,
    large: [] as Array<number>,
  }));
  for (let i = 0; i < runs; i += 1) {
    for (const { id, small, large } of libraries) {
      small.push(start(id, 3));
      large.push(start(id, 1234).ready);
    }
  }
  return libraries.map(({ id, small, large }) => ({
    id,
    label: named(id),
    ...medians(small),
    large: median(large),
  }));
}
