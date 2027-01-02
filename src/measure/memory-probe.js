import { catalogs } from '../fixtures.js';
import { adapterUrl } from '../paths.js';

// Heap after loading one library, then after formatting everything.

const heap = () => {
  globalThis.gc();
  globalThis.gc();
  return process.memoryUsage().heapUsed;
};

const adapter = adapterUrl(process.argv[2]);
const before = heap();
const { formatter } = await import(adapter);
const format = await formatter();
const loaded = heap() - before;
for (const key of Object.keys(catalogs.icu)) {
  for (const count of [1, 3]) {
    format(key, { name: 'Ada', count });
  }
}
const formatted = heap() - before;
console.log(JSON.stringify({ loaded, formatted }));
