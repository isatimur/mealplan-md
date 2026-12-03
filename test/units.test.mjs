// Unit-safe addition and shop rounding. The table in references/units.md must match the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNITS, ALIASES, classify, addUp, formatPart, formatAsWritten, formatQty } from '../skills/mealplan-md/scripts/lib/units.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sum = (entries, system) => addUp(entries, system).parts.map((p) => formatPart(p)).join(' + ');

test('the documented unit table lists every unit and alias in the code', () => {
  const doc = fs.readFileSync(path.join(root, 'skills/mealplan-md/references/units.md'), 'utf8');
  for (const u of Object.keys(UNITS)) assert.ok(doc.includes(`\`${u}\``), `units.md misses the unit ${u}`);
  for (const dim of ['mass', 'volume', 'count', 'named']) assert.ok(doc.includes(dim), dim);
  for (const u of ['tsp', 'tbsp', 'cup']) assert.ok(doc.includes(`1 ${u}`), `units.md gives the size of 1 ${u}`);
  for (const a of ['gram', 'tablespoon', 'colher de sopa', 'غرام']) assert.ok(ALIASES[a], a);
});

test('same dimension adds: grams and kilograms, millilitres and litres', () => {
  assert.equal(sum([{ qty: 300, unit: 'g' }, { qty: 0.5, unit: 'kg' }]), '800 g');
  assert.equal(sum([{ qty: 700, unit: 'g' }, { qty: 0.5, unit: 'kg' }]), '1.2 kg');
  assert.equal(sum([{ qty: 250, unit: 'ml' }, { qty: 1, unit: 'l' }]), '1.3 l');
  assert.equal(sum([{ qty: 2, unit: 'dl' }, { qty: 1, unit: 'cl' }]), '210 ml');
});

test('different dimensions never add: weight and volume stay apart', () => {
  assert.equal(sum([{ qty: 500, unit: 'g' }, { qty: 2, unit: 'cups' }]), '500 g + 2 cups');
  assert.equal(addUp([{ qty: 500, unit: 'g' }, { qty: 200, unit: 'ml' }]).parts.length, 2);
});

test('counts add with counts, named units add only with the same name', () => {
  assert.equal(sum([{ qty: 2 }, { qty: 3, unit: 'pcs' }]), '5');
  assert.equal(sum([{ qty: 2, unit: 'cloves' }, { qty: 1, unit: 'clove' }]), '3 cloves');
  assert.equal(sum([{ qty: 2, unit: 'tins' }, { qty: 1, unit: 'jar' }]), '2 tins + 1 jar');
  assert.equal(sum([{ qty: 2, unit: 'tins' }, { qty: 3 }]), '2 tins + 3');
  assert.equal(classify('Clove ').key, 'named:clove');
});

test('shop rounding goes up, never down', () => {
  assert.equal(sum([{ qty: 3, unit: 'g' }]), '5 g');
  assert.equal(sum([{ qty: 123, unit: 'g' }]), '130 g');
  assert.equal(sum([{ qty: 510, unit: 'g' }]), '550 g');
  assert.equal(sum([{ qty: 960, unit: 'g' }]), '1 kg');
  assert.equal(sum([{ qty: 1.01, unit: 'kg' }]), '1.1 kg');
  assert.equal(sum([{ qty: 1.5 }]), '2');
  assert.equal(sum([{ qty: 1, unit: 'l' }, { qty: 0.0001, unit: 'l' }]), '1.1 l');
});

test('kitchen units keep their own size and use fractions', () => {
  assert.equal(sum([{ qty: 1, unit: 'tsp' }, { qty: 1, unit: 'tsp' }]), '2 tsp');
  assert.equal(sum([{ qty: 1, unit: 'tbsp' }, { qty: 1, unit: 'tsp' }]), '1½ tbsp');
  assert.equal(sum([{ qty: 1, unit: 'cup' }, { qty: 0.5, unit: 'cup' }]), '1½ cups');
  assert.equal(sum([{ qty: 4, unit: 'tbsp' }, { qty: 4, unit: 'tbsp' }]), '8 tbsp');
});

test('mixed kitchen and metric volumes follow the plan system', () => {
  assert.equal(sum([{ qty: 1, unit: 'cup' }, { qty: 100, unit: 'ml' }], 'metric'), '350 ml');
  assert.equal(sum([{ qty: 1, unit: 'cup' }, { qty: 100, unit: 'ml' }], 'us'), '1½ cups');
  assert.equal(sum([{ qty: 8, unit: 'oz' }, { qty: 8, unit: 'oz' }]), '1 lb');
  assert.equal(sum([{ qty: 1, unit: 'lb' }, { qty: 100, unit: 'g' }], 'us'), '1¼ lb');
});

test('missing quantities are loose and do not hide the rest', () => {
  const r = addUp([{ qty: undefined, unit: '' }, { qty: 2, unit: 'g' }]);
  assert.equal(r.loose, true);
  assert.equal(r.parts.length, 1);
  assert.deepEqual(addUp([{}]).parts, []);
});

test('Portuguese and Arabic unit words are understood', () => {
  assert.equal(classify('colheres de sopa').unit, 'tbsp');
  assert.equal(classify('كيلو').unit, 'kg');
  assert.equal(classify('غرام').dim, 'mass');
  assert.equal(formatQty(1.5, 'pt'), '1,5');
  assert.equal(formatAsWritten(2, 'colher de sopa', 'pt'), '2 c. sopa');
  assert.equal(formatAsWritten(500, 'g', 'ar'), '500 غ');
  assert.equal(formatAsWritten(undefined, 'g'), '');
});
