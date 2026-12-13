# Himalayas Explorer agent guide

## Purpose

Himalayas Explorer is a source-backed archive interface for exploring
expeditions, peaks, people, and member records. Work should preserve the
project's character: a carefully maintained independent archive with clear
definitions, high information density, and trustworthy interaction states.

## Working principles

- Prioritise exploration, discoverability, historical accuracy, and useful
  routes from aggregates to underlying records.
- Preserve navigation context and make analytical views shareable through URL
  parameters.
- Prefer extending the existing DuckDB, dbt, and static frontend.
- Keep reusable business logic in the transformation layer and avoid duplicating
  metric calculations across pages.
- Avoid global monkey patches, unnecessary runtime DOM manipulation, and new
  dependencies without a clear benefit.
- Keep new data exports backwards-compatible where practical and consider
  download size and browser memory before adding datasets.

## Source of truth

- Make reader-facing markup and copy changes in `src/pages/`.
- Make behavior changes in `src/scripts/` and styling changes in `src/styles/`.
- Keep reusable visual assets in `src/assets/` and reference them explicitly
  from source pages.
- Treat `dist/` as generated output. Run `python3 scripts/build_site.py` after
  source changes and inspect the generated result before committing it.
- Build tooling may perform mechanical packaging work, but must not become a
  second source of reader-facing copy or repair incorrect UI after rendering.

## Data boundary

- The raw archive and generated DuckDB database remain local.
- Public/review deployments may use only approved derived JSON exports.
- Never upload the raw database, archive snapshot, credentials, or local-only
  intermediate data.
- Preserve unrelated or uncommitted changes. Do not overwrite user work.

## Git and collaboration

- Inspect existing work, branches, and open PRs before starting.
- Use separate branches and worktrees for independent issues.
- Keep writable DuckDB databases isolated between worktrees.
- Keep PRs focused and describe the user-visible result first.
- Explain whether a change is source, data-model, export, UI, or deployment
  work, and include validation performed.
- Reference the relevant GitHub issue when one exists.
- Never merge or deploy without explicit user instruction.

## Verification

For frontend changes, run:

```sh
python3 scripts/build_site.py
for f in src/scripts/*.js; do node --check "$f" || exit 1; done
node --test tests/metrics.test.js
git diff --check
```

For data or metric changes, run the relevant dbt models and tests. Add or
update regression tests for fixed behavior, use synthetic fixtures where
appropriate, and verify missing data, zero denominators, empty selections, and
aggregate reconciliation.

For user journeys, inspect the built site in a browser at desktop and narrow
mobile widths. Check direct URLs, refresh, browser history, loading and error
states, keyboard access, console errors, and network requests.

Do not treat a successful build as proof that browser behavior works.

## Related guidance

- `DESIGN.md` — visual identity and anti-AI design guidance.
- `METRICS.md` — business definitions and analytical semantics.
- `tests/` — enforceable correctness and regression checks.
- GitHub Issues — future work and acceptance criteria.
