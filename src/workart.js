// Drawings for the mechanic and photographer designs (trades.js): a mechanic's spanner,
// screwdriver, hammer, pliers, gears, a tyre and a car; a photographer's camera, an
// aperture, photo scenes and a wooden peg. Each returns an <svg> string; the stripes and
// boards return a CSS background. The brand colour is passed in and used for handles,
// grips, the car's paint and the light in the photos; metal stays metal.
import { mix } from './brand.js';

const svg = (w, h, vb, body, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} width="${w}" height="${h}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const LINE = '#23262B';
const STEEL = '#C9CED6', STEEL_DK = '#8E96A3', STEEL_LT = '#EEF1F5';

// ---------- the workshop ----------

/** A combination spanner lying flat: a ring end on the left, an open jaw on the right. */
export const spanner = (w, color = STEEL) => svg(w, w * 0.25, '0 0 200 50', `
  <path d="M2 25 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 Z M22 15.5 l8.2 4.75 v9.5 l-8.2 4.75 l-8.2 -4.75 v-9.5 Z" fill-rule="evenodd" fill="${color}" stroke="${LINE}" stroke-width="2.5"/>
  <rect x="38" y="18" width="128" height="14" rx="5" fill="${color}" stroke="${LINE}" stroke-width="2.5"/>
  <path d="M164 12 C176 2 194 4 199 14 L182 20 V30 L199 36 C194 46 176 48 164 38 Z" fill="${color}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M48 22 H156" stroke="${STEEL_LT}" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>`);

/** A flat-head screwdriver lying flat, with a brand-coloured handle. */
export function screwdriver(w, brand) {
  const dk = mix(brand, '#000000', 0.3), lt = mix(brand, '#FFFFFF', 0.4);
  return svg(w, w * 0.2, '0 0 200 40', `
    <path d="M6 8 C2 8 2 32 6 32 H70 C76 32 80 28 80 20 C80 12 76 8 70 8 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M14 13 H66 M14 20 H70 M14 27 H66" stroke="${dk}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M10 12 C8 16 8 18 9 20" stroke="${lt}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="78" y="14" width="10" height="12" rx="2" fill="${STEEL_DK}" stroke="${LINE}" stroke-width="2"/>
    <rect x="88" y="17" width="94" height="6" fill="${STEEL}" stroke="${LINE}" stroke-width="2"/>
    <path d="M182 15 L196 18 V22 L182 25 Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`);
}

/** A claw hammer, head up, with a brand-coloured handle. */
export function hammer(size, brand) {
  const dk = mix(brand, '#000000', 0.3);
  return svg(size * 0.6, size, '0 0 60 100', `
    <rect x="25" y="20" width="10" height="76" rx="4" fill="${brand}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M25 70 H35 M25 76 H35 M25 82 H35" stroke="${dk}" stroke-width="2"/>
    <path d="M4 10 H40 V26 H4 C2 26 2 10 4 10 Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M40 10 C48 10 56 14 58 22 L52 22 C50 18 46 17 40 18 Z M40 26 C46 24 50 26 52 30 L58 30 C56 24 48 20 40 20" fill="${STEEL_DK}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M7 14 H36" stroke="${STEEL_LT}" stroke-width="2" stroke-linecap="round"/>`);
}

/** Pliers, jaws up, with brand-coloured grips. */
export function pliers(size, brand) {
  return svg(size * 0.6, size, '0 0 60 100', `
    <path d="M24 4 C20 14 22 28 28 36 L32 36 C34 26 30 12 24 4 Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2"/>
    <path d="M36 4 C40 14 38 28 32 36 L28 36 C26 26 30 12 36 4 Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2"/>
    <circle cx="30" cy="40" r="6" fill="${STEEL_DK}" stroke="${LINE}" stroke-width="2"/>
    <path d="M26 44 C20 60 12 78 10 96 L18 97 C20 80 26 62 30 48" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M34 44 C40 60 48 78 50 96 L42 97 C40 80 34 62 30 48" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>`);
}

/** A gear (cog) with a hole in the middle. */
export function gear(size, color, teeth = 10) {
  let d = '';
  const n = teeth * 2;
  for (let i = 0; i < n * 2; i++) {
    // Each tooth: two points on the outer circle, then two on the inner one.
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = (Math.floor(i / 2) % 2 === 0) ? 48 : 38;
    d += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)} `;
  }
  return svg(size, size, '0 0 100 100', `
    <path d="${d}Z M36 50 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 Z" fill-rule="evenodd" fill="${color}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="50" cy="50" r="26" fill="none" stroke="${LINE}" stroke-width="1.5" opacity=".35"/>`);
}

/** A car tyre on a steel rim, with a brand-coloured ring. */
export function tyre(size, brand) {
  const tread = Array.from({ length: 24 }, (_, i) => `<rect x="47" y="1" width="6" height="9" rx="1.5" fill="#3A3D42" transform="rotate(${i * 15} 50 50)"/>`).join('');
  const bolts = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return `<circle cx="${(50 + 11 * Math.cos(a)).toFixed(1)}" cy="${(50 + 11 * Math.sin(a)).toFixed(1)}" r="2.4" fill="${STEEL_DK}" stroke="${LINE}" stroke-width="1"/>`;
  }).join('');
  return svg(size, size, '0 0 100 100', `
    <circle cx="50" cy="50" r="48" fill="#1E2024" stroke="${LINE}" stroke-width="2"/>${tread}
    <circle cx="50" cy="50" r="33" fill="#2A2D32"/>
    <circle cx="50" cy="50" r="27" fill="${STEEL}" stroke="${LINE}" stroke-width="2"/>
    <circle cx="50" cy="50" r="24" fill="none" stroke="${brand}" stroke-width="4"/>
    ${Array.from({ length: 5 }, (_, i) => `<path d="M50 50 L50 29" stroke="${STEEL_DK}" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 72 + 36} 50 50)"/>`).join('')}
    <circle cx="50" cy="50" r="15" fill="${STEEL_LT}" stroke="${LINE}" stroke-width="2"/>${bolts}
    <circle cx="50" cy="50" r="4" fill="${STEEL_DK}" stroke="${LINE}" stroke-width="1.5"/>
    <path d="M24 30 C30 20 40 16 50 16" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/>`);
}

/** A saloon car from the side, painted in the brand colour. */
export function car(w, brand) {
  const dk = mix(brand, '#000000', 0.3), lt = mix(brand, '#FFFFFF', 0.45);
  const wheel = (x) => `<circle cx="${x}" cy="62" r="16" fill="#1E2024" stroke="${LINE}" stroke-width="2"/><circle cx="${x}" cy="62" r="8" fill="${STEEL}" stroke="${LINE}" stroke-width="1.5"/><circle cx="${x}" cy="62" r="2.5" fill="${STEEL_DK}"/>`;
  return svg(w, w * 0.42, '0 0 200 84', `
    <ellipse cx="100" cy="78" rx="92" ry="4" fill="#000000" opacity=".15"/>
    <path d="M10 56 L14 40 C16 36 22 34 30 33 L58 30 L80 14 C84 11 90 10 96 10 H136 C144 10 150 12 156 18 L172 32 L186 35 C192 36 196 40 196 46 V56 C196 60 192 62 188 62 H12 C10 62 9 60 10 56Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M84 16 L66 31 H112 V16 Z" fill="#CFE6F5" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M118 16 V31 H164 L152 20 C149 17 145 16 140 16 Z" fill="#CFE6F5" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M70 28 L80 19 M124 28 L132 19" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
    <path d="M115 31 V58 M20 44 H190" stroke="${dk}" stroke-width="2" fill="none"/>
    <path d="M30 38 C60 36 120 36 180 38" stroke="${lt}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
    <rect x="100" y="38" width="10" height="3" rx="1.5" fill="${dk}"/><rect x="150" y="38" width="10" height="3" rx="1.5" fill="${dk}"/>
    <path d="M186 40 H194 V46 H188 Z" fill="#FFE9A6" stroke="${LINE}" stroke-width="1.5"/>
    <path d="M10 44 H15 V50 H10 Z" fill="#E2332A" stroke="${LINE}" stroke-width="1.5"/>
    ${wheel(48)}${wheel(156)}`);
}

/** An oil can with a long spout, in the brand colour. */
export function oilCan(size, brand) {
  const dk = mix(brand, '#000000', 0.3);
  return svg(size, size * 0.8, '0 0 100 80', `
    <path d="M18 30 H64 C70 30 72 34 72 40 V72 C72 76 70 78 66 78 H16 C12 78 10 76 10 72 V40 C10 34 12 30 18 30 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M10 46 H72" stroke="${dk}" stroke-width="2"/>
    <rect x="22" y="52" width="38" height="16" rx="3" fill="#FFFFFF" opacity=".85"/>
    <path d="M28 60 H54" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 30 V20 H36 V30" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M66 38 L96 14 L98 18 L72 46" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M96 22 C96 26 94 28 94 30 C94 32 98 32 98 30 C98 28 96 26 96 22 Z" fill="#2B2B2B"/>`);
}

/** Black-and-colour hazard stripes, as a CSS background. */
export const hazard = (color, dark = '#1B1D21', w = 16) => `repeating-linear-gradient(-45deg, ${color} 0 ${w}px, ${dark} ${w}px ${w * 2}px)`;

/** A chequered flag, as a CSS background. */
export const chequer = (size = 14, a = '#1B1D21', b = '#FFFFFF') => `conic-gradient(${a} 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0) 0 0 / ${size * 2}px ${size * 2}px`;

/** A workshop pegboard: a warm board drilled with rows of holes, as a CSS background. */
export const pegboard = (board = '#C79B6A') => `radial-gradient(circle, rgba(40, 24, 10, .55) 0 3.4px, rgba(255,255,255,.18) 3.4px 4.4px, transparent 4.8px) 0 0 / 30px 30px, ${board}`;

// ---------- the studio ----------

/** A camera from the front: black body, a big lens with a brand-coloured ring. */
export function camera(size, brand) {
  const dk = mix(brand, '#000000', 0.35);
  return svg(size, size * 0.74, '0 0 100 74', `
    <path d="M34 10 L40 2 H60 L66 10 Z" fill="#2E3136" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="70" y="5" width="14" height="6" rx="2" fill="${brand}" stroke="${LINE}" stroke-width="1.5"/>
    <rect x="2" y="10" width="96" height="60" rx="9" fill="#2E3136" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M2 22 H98" stroke="#454951" stroke-width="2"/>
    <rect x="6" y="14" width="16" height="54" rx="6" fill="#1F2125"/>
    <path d="M10 20 V62" stroke="#34373D" stroke-width="2" stroke-dasharray="2 3"/>
    <rect x="78" y="14" width="14" height="8" rx="2" fill="#EAF2FA" stroke="${LINE}" stroke-width="1.5"/>
    <circle cx="54" cy="42" r="25" fill="#1B1D21" stroke="${LINE}" stroke-width="2"/>
    <circle cx="54" cy="42" r="21" fill="none" stroke="${brand}" stroke-width="4"/>
    <circle cx="54" cy="42" r="15" fill="#20242C" stroke="#3E434C" stroke-width="2"/>
    <circle cx="54" cy="42" r="9" fill="${dk}"/>
    <circle cx="54" cy="42" r="5" fill="#0E1014"/>
    <circle cx="49" cy="37" r="3.2" fill="#FFFFFF" opacity=".85"/><circle cx="59" cy="47" r="1.6" fill="#FFFFFF" opacity=".5"/>`);
}

/** A lens aperture: six blades closing to a hexagon. */
export function aperture(size, color, bg = 'none') {
  const pt = (r, a) => [(50 + r * Math.cos(a)).toFixed(1), (50 + r * Math.sin(a)).toFixed(1)];
  let blades = '', hex = '';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const [hx, hy] = pt(18, a);
    const [ox, oy] = pt(46, a + Math.PI / 2.6);
    hex += `${i ? 'L' : 'M'}${hx} ${hy} `;
    blades += `<path d="M${hx} ${hy} L${ox} ${oy}" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return svg(size, size, '0 0 100 100', `
    <circle cx="50" cy="50" r="46" fill="${bg}" stroke="${color}" stroke-width="4"/>${blades}
    <path d="${hex}Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`);
}

/**
 * A photograph: a landscape (sky, sun, hills, water) or a portrait (a sitter against a
 * backdrop), lit in tints of the brand colour. kind picks which, so a strip of photos varies.
 */
export function photo(w, h, brand, kind = 'hills') {
  const sky = mix(brand, '#FFFFFF', 0.72), sky2 = mix(brand, '#FFFFFF', 0.86);
  const hill1 = mix(brand, '#1B2A2A', 0.35), hill2 = mix(brand, '#1B2A2A', 0.6), sun = '#FFD66B';
  const scenes = {
    hills: `<rect width="100" height="70" fill="${sky}"/><rect y="0" width="100" height="22" fill="${sky2}"/>
      <circle cx="72" cy="24" r="10" fill="${sun}"/>
      <path d="M0 50 L22 30 L40 44 L58 24 L84 46 L100 36 V70 H0 Z" fill="${hill1}"/>
      <path d="M0 58 C20 50 40 62 60 54 S90 52 100 56 V70 H0 Z" fill="${hill2}"/>`,
    portrait: `<rect width="100" height="70" fill="${mix(brand, '#FFFFFF', 0.55)}"/>
      <circle cx="50" cy="34" r="30" fill="${mix(brand, '#FFFFFF', 0.75)}"/>
      <path d="M26 70 C26 54 36 48 50 48 C64 48 74 54 74 70 Z" fill="${hill2}"/>
      <circle cx="50" cy="32" r="12" fill="#8A5A3C"/><path d="M38 30 C38 18 62 18 62 30 C60 24 40 24 38 30Z" fill="#2A1C16"/>`,
    sea: `<rect width="100" height="70" fill="${sky2}"/><circle cx="50" cy="44" r="16" fill="${sun}"/>
      <rect y="44" width="100" height="26" fill="${hill1}"/>
      <path d="M10 52 H40 M54 56 H90 M20 62 H60" stroke="${sky}" stroke-width="2" stroke-linecap="round"/>
      <path d="M80 46 C80 36 82 28 86 22" stroke="#3A2A1E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M86 22 C80 17 73 18 69 23 M86 22 C84 14 78 11 73 13 M86 22 C90 14 96 13 99 16 M86 22 C93 19 98 22 99 27" stroke="#1E3A24" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    city: `<rect width="100" height="70" fill="${sky}"/><circle cx="24" cy="18" r="7" fill="${sun}"/>
      <path d="M0 70 V44 H12 V34 H24 V48 H34 V26 H48 V40 H58 V30 H70 V46 H82 V36 H100 V70 Z" fill="${hill2}"/>
      ${[[38, 32], [42, 32], [38, 38], [62, 36], [74, 42], [16, 40]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.5" height="3" fill="${sun}" opacity=".8"/>`).join('')}`,
  };
  return svg(w, h, '0 0 100 70', scenes[kind] || scenes.hills, 'ph').replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"');
}

/** A wooden clothes peg, as used to hang prints to dry. */
export const peg = (size, color = '#D9B07C') => svg(size * 0.36, size, '0 0 36 100', `
  <path d="M8 2 H16 V98 H10 C6 98 6 94 6 90 V6 C6 4 6 2 8 2 Z" fill="${color}" stroke="${LINE}" stroke-width="2"/>
  <path d="M20 2 H28 C30 2 30 4 30 6 V90 C30 94 30 98 26 98 H20 Z" fill="${color}" stroke="${LINE}" stroke-width="2"/>
  <rect x="4" y="38" width="28" height="12" rx="3" fill="${STEEL}" stroke="${LINE}" stroke-width="2"/>`);
