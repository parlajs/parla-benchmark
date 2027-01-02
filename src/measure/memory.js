// Heap per library in bytes, one process each.
import { libraryIds, named } from '../versions.js';

import { medians, probe } from './samples.js';

export const measureHeap = (runs) =>
  libraryIds.map((id) => ({
    id,
    label: named(id),
    ...medians(Array.from({ length: runs }, () => probe('--expose-gc', 'memory-probe.js', id))),
  }));
