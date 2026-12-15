// Drawings for the gadget-seller designs (gadgets.js): phones front and back, a laptop,
// earbuds, a smart watch, a charger and cable, a battery meter, a barcode, a chip and
// circuit traces, and the crossed tools of "More tools!". Each returns an <svg> string;
// the brand colour is passed in and used for screens, cases and lights, and metal and
// glass stay metal and glass.
import { mix } from './brand.js';

const svg = (w, h, vb, body, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} width="${w}" height="${h}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const LINE = '#1B1D22';
const GLASS = '#101217';

// A small seeded random, so the same document always draws the same picture.
const rand = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
let uid = 0;
const id = (p) => `${p}${++uid}`;

/** The front of a phone: a dark slab with the brand colour lighting its screen. */
export function phone(w, brand, { tilt = 0, screen = '' } = {}) {
  const g = id('ph');
  return svg(w, w * 2.05, '0 0 100 205', `
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${mix(brand, '#FFFFFF', 0.35)}"/><stop offset=".55" stop-color="${brand}"/><stop offset="1" stop-color="${mix(brand, '#000000', 0.45)}"/></linearGradient></defs>
    <g transform="rotate(${tilt} 50 102)">
    <rect x="3" y="3" width="94" height="199" rx="16" fill="#2B2E35" stroke="${LINE}" stroke-width="2"/>
    <rect x="1" y="50" width="2.5" height="22" rx="1" fill="#3A3E47"/><rect x="96.5" y="60" width="2.5" height="30" rx="1" fill="#3A3E47"/>
    <rect x="7" y="7" width="86" height="191" rx="12" fill="${GLASS}"/>
    <rect x="10" y="10" width="80" height="185" rx="9" fill="url(#${g})"/>
    <path d="M10 120 C 34 96, 60 150, 90 110 V186 a9 9 0 0 1 -9 9 H19 a9 9 0 0 1 -9 -9 Z" fill="#FFFFFF" opacity=".12"/>
    <rect x="38" y="14" width="24" height="7" rx="3.5" fill="${GLASS}"/>
    <path d="M14 14 L40 14 L14 70 Z" fill="#FFFFFF" opacity=".10"/>
    ${screen}
    </g>`);
}

/** The back of a phone: brand-coloured glass with a three-lens camera island. */
export function phoneBack(w, brand) {
  const dk = mix(brand, '#000000', 0.3), lt = mix(brand, '#FFFFFF', 0.25);
  const lens = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#202329" stroke="#4A4F59" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="#0A0B0E"/><circle cx="${x - 2}" cy="${y - 2}" r="1.8" fill="#FFFFFF" opacity=".7"/>`;
  return svg(w, w * 2.05, '0 0 100 205', `
    <rect x="3" y="3" width="94" height="199" rx="16" fill="${brand}" stroke="${LINE}" stroke-width="2"/>
    <rect x="3" y="3" width="94" height="199" rx="16" fill="none" stroke="${lt}" stroke-width="2" opacity=".6"/>
    <path d="M60 3 H81 a16 16 0 0 1 16 16 V60 Z" fill="#FFFFFF" opacity=".14"/>
    <rect x="11" y="11" width="50" height="58" rx="13" fill="${dk}" stroke="${LINE}" stroke-width="1.5"/>
    ${lens(25, 26)}${lens(25, 54)}${lens(48, 40)}
    <circle cx="48" cy="60" r="3" fill="#FFF4C8"/>
    <circle cx="50" cy="128" r="10" fill="none" stroke="${lt}" stroke-width="2" opacity=".8"/>`);
}

/** An open laptop seen from the front. */
export function laptop(w, brand) {
  const g = id('lp');
  return svg(w, w * 0.66, '0 0 200 132', `
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(brand, '#FFFFFF', 0.4)}"/><stop offset="1" stop-color="${mix(brand, '#000000', 0.4)}"/></linearGradient></defs>
    <rect x="22" y="4" width="156" height="108" rx="8" fill="#2B2E35" stroke="${LINE}" stroke-width="2"/>
    <rect x="29" y="11" width="142" height="92" rx="3" fill="url(#${g})"/>
    <path d="M29 70 C 70 50, 110 100, 171 60 V103 H29 Z" fill="#FFFFFF" opacity=".14"/>
    <circle cx="100" cy="7.5" r="1.6" fill="#55595F"/>
    <path d="M2 114 H198 L190 126 a6 6 0 0 1 -5 3 H15 a6 6 0 0 1 -5 -3 Z" fill="#C9CED6" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="84" y="114" width="32" height="4" rx="2" fill="#9EA5B0"/>`);
}

/** An open earbuds case with both buds. */
export function earbuds(size, brand) {
  return svg(size, size * 0.9, '0 0 100 90', `
    <path d="M14 44 H86 V70 a18 18 0 0 1 -18 18 H32 a18 18 0 0 1 -18 -18 Z" fill="#F6F7F9" stroke="${LINE}" stroke-width="2"/>
    <path d="M14 44 Q 50 -2 86 44 Z" fill="#E7EAEF" stroke="${LINE}" stroke-width="2" transform="rotate(-24 14 44)"/>
    <circle cx="50" cy="64" r="2.5" fill="${brand}"/>
    <g stroke="${LINE}" stroke-width="2"><rect x="28" y="22" width="12" height="30" rx="6" fill="#FFFFFF"/><circle cx="34" cy="22" r="9" fill="#FFFFFF"/>
    <rect x="60" y="22" width="12" height="30" rx="6" fill="#FFFFFF"/><circle cx="66" cy="22" r="9" fill="#FFFFFF"/></g>
    <circle cx="34" cy="22" r="4" fill="${mix(brand, '#000000', 0.2)}"/><circle cx="66" cy="22" r="4" fill="${mix(brand, '#000000', 0.2)}"/>`);
}

/** A smart watch with a brand-coloured strap and a ring on its face. */
export function watch(size, brand) {
  const dk = mix(brand, '#000000', 0.25);
  return svg(size * 0.62, size, '0 0 62 100', `
    <rect x="15" y="0" width="32" height="30" rx="6" fill="${brand}" stroke="${LINE}" stroke-width="2"/>
    <rect x="15" y="70" width="32" height="30" rx="6" fill="${brand}" stroke="${LINE}" stroke-width="2"/>
    <path d="M22 4 H40 M22 10 H40 M22 90 H40 M22 96 H40" stroke="${dk}" stroke-width="2"/>
    <rect x="4" y="20" width="54" height="60" rx="15" fill="#2B2E35" stroke="${LINE}" stroke-width="2"/>
    <rect x="58" y="38" width="4" height="12" rx="2" fill="#4A4F59"/>
    <rect x="9" y="25" width="44" height="50" rx="11" fill="${GLASS}"/>
    <circle cx="31" cy="50" r="14" fill="none" stroke="#2A2D33" stroke-width="5"/>
    <path d="M31 36 A14 14 0 1 1 18 55" fill="none" stroke="${brand}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="31" cy="50" r="2.4" fill="#FFFFFF"/>`);
}

/** A wall charger with its cable curling away. */
export function charger(w, brand) {
  return svg(w, w * 0.55, '0 0 200 110', `
    <path d="M58 52 C 100 52, 96 96, 140 92 S 190 60, 196 40" fill="none" stroke="#F2F3F5" stroke-width="7" stroke-linecap="round"/>
    <rect x="6" y="22" width="54" height="60" rx="10" fill="#F6F7F9" stroke="${LINE}" stroke-width="2"/>
    <rect x="-4" y="38" width="12" height="6" rx="2" fill="#B7BDC6" stroke="${LINE}" stroke-width="1.5"/>
    <rect x="-4" y="60" width="12" height="6" rx="2" fill="#B7BDC6" stroke="${LINE}" stroke-width="1.5"/>
    <circle cx="33" cy="52" r="5" fill="${brand}"/>
    <rect x="186" y="28" width="12" height="16" rx="3" fill="#F6F7F9" stroke="${LINE}" stroke-width="2" transform="rotate(20 192 36)"/>`);
}

/** A battery meter: `pct` of its cells filled in the given colour. */
export function battery(w, pct, color, empty = '#E5E7EB') {
  const cells = 10, on = Math.round(Math.max(0, Math.min(100, pct)) / 10);
  let c = '';
  for (let i = 0; i < cells; i++) c += `<rect x="${12 + i * 17.4}" y="12" width="13.4" height="56" rx="3" fill="${i < on ? color : empty}"/>`;
  return svg(w, w * 0.4, '0 0 200 80', `
    <rect x="4" y="4" width="182" height="72" rx="12" fill="#FFFFFF" stroke="${LINE}" stroke-width="4"/>
    <rect x="186" y="26" width="10" height="28" rx="3" fill="${LINE}"/>${c}`);
}

/** A retail barcode drawn from the document number, with the digits under it. */
export function barcode(w, h, text = '') {
  const r = rand([...String(text || 'eko')].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 233280);
  let x = 0, bars = '';
  while (x < 180) {
    const bw = 1 + Math.floor(r() * 3.2), gap = 1 + Math.floor(r() * 2.6);
    bars += `<rect x="${x}" y="0" width="${bw}" height="${(x < 4 || x > 170 || (x > 88 && x < 92)) ? 78 : 70}"/>`;
    x += bw + gap;
  }
  const digits = (String(text).replace(/\D/g, '') + '590123412345').slice(0, 12);
  return svg(w, h, '0 0 180 92', `<g fill="${LINE}">${bars}</g>
    <text x="90" y="90" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="3" fill="${LINE}">${digits}</text>`, 'gx-barcode');
}

/** A chip: a square package with pins on all four sides. */
export function chip(size, brand) {
  let pins = '';
  for (let i = 0; i < 6; i++) {
    const p = 22 + i * 11.2;
    pins += `<rect x="${p}" y="2" width="5" height="14" rx="1"/><rect x="${p}" y="84" width="5" height="14" rx="1"/><rect x="2" y="${p}" width="14" height="5" rx="1"/><rect x="84" y="${p}" width="14" height="5" rx="1"/>`;
  }
  return svg(size, size, '0 0 100 100', `<g fill="#D9C27A" stroke="#8C7633" stroke-width=".8">${pins}</g>
    <rect x="14" y="14" width="72" height="72" rx="6" fill="#1C1F25" stroke="${LINE}" stroke-width="2"/>
    <rect x="24" y="24" width="52" height="52" rx="3" fill="none" stroke="${brand}" stroke-width="2.5"/>
    <circle cx="22" cy="22" r="3" fill="#3A3E47"/>`);
}

/** Circuit traces for a background: lines that turn at 45°, ending in round pads. */
export function circuitField(w, h, color, seed = 3, count = 34) {
  const r = rand(seed);
  let paths = '', pads = '';
  for (let i = 0; i < count; i++) {
    let x = Math.round(r() * w / 20) * 20, y = Math.round(r() * h / 20) * 20;
    let d = `M${x} ${y}`;
    pads += `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${color}" stroke-width="2.5"/>`;
    const steps = 2 + Math.floor(r() * 3);
    for (let s = 0; s < steps; s++) {
      const len = 40 + Math.floor(r() * 5) * 20, dir = Math.floor(r() * 4);
      if (dir === 0) x += len; else if (dir === 1) y += len; else if (dir === 2) { x += len * 0.7; y += len * 0.7; } else { x -= len * 0.7; y += len * 0.7; }
      d += ` L${Math.round(x)} ${Math.round(y)}`;
    }
    paths += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    pads += `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="4.5" fill="${color}"/>`;
  }
  return paths + pads;
}

/** A spanner and screwdriver crossed: the mark of "More tools!". */
export function tools(size, color = 'currentColor') {
  return svg(size, size, '0 0 48 48', `
    <g fill="${color}">
      <path d="M9 41 a3.5 3.5 0 0 1 -2 -6 L27 15 l6 6 L13 41 a3.5 3.5 0 0 1 -4 0 Z"/>
      <path d="M30.5 6.5 a10 10 0 0 1 11 11 l-6 -1 l-3.5 -3.5 l-1 -6.5 Z M27 12 a10 10 0 0 0 9 9 l-3 3 a12 12 0 0 1 -9 -9 Z"/>
      <path d="M8 10 l4 -4 l14 14 l-4 4 Z"/>
      <path d="M24 26 l4 -4 l12 12 a4 4 0 0 1 0 5.5 l-0.5 0.5 a4 4 0 0 1 -5.5 0 Z"/>
    </g>`);
}

/** Signal bars and a battery for a phone's status bar, in one colour. */
export function statusIcons(color) {
  return svg(62, 14, '0 0 62 14', `<g fill="${color}">
    <rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/><rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/>
    <path d="M30 5 a10 10 0 0 1 14 0 l-2 2 a7 7 0 0 0 -10 0 Z M33 8 a5 5 0 0 1 8 0 l-4 4 Z"/>
    <rect x="47" y="2" width="13" height="10" rx="2.5" fill="none" stroke="${color}" stroke-width="1.5"/><rect x="49" y="4" width="8" height="6" rx="1"/><rect x="60.5" y="5" width="1.5" height="4"/></g>`);
}
