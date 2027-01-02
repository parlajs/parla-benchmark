# Results 2026-12-06_0.2.0

![Bar charts of each metric below, per library](overview.svg)

2026-12-06 13:35 UTC, Apple M3, darwin-arm64. Ratios are against Parla.

Versions: @formatjs/cli 6.23.1, @inlang/paraglide-js 3.2.2, @inlang/plugin-message-format 4.6.2, @lingui/cli 6.12.0, @lingui/core 6.12.0, @lingui/react 6.12.0, @marcalexiei/oxfmt-config 2.0.1, @marcalexiei/oxlint-config 1.11.0, @parlajs/compiler 0.2.0, @parlajs/core 0.2.0, @parlajs/format-icu 0.2.0, @parlajs/react 0.2.0, @types/node 26.6.7, i18next 27.2.7, i18next-icu 2.7.1, intl-messageformat 12.2.1, lefthook 2.2.1, oxfmt 0.80.0, oxlint 1.96.0, oxlint-tsgolint 7.0.2009, react 19.3.1, react-dom 19.3.1, react-i18next 18.0.3, react-intl 12.2.1, rolldown 1.2.19, typescript 7.0.2, vitest 5.1.1.

## Runtime (minified, React excluded)

|                                                           |     min |    gzip |  brotli |
| --------------------------------------------------------- | ------: | ------: | ------: |
| @parlajs/react 0.2.0, includes core                       |  8.2 kB |  3.5 kB |  3.2 kB |
| i18next 27.2.7 + react-i18next 18.0.3                     | 54.6 kB | 17.6 kB | 15.9 kB |
| i18next 27.2.7 + react-i18next 18.0.3 + i18next-icu 2.7.1 | 95.5 kB | 30.0 kB | 26.5 kB |
| react-intl 12.2.1 (without the ICU parser)                | 22.5 kB |  6.8 kB |  6.1 kB |
| @lingui/core 6.12.0 + @lingui/react 6.12.0                | 10.0 kB |  4.1 kB |  3.7 kB |
| paraglide 3.2.2 (generated runtime, no React binding)     |  3.2 kB |  1.6 kB |  1.4 kB |

## One locale, one namespace (200 messages)

|                                                                     |     raw |   gzip | brotli |
| ------------------------------------------------------------------- | ------: | -----: | -----: |
| parla 0.2.0 compiled chunk (minified JS)                            | 12.2 kB | 1.2 kB | 0.8 kB |
| i18next 27.2.7 JSON (`{{var}}`, `_one`/`_other` plurals)            | 10.9 kB | 1.2 kB | 0.7 kB |
| i18next-icu 2.7.1 JSON (ICU strings, parsed in the browser)         | 10.6 kB | 1.1 kB | 0.7 kB |
| react-intl 12.2.1 JSON (precompiled ASTs)                           | 20.3 kB | 1.2 kB | 0.8 kB |
| lingui 6.12.0 compiled catalog (minified JS)                        | 11.8 kB | 1.1 kB | 0.8 kB |
| paraglide 3.2.2 message functions (minified JS, one locale's build) | 12.2 kB | 0.8 kB | 0.5 kB |

## Type-check (TypeScript 7.0.2, median of 5 runs)

|                                 | check time | total time | memory |  types | instantiations |
| ------------------------------- | ---------: | ---------: | -----: | -----: | -------------: |
| baseline (200 string literals)  |       0 ms |      19 ms |  24 MB |    945 |              1 |
| parla 0.2.0                     |       1 ms |      19 ms |  25 MB |  1,061 |            317 |
| i18next 27.2.7                  |      57 ms |      76 ms |  48 MB | 14,033 |         90,144 |
| i18next 27.2.7, selector API    |      51 ms |      72 ms |  38 MB | 11,959 |         85,654 |
| i18next-icu 2.7.1               |      58 ms |      77 ms |  48 MB | 14,257 |         91,829 |
| i18next-icu 2.7.1, selector API |      42 ms |      61 ms |  38 MB | 11,596 |         53,125 |
| react-intl 12.2.1               |      20 ms |      42 ms |  39 MB |  6,956 |         17,997 |
| lingui 6.12.0                   |       1 ms |      22 ms |  25 MB |  1,619 |              9 |
| paraglide 3.2.2                 |       2 ms |      22 ms |  27 MB |  1,643 |            804 |

## Heap (Node v26.14.0, median of 5 fresh processes)

|                   | loaded | after formatting all 200 |
| ----------------- | -----: | -----------------------: |
| parla 0.2.0       | 151 kB |                   199 kB |
| i18next 27.2.7    | 264 kB |                   468 kB |
| i18next-icu 2.7.1 | 426 kB |                 1,336 kB |
| react-intl 12.2.1 | 511 kB |                   603 kB |
| lingui 6.12.0     | 125 kB |                   177 kB |
| paraglide 3.2.2   | 220 kB |                   287 kB |

## Start (Node v26.14.0, median of 31 fresh processes, counting 3)

|                   |  import |     load | first 3 messages |    total | total, counting 1,234 |
| ----------------- | ------: | -------: | ---------------: | -------: | --------------------: |
| parla 0.2.0       | 0.38 ms |  0.84 ms |          0.34 ms |  1.58 ms |               1.54 ms |
| i18next 27.2.7    | 1.07 ms |  1.16 ms |          1.14 ms |  3.38 ms |               3.34 ms |
| i18next-icu 2.7.1 | 2.24 ms |  1.22 ms |         10.20 ms | 13.68 ms |              13.83 ms |
| react-intl 12.2.1 | 3.35 ms | 10.48 ms |          0.65 ms | 14.53 ms |              14.44 ms |
| lingui 6.12.0     | 0.38 ms |  0.37 ms |          8.69 ms |  9.49 ms |               9.68 ms |
| paraglide 3.2.2   | 1.07 ms |  0.01 ms |          0.30 ms |  1.39 ms |               1.36 ms |

## Throughput (Node v26.14.0, darwin-arm64)

|                                        | parla 0.2.0 |               i18next 27.2.7 |            i18next-icu 2.7.1 |            react-intl 12.2.1 |                lingui 6.12.0 |              paraglide 3.2.2 |
| -------------------------------------- | ----------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: | ---------------------------: |
| plain string                           |    242.4M/s | 940k/s (parla 257.9× faster) | 1.1M/s (parla 223.4× faster) |  44.2M/s (parla 5.5× faster) | 14.2M/s (parla 17.0× faster) | 224.3M/s (parla 1.1× faster) |
| interpolation                          |     78.7M/s | 708k/s (parla 111.1× faster) |  879k/s (parla 89.5× faster) |  966k/s (parla 81.5× faster) |  6.5M/s (parla 12.2× faster) |  83.3M/s (parla 1.1× slower) |
| plural, 0 to 999                       |     66.8M/s | 480k/s (parla 139.3× faster) | 328k/s (parla 203.6× faster) | 379k/s (parla 176.5× faster) |  806k/s (parla 82.9× faster) |  1.8M/s (parla 36.6× faster) |
| plural, 1,000 and up                   |      4.6M/s |   481k/s (parla 9.6× faster) |  342k/s (parla 13.5× faster) |  390k/s (parla 11.9× faster) |   783k/s (parla 5.9× faster) |   1.8M/s (parla 2.6× faster) |
| cold start (create + load + 1 message) |      1.4M/s |   51k/s (parla 27.1× faster) |   42k/s (parla 33.3× faster) |   319k/s (parla 4.3× faster) |   527k/s (parla 2.6× faster) |                         none |
