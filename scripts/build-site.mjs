// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<kind>.html           every example, every output, in its own theme
//   site/examples/family-week-planner-<theme>.html  the first example's planner in every theme
//   site/shots/ex-<example>.jpg                    each example's planner, as a screenshot
//   site/shots/planner-<theme>.jpg                 the first example's planner in every theme
//   site/shots/list.jpg, card.jpg, phone.jpg       the other outputs of the first example (farmhouse)
//   site/sitemap.xml                               the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderKind } from '../skills/mealplan-md/scripts/lib/render.mjs';
import { validate } from '../skills/mealplan-md/scripts/lib/validate.mjs';
import { KIND_IDS } from '../skills/mealplan-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/mealplan-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/mealplan-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const names = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort().map((f) => path.basename(f, '.json'));
// The first example is the showcase: family-week sorts first.
const docs = Object.fromEntries(names.map((n) => [n, JSON.parse(readFileSync(path.join(root, 'examples', `${n}.json`), 'utf8'))]));
for (const [n, doc] of Object.entries(docs)) {
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${n}: ${errors.join('; ')}`);
}
const showcase = names[0];
const pages = [];
const put = (file, html) => {
  const out = path.join(exDir, file);
  writeFileSync(out, html);
  pages.push(out);
  return out;
};
for (const n of names) for (const k of KIND_IDS) put(`${n}-${k}.html`, renderKind(k, docs[n], {}));
for (const t of THEME_IDS) put(`${showcase}-planner-${t}.html`, renderKind('planner', docs[showcase], { theme: t }));
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1800, height: 1400 }, deviceScaleFactor: 1.5 });
  const shoot = async (file, target, index = 0) => {
    await openCard(page, path.join(exDir, file));
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${file}: the text does not fit the page`);
    await (await page.$$('.sheet'))[index].screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 86 });
    console.log(`shot site/shots/${target}`);
  };
  for (const n of names) await shoot(`${n}-planner.html`, `ex-${n}.jpg`);
  for (const t of THEME_IDS) await shoot(`${showcase}-planner-${t}.html`, `planner-${t}.jpg`);
  await shoot(`${showcase}-list.html`, 'list.jpg');
  // The dal card: the third cooked recipe of the first example.
  await shoot(`${showcase}-cards.html`, 'card.jpg', 2);
  // The phone list: a real phone viewport, with two items ticked so the state shows.
  const phoneFile = path.join(exDir, 'phone-showcase.html');
  writeFileSync(phoneFile, renderKind('list', docs[showcase], { list: 'phone' }));
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await openCard(phone, phoneFile);
  await phone.evaluate(() => document.querySelectorAll('.ph-row input').forEach((b, i) => { if (i === 1 || i === 4 || i === 7) b.click(); }));
  await phone.screenshot({ path: path.join(shotDir, 'phone.jpg'), type: 'jpeg', quality: 86 });
  console.log('shot site/shots/phone.jpg');
  rmSync(phoneFile);
  await browser.close();
}
