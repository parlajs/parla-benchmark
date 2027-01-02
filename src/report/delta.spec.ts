import { describe, expect, it } from 'vitest';

import { delta } from './delta.ts';
import type { Measured } from './delta.ts';

const run = ({
  gzip = 1024,
  check = 100,
  instantiations = 9,
  hz = 1e6,
  speed = {},
  parla = 'aaa',
} = {}): Measured => ({
  parla,
  runtime: [{ id: 'parla', label: 'parla', min: 2048, gzip, brotli: 900 }],
  types: [{ id: 'parla', label: 'parla', check, total: 200, memory: 25, types: 9, instantiations }],
  speed: [{ id: 'plural', parla: hz, ...speed }],
});

describe(delta, () => {
  it('reports nothing for equal runs, or timings within noise', () => {
    expect(delta(run(), run())).toContain('No change');
    expect(delta(run(), run({ check: 125, hz: 0.85e6 }))).toContain('No change');
    // 50%, but 1 ms of rounding
    expect(delta(run({ check: 2 }), run({ check: 3 }))).toContain('No change');
  });

  it('reports any size change, and a timing over the noise, and only those', () => {
    const out = delta(run(), run({ gzip: 1034, hz: 0.5e6, parla: 'bbb' }));
    expect(out).toContain('Parla aaa → bbb');
    expect(out).toContain('| Runtime, gzip: parla | 1,024 B | 1,034 B | +1.0% **worse** |');
    expect(out).toContain('| Throughput, plural: parla | 1.0M/s | 500k/s | -50.0% **worse** |');
    expect(out.split('\n').filter((line) => line.startsWith('| '))).toHaveLength(8);
  });

  it("puts Parla's changes first and every library's in a details", () => {
    const changed = run({ gzip: 1034, speed: { lingui: 2e6 } });
    const [parla, all] = delta(run({ speed: { lingui: 1e6 } }), changed).split('<details>');
    expect(parla).toContain('| Runtime, gzip: parla |');
    expect(parla).not.toContain('lingui');
    expect(all).toContain('Every library: 2 changes');
    expect(all).toContain('| Runtime, gzip: parla |');
    expect(all).toContain('| Throughput, plural: lingui | 1.0M/s | 2.0M/s | +100.0% better |');
  });

  it('says when only other libraries changed', () => {
    const others = delta(run({ speed: { lingui: 1e6 } }), run({ speed: { lingui: 2e6 } }));
    expect(others).toContain('No change for Parla.');
    expect(others).toContain('Every library: 1 change');
  });

  it('calls less better for sizes and timings, more for speed', () => {
    const out = delta(run(), run({ check: 50, hz: 2e6 }));
    expect(out).toContain('| Type-check, check time: parla | 100 ms | 50 ms | -50.0% better |');
    expect(out).toContain('| Throughput, plural: parla | 1.0M/s | 2.0M/s | +100.0% better |');
  });

  it('writes numbers as the tables do, sizes in bytes', () => {
    const out = delta(run({ instantiations: 1234 }), run({ gzip: 2048, instantiations: 12_345 }));
    expect(out).toContain('| Type-check, instantiations: parla | 1,234 | 12,345 |');
    expect(out).toContain('| Runtime, gzip: parla | 1,024 B | 2,048 B |');
  });

  it('names what only one run has', () => {
    const extra = run({ speed: { lingui: 5e5 } });
    expect(delta(run(), extra)).toContain('| Throughput, plural: lingui |  | 500k/s | new |');
    expect(delta(extra, run())).toContain('| Throughput, plural: lingui | 500k/s |  | removed |');
  });
});
