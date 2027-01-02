// What the measures that run a process several times share.
import { execFileSync } from 'node:child_process';

export const median = (xs) => xs.toSorted((a, b) => a - b)[Math.floor(xs.length / 2)];

/** The median of each key. */
export const medians = (samples) =>
  Object.fromEntries(
    Object.keys(samples[0]).map((key) => [key, median(samples.map((sample) => sample[key]))]),
  );

/** What a fresh `node` process running a probe prints. */
export const probe = (...args) =>
  JSON.parse(execFileSync(process.execPath, args, { cwd: import.meta.dirname, encoding: 'utf8' }));
