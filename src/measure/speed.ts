// Median calls per second, from vitest's bench report.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { root, tmp } from '../paths.js';
import type { SpeedRow } from '../results.ts';

import { BATCH } from './batch.ts';

/** What vitest's JSON reporter writes, as far as it is read. */
interface Report {
  testResults: Array<{
    assertionResults: Array<{
      title: string;
      benchmarks: Array<{ tasks: Array<{ name: string; throughput: { p50: number } }> }>;
    }>;
  }>;
}

export function measureSpeed(): Array<SpeedRow> {
  const out = path.join(tmp, 'bench.json');
  execFileSync(
    path.join(root, 'node_modules/.bin/vitest'),
    ['bench', '--run', '--reporter=default', '--reporter=json', `--outputFile.json=${out}`],
    // stdout carries the tables.
    { cwd: root, stdio: ['ignore', process.stderr, process.stderr] },
  );
  const report = JSON.parse(readFileSync(out, 'utf8')) as Report;
  return report.testResults
    .flatMap((file) => file.assertionResults)
    .map((test) => ({
      id: test.title,
      ...Object.fromEntries(
        test.benchmarks
          .flatMap((benchmark) => benchmark.tasks)
          .map((task) => [task.name, task.throughput.p50 * BATCH]),
      ),
    }));
}
