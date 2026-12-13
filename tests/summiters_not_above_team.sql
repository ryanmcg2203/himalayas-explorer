{{ config(severity='warn') }}

-- The source contains occasional historical and current records where the
-- recorded summiter total exceeds TOTMEMBERS + TOTHIRED. Preserve those source
-- values and surface the discrepancy without blocking a complete rebuild.
select id
from {{ ref('mart_expeditions') }}
where summiters > participants
