# AGENTS.md

Parla vs other i18n libraries on the same 200 messages: size, speed, start, type-check time, heap.

## Rules

- **Parla comes from npm**, at the version in `libraries/parla/package.json`, as a consumer gets it: so do CI and every committed run.
- **`pnpm parla:update` is for local runs of an unpublished Parla**: it packs `../parla` into `.packs/` and overrides the workspace. Commit none of it; `pnpm parla:npm` goes back.
- **Each library is a workspace**, `libraries/<id>/`: its dependencies, `library.ts` (a `Library`: compile step, size and types entries) and `adapter.js` (`formatter`, `calls`). `variants` adds other typings' rows. The harness is `src/`: `measure/` takes the numbers, `report/` draws them as tables, images and deltas, and the rest of `src/` is what both share; the root holds configs, `README.md` and `results/`.
- **A library counts only once `formatting.spec.ts` passes for it.**
- **A new library is a folder, a line** in `libraryIds` (`src/versions.ts`) **and one** in `libraries` (`src/libraries.ts`), its syntax in `src/fixtures.js` unless it is ICU, and its logo's color in `brand` (`src/report/overview.ts`), or its bars stay gray. `benchmark` in its `package.json` names the package whose version it shows.
- **Each library runs as its docs say to ship it**: no setup that costs it what a documented option saves. The README's Setup table says which.
- **Compile steps are `setup` in `library.ts`** and write to `libraries/<id>/.tmp/`, wiped before.
- **Everything measured is a production build** (`src/build.ts`, Rolldown): `setup` bundles each `adapter.js` into `.tmp/build/`, which vitest loads unprocessed. Through vitest's transform an `import()` costs 50× more.
- **`adapter.js` imports only what an app would**, and its messages from `.tmp/`: memory.ts counts all of it.
- **Vitest 5 has no global `bench()`**: `test(name, async ({ bench }) => bench.compare(bench('parla', fn), …))`.

## Commands

```sh
pnpm parla:update   # local only: pack ../parla and install it
pnpm parla:npm      # back to the published Parla
pnpm test           # same output everywhere
pnpm bench          # measures everything; writes results/<date>_<Parla>/
pnpm measure        # prints the tables and writes nothing; `types heap` measures only those
pnpm render         # every run's README.md and overview.svg, and the README from the newest
pnpm delta          # from the run before the newest to it; `pnpm delta a b` takes two runs' JSON
pnpm typecheck      # tsc
pnpm lint           # oxlint, type-aware (`lint:fix`)
pnpm format         # oxfmt (`format:check` in CI)
```

## Conventions

- **TypeScript, run by Node as it is**: `import type`, no syntax that emits code. **Two kinds of file stay `.js`**: the probes and what they import (`paths.js`, `fixtures.js`), as stripping types could count in the process they measure; and each `adapter.js`, as it imports from `.tmp/`, which `pnpm typecheck` would need built. Never `.mjs`.
- **pnpm 12, exact versions**; install scripts go in `allowBuilds`.
- **Comments: one line, the reason.**
- **Each oxlint override carries its reason in `oxlint.config.ts`**; an inline disable, after `--`.
- **Reports share one format** (`src/report/tables.ts`): every number through `number`, every metric named by `metricName`, in tables, deltas and charts.
- **Commits: one-line conventional subject**, no body, no co-author.
- **Keep `ci.yml` green, and `bench.yml`**, which runs only when `libraries/parla/package.json` changes, or by hand.
- **A run is `results/<UTC date>_<Parla version>/`**, the commit until Parla is published: `results.json`, written only by `pnpm bench`, and the `README.md` and `overview.svg` drawn from it. `pnpm render` draws them all, and the newest in the README; the pre-commit hook and CI keep them in step. Other versions go in the page: as a name they'd pass the 255-byte limit.
- **A pack's commit is in `.packs/commit`**, as a pack carries the last published version; a run from npm shows none.
