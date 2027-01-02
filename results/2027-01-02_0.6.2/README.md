# Results 2027-01-02_0.6.2

![Bar charts of each metric below, per library](overview.svg)

2027-01-02 10:53 UTC, Apple M3, darwin-arm64. Ratios are against Parla.

Versions: @formatjs/cli 7.0.0, @inlang/paraglide-js 3.5.1, @inlang/plugin-message-format 4.6.4, @lingui/cli 6.13.0, @lingui/core 6.13.0, @lingui/react 6.13.0, @marcalexiei/oxfmt-config 2.0.2, @marcalexiei/oxlint-config 1.13.3, @parlajs/compiler 0.7.0, @parlajs/core 0.6.2, @parlajs/format-icu 0.3.2, @parlajs/react 0.4.4, @types/node 26.6.12, i18next 27.2.17, i18next-icu 2.7.1, intl-messageformat 12.2.2, lefthook 2.3.3, oxfmt 0.85.0, oxlint 1.100.0, oxlint-tsgolint 7.1.2000, react 19.3.1, react-dom 19.3.1, react-i18next 18.0.5, react-intl 13.0.1, rolldown 1.6.0, typescript 7.1.2, vitest 5.1.2.

## Runtime (minified, React excluded)

|                                                            |     min |    gzip |  brotli |
| ---------------------------------------------------------- | ------: | ------: | ------: |
| @parlajs/react 0.4.4, includes core                        |  9.7 kB |  4.0 kB |  3.6 kB |
| i18next 27.2.17 + react-i18next 18.0.5                     | 55.9 kB | 18.0 kB | 16.3 kB |
| i18next 27.2.17 + react-i18next 18.0.5 + i18next-icu 2.7.1 | 96.6 kB | 30.3 kB | 26.7 kB |
| react-intl 13.0.1 (without the ICU parser)                 | 22.8 kB |  6.8 kB |  6.1 kB |
| @lingui/core 6.13.0 + @lingui/react 6.13.0                 | 10.1 kB |  4.2 kB |  3.7 kB |
| paraglide 3.5.1 (generated runtime, no React binding)      |  3.1 kB |  1.5 kB |  1.4 kB |

## One locale, one namespace (200 messages)

|                                                                     |     raw |   gzip | brotli |
| ------------------------------------------------------------------- | ------: | -----: | -----: |
| parla 0.6.2 compiled chunk (minified JS)                            | 12.2 kB | 1.2 kB | 0.8 kB |
| i18next 27.2.17 JSON (`{{var}}`, `_one`/`_other` plurals)           | 10.9 kB | 1.2 kB | 0.7 kB |
| i18next-icu 2.7.1 JSON (ICU strings, parsed in the browser)         | 10.6 kB | 1.1 kB | 0.7 kB |
| react-intl 13.0.1 JSON (precompiled ASTs)                           | 20.3 kB | 1.2 kB | 0.8 kB |
| lingui 6.13.0 compiled catalog (minified JS)                        | 11.8 kB | 1.1 kB | 0.8 kB |
| paraglide 3.5.1 message functions (minified JS, one locale's build) | 12.2 kB | 0.7 kB | 0.5 kB |

## Type-check (TypeScript 7.1.2, median of 5 runs)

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

## Heap (Node v26.15.1, median of 5 fresh processes)

|                   | loaded | after formatting all 200 |
| ----------------- | -----: | -----------------------: |
| parla 0.6.2       | 146 kB |                   191 kB |
| i18next 27.2.17   | 262 kB |                   460 kB |
| i18next-icu 2.7.1 | 420 kB |                 1,315 kB |
| react-intl 13.0.1 | 506 kB |                   596 kB |
| lingui 6.13.0     | 121 kB |                   175 kB |
| paraglide 3.5.1   | 224 kB |                   291 kB |

## Start (Node v26.15.1, median of 31 fresh processes, counting 3)

|                   |  import |     load | first 3 messages |    total | total, counting 1,234 |
| ----------------- | ------: | -------: | ---------------: | -------: | --------------------: |
| parla 0.6.2       | 0.37 ms |  0.88 ms |          0.34 ms |  1.59 ms |               1.61 ms |
| i18next 27.2.17   | 1.07 ms |  1.15 ms |          1.05 ms |  3.31 ms |               3.26 ms |
| i18next-icu 2.7.1 | 2.19 ms |  1.16 ms |          9.82 ms | 13.18 ms |              13.08 ms |
| react-intl 13.0.1 | 3.20 ms | 10.03 ms |          0.60 ms | 13.83 ms |              13.90 ms |
| lingui 6.13.0     | 0.36 ms |  0.36 ms |          8.49 ms |  9.18 ms |               9.23 ms |
| paraglide 3.5.1   | 1.04 ms |  0.01 ms |          0.28 ms |  1.33 ms |               1.33 ms |

## Throughput (Node v26.15.1, darwin-arm64)

|                                        | parla 0.6.2 |              i18next 27.2.17 |            i18next-icu 2.7.1 |            react-intl 13.0.1 |                lingui 6.13.0 |              paraglide 3.5.1 |
| -------------------------------------- | ----------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: |
| plain string                           |    250.0M/s | 2.3M/s (parla 108.2× faster) | 2.0M/s (parla 124.9× faster) |  49.0M/s (parla 5.1× faster) | 15.6M/s (parla 16.1× faster) | 252.6M/s (parla 1.0× slower) |
| interpolation                          |     98.0M/s |  1.2M/s (parla 82.3× faster) |  1.6M/s (parla 62.1× faster) |  1.1M/s (parla 86.8× faster) |  8.7M/s (parla 11.3× faster) |  95.2M/s (parla 1.0× faster) |
| plural, 0 to 999                       |     71.2M/s | 636k/s (parla 112.0× faster) | 409k/s (parla 173.9× faster) | 408k/s (parla 174.7× faster) |  871k/s (parla 81.8× faster) |  1.9M/s (parla 37.7× faster) |
| plural, 1,000 and up                   |      4.7M/s |   623k/s (parla 7.6× faster) |  400k/s (parla 11.8× faster) |  406k/s (parla 11.7× faster) |   833k/s (parla 5.7× faster) |   1.8M/s (parla 2.6× faster) |
| cold start (create + load + 1 message) |      1.6M/s |   56k/s (parla 27.9× faster) |   42k/s (parla 37.2× faster) |   349k/s (parla 4.5× faster) |   589k/s (parla 2.7× faster) |                         none |
