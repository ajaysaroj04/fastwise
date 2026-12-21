// Persistent app state. On Android it is saved with Capacitor Preferences
// (native SharedPreferences), in a browser with localStorage.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const KEY = 'fastwise.v1';
const native = Capacitor.isNativePlatform();

export const defaultState = () => ({
  version: 1,
  onboarded: false,
  profile: {
    name: '',
    sex: 'female',
    age: 30,
    heightCm: 165,
    weightKg: 70,
    goalWeightKg: 65,
    activity: 'light',
    goal: 'lose',
    bodyType: 'meso',
    diet: 'veg',
    caution: false,
  },
  settings: {
    units: 'metric', // or 'imperial'
    bmiStandard: 'asian',
    plan: '16:8',
    windowStart: '12:00',
    notify: {
      enabled: false,
      windowOpen: true,
      lastCall: true,
      fastStart: true,
      meals: true,
      weighIn: true,
      goalReached: true,
    },
    theme: 'auto',
  },
  fast: null, // { start: ms, targetHours }
  history: [], // [{ start, end, targetHours }]
  weights: [], // [{ date: 'YYYY-MM-DD', kg }]
  water: {}, // { 'YYYY-MM-DD': glasses }
  plans: {}, // { 'YYYY-MM-DD': [entries] }
});

function merge(base, saved) {
  if (!saved || typeof saved !== 'object') return base;
  const out = Array.isArray(base) ? [...saved] : { ...base };
  for (const k of Object.keys(saved)) {
    const b = base[k];
    const s = saved[k];
    out[k] = b && typeof b === 'object' && !Array.isArray(b) && s && typeof s === 'object' && !Array.isArray(s)
      ? merge(b, s)
      : s;
  }
  return out;
}

export async function loadState() {
  let raw = null;
  try {
    if (native) raw = (await Preferences.get({ key: KEY })).value;
    if (!raw) raw = localStorage.getItem(KEY);
  } catch (e) {
    console.warn('load failed', e);
  }
  try {
    return merge(defaultState(), raw ? JSON.parse(raw) : null);
  } catch {
    return defaultState();
  }
}

let timer = null;
export function saveState(state) {
  clearTimeout(timer);
  timer = setTimeout(() => writeNow(state), 150);
}

export async function writeNow(state) {
  const raw = JSON.stringify(state);
  try { localStorage.setItem(KEY, raw); } catch { /* storage may be unavailable */ }
  if (native) {
    try { await Preferences.set({ key: KEY, value: raw }); } catch (e) { console.warn('save failed', e); }
  }
}

export function exportJSON(state) {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || !parsed.profile) throw new Error('Not a FastWise backup file');
  return merge(defaultState(), parsed);
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
