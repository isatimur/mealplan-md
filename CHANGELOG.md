# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `mealplan-md` for Claude Code, Cursor, Codex and other agents. The skill collects the plan, writes a JSON file, validates it, checks the merged list, shows theme previews and renders the pages.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `shop`, `pdf` and `themes`.
- Plan JSON: week start, household size, meals per day with recipe, servings, ingredients (quantity, unit, item, aisle), prep notes, dietary tags as words, leftover links and batch-cook prep tasks.
- Three outputs: a weekly fridge planner (A4, US Letter or A3 landscape), a shopping list (A5 page, or phone web page with tick-offs kept in localStorage) and recipe cards (A5 or half letter).
- Shopping list that merges ingredients with unit-safe addition (same dimension only), rounds up to sensible shop amounts, sorts by aisle and skips pantry items. The rules are in `references/units.md` and covered by tests.
- Prep timeline for batch cooking, shown on the planner and on each recipe card.
- Five themes: `farmhouse`, `grid`, `family`, `chalkboard` and `bento`.
- Six fictional example weeks, including an Arabic Ramadan iftar week and a Portuguese week.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. English, Portuguese and Arabic labels built in. All user text is escaped.
- No nutrition or health claims: the engine prints only what the user gives, and warns about health-claim tags.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/mealplan-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/mealplan-md/releases/tag/v0.1.0
