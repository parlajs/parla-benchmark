// Heap per library in bytes, one process each.
import type { Metrics, Sections } from '../results.ts';
import { libraryIds, named } from '../versions.ts';

import { medians, probe } from './samples.ts';

export const measureHeap = (runs: number): Sections['heap'] =>
  libraryIds.map((id) => ({
    id,
    label: named(id),
    ...medians(
      Array.from(
        { length: runs },
        () => probe('--expose-gc', 'memory-probe.js', id) as Metrics['heap'],
      ),
    ),
  }));
