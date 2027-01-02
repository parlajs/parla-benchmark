# Results 2026-12-08_0.2.1

![Bar charts of each metric below, per library](overview.svg)

2026-12-08 22:32 UTC, Apple M3, darwin-arm64. Ratios are against Parla.

Versions: @formatjs/cli 6.23.1, @inlang/paraglide-js 3.2.2, @inlang/plugin-message-format 4.6.2, @lingui/cli 6.12.0, @lingui/core 6.12.0, @lingui/react 6.12.0, @marcalexiei/oxfmt-config 2.0.1, @marcalexiei/oxlint-config 1.11.0, @parlajs/compiler 0.2.1, @parlajs/core 0.2.1, @parlajs/format-icu 0.2.0, @parlajs/react 0.2.1, @types/node 26.6.7, i18next 27.2.7, i18next-icu 2.7.1, intl-messageformat 12.2.1, lefthook 2.2.1, oxfmt 0.80.0, oxlint 1.96.0, oxlint-tsgolint 7.0.2009, react 19.3.1, react-dom 19.3.1, react-i18next 18.0.3, react-intl 12.2.1, rolldown 1.2.19, typescript 7.0.2, vitest 5.1.1.

## Runtime (minified, React excluded)

|                                                           |     min |    gzip |  brotli |
| --------------------------------------------------------- | ------: | ------: | ------: |
| @parlajs/react 0.2.1, includes core                       |  8.3 kB |  3.5 kB |  3.2 kB |
| i18next 27.2.7 + react-i18next 18.0.3                     | 54.6 kB | 17.6 kB | 15.9 kB |
| i18next 27.2.7 + react-i18next 18.0.3 + i18next-icu 2.7.1 | 95.5 kB | 30.0 kB | 26.5 kB |
| react-intl 12.2.1 (without the ICU parser)                | 22.5 kB |  6.8 kB |  6.1 kB |
| @lingui/core 6.12.0 + @lingui/react 6.12.0                | 10.0 kB |  4.1 kB |  3.7 kB |
| paraglide 3.2.2 (generated runtime, no React binding)     |  3.2 kB |  1.6 kB |  1.4 kB |

## One locale, one namespace (200 messages)

|                                                                     |     raw |   gzip | brotli |
| ------------------------------------------------------------------- | ------: | -----: | -----: |
| parla 0.2.1 compiled chunk (minified JS)                            | 12.2 kB | 1.2 kB | 0.8 kB |
| i18next 27.2.7 JSON (`{{var}}`, `_one`/`_other` plurals)            | 10.9 kB | 1.2 kB | 0.7 kB |
| i18next-icu 2.7.1 JSON (ICU strings, parsed in the browser)         | 10.6 kB | 1.1 kB | 0.7 kB |
| react-intl 12.2.1 JSON (precompiled ASTs)                           | 20.3 kB | 1.2 kB | 0.8 kB |
| lingui 6.12.0 compiled catalog (minified JS)                        | 11.8 kB | 1.1 kB | 0.8 kB |
| paraglide 3.2.2 message functions (minified JS, one locale's build) | 12.2 kB | 0.8 kB | 0.5 kB |

## Type-check (TypeScript 7.0.2, median of 5 runs)

|                                 | check time | total time | memory |  types | instantiations |
| ------------------------------- | ---------: | ---------: | -----: | -----: | -------------: |
| baseline (200 string literals)  |       0 ms |      18 ms |  24 MB |    945 |              1 |
| parla 0.2.1                     |       2 ms |      20 ms |  25 MB |  1,061 |            317 |
| i18next 27.2.7                  |      56 ms |      75 ms |  48 MB | 14,033 |         90,144 |
| i18next 27.2.7, selector API    |      49 ms |      67 ms |  38 MB | 11,959 |         85,654 |
| i18next-icu 2.7.1               |      55 ms |      73 ms |  48 MB | 14,257 |         91,829 |
| i18next-icu 2.7.1, selector API |      41 ms |      59 ms |  38 MB | 11,596 |         53,125 |
| react-intl 12.2.1               |      20 ms |      40 ms |  39 MB |  6,956 |         17,997 |
| lingui 6.12.0                   |       1 ms |      19 ms |  25 MB |  1,619 |              9 |
| paraglide 3.2.2                 |       2 ms |      20 ms |  27 MB |  1,643 |            804 |

## Heap (Node v26.14.0, median of 5 fresh processes)

|                   | loaded | after formatting all 200 |
| ----------------- | -----: | -----------------------: |
| parla 0.2.1       | 147 kB |                   194 kB |
| i18next 27.2.7    | 260 kB |                   463 kB |
| i18next-icu 2.7.1 | 422 kB |                 1,331 kB |
| react-intl 12.2.1 | 509 kB |                   600 kB |
| lingui 6.12.0     | 120 kB |                   172 kB |
| paraglide 3.2.2   | 219 kB |                   286 kB |

## Start (Node v26.14.0, median of 31 fresh processes, counting 3)

|                   |  import |     load | first 3 messages |    total | total, counting 1,234 |
| ----------------- | ------: | -------: | ---------------: | -------: | --------------------: |
| parla 0.2.1       | 0.35 ms |  0.77 ms |          0.31 ms |  1.43 ms |               1.43 ms |
| i18next 27.2.7    | 0.97 ms |  1.05 ms |          1.07 ms |  3.10 ms |               3.14 ms |
| i18next-icu 2.7.1 | 2.09 ms |  1.12 ms |          9.65 ms | 12.90 ms |              12.92 ms |
| react-intl 12.2.1 | 3.03 ms | 10.02 ms |          0.55 ms | 13.71 ms |              13.54 ms |
| lingui 6.12.0     | 0.35 ms |  0.32 ms |          8.35 ms |  9.03 ms |               9.02 ms |
| paraglide 3.2.2   | 0.98 ms |  0.01 ms |          0.27 ms |  1.26 ms |               1.28 ms |

## Throughput (Node v26.14.0, darwin-arm64)

|                                        | parla 0.2.1 |               i18next 27.2.7 |            i18next-icu 2.7.1 |            react-intl 12.2.1 |                lingui 6.12.0 |              paraglide 3.2.2 |
| -------------------------------------- | ----------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: |
| plain string                           |    252.6M/s | 1.0M/s (parla 241.3× faster) | 1.2M/s (parla 212.4× faster) |  49.0M/s (parla 5.2× faster) | 15.3M/s (parla 16.5× faster) | 250.0M/s (parla 1.0× faster) |
| interpolation                          |     89.5M/s | 818k/s (parla 109.5× faster) |  1.0M/s (parla 85.5× faster) |  1.1M/s (parla 83.0× faster) |  7.3M/s (parla 12.3× faster) |  95.6M/s (parla 1.1× slower) |
| plural, 0 to 999                       |     67.8M/s | 498k/s (parla 136.2× faster) | 351k/s (parla 193.3× faster) | 393k/s (parla 172.4× faster) |  825k/s (parla 82.1× faster) |  1.9M/s (parla 36.1× faster) |
| plural, 1,000 and up                   |      4.4M/s |   487k/s (parla 9.0× faster) |  343k/s (parla 12.8× faster) |  389k/s (parla 11.3× faster) |   807k/s (parla 5.4× faster) |   1.8M/s (parla 2.4× faster) |
| cold start (create + load + 1 message) |      1.4M/s |   50k/s (parla 27.7× faster) |   41k/s (parla 33.7× faster) |   319k/s (parla 4.3× faster) |   521k/s (parla 2.6× faster) |                         none |
