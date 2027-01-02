// Measures everything into this run's folder, then draws it. The same Parla on the same day: the
// new run replaces the old one.
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

import { root, tmp } from './paths.js';
import { DATA, readRun, resultsDir, runId } from './results.ts';

const next = join(tmp, DATA);
const node = (script: string, ...args: Array<string>): void => {
  execFileSync(process.execPath, [join(root, 'src', script), ...args], { stdio: 'inherit' });
};

node('measure/measure.ts', `--out=${next}`);

const dir = join(resultsDir, runId(readRun(next)));
mkdirSync(dir, { recursive: true });
renameSync(next, join(dir, DATA));
node('report/render.ts');
