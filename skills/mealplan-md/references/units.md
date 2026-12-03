# Units and the shopping list

The shopping list merges the same item across all meals. It adds quantities only when the units are safe to add. This table is the whole rule. A test keeps it in step with the code.

## Dimensions

| Dimension | Units | Size |
| --- | --- | --- |
| mass | `mg`, `g`, `kg`, `oz`, `lb` | 1 `kg` = 1000 `g`; 1 `oz` = 28.35 `g`; 1 `lb` = 453.6 `g` |
| volume | `ml`, `cl`, `dl`, `l`, `tsp`, `tbsp`, `cup`, `fl oz` | 1 `l` = 1000 `ml`; 1 `dl` = 100 `ml`; 1 `cl` = 10 `ml`; 1 tsp = 5 `ml`; 1 tbsp = 15 `ml`; 1 cup = 240 `ml`; 1 `fl oz` = 29.57 `ml` |
| count | no unit, or `pc`, `pcs`, `piece`, `each`, `unidade`, `حبة` | the item itself: 3 onions, 6 eggs |
| named | any other word: `clove`, `tin`, `bunch`, `slice`, `jar`, `sachet`... | adds only to the same word |

## Rules

- Quantities add inside one dimension. 300 `g` + 0.5 `kg` is 800 `g`.
- Quantities of different dimensions never add. 500 `g` of oats and 2 cups of oats show as "500 g + 2 cups". The engine does not guess a density.
- Named units add only to the same name. 2 cloves + 1 clove is 3 cloves. 2 tins and 1 jar stay apart. English plurals match their singular (`cloves` and `clove`). Other languages must use one spelling.
- A count never adds to a named unit.
- Item names merge without regard to case or extra spaces. "Onions" and "onions " are one item. "Red onions" is another.
- Unit words in English, Portuguese and Arabic are understood: `gramas`, `colher de sopa`, `كيلو`, `ملعقة كبيرة`.

## Shop rounding

Rounding goes up. You cannot shop short.

| Merged amount | Shown as |
| --- | --- |
| under 50 `g` or `ml` | next 5 |
| 50 to 249 | next 10 |
| 250 to 999 | next 50; 1000 shows as 1 `kg` or 1 `l` |
| 1 `kg` or 1 `l` and more | next 0.1 |
| counts and named units | next whole number |
| `tsp`, `tbsp`, `cup` | next ½ (next ¼ for cups) |
| `oz` under a pound | next whole `oz`; a pound and more: next ¼ `lb` |

## Mixed units of one dimension

When one item mixes metric and kitchen units, the plan's `system` field decides: `metric` (default) shows `g`, `kg`, `ml`, `l`; `us` shows `lb`, `oz`, cups, tbsp and tsp. When all entries use one family, the list keeps that family.

## Pantry

Names in `pantry` are skipped, matched the same way as item names. The list prints them at the foot as "Already at home, skip".

## Quantities are as written

The engine never rescales. Quantities in a meal are for that meal's `servings`. A recipe that repeats lists its ingredients each time it needs shopping for, or once for the whole batch.
