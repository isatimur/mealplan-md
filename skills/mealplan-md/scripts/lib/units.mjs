// Unit-safe quantities for the shopping list.
//
// Every unit belongs to one dimension: mass, volume, count, or a named unit
// (clove, tin, bunch...). Quantities add up only inside one dimension, and a
// named unit adds up only with itself. Grams never add to cups: an item bought
// by weight in one recipe and by volume in another shows both, as "500 g + 2 cups".
// The table is documented in references/units.md; test/units.test.mjs keeps them in step.

/** Units that convert. f is the factor to the base unit: grams or millilitres. */
export const UNITS = {
  mg: { dim: 'mass', f: 0.001, sys: 'metric' },
  g: { dim: 'mass', f: 1, sys: 'metric' },
  kg: { dim: 'mass', f: 1000, sys: 'metric' },
  oz: { dim: 'mass', f: 28.349523125, sys: 'imperial' },
  lb: { dim: 'mass', f: 453.59237, sys: 'imperial' },
  ml: { dim: 'volume', f: 1, sys: 'metric' },
  cl: { dim: 'volume', f: 10, sys: 'metric' },
  dl: { dim: 'volume', f: 100, sys: 'metric' },
  l: { dim: 'volume', f: 1000, sys: 'metric' },
  tsp: { dim: 'volume', f: 5, sys: 'kitchen' },
  tbsp: { dim: 'volume', f: 15, sys: 'kitchen' },
  cup: { dim: 'volume', f: 240, sys: 'kitchen' },
  'fl oz': { dim: 'volume', f: 29.5735295625, sys: 'floz' },
};

/** Other spellings, in English, Portuguese and Arabic. Matched without case. */
export const ALIASES = {
  gram: 'g', grams: 'g', gr: 'g', grs: 'g', gramas: 'g', grama: 'g', 'غ': 'g', 'غرام': 'g', 'جم': 'g', 'جرام': 'g',
  kilo: 'kg', kilos: 'kg', kilogram: 'kg', kilograms: 'kg', quilo: 'kg', quilos: 'kg', 'كغ': 'kg', 'كجم': 'kg', 'كيلو': 'kg',
  ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb',
  millilitre: 'ml', millilitres: 'ml', milliliter: 'ml', milliliters: 'ml', 'مل': 'ml',
  litre: 'l', litres: 'l', liter: 'l', liters: 'l', litro: 'l', litros: 'l', 'لتر': 'l',
  teaspoon: 'tsp', teaspoons: 'tsp', tsps: 'tsp', 'colher de chá': 'tsp', 'colheres de chá': 'tsp', 'ملعقة صغيرة': 'tsp',
  tablespoon: 'tbsp', tablespoons: 'tbsp', tbsps: 'tbsp', tbs: 'tbsp', 'colher de sopa': 'tbsp', 'colheres de sopa': 'tbsp', 'ملعقة كبيرة': 'tbsp',
  cups: 'cup', 'chávena': 'cup', 'chávenas': 'cup', 'xícara': 'cup', 'xícaras': 'cup', 'كوب': 'cup', 'أكواب': 'cup',
  floz: 'fl oz', 'fl. oz': 'fl oz', 'fl.oz': 'fl oz', 'fluid ounce': 'fl oz', 'fluid ounces': 'fl oz',
};

/** Words that mean "a number of the item itself": 3 onions, 6 eggs. */
export const COUNT_WORDS = new Set(['', 'pc', 'pcs', 'piece', 'pieces', 'each', 'x', 'unit', 'units', 'un', 'unidade', 'unidades', 'حبة', 'حبات']);

/** English named units: plural to singular, so "cloves" adds to "clove". */
const NAMED_PLURALS = {
  cloves: 'clove', cans: 'can', tins: 'tin', bunches: 'bunch', slices: 'slice', pinches: 'pinch', packets: 'packet',
  packs: 'pack', jars: 'jar', bags: 'bag', heads: 'head', sprigs: 'sprig', sticks: 'stick', loaves: 'loaf',
  sachets: 'sachet', handfuls: 'handful', bottles: 'bottle', pots: 'pot', fillets: 'fillet', rashers: 'rasher',
  tubs: 'tub', cartons: 'carton', blocks: 'block', balls: 'ball', leaves: 'leaf', stalks: 'stalk', boxes: 'box',
};
const NAMED_SINGULARS = Object.fromEntries(Object.entries(NAMED_PLURALS).map(([p, s]) => [s, p]));

const clean = (u) => String(u ?? '').normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * What a unit string is.
 * Returns { dim: 'mass'|'volume'|'count'|'named', unit, key } where key groups
 * quantities that may add: the dimension, or "named:<singular>".
 */
export function classify(raw) {
  const u = clean(raw);
  const unit = UNITS[u] ? u : ALIASES[u];
  if (unit) return { dim: UNITS[unit].dim, unit, key: UNITS[unit].dim };
  if (COUNT_WORDS.has(u)) return { dim: 'count', unit: '', key: 'count' };
  const singular = NAMED_PLURALS[u] || u;
  return { dim: 'named', unit: singular, key: `named:${singular}` };
}

// Round up, never down: you cannot shop short. EPS keeps 1.0000001 from becoming 2.
const EPS = 1e-9;
const ceilTo = (x, step) => Math.ceil(x / step - EPS) * step;
const fix = (x) => Math.round(x * 1000) / 1000;

/** Shop steps for grams, millilitres and the rest. Documented in references/units.md. */
function roundMetric(base, small, big) {
  if (base < 50) return { qty: Math.max(5, ceilTo(base, 5)), unit: small };
  if (base < 250) return { qty: ceilTo(base, 10), unit: small };
  if (base < 1000) {
    const q = ceilTo(base, 50);
    return q >= 1000 ? { qty: 1, unit: big } : { qty: q, unit: small };
  }
  return { qty: fix(ceilTo(base / 1000, 0.1)), unit: big };
}

function roundImperialMass(grams) {
  const oz = grams / UNITS.oz.f;
  if (oz < 16 - EPS) return { qty: Math.max(1, ceilTo(oz, 1)), unit: 'oz' };
  return { qty: fix(ceilTo(oz / 16, 0.25)), unit: 'lb' };
}

function roundKitchen(ml, only) {
  const unit = only || (ml >= 60 - EPS ? 'cup' : ml >= 15 - EPS ? 'tbsp' : 'tsp');
  const step = unit === 'cup' ? 0.25 : 0.5;
  return { qty: fix(Math.max(step, ceilTo(ml / UNITS[unit].f, step))), unit };
}

/**
 * Add up the quantities of one item. entries: [{ qty, unit }]; qty may be missing.
 * system: 'metric' or 'us', used only when units of one dimension are mixed.
 * Returns parts: [{ dim, qty, unit }] in the order the dimensions first appear,
 * each rounded up to a sensible shop quantity, plus `loose` when some entry had no qty.
 */
export function addUp(entries, system = 'metric') {
  const groups = new Map();
  let loose = false;
  for (const e of entries) {
    if (typeof e.qty !== 'number') {
      loose = true;
      continue;
    }
    const c = classify(e.unit);
    if (!groups.has(c.key)) groups.set(c.key, { ...c, items: [] });
    groups.get(c.key).items.push({ qty: e.qty, unit: c.unit, raw: e.unit });
  }
  const parts = [];
  for (const g of groups.values()) {
    if (g.dim === 'count') {
      parts.push({ dim: 'count', qty: ceilTo(g.items.reduce((s, i) => s + i.qty, 0), 1), unit: '' });
    } else if (g.dim === 'named') {
      // Keep the user's own spelling of the first entry for display.
      parts.push({ dim: 'named', qty: ceilTo(g.items.reduce((s, i) => s + i.qty, 0), 1), unit: g.unit, raw: g.items[0].raw });
    } else {
      const base = g.items.reduce((s, i) => s + i.qty * UNITS[i.unit].f, 0);
      const units = new Set(g.items.map((i) => i.unit));
      const sys = new Set(g.items.map((i) => UNITS[i.unit].sys));
      if (g.dim === 'mass') {
        const imperial = sys.size === 1 ? sys.has('imperial') : system === 'us';
        parts.push({ dim: 'mass', ...(imperial ? roundImperialMass(base) : roundMetric(base, 'g', 'kg')) });
      } else {
        let r;
        if (units.size === 1 && sys.has('kitchen')) r = roundKitchen(base, [...units][0]);
        else if (sys.size === 1 && sys.has('kitchen')) r = roundKitchen(base);
        else if (sys.size === 1 && sys.has('metric')) r = roundMetric(base, 'ml', 'l');
        else if (sys.size === 1 && sys.has('floz')) r = { qty: Math.max(1, ceilTo(base / UNITS['fl oz'].f, 1)), unit: 'fl oz' };
        else r = system === 'us' ? roundKitchen(base) : roundMetric(base, 'ml', 'l');
        parts.push({ dim: 'volume', ...r });
      }
    }
  }
  return { parts, loose };
}

// ---- Display -------------------------------------------------------------

const FRACTIONS = [[0.25, '¼'], [0.333, '⅓'], [0.5, '½'], [0.667, '⅔'], [0.75, '¾']];
const FRACTION_UNITS = new Set(['tsp', 'tbsp', 'cup', 'lb', 'count', 'named']);

/** A number for people: kitchen units get ½ and ¼, the rest the local decimal sign. */
export function formatQty(qty, lang = 'en', unit = '') {
  const whole = Math.floor(qty + EPS);
  const rest = qty - whole;
  if (FRACTION_UNITS.has(unit) && rest > 0.01) {
    const hit = FRACTIONS.find(([v]) => Math.abs(rest - v) < 0.02);
    if (hit) return `${whole ? num(whole, lang) : ''}${hit[1]}`;
  }
  return num(qty, lang);
}

function num(n, lang) {
  try {
    // Western digits in every language: they read the same on a fridge in Cairo or Lisbon.
    return new Intl.NumberFormat(`${lang}-u-nu-latn`, { maximumFractionDigits: 2 }).format(n);
  } catch {
    return String(Math.round(n * 100) / 100);
  }
}

/** Unit symbols per language. Missing entries fall back to English. */
const UNIT_LABELS = {
  en: { tsp: 'tsp', tbsp: 'tbsp', cup: ['cup', 'cups'] },
  pt: { tsp: 'c. chá', tbsp: 'c. sopa', cup: ['chávena', 'chávenas'] },
  ar: { g: 'غ', kg: 'كغ', mg: 'ملغ', ml: 'مل', l: 'لتر', tsp: 'ملعقة صغيرة', tbsp: 'ملعقة كبيرة', cup: ['كوب', 'أكواب'] },
};

/** The label for a unit at a quantity: "cups" for 2, the user's spelling for named units. */
export function unitLabel(part, lang = 'en') {
  if (part.dim === 'count') return '';
  if (part.dim === 'named') {
    const raw = String(part.raw ?? part.unit).trim();
    const low = raw.toLowerCase();
    // Only English named units get a plural; other words stay as the user wrote them.
    if (part.qty > 1 && NAMED_SINGULARS[low]) return NAMED_SINGULARS[low];
    if (part.qty <= 1 && NAMED_PLURALS[low]) return NAMED_PLURALS[low];
    return raw;
  }
  const base = String(lang).toLowerCase().split('-')[0];
  const label = UNIT_LABELS[base]?.[part.unit] ?? UNIT_LABELS.en[part.unit] ?? part.unit;
  return Array.isArray(label) ? label[part.qty > 1 ? 1 : 0] : label;
}

/** "1.2 kg", "1½ cups", "3 cloves", "4". */
export function formatPart(part, lang = 'en') {
  const kind = part.dim === 'count' || part.dim === 'named' ? part.dim : part.unit;
  const n = formatQty(part.qty, lang, kind);
  const u = unitLabel(part, lang);
  return u ? `${n} ${u}` : n;
}

/** One ingredient line as written in a recipe, without rounding: "2 tbsp", "½ lemon". */
export function formatAsWritten(qty, unit, lang = 'en') {
  if (typeof qty !== 'number') return '';
  const c = classify(unit);
  // Keep the user's unit; only the symbol is translated.
  return formatPart({ dim: c.dim, qty, unit: c.unit, raw: unit }, lang);
}
