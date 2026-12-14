# parla-benchmark

[Parla](https://github.com/parlajs/parla) vs i18next, i18next-icu, react-intl, Lingui and Paraglide: size, speed, start, type-check time, heap. Same 200 messages for all (`src/fixtures.js`), one workspace per library (`libraries/`).

```sh
pnpm parla:update   # local only: pack ../parla and install it instead of the published Parla
pnpm parla:npm      # back to the published Parla
pnpm test           # every library formats the same text
pnpm bench          # size, types, memory, start, perf; writes results/<date>_<Parla>/ and the results below
pnpm render         # every run's tables and image, and the results below (the pre-commit hook runs it)
pnpm delta a.json b.json   # what changed between two runs' data
```

Parla is the version published on npm, as an app installs it. CI writes the tables to the job summary, and a pull request also gets a table of what changed against main, as a comment when it adds a run.

## Setup

Each library as its docs say to ship it, bundled for production by Rolldown, Vite's bundler. Everything measured runs that build.

|             | Messages                                                       | Build                                                                                                                                            | Typing                                            |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| parla       | compiled chunk                                                 |                                                                                                                                                  | generated                                         |
| i18next     | JSON                                                           | `keySeparator` and `nsSeparator` off: flat keys, one namespace                                                                                   | `as const` resources                              |
| i18next-icu | JSON, ICU parsed at run time: it takes no precompiled messages | as i18next                                                                                                                                       | `as const` resources, `parseInterpolation: 'icu'` |
| react-intl  | ASTs from `formatjs compile --ast`                             | parser aliased to `no-parser.js`; `createIntlCache`                                                                                              | `FormatjsIntl.MessageArguments`                   |
| lingui      | catalog from `lingui compile`                                  | production drops the message compiler                                                                                                            | `Register.messageIds`                             |
| paraglide   | message functions                                              | the [per-locale build](https://github.com/opral/paraglide-js/blob/main/docs/compiling-messages.md#experimental-per-locale-builds) (experimental) | generated                                         |

JSON chunks are `JSON.parse` strings, as Vite emits JSON over 10 kB. Paraglide's plugin loads from `node_modules`, not a CDN.

## Results

One folder per run in [`results/`](results/): its data, tables and overview. Below is the newest.

<!-- results -->

![Bar charts of each metric below, per library](results/2026-12-14_0.4.0/overview.svg)

From [`results/2026-12-14_0.4.0`](results/2026-12-14_0.4.0/results.json). 2026-12-14 20:34 UTC, Apple M3, darwin-arm64. Ratios are against Parla.

Versions: @formatjs/cli 6.23.3, @inlang/paraglide-js 3.5.1, @inlang/plugin-message-format 4.6.4, @lingui/cli 6.13.0, @lingui/core 6.13.0, @lingui/react 6.13.0, @marcalexiei/oxfmt-config 2.0.1, @marcalexiei/oxlint-config 1.12.1, @parlajs/compiler 0.5.0, @parlajs/core 0.4.0, @parlajs/format-icu 0.3.0, @parlajs/react 0.4.0, @types/node 26.6.12, i18next 27.2.12, i18next-icu 2.7.1, intl-messageformat 12.2.1, lefthook 2.3.2, oxfmt 0.82.0, oxlint 1.97.0, oxlint-tsgolint 7.0.2009, react 19.3.1, react-dom 19.3.1, react-i18next 18.0.3, react-intl 12.2.3, rolldown 1.5.0, typescript 7.0.2, vitest 5.1.2.

### Runtime (minified, React excluded)

|                                                            |     min |    gzip |  brotli |
| ---------------------------------------------------------- | ------: | ------: | ------: |
| @parlajs/react 0.4.0, includes core                        |  9.7 kB |  4.0 kB |  3.7 kB |
| i18next 27.2.12 + react-i18next 18.0.3                     | 55.6 kB | 18.0 kB | 16.2 kB |
| i18next 27.2.12 + react-i18next 18.0.3 + i18next-icu 2.7.1 | 96.6 kB | 30.4 kB | 26.7 kB |
| react-intl 12.2.3 (without the ICU parser)                 | 22.5 kB |  6.8 kB |  6.1 kB |
| @lingui/core 6.13.0 + @lingui/react 6.13.0                 | 10.2 kB |  4.2 kB |  3.7 kB |
| paraglide 3.5.1 (generated runtime, no React binding)      |  3.2 kB |  1.6 kB |  1.4 kB |

### One locale, one namespace (200 messages)

|                                                                     |     raw |   gzip | brotli |
| ------------------------------------------------------------------- | ------: | -----: | -----: |
| parla 0.4.0 compiled chunk (minified JS)                            | 12.2 kB | 1.2 kB | 0.8 kB |
| i18next 27.2.12 JSON (`{{var}}`, `_one`/`_other` plurals)           | 10.9 kB | 1.2 kB | 0.7 kB |
| i18next-icu 2.7.1 JSON (ICU strings, parsed in the browser)         | 10.6 kB | 1.1 kB | 0.7 kB |
| react-intl 12.2.3 JSON (precompiled ASTs)                           | 20.3 kB | 1.2 kB | 0.8 kB |
| lingui 6.13.0 compiled catalog (minified JS)                        | 11.8 kB | 1.1 kB | 0.8 kB |
| paraglide 3.5.1 message functions (minified JS, one locale's build) | 12.2 kB | 0.8 kB | 0.5 kB |

### Type-check (TypeScript 7.0.2, median of 5 runs)

|                                 | check | total | memory | types | instantiations |
| ------------------------------- | ----: | ----: | -----: | ----: | -------------: |
| baseline (200 string literals)  |  0 ms | 19 ms |  24 MB |   945 |              1 |
| parla 0.4.0                     |  1 ms | 24 ms |  25 MB |  1052 |            308 |
| i18next 27.2.12                 | 60 ms | 79 ms |  48 MB | 14036 |          90387 |
| i18next 27.2.12, selector API   | 51 ms | 70 ms |  38 MB | 11959 |          85654 |
| i18next-icu 2.7.1               | 58 ms | 77 ms |  48 MB | 14260 |          92072 |
| i18next-icu 2.7.1, selector API | 46 ms | 66 ms |  38 MB | 11596 |          53125 |
| react-intl 12.2.3               | 22 ms | 46 ms |  39 MB |  6956 |          17997 |
| lingui 6.13.0                   |  1 ms | 27 ms |  25 MB |  1619 |              9 |
| paraglide 3.5.1                 |  2 ms | 21 ms |  27 MB |  1643 |            804 |

### Heap (Node v26.15.0, median of 5 fresh processes)

|                   | loaded | after formatting all 200 |
| ----------------- | -----: | -----------------------: |
| parla 0.4.0       | 153 kB |                   197 kB |
| i18next 27.2.12   | 267 kB |                   458 kB |
| i18next-icu 2.7.1 | 429 kB |                  1326 kB |
| react-intl 12.2.3 | 510 kB |                   602 kB |
| lingui 6.13.0     | 126 kB |                   181 kB |
| paraglide 3.5.1   | 225 kB |                   292 kB |

### Start (Node v26.15.0, median of 31 fresh processes, counting 3)

|                   |  import |     load | first 3 messages |    total | total, counting 1,234 |
| ----------------- | ------: | -------: | ---------------: | -------: | --------------------: |
| parla 0.4.0       | 0.39 ms |  0.82 ms |          0.34 ms |  1.55 ms |               1.54 ms |
| i18next 27.2.12   | 1.06 ms |  1.13 ms |          1.05 ms |  3.23 ms |               3.24 ms |
| i18next-icu 2.7.1 | 2.21 ms |  1.16 ms |          9.82 ms | 13.31 ms |              13.07 ms |
| react-intl 12.2.3 | 3.25 ms | 10.05 ms |          0.56 ms | 13.87 ms |              13.78 ms |
| lingui 6.13.0     | 0.37 ms |  0.36 ms |          8.41 ms |  9.13 ms |               9.25 ms |
| paraglide 3.5.1   | 1.04 ms |  0.01 ms |          0.28 ms |  1.33 ms |               1.33 ms |

### Throughput (Node v26.15.0, darwin-arm64)

|                                        | parla 0.4.0 |              i18next 27.2.12 |            i18next-icu 2.7.1 |            react-intl 12.2.3 |                lingui 6.13.0 |              paraglide 3.5.1 |
| -------------------------------------- | ----------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: |
| plain string                           |    252.7M/s | 1.6M/s (parla 161.6× faster) | 2.0M/s (parla 125.8× faster) |  47.1M/s (parla 5.4× faster) | 15.5M/s (parla 16.3× faster) | 252.6M/s (parla 1.0× faster) |
| interpolation                          |     98.0M/s |  1.2M/s (parla 82.4× faster) |  1.6M/s (parla 60.7× faster) |  1.1M/s (parla 89.9× faster) |  8.5M/s (parla 11.5× faster) |  92.7M/s (parla 1.1× faster) |
| plural, 0 to 999                       |     70.4M/s | 615k/s (parla 114.5× faster) | 406k/s (parla 173.3× faster) | 401k/s (parla 175.5× faster) |  858k/s (parla 82.0× faster) |  2.0M/s (parla 35.2× faster) |
| plural, 1,000 and up                   |      4.7M/s |   581k/s (parla 8.1× faster) |  402k/s (parla 11.6× faster) |  374k/s (parla 12.5× faster) |   837k/s (parla 5.6× faster) |   1.9M/s (parla 2.4× faster) |
| cold start (create + load + 1 message) |      1.6M/s |   50k/s (parla 31.8× faster) |   41k/s (parla 38.4× faster) |   316k/s (parla 5.0× faster) |   516k/s (parla 3.1× faster) |                         none |

<!-- /results -->

## Reading them

- Parla, Lingui and Paraglide run compiled messages, react-intl precompiled ASTs; i18next resolves at call time.
- A cold start creates an instance, loads the messages and formats one: the module cache keeps the chunk, so it is not download time. Paraglide has neither instance nor load, so none.
- Cold starts repeat in one process, as on a server: Parla's instances of the same options share what the first loaded.
- From 0 to 999 Parla writes integers without `Intl`, and keeps the plural categories it gave; above, it formats them, as ICU says to. i18next and Paraglide print counts unformatted (`1234`, not `1,234`).
- A start is one process importing the library, loading its messages, and formatting a plain, an interpolated and a plural message. The first `Intl.NumberFormat` costs about 8 ms.
- A heap is the library's core and 200 messages, without React.
- Paraglide's per-locale build reloads the page to change locale, and its runtime needs no React binding.
- Lingui's values are `Record<string, unknown>`: it types keys only. With its macros (`` t`Hi ${name}` ``, `<Trans>`) the source text is the message, and tsc never sees the translations.
- react-intl's `MessageArguments` are declared by hand, or by a script of yours: it ships no generator.
- The selector API, `t(($) => $.key)`, is i18next's opt-in `enableSelector`: `true` for i18next, and the lighter `'optimize'` for i18next-icu. `'optimize'` takes exact keys, so not i18next's plurals.
- Plural syntax differs (`_one` keys, ICU, MF2 selectors); output is the same.
