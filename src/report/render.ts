// Draws every run's README.md and overview.svg, and the README's results from the newest.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { root } from '../paths.js';
import { DATA, allRuns, resultsDir } from '../results.ts';

import { overview } from './overview.ts';
import { report } from './tables.ts';

const runs = allRuns();
const [{ id, data }] = runs;
const image = (src: string): string => `![Bar charts of each metric below, per library](${src})`;

const readmePath = path.join(root, 'README.md');
const readme = readFileSync(readmePath, 'utf8');
const block = /<!-- results -->\n[\s\S]*?\n<!-- \/results -->/;
if (!block.test(readme)) {
  throw new Error('README has no <!-- results --> block');
}
writeFileSync(
  readmePath,
  // A function: `$` in the data is not a replacement pattern.
  readme.replace(
    block,
    () =>
      `<!-- results -->\n\n${image(`results/${id}/overview.svg`)}\n\nFrom [\`results/${id}\`](results/${id}/${DATA}). ${report(data, 3)}\n\n<!-- /results -->`,
  ),
);
// Every run, so a change to the drawing leaves no past one behind.
for (const run of runs) {
  const dir = path.join(resultsDir, run.id);
  writeFileSync(
    path.join(dir, 'README.md'),
    `# Results ${run.id}\n\n${image('overview.svg')}\n\n${report(run.data, 2)}\n`,
  );
  writeFileSync(path.join(dir, 'overview.svg'), overview(run.data));
}
// `format:check` wants aligned tables, and a new run's data formatted.
execFileSync(path.join(root, 'node_modules/.bin/oxfmt'), [readmePath, resultsDir], { cwd: root });
