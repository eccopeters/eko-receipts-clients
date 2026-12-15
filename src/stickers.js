// Stickers: icons, seals and labels a customer places on a document by hand (dragged,
// resized, turned and recoloured in the studio). A document keeps them as a list of
// { kind, x, y, size, rot, color, text }: x and y are the centre in % of the document,
// size the width in px. The server keeps the same list of kinds (internal/dto).
import { esc } from './calc.js';
import { mix } from './brand.js';

const INK = '#17120E';
const up = (s) => String(s || '').toUpperCase();

// ---------- icons: 24×24, drawn in the sticker's colour ----------
const S = (d, w = 2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, extra = '') => `<path d="${d}" fill="currentColor"${extra}/>`;
const W = (d, w = 1.4) => `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const burstPath = (n, r1, r2, c = 12) => {
  let p = '';
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = (Math.PI * i) / n - Math.PI / 2;
    p += `${i ? 'L' : 'M'}${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  }
  return p + 'Z';
};
const ICONS = {
  star: F('M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 6.9L12 17.6l-6.3 3.3L7 14l-5.1-4.9 7-.9z'),
  heart: F('M12 21.2S2.6 15.6 2.1 9.3C1.8 5.9 4.2 3.4 7.2 3.4c2 0 3.6 1.1 4.8 2.9 1.2-1.8 2.8-2.9 4.8-2.9 3 0 5.4 2.5 5.1 5.9-.5 6.3-9.9 11.9-9.9 11.9z'),
  sparkle: F('M11 2c.9 6 3.4 9 9 10.8-5.6 1.8-8.1 4.8-9 10.8-.9-6-3.4-9-9-10.8C7.6 11 10.1 8 11 2z') + F('M19.5 1c.3 1.9 1.1 2.8 3 3.3-1.9.5-2.7 1.4-3 3.3-.3-1.9-1.1-2.8-3-3.3 1.9-.5 2.7-1.4 3-3.3z'),
  check: '<circle cx="12" cy="12" r="11" fill="currentColor"/>' + W('M6.5 12.5l3.6 3.6 7.4-8', 2.6),
  smile: '<circle cx="12" cy="12" r="10.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.6" cy="9.8" r="1.5" fill="currentColor"/><circle cx="15.4" cy="9.8" r="1.5" fill="currentColor"/>' + S('M7.4 14.2c1.2 2 2.7 3 4.6 3s3.4-1 4.6-3'),
  crown: F('M2.5 7.5l5 4.2L12 4l4.5 7.7 5-4.2-2 10.5h-15z') + F('M4.6 19.5h14.8v2.2H4.6z'),
  gift: F('M3.5 10.5h17v11h-17z') + F('M2.5 6.8h19v3.7h-19z') + W('M12 6.8v14.7', 2) + S('M12 6.6C10 2.2 5.8 2.6 6.4 5.1 6.9 7 12 6.6 12 6.6zM12 6.6c2-4.4 6.2-4 5.6-1.5-.5 1.9-5.6 1.5-5.6 1.5z', 1.6),
  flower: [0, 72, 144, 216, 288].map((a) => `<circle cx="${(12 + 5.6 * Math.sin(a * Math.PI / 180)).toFixed(2)}" cy="${(12 - 5.6 * Math.cos(a * Math.PI / 180)).toFixed(2)}" r="4.6" fill="currentColor"/>`).join('') + '<circle cx="12" cy="12" r="3.2" fill="#FFFFFF"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  leaf: F('M21 3C10.5 3 4 8.5 4 16.5c0 1.6.3 3 .8 4.5C7 15 11 10.5 16.5 8 11.5 11 8 15.2 6.4 21c9 1 14.6-6.3 14.6-18z'),
  sun: '<circle cx="12" cy="12" r="4.6" fill="currentColor"/>' + S([0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return `M${(12 + 7.4 * Math.cos(r)).toFixed(2)} ${(12 + 7.4 * Math.sin(r)).toFixed(2)}L${(12 + 10.6 * Math.cos(r)).toFixed(2)} ${(12 + 10.6 * Math.sin(r)).toFixed(2)}`; }).join(''), 2.2),
  bolt: F('M13.5 1.5L4 13.5h6.5L9 22.5l10-12.5h-6.7z'),
  diamond: F('M6 3.5h12l4 5.5L12 21 2 9z') + W('M2 9h20M9.2 3.5L7.6 9 12 21l4.4-12-1.6-5.5', 0.9),
  fire: F('M12 22c-4.4 0-7.5-3-7.5-7.2 0-3.6 2.4-5.8 4-7.8.4 1.9 1.4 3 2.6 3.6C11.3 6.8 12.6 3.6 15 2c-.3 3 1 5 2.6 6.9 1.2 1.5 1.9 3.3 1.9 5.6C19.5 19 16.4 22 12 22z'),
  music: S('M9 18V5.5l11-2.5v12.5', 2) + '<ellipse cx="6.4" cy="18" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17.4" cy="15.5" rx="3" ry="2.5" fill="currentColor"/>',
  coffee: F('M3.5 8.5h13.5v6A5.5 5.5 0 0 1 11.5 20h-2.5A5.5 5.5 0 0 1 3.5 14.5z') + S('M17 10.2h1.4a2.6 2.6 0 0 1 0 5.2H17', 2) + S('M8 1.8c-1 1.2 1 1.8 0 3.4M12.4 1.8c-1 1.2 1 1.8 0 3.4', 1.6),
  cake: F('M3 13h18v8.5H3z') + F('M5 9h14v4H5z', ' opacity=".72"') + F('M11 4.6h2V9h-2z') + F('M12 .8c1.3 1.5 1.3 2.7 0 3.4-1.3-.7-1.3-1.9 0-3.4z') + W('M3 15.6c1.5 1.4 3 1.4 4.5 0s3-1.4 4.5 0 3 1.4 4.5 0 3-1.4 4.5 0', 1.3),
  bag: F('M4 8h16l-1.2 13.5H5.2z') + S('M8.5 10.5V6.5a3.5 3.5 0 0 1 7 0v4', 2),
  truck: F('M1.5 5h13v10.5h-13z') + F('M14.5 8.5h4.6l3.4 3.6v3.4h-8z') + '<circle cx="6" cy="17.6" r="2.4" fill="currentColor" stroke="#FFFFFF" stroke-width="1"/><circle cx="17.8" cy="17.6" r="2.4" fill="currentColor" stroke="#FFFFFF" stroke-width="1"/>',
  pin: F('M12 22.5s-7.2-7.5-7.2-12.8A7.2 7.2 0 0 1 19.2 9.7c0 5.3-7.2 12.8-7.2 12.8z') + '<circle cx="12" cy="9.7" r="2.7" fill="#FFFFFF"/>',
  snowflake: S('M12 1.5v21M2.9 6.75l18.2 10.5M2.9 17.25l18.2-10.5M9.3 2.9L12 5.3l2.7-2.4M9.3 21.1L12 18.7l2.7 2.4M3.1 10.3l3.5-.5L5.2 6.5M20.9 13.7l-3.5.5 1.4 3.3M3.1 13.7l3.5.5-1.4 3.3M20.9 10.3l-3.5-.5 1.4-3.3', 1.7),
  arrow: S('M2.5 18.5C6 10 12 6.5 20 7.2', 2.2) + S('M15.6 3.4L20.4 7.3 16.5 12', 2.2),
  squiggle: S('M1.5 13c2.6-5.2 4.6-5.2 6 0s3.6 5.2 6 0 4.4-5.2 6 0 2 3.2 3 1.5', 2.4),
  burst: F(burstPath(14, 11.5, 8.2)),
  thumbs: F('M1.8 10h4.2v11.5H1.8z') + F('M7.5 21.5h9.4c1 0 1.9-.7 2.1-1.7l1.6-7.1c.3-1.4-.7-2.7-2.1-2.7h-4.9l.8-3.8c.3-1.3-.6-2.5-1.9-2.7l-.7-.1L7.5 10z'),
};

// ---------- the kinds on offer ----------
// group: icons | words. A "words" kind carries the customer's own text.
export const STICKERS = [
  ...Object.keys(ICONS).map((k) => ({ kind: k, group: 'icons', name: k[0].toUpperCase() + k.slice(1), size: 64 })),
  { kind: 'seal-round', group: 'words', name: 'Round seal', size: 150, text: 'PAID' },
  { kind: 'seal-burst', group: 'words', name: 'Badge', size: 140, text: 'THANK YOU' },
  { kind: 'stamp', group: 'words', name: 'Stamp', size: 210, text: 'APPROVED' },
  { kind: 'ribbon', group: 'words', name: 'Ribbon', size: 260, text: 'BEST SELLER' },
  { kind: 'tape', group: 'words', name: 'Tape label', size: 190, text: 'HANDMADE' },
  { kind: 'note', group: 'words', name: 'Sticky note', size: 170, text: 'Thanks for shopping with us!' },
  { kind: 'textbox', group: 'words', name: 'Text box', size: 320, text: 'Your words here' },
  { kind: 'text', group: 'words', name: 'Handwriting', size: 240, text: 'See you soon!' },
  { kind: 'tick', group: 'words', name: 'Tick box', size: 250, text: 'Take all my money' },
  // A picture the customer uploaded; its data: URL is in the sticker's src.
  { kind: 'image', group: 'uploads', name: 'Your picture', size: 140 },
];
// Only small inline PNG, JPEG and WebP pictures are drawn (the server checks the same).
const IMAGE_SRC = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
export const imageSrcOk = (src) => typeof src === 'string' && IMAGE_SRC.test(src);
export const stickerOf = (kind) => STICKERS.find((s) => s.kind === kind);
export const hasText = (kind) => (stickerOf(kind) || {}).group === 'words';

// Ready-made colours for the picker; '' is the brand colour.
// The lettering a text box can use: the brand's two fonts, and three plain ones.
export const TEXTBOX_FONTS = {
  body: { name: 'Plain', css: 'Inter, system-ui, sans-serif' },
  head: { name: 'Your heading font', css: 'var(--font-head)' },
  hand: { name: 'Your handwriting', css: 'var(--font-hand)' },
  serif: { name: 'Book', css: "Georgia, 'Times New Roman', serif" },
  mono: { name: 'Typewriter', css: 'ui-monospace, Menlo, Consolas, monospace' },
};
export const STICKER_COLORS = ['', INK, '#FFFFFF', '#C8323C', '#E0457B', '#D4A017', '#1E6B3A', '#1F4FD8', '#7A4FD8'];

// Font size that fits a line of n characters into w units.
const fit = (w, n, max, k = 0.62) => Math.max(8, Math.min(max, w / (Math.max(n, 1) * k)));
// Splits words over at most two lines, as evenly as it can.
function twoLines(text) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  if (words.length < 2 || text.length <= 9) return [text.trim()];
  let best = [text.trim()], score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const m = Math.max(a.length, b.length);
    if (m < score) { score = m; best = [a, b]; }
  }
  return best;
}
let uidSeq = 0;
const svgLines = (lines, cx, cy, w, max, color, cls = 'stk-head') => {
  const n = Math.max(...lines.map((l) => l.length));
  const fs = fit(w, n, max);
  const top = cy - ((lines.length - 1) * fs * 1.02) / 2;
  return lines.map((l, i) => `<text class="${cls}" x="${cx}" y="${(top + i * fs * 1.02).toFixed(1)}" font-size="${fs.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${color}">${esc(l)}</text>`).join('');
};

function drawWords(s, col, b, name) {
  const t = s.text ?? (stickerOf(s.kind) || {}).text ?? '';
  const on = b ? onColor(col) : '#FFFFFF';
  switch (s.kind) {
    case 'seal-round': {
      const id = `stk-r${++uidSeq}`;
      let ring = up(name || 'Thank you');
      while (ring.length < 30) ring += ' ★ ' + up(name || 'Thank you');
      ring = ring.slice(0, 54) + ' ★';
      return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M100 100 m-70 0 a70 70 0 1 1 140 0 a70 70 0 1 1 -140 0"/></defs>
        <circle cx="100" cy="100" r="95" fill="none" stroke="${col}" stroke-width="6"/><circle cx="100" cy="100" r="84" fill="none" stroke="${col}" stroke-width="2"/><circle cx="100" cy="100" r="55" fill="none" stroke="${col}" stroke-width="2"/>
        <text class="stk-head" font-size="15" letter-spacing="2" fill="${col}"><textPath href="#${id}" textLength="425" lengthAdjust="spacingAndGlyphs">${esc(ring)}</textPath></text>
        ${svgLines(twoLines(up(t)), 100, 100, 96, 40, col)}</svg>`;
    }
    case 'seal-burst':
      return `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="${burstPath(18, 98, 84, 100)}" fill="${col}"/><circle cx="100" cy="100" r="70" fill="none" stroke="${on}" stroke-width="2" stroke-dasharray="5 5"/>${svgLines(twoLines(up(t)), 100, 100, 118, 44, on)}</svg>`;
    case 'stamp': {
      const lines = twoLines(up(t));
      return `<svg viewBox="0 0 220 96" aria-hidden="true"><rect x="4" y="4" width="212" height="88" rx="10" fill="none" stroke="${col}" stroke-width="6"/><rect x="13" y="13" width="194" height="70" rx="5" fill="none" stroke="${col}" stroke-width="1.6"/>${svgLines(lines, 110, 48, 182, lines.length > 1 ? 28 : 44, col)}</svg>`;
    }
    case 'ribbon': {
      const dark = mix(col, '#000000', 0.28);
      return `<svg viewBox="0 0 260 76" aria-hidden="true"><path d="M2 22h40v46H2l12-23z" fill="${dark}"/><path d="M258 22h-40v46h40l-12-23z" fill="${dark}"/><path d="M30 60l12 8V58zM230 60l-12 8V58z" fill="${mix(col, '#000000', 0.5)}"/><rect x="30" y="8" width="200" height="52" rx="3" fill="${col}"/>${svgLines([up(t)], 130, 34, 182, 28, on)}</svg>`;
    }
    case 'tape':
      return `<div class="stk-tape" style="background:${mix(col, '#FFFFFF', 0.62)};color:${INK};font-size:${Math.round(Math.max(10, s.size * 0.075))}px">${esc(up(t))}</div>`;
    case 'note':
      return `<div class="stk-note" style="background:${mix(col, '#FFFFFF', 0.7)};color:${INK};font-size:${Math.round(Math.max(10, s.size * 0.125))}px"><span>${esc(t)}</span></div>`;
    case 'textbox': {
      const f = TEXTBOX_FONTS[s.font] || TEXTBOX_FONTS.body;
      const fs = Math.max(8, Math.min(120, +s.fs || 22));
      const align = ['center', 'right'].includes(s.align) ? s.align : 'left';
      const bg = /^#[0-9A-Fa-f]{6}$/.test(s.bg || '') ? `background:${s.bg};padding:.3em .55em;border-radius:.3em;` : '';
      return `<div class="stk-textbox" style="font-family:${f.css};font-size:${fs}px;font-weight:${s.bold ? 800 : 500};font-style:${s.italic ? 'italic' : 'normal'};text-align:${align};${bg}">${esc(t)}</div>`;
    }
    case 'text':
      return `<div class="stk-text" style="font-size:${Math.round(Math.max(10, s.size * 0.18))}px">${esc(t)}</div>`;
    case 'tick':
      return `<div class="stk-tick" style="font-size:${Math.round(Math.max(10, s.size * 0.085))}px"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="15" height="15" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 13l4 4.5L22 2.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(up(t))}</span></div>`;
  }
  return '';
}
// Ink or white, whichever reads better on a filled seal of this colour.
function onColor(hex) {
  const h = String(hex).replace('#', '');
  const [r, g, bl] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  return L > 0.4 ? INK : '#FFFFFF';
}

/** The colour a sticker is drawn in: its own, or the brand's (a readable shade for words on paper). */
export function stickerColor(s, b) {
  if (s.color) return s.color;
  if (!b || s.kind === 'textbox') return INK;
  return ['seal-round', 'stamp', 'text', 'tick'].includes(s.kind) ? b.colors.stamp : b.colors.brand;
}

/** One sticker's drawing, without its position. */
export function stickerArt(s, b, name = '') {
  if (s.kind === 'image') return imageSrcOk(s.src) ? `<img class="stk-img" src="${s.src}" alt="" draggable="false">` : '';
  const col = stickerColor(s, b);
  if (ICONS[s.kind]) return `<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${col}">${ICONS[s.kind]}</svg>`;
  return `<div class="stk-words" style="color:${col}">${drawWords(s, col, b, name)}</div>`;
}

/** The layer of stickers drawn over a document (empty when there are none). */
export function stickersHtml(list, b, name = '') {
  if (!Array.isArray(list) || !list.length) return '';
  return `<div class="stk-layer">${list.map((s, i) => {
    if (!stickerOf(s.kind) || (s.kind === 'image' && !imageSrcOk(s.src))) return '';
    const size = Math.max(16, Math.min(700, +s.size || 64));
    return `<div class="stk stk-k-${s.kind}" data-stk="${i}" style="left:${+s.x || 0}%;top:${+s.y || 0}%;width:${size}px;transform:translate(-50%,-50%) rotate(${+s.rot || 0}deg)">${stickerArt({ ...s, size }, b, name)}</div>`;
  }).join('')}</div>`;
}
