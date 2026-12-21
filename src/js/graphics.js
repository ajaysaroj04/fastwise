// SVG graphics: body-type figures, BMI gauge, fasting ring and weight chart.
import { BMI_STANDARDS } from './calc.js';

export const BODY_TYPES = {
  ecto: { label: 'Ectomorph', short: 'Slim', desc: 'Lean, narrow frame. Finds it hard to gain weight or muscle.', s: 21, w: 14, h: 16, l: 4.5, belly: 0 },
  meso: { label: 'Mesomorph', short: 'Athletic', desc: 'Medium frame, broad shoulders. Gains muscle easily.', s: 29, w: 17, h: 20, l: 6.5, belly: 0 },
  endo: { label: 'Endomorph', short: 'Rounder', desc: 'Wider frame, stores fat easily, especially around the middle.', s: 26, w: 25, h: 28, l: 8, belly: 5 },
};

export function bodySVG(type, sex = 'female', { color = 'currentColor', size = 120 } = {}) {
  const t = BODY_TYPES[type] || BODY_TYPES.meso;
  const f = sex === 'female';
  const S = t.s - (f ? 3 : 0);
  const W = t.w - (f ? 2 : 0) + (f ? 0 : 1);
  const H = t.h + (f ? 4 : 0);
  const L = t.l;
  const cx = 50;
  const B = t.belly;
  const torso = [
    `M ${cx - 6} 40`,
    `L ${cx - S} 50`,
    `Q ${cx - S - 1} 62 ${cx - W - B * 0.4} 80`,
    `Q ${cx - W - B} 92 ${cx - H} 112`,
    `L ${cx - H + 2} 122`,
    `L ${cx + H - 2} 122`,
    `L ${cx + H} 112`,
    `Q ${cx + W + B} 92 ${cx + W + B * 0.4} 80`,
    `Q ${cx + S + 1} 62 ${cx + S} 50`,
    `L ${cx + 6} 40 Z`,
  ].join(' ');
  const armSpread = 6 + B * 0.6;
  const legGap = Math.max(4, H * 0.35);
  return `<svg viewBox="0 0 100 200" width="${size * 0.5}" height="${size}" aria-hidden="true">
    <g fill="${color}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="${cx}" cy="24" r="12" stroke="none"/>
      <rect x="${cx - 4.5}" y="33" width="9" height="9" rx="3" stroke="none"/>
      <path d="${torso}" stroke-width="2"/>
      <path d="M ${cx - S + 2} 53 L ${cx - S - armSpread} 88 L ${cx - S - armSpread + 2} 118" fill="none" stroke-width="${L * 1.6}"/>
      <path d="M ${cx + S - 2} 53 L ${cx + S + armSpread} 88 L ${cx + S + armSpread - 2} 118" fill="none" stroke-width="${L * 1.6}"/>
      <path d="M ${cx - legGap} 120 L ${cx - legGap - 2} 158 L ${cx - legGap - 1} 190" fill="none" stroke-width="${L * 2.1}"/>
      <path d="M ${cx + legGap} 120 L ${cx + legGap + 2} 158 L ${cx + legGap + 1} 190" fill="none" stroke-width="${L * 2.1}"/>
    </g>
  </svg>`;
}

// Semicircle gauge from BMI 15 to 40.
export function bmiGauge(value, standard = 'who') {
  const min = 15, max = 40;
  const [u, o, ob] = BMI_STANDARDS[standard].bands;
  const cx = 110, cy = 105, r = 85;
  const ang = (v) => Math.PI * (1 - (Math.min(max, Math.max(min, v)) - min) / (max - min));
  const pt = (v, rad = r) => [cx + rad * Math.cos(ang(v)), cy - rad * Math.sin(ang(v))];
  const arc = (a, b, color) => {
    const [x1, y1] = pt(a);
    const [x2, y2] = pt(b);
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${color}" stroke-width="20" fill="none" stroke-linecap="butt"/>`;
  };
  const ticks = [u, o, ob].map((v) => {
    const [x, y] = pt(v, r + 18);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="10" fill="var(--muted)">${v}</text>`;
  }).join('');
  let needle = '';
  if (value) {
    const [nx, ny] = pt(value, r - 22);
    needle = `<line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="var(--text)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="7" fill="var(--text)"/>`;
  }
  return `<svg viewBox="0 -14 220 134" class="gauge" role="img" aria-label="BMI gauge">
    ${arc(min, u, '#9FD3F5')}${arc(u, o, '#7BD3A4')}${arc(o, ob, '#FFC845')}${arc(ob, max, '#FF6B4A')}
    ${ticks}${needle}
  </svg>`;
}

// Circular progress ring.
export function ring(progress, { size = 240, stroke = 16, color = 'var(--accent)', track = 'var(--track)' } = {}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return `<svg viewBox="0 0 ${size} ${size}" class="ring">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${track}" stroke-width="${stroke}" fill="none"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none"
      stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}"
      transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}

// Line chart of weight entries with an optional goal line.
export function weightChart(entries, { goal, unit = 'kg', convert = (x) => x } = {}) {
  if (entries.length < 2) {
    return `<div class="empty">Log at least two weigh-ins to see your trend.</div>`;
  }
  const W = 320, H = 170, pl = 36, pr = 12, pt = 14, pb = 26;
  const pts = entries.map((e) => ({ t: new Date(e.date).getTime(), v: convert(e.kg) }));
  const vals = pts.map((p) => p.v).concat(goal ? [convert(goal)] : []);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 2) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
  const x = (t) => pl + ((t - t0) / Math.max(1, t1 - t0)) * (W - pl - pr);
  const y = (v) => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'} ${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
  const area = `${line} L ${x(t1).toFixed(1)} ${H - pb} L ${pl} ${H - pb} Z`;
  const grid = [0, 0.5, 1].map((f) => {
    const v = lo + (hi - lo) * f;
    return `<line x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--track)"/>
      <text x="${pl - 6}" y="${(y(v) + 3).toFixed(1)}" font-size="10" text-anchor="end" fill="var(--muted)">${v.toFixed(0)}</text>`;
  }).join('');
  const fmt = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const goalLine = goal ? `<line x1="${pl}" x2="${W - pr}" y1="${y(convert(goal)).toFixed(1)}" y2="${y(convert(goal)).toFixed(1)}" stroke="#22c55e" stroke-dasharray="5 4" stroke-width="1.5"/>
    <text x="${W - pr}" y="${(y(convert(goal)) - 4).toFixed(1)}" font-size="10" text-anchor="end" fill="#16a34a">Goal</text>` : '';
  const dots = pts.map((p) => `<circle cx="${x(p.t).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3" fill="var(--accent)"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Weight trend in ${unit}">
    <defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".25"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    ${grid}${goalLine}
    <path d="${area}" fill="url(#wg)"/>
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
    ${dots}
    <text x="${pl}" y="${H - 6}" font-size="10" fill="var(--muted)">${fmt(t0)}</text>
    <text x="${W - pr}" y="${H - 6}" font-size="10" text-anchor="end" fill="var(--muted)">${fmt(t1)}</text>
  </svg>`;
}
