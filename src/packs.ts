// Points the workspace at .packs/, for a local run of an unpublished Parla: never committed.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { root } from './paths.js';

const workspace = path.join(root, 'pnpm-workspace.yaml');

// Anew each time: the packs' names carry their versions.
const [committed] = readFileSync(workspace, 'utf8').split('\noverrides:');
const overrides = readdirSync(path.join(root, '.packs'))
  .filter((file) => file.endsWith('.tgz'))
  .map((file) => {
    const name = file.replace(
      /^parlajs-(?<pkg>.+)-\d+\.\d+\.\d+(?:-[\w.]+)?\.tgz$/,
      '@parlajs/$<pkg>',
    );
    return `  '${name}': file:.packs/${file}`;
  });
writeFileSync(workspace, `${committed}\noverrides:\n${overrides.join('\n')}\n`);
