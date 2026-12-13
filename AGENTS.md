# Himalayas Explorer agent guide

## Purpose

Himalayas Explorer is a small, source-backed archive interface for exploring
expeditions, peaks, people, and member records. The product should feel like a
carefully maintained independent archive: quiet visual design, high
information density, clear definitions, and trustworthy interaction states.

## Product principles

- Prioritise exploration, discoverability, and historical accuracy.
- Give aggregates a route to their underlying records wherever practical.
- Preserve filters and navigation context when moving between pages.
- Make analytical views shareable through URL parameters.
- Borrow useful interaction patterns from established data products such as
  Our World in Data, FBref, ProCyclingStats, and Stathead while retaining this
  project's visual identity.

## Source of truth

- Make reader-facing copy and markup changes in `src/pages/`.
- Make behavior changes in `src/scripts/` and styling changes in
  `src/styles/`.
- Treat `dist/` as generated output. Run `python3 scripts/build_site.py` after
  source changes and inspect the generated result before committing it.
- `scripts/build_site.py` may perform mechanical packaging work such as path
  namespacing, shared navigation, and script inclusion. It must not rewrite
  reader-facing copy or repair incorrect UI after the page is rendered.
- Do not use `html.replace`, text walkers, or mutation observers to hide a
  source defect. Fix the markup, model, or renderer that produced it.
- Keep reusable visual assets in `src/assets/` and reference them explicitly
  from source pages.

## Data boundary

- The raw archive and generated DuckDB database remain local.
- Public/review deployments may use only the approved derived JSON exports
  already intended for publication.
- Never upload the raw database, archive snapshot, credentials, or local-only
  intermediate data.
- If a label or definition is data-derived, prefer fixing it in the dbt model
  or export contract. If a UI display needs a stable interpretation, make that
  mapping explicit in the page renderer rather than silently rewriting HTML.

## Data integrity

- Define the grain of every new dataset and metric explicitly.
- Distinguish expeditions, participant rows, unique people, and summits.
- Calculate aggregate rates from summed numerators and denominators.
- Never silently convert missing values to zero.
- Preserve disputed ascents and provisional identity classifications.
- Exclude synthetic and easter-egg records from analytical calculations.
- Verify new metrics against existing source totals.
- Document changes to metric definitions and data contracts.
- Add dbt tests for new models and material business rules.

## Architecture

- Prefer extending the existing DuckDB, dbt, and static frontend.
- Keep reusable business logic in the data transformation layer.
- Avoid duplicating metric calculations across pages.
- Avoid global monkey patches and unnecessary runtime DOM manipulation.
- Keep new data exports backwards-compatible where practical.
- Consider download size and browser memory before adding datasets.
- Avoid introducing dependencies without a clear benefit.

## UI direction

- Keep the existing dark, restrained visual language, typography, and color
  palette. Do not add illustrations, photography, or decorative color systems
  without a specific product reason.
- Make the data the visual centrepiece. Avoid oversized headings, excessive
  whitespace, repeated explanations, and navigation-redundant content blocks.
- Use one concise archive summary where archive-wide counts are needed. Do not
  give every statistic a subtitle; retain supporting text only when it clarifies
  a denominator, exclusion, or provisional interpretation.
- Prefer plain, human labels. For example, use “No summit, deaths recorded”
  instead of theatrical or ambiguous outcome language.
- Identity matching is provisional. Keep the methodology available, but use a
  compact inline notice or expandable explanation rather than a dominant
  warning panel.

## Interaction and state

- Every URL-controlled filter must have one canonical default and an explicit
  allow-list of valid values.
- Apply URL state after asynchronously loaded options exist. A selected peak
  must affect the chart, totals, and subtitle—not merely the dropdown.
- Preserve grouping choices such as `era` across reloads.
- Headings and captions must be generated from the current measure, grouping,
  and population. Do not leave a static heading that contradicts the chart.
- Render explanatory captions at the same source that renders the chart. Do
  not generate an incorrect caption and then remove it from another script.
- Chart/table switches must preserve usable dimensions and rerender when the
  visible chart becomes available or the viewport changes.
- Use accessible focus states, keyboard-operable controls, meaningful labels,
  and `aria-sort`/`aria-pressed` where applicable.

## Verification

For UI or frontend changes, run:

```sh
python3 scripts/build_site.py
for f in src/scripts/*.js; do node --check "$f" || exit 1; done
node --test tests/metrics.test.js
git diff --check
```

Then inspect the built site in a browser at desktop width and at a narrow
mobile width. Verify at minimum:

- initial data loads without console errors or blank charts;
- direct links with filters (especially a named peak and `split=era`) produce
  matching dropdowns, totals, chart data, and headings;
- chart/table switching does not squash the chart;
- all visible navigation and data links resolve;
- network requests for scripts, JSON, styles, and favicon return 200;
- loading, empty, and error states remain intelligible.

Do not treat a successful build as proof that the browser behavior works.

For data or metric changes, also run the relevant dbt models and tests, check
zero-denominator and missing-value behavior, and reconcile chart, table, and
summary values against synthetic fixtures and existing source totals.

## Git and parallel development

- Use separate branches and worktrees for independent issues.
- Inspect existing work and open PRs before starting implementation.
- Avoid concurrent changes to shared files where practical.
- Never overwrite unrelated or uncommitted changes.
- Keep writable DuckDB databases isolated between worktrees.
- Reference the relevant GitHub issue in each PR when one exists.
- Never merge or deploy without explicit user instruction.

## Regression testing

- Add a regression test for every fixed bug.
- Add automated browser coverage for critical user journeys when practical.
- Test missing data, zero denominators, and empty selections.
- Test direct URL navigation, refresh, and browser history.
- Use synthetic fixtures for automated tests.

## Pull requests

- Keep PRs focused and describe the user-visible result first.
- Explain whether the change is source, data-model, export, or deployment
  work.
- Include the validation commands run and call out anything not verified,
  especially mobile behavior or live deployment.
- Never commit raw source data or database exports merely to make a local page
  work.
