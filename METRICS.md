# Himalayas Explorer metric guide

## Grain

Every dataset and metric must state its grain before implementation. Keep
these concepts distinct:

- expedition records;
- expedition-participant rows;
- provisional unique-person groups;
- summit records; and
- aggregate peak, season, era, or year results.

One person can appear on multiple expeditions. A participant-row count is not a
unique-person count, and a summit count is not an expedition count.

## Aggregation

- Calculate rates from summed numerators and denominators, not averages of
  row-level rates.
- Never silently convert missing values to zero. Preserve unknown or unrecorded
  states unless the metric definition explicitly requires a zero.
- Document exclusions, denominators, and population choices beside the metric
  contract and in the reader-facing explanation when needed.
- Verify new metrics against existing source totals and reconcile chart, table,
  and summary values.

## Source status

- Preserve disputed ascents and provisional identity classifications.
- Exclude synthetic and easter-egg records from analytical calculations.
- Keep source outcomes and reader-facing labels semantically aligned; fix
  derived labels in dbt models or export contracts rather than post-build HTML
  rewrites.

## Data engineering

- Prefer reusable calculations in DuckDB/dbt rather than page-specific copies.
- Add dbt tests for new models and material business rules.
- Keep new JSON exports backwards-compatible where practical.
- Consider export size and browser memory before adding a dataset.
- Use synthetic fixtures to test missing data, zero denominators, and empty
  selections.
- Document changes to metric definitions and data contracts in the same PR.
