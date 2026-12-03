# mealplan-md

[![CI](https://github.com/isatimur/mealplan-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/mealplan-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/mealplan-md)](https://github.com/isatimur/mealplan-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/mealplan-md/)

Plan the week's meals with your agent, get a fridge planner and a shopping list sorted by aisle.

![A week planner in the farmhouse theme: seven days, three meals a day, a prep strip below](site/shots/planner-farmhouse.jpg)

mealplan-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/mealplan-md/

## What it does

- Turns a week of meals, written as one small JSON file, into three print-ready pages: a fridge planner, a shopping list and recipe cards.
- Merges the shopping list for you. Same item, same kind of unit: it adds up and rounds to a sensible shop amount. Weight and volume never mix.
- Sorts the list by aisle and skips what is already in your pantry.
- Shows cook-extra and leftover links, and a batch-cook prep timeline.
- Prints the planner on A4, US Letter or A3, the list on A5 or as a phone page with tick-offs, and cards on A5 or half letter.
- Ships five themes, each with its own type and layout.
- Works in English, Portuguese and Arabic out of the box (right to left too). Escapes all user text.
- Makes no nutrition or health claims. It prints only what you give it.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/mealplan-md
/plugin install mealplan-md@mealplan-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/mealplan-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/mealplan-md render plan.json --out-dir out
```

## Ask your agent

> Plan next week's dinners for four of us. Two vegetarian nights, nothing with nuts, and cook a double batch on Monday so Tuesday's lunch is covered.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and check the merged shopping list with you.
4. Show your plan in three themes, so you can pick one.
5. Render the planner, the list and the cards for you to print.

The skill never invents quantities or adds health claims.

## Themes

| | |
| --- | --- |
| ![Farmhouse theme: sage paper, green serif headings and a red gingham band](site/shots/planner-farmhouse.jpg) **farmhouse**: sage paper, gingham band | ![Grid theme: black hairlines, heavy headline and a lime highlight](site/shots/planner-grid.jpg) **grid**: black hairlines, lime highlight |
| ![Family theme: a colour for every day](site/shots/planner-family.jpg) **family**: a colour for every day | ![Chalkboard theme: slate board with chalk lettering in a wooden frame](site/shots/planner-chalkboard.jpg) **chalkboard**: slate and chalk |
| ![Bento theme: rounded tiles on a cool board](site/shots/planner-bento.jpg) **bento**: rounded tiles | |

More in [skills/mealplan-md/references/themes.md](skills/mealplan-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/mealplan-md.mjs <command>`. From anywhere, use `npx github:isatimur/mealplan-md <command>`.

```text
mealplan-md validate <plan.json>
mealplan-md render   <plan.json> [--kind all|planner|list|cards] [--theme farmhouse|grid|family|chalkboard|bento]
                     [--paper a4|letter|a3] [--list a5|phone] [--out file.html | --out-dir folder]
mealplan-md preview  <plan.json> [--kind planner|list|cards] [--themes a,b,c] [--out previews.html]
mealplan-md shop     <plan.json> [--json]
mealplan-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
mealplan-md themes
```

The input format is in [skills/mealplan-md/references/schema.md](skills/mealplan-md/references/schema.md) and [schema/mealplan-md.schema.json](schema/mealplan-md.schema.json). The unit rules for the shopping list are in [skills/mealplan-md/references/units.md](skills/mealplan-md/references/units.md). The six weeks in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, units, plan, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x output prints one page per sheet (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
