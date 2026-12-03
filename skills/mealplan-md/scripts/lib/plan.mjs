// The plan model: dates, meal links, the merged shopping list and the prep timeline.
// Pure functions. Nothing here touches HTML.

import { addUp, formatPart } from './units.mjs';
import { strings } from './strings.mjs';

/** Meal slots in the order a day reads, top to bottom on the planner. */
export const SLOTS = ['suhoor', 'breakfast', 'lunch', 'snacks', 'iftar', 'dinner'];

/** Shop aisles in the order a typical supermarket walk goes. */
export const AISLES = ['produce', 'bakery', 'meat-fish', 'dairy-eggs', 'frozen', 'tins-jars', 'dry-goods', 'spices-oils', 'drinks', 'other'];

export const SYSTEMS = ['metric', 'us'];

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse YYYY-MM-DD to a UTC date, or null when it is not a real day. */
export function parseDate(text) {
  const m = DATE.exec(String(text ?? ''));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
}

/** The date of day `n` of the plan (0 is weekStart; -1 is the day before). */
export function dayDate(weekStart, n) {
  const d = parseDate(weekStart);
  return new Date(d.getTime() + n * 86400000);
}

function fmt(lang, options) {
  try {
    return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, { timeZone: 'UTC', ...options });
  } catch {
    return new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...options });
  }
}

/** "Mon", "lun.", "الاثنين". */
export const weekdayShort = (date, lang) => fmt(lang, { weekday: 'short' }).format(date);
/** "2 Mar", "2 de mar.". */
export const dayMonth = (date, lang) =>
  // English keeps its own order ("Mar 2" in the US, "2 Mar" in the UK). Other languages read day, then month name,
  // so Portuguese gets "5 out." and not "5/10".
  lang.toLowerCase().startsWith('en')
    ? fmt(lang, { day: 'numeric', month: 'short' }).format(date)
    : `${fmt(lang, { day: 'numeric' }).format(date)} ${fmt(lang, { month: 'short' }).format(date)}`;
/** "2 Mar to 8 Mar" in the plan language. */
export function weekRange(doc, lang) {
  const last = Math.max(doc.days.length - 1, 0);
  return `${dayMonth(dayDate(doc.weekStart, 0), lang)} – ${dayMonth(dayDate(doc.weekStart, last), lang)}`;
}

/** Normal form of an item name, so "Onions" and "onions " merge. */
export const itemKey = (s) => String(s ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

/** Every meal in reading order, with its place in the week. */
export function allMeals(doc) {
  const out = [];
  doc.days.forEach((day, d) => {
    (day.meals || []).forEach((meal, i) => out.push({ ...meal, day: d, index: i }));
  });
  return out;
}

/** The slots the plan uses, in reading order. */
export function usedSlots(doc) {
  const used = new Set(allMeals(doc).map((m) => m.slot));
  return SLOTS.filter((s) => used.has(s));
}

/** A short name for one meal in running text: "Mon dinner". */
export function mealLabel(meal, doc, lang, S) {
  return `${weekdayShort(dayDate(doc.weekStart, meal.day), lang)} ${String(S[`slot_${meal.slot}`] ?? meal.slot).toLowerCase()}`;
}

/**
 * Link leftovers. Returns Map id -> { meal, from, extraFor[] }:
 * `from` is the meal this one eats leftovers of; `extraFor` lists the meals
 * that eat leftovers of this one, so its card can say "cook extra".
 */
export function leftoverLinks(doc) {
  const meals = allMeals(doc);
  const byId = new Map(meals.filter((m) => m.id).map((m) => [m.id, m]));
  const extra = new Map();
  for (const m of meals) {
    if (!m.leftoverOf || !byId.has(m.leftoverOf)) continue;
    if (!extra.has(m.leftoverOf)) extra.set(m.leftoverOf, []);
    extra.get(m.leftoverOf).push(m);
  }
  return { byId, extra };
}

/**
 * Merge every ingredient into one shopping list.
 * Same item name merges; quantities add only inside one dimension (see units.mjs).
 * Pantry items are skipped and listed apart. Aisles come out in shop order,
 * items inside an aisle in alphabetical order.
 */
export function shoppingList(doc) {
  const lang = doc.lang || 'en';
  const system = doc.system || 'metric';
  const pantry = new Set((doc.pantry || []).map(itemKey));
  const byItem = new Map();
  const skipped = new Map();
  for (const meal of allMeals(doc)) {
    for (const ing of meal.ingredients || []) {
      const key = itemKey(ing.item);
      if (pantry.has(key)) {
        if (!skipped.has(key)) skipped.set(key, ing.item.trim());
        continue;
      }
      if (!byItem.has(key)) byItem.set(key, { item: ing.item.trim(), aisle: ing.aisle, entries: [], days: new Set() });
      const row = byItem.get(key);
      row.entries.push({ qty: ing.qty, unit: ing.unit });
      row.days.add(meal.day);
    }
  }
  const aisles = AISLES.map((id) => ({ id, items: [] }));
  for (const row of byItem.values()) {
    const { parts } = addUp(row.entries, system);
    const text = parts.map((p) => formatPart(p, lang)).join(' + ');
    aisles.find((a) => a.id === row.aisle).items.push({ item: row.item, text, parts, days: [...row.days].sort((a, b) => a - b) });
  }
  const collator = new Intl.Collator(lang);
  for (const a of aisles) a.items.sort((x, y) => collator.compare(x.item, y.item));
  const used = aisles.filter((a) => a.items.length);
  return {
    aisles: used,
    skipped: [...skipped.values()].sort(collator.compare),
    itemCount: used.reduce((n, a) => n + a.items.length, 0),
  };
}

/** The batch-cook timeline: tasks grouped by day, earliest first. */
export function prepTimeline(doc) {
  const lang = doc.lang || 'en';
  const S = strings(lang, doc.labels);
  const { byId } = leftoverLinks(doc);
  const days = new Map();
  for (const t of doc.prepAhead || []) {
    if (!days.has(t.day)) days.set(t.day, []);
    days.get(t.day).push({
      task: t.task,
      minutes: t.minutes,
      handsOff: Boolean(t.handsOff),
      forMeals: (t.for || []).filter((id) => byId.has(id)).map((id) => mealLabel(byId.get(id), doc, lang, S)),
      forIds: t.for || [],
    });
  }
  return [...days.keys()]
    .sort((a, b) => a - b)
    .map((day) => {
      const tasks = days.get(day);
      const date = dayDate(doc.weekStart, day);
      return {
        day,
        date,
        name: weekdayShort(date, lang),
        dateText: dayMonth(date, lang),
        tasks,
        activeMinutes: tasks.filter((t) => !t.handsOff).reduce((s, t) => s + (t.minutes || 0), 0),
      };
    });
}

/** The plan as plain text: the shopping list and the timeline. For the `shop` command. */
export function planText(doc) {
  const lang = doc.lang || 'en';
  const S = strings(lang, doc.labels);
  const shop = shoppingList(doc);
  const lines = [`${doc.title}: ${shop.itemCount} ${S.items}, ${shop.aisles.length} ${S.aisles}`];
  for (const a of shop.aisles) {
    lines.push('', `${S[`aisle_${a.id}`]}`);
    for (const it of a.items) lines.push(`  [ ] ${it.text ? `${it.text} ` : ''}${it.item}`);
  }
  if (shop.skipped.length) lines.push('', `${S.pantry}: ${shop.skipped.join(', ')}`);
  const timeline = prepTimeline(doc);
  if (timeline.length) {
    lines.push('', S.prepAhead);
    for (const d of timeline) {
      for (const t of d.tasks) {
        const bits = [t.minutes ? `${t.minutes} ${S.minutes}` : '', t.handsOff ? S.handsOff : '', t.forMeals.length ? `${S.forMeals} ${t.forMeals.join(', ')}` : ''].filter(Boolean);
        lines.push(`  ${d.name} ${d.dateText}: ${t.task}${bits.length ? ` (${bits.join(', ')})` : ''}`);
      }
    }
  }
  return lines.join('\n') + '\n';
}
