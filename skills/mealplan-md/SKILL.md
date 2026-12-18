---
name: mealplan-md
description: Plan a week of meals with the user, then make a fridge planner (A4, Letter or A3 landscape), a shopping list merged and sorted by aisle (A5 page or phone page with tick-offs) and recipe cards, as print-ready HTML. Use when the user wants a meal plan, a weekly menu for the fridge, a grocery list from recipes, batch-cook prep, or an iftar or family week planned. Works in English, Portuguese, Arabic and other languages.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/mealplan-md/
  repository: https://github.com/isatimur/mealplan-md
---

# mealplan-md

Plan the user's week of meals. Write one JSON file. The engine makes three outputs from it: a weekly fridge planner, a shopping list that merges every ingredient and sorts it by aisle, and recipe cards. Each is one HTML file the user opens and prints, or saves as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/mealplan-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/mealplan-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/mealplan-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/mealplan-md.mjs`.

## Rules

- **Never invent facts.** Use the recipes, quantities and times the user gives. If you propose meals, say they are suggestions. Ask for what is missing: household size, week start, allergies.
- **No health or nutrition claims.** Do not write "healthy", "low calorie" or calorie counts. Put a number in `nutrition` only when the user gave it. Tags are dietary words that are true: `vegetarian`, `vegan`, `halal`, `gluten-free`, `nut-free`. If unsure a recipe fits a tag, leave it off.
- **Quantities are for the meal's servings.** The engine adds and rounds; it never rescales. Write each recipe's amounts for the number of people it feeds.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write in the user's language. Set `lang`. Arabic, Hebrew, Persian and Urdu read right to left. English, Portuguese and Arabic labels are built in. For another language, add `labels` (see [references/schema.md](references/schema.md)).

## Workflow

### 1. Collect the plan

Ask in one message for what you do not have: household size, the first day of the week, which meals per day (breakfast, lunch, dinner, snacks; `suhoor` and `iftar` for Ramadan), diets and dislikes, what is already in the pantry, units (metric or US), language, paper size (A4, Letter or A3) and whether the shopping list is for paper (A5) or a phone.

If the user says "no questions", take the defaults: A4, metric, A5 list, `farmhouse`, the user's language. Say which defaults you took.

### 2. Write the JSON

Write `plan.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md); the unit rules are in [references/units.md](references/units.md).

- Give a meal an `id` when a later meal eats its leftovers (`leftoverOf`) or a prep task serves it.
- Cook a double batch on one day and give the extra to a later meal with `leftoverOf`. The planner then says "Cook extra for Tue lunch".
- Put batch-cook work in `prepAhead`. Use `day: -1` for the day before the week. Mark waiting time `handsOff: true`.
- Give every ingredient an `aisle`. Use the same name for the same item everywhere, so the list merges it.
- List the staples the user already owns in `pantry`.

### 3. Validate

```bash
node "ENGINE" validate plan.json
```

Fix every error. Read the warnings. A health-claim tag, an item in two aisles and a meal with no ingredients each draw one.

### 4. Check the shopping list

```bash
node "ENGINE" shop plan.json
```

Read the merged list with the user's plan in mind. Check that amounts look right, nothing is missing and the pantry skip line is correct.

### 5. Show the themes

Skip this when the user named a theme. Otherwise pick three that fit and let the user choose. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview plan.json --themes farmhouse,family,bento
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 6. Render and open

```bash
node "ENGINE" render plan.json --theme farmhouse --paper a4 --out-dir out
```

This writes `plan-planner.html`, `plan-list.html` and `plan-cards.html` into `out/`. Use `--kind planner`, `list` or `cards` with `--out file.html` for one. Use `--list phone` for the phone shopping page, which keeps tick-offs in the browser.

To print: margins "None", "Background graphics" on, scale 100%. `node "ENGINE" pdf out/plan-planner.html` writes a PDF when Playwright is installed. If it is not, tell the user to print from the browser.

## Report back

Tell the user where the files are, the theme and paper, how many items are on the list, what the pantry skipped, and any warnings. Keep it short.

## Troubleshooting

- **Text looks small.** The week is full, so the text shrank to fit one page. Use A3, or move some prep to the notes.
- **Fonts look plain offline.** Themes load Google Fonts. `--no-webfonts` skips the link on purpose.
- **An item shows two amounts, such as "500 g + 2 cups".** Weight and volume never add. Give both entries the same kind of unit.
- **An item appears twice.** The names differ ("onion" and "onions"). Use one spelling.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past mealplan-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/mealplan-md.

- `recipe-md`, when the plan's dishes need full recipe cards: `/plugin install recipe-md@artifacts`
- `nutrition-md`, when the meals need nutrition labels: `/plugin install nutrition-md@artifacts`
- `workout-md`, when the meals go with a training plan: `/plugin install workout-md@artifacts`
