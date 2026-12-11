// Drawings for the event and party designs (trades.js): balloons, confetti, streamers and a
// party hat; a wax seal; a microphone and marquee bulbs; a vinyl record; and a banquet table
// setting with candles, a glass and a fabric swag. Each returns an <svg> string or HTML.
// The brand colour is passed in and used for balloons, the seal, the record label, napkins
// and drapes; gold, glass and flame keep their own colours.
import { mix } from './brand.js';

const svg = (w, h, vb, body, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} width="${w}" height="${h}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const LINE = '#2A2430';
export const GOLD = '#C9A24A';
// Festive colours that sit beside any brand colour.
export const FESTIVE = ['#FFC93C', '#2EC4B6', '#FF6B9A', '#7B61FF'];

// A small seeded random, so a page draws the same confetti every time.
function rand(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---------- party ----------

/** One balloon with a shine, a knot and a curly string. */
export function balloon(size, color, string = 1.6) {
  const lt = mix(color, '#FFFFFF', 0.55), dk = mix(color, '#000000', 0.25);
  const h = 120 * string;
  return svg(size, size * (h / 100), `0 0 100 ${h}`, `
    <path d="M50 ${h} C44 ${h - 14} 58 ${h - 28} 50 ${h - 42} S56 100 50 92" fill="none" stroke="#8A8290" stroke-width="1.6"/>
    <path d="M50 4 C76 4 92 24 92 46 C92 70 72 88 50 92 C28 88 8 70 8 46 C8 24 24 4 50 4 Z" fill="${color}" stroke="${dk}" stroke-width="2"/>
    <path d="M44 92 L56 92 L52 98 L48 98 Z" fill="${dk}"/>
    <ellipse cx="32" cy="30" rx="8" ry="14" transform="rotate(28 32 30)" fill="${lt}" opacity=".8"/>
    <circle cx="26" cy="50" r="3" fill="${lt}" opacity=".7"/>`);
}

/** A bunch of balloons whose strings meet in one point below. */
export function balloonBunch(w, colors) {
  const spots = [[60, 56, 0], [118, 40, 1], [176, 62, 2], [92, 104, 3], [150, 110, 0]];
  const body = spots.map(([x, y, c], i) => {
    const col = colors[c % colors.length], lt = mix(col, '#FFFFFF', 0.55), dk = mix(col, '#000000', 0.25);
    return `<path d="M${x} ${y + 44} C${x + (120 - x) * 0.3} ${y + 90} ${120 + (x - 120) * 0.2} 210 120 236" fill="none" stroke="#8A8290" stroke-width="1.5"/>
      <g transform="rotate(${(x - 120) / 6} ${x} ${y})"><path d="M${x} ${y - 42} C${x + 26} ${y - 42} ${x + 38} ${y - 20} ${x + 38} ${y} C${x + 38} ${y + 24} ${x + 20} ${y + 40} ${x} ${y + 44} C${x - 20} ${y + 40} ${x - 38} ${y + 24} ${x - 38} ${y} C${x - 38} ${y - 20} ${x - 26} ${y - 42} ${x} ${y - 42} Z" fill="${col}" stroke="${dk}" stroke-width="2"/>
      <path d="M${x - 6} ${y + 44} H${x + 6} L${x + 2} ${y + 50} H${x - 2} Z" fill="${dk}"/>
      <ellipse cx="${x - 16}" cy="${y - 18}" rx="7" ry="12" transform="rotate(28 ${x - 16} ${y - 18})" fill="${lt}" opacity=".8"/></g>`;
  }).join('');
  return svg(w, w, '0 0 240 240', `${body}<path d="M114 236 L120 228 L126 236 Z" fill="#8A8290"/>`);
}

/** Confetti scattered over a box: strips, dots and squiggles in the given colours. */
export function confettiField(w, h, colors, count = 60, seed = 7) {
  const r = rand(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = (r() * w).toFixed(1), y = (r() * h).toFixed(1), c = colors[Math.floor(r() * colors.length)], a = Math.round(r() * 180), k = r();
    if (k < 0.45) out += `<rect x="${x}" y="${y}" width="${(6 + r() * 6).toFixed(1)}" height="${(3 + r() * 2).toFixed(1)}" rx="1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
    else if (k < 0.75) out += `<circle cx="${x}" cy="${y}" r="${(2 + r() * 2.5).toFixed(1)}" fill="${c}"/>`;
    else out += `<path d="M${x} ${y} q4 -6 8 0 t8 0" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`;
  }
  return svg(w, h, `0 0 ${w} ${h}`, out);
}

/** A curled paper streamer falling from the top. */
export const streamer = (size, color) => svg(size * 0.4, size, '0 0 40 100', `
  <path d="M20 0 C34 10 6 20 20 30 C34 40 6 50 20 60 C34 70 6 80 20 90" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>
  <path d="M20 0 C34 10 6 20 20 30 C34 40 6 50 20 60 C34 70 6 80 20 90" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity=".55" transform="translate(-1.5 0)"/>`);

/** A striped party hat with a pompom. */
export function partyHat(size, brand, stripe = '#FFC93C') {
  return svg(size * 0.8, size, '0 0 80 100', `
    <defs><clipPath id="ph-cone"><path d="M40 10 L74 92 H6 Z"/></clipPath></defs>
    <path d="M40 10 L74 92 H6 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <g clip-path="url(#ph-cone)">${[30, 50, 70].map((y) => `<path d="M0 ${y + 10} L80 ${y - 10} V${y - 2} L0 ${y + 18} Z" fill="${stripe}"/>`).join('')}</g>
    <path d="M40 10 L74 92 H6 Z" fill="none" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M4 92 C20 98 60 98 76 92" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <circle cx="40" cy="9" r="8" fill="#FFFFFF" stroke="${LINE}" stroke-width="2"/>`);
}

/** A star burst: a many-pointed star for "party" corners. */
export function starburst(size, color, points = 12) {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 30 : 48;
    d += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)} `;
  }
  return svg(size, size, '0 0 100 100', `<path d="${d}Z" fill="${color}"/>`);
}

// ---------- invitations ----------

/** A wax seal in the brand colour, pressed with a letter. */
export function waxSeal(size, brand, letter = '') {
  const dk = mix(brand, '#000000', 0.3), lt = mix(brand, '#FFFFFF', 0.3);
  let edge = '';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, r = i % 2 ? 44 : 48;
    edge += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)} `;
  }
  return svg(size, size, '0 0 100 100', `
    <path d="${edge}Z" fill="${brand}" stroke="${dk}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="50" cy="50" r="33" fill="${dk}" opacity=".35"/>
    <circle cx="50" cy="50" r="31" fill="none" stroke="${lt}" stroke-width="2" opacity=".7"/>
    <path d="M28 34 C34 24 44 20 52 20" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>
    <text x="50" y="62" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="${lt}">${letter}</text>`);
}

/** A gold corner flourish, drawn for the top-left corner (flip it for the others). */
export const flourish = (size, color = GOLD) => svg(size, size, '0 0 100 100', `
  <path d="M6 94 V30 C6 16 16 6 30 6 H94" fill="none" stroke="${color}" stroke-width="2.5"/>
  <path d="M14 94 V36 C14 24 24 14 36 14 H94" fill="none" stroke="${color}" stroke-width="1.2"/>
  <path d="M24 46 C24 30 30 24 46 24 C40 30 36 34 34 40 C30 36 26 40 24 46 Z" fill="${color}"/>
  <circle cx="22" cy="22" r="4" fill="${color}"/>
  <path d="M50 24 C60 18 68 28 60 32 C56 34 52 30 56 28" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
  <path d="M24 50 C18 60 28 68 32 60 C34 56 30 52 28 56" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`);

// ---------- stage ----------

/** A stage microphone on a short stand, with a brand-coloured band. */
export function microphone(size, brand) {
  return svg(size * 0.5, size, '0 0 50 100', `
    <rect x="12" y="4" width="26" height="34" rx="13" fill="#B9BEC7" stroke="${LINE}" stroke-width="2.5"/>
    ${[12, 19, 26].map((y) => `<path d="M14 ${y} H36" stroke="#7E8591" stroke-width="1.5"/>`).join('')}
    <path d="M16 8 V22" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    <rect x="12" y="34" width="26" height="8" fill="${brand}" stroke="${LINE}" stroke-width="2"/>
    <path d="M18 42 L22 74 H28 L32 42 Z" fill="#2E3138" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M25 74 V92 M12 96 H38" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`);
}

/** Light bulbs around a w×h frame, as absolutely placed spans (styled in CSS). */
export function bulbs(w, h, gap = 34, cls = 'mq-bulb') {
  const out = [];
  const nx = Math.max(2, Math.round(w / gap)), ny = Math.max(2, Math.round(h / gap));
  for (let i = 0; i <= nx; i++) {
    const x = ((i / nx) * 100).toFixed(2);
    out.push(`<i class="${cls}" style="left:${x}%;top:0"></i>`, `<i class="${cls}" style="left:${x}%;top:100%"></i>`);
  }
  for (let j = 1; j < ny; j++) {
    const y = ((j / ny) * 100).toFixed(2);
    out.push(`<i class="${cls}" style="left:0;top:${y}%"></i>`, `<i class="${cls}" style="left:100%;top:${y}%"></i>`);
  }
  return out.join('');
}

// ---------- music ----------

/** A vinyl record with grooves and a brand-coloured label. */
export function vinyl(size, brand, label = '') {
  const grooves = [44, 40, 36, 32, 28, 24].map((r) => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#3A3D45" stroke-width=".8"/>`).join('');
  return svg(size, size, '0 0 100 100', `
    <circle cx="50" cy="50" r="49" fill="#141518"/>${grooves}
    <path d="M20 26 A36 36 0 0 1 44 14" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".18" stroke-linecap="round"/>
    <path d="M80 74 A36 36 0 0 1 56 86" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".12" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="17" fill="${brand}"/>
    <circle cx="50" cy="50" r="13" fill="none" stroke="${mix(brand, '#FFFFFF', 0.4)}" stroke-width=".8"/>
    <text x="50" y="47" text-anchor="middle" font-family="Inter, sans-serif" font-size="4.5" font-weight="800" fill="${mix(brand, '#FFFFFF', 0.85)}" letter-spacing=".4">${label}</text>
    <circle cx="50" cy="50" r="2.2" fill="#EDEDED"/>`);
}

/** A record player's tone arm, resting from the top right. */
export const toneArm = (size) => svg(size * 0.6, size, '0 0 60 100', `
  <circle cx="44" cy="12" r="10" fill="#C9CED6" stroke="${LINE}" stroke-width="2"/><circle cx="44" cy="12" r="3.5" fill="#7E8591"/>
  <path d="M44 14 L44 66 L22 90" fill="none" stroke="#C9CED6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M44 14 L44 66 L22 90" fill="none" stroke="${LINE}" stroke-width="1" opacity=".35"/>
  <rect x="12" y="84" width="16" height="10" rx="2" transform="rotate(42 20 89)" fill="#2E3138" stroke="${LINE}" stroke-width="1.5"/>`);

// ---------- banquet ----------

/** A place setting: plate, folded brand napkin, fork and knife. */
export function placeSetting(w, brand) {
  const lt = mix(brand, '#FFFFFF', 0.35);
  return svg(w, w * 0.5, '0 0 200 100', `
    <path d="M30 20 V44 M24 20 V36 C24 42 36 42 36 36 V20 M30 44 V84" stroke="#B4935A" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M168 20 C176 30 176 46 170 52 V84" stroke="#B4935A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="52" r="44" fill="#FFFFFF" stroke="#D9CFC0" stroke-width="2"/>
    <circle cx="100" cy="52" r="34" fill="#FBF8F2" stroke="${GOLD}" stroke-width="2"/>
    <path d="M78 40 L100 30 L122 40 L114 72 H86 Z" fill="${brand}" stroke="${mix(brand, '#000000', 0.25)}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M100 30 L100 72 M88 44 L100 30 L112 44" stroke="${lt}" stroke-width="1.5" fill="none"/>`);
}

/** A tall candle in a gold holder, lit. */
export const candle = (size, wax = '#FBF6EA') => svg(size * 0.4, size, '0 0 40 100', `
  <path d="M20 4 C26 12 26 20 20 24 C14 20 14 12 20 4 Z" fill="#FFC23C"/><path d="M20 12 C22 16 22 20 20 22 C18 20 18 16 20 12 Z" fill="#FFF1B8"/>
  <path d="M20 24 V28" stroke="${LINE}" stroke-width="1.5"/>
  <rect x="13" y="28" width="14" height="50" rx="2" fill="${wax}" stroke="#D9CFC0" stroke-width="1.5"/>
  <path d="M8 80 H32 L28 86 H12 Z M16 86 H24 V92 H16 Z M8 94 H32 V98 H8 Z" fill="${GOLD}" stroke="#9C7C33" stroke-width="1"/>`);

/** A wine glass with a little drink in the brand colour. */
export const wineGlass = (size, brand) => svg(size * 0.5, size, '0 0 50 100', `
  <path d="M8 4 H42 C42 34 36 50 25 52 C14 50 8 34 8 4 Z" fill="#EEF5FA" stroke="#9FB2C2" stroke-width="2"/>
  <path d="M10 26 H40 C38 42 33 50 25 50 C17 50 12 42 10 26 Z" fill="${mix(brand, '#5A1020', 0.3)}" opacity=".9"/>
  <path d="M14 8 C14 20 16 30 18 36" stroke="#FFFFFF" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M25 52 V88 M12 94 C18 90 32 90 38 94" stroke="#9FB2C2" stroke-width="3" fill="none" stroke-linecap="round"/>`);

/** A fabric swag across the top of a page: scallops of brand drape with gold tassels. */
export function swag(w, brand, n = 5) {
  const dk = mix(brand, '#000000', 0.3), lt = mix(brand, '#FFFFFF', 0.3);
  const step = w / n;
  let back = `M0 0 H${w} V10`, front = '', tassels = '';
  for (let i = 0; i < n; i++) {
    const x0 = i * step, x1 = x0 + step, mid = x0 + step / 2;
    front += `<path d="M${x0} 6 C${x0 + step * 0.2} 70 ${x1 - step * 0.2} 70 ${x1} 6 C${x1 - step * 0.25} 40 ${x0 + step * 0.25} 40 ${x0} 6 Z" fill="${brand}" stroke="${dk}" stroke-width="1.5"/>`;
    front += `<path d="M${x0 + step * 0.18} 22 C${mid} 54 ${mid} 54 ${x1 - step * 0.18} 22" fill="none" stroke="${lt}" stroke-width="2" opacity=".7"/>`;
    front += `<path d="M${x0 + step * 0.12} 14 C${mid} 46 ${mid} 46 ${x1 - step * 0.12} 14" fill="none" stroke="${dk}" stroke-width="1.5" opacity=".5"/>`;
    if (i < n - 1) tassels += `<g transform="translate(${x1} 4)"><circle r="6" fill="${GOLD}" stroke="#9C7C33" stroke-width="1"/><path d="M-4 4 L-6 30 H6 L4 4 Z" fill="${GOLD}" stroke="#9C7C33" stroke-width="1"/><path d="M-3 12 V28 M0 12 V29 M3 12 V28" stroke="#9C7C33" stroke-width=".8"/></g>`;
  }
  back += ` H0 Z`;
  return svg(w, 76, `0 0 ${w} 76`, `<path d="${back}" fill="${dk}"/>${front}${tassels}`);
}
