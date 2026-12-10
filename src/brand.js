// A business's branding, turned into what the document templates need:
// colours that stay readable, fonts, and the logo or a monogram.
import { esc } from './calc.js';

export const DEFAULT_COLOR = '#FF751F';

/** Ready-made brand colours to pick from. */
export const QUICK_COLORS = [
  ['#FF751F', 'Eko orange'], ['#E63946', 'Red'], ['#D81B60', 'Pink'], ['#7B2CBF', 'Purple'], ['#3A56D4', 'Blue'],
  ['#0E7C86', 'Teal'], ['#2A9D4B', 'Green'], ['#F4B400', 'Yellow'], ['#1F140D', 'Espresso'],
];

// The fonts the server accepts (internal/brand). Each is bundled in fonts.js.
export const HEADING_FONTS = {
  montserrat: { label: 'Montserrat (bold)', css: 'Montserrat, sans-serif', family: 'Montserrat', weights: [600, 800, 900], italic: [800, 900] },
  fraunces: { label: 'Fraunces (serif)', css: 'Fraunces, Georgia, serif', family: 'Fraunces', weights: [600, 800, 900], italic: [800, 900] },
  archivo: { label: 'Archivo (sturdy)', css: 'Archivo, sans-serif', family: 'Archivo', weights: [600, 800, 900], italic: [800, 900] },
  'space-grotesk': { label: 'Space Grotesk', css: '"Space Grotesk", sans-serif', family: 'Space Grotesk', weights: [600, 700], italic: [] },
};
// scale: the handwriting is drawn larger than plain text, so other faces are
// shrunk to take up about the same room.
export const HAND_FONTS = {
  caveat: { label: 'Caveat (script)', css: 'Caveat, cursive', thanks: 'Shrikhand, cursive', thanksWeight: 400, thanksStyle: 'normal', scale: 1, faces: ['700 30px Caveat', '400 40px Shrikhand'] },
  kalam: { label: 'Kalam (marker)', css: 'Kalam, cursive', thanks: 'Kalam, cursive', thanksWeight: 700, thanksStyle: 'normal', scale: 0.74, faces: ['700 22px Kalam'] },
  plain: { label: 'None (plain)', css: null, thanks: null, thanksWeight: 900, thanksStyle: 'italic', scale: 0.66, faces: [] },
};

const INK = '#1F140D';
const CREAM = '#FFF8EC';
// The original Eko palette, kept exactly for the default colour.
const EKO = { brand: DEFAULT_COLOR, deep: '#E2600F', burnt: '#A8420A', stamp: '#D9480F', on: INK, dot: CREAM, star: DEFAULT_COLOR };

// ---------- colour maths (WCAG relative luminance) ----------
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
export const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
function lum(hex) {
  const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
// The brand colour, darkened just enough to reach `ratio` against cream paper.
function darkOnCream(hex, ratio) {
  for (let t = 0; t <= 1; t += 0.02) {
    const c = mix(hex, '#000000', t);
    if (contrast(c, CREAM) >= ratio) return c;
  }
  return INK;
}

export function normalizeColor(s) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s || '').trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  return '#' + h.toUpperCase();
}

/** The colours a document uses, derived from one brand colour. */
export function palette(color) {
  const brand = normalizeColor(color) || DEFAULT_COLOR;
  if (brand === DEFAULT_COLOR) return EKO;
  // Text on the brand colour (bands, the A4 header): ink if readable, else cream.
  const on = contrast(INK, brand) >= 4.5 ? INK : CREAM;
  return {
    brand, on,
    deep: darkOnCream(brand, 3.2),   // "Thank you!": large text
    stamp: darkOnCream(brand, 3.8),
    burnt: darkOnCream(brand, 5.5),  // small labels on the paper
    dot: on === INK ? CREAM : mix(brand, '#FFFFFF', 0.55),
    star: on === INK ? brand : mix(brand, '#FFFFFF', 0.55), // on the ink sticker
  };
}

export function brandOf(biz = {}) {
  const head = HEADING_FONTS[biz.headingFont] || HEADING_FONTS.montserrat;
  const hand = HAND_FONTS[biz.handFont] || HAND_FONTS.caveat;
  return { colors: palette(biz.brandColor), head, hand, logo: biz.logo || '', name: (biz.name || '').trim() };
}

/** CSS custom properties for the root of a document. */
export function docStyle(b) {
  const c = b.colors;
  return [
    `--orange:${c.brand}`, `--orange-deep:${c.deep}`, `--burnt:${c.burnt}`, `--stamp:${c.stamp}`,
    `--on-brand:${c.on}`, `--brand-dot:${c.dot}`,
    `--font-head:${b.head.css}`, `--font-hand:${b.hand.css || b.head.css}`,
    `--font-thanks:${b.hand.thanks || b.head.css}`, `--thanks-weight:${b.hand.thanksWeight}`,
    `--thanks-style:${b.hand.thanksStyle}`, `--hand-scale:${b.hand.scale}`,
  ].join(';').replace(/"/g, '&quot;');
}

/** Font faces to load before exporting a document in this brand. */
export function brandFaces(b) {
  const f = b.head.family.includes(' ') ? `"${b.head.family}"` : b.head.family;
  return [
    ...b.head.weights.map((w) => `${w} 16px ${f}`),
    ...b.head.italic.map((w) => `italic ${w} 16px ${f}`),
    ...b.hand.faces,
  ];
}

/** Up to two initials of the business name. */
export function initials(name) {
  const words = String(name || '').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const s = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '').slice(0, 2);
  return s.toUpperCase() || '★';
}

/** The logo, or the business name set in the heading font when there is none. */
export function logoHtml(b, height, opts = {}) {
  if (b.logo) {
    const img = `<img class="brand-logo" src="${esc(b.logo)}" alt="${esc(b.name || 'Logo')}" style="height:${height}px;max-width:${opts.maxWidth || 300}px">`;
    return opts.chip ? `<div class="logo-chip">${img}</div>` : img;
  }
  return `<div class="wordmark${opts.chip ? ' on-band' : ''}" style="font-size:${Math.round(height * 0.62)}px">${esc(b.name || 'Your business')}</div>`;
}

/** A small square mark: the logo if there is one, else a monogram. */
export function markHtml(b, size) {
  if (b.logo) return `<img class="brand-mark" src="${esc(b.logo)}" alt="" style="height:${size}px;max-width:${Math.round(size * 1.8)}px">`;
  return monogram(b, size);
}

export function monogram(b, size, cls = '') {
  const text = initials(b.name);
  return `<div class="monogram ${cls}" aria-hidden="true" style="width:${size}px;height:${size}px;font-size:${Math.round(size * (text.length > 1 ? 0.4 : 0.5))}px">${esc(text)}</div>`;
}
