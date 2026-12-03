// Render a plan to self-contained HTML files, one per output:
//   planner  the weekly fridge planner (landscape sheet)
//   list     the shopping list (A5 sheet, or a phone page with tick-offs)
//   cards    recipe cards, one per page
// Print-ready: @page matches the sheet, and a small inline script shrinks the
// text until it fits (data-fit="ok" on <html>).

import { esc } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, LISTS, DEFAULT_LIST, CARD_PAPERS, cardPaperFor, KIND_IDS } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { BASE_CSS, FIT_SCRIPT, TICK_SCRIPT } from './base-css.mjs';
import { context, planner, listSheet, listPhone, cards } from './views.mjs';
import { langDir } from './text.mjs';

export const PREVIEW_THEMES = THEME_IDS.slice(0, 3);

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function pickList(id) {
  if (!LISTS[id]) throw new Error(`unknown list format "${id}"; use one of: ${Object.keys(LISTS).join(', ')}`);
  return id;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** The sheet size for an output. Cards follow the planner paper: half letter with US Letter, else A5. */
export function sheetFor(kind, doc, opts = {}) {
  const planPaper = opts.paper || doc.paper || DEFAULT_PAPER;
  pickPaper(planPaper);
  if (kind === 'planner') return PAPERS[planPaper];
  return CARD_PAPERS[cardPaperFor(planPaper)] || CARD_PAPERS.a5;
}

function page({ doc, themes, size, body, webfonts, scripts, bodyClass = '', title }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="${size ? 'pending' : 'ok'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
${size ? `@page{size:${size.w}mm ${size.h}mm;margin:0}\n:root{--page-w:${size.w}mm;--page-h:${size.h}mm}` : '@page{margin:12mm}'}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${scripts}</script>
</body>
</html>
`;
}

/** The sheets of one output as an array of HTML strings. */
function sheets(kind, doc, theme, opts) {
  const ctx = context(doc);
  const size = sheetFor(kind, doc, opts);
  if (kind === 'planner') return [planner(ctx, theme, size)];
  if (kind === 'list') return [listSheet(ctx, theme, size)];
  const list = cards(ctx, theme, size);
  if (!list.length) throw new Error('no recipe cards: give at least one meal some ingredients');
  return list;
}

/** Render one output as a complete HTML document. */
export function renderKind(kind, doc, { theme, paper, list, webfonts = true } = {}) {
  if (!KIND_IDS.includes(kind)) throw new Error(`unknown output "${kind}"; use one of: ${KIND_IDS.join(', ')}`);
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const opts = { paper };
  const title = `${doc.title}`;
  if (kind === 'list' && pickList(list || doc.list || DEFAULT_LIST) === 'phone') {
    return page({ doc, themes: [t], size: null, body: listPhone(context(doc), t), webfonts, scripts: TICK_SCRIPT, bodyClass: `phone-page theme-${t.id}`, title });
  }
  const size = sheetFor(kind, doc, opts);
  return page({ doc, themes: [t], size, body: sheets(kind, doc, t, opts).join('\n'), webfonts, scripts: FIT_SCRIPT, title });
}

/** Render the same output in several themes side by side, for the user to pick one. */
export function renderPreview(kind, doc, { themes = PREVIEW_THEMES, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const size = sheetFor(kind, doc, { paper });
  const body = list
    .map((t) => `<figure class="preview">${sheets(kind, doc, t, { paper })[0]}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, size, body, webfonts, scripts: FIT_SCRIPT, title: `${doc.title}: themes` });
}
