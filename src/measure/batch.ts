import type { Call, Params } from '../libraries.ts';

/** Calls per sample: one is shorter than reading the clock. */
export const BATCH = 1000;

type SyncCall = (params?: Params) => string;
type Sample = () => number | Promise<number>;

const sync =
  (call: SyncCall, params: Array<Params>): Sample =>
  () => {
    let length = 0;
    for (let i = 0; i < BATCH; i += 1) {
      length += call(params[i]).length;
    }
    return length;
  };

const async =
  (call: Call, params: Array<Params>): Sample =>
  async () => {
    let length = 0;
    for (let i = 0; i < BATCH; i += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one at a time is what is timed
      const text = await call(params[i]);
      length += text.length;
    }
    return length;
  };

/** A sample of `call` with each of `BATCH` params, run once so that V8, having seen every library, inlines none. */
export async function batched(call: Call, params: Array<Params> = []): Promise<Sample> {
  const sample =
    call(params[0]) instanceof Promise ? async(call, params) : sync(call as SyncCall, params);
  await sample();
  return sample;
}
