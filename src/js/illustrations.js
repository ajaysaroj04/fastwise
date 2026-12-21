// Hand-drawn style flat illustrations (inline SVG) for a warm, friendly look.
const C = {
  coral: '#FF6B4A', peach: '#FFB38A', apricot: '#FFD9BF', butter: '#FFC845', mint: '#7BD3A4', leaf: '#3BA776',
  tomato: '#E8553D', brown: '#8B5A3C', tan: '#E6B57E', cream: '#FFF4E8', white: '#FFFFFF', plum: '#4A2C40',
  lav: '#C9B6F2', sky: '#9FD3F5', rice: '#FFF8EC', dal: '#F5B83D', green: '#5DBB63',
};
const svg = (inner, vb = '0 0 64 64', cls = 'ill') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true">${inner}</svg>`;

// ---------- food ----------
const plate = (inner) => `<ellipse cx="32" cy="38" rx="27" ry="15" fill="${C.white}" stroke="${C.apricot}" stroke-width="2"/><ellipse cx="32" cy="38" rx="19" ry="10" fill="${C.cream}"/>${inner}`;
const bowl = (fill, top) => `${top}<path d="M8 32h48a24 20 0 0 1-48 0z" fill="${fill}"/><path d="M8 32h48" stroke="${C.plum}" stroke-opacity=".15" stroke-width="2"/><rect x="24" y="50" width="16" height="4" rx="2" fill="${fill}"/>`;
const steam = `<path d="M24 14c-3 3 3 5 0 8M32 10c-3 3 3 5 0 8M40 14c-3 3 3 5 0 8" stroke="${C.peach}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;

export const FOOD = {
  thali: svg(plate(`<circle cx="22" cy="36" r="8" fill="${C.tan}"/><circle cx="20" cy="34" r="1.3" fill="${C.brown}"/><circle cx="25" cy="38" r="1.1" fill="${C.brown}"/>
    <ellipse cx="38" cy="33" rx="7" ry="4.5" fill="${C.dal}"/><ellipse cx="41" cy="41" rx="6" ry="3.5" fill="${C.green}"/><ellipse cx="31" cy="43" rx="4" ry="2.5" fill="${C.rice}" stroke="${C.apricot}"/>`)),
  curry: svg(bowl(C.coral, `${steam}<ellipse cx="32" cy="32" rx="22" ry="6" fill="${C.dal}"/><circle cx="25" cy="31" r="2.5" fill="${C.cream}"/><circle cx="36" cy="33" r="2.5" fill="${C.cream}"/><circle cx="31" cy="30" r="1.5" fill="${C.green}"/>`)),
  green: svg(bowl(C.leaf, `${steam}<ellipse cx="32" cy="32" rx="22" ry="6" fill="${C.green}"/><rect x="24" y="29" width="5" height="5" rx="1" fill="${C.cream}"/><rect x="35" y="30" width="5" height="5" rx="1" fill="${C.cream}"/>`)),
  rice: svg(bowl(C.butter, `<path d="M12 32c2-12 38-12 40 0z" fill="${C.rice}" stroke="${C.apricot}"/><circle cx="26" cy="26" r="1.5" fill="${C.coral}"/><circle cx="36" cy="25" r="1.5" fill="${C.green}"/><circle cx="31" cy="28" r="1.5" fill="${C.dal}"/>`)),
  dosa: svg(plate(`<path d="M10 40 L46 26 L50 34 Z" fill="${C.dal}" stroke="${C.tan}" stroke-width="2" stroke-linejoin="round"/><path d="M14 39 L46 28" stroke="${C.tan}" stroke-width="1.5"/>
    <circle cx="46" cy="42" r="6" fill="${C.coral}"/><circle cx="46" cy="42" r="4" fill="${C.tomato}"/>`)),
  idli: svg(plate(`<ellipse cx="23" cy="37" rx="7" ry="4.5" fill="${C.white}" stroke="${C.apricot}"/><ellipse cx="34" cy="34" rx="7" ry="4.5" fill="${C.white}" stroke="${C.apricot}"/><ellipse cx="31" cy="42" rx="7" ry="4.5" fill="${C.white}" stroke="${C.apricot}"/><circle cx="45" cy="40" r="4" fill="${C.mint}"/>`)),
  glass: svg(`<path d="M20 14h24l-3 40a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4z" fill="${C.cream}" stroke="${C.apricot}" stroke-width="2"/><path d="M21.5 26h21l-2.2 28a3 3 0 0 1-3 3H26.7a3 3 0 0 1-3-3z" fill="${C.peach}"/>
    <path d="M38 6l-4 24" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="38" r="1.6" fill="${C.white}" opacity=".7"/><circle cx="34" cy="45" r="1.2" fill="${C.white}" opacity=".7"/>`),
  egg: svg(plate(`<path d="M18 36c0-7 6-9 11-8 6 1 8 6 6 10-2 5-9 6-13 5-3-1-4-4-4-7z" fill="${C.white}" stroke="${C.apricot}"/><circle cx="27" cy="35" r="4.5" fill="${C.butter}"/>
    <path d="M34 40c1-6 6-7 10-6 5 1 6 5 4 8-2 4-8 4-11 3-2-1-3-3-3-5z" fill="${C.white}" stroke="${C.apricot}"/><circle cx="42" cy="39" r="3.8" fill="${C.butter}"/>`)),
  salad: svg(bowl(C.mint, `<circle cx="22" cy="29" r="5" fill="${C.green}"/><circle cx="31" cy="26" r="6" fill="${C.leaf}"/><circle cx="41" cy="29" r="5" fill="${C.green}"/><circle cx="27" cy="31" r="2.5" fill="${C.tomato}"/><circle cx="37" cy="31" r="2.5" fill="${C.butter}"/>`)),
  wrap: svg(`<rect x="10" y="22" width="44" height="22" rx="11" fill="${C.tan}" transform="rotate(-18 32 33)"/><ellipse cx="49" cy="25" rx="5" ry="10" transform="rotate(-18 49 25)" fill="${C.apricot}"/>
    <circle cx="48" cy="22" r="2.4" fill="${C.green}"/><circle cx="50" cy="28" r="2" fill="${C.tomato}"/><circle cx="47" cy="27" r="1.8" fill="${C.butter}"/>`),
  meat: svg(plate(`<path d="M18 40c-4-6 2-14 10-13 7 1 10 8 7 12-3 5-13 6-17 1z" fill="${C.coral}"/><path d="M33 37l9-5" stroke="${C.cream}" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="31" r="3" fill="${C.cream}"/>
    <path d="M22 35c2-2 5-3 8-2" stroke="${C.tomato}" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="42" rx="5" ry="2.5" fill="${C.green}"/>`)),
  fish: svg(plate(`<path d="M14 38c6-8 18-8 24 0-6 8-18 8-24 0z" fill="${C.peach}"/><path d="M38 38l8-6v12z" fill="${C.peach}"/><circle cx="20" cy="37" r="1.5" fill="${C.plum}"/><path d="M26 34c2 2 2 6 0 8M31 34c2 2 2 6 0 8" stroke="${C.coral}" stroke-width="1.5" fill="none"/>`)),
  nuts: svg(bowl(C.peach, `<ellipse cx="24" cy="29" rx="4" ry="3" fill="${C.tan}"/><ellipse cx="32" cy="26" rx="4" ry="3" fill="${C.brown}"/><ellipse cx="40" cy="29" rx="4" ry="3" fill="${C.tan}"/><ellipse cx="29" cy="31" rx="3.5" ry="2.5" fill="${C.cream}"/><ellipse cx="36" cy="31" rx="3.5" ry="2.5" fill="${C.cream}"/>`)),
  oats: svg(bowl(C.lav, `<ellipse cx="32" cy="32" rx="22" ry="6" fill="${C.cream}"/><circle cx="25" cy="30" r="3" fill="${C.tomato}"/><circle cx="31" cy="29" r="3" fill="#7B6CD9"/><circle cx="38" cy="31" r="3" fill="${C.butter}"/><circle cx="42" cy="29" r="2" fill="${C.brown}"/>`)),
  paneer: svg(plate(`<rect x="17" y="30" width="10" height="9" rx="2" fill="${C.white}" stroke="${C.apricot}"/><rect x="28" y="28" width="10" height="9" rx="2" fill="${C.cream}" stroke="${C.coral}"/><rect x="25" y="37" width="10" height="9" rx="2" fill="${C.white}" stroke="${C.apricot}"/>
    <path d="M17 30l3-3h7l-3 3z" fill="${C.coral}" opacity=".6"/><circle cx="44" cy="40" r="5" fill="${C.green}"/><circle cx="44" cy="40" r="2.5" fill="${C.mint}"/>`)),
  fruit: svg(`<circle cx="26" cy="38" r="14" fill="${C.tomato}"/><circle cx="42" cy="40" r="11" fill="${C.butter}"/><path d="M26 24c0-4 2-7 5-8" stroke="${C.brown}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M28 21c4-4 9-3 10-1-4 3-8 3-10 1z" fill="${C.leaf}"/><circle cx="21" cy="33" r="3" fill="${C.white}" opacity=".45"/>`),
  soup: svg(bowl(C.tomato, `${steam}<ellipse cx="32" cy="32" rx="22" ry="6" fill="${C.butter}"/><circle cx="26" cy="32" r="2" fill="${C.green}"/><circle cx="38" cy="31" r="2" fill="${C.coral}"/><circle cx="32" cy="33" r="1.5" fill="${C.leaf}"/>`)),
  roti: svg(plate(`<circle cx="26" cy="36" r="10" fill="${C.tan}"/><circle cx="30" cy="34" r="10" fill="${C.dal}" opacity=".7"/><circle cx="27" cy="33" r="1.4" fill="${C.brown}"/><circle cx="33" cy="37" r="1.2" fill="${C.brown}"/><circle cx="45" cy="40" r="5" fill="${C.cream}" stroke="${C.apricot}"/>`)),
};

const RULES = [
  [/dosa|chilla|thepla/i, 'dosa'], [/idli/i, 'idli'], [/smoothie|lassi|buttermilk|chaas/i, 'glass'],
  [/omelette|boiled egg|egg bhurji|egg curry|egg &|egg fried/i, 'egg'], [/oats|yogurt|muesli/i, 'oats'],
  [/fish/i, 'fish'], [/chicken|tandoori|tikka bites/i, 'meat'], [/wrap/i, 'wrap'], [/paneer/i, 'paneer'],
  [/soup/i, 'soup'], [/salad|sprouts|chaat|quinoa|hummus/i, 'salad'], [/chana|nuts|makhana/i, 'nuts'],
  [/fruit|apple/i, 'fruit'], [/biryani|pulao|rice|khichdi|poha|upma/i, 'rice'], [/palak|tofu/i, 'green'],
  [/paratha|roti|thepla/i, 'roti'], [/dal|rajma|chole|curry|sambar/i, 'curry'],
];
export function foodArt(name) {
  for (const [re, k] of RULES) if (re.test(name)) return FOOD[k];
  return FOOD.thali;
}

// ---------- small icons ----------
export const ICON = {
  // goals
  lose: svg(`<path d="M32 6c4 10 16 16 16 30a16 16 0 0 1-32 0c0-8 5-12 7-18 3 5 5 7 7 7-1-8 0-13 2-19z" fill="${C.coral}"/><path d="M32 34c2 4 7 6 7 12a7 7 0 0 1-14 0c0-4 4-6 7-12z" fill="${C.butter}"/>`),
  maintain: svg(`<path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="${C.coral}"/><path d="M14 30h10l4-8 6 14 4-6h12" stroke="${C.white}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  gain: svg(`<rect x="4" y="24" width="8" height="16" rx="3" fill="${C.plum}"/><rect x="52" y="24" width="8" height="16" rx="3" fill="${C.plum}"/><rect x="11" y="18" width="9" height="28" rx="3" fill="${C.coral}"/><rect x="44" y="18" width="9" height="28" rx="3" fill="${C.coral}"/><rect x="20" y="29" width="24" height="6" rx="3" fill="${C.tan}"/>`),
  // diets
  veg: svg(`<path d="M18 50C10 34 22 14 50 12c0 26-18 40-32 38z" fill="${C.green}"/><path d="M16 52c8-12 16-22 28-32" stroke="${C.leaf}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  egg: svg(`<path d="M32 8c10 0 18 18 18 30a18 18 0 0 1-36 0C14 26 22 8 32 8z" fill="${C.cream}" stroke="${C.tan}" stroke-width="2.5"/><circle cx="26" cy="30" r="4" fill="${C.white}"/>`),
  nonveg: svg(`<path d="M14 40c-6-10 2-26 16-26s20 12 14 22c-4 7-12 8-18 10-6 1-9-2-12-6z" fill="${C.coral}"/><path d="M40 36l12 12" stroke="${C.cream}" stroke-width="6" stroke-linecap="round"/><circle cx="54" cy="50" r="4" fill="${C.cream}"/><circle cx="50" cy="54" r="4" fill="${C.cream}"/>`),
  vegan: svg(`<path d="M32 56V30" stroke="${C.leaf}" stroke-width="4" stroke-linecap="round"/><path d="M32 32C20 32 12 24 12 12c12 0 20 8 20 20z" fill="${C.green}"/><path d="M32 28c0-10 8-18 20-18 0 12-8 18-20 18z" fill="${C.mint}"/><ellipse cx="32" cy="56" rx="14" ry="4" fill="${C.tan}"/>`),
  // activity
  sedentary: svg(`<rect x="12" y="16" width="40" height="26" rx="4" fill="${C.plum}"/><rect x="16" y="20" width="32" height="18" rx="2" fill="${C.sky}"/><path d="M6 46h52l-4 6H10z" fill="${C.tan}"/>`),
  light: svg(`<circle cx="36" cy="10" r="6" fill="${C.coral}"/><path d="M34 18l-6 16 8 6v14M28 34l-8 18M32 22l10 6 6-2M32 22l-10 4-4 8" stroke="${C.plum}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  moderate: svg(`<circle cx="16" cy="44" r="10" fill="none" stroke="${C.plum}" stroke-width="4"/><circle cx="48" cy="44" r="10" fill="none" stroke="${C.plum}" stroke-width="4"/><path d="M16 44l10-16h16l6 16M26 28l8 16h-2M38 22h8" stroke="${C.coral}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  very: svg(`<circle cx="42" cy="10" r="6" fill="${C.coral}"/><path d="M40 18l-10 14 10 6-4 16M30 32l-14 6M38 20l12 10 8-2M38 20l-14 0-6 8" stroke="${C.plum}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 22h10M2 30h8M6 38h8" stroke="${C.peach}" stroke-width="3" stroke-linecap="round"/>`),
  // misc
  flame: svg(`<path d="M32 6c4 10 16 16 16 30a16 16 0 0 1-32 0c0-8 5-12 7-18 3 5 5 7 7 7-1-8 0-13 2-19z" fill="${C.coral}"/><path d="M32 34c2 4 7 6 7 12a7 7 0 0 1-14 0c0-4 4-6 7-12z" fill="${C.butter}"/>`),
  trophy: svg(`<path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="${C.butter}"/><path d="M18 14H8c0 10 6 14 12 14M46 14h10c0 10-6 14-12 14" stroke="${C.butter}" stroke-width="4" fill="none"/><rect x="28" y="34" width="8" height="10" fill="${C.tan}"/><rect x="18" y="44" width="28" height="10" rx="3" fill="${C.coral}"/>`),
  clock: svg(`<circle cx="32" cy="32" r="24" fill="${C.lav}"/><circle cx="32" cy="32" r="18" fill="${C.white}"/><path d="M32 20v12l8 6" stroke="${C.plum}" stroke-width="4" stroke-linecap="round" fill="none"/>`),
  star: svg(`<path d="M32 6l7.6 16.4L58 24.6 44.8 37.2 48 56 32 47 16 56l3.2-18.8L6 24.6l18.4-2.2z" fill="${C.mint}"/>`),
  drop: svg(`<path d="M32 6C24 20 14 30 14 40a18 18 0 0 0 36 0c0-10-10-20-18-34z" fill="${C.sky}"/><path d="M22 40a10 10 0 0 0 8 10" stroke="${C.white}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  scale: svg(`<rect x="8" y="10" width="48" height="46" rx="12" fill="${C.peach}"/><rect x="18" y="18" width="28" height="12" rx="4" fill="${C.white}"/><path d="M32 30l4-8" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>`),
};

// Sun = eating window, moon = fasting.
export const SUN = svg(`<circle cx="60" cy="60" r="24" fill="${C.butter}"/><circle cx="60" cy="60" r="17" fill="#FFD866"/>
  ${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<path d="M${(60 + Math.cos(a) * 32).toFixed(1)} ${(60 + Math.sin(a) * 32).toFixed(1)}L${(60 + Math.cos(a) * 42).toFixed(1)} ${(60 + Math.sin(a) * 42).toFixed(1)}" stroke="${C.butter}" stroke-width="5" stroke-linecap="round"/>`; }).join('')}
  <circle cx="52" cy="58" r="2.6" fill="${C.plum}"/><circle cx="68" cy="58" r="2.6" fill="${C.plum}"/><path d="M53 66q7 6 14 0" stroke="${C.plum}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="47" cy="65" r="3" fill="${C.coral}" opacity=".5"/><circle cx="73" cy="65" r="3" fill="${C.coral}" opacity=".5"/>`, '0 0 120 120', 'ill sun');
export const MOON = svg(`<circle cx="58" cy="62" r="34" fill="#FFE9A8"/><circle cx="74" cy="46" r="6" fill="#F7D57A"/><circle cx="80" cy="74" r="4" fill="#F7D57A"/>
  <path d="M40 60q5 4 10 0M58 60q5 4 10 0" stroke="${C.plum}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M50 72q4 3 8 0" stroke="${C.plum}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <circle cx="38" cy="70" r="3.5" fill="${C.coral}" opacity=".45"/><circle cx="72" cy="66" r="3" fill="${C.coral}" opacity=".35"/>
  <path d="M100 16l2 4.4 4.4 2-4.4 2-2 4.4-2-4.4-4.4-2 4.4-2z" fill="#FFE9A8"/><circle cx="106" cy="44" r="2.4" fill="#FFE9A8"/><circle cx="18" cy="24" r="2" fill="#FFE9A8"/>
  <text x="88" y="38" font-size="12" font-weight="800" fill="#FFE9A8" font-family="sans-serif">z</text><text x="96" y="28" font-size="9" font-weight="800" fill="#FFE9A8" font-family="sans-serif">z</text>`, '0 0 120 120', 'ill moon');

// Coach mascot: a friendly round peach.
export const COACH = svg(`<circle cx="32" cy="35" r="24" fill="${C.peach}"/><path d="M32 11c-2-6 2-9 6-9-1 4-3 7-6 9z" fill="${C.leaf}"/>
  <circle cx="24" cy="33" r="3" fill="${C.plum}"/><circle cx="40" cy="33" r="3" fill="${C.plum}"/><circle cx="25" cy="32" r="1" fill="${C.white}"/><circle cx="41" cy="32" r="1" fill="${C.white}"/>
  <path d="M25 42q7 6 14 0" stroke="${C.plum}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="18" cy="40" r="3.5" fill="${C.coral}" opacity=".5"/><circle cx="46" cy="40" r="3.5" fill="${C.coral}" opacity=".5"/>`, '0 0 64 64', 'ill coach');

// Onboarding hero: a plate with a clock face and food around it.
export const HERO = svg(`<circle cx="120" cy="100" r="88" fill="${C.apricot}" opacity=".55"/>
  <ellipse cx="120" cy="104" rx="70" ry="70" fill="${C.white}"/><circle cx="120" cy="104" r="54" fill="${C.cream}"/>
  <path d="M120 104 L120 50 A54 54 0 1 1 66.0 104 Z" fill="${C.peach}" opacity=".55"/>
  <path d="M120 104V68M120 104l24 14" stroke="${C.plum}" stroke-width="7" stroke-linecap="round"/><circle cx="120" cy="104" r="7" fill="${C.coral}"/>
  <g transform="translate(4 112) scale(.9)">${FOOD.fruit.replace(/<\/?svg[^>]*>/g, '')}</g>
  <g transform="translate(174 40) scale(.95)">${FOOD.glass.replace(/<\/?svg[^>]*>/g, '')}</g>
  <g transform="translate(170 132) scale(.9)">${FOOD.salad.replace(/<\/?svg[^>]*>/g, '')}</g>
  <path d="M30 40l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="${C.butter}"/><circle cx="210" cy="20" r="4" fill="${C.mint}"/><circle cx="40" cy="176" r="5" fill="${C.lav}"/>`, '0 0 240 200', 'ill hero');
