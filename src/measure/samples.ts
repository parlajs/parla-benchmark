// What the measures that run a process several times share.
import { execFileSync } from 'node:child_process';

export const median = (xs: Array<number>): number =>
  xs.toSorted((a, b) => a - b)[Math.floor(xs.length / 2)] as number;

/** The median of each key. */
export const medians = <Key extends string>(
  samples: Array<Record<Key, number>>,
): Record<Key, number> =>
  Object.fromEntries(
    (Object.keys(samples[0] as object) as Array<Key>).map((key) => [
      key,
      median(samples.map((sample) => sample[key])),
    ]),
  ) as Record<Key, number>;

/** What a fresh `node` process running a probe prints. */
export const probe = (...args: Array<string>): unknown =>
  JSON.parse(execFileSync(process.execPath, args, { cwd: import.meta.dirname, encoding: 'utf8' }));
