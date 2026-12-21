// Reminders. On Android they are real scheduled notifications (they fire even when
// the app is closed). In a browser they only fire while the page is open.
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PLANS } from './calc.js';
import { mealStructure, SLOT_LABELS, minutesToHHMM } from './meals.js';

const native = Capacitor.isNativePlatform();
const CHANNEL = 'fasting';
const ID = { windowOpen: 101, lastCall: 102, fastStart: 103, weighIn: 120, goal: 200, mealBase: 110 };
const webTimers = [];

export const isNative = native;

export async function permissionState() {
  if (native) {
    const p = await LocalNotifications.checkPermissions();
    return p.display; // 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale'
  }
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission === 'default' ? 'prompt' : Notification.permission;
}

export async function requestPermission() {
  if (native) {
    const p = await LocalNotifications.requestPermissions();
    if (p.display === 'granted') {
      try {
        await LocalNotifications.createChannel({
          id: CHANNEL, name: 'Fasting reminders', description: 'Fasting, meal and weigh-in reminders',
          importance: 4, visibility: 1, vibration: true,
        });
      } catch { /* channel exists */ }
    }
    return p.display;
  }
  if (!('Notification' in window)) return 'unsupported';
  return Notification.requestPermission();
}

function hm(str) {
  const [h, m] = str.split(':').map(Number);
  return { h, m, min: h * 60 + m };
}

// Builds the daily reminder list from the user's plan.
export function buildReminders(settings) {
  const plan = PLANS[settings.plan];
  const n = settings.notify;
  const start = hm(settings.windowStart).min;
  const end = start + plan.eat * 60;
  const list = [];
  if (n.windowOpen) list.push({ id: ID.windowOpen, min: start, title: 'Time to break your fast 🍽️', body: `Your ${plan.eat}-hour eating window is open. Start with water and a protein-rich meal.` });
  if (n.lastCall) list.push({ id: ID.lastCall, min: end - 30, title: 'Last call for food ⏳', body: 'Your eating window closes in 30 minutes. Finish your last meal now.' });
  if (n.fastStart) list.push({ id: ID.fastStart, min: end, title: 'Your fast starts now 🌙', body: `${plan.fast}-hour fast begins. Water, black coffee and plain tea are fine.` });
  if (n.meals) {
    mealStructure(plan.eat).forEach((s, i) => {
      const t = start + Math.round((s.at * Math.max(0, plan.eat * 60 - 30)) / 15) * 15; // same rounding as the meal plan
      if (s.at === 0 && n.windowOpen) return; // already covered by window-open reminder
      if (s.at === 1 && n.lastCall) return; // the last-call reminder fires at the same time
      list.push({ id: ID.mealBase + i, min: t, title: `${SLOT_LABELS[s.slot]} at ${minutesToHHMM(t)}`, body: 'Open FastWise to see what is on your plan.' });
    });
  }
  return list.map((r) => ({ ...r, min: ((r.min % 1440) + 1440) % 1440 }));
}

async function cancelAllPending() {
  if (native) {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) {
      await LocalNotifications.cancel({ notifications: pending.notifications.map((p) => ({ id: p.id })) });
    }
  }
  webTimers.splice(0).forEach(clearTimeout);
}

function webNotify(title, body) {
  try {
    if (Notification.permission === 'granted') new Notification(title, { body, icon: 'icon-192.png' });
  } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent('fw-toast', { detail: `${title} — ${body}` }));
}

function webScheduleAt(when, title, body) {
  const delay = when - Date.now();
  if (delay > 0 && delay < 2 ** 31 - 1) webTimers.push(setTimeout(() => webNotify(title, body), delay));
}

/** Re-create every reminder. Call after any change to plan, window or toggles. */
export async function rescheduleAll(state) {
  await cancelAllPending();
  const s = state.settings;
  if (!s.notify.enabled) return { count: 0 };
  const perm = await permissionState();
  if (perm !== 'granted') return { count: 0, perm };

  const daily = buildReminders(s);
  if (native) {
    const notifications = daily.map((r) => ({
      id: r.id, title: r.title, body: r.body, channelId: CHANNEL, smallIcon: 'ic_stat_fastwise',
      schedule: { on: { hour: Math.floor(r.min / 60), minute: r.min % 60 }, allowWhileIdle: true },
    }));
    if (s.notify.weighIn) {
      notifications.push({
        id: ID.weighIn, title: 'Weekly weigh-in ⚖️', body: 'Log your weight to track progress and update your BMI.',
        channelId: CHANNEL, smallIcon: 'ic_stat_fastwise',
        schedule: { on: { weekday: 2, hour: 8, minute: 0 }, allowWhileIdle: true }, // Monday 08:00
      });
    }
    if (state.fast && s.notify.goalReached) {
      const at = new Date(state.fast.start + state.fast.targetHours * 3600e3);
      if (at > new Date()) notifications.push(goalNotification(at, state.fast.targetHours));
    }
    if (notifications.length) await LocalNotifications.schedule({ notifications });
    return { count: notifications.length };
  }

  // Browser fallback: schedule the next occurrence of each reminder while the page is open.
  const now = new Date();
  daily.forEach((r) => {
    const d = new Date(now);
    d.setHours(Math.floor(r.min / 60), r.min % 60, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    webScheduleAt(d.getTime(), r.title, r.body);
  });
  if (state.fast && s.notify.goalReached) {
    webScheduleAt(state.fast.start + state.fast.targetHours * 3600e3, 'Fasting goal reached 🎉', `You completed your ${state.fast.targetHours}-hour fast.`);
  }
  return { count: daily.length };
}

function goalNotification(at, hours) {
  return {
    id: ID.goal, title: 'Fasting goal reached 🎉', body: `You completed your ${hours}-hour fast. End it in the app when you eat.`,
    channelId: CHANNEL, smallIcon: 'ic_stat_fastwise', schedule: { at, allowWhileIdle: true },
  };
}

export async function sendTest() {
  if (native) {
    await LocalNotifications.schedule({
      notifications: [{ id: 999, title: 'FastWise reminders are on ✅', body: 'This is how your fasting reminders will look.', channelId: CHANNEL, smallIcon: 'ic_stat_fastwise', schedule: { at: new Date(Date.now() + 3000) } }],
    });
  } else {
    webScheduleAt(Date.now() + 1500, 'FastWise reminders are on ✅', 'This is how your fasting reminders will look.');
  }
}
