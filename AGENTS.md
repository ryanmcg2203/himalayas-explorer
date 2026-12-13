# Himalayas Explorer agent guide

## Purpose

Himalayas Explorer is a small, source-backed archive interface for exploring
expeditions, peaks, people, and member records. The product should feel like a
carefully maintained independent archive: quiet visual design, high
information density, clear definitions, and trustworthy interaction states.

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

## Pull requests

- Keep PRs focused and describe the user-visible result first.
- Explain whether the change is source, data-model, export, or deployment
  work.
- Include the validation commands run and call out anything not verified,
  especially mobile behavior or live deployment.
- Never commit raw source data or database exports merely to make a local page
  work.
