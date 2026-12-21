// Meal library and plan generator.
// kcal / protein are approximate values for the portion described.
// diet: vegan < veg < egg < nonveg  (each preference allows the ones before it)

export const DIETS = {
  veg: { label: 'Vegetarian', icon: '🥗', allows: ['vegan', 'veg'] },
  egg: { label: 'Eggetarian', icon: '🥚', allows: ['vegan', 'veg', 'egg'] },
  nonveg: { label: 'Non-veg', icon: '🍗', allows: ['vegan', 'veg', 'egg', 'nonveg'] },
  vegan: { label: 'Vegan', icon: '🌱', allows: ['vegan'] },
};

export const MEALS = [
  // ---- Break-fast meals (first meal of the eating window) ----
  { id: 'b1', slot: 'first', diet: 'veg', name: 'Vegetable poha with peanuts', portion: '1.5 cups + 1 cup curd', kcal: 420, protein: 14 },
  { id: 'b2', slot: 'first', diet: 'veg', name: 'Moong dal chilla (2) with mint chutney', portion: '2 chillas + 100 g paneer', kcal: 450, protein: 28 },
  { id: 'b3', slot: 'first', diet: 'vegan', name: 'Vegetable upma', portion: '1.5 cups + 1 fruit', kcal: 400, protein: 10 },
  { id: 'b4', slot: 'first', diet: 'egg', name: 'Masala omelette with toast', portion: '3 eggs + 2 multigrain toast', kcal: 480, protein: 28 },
  { id: 'b5', slot: 'first', diet: 'veg', name: 'Overnight oats with fruit & nuts', portion: '60 g oats, milk, banana, almonds', kcal: 450, protein: 18 },
  { id: 'b6', slot: 'first', diet: 'veg', name: 'Idli sambar', portion: '4 idlis + sambar + chutney', kcal: 430, protein: 15 },
  { id: 'b7', slot: 'first', diet: 'veg', name: 'Paneer bhurji with roti', portion: '120 g paneer + 2 rotis', kcal: 520, protein: 26 },
  { id: 'b8', slot: 'first', diet: 'vegan', name: 'Besan chilla with vegetables', portion: '2 chillas + chutney', kcal: 380, protein: 16 },
  { id: 'b9', slot: 'first', diet: 'veg', name: 'Greek yogurt bowl', portion: '250 g yogurt, berries, seeds, muesli', kcal: 410, protein: 24 },
  { id: 'b10', slot: 'first', diet: 'egg', name: 'Egg bhurji & paratha', portion: '3 eggs + 1 small paratha', kcal: 500, protein: 25 },
  { id: 'b11', slot: 'first', diet: 'vegan', name: 'Peanut butter banana smoothie & toast', portion: 'soy milk, 2 tbsp PB, 1 toast', kcal: 470, protein: 20 },
  { id: 'b12', slot: 'first', diet: 'veg', name: 'Dosa with sambar', portion: '2 plain dosas + sambar', kcal: 460, protein: 13 },

  // ---- Lunch / main meals ----
  { id: 'l1', slot: 'main', diet: 'veg', name: 'Dal, rice, sabzi & salad', portion: '1 cup dal, 1 cup rice, 1 cup sabzi', kcal: 560, protein: 20 },
  { id: 'l2', slot: 'main', diet: 'veg', name: 'Rajma chawal with curd', portion: '1 cup rajma, 1 cup rice, curd', kcal: 600, protein: 22 },
  { id: 'l3', slot: 'main', diet: 'vegan', name: 'Chole with 2 rotis & salad', portion: '1 cup chole, 2 rotis', kcal: 550, protein: 19 },
  { id: 'l4', slot: 'main', diet: 'nonveg', name: 'Chicken curry, roti & salad', portion: '150 g chicken, 2 rotis', kcal: 590, protein: 40 },
  { id: 'l5', slot: 'main', diet: 'nonveg', name: 'Grilled fish, rice & vegetables', portion: '150 g fish, 1 cup rice', kcal: 540, protein: 38 },
  { id: 'l6', slot: 'main', diet: 'veg', name: 'Palak paneer with 2 rotis', portion: '1 cup palak paneer, 2 rotis', kcal: 580, protein: 26 },
  { id: 'l7', slot: 'main', diet: 'vegan', name: 'Quinoa & chickpea bowl', portion: '1 cup quinoa, chickpeas, veg, tahini', kcal: 530, protein: 21 },
  { id: 'l8', slot: 'main', diet: 'egg', name: 'Egg curry with brown rice', portion: '3 eggs, 1 cup brown rice', kcal: 560, protein: 26 },
  { id: 'l9', slot: 'main', diet: 'nonveg', name: 'Chicken biryani (home-style) & raita', portion: '1.5 cups biryani, raita', kcal: 620, protein: 32 },
  { id: 'l10', slot: 'main', diet: 'veg', name: 'Curd rice with sprouts salad', portion: '1.5 cups curd rice, sprouts', kcal: 500, protein: 18 },
  { id: 'l11', slot: 'main', diet: 'vegan', name: 'Tofu stir-fry with rice', portion: '150 g tofu, vegetables, 1 cup rice', kcal: 540, protein: 26 },
  { id: 'l12', slot: 'main', diet: 'veg', name: 'Sambar rice & poriyal', portion: '1.5 cups sambar rice, veg poriyal', kcal: 520, protein: 16 },
  { id: 'l13', slot: 'main', diet: 'nonveg', name: 'Chicken salad wrap', portion: '120 g chicken, whole-wheat wrap', kcal: 480, protein: 35 },

  // ---- Dinners (last meal before the fast) ----
  { id: 'd1', slot: 'last', diet: 'veg', name: 'Paneer tikka with salad & 1 roti', portion: '150 g paneer, salad, 1 roti', kcal: 520, protein: 30 },
  { id: 'd2', slot: 'last', diet: 'vegan', name: 'Moong dal khichdi', portion: '1.5 cups khichdi + veg', kcal: 450, protein: 17 },
  { id: 'd3', slot: 'last', diet: 'nonveg', name: 'Tandoori chicken & sautéed veg', portion: '200 g chicken, vegetables', kcal: 480, protein: 48 },
  { id: 'd4', slot: 'last', diet: 'veg', name: 'Mixed dal, 2 rotis & salad', portion: '1 cup dal, 2 rotis, salad', kcal: 500, protein: 21 },
  { id: 'd5', slot: 'last', diet: 'egg', name: 'Vegetable egg fried rice (light)', portion: '2 eggs, 1 cup rice, vegetables', kcal: 490, protein: 22 },
  { id: 'd6', slot: 'last', diet: 'vegan', name: 'Vegetable soup & chickpea salad', portion: '2 cups soup, 1 cup chana salad', kcal: 420, protein: 18 },
  { id: 'd7', slot: 'last', diet: 'nonveg', name: 'Fish curry with 1 cup rice', portion: '150 g fish, 1 cup rice', kcal: 520, protein: 36 },
  { id: 'd8', slot: 'last', diet: 'veg', name: 'Methi thepla with curd', portion: '3 theplas, 1 cup curd', kcal: 480, protein: 17 },
  { id: 'd9', slot: 'last', diet: 'vegan', name: 'Rajma / lentil soup with roti', portion: '1.5 cups, 1 roti', kcal: 440, protein: 19 },
  { id: 'd10', slot: 'last', diet: 'egg', name: 'Egg & vegetable wrap', portion: '2 eggs, whole-wheat wrap, veg', kcal: 450, protein: 22 },
  { id: 'd11', slot: 'last', diet: 'veg', name: 'Vegetable pulao & raita', portion: '1.5 cups pulao, raita', kcal: 500, protein: 14 },

  // ---- Snacks ----
  { id: 's1', slot: 'snack', diet: 'vegan', name: 'Roasted chana & a fruit', portion: '40 g chana + 1 apple', kcal: 230, protein: 9 },
  { id: 's2', slot: 'snack', diet: 'veg', name: 'Buttermilk & handful of nuts', portion: '1 glass chaas + 20 g nuts', kcal: 200, protein: 7 },
  { id: 's3', slot: 'snack', diet: 'egg', name: '2 boiled eggs with pepper', portion: '2 eggs', kcal: 150, protein: 12 },
  { id: 's4', slot: 'snack', diet: 'vegan', name: 'Sprouts chaat', portion: '1 cup sprouts, onion, lemon', kcal: 180, protein: 11 },
  { id: 's5', slot: 'snack', diet: 'veg', name: 'Makhana roasted in ghee', portion: '30 g makhana', kcal: 160, protein: 5 },
  { id: 's6', slot: 'snack', diet: 'veg', name: 'Paneer cubes & cucumber', portion: '80 g paneer', kcal: 230, protein: 15 },
  { id: 's7', slot: 'snack', diet: 'vegan', name: 'Hummus with carrot sticks', portion: '4 tbsp hummus', kcal: 200, protein: 7 },
  { id: 's8', slot: 'snack', diet: 'veg', name: 'Protein lassi', portion: '1 glass curd lassi, no sugar', kcal: 220, protein: 13 },
  { id: 's9', slot: 'snack', diet: 'nonveg', name: 'Chicken tikka bites', portion: '100 g chicken', kcal: 190, protein: 26 },
];

export const SLOT_LABELS = {
  first: 'Break your fast',
  main: 'Lunch',
  snack: 'Snack',
  last: 'Last meal',
  side: 'Add-on',
};

// Meal structure inside the eating window, by window length.
// share = fraction of daily calories; at = fraction of the window when it happens.
export function mealStructure(eatHours) {
  if (eatHours <= 4) return [
    { slot: 'first', share: 0.55, at: 0 },
    { slot: 'last', share: 0.45, at: 1 },
  ];
  if (eatHours <= 6) return [
    { slot: 'first', share: 0.45, at: 0 },
    { slot: 'snack', share: 0.15, at: 0.5 },
    { slot: 'last', share: 0.4, at: 1 },
  ];
  if (eatHours <= 8) return [
    { slot: 'first', share: 0.35, at: 0 },
    { slot: 'main', share: 0.25, at: 0.45 },
    { slot: 'snack', share: 0.1, at: 0.7 },
    { slot: 'last', share: 0.3, at: 1 },
  ];
  return [
    { slot: 'first', share: 0.3, at: 0 },
    { slot: 'main', share: 0.3, at: 0.4 },
    { slot: 'snack', share: 0.1, at: 0.65 },
    { slot: 'last', share: 0.3, at: 1 },
  ];
}

// Small seeded RNG so a given day's plan is stable until the user changes it.
function rng(seed) {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function candidates(slot, diet) {
  const allowed = DIETS[diet]?.allows || DIETS.veg.allows;
  // "main" can also draw from "last" dishes and vice versa for variety.
  const slots = slot === 'main' ? ['main', 'last'] : slot === 'last' ? ['last', 'main'] : slot === 'side' ? ['snack'] : [slot];
  return MEALS.filter((m) => slots.includes(m.slot) && allowed.includes(m.diet));
}

// Portion multiplier so a dish meets its calorie share, kept to sensible portions.
export function portionFor(meal, targetKcal) {
  const raw = targetKcal / meal.kcal;
  return Math.min(1.6, Math.max(0.6, Math.round(raw * 4) / 4));
}

/**
 * Build one day's plan.
 * @param {object} o { dateKey, kcal, diet, eatHours, windowStart: 'HH:MM', seedSalt }
 */
export function generateDay(o) {
  const rand = rng(o.dateKey + (o.seedSalt || ''));
  const structure = mealStructure(o.eatHours);
  const used = new Set();
  const [sh, sm] = o.windowStart.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const lastOffset = Math.max(0, o.eatHours * 60 - 30); // last meal 30 min before the window closes
  const out = [];
  structure.forEach((s, i) => {
    const target = o.kcal * s.share;
    const pool = candidates(s.slot, o.diet).filter((m) => !used.has(m.id));
    // prefer dishes whose base calories are near target, then add randomness
    const scored = pool
      .map((m) => ({ m, score: Math.abs(m.kcal - target) / target + rand() * 0.6 }))
      .sort((a, b) => a.score - b.score);
    const pick = (scored[0] || { m: candidates(s.slot, o.diet)[0] }).m;
    used.add(pick.id);
    const minutes = startMin + Math.round((s.at * lastOffset) / 15) * 15; // round to 15 min
    const factor = portionFor(pick, target);
    out.push({ key: `${s.slot}-${i}`, slot: s.slot, mealId: pick.id, time: minutesToHHMM(minutes), factor, targetKcal: Math.round(target), eaten: false });
    // Big meals in short windows: add side dishes so the plan still meets the calorie target.
    let remaining = target - pick.kcal * factor;
    let n = 0;
    while (remaining > 140 && n < 2) {
      const sides = candidates('snack', o.diet).filter((m) => !used.has(m.id));
      if (!sides.length) break;
      const side = sides.sort((a, b) => Math.abs(a.kcal - remaining) - Math.abs(b.kcal - remaining) + (rand() - 0.5) * 60)[0];
      used.add(side.id);
      const f = portionFor(side, remaining);
      out.push({ key: `${s.slot}-${i}-side${n}`, slot: 'side', mealId: side.id, time: minutesToHHMM(minutes), factor: f, targetKcal: Math.round(remaining), eaten: false });
      remaining -= side.kcal * f;
      n++;
    }
  });
  return out;
}

export function swapMeal(entry, diet, avoidIds = []) {
  const pool = candidates(entry.slot, diet).filter((m) => m.id !== entry.mealId && !avoidIds.includes(m.id));
  if (!pool.length) return entry;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { ...entry, mealId: pick.id, factor: portionFor(pick, entry.targetKcal), eaten: false };
}

export const mealById = (id) => MEALS.find((m) => m.id === id);

export function minutesToHHMM(min) {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
