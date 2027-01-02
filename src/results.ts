// results/<UTC date>_<Parla version>/, one folder per run: its data, its tables and its overview.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { root } from './paths.js';
import type { LibraryId } from './versions.ts';

export interface Sizes {
  min: number;
  gzip: number;
  brotli: number;
}
/** The numbers in a row of each section. */
export interface Metrics {
  runtime: Sizes;
  chunk: Sizes;
  types: { check: number; total: number; memory: number; types: number; instantiations: number };
  heap: { loaded: number; formatted: number };
  start: { import: number; load: number; first: number; ready: number; large: number };
}
/** A library, or a variant of its typings. */
export interface Row {
  id: string;
  label: string;
}
/** Calls per second of each library that has the call. */
export type SpeedRow = { id: string } & Partial<Record<LibraryId, number>>;

/** What was measured: `pnpm measure heap` has one section, and an older run fewer. */
export type Sections = { [Section in keyof Metrics]?: Array<Row & Metrics[Section]> } & {
  speed?: Array<SpeedRow>;
};

/** `results.json`. */
export interface Run extends Sections {
  date: string;
  parla: string;
  cpu: string;
  platform: string;
  node: string;
  typescript: string;
  versions: Array<string>;
  names: Record<LibraryId, string>;
  messages: number;
  runs: number;
}

export const resultsDir = path.join(root, 'results');
export const DATA = 'results.json';

export const readRun = (file: string): Run => JSON.parse(readFileSync(file, 'utf8')) as Run;

export const runId = ({ date, parla }: Run): string => `${date.slice(0, 10)}_${parla}`;

interface Saved {
  id: string;
  data: Run;
}

/** Every run, newest first. By its time, as two of one day sort by commit. */
export function allRuns(): [Saved, ...Array<Saved>] {
  const runs = readdirSync(resultsDir)
    .filter((id) => existsSync(path.join(resultsDir, id, DATA)))
    .map((id) => ({ id, data: readRun(path.join(resultsDir, id, DATA)) }))
    .toSorted((a, b) => b.data.date.localeCompare(a.data.date));
  const [newest, ...past] = runs;
  if (!newest) {
    throw new Error('results/ holds no run: `pnpm bench` writes one');
  }
  return [newest, ...past];
}
