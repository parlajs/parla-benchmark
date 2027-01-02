# parla-benchmark

[Parla](https://github.com/parlajs/parla) vs i18next, i18next-icu, react-intl, Lingui and Paraglide: size, speed, start, type-check time, heap. Same 200 messages for all (`src/fixtures.js`), one workspace per library (`libraries/`).

```sh
pnpm parla:update   # local only: pack ../parla and install it instead of the published Parla
pnpm parla:npm      # back to the published Parla
pnpm test           # every library formats the same text
pnpm bench          # measures everything; writes results/<date>_<Parla>/ and the results below
pnpm measure        # prints the tables and writes nothing; `types heap` measures only those
pnpm render         # every run's tables and image, and the results below (the pre-commit hook runs it)
pnpm delta          # what changed from the last run to the newest; `a.json b.json` compares any two
```

Parla is the version published on npm, as an app installs it. A pull request that changes Parla's version is measured against its base, in the job summary. One that adds a run gets a comment with what changed since the run before it.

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

![Bar charts of each metric below, per library](results/2027-01-02_0.6.2/overview.svg)

From [`results/2027-01-02_0.6.2`](results/2027-01-02_0.6.2/results.json). 2027-01-02 10:53 UTC, Apple M3, darwin-arm64. Ratios are against Parla.

Versions: @formatjs/cli 7.0.0, @inlang/paraglide-js 3.5.1, @inlang/plugin-message-format 4.6.4, @lingui/cli 6.13.0, @lingui/core 6.13.0, @lingui/react 6.13.0, @marcalexiei/oxfmt-config 2.0.2, @marcalexiei/oxlint-config 1.13.3, @parlajs/compiler 0.7.0, @parlajs/core 0.6.2, @parlajs/format-icu 0.3.2, @parlajs/react 0.4.4, @types/node 26.6.12, i18next 27.2.17, i18next-icu 2.7.1, intl-messageformat 12.2.2, lefthook 2.3.3, oxfmt 0.85.0, oxlint 1.100.0, oxlint-tsgolint 7.1.2000, react 19.3.1, react-dom 19.3.1, react-i18next 18.0.5, react-intl 13.0.1, rolldown 1.6.0, typescript 7.1.2, vitest 5.1.2.

### Runtime (minified, React excluded)

|                                                            |     min |    gzip |  brotli |
| ---------------------------------------------------------- | ------: | ------: | ------: |
| @parlajs/react 0.4.4, includes core                        |  9.7 kB |  4.0 kB |  3.6 kB |
| i18next 27.2.17 + react-i18next 18.0.5                     | 55.9 kB | 18.0 kB | 16.3 kB |
| i18next 27.2.17 + react-i18next 18.0.5 + i18next-icu 2.7.1 | 96.6 kB | 30.3 kB | 26.7 kB |
| react-intl 13.0.1 (without the ICU parser)                 | 22.8 kB |  6.8 kB |  6.1 kB |
| @lingui/core 6.13.0 + @lingui/react 6.13.0                 | 10.1 kB |  4.2 kB |  3.7 kB |
| paraglide 3.5.1 (generated runtime, no React binding)      |  3.1 kB |  1.5 kB |  1.4 kB |

### One locale, one namespace (200 messages)

|                                                                     |     raw |   gzip | brotli |
| ------------------------------------------------------------------- | ------: | -----: | -----: |
| parla 0.6.2 compiled chunk (minified JS)                            | 12.2 kB | 1.2 kB | 0.8 kB |
| i18next 27.2.17 JSON (`{{var}}`, `_one`/`_other` plurals)           | 10.9 kB | 1.2 kB | 0.7 kB |
| i18next-icu 2.7.1 JSON (ICU strings, parsed in the browser)         | 10.6 kB | 1.1 kB | 0.7 kB |
| react-intl 13.0.1 JSON (precompiled ASTs)                           | 20.3 kB | 1.2 kB | 0.8 kB |
| lingui 6.13.0 compiled catalog (minified JS)                        | 11.8 kB | 1.1 kB | 0.8 kB |
| paraglide 3.5.1 message functions (minified JS, one locale's build) | 12.2 kB | 0.7 kB | 0.5 kB |

### Type-check (TypeScript 7.1.2, median of 5 runs)

|                                 | check time | total time | memory |  types | instantiations |
| ------------------------------- | ---------: | ---------: | -----: | -----: | -------------: |
| baseline (200 string literals)  |       0 ms |      15 ms |  17 MB |    945 |              1 |
| parla 0.6.2                     |       1 ms |      16 ms |  18 MB |  1,058 |            310 |
| i18next 27.2.17                 |      19 ms |      35 ms |  24 MB | 12,292 |         88,874 |
| i18next 27.2.17, selector API   |      31 ms |      46 ms |  24 MB | 12,438 |         76,325 |
| i18next-icu 2.7.1               |      21 ms |      36 ms |  24 MB | 12,542 |         90,555 |
| i18next-icu 2.7.1, selector API |      29 ms |      44 ms |  24 MB | 12,072 |         59,054 |
| react-intl 13.0.1               |      14 ms |      31 ms |  28 MB |  6,961 |         17,997 |
| lingui 6.13.0                   |       1 ms |      16 ms |  18 MB |  1,338 |              9 |
| paraglide 3.5.1                 |       2 ms |      19 ms |  19 MB |  1,643 |            804 |

### Heap (Node v26.15.1, median of 5 fresh processes)

|                   | loaded | after formatting all 200 |
| ----------------- | -----: | -----------------------: |
| parla 0.6.2       | 146 kB |                   191 kB |
| i18next 27.2.17   | 262 kB |                   460 kB |
| i18next-icu 2.7.1 | 420 kB |                 1,315 kB |
| react-intl 13.0.1 | 506 kB |                   596 kB |
| lingui 6.13.0     | 121 kB |                   175 kB |
| paraglide 3.5.1   | 224 kB |                   291 kB |

### Start (Node v26.15.1, median of 31 fresh processes, counting 3)

|                   |  import |     load | first 3 messages |    total | total, counting 1,234 |
| ----------------- | ------: | -------: | ---------------: | -------: | --------------------: |
| parla 0.6.2       | 0.37 ms |  0.88 ms |          0.34 ms |  1.59 ms |               1.61 ms |
| i18next 27.2.17   | 1.07 ms |  1.15 ms |          1.05 ms |  3.31 ms |               3.26 ms |
| i18next-icu 2.7.1 | 2.19 ms |  1.16 ms |          9.82 ms | 13.18 ms |              13.08 ms |
| react-intl 13.0.1 | 3.20 ms | 10.03 ms |          0.60 ms | 13.83 ms |              13.90 ms |
| lingui 6.13.0     | 0.36 ms |  0.36 ms |          8.49 ms |  9.18 ms |               9.23 ms |
| paraglide 3.5.1   | 1.04 ms |  0.01 ms |          0.28 ms |  1.33 ms |               1.33 ms |

### Throughput (Node v26.15.1, darwin-arm64)

|                                        | parla 0.6.2 |              i18next 27.2.17 |            i18next-icu 2.7.1 |            react-intl 13.0.1 |                lingui 6.13.0 |              paraglide 3.5.1 |
| -------------------------------------- | ----------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: |
| plain string                           |    250.0M/s | 2.3M/s (parla 108.2× faster) | 2.0M/s (parla 124.9× faster) |  49.0M/s (parla 5.1× faster) | 15.6M/s (parla 16.1× faster) | 252.6M/s (parla 1.0× slower) |
| interpolation                          |     98.0M/s |  1.2M/s (parla 82.3× faster) |  1.6M/s (parla 62.1× faster) |  1.1M/s (parla 86.8× faster) |  8.7M/s (parla 11.3× faster) |  95.2M/s (parla 1.0× faster) |
| plural, 0 to 999                       |     71.2M/s | 636k/s (parla 112.0× faster) | 409k/s (parla 173.9× faster) | 408k/s (parla 174.7× faster) |  871k/s (parla 81.8× faster) |  1.9M/s (parla 37.7× faster) |
| plural, 1,000 and up                   |      4.7M/s |   623k/s (parla 7.6× faster) |  400k/s (parla 11.8× faster) |  406k/s (parla 11.7× faster) |   833k/s (parla 5.7× faster) |   1.8M/s (parla 2.6× faster) |
| cold start (create + load + 1 message) |      1.6M/s |   56k/s (parla 27.9× faster) |   42k/s (parla 37.2× faster) |   349k/s (parla 4.5× faster) |   589k/s (parla 2.7× faster) |                         none |

<!-- /results -->

## Reading them

- Charts and deltas name sections and columns as the tables do: `Type-check, memory`. A delta shows sizes in bytes, as kB would hide a small change. Sizes and type counts show on any change, the rest above what two runs of one Parla differ by.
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
