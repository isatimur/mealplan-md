// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/mealplan-md/scripts/mealplan-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'mealplan-md.mjs');
const ENGINE = path.join(root, 'skills', 'mealplan-md', 'scripts', 'mealplan-md.mjs');
const example = path.join(root, 'examples', 'family-week.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mealplan-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const tiny = { title: 'T', weekStart: '2026-03-02', household: 1, days: [{ meals: [{ slot: 'dinner', recipe: 'Soup', ingredients: [{ item: 'leek', aisle: 'produce', qty: 2 }] }] }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', weekStart: 'soon', household: 2, days: [{ meals: [] }], theme: 'neon' })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /problems/);
  assert.match(bad.stderr, /weekStart/);
  assert.match(run(['validate', write('broken.json', '{ "title": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(tiny))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render all writes three files into --out-dir', () => {
  const dir = path.join(tmp, 'out');
  const r = run(['render', example, '--out-dir', dir]);
  assert.equal(r.status, 0, r.stderr);
  for (const k of ['planner', 'list', 'cards']) assert.ok(fs.existsSync(path.join(dir, `family-week-${k}.html`)), k);
  assert.match(fs.readFileSync(path.join(dir, 'family-week-planner.html'), 'utf8'), /@page\{size:297mm 210mm/);
});

test('render one kind with theme, paper and list flags', () => {
  const out = path.join(tmp, 'x', 'p.html');
  const r = run(['render', example, '--kind', 'planner', '--theme', 'grid', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme grid, US Letter landscape/);
  assert.match(fs.readFileSync(out, 'utf8'), /theme-grid/);
  const phone = path.join(tmp, 'x', 'l.html');
  assert.equal(run(['render', example, '--kind', 'list', '--list', 'phone', '--out', phone]).status, 0);
  assert.match(fs.readFileSync(phone, 'utf8'), /ph-clear/);
});

test('render writes next to the input by default and keeps the input', () => {
  const input = write('note.json', tiny);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note-planner.html')));
  assert.ok(fs.existsSync(path.join(tmp, 'note-cards.html')));
  assert.ok(fs.existsSync(input));
});

test('preview renders the chosen themes, three by default', () => {
  const out = path.join(tmp, 'prev.html');
  assert.equal(run(['preview', example, '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.equal(run(['preview', example, '--themes', 'grid,bento', '--kind', 'list', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('shop prints the merged list; --json prints data', () => {
  const r = run(['shop', example]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\[ \] 600 g rolled oats/);
  assert.match(r.stdout, /Already at home, skip/);
  const j = JSON.parse(run(['shop', example, '--json']).stdout);
  assert.ok(j.shopping.itemCount > 20 && j.prep.length);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--kind', 'menu']).status, 2);
  assert.equal(run(['render', example, '--out', 'a.html']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('a plan with no recipe cards exits 1 and says how to fix it', () => {
  const input = write('nocards.json', { ...tiny, days: [{ meals: [{ slot: 'dinner', recipe: 'Out' }] }] });
  const r = run(['render', input, '--kind', 'cards']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /give at least one meal some ingredients/);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
