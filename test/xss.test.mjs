// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, output, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderKind, renderPreview } from '../skills/mealplan-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/mealplan-md/scripts/themes/index.mjs';
import { PAPER_IDS, KIND_IDS } from '../skills/mealplan-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A plan with the same text in every user-visible field. */
function plan(t) {
  return {
    title: t,
    weekStart: '2026-03-02',
    household: 2,
    notes: t,
    pantry: [t],
    labels: { toBuy: t },
    prepAhead: [{ task: t, day: 0, minutes: 5, for: ['m'] }],
    days: [
      { note: t, meals: [{ id: 'm', slot: 'dinner', recipe: t, tags: [t], prep: t, nutrition: t, method: [t], ingredients: [{ item: t, aisle: 'produce', qty: 1, unit: t, note: t }, { item: 'x', aisle: 'other', qty: 2, unit: 'g' }] }] },
      { meals: [{ slot: 'lunch', recipe: t, leftoverOf: 'm' }] },
    ],
  };
}

/** The only <script> is the fit or tick script; no tag carries an on* handler or a script URL. */
function assertSafe(page, label) {
  // The theme CSS holds one trusted <svg> data URI (chalk dust); look at the rest of the page.
  const html = page.replace(/<style>[\s\S]*?<\/style>/, '');
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b onmouse/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<script>alert/i, `${label}: injected script`);
  // A script URL is dangerous only in href, src or action. No tag here takes user text in those.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // Quoted values hold escaped text; check them as whole values, then check the bare attributes.
    for (const [, , value] of tag.matchAll(/\s(href|src|action|formaction)\s*=\s*"([^"]*)"/gi)) assert.doesNotMatch(value, /^\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /javascript:/i, `${label}: bare javascript: in ${tag.slice(0, 80)}`);
  }
}

test('attack strings in every field, output, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = plan(attack);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        for (const kind of KIND_IDS) assertSafe(renderKind(kind, doc, { theme, paper }), `${kind}/${theme}/${paper}: ${attack}`);
      }
      assertSafe(renderKind('list', doc, { theme, list: 'phone' }), `phone/${theme}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { ...plan('x'), lang: 'en" onload="alert(1)' };
  const html = renderKind('planner', doc, {});
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('the phone list key is escaped', () => {
  const html = renderKind('list', plan('"><script>alert(1)</script>'), { list: 'phone' });
  assert.match(html, /data-key="&quot;&gt;&lt;script&gt;/);
  assertSafe(html, 'key');
});

test('preview escapes too', () => {
  assertSafe(renderPreview('planner', plan(ATTACKS[0]), { themes: THEME_IDS }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = plan(text(10));
    doc.days[0].meals[0].recipe = text(8);
    doc.days[0].meals[0].ingredients[0].item = text(6);
    const kind = KIND_IDS[i % KIND_IDS.length];
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderKind(kind, doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, ${kind}/${theme}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
