// HTML for the three outputs. Every user string goes through esc() here.
//   planner  one landscape sheet: days across, meal slots down
//   list     the shopping list as an A5 sheet or a phone page
//   cards    one recipe card per cooked meal

import { esc, textDir } from './text.mjs';
import { strings } from './strings.mjs';
import { formatAsWritten } from './units.mjs';
import { allMeals, usedSlots, dayDate, weekdayShort, dayMonth, weekRange, mealLabel, leftoverLinks, shoppingList, prepTimeline, itemKey } from './plan.mjs';

/** Shared facts about a plan: language, words, direction. */
export function context(doc) {
  const lang = doc.lang || 'en';
  return { doc, lang, S: strings(lang, doc.labels) };
}

const dir = (text) => `dir="${textDir(text)}"`;
const sheetStyle = (paper, ref) => `--w:${paper.w}mm;--h:${paper.h}mm;--k:${(paper.w / ref).toFixed(4)}`;

function minutesText(n, S) {
  return `${n} ${S.minutes}`;
}

function tagsText(tags) {
  return (tags || []).map((t) => `<span class="tag" ${dir(t)}>${esc(t)}</span>`).join(' · ');
}

/** The weekly fridge planner. */
export function planner(ctx, theme, paper) {
  const { doc, lang, S } = ctx;
  const slots = usedSlots(doc);
  const meals = allMeals(doc);
  const { extra } = leftoverLinks(doc);
  const { byId } = leftoverLinks(doc);
  const timeline = prepTimeline(doc);
  const cooked = meals.filter((m) => !m.leftoverOf).length;

  const dayHeads = doc.days
    .map((_, d) => {
      const date = dayDate(doc.weekStart, d);
      const note = doc.days[d].note;
      return `<div class="pl-day d${d % 7}"><b>${esc(weekdayShort(date, lang))}</b><span>${esc(dayMonth(date, lang))}</span>${note ? `<em ${dir(note)}>${esc(note)}</em>` : ''}</div>`;
    })
    .join('');

  const rows = slots
    .map((slot) => {
      const cells = doc.days
        .map((day, d) => {
          const here = (day.meals || []).filter((m) => m.slot === slot);
          if (!here.length) return `<div class="pl-cell d${d % 7} pl-blank"></div>`;
          const inner = here
            .map((m) => {
              const sub = [m.time ? minutesText(m.time, S) : '', m.servings && m.servings !== doc.household ? `${S.serves} ${m.servings}` : ''].filter(Boolean);
              const tags = tagsText(m.tags);
              const from = m.leftoverOf && byId.get(m.leftoverOf);
              const next = m.id && extra.get(m.id);
              return `<div class="pl-meal"><p class="pl-name" ${dir(m.recipe)}>${esc(m.recipe)}</p>${
                from ? `<p class="pl-left">${esc(S.leftoverFrom)} ${esc(mealLabel(from, doc, lang, S))}</p>` : ''
              }${sub.length ? `<p class="pl-sub">${esc(sub.join(' · '))}</p>` : ''}${tags ? `<p class="pl-sub">${tags}</p>` : ''}${
                next ? `<p class="pl-extra">${esc(S.makesLeftovers)} ${esc(next.map((n) => mealLabel(n, doc, lang, S)).join(', '))}</p>` : ''
              }</div>`;
            })
            .join('');
          return `<div class="pl-cell d${d % 7}">${inner}</div>`;
        })
        .join('');
      return `<div class="pl-slot">${esc(S[`slot_${slot}`] || slot)}</div>${cells}`;
    })
    .join('\n');

  const prep = timeline.length
    ? `<div class="pl-prep" style="--n:${timeline.length}"><h2>${esc(S.prepAhead)}</h2>${timeline
        .map(
          (d) =>
            `<section><h3>${esc(d.name)} <span>${esc(d.dateText)}${d.activeMinutes ? ` · ${esc(minutesText(d.activeMinutes, S))}` : ''}</span></h3><ul>${d.tasks
              .map(
                (t) =>
                  `<li><span ${dir(t.task)}>${esc(t.task)}</span> <i>${esc(
                    [t.minutes ? minutesText(t.minutes, S) : '', t.handsOff ? S.handsOff : '', t.forMeals.length ? `${S.forMeals} ${t.forMeals.join(', ')}` : ''].filter(Boolean).join(' · '),
                  )}</i></li>`,
              )
              .join('')}</ul></section>`,
        )
        .join('')}</div>`
    : '';

  return `<article class="sheet planner theme-${theme.id}" style="${sheetStyle(paper, 297)}">
<header class="pl-head"><div><p class="pl-kicker">${esc(S.weekOf)} ${esc(weekRange(doc, lang))}</p><h1 class="pl-title" ${dir(doc.title)}>${esc(doc.title)}</h1></div>
<ul class="pl-meta"><li><b>${esc(doc.household)}</b>${esc(S.people)}</li><li><b>${esc(cooked)}</b>${esc(S.meals)}</li></ul></header>
<div class="pl-body" data-fit-body><div class="pl-grid" style="--cols:${doc.days.length};--rows:${slots.length}"><div></div>${dayHeads}
${rows}</div>${prep}</div>
${doc.notes ? `<footer class="pl-foot"><span ${dir(doc.notes)}>${esc(doc.notes)}</span></footer>` : ''}
</article>`;
}

function aisleName(S, id) {
  return S[`aisle_${id}`] || id;
}

function skipLine(shop, S) {
  return shop.skipped.length ? `<b>${esc(S.pantry)}:</b> ${shop.skipped.map(esc).join(', ')}` : '';
}

/** The shopping list on an A5 sheet. */
export function listSheet(ctx, theme, paper) {
  const { doc, lang, S } = ctx;
  const shop = shoppingList(doc);
  const aisles = shop.aisles
    .map(
      (a) =>
        `<section class="sl-aisle"><h2>${esc(aisleName(S, a.id))}</h2><ul>${a.items
          .map((it) => `<li><span class="sl-box"></span>${it.text ? `<span class="sl-qty">${esc(it.text)}</span>` : ''}<span class="sl-item" ${dir(it.item)}>${esc(it.item)}</span></li>`)
          .join('')}</ul></section>`,
    )
    .join('\n');
  const skip = skipLine(shop, S);
  return `<article class="sheet listsheet theme-${theme.id}" style="${sheetStyle(paper, 148)}">
<header class="sl-head"><p class="sl-kicker">${esc(S.weekOf)} ${esc(weekRange(doc, lang))}</p><h1 class="sl-title">${esc(S.list)}</h1><p class="sl-sub" ${dir(doc.title)}>${esc(doc.title)} · ${esc(shop.itemCount)} ${esc(S.items)} · ${esc(shop.aisles.length)} ${esc(S.aisles)}</p></header>
<div class="sl-body" data-fit-body><div class="sl-cols">${aisles}</div></div>
${skip ? `<footer class="sl-foot">${skip}</footer>` : ''}
</article>`;
}

/** The shopping list as a phone web page with tick-offs kept in localStorage. */
export function listPhone(ctx, theme) {
  const { doc, lang, S } = ctx;
  const shop = shoppingList(doc);
  let n = 0;
  const aisles = shop.aisles
    .map(
      (a) =>
        `<section class="ph-aisle"><h2>${esc(aisleName(S, a.id))}</h2>${a.items
          .map((it) => {
            const days = it.days.map((d) => weekdayShort(dayDate(doc.weekStart, d), lang)).join(', ');
            return `<label class="ph-row"><input type="checkbox" value="${n++}"><span class="sl-box"></span><span class="ph-text">${it.text ? `<b>${esc(it.text)}</b> ` : ''}<span ${dir(it.item)}>${esc(it.item)}</span><small>${esc(days)}</small></span></label>`;
          })
          .join('')}</section>`,
    )
    .join('\n');
  const skip = skipLine(shop, S);
  return `<main class="ph theme-${theme.id}" data-key="${esc(`${doc.title}|${doc.weekStart}`)}">
<header class="ph-head"><p class="ph-kicker">${esc(S.weekOf)} ${esc(weekRange(doc, lang))}</p><h1 class="ph-title">${esc(S.list)}</h1><p class="ph-kicker" style="margin:.5rem 0 0" ${dir(doc.title)}>${esc(doc.title)}</p></header>
<div class="ph-bar"><span class="ph-count">0/${n}</span><span class="ph-track"><i></i></span><span>${esc(S.inBasket)}</span><button type="button" class="ph-clear">${esc(S.clear)}</button></div>
${aisles}
${skip ? `<p class="ph-skip">${skip}</p>` : ''}
</main>`;
}

/** One recipe card per cooked meal; the same recipe name appears once. */
export function cards(ctx, theme, paper) {
  const { doc, lang, S } = ctx;
  const { extra } = leftoverLinks(doc);
  const timeline = prepTimeline(doc);
  const seen = new Set();
  const out = [];
  for (const m of allMeals(doc)) {
    if (m.leftoverOf || !(m.ingredients || []).length) continue;
    const key = itemKey(m.recipe);
    if (seen.has(key)) continue;
    seen.add(key);
    const next = m.id && extra.get(m.id);
    const tasks = m.id ? timeline.flatMap((d) => d.tasks.filter((t) => t.forIds.includes(m.id)).map((t) => ({ ...t, name: d.name, dateText: d.dateText }))) : [];
    const meta = [
      `<span><b>${esc(S.serves)}</b> ${esc(m.servings || doc.household)}</span>`,
      m.time ? `<span><b>${esc(minutesText(m.time, S))}</b></span>` : '',
      ...(m.tags || []).map((t) => `<span ${dir(t)}>${esc(t)}</span>`),
    ].filter(Boolean);
    const date = dayDate(doc.weekStart, m.day);
    const notes = [
      m.prep ? `<div class="rc-note"><b>${esc(S.prep)}</b><span ${dir(m.prep)}>${esc(m.prep)}</span></div>` : '',
      tasks.length
        ? `<div class="rc-note"><b>${esc(S.prepAhead)}</b>${tasks.map((t) => `<span ${dir(t.task)}>${esc(`${t.name} ${t.dateText}: ${t.task}${t.minutes ? ` (${minutesText(t.minutes, S)})` : ''}`)}</span>`).join('<br>')}</div>`
        : '',
      next ? `<div class="rc-note"><b>${esc(S.makesLeftovers)}</b>${esc(next.map((n) => mealLabel(n, doc, lang, S)).join(', '))}</div>` : '',
      m.nutrition ? `<div class="rc-note"><b>${esc(S.nutrition)}</b><span ${dir(m.nutrition)}>${esc(m.nutrition)}</span></div>` : '',
    ].join('');
    out.push(`<article class="sheet cardsheet theme-${theme.id}" style="${sheetStyle(paper, 148)}">
<header class="rc-head"><p class="rc-kicker">${esc(weekdayShort(date, lang))} ${esc(dayMonth(date, lang))} · ${esc(S[`slot_${m.slot}`] || m.slot)}</p><h1 class="rc-title" ${dir(m.recipe)}>${esc(m.recipe)}</h1><p class="rc-meta">${meta.join('')}</p></header>
<div class="rc-body" data-fit-body>
<section class="rc-ing"><h2>${esc(S.ingredients)}</h2><ul>${m.ingredients
      .map((i) => {
        const q = formatAsWritten(i.qty, i.unit, lang);
        return `<li><b>${esc(q)}</b><span ${dir(i.item)}>${esc(i.item)}${i.note ? ` <i>${esc(i.note)}</i>` : ''}</span></li>`;
      })
      .join('')}</ul></section>
${(m.method || []).length ? `<section class="rc-method"><h2>${esc(S.method)}</h2><ol>${m.method.map((s) => `<li><span ${dir(s)}>${esc(s)}</span></li>`).join('')}</ol></section>` : ''}
${notes}
${(m.method || []).length ? '' : `<section class="rc-free"><h2>${esc(S.notes)}</h2><div class="rc-lines"></div></section>`}
</div>
<footer class="rc-foot"><span ${dir(doc.title)}>${esc(doc.title)}</span><span>${esc(weekRange(doc, lang))}</span></footer>
</article>`);
  }
  return out;
}
