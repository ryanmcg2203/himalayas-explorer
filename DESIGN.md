# Himalayas Explorer design guide

## Visual identity

Himalayas Explorer should feel like a quiet, independent archive: dark,
restrained, typographic, and data-led. Keep the existing serif display type,
compact sans-serif interface text, dark teal surfaces, pale ice accent, muted
labels, and restrained gold/red status colors.

Do not introduce illustrations, photography, gradients as decoration, new font
systems, or additional colour families without a clear product reason.

## Hierarchy and density

- Make charts, tables, and record links the visual centrepiece.
- Keep page headings substantial but compact; avoid oversized hero treatments
  and large empty regions before the data.
- Use concise archive summaries instead of multiple competing KPI cards.
- Remove repeated explanatory copy and navigation-redundant content blocks.
- Do not give every statistic a subtitle. Keep supporting text when it clarifies
  a denominator, exclusion, uncertainty, or provisional interpretation.
- Prefer plain labels such as “No summit, deaths recorded” over dramatic or
  ambiguous language.

## Interaction

- Every aggregate should offer a route to underlying records where practical.
- Preserve filters and navigation context between pages.
- Make analytical views shareable through URL parameters.
- Borrow useful interaction patterns from established data products such as Our
  World in Data, FBref, ProCyclingStats, and Stathead, but retain this visual
  identity.
- Prefer authored markup and renderer-owned state over global patches, text
  walkers, or observers that repair incorrect UI after the fact.
- Keep chart, table, and summary views dimensionally usable at desktop and
  mobile widths.
- Use clear focus states, keyboard-operable controls, meaningful labels, and
  appropriate `aria-sort` and `aria-pressed` states.

## Trust and uncertainty

Identity matching is provisional. Keep methodology available, but use a
compact inline notice or expandable explanation rather than a dominant warning
panel. Disputed records should remain visible without being presented as
settled fact.
