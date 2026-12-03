// Engine tests: validation, rendering, direction, schema agreement, themes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/mealplan-md/scripts/lib/validate.mjs';
import { renderKind, renderPreview } from '../skills/mealplan-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/mealplan-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, LIST_IDS, KIND_IDS } from '../skills/mealplan-md/scripts/lib/papers.mjs';
import { AISLES, SLOTS, SYSTEMS } from '../skills/mealplan-md/scripts/lib/plan.mjs';
import { THEMES, THEME_IDS } from '../skills/mealplan-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const ing = (item, qty, unit, aisle = 'produce') => ({ item, qty, unit, aisle });
const base = () => ({
  title: 'Week',
  weekStart: '2026-03-02',
  household: 2,
  days: [{ meals: [{ id: 'a', slot: 'dinner', recipe: 'Dal', ingredients: [ing('lentils', 200, 'g', 'dry-goods')] }] }, { meals: [{ slot: 'lunch', recipe: 'Dal again', leftoverOf: 'a' }] }],
});
const errs = (doc) => validate(doc).errors.join('\n');

test('there are at least five examples, and every one is valid without warnings', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)), { errors: [], warnings: [] }, f);
  const langs = examples.map((f) => load(f).lang);
  assert.ok(langs.includes('ar'), 'an Arabic example');
  assert.ok(langs.some((l) => l.startsWith('pt')), 'a Portuguese example');
});

test('validate: the base plan is fine; required, unknown and nested fields fail with a fix', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [] });
  assert.match(errs({}), /"title" is required/);
  assert.match(errs({ ...base(), extra: 1 }), /unknown field "extra"/);
  assert.match(errs({ ...base(), weekStart: '2026-02-30' }), /real date/);
  assert.match(errs({ ...base(), household: 0 }), /"household" is 0/);
  assert.match(errs({ ...base(), household: 2.5 }), /whole number/);
  assert.match(errs({ ...base(), theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base(), paper: 'a6' }), /"paper" is "a6"/);
  assert.match(errs({ ...base(), lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base(), days: [] }), /"days" has 0 entries/);
  assert.match(errs({ ...base(), days: [{}] }), /"days\[0\].meals" is required/);
  assert.match(errs({ ...base(), days: [{ meals: [] }] }), /no meals/);
  assert.match(errs([]), /one JSON object/);
  const bad = base();
  bad.days[0].meals[0].slot = 'brunch';
  bad.days[0].meals[0].ingredients[0].aisle = 'garden';
  bad.days[0].meals[0].ingredients[0].qty = -1;
  bad.days[0].meals[0].mystery = true;
  const e = errs(bad);
  assert.match(e, /slot" is "brunch"/);
  assert.match(e, /aisle" is "garden"/);
  assert.match(e, /qty" is -1/);
  assert.match(e, /unknown field "mystery"/);
});

test('validate: leftovers, ids and prep tasks link up', () => {
  const doc = base();
  doc.days[1].meals[0].leftoverOf = 'nope';
  assert.match(errs(doc), /no meal has that id/);
  const later = base();
  later.days[0].meals[0].leftoverOf = 'a';
  assert.match(errs(later), /earlier/);
  const dup = base();
  dup.days[1].meals[0].id = 'a';
  assert.match(errs(dup), /used twice/);
  const prep = base();
  prep.prepAhead = [{ task: 'Soak', day: 9, for: ['zzz'] }];
  assert.match(errs(prep), /"prepAhead\[0\].day" is 9/);
  assert.match(errs(prep), /no meal has that id/);
});

test('validate: warnings for health claims, aisle clashes and empty meals', () => {
  const doc = base();
  doc.days[0].meals[0].tags = ['vegan', 'healthy'];
  doc.days[1].meals.push({ slot: 'snacks', recipe: 'Fruit' });
  doc.days[1].meals.push({ slot: 'dinner', recipe: 'Soup', ingredients: [ing('lentils', 1, 'kg', 'tins-jars')] });
  const w = validate(doc).warnings.join('\n');
  assert.match(w, /health claim/);
  assert.match(w, /no ingredients/);
  assert.match(w, /two aisles/);
  assert.deepEqual(validate(doc).errors, []);
});

test('limits count characters, not UTF-16 units', () => {
  const doc = base();
  doc.title = '🌱'.repeat(LIMITS.title);
  assert.deepEqual(validate(doc).errors, []);
  doc.title += '🌱';
  assert.equal(validate(doc).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/mealplan-md.schema.json'), 'utf8');
  assert.equal(fs.readFileSync(path.join(root, 'skills/mealplan-md/schema.json'), 'utf8'), a);
  const s = JSON.parse(a);
  const meal = s.properties.days.items.properties.meals.items.properties;
  const iing = meal.ingredients.items.properties;
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.list.enum, LIST_IDS);
  assert.deepEqual(s.properties.system.enum, SYSTEMS);
  assert.deepEqual(meal.slot.enum, SLOTS);
  assert.deepEqual(iing.aisle.enum, AISLES);
  assert.deepEqual(s.required, REQUIRED);
  assert.equal(s.properties.title.maxLength, LIMITS.title);
  assert.equal(s.properties.notes.maxLength, LIMITS.notes);
  assert.equal(s.properties.household.maximum, LIMITS.household.max);
  assert.equal(s.properties.days.maxItems, LIMITS.days.max);
  assert.equal(meal.recipe.maxLength, LIMITS.recipe);
  assert.equal(meal.ingredients.maxItems, LIMITS.ingredients);
  assert.equal(meal.tags.items.maxLength, LIMITS.tags.length);
  assert.equal(meal.nutrition.maxLength, LIMITS.nutrition);
  assert.equal(iing.item.maxLength, LIMITS.item);
  assert.equal(iing.unit.maxLength, LIMITS.unit);
  // Every property the validator allows is in the schema.
  assert.deepEqual(Object.keys(meal).sort(), ['id', 'ingredients', 'leftoverOf', 'method', 'nutrition', 'prep', 'recipe', 'servings', 'slot', 'tags', 'time']);
});

test('render: each output has the right sheet, theme, fit script and title', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderKind('planner', base(), { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="sheet planner /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Week<\/title>/);
    }
  }
  assert.match(renderKind('list', base(), {}), /@page\{size:148mm 210mm/);
  assert.match(renderKind('cards', base(), { paper: 'letter' }), /@page\{size:139.7mm 215.9mm/);
  assert.equal((renderKind('cards', base(), {}).match(/class="sheet cardsheet/g) || []).length, 1);
  const phone = renderKind('list', base(), { list: 'phone' });
  assert.match(phone, /class="ph theme-farmhouse"/);
  assert.match(phone, /localStorage/);
  assert.match(phone, /data-fit="ok"/);
});

test('render: options override the document; bad options throw', () => {
  assert.match(renderKind('planner', { ...base(), theme: 'grid' }), /theme-grid/);
  assert.match(renderKind('planner', { ...base(), theme: 'grid' }, { theme: 'bento' }), /sheet planner theme-bento/);
  assert.throws(() => renderKind('planner', base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderKind('planner', base(), { paper: 'a6' }), /unknown paper/);
  assert.throws(() => renderKind('menu', base(), {}), /unknown output/);
  assert.doesNotMatch(renderKind('planner', base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderKind('planner', base()), /fonts\.googleapis/);
  const noCards = { ...base(), days: [{ meals: [{ slot: 'lunch', recipe: 'Out' }] }] };
  assert.throws(() => renderKind('cards', noCards), /no recipe cards/);
  assert.deepEqual(KIND_IDS, ['planner', 'list', 'cards']);
});

test('planner shows leftovers, cook-extra notes, tags and the prep timeline', () => {
  const doc = base();
  doc.days[0].meals[0].tags = ['vegan'];
  doc.prepAhead = [{ task: 'Cook lentils', day: -1, minutes: 30, for: ['a'] }];
  const html = renderKind('planner', doc, {});
  assert.match(html, /Leftovers from Mon dinner/);
  assert.match(html, /Cook extra for Tue lunch/);
  assert.match(html, /<span class="tag" dir="ltr">vegan<\/span>/);
  assert.match(html, /Prep ahead/);
  assert.match(html, /Cook lentils/);
  assert.match(html, /for Mon dinner/);
});

test('preview: one sheet per theme, three by default, with labels', () => {
  const html = renderPreview('planner', base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  const all = renderPreview('planner', base(), { themes: THEME_IDS });
  for (const id of THEME_IDS) assert.match(all, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview('cards', base(), { themes: ['grid'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('ramadan-iftar.json');
  for (const kind of KIND_IDS) {
    const html = renderKind(kind, ar, {});
    assert.match(html, /<html lang="ar" dir="rtl"/, kind);
    if (kind !== 'list') assert.match(html, /شوربة عدس/, kind);
    else assert.match(html, /عدس أصفر/);
  }
  assert.match(renderKind('planner', ar, {}), /الإفطار/);
  assert.match(renderKind('planner', ar, {}), /dir="rtl">شوربة عدس مع فتوش/);
  const pt = renderKind('planner', load('semana-portuguesa.json'), {});
  assert.match(pt, /Bacalhau com natas/);
  assert.match(pt, /Almoço/);
  assert.match(pt, /<html lang="pt-PT" dir="ltr"/);
  const jp = { ...base(), title: '週間献立', lang: 'ja', days: [{ meals: [{ slot: 'dinner', recipe: '味噌汁', ingredients: [ing('豆腐', 1, '丁')] }] }] };
  assert.match(renderKind('planner', jp, {}), /味噌汁/);
  assert.match(renderKind('list', jp, {}), /豆腐/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2);
    for (const rule of t.css.split('}\n').map((r) => r.trim()).filter(Boolean)) {
      assert.ok(rule.includes(`.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
