// Drawings for the salon and fashion designs (trades.js): hair and beauty tools, a barber's
// kit, and a tailor's and designer's tools, a dress form and an Ankara-style print.
// Each returns an <svg> string (the print returns a CSS background). The brand colour is
// passed in and used for handles, bottles, thread and fabric; metal stays metal.
import { mix } from './brand.js';

const svg = (w, h, vb, body, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} width="${w}" height="${h}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const LINE = '#2A2326';
const STEEL = '#C9CED6', STEEL_DK = '#8E96A3';

// ---------- hair ----------

/** Open hair-cutting scissors with brand-coloured finger rings. */
export function scissors(size, brand) {
  const dk = mix(brand, '#000000', 0.3);
  return svg(size, size, '0 0 100 100', `
    <path d="M50 52 L92 8 C95 6 98 9 96 12 L56 58 Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 48 L92 92 C95 94 98 91 96 88 L56 42 Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M60 46 L90 14" stroke="#FFFFFF" stroke-width="2" opacity=".8"/>
    <circle cx="50" cy="50" r="4" fill="${STEEL_DK}" stroke="${LINE}" stroke-width="2"/>
    <path d="M46 46 L34 34" stroke="${dk}" stroke-width="7" stroke-linecap="round"/><path d="M46 54 L34 66" stroke="${dk}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="24" cy="26" rx="16" ry="12" transform="rotate(40 24 26)" fill="none" stroke="${brand}" stroke-width="7"/>
    <ellipse cx="24" cy="74" rx="16" ry="12" transform="rotate(-40 24 74)" fill="none" stroke="${brand}" stroke-width="7"/>
    <ellipse cx="24" cy="26" rx="16" ry="12" transform="rotate(40 24 26)" fill="none" stroke="${LINE}" stroke-width="1.5" opacity=".5"/>`);
}

/** A tail comb. */
export function comb(size, color) {
  return svg(size, size * 0.5, '0 0 100 50', `
    <rect x="6" y="28" width="56" height="14" rx="4" fill="${color}" stroke="${LINE}" stroke-width="2"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${8 + i * 5}" y="40" width="2.6" height="${i % 2 ? 9 : 12}" rx="1.2" fill="${color}" stroke="${LINE}" stroke-width="1"/>`).join('')}
    <path d="M62 33 H96 C98 33 98 37 96 37 H62 Z" fill="${color}" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`);
}

/** A hand-held hair dryer in the brand colour, blowing air. */
export function hairdryer(size, brand) {
  const dk = mix(brand, '#000000', 0.3), lt = mix(brand, '#FFFFFF', 0.4);
  return svg(size, size, '0 0 100 100', `
    <path d="M6 30 C2 30 2 44 6 44 M6 22 C-2 22 -2 52 6 52" fill="none" stroke="#9FC7E8" stroke-width="3" stroke-linecap="round"/>
    <rect x="10" y="24" width="18" height="26" rx="5" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M26 22 H62 C78 22 88 30 88 37 C88 44 78 52 62 52 H26 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="68" cy="37" r="9" fill="${lt}" stroke="${LINE}" stroke-width="2"/><circle cx="68" cy="37" r="3" fill="${dk}"/>
    <path d="M34 28 H58" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    <path d="M52 52 L58 90 C59 95 70 95 70 90 L66 52 Z" fill="${dk}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="57" y="60" width="9" height="5" rx="2" fill="${lt}"/>
    <path d="M64 92 C64 98 78 98 82 94" fill="none" stroke="${LINE}" stroke-width="2" stroke-linecap="round"/>`);
}

/** A round hand mirror with a brand-coloured frame and handle. */
export function handMirror(size, brand) {
  const dk = mix(brand, '#000000', 0.25);
  return svg(size * 0.6, size, '0 0 60 100', `
    <rect x="25" y="56" width="10" height="40" rx="5" fill="${dk}" stroke="${LINE}" stroke-width="2"/>
    <circle cx="30" cy="30" r="27" fill="${brand}" stroke="${LINE}" stroke-width="2.5"/>
    <circle cx="30" cy="30" r="20" fill="#EAF3F8" stroke="${LINE}" stroke-width="1.5"/>
    <path d="M18 26 L30 14 M18 36 L38 16" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>`);
}

// ---------- barber ----------

/** Hair clippers: a brand-coloured body and a steel blade. */
export function clippers(size, brand) {
  const dk = mix(brand, '#000000', 0.35);
  return svg(size * 0.5, size, '0 0 50 100', `
    <rect x="10" y="2" width="30" height="12" rx="2" fill="${STEEL}" stroke="${LINE}" stroke-width="2"/>
    <path d="M12 4 V0 M17 4 V0 M22 4 V0 M27 4 V0 M32 4 V0 M37 4 V0" stroke="${STEEL_DK}" stroke-width="2"/>
    <path d="M8 14 H42 L44 40 C46 60 44 80 40 92 C38 97 12 97 10 92 C6 80 4 60 6 40 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="18" y="30" width="14" height="22" rx="7" fill="${dk}"/><rect x="21" y="33" width="8" height="8" rx="4" fill="#FFFFFF" opacity=".85"/>
    <path d="M12 22 C12 50 12 70 16 88" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M25 96 C25 100 30 100 32 100" stroke="${LINE}" stroke-width="2" fill="none"/>`);
}

/** A folding straight razor. */
export const razor = (size, brand) => svg(size, size * 0.4, '0 0 100 40', `
  <path d="M4 22 L58 16 L58 30 L8 32 C4 32 2 26 4 22Z" fill="${STEEL}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M10 24 L54 20" stroke="#FFFFFF" stroke-width="2" opacity=".8"/>
  <path d="M58 16 L96 10 C99 10 99 20 96 20 L58 30 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="62" cy="22" r="2.6" fill="${STEEL_DK}"/>`);

/** Barber pole stripes as a CSS background, in the brand colour, white and a deep shade. */
export const poleStripes = (brand) => `repeating-linear-gradient(-45deg, ${brand} 0 14px, #FFFFFF 14px 24px, ${mix(brand, '#0B1630', 0.6)} 24px 38px, #FFFFFF 38px 48px)`;

// ---------- beauty and nails ----------

export function lipstick(size, brand) {
  const dk = mix(brand, '#000000', 0.25);
  return svg(size * 0.45, size, '0 0 45 100', `
    <path d="M12 34 L12 14 C12 8 16 4 22 2 L32 10 L32 34 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M16 30 V16" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".5"/>
    <rect x="9" y="34" width="26" height="14" rx="2" fill="#E3C27A" stroke="${LINE}" stroke-width="2.5"/>
    <rect x="6" y="48" width="32" height="50" rx="4" fill="${dk}" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M12 54 V92" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".3"/>`);
}

/** A bottle of nail polish in the brand colour. */
export function polish(size, brand) {
  return svg(size * 0.6, size, '0 0 60 100', `
    <rect x="20" y="2" width="20" height="34" rx="4" fill="${LINE}"/><path d="M25 8 V30" stroke="#FFFFFF" stroke-width="2.5" opacity=".35" stroke-linecap="round"/>
    <rect x="16" y="34" width="28" height="8" rx="2" fill="#E3C27A" stroke="${LINE}" stroke-width="2"/>
    <path d="M10 46 C10 42 50 42 50 46 L54 88 C54 96 6 96 6 88 Z" fill="${brand}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M14 52 C14 66 14 78 16 88" stroke="#FFFFFF" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>`);
}

/** A make-up brush. */
export function brush(size, brand) {
  return svg(size * 0.4, size, '0 0 40 100', `
    <path d="M20 2 C34 6 36 26 30 38 H10 C4 26 6 6 20 2Z" fill="${mix(brand, '#FFFFFF', 0.55)}" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M14 12 C16 20 16 28 15 36 M24 10 C26 20 26 28 25 36" stroke="${LINE}" stroke-width="1.5" opacity=".35" fill="none"/>
    <rect x="10" y="38" width="20" height="14" fill="#E3C27A" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M12 52 H28 L24 98 H16 Z" fill="${LINE}"/>`);
}

/** A small flower, its petals in the given colour. */
export function flower(size, color) {
  const petals = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="28" rx="14" ry="22" transform="rotate(${a} 50 50)" fill="${color}" stroke="${LINE}" stroke-width="2"/>`).join('');
  return svg(size, size, '0 0 100 100', `${petals}<circle cx="50" cy="50" r="11" fill="#F6C33A" stroke="${LINE}" stroke-width="2"/>`);
}

/** A leafy sprig. */
export const sprig = (size, color = '#5E8C61') => svg(size * 0.5, size, '0 0 50 100', `
  <path d="M25 98 C24 70 26 40 25 4" stroke="${color}" stroke-width="3" fill="none"/>
  ${[[16, 0], [30, 1], [44, 0], [58, 1], [72, 0]].map(([y, r]) => `<path d="M25 ${y + 10} C${r ? 44 : 6} ${y + 4} ${r ? 46 : 4} ${y - 8} ${r ? 30 : 20} ${y - 10} C${r ? 26 : 24} ${y - 2} 25 ${y + 4} 25 ${y + 10}Z" fill="${color}"/>`).join('')}`);

// ---------- tailoring and fashion ----------

/** A tape measure ribbon across the width, with inch ticks and numbers. */
export function tapeMeasure(w, color, ink = '#1E1A16') {
  let ticks = '';
  for (let x = 4, n = 1; x < w; x += 12, n++) {
    const big = n % 4 === 0;
    ticks += `<path d="M${x} 3 V${big ? 15 : 9}" stroke="${ink}" stroke-width="${big ? 1.6 : 1}"/>`;
    if (big) ticks += `<text x="${x + 2}" y="25" font-size="9" font-family="Inter, sans-serif" font-weight="700" fill="${ink}">${n / 4}</text>`;
  }
  return svg(w, 30, `0 0 ${w} 30`, `<rect width="${w}" height="30" fill="${color}"/>${ticks}<path d="M0 29 H${w}" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`, 'tape-measure');
}

/** A cotton reel wound with brand-coloured thread. */
export function spool(size, brand) {
  const dk = mix(brand, '#000000', 0.3);
  let wind = '';
  for (let y = 22; y <= 74; y += 6) wind += `<path d="M24 ${y} H76" stroke="${dk}" stroke-width="1.2" opacity=".5"/>`;
  return svg(size, size, '0 0 100 100', `
    <rect x="16" y="6" width="68" height="14" rx="4" fill="#D8B784" stroke="${LINE}" stroke-width="2.5"/>
    <rect x="22" y="20" width="56" height="60" fill="${brand}" stroke="${LINE}" stroke-width="2.5"/>${wind}
    <rect x="16" y="80" width="68" height="14" rx="4" fill="#D8B784" stroke="${LINE}" stroke-width="2.5"/>
    <path d="M30 26 V74" stroke="#FFFFFF" stroke-width="4" opacity=".35" stroke-linecap="round"/>
    <path d="M78 60 C96 66 94 86 80 92 C70 96 70 100 74 100" fill="none" stroke="${brand}" stroke-width="2.5" stroke-linecap="round"/>`);
}

/** A sewing needle with a curl of thread. */
export const needle = (size, brand) => svg(size, size, '0 0 100 100', `
  <path d="M14 90 L84 12" stroke="${STEEL_DK}" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="80" cy="16" rx="3" ry="6" transform="rotate(42 80 16)" fill="#FFFFFF" stroke="${STEEL_DK}" stroke-width="2"/>
  <path d="M80 16 C96 30 70 44 56 40 C40 36 30 50 44 60 C56 68 46 86 30 84" fill="none" stroke="${brand}" stroke-width="3" stroke-linecap="round"/>`);

/** A round-headed pin. */
export const pin = (size, color) => svg(size, size, '0 0 100 100', `
  <path d="M30 70 L92 8" stroke="${STEEL_DK}" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="74" r="16" fill="${color}" stroke="${LINE}" stroke-width="2.5"/><circle cx="21" cy="69" r="4.5" fill="#FFFFFF" opacity=".7"/>`);

/** A dressmaker's dummy (dress form) on a stand, draped with brand fabric. */
export function dressForm(size, brand, line = LINE) {
  const lt = mix(brand, '#FFFFFF', 0.35), dk = mix(brand, '#000000', 0.25);
  return svg(size * 0.6, size, '0 0 120 200', `
    <rect x="54" y="2" width="12" height="10" rx="3" fill="#B98B5E" stroke="${line}" stroke-width="2"/>
    <path d="M40 14 C46 10 74 10 80 14 C92 20 96 30 92 44 C88 56 84 62 84 72 C84 84 92 94 92 106 L28 106 C28 94 36 84 36 72 C36 62 32 56 28 44 C24 30 28 20 40 14Z" fill="#F1E6D6" stroke="${line}" stroke-width="2.5"/>
    <path d="M44 58 C60 64 70 50 82 52 C84 66 86 82 92 106 L60 106 C58 86 52 72 44 58Z" fill="${brand}" stroke="${line}" stroke-width="2"/>
    <path d="M62 60 C64 76 66 92 70 106" stroke="${lt}" stroke-width="3" fill="none" opacity=".8"/>
    <path d="M38 40 C52 46 68 46 82 40" stroke="${dk}" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
    <path d="M60 14 V106" stroke="${line}" stroke-width="1" opacity=".25"/>
    <path d="M60 106 V176" stroke="${line}" stroke-width="5"/>
    <path d="M30 192 L60 172 L90 192" fill="none" stroke="${line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="60" cy="172" r="5" fill="${line}"/>`);
}

/** A fabric swatch with pinked (zigzag) edges, plain, striped or dotted. */
export function swatch(w, h, color, kind = 'plain', accent = '#FFFFFF') {
  let zig = `M0 4`;
  for (let x = 0; x < w; x += 8) zig += ` L${x + 4} 0 L${x + 8} 4`;
  zig += ` V${h - 4}`;
  for (let x = w; x > 0; x -= 8) zig += ` L${x - 4} ${h} L${x - 8} ${h - 4}`;
  zig += ' Z';
  let deco = '';
  if (kind === 'stripe') for (let x = 6; x < w; x += 14) deco += `<rect x="${x}" y="0" width="5" height="${h}" fill="${accent}" opacity=".7"/>`;
  if (kind === 'dots') for (let y = 10; y < h; y += 14) for (let x = (y / 14) % 2 ? 14 : 7; x < w; x += 14) deco += `<circle cx="${x}" cy="${y}" r="3" fill="${accent}" opacity=".85"/>`;
  // Swatches of one size share one clip shape, so a repeated id draws the same thing.
  const id = `swz-${w}-${h}`;
  return svg(w, h, `0 0 ${w} ${h}`, `<clipPath id="${id}"><path d="${zig}"/></clipPath><path d="${zig}" fill="${color}" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/><g clip-path="url(#${id})">${deco}</g>`);
}

/** A wire hanger hook and shoulders, drawn in one line. */
export const hangerHook = (size, color = '#6B6B70') => svg(size, size * 0.5, '0 0 200 100', `
  <path d="M100 40 C100 26 112 24 112 12 C112 2 98 -2 92 8" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
  <path d="M100 40 L10 94 H190 Z" fill="none" stroke="${color}" stroke-width="6" stroke-linejoin="round"/>`);

/**
 * An Ankara-style wax print as a CSS background: concentric circles, leaves and dots in the
 * brand colour, a deep shade of it, gold and cream. Drawn as an SVG tile.
 */
export function ankaraPrint(brand) {
  const deep = mix(brand, '#1A0F0A', 0.55), gold = '#F2B21E', cream = '#FFF4DE';
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" fill="${deep}"/>
    <circle cx="24" cy="24" r="20" fill="${brand}"/><circle cx="24" cy="24" r="13" fill="${gold}"/><circle cx="24" cy="24" r="7" fill="${cream}"/><circle cx="24" cy="24" r="3" fill="${deep}"/>
    <circle cx="72" cy="72" r="20" fill="${brand}"/><circle cx="72" cy="72" r="13" fill="${cream}"/><circle cx="72" cy="72" r="7" fill="${gold}"/><circle cx="72" cy="72" r="3" fill="${deep}"/>
    <path d="M72 6 C84 14 84 34 72 42 C60 34 60 14 72 6Z" fill="${gold}"/><path d="M72 10 V38" stroke="${deep}" stroke-width="2"/>
    <path d="M6 72 C14 60 34 60 42 72 C34 84 14 84 6 72Z" fill="${gold}"/><path d="M10 72 H38" stroke="${deep}" stroke-width="2"/>
    <circle cx="48" cy="48" r="4" fill="${cream}"/><circle cx="0" cy="48" r="3" fill="${cream}"/><circle cx="96" cy="48" r="3" fill="${cream}"/><circle cx="48" cy="0" r="3" fill="${cream}"/><circle cx="48" cy="96" r="3" fill="${cream}"/>
  </svg>`.replace(/\s+/g, ' ');
  return `url('data:image/svg+xml,${encodeURIComponent(tile)}') 0 0 / 96px 96px`;
}
