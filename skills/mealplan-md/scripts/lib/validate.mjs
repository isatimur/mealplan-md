// Validate a meal plan. Zero dependencies: this mirrors schema/mealplan-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, LIST_IDS } from './papers.mjs';
import { LABEL_KEYS } from './strings.mjs';
import { AISLES, SLOTS, SYSTEMS, parseDate, itemKey } from './plan.mjs';
import { charCount } from './text.mjs';

export const LIMITS = {
  title: 120,
  notes: 400,
  household: { min: 1, max: 20 },
  days: { min: 1, max: 7 },
  pantry: { items: 100, length: 40 },
  label: 60,
  dayNote: 120,
  mealsPerDay: 8,
  recipe: 120,
  servings: { min: 1, max: 100 },
  time: { min: 1, max: 1440 },
  tags: { items: 6, length: 30 },
  ingredients: 40,
  method: { items: 15, length: 300 },
  prep: 300,
  nutrition: 120,
  item: 80,
  qty: 100000,
  unit: 24,
  note: 60,
  task: 120,
  taskMinutes: { min: 1, max: 600 },
  taskDay: { min: -1, max: 6 },
  prepAhead: 40,
};
export const REQUIRED = ['title', 'weekStart', 'household', 'days'];
const PLAN_FIELDS = ['$schema', 'title', 'weekStart', 'household', 'lang', 'theme', 'paper', 'list', 'system', 'pantry', 'labels', 'notes', 'prepAhead', 'days'];
const DAY_FIELDS = ['note', 'meals'];
const MEAL_FIELDS = ['id', 'slot', 'recipe', 'servings', 'time', 'tags', 'ingredients', 'method', 'prep', 'nutrition', 'leftoverOf'];
const ING_FIELDS = ['item', 'aisle', 'qty', 'unit', 'note'];
const TASK_FIELDS = ['task', 'day', 'minutes', 'handsOff', 'for'];
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/;
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

// Words that read as a health claim. The engine prints only what the user gave,
// so it asks the agent to check these tags with the user.
const CLAIM = /\b(healthy|health|detox|immune|immunity|cure|cures|boost|boosts|superfood|slimming|weight[- ]loss|low[- ]calorie|low[- ]fat|clean eating|anti[- ]?inflammatory)\b/i;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check a plan. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const unknown = (obj, fields, where) => {
    for (const k of Object.keys(obj)) if (!fields.includes(k)) err(`${where}unknown field "${k}" (allowed: ${fields.filter((f) => f !== '$schema').join(', ')})`);
  };
  const text = (v, where, { max, required = false } = {}) => {
    if (v === undefined) {
      if (required) err(`${where} is required`);
      return false;
    }
    if (typeof v !== 'string') return err(`${where} must be text`), false;
    if (required && v.trim() === '') return err(`${where} is required and must be non-empty text`), false;
    if (max && charCount(v) > max) err(`${where} has ${charCount(v)} characters; the limit is ${max}`);
    return true;
  };
  const num = (v, where, { min, max, int = false, required = false }) => {
    if (v === undefined) {
      if (required) err(`${where} is required`);
      return false;
    }
    if (typeof v !== 'number' || !Number.isFinite(v)) return err(`${where} must be a number`), false;
    if (int && !Number.isInteger(v)) return err(`${where} must be a whole number`), false;
    if (v < min || v > max) return err(`${where} is ${v}; use ${min} to ${max}`), false;
    return true;
  };
  const list = (v, where, max) => {
    if (v === undefined) return false;
    if (!Array.isArray(v)) return err(`${where} must be a list`), false;
    if (v.length > max) err(`${where} has ${v.length} entries; the limit is ${max}`);
    return true;
  };

  unknown(doc, PLAN_FIELDS, '');
  text(doc.$schema, '"$schema"');
  text(doc.title, '"title"', { max: LIMITS.title, required: true });
  text(doc.notes, '"notes"', { max: LIMITS.notes });
  if (text(doc.weekStart, '"weekStart"', { required: true }) && !parseDate(doc.weekStart)) {
    err(`"weekStart" is "${doc.weekStart}"; use a real date as YYYY-MM-DD, such as "2026-03-02"`);
  }
  num(doc.household, '"household"', { ...LIMITS.household, int: true, required: true });
  if (text(doc.lang, '"lang"') && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);
  for (const [key, ids] of [['theme', THEME_IDS], ['paper', PAPER_IDS], ['list', LIST_IDS], ['system', SYSTEMS]]) {
    if (text(doc[key], `"${key}"`) && !ids.includes(doc[key])) err(`"${key}" is "${doc[key]}"; use one of: ${ids.join(', ')}`);
  }
  if (list(doc.pantry, '"pantry"', LIMITS.pantry.items)) {
    doc.pantry.forEach((p, i) => text(p, `"pantry[${i}]"`, { max: LIMITS.pantry.length, required: true }));
  }
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err('"labels" must be an object of replacement words');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) err(`"labels.${k}" is not a known label (known: ${LABEL_KEYS.join(', ')})`);
        else text(v, `"labels.${k}"`, { max: LIMITS.label, required: true });
      }
    }
  }

  // Days and meals.
  const ids = new Map();
  const mealPos = [];
  const aisleOf = new Map();
  let mealCount = 0;
  const listed = new Set();
  for (const day of Array.isArray(doc.days) ? doc.days : []) {
    for (const m of isObj(day) && Array.isArray(day.meals) ? day.meals : []) {
      if (isObj(m) && typeof m.recipe === 'string' && Array.isArray(m.ingredients) && m.ingredients.length) listed.add(itemKey(m.recipe));
    }
  }
  if (!Array.isArray(doc.days)) {
    if (doc.days !== undefined) err('"days" must be a list, one entry per day from weekStart');
    else err('"days" is required: one entry per day from weekStart, up to 7');
  } else {
    if (doc.days.length < LIMITS.days.min || doc.days.length > LIMITS.days.max) err(`"days" has ${doc.days.length} entries; use ${LIMITS.days.min} to ${LIMITS.days.max}`);
    doc.days.forEach((day, d) => {
      const dw = `days[${d}]`;
      if (!isObj(day)) return err(`"${dw}" must be an object with a "meals" list`);
      unknown(day, DAY_FIELDS, `"${dw}": `);
      text(day.note, `"${dw}.note"`, { max: LIMITS.dayNote });
      if (!Array.isArray(day.meals)) return err(`"${dw}.meals" is required: a list of meals (use [] for a day with none)`);
      list(day.meals, `"${dw}.meals"`, LIMITS.mealsPerDay);
      day.meals.forEach((meal, i) => {
        const w = `${dw}.meals[${i}]`;
        if (!isObj(meal)) return err(`"${w}" must be an object`);
        mealCount++;
        unknown(meal, MEAL_FIELDS, `"${w}": `);
        text(meal.recipe, `"${w}.recipe"`, { max: LIMITS.recipe, required: true });
        if (text(meal.slot, `"${w}.slot"`, { required: true }) && !SLOTS.includes(meal.slot)) err(`"${w}.slot" is "${meal.slot}"; use one of: ${SLOTS.join(', ')}`);
        if (meal.id !== undefined) {
          if (text(meal.id, `"${w}.id"`) && !ID_PATTERN.test(meal.id)) err(`"${w}.id" is "${meal.id}"; use lower-case letters, digits and hyphens, such as "dal-mon"`);
          else if (ids.has(meal.id)) err(`"${w}.id" "${meal.id}" is used twice; ids must be unique`);
          else ids.set(meal.id, { d, i });
        }
        num(meal.servings, `"${w}.servings"`, LIMITS.servings);
        num(meal.time, `"${w}.time"`, { ...LIMITS.time, int: true });
        text(meal.prep, `"${w}.prep"`, { max: LIMITS.prep });
        text(meal.nutrition, `"${w}.nutrition"`, { max: LIMITS.nutrition });
        if (list(meal.tags, `"${w}.tags"`, LIMITS.tags.items)) {
          meal.tags.forEach((t, k) => {
            text(t, `"${w}.tags[${k}]"`, { max: LIMITS.tags.length, required: true });
            if (typeof t === 'string' && CLAIM.test(t)) warnings.push(`"${w}.tags[${k}]" ("${t}") reads as a health claim. Keep tags to dietary words such as vegetarian or halal, or ask the user to confirm it.`);
          });
        }
        if (list(meal.method, `"${w}.method"`, LIMITS.method.items)) meal.method.forEach((s, k) => text(s, `"${w}.method[${k}]"`, { max: LIMITS.method.length, required: true }));
        if (list(meal.ingredients, `"${w}.ingredients"`, LIMITS.ingredients)) {
          meal.ingredients.forEach((ing, k) => {
            const iw = `${w}.ingredients[${k}]`;
            if (!isObj(ing)) return err(`"${iw}" must be an object with "item" and "aisle"`);
            unknown(ing, ING_FIELDS, `"${iw}": `);
            text(ing.item, `"${iw}.item"`, { max: LIMITS.item, required: true });
            if (text(ing.aisle, `"${iw}.aisle"`, { required: true }) && !AISLES.includes(ing.aisle)) err(`"${iw}.aisle" is "${ing.aisle}"; use one of: ${AISLES.join(', ')}`);
            if (ing.qty !== undefined && num(ing.qty, `"${iw}.qty"`, { min: 0, max: LIMITS.qty }) && ing.qty === 0) err(`"${iw}.qty" is 0; leave qty out when there is no amount`);
            text(ing.unit, `"${iw}.unit"`, { max: LIMITS.unit });
            text(ing.note, `"${iw}.note"`, { max: LIMITS.note });
            if (typeof ing.item === 'string' && AISLES.includes(ing.aisle)) {
              const key = itemKey(ing.item);
              if (aisleOf.has(key) && aisleOf.get(key) !== ing.aisle) warnings.push(`"${ing.item}" sits in two aisles (${aisleOf.get(key)} and ${ing.aisle}); the list uses the first.`);
              else if (!aisleOf.has(key)) aisleOf.set(key, ing.aisle);
            }
          });
        }
        // A recipe that repeats lists its ingredients once, so only warn when no listing of it has any.
        if (!meal.leftoverOf && !(meal.ingredients || []).length && typeof meal.recipe === 'string' && !listed.has(itemKey(meal.recipe))) {
          warnings.push(`"${w}" (${meal.recipe}) has no ingredients, so nothing from it goes on the shopping list.`);
        }
        mealPos.push({ meal, d, i, w });
      });
    });
    if (doc.days.length && mealCount === 0) err('the plan has no meals; add at least one meal to a day');
  }

  // Links: a leftover points at an earlier meal.
  for (const { meal, d, i, w } of mealPos) {
    if (meal.leftoverOf === undefined) continue;
    if (typeof meal.leftoverOf !== 'string') err(`"${w}.leftoverOf" must be the id of another meal`);
    else if (!ids.has(meal.leftoverOf)) err(`"${w}.leftoverOf" is "${meal.leftoverOf}", but no meal has that id; give the cooked meal an "id"`);
    else {
      const src = ids.get(meal.leftoverOf);
      if (src.d > d || (src.d === d && src.i >= i)) err(`"${w}.leftoverOf" ("${meal.leftoverOf}") must name a meal that comes earlier in the week`);
    }
  }
  if (list(doc.prepAhead, '"prepAhead"', LIMITS.prepAhead)) {
    doc.prepAhead.forEach((t, k) => {
      const w = `prepAhead[${k}]`;
      if (!isObj(t)) return err(`"${w}" must be an object with "task" and "day"`);
      unknown(t, TASK_FIELDS, `"${w}": `);
      text(t.task, `"${w}.task"`, { max: LIMITS.task, required: true });
      num(t.day, `"${w}.day"`, { ...LIMITS.taskDay, int: true, required: true });
      num(t.minutes, `"${w}.minutes"`, { ...LIMITS.taskMinutes, int: true });
      if (t.handsOff !== undefined && typeof t.handsOff !== 'boolean') err(`"${w}.handsOff" must be true or false`);
      if (list(t.for, `"${w}.for"`, LIMITS.mealsPerDay * 7)) {
        t.for.forEach((id, j) => {
          if (typeof id !== 'string' || !ids.has(id)) err(`"${w}.for[${j}]" is ${JSON.stringify(id)}, but no meal has that id`);
        });
      }
    });
  }
  return { errors, warnings };
}
