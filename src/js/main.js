import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import {
  ACTIVITY, GOALS, PLANS, BMI_STANDARDS, FAST_STAGES, bmi, bmiCategory, healthyWeightRange,
  dailyTargets, currentStage, cmToFtIn, ftInToCm, kgToLb, lbToKg,
} from './calc.js';
import { DIETS, SLOT_LABELS, generateDay, swapMeal, mealById, minutesToHHMM } from './meals.js';
import { loadState, saveState, writeNow, exportJSON, importJSON, todayKey, defaultState } from './storage.js';
import { BODY_TYPES, bodySVG, bmiGauge, ring, weightChart } from './graphics.js';
import * as notify from './notify.js';
import { FOOD, ICON, SUN, MOON, COACH, HERO, foodArt } from './illustrations.js';

let S; // app state
let view = 'home';
let step = 0; // onboarding step
let planDate = todayKey();
let modalOpen = false;
const app = document.getElementById('app');

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const imperial = () => S.settings.units === 'imperial';
const fmtW = (kg, d = 1) => (kg == null ? '–' : imperial() ? `${kgToLb(kg).toFixed(d === 1 ? 0 : d)} lb` : `${kg.toFixed(d)} kg`);
const fmtH = (cm) => { if (imperial()) { const { ft, inch } = cmToFtIn(cm); return `${ft}′ ${inch}″`; } return `${Math.round(cm)} cm`; };
const pad = (n) => String(n).padStart(2, '0');
const fmtDur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`; };
const fmtHrs = (ms) => { const t = Math.round(ms / 60e3); const h = Math.floor(t / 60); return h ? `${h}h ${t % 60}m` : `${t}m`; };
const fmtClock = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const fmt12 = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return fmtClock(d); };
const plan = () => PLANS[S.settings.plan] || PLANS['16:8'];
const targets = () => dailyTargets(S.profile, S.settings.bmiStandard);
const save = () => saveState(S);

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 3200);
}
document.addEventListener('fw-toast', (e) => toast(e.detail));

function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  keys.slice(0, -1).forEach((k) => { o = o[k]; });
  o[keys[keys.length - 1]] = value;
}

// Plans allowed for this user (extra caution for minors and people who flagged a condition).
function allowedPlans() {
  if (S.profile.age < 18 || S.profile.caution) return ['12:12'];
  return Object.keys(PLANS);
}

// Eating-window schedule for "now".
function windowInfo(now = new Date()) {
  const [h, m] = S.settings.windowStart.split(':').map(Number);
  const start = new Date(now); start.setHours(h, m, 0, 0);
  let end = new Date(start.getTime() + plan().eat * 3600e3);
  // if the window started yesterday and is still open (late windows)
  const prevStart = new Date(start.getTime() - 86400e3);
  const prevEnd = new Date(prevStart.getTime() + plan().eat * 3600e3);
  if (now >= prevStart && now < prevEnd) return { open: true, start: prevStart, end: prevEnd };
  if (now >= start && now < end) return { open: true, start, end };
  // fasting per schedule: last window end -> next window start
  const lastEnd = now >= end ? end : prevEnd;
  const nextStart = now < start ? start : new Date(start.getTime() + 86400e3);
  return { open: false, lastEnd, nextStart };
}

function ensurePlan(key) {
  if (!S.plans[key]) {
    S.plans[key] = generateDay({ dateKey: key, kcal: targets().kcal, diet: S.profile.diet, eatHours: plan().eat, windowStart: S.settings.windowStart });
    // keep only the last 14 days of plans
    const keys = Object.keys(S.plans).sort();
    while (keys.length > 21) delete S.plans[keys.shift()];
    save();
  }
  return S.plans[key];
}

// Settings changed: rebuild upcoming plans. Today's plan is kept once the user has
// started ticking off meals, so their progress isn't lost.
function resetFuturePlans() {
  const today = todayKey();
  Object.keys(S.plans).forEach((k) => {
    if (k > today || (k === today && !S.plans[k].some((e) => e.eaten))) delete S.plans[k];
  });
}

async function reschedule(showToast = false) {
  try {
    const r = await notify.rescheduleAll(S);
    if (showToast && S.settings.notify.enabled) toast(r.perm && r.perm !== 'granted' ? 'Notifications are blocked. Allow them in Android settings.' : `${r.count} reminders scheduled`);
  } catch (e) {
    console.warn(e);
  }
}

function streak() {
  const done = new Set(S.history.filter((f) => f.end - f.start >= f.targetHours * 3600e3 * 0.95).map((f) => todayKey(new Date(f.end))));
  let d = new Date();
  if (!done.has(todayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (done.has(todayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---------- shell ----------
function render() {
  lastMode = null;
  if (!S.onboarded) { app.innerHTML = onboardingView(); return; }
  const views = { home: homeView, plan: planView, body: bodyView, settings: settingsView };
  app.innerHTML = `
    <main class="view" id="view">${views[view]()}</main>
    <nav class="tabs">
      ${[['home', 'Fast', iconTimer], ['plan', 'Meals', iconMeal], ['body', 'Body', iconBody], ['settings', 'Settings', iconGear]]
        .map(([k, l, ic]) => `<button class="tab ${view === k ? 'on' : ''}" data-action="nav" data-view="${k}">${ic}<span>${l}</span></button>`).join('')}
    </nav>`;
  if (view === 'home') tick();
}

const iconTimer = '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l3 2M9 2h6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const iconMeal = '<svg viewBox="0 0 24 24"><path d="M5 3v8a3 3 0 0 0 3 3v7M8 3v6M11 3v8a3 3 0 0 1-3 3M17 21V3c-2 1-3 4-3 8h3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const iconBody = '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="2.5" fill="currentColor"/><path d="M5 9h14M12 9v6m0 0-3 7m3-7 3 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const iconGear = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

// ---------- onboarding ----------
function heightInputs(prefix = 'ob') {
  if (imperial()) {
    const { ft, inch } = cmToFtIn(S.profile.heightCm);
    return `<div class="row2"><label>Height (ft)<input type="number" inputmode="numeric" min="3" max="8" value="${ft}" data-action="height-ft" id="${prefix}-ft"></label>
      <label>(in)<input type="number" inputmode="numeric" min="0" max="11" value="${inch}" data-action="height-in" id="${prefix}-in"></label></div>`;
  }
  return `<label>Height (cm)<input type="number" inputmode="decimal" min="100" max="250" value="${Math.round(S.profile.heightCm)}" data-action="height-cm"></label>`;
}
function weightInput(field = 'weightKg', label = 'Weight') {
  const v = S.profile[field];
  return `<label>${label} (${imperial() ? 'lb' : 'kg'})<input type="number" inputmode="decimal" step="0.1" min="25" max="350" value="${imperial() ? Math.round(kgToLb(v)) : v}" data-action="weight" data-field="${field}"></label>`;
}
function unitToggle() {
  return `<div class="seg small">${['metric', 'imperial'].map((u) => `<button class="${S.settings.units === u ? 'on' : ''}" data-action="units" data-units="${u}">${u === 'metric' ? 'cm · kg' : 'ft · lb'}</button>`).join('')}</div>`;
}
function bodyTypePicker() {
  return `<div class="bodytypes">${Object.entries(BODY_TYPES).map(([k, t]) => `
    <button class="bt ${S.profile.bodyType === k ? 'on' : ''}" data-action="bodytype" data-type="${k}" aria-pressed="${S.profile.bodyType === k}">
      ${bodySVG(k, S.profile.sex, { size: 130 })}
      <b>${t.short}</b><small>${t.label}</small>
    </button>`).join('')}</div>
    <p class="muted center">${BODY_TYPES[S.profile.bodyType].desc}</p>`;
}
function choiceCards(group, options, current) {
  return `<div class="choices">${Object.entries(options).map(([k, o]) => `
    <button class="choice ${current === k ? 'on' : ''}" data-action="choose" data-path="${group}" data-value="${k}">
      ${ICON[k] ? `<span class="ci">${ICON[k]}</span>` : ''}<span><b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ''}</span>
    </button>`).join('')}</div>`;
}
function windowRangeText() {
  return `Eat from <b>${fmt12(S.settings.windowStart)}</b> to <b>${fmt12(minutesToHHMM(toMin(S.settings.windowStart) + plan().eat * 60))}</b>, then fast until the next day.`;
}
function planCards() {
  const allowed = allowedPlans();
  return `<div class="plans">${Object.entries(PLANS).map(([k, p]) => {
    const dis = !allowed.includes(k);
    return `<button class="plancard ${S.settings.plan === k ? 'on' : ''}" data-action="plan" data-plan="${k}" ${dis ? 'disabled' : ''}>
      <span class="pk">${k}</span><span class="lvl lvl-${p.level.toLowerCase()}">${p.level}</span>
      <small>${p.desc}</small>
    </button>`;
  }).join('')}</div>
  ${allowed.length === 1 ? `<div class="note warn">${S.profile.age < 18 ? 'Longer fasts are not recommended under 18, so only the overnight 12:12 plan is available.' : 'Please talk to your doctor before fasting. Only the gentle 12:12 plan is available.'}</div>` : ''}`;
}

function onboardingView() {
  const steps = [
    () => `
      <div class="hero"><div class="hero-art">${HERO}</div>
      <h1>Hi, I'm FastWise</h1><p>Your friendly fasting coach. I'll time your fasts, plan tasty meals, remind you when to eat and help you track your progress.</p></div>
      <label>What should we call you?<input type="text" maxlength="30" placeholder="Your name" value="${esc(S.profile.name)}" data-bind="profile.name"></label>
      <div class="note">FastWise gives general wellness guidance, not medical advice. Speak to a doctor before fasting if you are pregnant or breastfeeding, have diabetes or take regular medication, or have a history of eating disorders.</div>`,
    () => `
      <h2>Tell me about you</h2>
      <div class="seg">${['female', 'male'].map((x) => `<button class="${S.profile.sex === x ? 'on' : ''}" data-action="choose" data-path="profile.sex" data-value="${x}">${x === 'female' ? '♀ Female' : '♂ Male'}</button>`).join('')}</div>
      <label>Age<input type="number" inputmode="numeric" min="13" max="100" value="${S.profile.age}" data-bind="profile.age" data-num></label>
      <div class="between"><span class="muted">Units</span>${unitToggle()}</div>
      ${heightInputs()}
      ${weightInput()}
      <label class="check"><input type="checkbox" ${S.profile.caution ? 'checked' : ''} data-bind="profile.caution" data-bool>
        <span>I am pregnant or breastfeeding, have diabetes or take regular medication, or have a history of eating disorders</span></label>`,
    () => `
      <h2>Which body type is closest to yours?</h2><p class="muted">Tap a figure. It helps me tailor your tips and targets.</p>
      ${bodyTypePicker()}
      <h3>Your goal</h3>${choiceCards('profile.goal', GOALS, S.profile.goal)}
      ${weightInput('goalWeightKg', 'Goal weight')}`,
    () => `
      <h2>How do you live and eat?</h2>
      <h3>Activity level</h3>${choiceCards('profile.activity', ACTIVITY, S.profile.activity)}
      <h3>Food preference</h3>${choiceCards('profile.diet', DIETS, S.profile.diet)}`,
    () => `
      <h2>Pick your fasting rhythm</h2>
      <div id="plan-cards">${planCards()}</div>
      <label>Eating window starts at<input type="time" value="${S.settings.windowStart}" data-action="window"></label>
      <p class="muted" id="window-range">${windowRangeText()}</p>
      <label class="check"><input type="checkbox" ${S.settings.notify.enabled ? 'checked' : ''} data-action="notify-master">
        <span>Send me reminders to start and break my fast, for meals, and for a weekly weigh-in</span></label>`,
  ];
  const last = steps.length - 1;
  return `<div class="onboard">
    <div class="dots">${steps.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
    <div class="obbody">${steps[step]()}</div>
    <div class="obnav">
      ${step > 0 ? '<button class="btn ghost" data-action="ob-back">Back</button>' : '<span></span>'}
      <button class="btn" data-action="${step === last ? 'ob-finish' : 'ob-next'}">${step === last ? 'Start my plan' : 'Continue'}</button>
    </div></div>`;
}
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// ---------- home (fasting timer) ----------
function coachLine() {
  const name = S.profile.name ? `, ${esc(S.profile.name)}` : '';
  if (S.fast) {
    const el = Date.now() - S.fast.start;
    const goal = S.fast.targetHours * 3600e3;
    if (el >= goal) return `You did it${name}! Your ${S.fast.targetHours}-hour goal is complete. Break your fast with something wholesome.`;
    const p = el / goal;
    if (p > 0.75) return `Almost there${name}! Just ${fmtHrs(goal - el)} to go. A glass of water helps.`;
    if (p > 0.4) return `You're past the halfway mark${name}. Keep sipping water and stay busy.`;
    return `Nice start${name}! Your body is settling in. Water, black coffee or plain tea are all fine.`;
  }
  const w = windowInfo();
  if (w.open) return `Your eating window is open${name}. Check today's meals and enjoy them slowly.`;
  const st = streak();
  if (st >= 2) return `${st}-day streak${name}! Start your fast to keep it going.`;
  return `Ready when you are${name}. Start the timer and I'll keep track.`;
}

function homeView() {
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const w = windowInfo();
  const fasting = !!S.fast;
  const st = streak();
  const done = S.history.filter((f) => f.end - f.start >= f.targetHours * 3600e3 * 0.95);
  const longest = S.history.reduce((m, f) => Math.max(m, f.end - f.start), 0);
  const avg = S.history.length ? S.history.reduce((a, f) => a + (f.end - f.start), 0) / S.history.length : 0;
  const t = targets();
  const glasses = S.water[todayKey()] || 0;
  const glassGoal = Math.max(6, Math.round((t.waterL * 1000) / 250));

  let actions;
  if (fasting) {
    actions = `<button class="btn big dark" data-action="end-fast">End fast</button>
      <button class="link" data-action="edit-start">Edit start time</button>`;
  } else if (w.open) {
    actions = `<button class="btn big" data-action="start-fast">Start my ${plan().fast}h fast</button>`;
  } else {
    actions = `<button class="btn big" data-action="start-fast-at" data-at="${w.lastEnd.getTime()}">Start fast from ${fmtClock(w.lastEnd)}</button>
      <button class="link" data-action="start-fast">Start from now instead</button>`;
  }

  return `
    <header class="top"><div><small class="muted">${greet}</small><h1>${esc(S.profile.name) || 'FastWise'}</h1></div>
      <button class="chip" data-action="nav" data-view="settings">${S.settings.plan}</button></header>
    <div class="coach">${COACH}<p id="coach-line">${coachLine()}</p></div>
    <section class="hero-card" id="timer-card"></section>
    <div class="actions">${actions}</div>
    <section class="stats">
      <div class="t-peach">${ICON.flame}<b>${st}</b><small>day streak</small></div>
      <div class="t-butter">${ICON.trophy}<b>${done.length}</b><small>fasts done</small></div>
      <div class="t-lav">${ICON.clock}<b>${avg ? fmtHrs(avg) : '–'}</b><small>average</small></div>
      <div class="t-mint">${ICON.star}<b>${longest ? fmtHrs(longest) : '–'}</b><small>longest</small></div>
    </section>
    <section class="card water">
      <div class="card-head"><span class="badge-ic t-sky">${ICON.drop}</span><div><h3>Water today</h3><small class="muted">${glasses} of ${glassGoal} glasses · ${t.waterL} L goal</small></div></div>
      <div class="glasses">${Array.from({ length: glassGoal }, (_, i) => `<span class="glass ${i < glasses ? 'full' : ''}"></span>`).join('')}</div>
      <div class="row2"><button class="btn soft" data-action="water" data-d="-1">− Glass</button><button class="btn sky" data-action="water" data-d="1">+ Glass</button></div>
      <p class="muted small">Water, black coffee, plain tea and unsweetened green tea won't break your fast.</p>
    </section>
    <section class="card">
      <h3>What's happening in your body</h3>
      <ol class="stages" id="stages">${stagesList(fasting ? (Date.now() - S.fast.start) / 3600e3 : -1)}</ol>
    </section>
    <section class="card">
      <h3>Recent fasts</h3>
      ${S.history.length ? `<ul class="list">${S.history.slice(-7).reverse().map((f) => {
        const ok = f.end - f.start >= f.targetHours * 3600e3 * 0.95;
        return `<li><span class="dot ${ok ? 'ok' : ''}">${ok ? '✓' : ''}</span><div><b>${fmtHrs(f.end - f.start)}</b> <small class="muted">of ${f.targetHours}h</small><br>
          <small class="muted">${new Date(f.start).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}, ${fmtClock(f.start)} → ${fmtClock(f.end)}</small></div>
          <button class="icon-btn" data-action="del-fast" data-start="${f.start}" aria-label="Delete">✕</button></li>`;
      }).join('')}</ul>` : `<div class="empty">${ICON.clock}<p>Your completed fasts will show up here.</p></div>`}
    </section>`;
}

function stagesList(hours) {
  return FAST_STAGES.map((s) => `<li class="${hours >= s.h ? 'reached' : ''} ${hours >= 0 && currentStage(hours) === s ? 'now' : ''}">
    <span class="sh">${s.h}h</span><div><b>${s.name}</b><small>${s.desc}</small></div></li>`).join('');
}

let lastStage = null;
let lastMode = null;
function tick() {
  const card = document.getElementById('timer-card');
  if (!card) return;
  const now = Date.now();
  const ringOpts = (c) => ({ color: c, track: 'rgba(255,255,255,.28)', size: 220, stroke: 18 });
  let mode, html;
  if (S.fast) {
    const el = now - S.fast.start;
    const goal = S.fast.targetHours * 3600e3;
    const doneGoal = el >= goal;
    const stage = currentStage(el / 3600e3);
    mode = doneGoal ? 'done' : 'fasting';
    html = `<div class="hc-art">${doneGoal ? SUN : MOON}</div>
      <div class="ringwrap">${ring(el / goal, ringOpts('#fff'))}
      <div class="ringtext"><small>${doneGoal ? 'Goal reached!' : 'Fasting'}</small><b>${fmtDur(el)}</b>
      <small>${doneGoal ? `+${fmtHrs(el - goal)} extra` : `${fmtHrs(goal - el)} to go`}</small></div></div>
      <div class="ringmeta"><div><small>Started</small><b>${fmtClock(S.fast.start)}</b></div><div><small>Stage</small><b>${stage.name}</b></div><div><small>Goal</small><b>${fmtClock(S.fast.start + goal)}</b></div></div>`;
    if (lastStage !== stage.name) {
      lastStage = stage.name;
      const st = document.getElementById('stages');
      if (st) st.innerHTML = stagesList(el / 3600e3);
      const cl = document.getElementById('coach-line');
      if (cl) cl.innerHTML = coachLine();
    }
  } else {
    const w = windowInfo();
    if (w.open) {
      mode = 'eating';
      html = `<div class="hc-art">${SUN}</div>
        <div class="ringwrap">${ring((now - w.start) / (w.end - w.start), ringOpts('#fff'))}
        <div class="ringtext"><small>Eating window</small><b>${fmtDur(w.end - now)}</b><small>left to eat</small></div></div>
        <div class="ringmeta"><div><small>Opened</small><b>${fmtClock(w.start)}</b></div><div><small>Closes</small><b>${fmtClock(w.end)}</b></div><div><small>Plan</small><b>${S.settings.plan}</b></div></div>`;
    } else {
      mode = 'idle';
      html = `<div class="hc-art">${MOON}</div>
        <div class="ringwrap">${ring(0, ringOpts('#fff'))}
        <div class="ringtext"><small>Fasting time</small><b class="word">Not tracking yet</b><small>Next meal at ${fmtClock(w.nextStart)}</small></div></div>
        <p class="hc-note">Your schedule says it's fasting time. Start the timer so I can track it.</p>`;
    }
  }
  if (lastMode !== mode) { card.className = `hero-card m-${mode}`; lastMode = mode; }
  card.innerHTML = html;
}

// ---------- meal plan ----------
function planView() {
  const t = targets();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  const entries = ensurePlan(planDate);
  const meals = entries.map((e) => ({ e, m: mealById(e.mealId) })).filter((x) => x.m);
  const total = meals.reduce((a, { e, m }) => a + m.kcal * e.factor, 0);
  const protein = meals.reduce((a, { e, m }) => a + m.protein * e.factor, 0);
  const eaten = meals.filter(({ e }) => e.eaten).reduce((a, { e, m }) => a + m.kcal * e.factor, 0);
  const end = minutesToHHMM(toMin(S.settings.windowStart) + plan().eat * 60);
  return `
    <header class="top"><div><small class="muted">${DIETS[S.profile.diet].label} · ${S.settings.plan}</small><h1>Today's menu</h1></div>
      <button class="chip" data-action="regen">↻ New plan</button></header>
    <div class="days">${days.map((d) => { const k = todayKey(d); return `<button class="day ${k === planDate ? 'on' : ''}" data-action="plan-date" data-date="${k}">
      <small>${d.toLocaleDateString(undefined, { weekday: 'short' })}</small><b>${d.getDate()}</b></button>`; }).join('')}</div>
    <section class="card summary warm">
      <div><small>Target</small><b>${t.kcal}</b><small>kcal</small></div>
      <div><small>Planned</small><b>${Math.round(total)}</b><small>kcal</small></div>
      <div><small>Protein</small><b>${Math.round(protein)}g</b><small>of ${t.protein}g</small></div>
      <div class="bar"><i style="width:${Math.min(100, (eaten / t.kcal) * 100).toFixed(0)}%"></i></div>
      <small class="muted">Eaten so far: ${Math.round(eaten)} kcal · Window ${fmt12(S.settings.windowStart)} – ${fmt12(end)}</small>
    </section>
    ${meals.map(({ e, m }) => `
      <section class="card meal s-${e.slot} ${e.eaten ? 'eaten' : ''}">
        <div class="meal-row">
          <div class="food-art">${foodArt(m.name)}${e.eaten ? '<span class="tick">✓</span>' : ''}</div>
          <div class="meal-info">
            <div class="mt"><span class="time">${fmt12(e.time)}</span><span class="slot">${SLOT_LABELS[e.slot]}</span></div>
            <h3>${esc(m.name)}</h3>
            <p class="muted small">${esc(m.portion)}${e.factor !== 1 ? ` · <b>×${e.factor}</b> portion` : ''}</p>
            <div class="macros"><span class="pill-s kcal">${Math.round(m.kcal * e.factor)} kcal</span><span class="pill-s prot">${Math.round(m.protein * e.factor)}g protein</span></div>
          </div>
        </div>
        <div class="row-btns"><button class="btn soft small" data-action="swap" data-key="${e.key}">↻ Swap</button>
          <button class="btn small ${e.eaten ? 'ok' : ''}" data-action="eaten" data-key="${e.key}">${e.eaten ? '✓ Eaten' : 'Mark as eaten'}</button></div>
      </section>`).join('')}
    <section class="card tipcard">
      <div class="card-head"><span class="badge-ic t-mint">${COACH}</span><h3>Coach's tips</h3></div>
      <ul class="tips">
        <li>Break your fast gently: start with water, then a protein-rich meal.</li>
        <li>Fill half your plate with vegetables, a quarter with protein (dal, paneer, eggs, chicken), a quarter with grains.</li>
        <li>Avoid sugary drinks and fried snacks right before the fast. They make hunger worse.</li>
        <li>Feeling dizzy, unwell or very weak? Eat something and shorten your fast.</li>
      </ul>
    </section>`;
}

// ---------- body ----------
function bodyView() {
  const p = S.profile;
  const value = bmi(p.heightCm, p.weightKg);
  const cat = bmiCategory(value, S.settings.bmiStandard);
  const range = healthyWeightRange(p.heightCm, S.settings.bmiStandard);
  const t = targets();
  const ws = [...S.weights].sort((a, b) => a.date.localeCompare(b.date));
  const first = ws[0];
  const change = first ? p.weightKg - first.kg : 0;
  const toGoal = p.weightKg - p.goalWeightKg;
  const tipsByType = {
    ecto: 'Prioritise enough calories and protein in your window. Shorter fasts (12–14h) and strength training work well.',
    meso: 'You respond well to training. Pair 16:8 with strength work and keep protein high.',
    endo: 'Focus on protein, fibre and vegetables, limit refined carbs, and add daily walking. 16:8 suits many people with this type.',
  };
  return `
    <header class="top"><div><small class="muted">${fmtH(p.heightCm)} · ${fmtW(p.weightKg)}</small><h1>Body</h1></div>
      <button class="chip" data-action="log-weight-open">+ Weigh-in</button></header>
    <section class="card center">
      <div class="between"><h3>BMI</h3>
        <div class="seg small">${Object.entries(BMI_STANDARDS).map(([k, s]) => `<button class="${S.settings.bmiStandard === k ? 'on' : ''}" data-action="bmi-std" data-std="${k}">${k === 'who' ? 'WHO' : 'Asian'}</button>`).join('')}</div></div>
      ${bmiGauge(value, S.settings.bmiStandard)}
      <div class="bmival"><b>${value ? value.toFixed(1) : '–'}</b><span class="pill" style="background:${cat?.color}">${cat?.label || ''}</span></div>
      <p class="muted">Healthy weight for your height: <b>${fmtW(range.min, 0)} – ${fmtW(range.max, 0)}</b><br><small>${BMI_STANDARDS[S.settings.bmiStandard].label} cut-offs. BMI is a screening tool and doesn't measure body fat directly.</small></p>
    </section>
    <section class="card">
      <h3>Body type</h3>
      <div class="bodyhero"><div class="fig">${bodySVG(p.bodyType, p.sex, { size: 170, color: 'var(--figure)' })}</div>
        <div><b>${BODY_TYPES[p.bodyType].label}</b><p class="muted">${BODY_TYPES[p.bodyType].desc}</p><p>${tipsByType[p.bodyType]}</p></div></div>
      <details><summary>Change body type</summary>${bodyTypePicker()}</details>
    </section>
    <section class="card">
      <h3>Your daily targets</h3>
      <div class="grid3 colorful">
        <div><small>Calories</small><b>${t.kcal}</b><small>kcal</small></div>
        <div><small>Protein</small><b>${t.protein}g</b><small>per day</small></div>
        <div><small>Water</small><b>${t.waterL}L</b><small>per day</small></div>
        <div><small>BMR</small><b>${t.bmr}</b><small>kcal at rest</small></div>
        <div><small>Maintenance</small><b>${t.tdee}</b><small>kcal</small></div>
        <div><small>Goal</small><span class="mini">${ICON[t.goal]}</span><small>${GOALS[t.goal].label}</small></div>
      </div>
      ${t.notes.map((n) => `<div class="note">${n}</div>`).join('')}
    </section>
    <section class="card">
      <div class="between"><div class="card-head"><span class="badge-ic t-peach">${ICON.scale}</span><h3>Weight progress</h3></div><span class="muted small">${ws.length > 1 ? `${change <= 0 ? '▼' : '▲'} ${fmtW(Math.abs(change))} since start` : ''}</span></div>
      ${weightChart(ws, { goal: p.goalWeightKg, unit: imperial() ? 'lb' : 'kg', convert: imperial() ? kgToLb : (x) => x })}
      <p class="muted small">${Math.abs(toGoal) < 0.3 ? 'You are at your goal weight 🎉' : `${fmtW(Math.abs(toGoal))} ${toGoal > 0 ? 'to lose' : 'to gain'} to reach your goal of ${fmtW(p.goalWeightKg)}.`}</p>
      <div class="row2">${weightInputLog()}<button class="btn" data-action="log-weight">Log weight</button></div>
      ${ws.length ? `<details><summary>All entries (${ws.length})</summary><ul class="list">${ws.slice().reverse().map((e) => `
        <li><div><b>${fmtW(e.kg)}</b><br><small class="muted">${new Date(e.date + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} · BMI ${bmi(p.heightCm, e.kg).toFixed(1)}</small></div>
        <button class="icon-btn" data-action="del-weight" data-date="${e.date}" aria-label="Delete">✕</button></li>`).join('')}</ul></details>` : ''}
    </section>`;
}
function weightInputLog(id = 'new-weight') {
  return `<input type="number" inputmode="decimal" step="0.1" id="${id}" placeholder="${imperial() ? 'lb' : 'kg'}" value="${imperial() ? Math.round(kgToLb(S.profile.weightKg)) : S.profile.weightKg}">`;
}

// ---------- settings ----------
function settingsView() {
  const n = S.settings.notify;
  const p = S.profile;
  const toggles = [
    ['windowOpen', 'Eating window opens'], ['lastCall', 'Last call (30 min before window closes)'], ['fastStart', 'Fast begins'],
    ['meals', 'Meal times'], ['weighIn', 'Weekly weigh-in (Monday 8 AM)'], ['goalReached', 'Fasting goal reached'],
  ];
  return `
    <header class="top"><div><small class="muted">Plan, reminders & profile</small><h1>Settings</h1></div></header>
    <section class="card"><h3>Fasting plan</h3><div id="plan-cards">${planCards()}</div>
      <label>Eating window starts at<input type="time" value="${S.settings.windowStart}" data-action="window"></label>
      <p class="muted small" id="window-range">${windowRangeText()}</p></section>
    <section class="card"><div class="between"><h3>Reminders</h3>
      <label class="switch"><input type="checkbox" ${n.enabled ? 'checked' : ''} data-action="notify-master"><span></span></label></div>
      <p class="muted small" id="perm-status">${notify.isNative ? 'Reminders work even when the app is closed.' : 'In the browser, reminders only fire while this page is open. Install the Android app for reliable reminders.'}</p>
      ${n.enabled ? `${toggles.map(([k, l]) => `<label class="check line"><span>${l}</span><input type="checkbox" ${n[k] ? 'checked' : ''} data-action="notify-toggle" data-key="${k}"></label>`).join('')}
      <button class="btn ghost" data-action="test-notify">Send a test notification</button>` : ''}
    </section>
    <section class="card"><h3>Profile</h3>
      <label>Name<input type="text" maxlength="30" value="${esc(p.name)}" data-bind="profile.name"></label>
      <div class="seg">${['female', 'male'].map((x) => `<button class="${p.sex === x ? 'on' : ''}" data-action="choose" data-path="profile.sex" data-value="${x}">${x === 'female' ? '♀ Female' : '♂ Male'}</button>`).join('')}</div>
      <label>Age<input type="number" inputmode="numeric" min="13" max="100" value="${p.age}" data-bind="profile.age" data-num></label>
      <div class="between"><span class="muted">Units</span>${unitToggle()}</div>
      ${heightInputs('st')}${weightInput()}${weightInput('goalWeightKg', 'Goal weight')}
      <h3>Goal</h3>${choiceCards('profile.goal', GOALS, p.goal)}
      <h3>Activity</h3>${choiceCards('profile.activity', ACTIVITY, p.activity)}
      <h3>Food preference</h3>${choiceCards('profile.diet', DIETS, p.diet)}
      <label class="check"><input type="checkbox" ${p.caution ? 'checked' : ''} data-bind="profile.caution" data-bool>
        <span>Pregnant/breastfeeding, diabetes or regular medication, or history of eating disorders</span></label>
    </section>
    <section class="card"><h3>Your data</h3>
      <p class="muted small">Everything stays on this device. No account, no tracking.</p>
      <div class="row2"><button class="btn ghost" data-action="export">Back up</button><button class="btn ghost" data-action="import-open">Restore</button></div>
      <button class="btn ghost danger-text" data-action="reset">Reset all data</button>
    </section>
    <p class="muted small center">FastWise v1.0 · General wellness guidance, not medical advice.</p>`;
}

// ---------- modals ----------
function modal(html) {
  modalOpen = true;
  const m = document.getElementById('modal');
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.classList.add('show');
}
function closeModal() {
  modalOpen = false;
  const m = document.getElementById('modal');
  m.classList.remove('show');
  m.innerHTML = '';
}
document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

function toLocalInput(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ---------- actions ----------
async function startFast(at = Date.now()) {
  S.fast = { start: at, targetHours: plan().fast };
  lastStage = null;
  save();
  render();
  toast(`Fast started. Goal: ${plan().fast} hours.`);
  reschedule();
}

function endFast() {
  const f = S.fast;
  const el = Date.now() - f.start;
  if (el < 60e3) { S.fast = null; save(); render(); reschedule(); return; }
  S.history.push({ start: f.start, end: Date.now(), targetHours: f.targetHours });
  if (S.history.length > 400) S.history.shift();
  S.fast = null;
  save();
  render();
  reschedule();
  const ok = el >= f.targetHours * 3600e3 * 0.95;
  modal(`<div class="modal-art">${ok ? ICON.trophy : COACH}</div><h2>${ok ? 'Amazing work!' : 'Fast ended'}</h2>
    <p>You fasted for <b>${fmtHrs(el)}</b>${ok ? ` and hit your ${f.targetHours}-hour goal.` : `. Your goal was ${f.targetHours} hours. Every fast counts, so try again tomorrow.`}</p>
    <p class="muted">Break your fast with water and a balanced, protein-rich meal.</p>
    <button class="btn" data-action="close-modal">Done</button>`);
}

function logWeight(kgInput) {
  const kg = imperial() ? lbToKg(kgInput) : kgInput;
  if (!(kg > 25 && kg < 350)) { toast('Please enter a valid weight'); return; }
  const date = todayKey();
  S.weights = S.weights.filter((w) => w.date !== date);
  S.weights.push({ date, kg: Math.round(kg * 10) / 10 });
  S.profile.weightKg = Math.round(kg * 10) / 10;
  resetFuturePlans();
  save();
  render();
  const v = bmi(S.profile.heightCm, kg);
  toast(`Logged ${fmtW(kg)} · BMI ${v.toFixed(1)}`);
}

function afterProfileChange() {
  if (!allowedPlans().includes(S.settings.plan)) S.settings.plan = allowedPlans()[0];
  resetFuturePlans();
  save();
}

app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action]');
  if (!b || b.tagName === 'INPUT') return;
  const a = b.dataset.action;
  switch (a) {
    case 'nav': view = b.dataset.view; render(); document.getElementById('view')?.scrollTo(0, 0); break;
    case 'ob-next':
      if (step === 1 && !(S.profile.age >= 13 && S.profile.heightCm > 90 && S.profile.weightKg > 25)) { toast('Please check your age, height and weight'); break; }
      step++; render(); break;
    case 'ob-back': step--; render(); break;
    case 'ob-finish': {
      S.onboarded = true;
      if (!S.weights.length) S.weights.push({ date: todayKey(), kg: S.profile.weightKg });
      afterProfileChange();
      await writeNow(S);
      view = 'home';
      render();
      reschedule(true);
      const t = targets();
      modal(`<div class="modal-art">${COACH}</div><h2>Your plan is ready!</h2>
        <div class="grid3"><div><small>Plan</small><b>${S.settings.plan}</b></div><div><small>Calories</small><b>${t.kcal}</b></div><div><small>Protein</small><b>${t.protein}g</b></div></div>
        <p>Eat between <b>${fmt12(S.settings.windowStart)}</b> and <b>${fmt12(minutesToHHMM(toMin(S.settings.windowStart) + plan().eat * 60))}</b>. Your meals for today are in the <b>Meals</b> tab.</p>
        ${t.notes.map((n) => `<div class="note">${n}</div>`).join('')}
        <button class="btn" data-action="close-modal">Let's go</button>`);
      break;
    }
    case 'choose':
      setPath(S, b.dataset.path, b.dataset.value);
      afterProfileChange();
      render();
      break;
    case 'bodytype': S.profile.bodyType = b.dataset.type; save(); render(); break;
    case 'units': S.settings.units = b.dataset.units; save(); render(); break;
    case 'plan':
      S.settings.plan = b.dataset.plan;
      resetFuturePlans(); save(); render(); reschedule();
      break;
    case 'start-fast': startFast(); break;
    case 'start-fast-at': startFast(Number(b.dataset.at)); break;
    case 'end-fast':
      modal(`<h2>End your fast?</h2><p>You've fasted for <b>${fmtHrs(Date.now() - S.fast.start)}</b>.</p>
        <div class="row2"><button class="btn ghost" data-action="close-modal">Keep fasting</button><button class="btn danger" data-action="confirm-end">End fast</button></div>`);
      break;
    case 'edit-start':
      modal(`<h2>When did your fast start?</h2>
        <input type="datetime-local" id="fast-start" value="${toLocalInput(S.fast.start)}" max="${toLocalInput(Date.now())}">
        <div class="row2"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn" data-action="save-start">Save</button></div>`);
      break;
    case 'water': {
      const k = todayKey();
      S.water[k] = Math.max(0, (S.water[k] || 0) + Number(b.dataset.d));
      save(); render();
      break;
    }
    case 'del-fast':
      S.history = S.history.filter((f) => String(f.start) !== b.dataset.start);
      save(); render();
      break;
    case 'plan-date': planDate = b.dataset.date; render(); break;
    case 'regen':
      S.plans[planDate] = generateDay({ dateKey: planDate, kcal: targets().kcal, diet: S.profile.diet, eatHours: plan().eat, windowStart: S.settings.windowStart, seedSalt: String(Math.random()) });
      save(); render(); toast('New meal plan created');
      break;
    case 'swap': {
      const list = S.plans[planDate];
      const i = list.findIndex((x) => x.key === b.dataset.key);
      list[i] = swapMeal(list[i], S.profile.diet, list.map((x) => x.mealId));
      save(); render();
      break;
    }
    case 'eaten': {
      const it = S.plans[planDate].find((x) => x.key === b.dataset.key);
      it.eaten = !it.eaten;
      save(); render();
      break;
    }
    case 'bmi-std': S.settings.bmiStandard = b.dataset.std; afterProfileChange(); render(); break;
    case 'log-weight': logWeight(parseFloat(document.getElementById('new-weight').value)); break;
    case 'log-weight-open':
      modal(`<h2>Log today's weight</h2>${weightInputLog('modal-weight')}
        <div class="row2"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn" data-action="log-weight-modal">Save</button></div>`);
      break;
    case 'del-weight':
      S.weights = S.weights.filter((w) => w.date !== b.dataset.date);
      save(); render();
      break;
    case 'test-notify':
      if ((await notify.permissionState()) !== 'granted') { toast('Allow notifications first'); break; }
      await notify.sendTest();
      toast('Test notification on its way…');
      break;
    case 'export': {
      const json = exportJSON(S);
      modal(`<h2>Back up your data</h2><p class="muted">Copy this text and keep it somewhere safe (e.g. email it to yourself). Paste it into Restore to get your data back.</p>
        <textarea readonly rows="8" id="export-text">${esc(json)}</textarea>
        <div class="row2"><button class="btn ghost" data-action="close-modal">Close</button><button class="btn" data-action="copy-export">Copy</button></div>
        ${notify.isNative ? '' : `<a class="btn ghost" download="fastwise-backup-${todayKey()}.json" href="data:application/json;charset=utf-8,${encodeURIComponent(json)}">Download file</a>`}`);
      break;
    }
    case 'import-open':
      modal(`<h2>Restore data</h2><p class="muted">Paste your backup text, or choose a backup file. This replaces the data on this device.</p>
        <textarea rows="8" id="import-text" placeholder='{"version":1, ...}'></textarea>
        <input type="file" accept="application/json,.json,text/plain" id="import-file">
        <div class="row2"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn" data-action="do-import">Restore</button></div>`);
      break;
    case 'reset':
      modal(`<h2>Reset everything?</h2><p>This deletes your profile, fasts, weights and plans from this device. It can't be undone.</p>
        <div class="row2"><button class="btn ghost" data-action="close-modal">Cancel</button><button class="btn danger" data-action="confirm-reset">Delete all</button></div>`);
      break;
    default: break;
  }
});

// Modal buttons live outside #app.
document.getElementById('modal').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  switch (b.dataset.action) {
    case 'close-modal': closeModal(); break;
    case 'confirm-end': closeModal(); endFast(); break;
    case 'save-start': {
      const v = new Date(document.getElementById('fast-start').value).getTime();
      if (!v || v > Date.now()) { toast('Pick a time in the past'); break; }
      S.fast.start = v; lastStage = null; save(); closeModal(); render(); reschedule();
      break;
    }
    case 'log-weight-modal': {
      const v = parseFloat(document.getElementById('modal-weight').value);
      closeModal(); logWeight(v);
      break;
    }
    case 'copy-export': {
      const ta = document.getElementById('export-text');
      try { await navigator.clipboard.writeText(ta.value); toast('Copied to clipboard'); } catch { ta.select(); document.execCommand('copy'); toast('Copied'); }
      break;
    }
    case 'do-import': {
      let text = document.getElementById('import-text').value.trim();
      const file = document.getElementById('import-file').files[0];
      if (!text && file) text = await file.text();
      try {
        S = importJSON(text);
        await writeNow(S);
        closeModal(); render(); reschedule(); toast('Data restored');
      } catch (err) { toast(`Couldn't restore: ${err.message}`); }
      break;
    }
    case 'confirm-reset':
      S = defaultState(); step = 0; view = 'home';
      await writeNow(S); await notify.rescheduleAll(S);
      closeModal(); render();
      break;
    default: break;
  }
});

// Text/number inputs update state without re-rendering, so a tap on the next button
// is never lost when the field loses focus. Only dependent bits are refreshed.
function refreshDependents() {
  const pc = document.getElementById('plan-cards');
  if (pc) pc.innerHTML = planCards();
  const wr = document.getElementById('window-range');
  if (wr) wr.innerHTML = windowRangeText();
}
app.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.bind) {
    let v = el.value;
    if ('num' in el.dataset) v = Number(v);
    if ('bool' in el.dataset) v = el.checked;
    setPath(S, el.dataset.bind, v);
    afterProfileChange();
    refreshDependents();
    if ('bool' in el.dataset) render();
    return;
  }
  const a = el.dataset.action;
  if (a === 'height-cm') { S.profile.heightCm = Number(el.value); afterProfileChange(); }
  if (a === 'height-ft' || a === 'height-in') {
    const pre = el.id.split('-')[0];
    S.profile.heightCm = ftInToCm(document.getElementById(`${pre}-ft`).value || 0, document.getElementById(`${pre}-in`).value || 0);
    afterProfileChange();
  }
  if (a === 'weight') {
    const n = parseFloat(el.value);
    if (n > 0) { S.profile[el.dataset.field] = Math.round((imperial() ? lbToKg(n) : n) * 10) / 10; afterProfileChange(); }
  }
  if (a === 'window') {
    if (el.value) { S.settings.windowStart = el.value; resetFuturePlans(); save(); refreshDependents(); reschedule(); }
  }
  if (a === 'notify-master') {
    if (el.checked) {
      const perm = await notify.requestPermission();
      if (perm !== 'granted') {
        S.settings.notify.enabled = false;
        toast(perm === 'unsupported' ? 'This browser does not support notifications' : 'Notification permission was not given');
      } else {
        S.settings.notify.enabled = true;
      }
    } else {
      S.settings.notify.enabled = false;
    }
    save(); render();
    if (S.onboarded) reschedule(true);
  }
  if (a === 'notify-toggle') { S.settings.notify[el.dataset.key] = el.checked; save(); reschedule(true); }
});

// ---------- boot ----------
async function boot() {
  S = await loadState();
  render();
  setInterval(() => { if (view === 'home' && S.onboarded) tick(); }, 1000);
  if (S.onboarded) reschedule();

  // Re-render when the day changes or the app returns to the foreground.
  let lastDay = todayKey();
  const refresh = () => {
    if (!S.onboarded) return;
    if (todayKey() !== lastDay) { lastDay = todayKey(); planDate = lastDay; }
    if (!modalOpen) render();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

  if (Capacitor.isNativePlatform()) {
    App.addListener('resume', refresh);
    App.addListener('backButton', () => {
      if (modalOpen) closeModal();
      else if (!S.onboarded && step > 0) { step--; render(); }
      else if (S.onboarded && view !== 'home') { view = 'home'; render(); }
      else App.exitApp();
    });
  } else {
    try {
      if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    } catch { /* not allowed in sandboxed previews */ }
  }
}

boot();
