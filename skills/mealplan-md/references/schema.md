# Plan JSON

One plan is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Units are in [units.md](units.md).

## Plan

| Field | Required | What it holds |
| --- | --- | --- |
| `title` | yes | The name of the plan. Up to 120 characters. |
| `weekStart` | yes | The first day, `YYYY-MM-DD`. |
| `household` | yes | How many people eat, 1 to 20. |
| `days` | yes | 1 to 7 days from `weekStart`. Each is `{ "meals": [...], "note": "..." }`. |
| `lang` | no | Language tag. Default `en`. Built in: English, Portuguese, Arabic. `ar`, `he`, `fa`, `ur` set right to left. |
| `theme` | no | `farmhouse`, `grid`, `family`, `chalkboard` or `bento`. Default `farmhouse`. |
| `paper` | no | Planner paper, landscape: `a4`, `letter`, `a3`. Default `a4`. Cards follow: half letter with `letter`, A5 otherwise. |
| `list` | no | `a5` (default) or `phone`. |
| `system` | no | `metric` (default) or `us`. See [units.md](units.md). |
| `pantry` | no | Item names already at home. Kept off the list. |
| `prepAhead` | no | Batch-cook tasks. See below. |
| `notes` | no | A note for the foot of the planner. 400 characters. |
| `labels` | no | Replacement words for the labels the engine prints, such as `{ "toBuy": "Shop" }`. Needed only for languages other than English, Portuguese and Arabic. Keys: see `skills/mealplan-md/scripts/lib/strings.mjs`. |

## Meal

| Field | Required | What it holds |
| --- | --- | --- |
| `slot` | yes | `suhoor`, `breakfast`, `lunch`, `snacks`, `iftar` or `dinner`. |
| `recipe` | yes | The recipe name. |
| `id` | no | Lower-case letters, digits, hyphens. Needed when a leftover or a prep task points here. |
| `servings` | no | The quantities are for this many. Default: `household`. |
| `time` | no | Minutes. |
| `tags` | no | Up to 6 dietary words: `vegetarian`, `vegan`, `halal`, `gluten-free`, `nut-free`. Use only what is true. Words that read as health claims draw a warning. |
| `ingredients` | no | `{ "item", "aisle", "qty", "unit", "note" }`. `qty`, `unit`, `note` are optional. |
| `method` | no | Up to 15 short steps, for the recipe card. |
| `prep` | no | Prep notes for the card. |
| `nutrition` | no | Only what the user gave, such as "the pack says 410 kcal a serving". The engine never works nutrition out. |
| `leftoverOf` | no | The `id` of an earlier meal. This meal eats its leftovers. The cooked meal's cell says "Cook extra for ...". |

`aisle` is one of: `produce`, `bakery`, `meat-fish`, `dairy-eggs`, `frozen`, `tins-jars`, `dry-goods`, `spices-oils`, `drinks`, `other`. The list prints them in that order.

A meal with no ingredients adds nothing to the shopping list. A leftover meal needs none.

## Prep ahead

```json
{ "task": "Cook the dal and rice", "day": -1, "minutes": 40, "handsOff": false, "for": ["dal"] }
```

`day` is 0 for `weekStart` and -1 for the day before. `handsOff: true` means the cook can walk away; those minutes stay out of the day's active total. `for` lists meal ids. The timeline prints under the planner, and each recipe card shows its own tasks.

## Outputs

| Command | File | Page |
| --- | --- | --- |
| `render --kind planner` | `<name>-planner.html` | One landscape page, A4, Letter or A3. |
| `render --kind list` | `<name>-list.html` | One A5 page, or a phone web page with tick-offs saved in the browser. |
| `render --kind cards` | `<name>-cards.html` | One recipe card per cooked meal, one page each. A repeated recipe gets one card. |

## Example

```json
{
  "title": "Spring week at home",
  "weekStart": "2026-03-02",
  "household": 4,
  "pantry": ["olive oil", "salt"],
  "days": [
    {
      "meals": [
        {
          "id": "dal", "slot": "dinner", "recipe": "Red lentil dal", "servings": 8, "time": 35, "tags": ["vegan"],
          "ingredients": [
            { "item": "red lentils", "qty": 400, "unit": "g", "aisle": "dry-goods" },
            { "item": "garlic", "qty": 4, "unit": "cloves", "aisle": "produce" }
          ]
        }
      ]
    },
    { "meals": [{ "slot": "lunch", "recipe": "Dal, reheated", "leftoverOf": "dal" }] }
  ]
}
```
