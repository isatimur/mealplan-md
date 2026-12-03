// Prove the print layout: render every example in every theme and every output
// (planner on A4, Letter and A3; shopping list on A5; recipe cards on A5 and half letter),
// print each to PDF in Chromium, and require one page per sheet with text that fits.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderKind } from '../skills/mealplan-md/scripts/lib/render.mjs';
import { validate } from '../skills/mealplan-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/mealplan-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/mealplan-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;

// What to print: [kind, paper]. Cards follow the planner paper, so a4 stands for A5 and letter for half letter.
const JOBS = [...PAPER_IDS.map((p) => ['planner', p]), ['list', 'a4'], ['cards', 'a4'], ['cards', 'letter']];

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const [kind, paper] of JOBS) {
      const name = `${path.basename(file, '.json')}-${theme}-${kind}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderKind(kind, doc, { theme, paper, list: 'a5' }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const fit = await page.evaluate(() => {
        const sheets = [...document.querySelectorAll('.sheet')];
        return { fit: document.documentElement.dataset.fit, sheets: sheets.length, scale: Math.min(...sheets.map((s) => Number(s.dataset.scale || 0))) };
      });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const ok = pages === fit.sheets && fit.fit === 'ok' && fit.scale >= MIN_SCALE;
      total++;
      if (!ok) failures++;
      if (!ok || process.env.VERBOSE) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'} for ${fit.sheets} sheet${fit.sheets === 1 ? '' : 's'}, fit=${fit.fit}, scale=${fit.scale}`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print one page per sheet at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
