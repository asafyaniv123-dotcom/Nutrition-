/* ── A RECIPE, INGREDIENT BY INGREDIENT (2 Jan 2027) ──
   Asaf sent a protein-pancake recipe (2 eggs, 12.5 g flour, 12.5 g protein powder, 25 ml milk, 25 g sweetener, ...)
   and said he made it and ate it. It was logged as 612 kcal and 46 g protein; the amounts come to about 260 kcal and
   25 g. The reply could only describe a food as ONE thing - per 100 g of "protein pancakes" times a guessed weight,
   or a guessed figure per pancake - so the amounts written in the recipe never reached any arithmetic: the model
   guessed the dish as a whole, and nothing could tell the guess from the recipe.

   Now a recipe whose amounts are in front of the model is sent as its ingredient lines: the amount and unit exactly as
   written, and which reference food each one is. The model only reads; the weights and the figures are worked out
   here, from the table below, the way a label is worked out by labelCompute. An ingredient the recipe marks as
   optional or for serving is listed and not counted. */

/* Per 100 g as sold or as measured raw: kcal, protein, carbs, fat. USDA FoodData Central (SR Legacy) values, and
   Israeli labels where the product is usually Israeli (milk 3%, cottage 5%). g_ml turns a volume into grams, unit_g
   one piece into grams. The egg is the size-L egg the coach prompt already fixes at 70 kcal and 6.3 g protein. */
export const RECIPE_REF = {
  egg:                  { kcal: 143, p: 12.6, c: 0.7, f: 9.5, unit_g: 50, g_ml: 1.03 },
  egg_white:            { kcal: 52, p: 10.9, c: 0.7, f: 0.2, unit_g: 33, g_ml: 1.03 },
  egg_yolk:             { kcal: 322, p: 15.9, c: 3.6, f: 26.5, unit_g: 17, g_ml: 1.03 },
  wheat_flour_white:    { kcal: 364, p: 10.3, c: 76.3, f: 1.0, g_ml: 0.53 },
  wheat_flour_whole:    { kcal: 340, p: 13.2, c: 72.0, f: 2.5, g_ml: 0.51 },
  oats:                 { kcal: 379, p: 13.2, c: 67.7, f: 6.5, g_ml: 0.34 },
  whey_protein_powder:  { kcal: 380, p: 78, c: 7, f: 5, g_ml: 0.4 },
  milk_3pct:            { kcal: 60, p: 3.3, c: 4.7, f: 3.0, g_ml: 1.03 },
  milk_1pct:            { kcal: 42, p: 3.4, c: 5.0, f: 1.0, g_ml: 1.03 },
  milk_skim:            { kcal: 35, p: 3.4, c: 5.0, f: 0.1, g_ml: 1.03 },
  plant_milk_unsweetened: { kcal: 15, p: 0.5, c: 0.3, f: 1.1, g_ml: 1.02 },
  sugar:                { kcal: 387, p: 0, c: 100, f: 0, g_ml: 0.85 },
  brown_sugar:          { kcal: 380, p: 0.1, c: 98, f: 0, g_ml: 0.9 },
  /* erythritol, stevia, sucralose or monk-fruit granules without a filler: no energy the body uses */
  sweetener_zero_kcal:  { kcal: 0, p: 0, c: 0, f: 0, g_ml: 0.8 },
  /* "spoon for spoon" sweeteners bulked with maltodextrin: light by volume, starch by weight */
  sweetener_bulked:     { kcal: 375, p: 0, c: 94, f: 0, g_ml: 0.12 },
  honey:                { kcal: 304, p: 0.3, c: 82.4, f: 0, g_ml: 1.42 },
  maple_syrup:          { kcal: 260, p: 0, c: 67, f: 0.1, g_ml: 1.32 },
  date_syrup:           { kcal: 300, p: 1.5, c: 75, f: 0, g_ml: 1.4 },
  oil:                  { kcal: 884, p: 0, c: 0, f: 100, g_ml: 0.92 },
  butter:               { kcal: 717, p: 0.9, c: 0.1, f: 81, g_ml: 0.96 },
  baking_powder:        { kcal: 53, p: 0, c: 28, f: 0, g_ml: 0.9 },
  baking_soda:          { kcal: 0, p: 0, c: 0, f: 0, g_ml: 1.2 },
  cocoa_powder:         { kcal: 228, p: 19.6, c: 57.9, f: 13.7, g_ml: 0.43 },
  vanilla_extract:      { kcal: 288, p: 0.1, c: 12.7, f: 0.1, g_ml: 0.88 },
  lemon_juice:          { kcal: 22, p: 0.4, c: 6.9, f: 0.2, g_ml: 1.03 },
  water:                { kcal: 0, p: 0, c: 0, f: 0, g_ml: 1 },
  salt:                 { kcal: 0, p: 0, c: 0, f: 0, g_ml: 1.2 },
  banana:               { kcal: 89, p: 1.1, c: 22.8, f: 0.3, unit_g: 118 },
  cottage_5pct:         { kcal: 95, p: 11, c: 1.5, f: 5, g_ml: 1.0 },
  plain_yogurt_3pct:    { kcal: 63, p: 3.5, c: 4.7, f: 3.3, g_ml: 1.03 },
  greek_yogurt_0pct:    { kcal: 59, p: 10.3, c: 3.6, f: 0.4, g_ml: 1.03 },
  peanut_butter:        { kcal: 588, p: 25, c: 20, f: 50, g_ml: 1.08 },
  rice_dry:             { kcal: 365, p: 7.1, c: 80, f: 0.7, g_ml: 0.85 },
  pasta_dry:            { kcal: 371, p: 13, c: 75, f: 1.5 },
  chicken_breast_raw:   { kcal: 120, p: 22.5, c: 0, f: 2.6 },
};
export const RECIPE_REF_KEYS = Object.keys(RECIPE_REF);
export const RECIPE_UNITS = ['g', 'ml', 'tsp', 'tbsp', 'cup', 'piece', 'pinch'];
/* a teaspoon is 5 ml, a tablespoon 15, a cup 240 - the measures the recipes in the app's languages use */
const ML = { ml: 1, tsp: 5, tbsp: 15, cup: 240 };

const num = (v, hi) => { const x = Number(v); return isFinite(x) && x > 0 && x <= hi ? x : 0; };
const r1 = (x) => Math.round(x * 10) / 10;

/* what one ingredient line weighs, in grams: worked out from its amount and unit wherever the unit says how, and the
   model's own grams only where it cannot be (a piece of something the table does not know, an amount with no unit) */
function lineGrams(x, ref) {
  const qty = num(x && x.qty, 10000), unit = String((x && x.unit) || ''), own = num(x && x.grams, 5000);
  if (!qty) return own;
  if (unit === 'g') return Math.min(5000, qty);
  if (ML[unit]) return Math.min(5000, qty * ML[unit] * ((ref && ref.g_ml) || (own ? own / (qty * ML[unit]) : 1)));
  if (unit === 'piece') return ref && ref.unit_g ? Math.min(5000, qty * ref.unit_g) : own;
  if (unit === 'pinch') return Math.min(5, qty * 0.4);
  return own;
}

/* per 100 g of one line: the table's when the line names a reference food, otherwise what the model gave - bounded,
   and never more protein, carbs and fat than the 100 g there are */
function lineRow(x) {
  const ref = RECIPE_REF[String((x && x.ref) || '')];
  if (ref) return { ref, row: ref };
  const c = x && x.per_100g && typeof x.per_100g === 'object' ? x.per_100g : null;
  if (!c) return { ref: null, row: null };
  const row = { kcal: num(c.kcal, 900), p: num(c.protein, 100), c: num(c.carbs, 100), f: num(c.fat, 100) };
  if (row.p + row.c + row.f > 100.5) return { ref: null, row: null };
  return { ref: null, row };
}

/* The whole batch as written: its figures, its raw weight, and one part per line for the breakdown the person sees.
   null when the item carries no usable ingredient - the ordinary paths then decide, as before. */
export function recipeCompute(it) {
  const lines = Array.isArray(it && it.ingredients) ? it.ingredients.slice(0, 40) : [];
  if (!lines.length) return null;
  const T = { kcal: 0, p: 0, c: 0, f: 0, g: 0 }, parts = [];
  let counted = 0;
  for (const x of lines) {
    if (!x || typeof x !== 'object') continue;
    const name = String(x.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!name) continue;
    const { ref, row } = lineRow(x);
    const g = lineGrams(x, ref);
    if (x.optional === true) { parts.push({ n: name, g: Math.round(g), k: 0, p: 0, x: 1 }); continue; }
    if (!row || !g) { parts.push({ n: name, g: Math.round(g), k: 0, p: 0, x: 2 }); continue; }
    const m = g / 100, k = row.kcal * m, p = row.p * m, c = row.c * m, f = row.f * m;
    T.kcal += k; T.p += p; T.c += c; T.f += f; T.g += g; counted++;
    parts.push({ n: name, g: Math.round(g), k: Math.round(k), p: r1(p) });
  }
  if (!counted) return null;
  return { kcal: T.kcal, p: T.p, c: T.c, f: T.f, grams: T.g, parts };
}

/* the lines that could not be worked out (x:2) - neither a reference food nor figures of its own - for the send-back */
export function recipeGaps(items) {
  const out = [];
  for (const it of Array.isArray(items) ? items : []) {
    const R = recipeCompute(it);
    if (R) for (const q of R.parts) if (q.x === 2) out.push(q.n);
  }
  return out;
}

/* A RECIPE TO KEEP (2 Jan 2027). Asaf: when someone sends a recipe and asks the coach to keep it, it goes into their
   recipe book. The model writes it in the book's own shape; this keeps only that shape, at sane lengths, and counts
   the whole batch from the lines the way a dish is counted. null when there is nothing to keep. */
const RBX_CATS = ['breakfast', 'main', 'side', 'soup', 'bake', 'dessert', 'drink'];
const str = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
const groups = (g) => (Array.isArray(g) ? g : []).slice(0, 12).map((x) => ({
  group: str(x && x.group, 80),
  items: (Array.isArray(x && x.items) ? x.items : []).map((t) => str(t, 400)).filter(Boolean).slice(0, 60),
})).filter((x) => x.items.length);
export function recipeSaveClean(rs) {
  if (!rs || typeof rs !== 'object') return null;
  const title = str(rs.title, 120), ingredients = groups(rs.ingredients), steps = groups(rs.steps);
  if (!title || !ingredients.length) return null;
  const num = (v, hi) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(hi, Math.round(n)) : 0; };
  const R = recipeCompute({ ingredients: rs.lines });
  return {
    title, emoji: str(rs.emoji, 8), cat: RBX_CATS.indexOf(rs.cat) >= 0 ? rs.cat : '',
    time: num(rs.time, 1440), serves: num(rs.serves, 100), ingredients, steps,
    tags: (Array.isArray(rs.tags) ? rs.tags : []).map((t) => str(t, 30)).filter(Boolean).slice(0, 3),
    notes: str(rs.notes, 1500),
    /* the whole batch; the book divides by serves when it shows a serving */
    nutri: R ? { kcal: Math.round(R.kcal), p: r1(R.p), c: r1(R.c), f: r1(R.f) } : null,
    parts: R ? R.parts : [],
  };
}
