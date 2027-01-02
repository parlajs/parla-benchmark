// Each library's start, one process each, taking turns so a busy moment slows them all.
import { libraryIds, named } from '../versions.js';

import { median, medians, probe } from './samples.js';

const start = (id, count) => probe('start-probe.js', id, String(count));

export function measureStart(runs) {
  const libraries = libraryIds.map((id) => ({ id, small: [], large: [] }));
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
