// Health calculations used across the app. All inputs are metric (cm, kg).

export const ACTIVITY = {
  sedentary: { label: 'Sedentary', hint: 'Desk job, little exercise', factor: 1.2 },
  light: { label: 'Lightly active', hint: 'Exercise 1–3 days/week', factor: 1.375 },
  moderate: { label: 'Moderately active', hint: 'Exercise 3–5 days/week', factor: 1.55 },
  very: { label: 'Very active', hint: 'Hard exercise 6–7 days/week', factor: 1.725 },
};

export const GOALS = {
  lose: { label: 'Lose fat', icon: '🔥' },
  maintain: { label: 'Stay healthy', icon: '⚖️' },
  gain: { label: 'Build & tone', icon: '💪' },
};

// Fasting protocols: fast hours / eat hours. `level` drives the UI badge.
export const PLANS = {
  '12:12': { fast: 12, eat: 12, level: 'Beginner', desc: 'Overnight fast. Gentle start for everyone.' },
  '14:10': { fast: 14, eat: 10, level: 'Beginner', desc: 'Skip late snacks, push breakfast a little.' },
  '16:8': { fast: 16, eat: 8, level: 'Intermediate', desc: 'The most popular plan. Two to three meals.' },
  '18:6': { fast: 18, eat: 6, level: 'Advanced', desc: 'Two meals plus a snack in a short window.' },
  '20:4': { fast: 20, eat: 4, level: 'Expert', desc: 'Two meals in 4 hours. Not for beginners.' },
};

export function bmi(heightCm, weightKg) {
  if (!heightCm || !weightKg) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

// WHO standard cut-offs, and the lower Asian cut-offs (WHO expert consultation 2004,
// used by Indian guidelines) because South Asians carry more risk at a lower BMI.
export const BMI_STANDARDS = {
  who: { label: 'WHO (international)', bands: [18.5, 25, 30] },
  asian: { label: 'Asian / Indian', bands: [18.5, 23, 27.5] },
};

export function bmiCategory(value, standard = 'who') {
  if (value == null) return null;
  const [u, o, ob] = BMI_STANDARDS[standard].bands;
  if (value < u) return { key: 'under', label: 'Underweight', color: '#4BA3D9' };
  if (value < o) return { key: 'normal', label: 'Healthy', color: '#3BA776' };
  if (value < ob) return { key: 'over', label: 'Overweight', color: '#E9A400' };
  return { key: 'obese', label: 'Obese', color: '#E8553D' };
}

export function healthyWeightRange(heightCm, standard = 'who') {
  const m = heightCm / 100;
  const [low, high] = BMI_STANDARDS[standard].bands;
  return { min: 18.5 * m * m, max: (high - 0.1) * m * m, low, high };
}

// Mifflin–St Jeor
export function bmr({ sex, age, heightCm, weightKg }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function tdee(profile) {
  return bmr(profile) * (ACTIVITY[profile.activity]?.factor || 1.2);
}

// Daily targets with safety floors. Returns notes the UI shows to the user.
export function dailyTargets(profile, standard = 'who') {
  const b = bmr(profile);
  const t = tdee(profile);
  const value = bmi(profile.heightCm, profile.weightKg);
  const notes = [];
  let goal = profile.goal;
  if (goal === 'lose' && value < 18.5) {
    goal = 'maintain';
    notes.push('Your BMI is in the underweight range, so the plan aims to maintain weight instead of losing it.');
  }
  if (goal === 'gain' && value >= BMI_STANDARDS[standard].bands[1]) {
    goal = 'maintain';
    notes.push('Your BMI is above the healthy range, so calories are set to maintenance. Strength training will still help you build and tone.');
  }
  let kcal = t;
  if (goal === 'lose') kcal = t - 500;
  if (goal === 'gain') kcal = t + 250;
  const floor = profile.sex === 'male' ? 1500 : 1200;
  if (kcal < floor) {
    kcal = floor;
    notes.push(`Calories are kept at a minimum of ${floor} kcal/day for safety.`);
  }
  // Protein: use an adjusted weight when BMI is high so targets stay realistic.
  const range = healthyWeightRange(profile.heightCm, standard);
  const refWeight = value > 30 ? range.max : profile.weightKg;
  const perKg = goal === 'gain' ? 1.6 : goal === 'lose' ? 1.3 : 1.0;
  return {
    bmr: Math.round(b),
    tdee: Math.round(t),
    kcal: Math.round(kcal / 10) * 10,
    protein: Math.round(refWeight * perKg),
    waterL: Math.round(profile.weightKg * 0.035 * 10) / 10,
    goal,
    notes,
  };
}

// What the body is roughly doing after N hours without food (simplified, for motivation).
export const FAST_STAGES = [
  { h: 0, name: 'Digesting', desc: 'Blood sugar rises as your last meal is absorbed.' },
  { h: 4, name: 'Blood sugar settling', desc: 'Insulin falls back toward baseline.' },
  { h: 8, name: 'Using stored glycogen', desc: 'The liver releases stored sugar for energy.' },
  { h: 12, name: 'Fat-burning switch', desc: 'Glycogen runs low; the body leans more on fat.' },
  { h: 16, name: 'Ketosis begins', desc: 'Ketone levels start to rise as fat use increases.' },
  { h: 18, name: 'Deeper fat burning', desc: 'Fat is now a major fuel source.' },
];

export function currentStage(hours) {
  let s = FAST_STAGES[0];
  for (const st of FAST_STAGES) if (hours >= st.h) s = st;
  return s;
}

// --- unit helpers ---
export const cmToFtIn = (cm) => {
  const totalIn = cm / 2.54;
  let ft = Math.floor(totalIn / 12);
  let inch = Math.round(totalIn - ft * 12);
  if (inch === 12) { ft += 1; inch = 0; }
  return { ft, inch };
};
export const ftInToCm = (ft, inch) => (Number(ft) * 12 + Number(inch)) * 2.54;
export const kgToLb = (kg) => kg * 2.20462;
export const lbToKg = (lb) => lb / 2.20462;
