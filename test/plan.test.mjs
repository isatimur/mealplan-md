// The shopping list, leftover links and prep timeline, on small plans and on the examples.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { shoppingList, prepTimeline, leftoverLinks, parseDate, dayDate, planText, AISLES } from '../skills/mealplan-md/scripts/lib/plan.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ing = (item, qty, unit, aisle = 'produce') => ({ item, qty, unit, aisle });
const plan = (meals, extra = {}) => ({ title: 'T', weekStart: '2026-03-02', household: 2, days: [{ meals }, { meals: [] }], ...extra });

test('same item merges across meals with unit-safe addition', () => {
  const doc = plan([
    { slot: 'lunch', recipe: 'A', ingredients: [ing('Onions', 2), ing('flour', 300, 'g', 'dry-goods')] },
    { slot: 'dinner', recipe: 'B', ingredients: [ing('onions ', 3), ing('flour', 0.5, 'kg', 'dry-goods'), ing('flour', 1, 'cup', 'dry-goods')] },
  ]);
  const shop = shoppingList(doc);
  const items = Object.fromEntries(shop.aisles.flatMap((a) => a.items).map((i) => [i.item.trim().toLowerCase(), i.text]));
  assert.equal(items.onions, '5');
  assert.equal(items.flour, '800 g + 1 cup');
  assert.equal(shop.itemCount, 2);
});

test('aisles come out in shop order, items in alphabetical order', () => {
  const doc = plan([
    { slot: 'dinner', recipe: 'A', ingredients: [ing('rice', 1, 'kg', 'dry-goods'), ing('milk', 1, 'l', 'dairy-eggs'), ing('zucchini', 2), ing('apples', 3), ing('bread', 1, '', 'bakery')] },
  ]);
  const shop = shoppingList(doc);
  assert.deepEqual(shop.aisles.map((a) => a.id), ['produce', 'bakery', 'dairy-eggs', 'dry-goods']);
  assert.deepEqual(shop.aisles[0].items.map((i) => i.item), ['apples', 'zucchini']);
  const order = shop.aisles.map((a) => AISLES.indexOf(a.id));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('pantry items are skipped and reported', () => {
  const doc = plan([{ slot: 'dinner', recipe: 'A', ingredients: [ing('Olive oil', 2, 'tbsp', 'spices-oils'), ing('salt', undefined, undefined, 'spices-oils'), ing('pasta', 500, 'g', 'dry-goods')] }], { pantry: ['olive oil', 'SALT'] });
  const shop = shoppingList(doc);
  assert.equal(shop.itemCount, 1);
  assert.deepEqual(shop.skipped, ['Olive oil', 'salt']);
});

test('an item with no quantity is listed by name', () => {
  const shop = shoppingList(plan([{ slot: 'dinner', recipe: 'A', ingredients: [{ item: 'parsley', aisle: 'produce' }] }]));
  assert.equal(shop.aisles[0].items[0].text, '');
});

test('the days an item is used in come with it', () => {
  const doc = { ...plan([{ slot: 'dinner', recipe: 'A', ingredients: [ing('leeks', 1)] }]), days: [{ meals: [{ slot: 'dinner', recipe: 'A', ingredients: [ing('leeks', 1)] }] }, { meals: [{ slot: 'dinner', recipe: 'B', ingredients: [ing('leeks', 2)] }] }] };
  assert.deepEqual(shoppingList(doc).aisles[0].items[0].days, [0, 1]);
});

test('leftover links point both ways', () => {
  const doc = {
    title: 'T', weekStart: '2026-03-02', household: 2,
    days: [{ meals: [{ id: 'dal', slot: 'dinner', recipe: 'Dal', ingredients: [ing('lentils', 1, 'kg', 'dry-goods')] }] }, { meals: [{ slot: 'lunch', recipe: 'Dal again', leftoverOf: 'dal' }] }],
  };
  const { extra, byId } = leftoverLinks(doc);
  assert.equal(extra.get('dal')[0].recipe, 'Dal again');
  assert.equal(byId.get('dal').day, 0);
  assert.equal(shoppingList(doc).itemCount, 1);
});

test('prep timeline groups by day, earliest first, and adds only active minutes', () => {
  const doc = {
    title: 'T', weekStart: '2026-03-02', household: 2,
    prepAhead: [
      { task: 'Roast', day: 2, minutes: 40, handsOff: true },
      { task: 'Chop', day: -1, minutes: 20, for: ['a'] },
      { task: 'Boil', day: -1, minutes: 10 },
    ],
    days: [{ meals: [{ id: 'a', slot: 'dinner', recipe: 'A' }] }],
  };
  const t = prepTimeline(doc);
  assert.deepEqual(t.map((d) => d.day), [-1, 2]);
  assert.equal(t[0].activeMinutes, 30);
  assert.equal(t[1].activeMinutes, 0);
  assert.equal(t[0].tasks[0].forMeals[0], 'Mon dinner');
  assert.equal(t[0].dateText, 'Mar 1');
});

test('dates are strict, and the day before the week works', () => {
  assert.equal(parseDate('2026-02-29'), null);
  assert.equal(parseDate('2026-3-1'), null);
  assert.equal(dayDate('2026-03-02', -1).toISOString().slice(0, 10), '2026-03-01');
  assert.equal(dayDate('2026-03-02', 6).toISOString().slice(0, 10), '2026-03-08');
});

test('every example makes a non-empty list whose items all sit in a known aisle', () => {
  const dir = path.join(root, 'examples');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const doc = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const shop = shoppingList(doc);
    assert.ok(shop.itemCount > 10, f);
    assert.ok(shop.aisles.every((a) => AISLES.includes(a.id)), f);
    assert.match(planText(doc), /\[ \]/, f);
  }
});

test('the family example adds across meals', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(root, 'examples/family-week.json'), 'utf8'));
  const flat = Object.fromEntries(shoppingList(doc).aisles.flatMap((a) => a.items).map((i) => [i.item, i.text]));
  assert.equal(flat['rolled oats'], '600 g');
  assert.equal(flat.eggs, '17');
  assert.equal(flat.potatoes, '3.2 kg');
  assert.equal(shoppingList(doc).skipped.includes('honey'), true);
});
