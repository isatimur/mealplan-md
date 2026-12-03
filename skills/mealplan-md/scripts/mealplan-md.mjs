#!/usr/bin/env node
// mealplan-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderKind, renderPreview, sheetFor, PREVIEW_THEMES } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, LIST_IDS, DEFAULT_LIST, KIND_IDS, KIND_CHOICES } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';
import { shoppingList, prepTimeline, planText } from './lib/plan.mjs';

export const VERSION = '0.1.0';

const HELP = `mealplan-md ${VERSION}: a week of meals to a fridge planner, a shopping list and recipe cards

Usage:
  mealplan-md validate <plan.json>
  mealplan-md render   <plan.json> [--kind all|planner|list|cards] [--theme <id>] [--paper a4|letter|a3]
                       [--list a5|phone] [--out file.html | --out-dir folder]
  mealplan-md preview  <plan.json> [--kind planner|list|cards] [--themes a,b,c] [--paper a4|letter|a3] [--out previews.html]
  mealplan-md shop     <plan.json> [--json]     (the merged shopping list and prep timeline, as text)
  mealplan-md pdf      <file.html> [--out file.pdf]     (needs Playwright)
  mealplan-md themes [--json]
  mealplan-md help | --version

Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}); recipe cards are A5, or half letter with letter.
List:   ${LIST_IDS.join(', ')} (default ${DEFAULT_LIST}); phone is a web page with tick-offs.
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the plan JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

const baseName = (file) => path.basename(file).replace(/\.json$/i, '');

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const kind = option(args.kind, KIND_CHOICES, 'kind') || 'all';
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const list = option(args.list, LIST_IDS, 'list') || doc.list || DEFAULT_LIST;
      if (args.out !== undefined && typeof args.out !== 'string') throw new UsageError('--out needs a file name.');
      if (args['out-dir'] !== undefined && typeof args['out-dir'] !== 'string') throw new UsageError('--out-dir needs a folder name.');
      if (kind === 'all' && args.out) throw new UsageError('--out names one file, but "all" writes three. Use --out-dir <folder>, or pick one --kind.');
      const dir = typeof args['out-dir'] === 'string' ? args['out-dir'] : path.dirname(file);
      for (const k of kind === 'all' ? KIND_IDS : [kind]) {
        const out = typeof args.out === 'string' ? args.out : path.join(dir, `${baseName(file)}-${k}.html`);
        write(out, renderKind(k, doc, { theme, paper, list, webfonts }));
        const what = k === 'list' ? (list === 'phone' ? 'phone page' : 'A5') : sheetFor(k, doc, { paper }).label;
        process.stdout.write(`wrote ${out}: ${k}, theme ${theme}, ${what}\n`);
      }
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const kind = option(args.kind, KIND_IDS, 'kind') || 'planner';
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : PREVIEW_THEMES;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const out = typeof args.out === 'string' ? args.out : path.join(path.dirname(file), `${baseName(file)}-previews.html`);
      write(out, renderPreview(kind, doc, { themes, paper, webfonts }));
      process.stdout.write(`wrote ${out}: ${kind} in ${themes.length} theme${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'shop': {
      const doc = checked(file);
      if (args.json) {
        process.stdout.write(JSON.stringify({ shopping: shoppingList(doc), prep: prepTimeline(doc) }, null, 2) + '\n');
      } else process.stdout.write(planText(doc));
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(11)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
