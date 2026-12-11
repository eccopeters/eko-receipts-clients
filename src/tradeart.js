// Drawings for the trade designs (trades.js): soap bubbles and clothes for laundries and
// cleaners, cooked food, snacks, pastries and market produce for food sellers.
// Each returns an <svg> string. Colours are passed in so the brand can run through them;
// food keeps its own colours, so it still looks like food.
import { mix } from './brand.js';

const svg = (w, h, vb, body, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} width="${w}" height="${h}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const OUT = '#3B2A20'; // the ink outline on food drawings

// ---------- laundry and cleaning ----------

/** A soap bubble: a clear disc with a coloured rim and two highlights. */
export function bubble(size, tint = '#7FB8E6') {
  return svg(size, size, '-50 -50 100 100', `
    <circle r="46" fill="${tint}" fill-opacity=".16" stroke="${tint}" stroke-opacity=".75" stroke-width="3"/>
    <circle r="42" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="2"/>
    <path d="M-30 32 A44 44 0 0 0 38 22" fill="none" stroke="${tint}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M24 -36 A44 44 0 0 1 40 -14" fill="none" stroke="#E7A4F0" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
    <path d="M-30 -14 A30 30 0 0 1 -10 -32" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-34" cy="-2" r="3.6" fill="#FFFFFF"/>`);
}

/** A four-point sparkle. */
export const sparkle = (size, color) => svg(size, size, '-50 -50 100 100',
  `<path d="M0 -50 C5 -12 12 -5 50 0 C12 5 5 12 0 50 C-5 12 -12 5 -50 0 C-12 -5 -5 -12 0 -50Z" fill="${color}"/>`);

/** Soap bubbles scattered over an area, the same every time for the same seed. */
export function bubbleField(w, h, n, tint, seed = 3) {
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = 16 + Math.round(rnd() * rnd() * 70);
    out += `<g transform="translate(${Math.round(rnd() * w)} ${Math.round(rnd() * h)}) scale(${(s / 100).toFixed(2)})">
      <circle r="46" fill="${tint}" fill-opacity=".16" stroke="${tint}" stroke-opacity=".75" stroke-width="3"/>
      <circle r="42" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="2"/>
      <path d="M-30 32 A44 44 0 0 0 38 22" fill="none" stroke="${tint}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M-30 -14 A30 30 0 0 1 -10 -32" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/></g>`;
  }
  return out;
}

// Clothes drawn into a 100×100 box, hanging from the top edge.
const CLOTHES = {
  shirt: (c, d) => `<path d="M32 4 L16 9 L1 28 L15 42 L24 35 L24 96 L76 96 L76 35 L85 42 L99 28 L84 9 L68 4 C64 14 57 18 50 18 C43 18 36 14 32 4Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M32 4 C36 14 43 18 50 18 C57 18 64 14 68 4" fill="none" stroke="${d}" stroke-width="2.5"/><path d="M24 35 V48 M76 35 V48" stroke="${d}" stroke-width="2" opacity=".5"/>`,
  trousers: (c, d) => `<path d="M20 2 H80 L86 98 H60 L50 34 L40 98 H14 Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M20 12 H80" stroke="${d}" stroke-width="2.5"/><path d="M50 12 V34" stroke="${d}" stroke-width="2"/>`,
  sock: (c, d) => `<path d="M30 2 H60 V54 L82 66 C94 73 90 96 72 96 H38 C26 96 22 86 26 76 L30 62 Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 12 H60 M30 20 H60" stroke="#FFFFFF" stroke-width="4"/><path d="M62 74 C70 72 78 76 80 84" fill="none" stroke="${d}" stroke-width="2" opacity=".45"/>`,
  towel: (c, d) => `<rect x="10" y="2" width="80" height="88" rx="3" fill="${c}" stroke="${d}" stroke-width="2.5"/>
    <path d="M10 66 H90 M10 74 H90" stroke="#FFFFFF" stroke-width="5"/>
    <path d="M16 90 V98 M26 90 V98 M36 90 V98 M46 90 V98 M56 90 V98 M66 90 V98 M76 90 V98 M84 90 V98" stroke="${d}" stroke-width="2.5" stroke-linecap="round"/>`,
  dress: (c, d) => `<path d="M38 2 H62 L64 18 C70 24 72 30 70 38 L92 96 H8 L30 38 C28 30 30 24 36 18 Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M31 38 C44 44 56 44 69 38" fill="none" stroke="${d}" stroke-width="2.5"/><path d="M22 70 C40 76 60 76 78 70" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".6"/>`,
};
const peg = (x, y) => `<g transform="translate(${x.toFixed(1)} ${(y - 6).toFixed(1)})"><rect x="-3.5" y="0" width="7" height="18" rx="2" fill="#C99A62" stroke="#8A6236" stroke-width="1.5"/><circle cy="9" r="1.6" fill="#8A6236"/></g>`;

/**
 * A washing line across the width, with clothes pegged to it.
 * colors: the brand and its tints, used in turn.
 */
export function clothesline(w, colors) {
  const items = ['shirt', 'sock', 'towel', 'trousers', 'dress', 'sock', 'shirt'];
  const sag = 26, y0 = 14;
  const lineY = (x) => y0 + 4 * sag * (x / w) * (1 - x / w); // the rope's dip at x
  const step = w / (items.length + 1);
  let hung = '';
  items.forEach((k, i) => {
    const x = Math.round(step * (i + 1)), y = lineY(x);
    const size = k === 'sock' ? 54 : k === 'towel' ? 74 : 82;
    const c = colors[i % colors.length], dk = mix(c, '#000000', 0.35);
    const tilt = (i % 2 ? 3 : -3);
    hung += `<g transform="translate(${x - size / 2} ${y.toFixed(1)}) rotate(${tilt} ${size / 2} 0) scale(${size / 100})">${CLOTHES[k](c, dk)}</g>${peg(x - size * 0.28, lineY(x - size * 0.28))}${peg(x + size * 0.28, lineY(x + size * 0.28))}`;
  });
  return svg(w, 130, `0 0 ${w} 130`, `<path d="M0 ${y0} Q${w / 2} ${y0 + 2 * sag} ${w} ${y0}" fill="none" stroke="#6F7D8C" stroke-width="2.5"/>${hung}`, 'tr-line');
}

/** A front-loading washing machine with brand-coloured suds in the window. */
export function washer(size, brand) {
  const tint = mix(brand, '#FFFFFF', 0.55);
  return svg(size, size * 1.1, '0 0 100 110', `
    <rect x="4" y="4" width="92" height="102" rx="12" fill="#FFFFFF" stroke="#2D3A48" stroke-width="3"/>
    <path d="M4 26 H96" stroke="#2D3A48" stroke-width="3"/>
    <circle cx="20" cy="15" r="4.5" fill="${brand}"/><circle cx="34" cy="15" r="4.5" fill="#C9D3DD"/><rect x="58" y="11" width="28" height="8" rx="4" fill="#C9D3DD"/>
    <circle cx="50" cy="66" r="30" fill="#E6F2FB" stroke="#2D3A48" stroke-width="3"/>
    <g><path d="M24.3 70 Q31 63 37.5 70 T50.5 70 T63.5 70 T75.7 70 A26 26 0 0 1 24.3 70 Z" fill="${brand}"/><circle cx="36" cy="62" r="7" fill="${tint}" stroke="#FFFFFF" stroke-width="2"/><circle cx="56" cy="58" r="5" fill="${tint}" stroke="#FFFFFF" stroke-width="2"/><circle cx="64" cy="70" r="4" fill="#FFFFFF"/></g>
    <path d="M32 48 A24 24 0 0 1 50 41" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>`);
}

/** A shirt on a hanger: the small mark on each item line of the laundry ticket. */
export const hanger = (size, color) => svg(size, size, '0 0 100 100', `
  <path d="M50 22 C50 14 58 12 58 6 C58 0 50 -1 46 4" fill="none" stroke="#6F7D8C" stroke-width="5" stroke-linecap="round" transform="translate(0 6)"/>
  <path d="M50 28 L8 58 H92 Z" fill="none" stroke="#6F7D8C" stroke-width="5" stroke-linejoin="round"/>
  <path d="M30 48 L18 54 L18 96 H82 V54 L70 48 C66 56 58 60 50 60 C42 60 34 56 30 48Z" fill="${color}"/>`);

// ---------- cooked food ----------

/** An enamel pot of jollof rice, steaming. The pot is the brand colour. */
export function pot(size, brand) {
  const rim = mix(brand, '#000000', 0.3), shine = mix(brand, '#FFFFFF', 0.45);
  let grains = '';
  for (let i = 0; i < 26; i++) {
    const x = 26 + ((i * 37) % 108), y = 46 + ((i * 13) % 12);
    grains += `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.6" transform="rotate(${(i * 47) % 180} ${x} ${y})" fill="#FFE2B8"/>`;
  }
  return svg(size, size * 0.95, '0 0 160 152', `
    <path d="M52 34 C46 24 58 18 52 6 M80 30 C74 18 88 12 80 0 M108 34 C102 24 114 18 108 6" fill="none" stroke="#B9B2AA" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <path d="M18 52 C22 40 40 36 80 36 C120 36 138 40 142 52 Z" fill="#D9521F"/>
    ${grains}
    <circle cx="60" cy="44" r="4" fill="#3F8A3A"/><circle cx="98" cy="42" r="3.5" fill="#C8102E"/><circle cx="118" cy="48" r="3" fill="#3F8A3A"/><circle cx="40" cy="48" r="3" fill="#C8102E"/>
    <path d="M10 54 H150 C150 60 146 62 140 62 L134 128 C132 140 124 146 112 146 H48 C36 146 28 140 26 128 L20 62 C14 62 10 60 10 54Z" fill="${brand}" stroke="${rim}" stroke-width="3"/>
    <path d="M12 54 H148" stroke="${rim}" stroke-width="6" stroke-linecap="round"/>
    <path d="M20 74 C6 74 2 92 18 94" fill="none" stroke="${rim}" stroke-width="7" stroke-linecap="round"/>
    <path d="M140 74 C154 74 158 92 142 94" fill="none" stroke="${rim}" stroke-width="7" stroke-linecap="round"/>
    <path d="M38 76 C36 96 40 116 48 130" fill="none" stroke="${shine}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    <circle cx="80" cy="100" r="16" fill="#FFFFFF" opacity=".9"/><path d="M72 104 C76 92 86 92 88 100" fill="none" stroke="${brand}" stroke-width="3" stroke-linecap="round"/><circle cx="76" cy="96" r="2" fill="${brand}"/>`);
}

/** A plate of jollof rice with chicken, fried plantain and salad. */
export function plate(size) {
  let grains = '';
  for (let i = 0; i < 34; i++) {
    const a = (i * 137.5) * Math.PI / 180, r = 6 + (i % 7) * 4.2;
    const x = 78 + Math.cos(a) * r * 1.25, y = 70 + Math.sin(a) * r * 0.62;
    grains += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3" ry="1.5" transform="rotate(${(i * 53) % 180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#FFD9A6"/>`;
  }
  return svg(size, size * 0.72, '0 0 200 144', `
    <ellipse cx="100" cy="82" rx="96" ry="56" fill="#E8E2D8"/>
    <ellipse cx="100" cy="78" rx="96" ry="56" fill="#FFFFFF" stroke="#D6CFC4" stroke-width="2.5"/>
    <ellipse cx="100" cy="78" rx="72" ry="40" fill="none" stroke="#EDE7DD" stroke-width="2"/>
    <path d="M36 80 C34 56 58 44 80 44 C104 44 122 56 120 78 C118 96 96 104 78 102 C56 100 38 96 36 80Z" fill="#DD5A1E"/>
    ${grains}
    <g transform="translate(118 40) rotate(28)"><path d="M0 0 C18 -10 44 -4 46 14 C48 30 24 36 10 28 C2 24 -4 10 0 0Z" fill="#9C4A1C" stroke="${OUT}" stroke-width="2"/><path d="M8 8 C16 4 28 6 34 12" fill="none" stroke="#C9733B" stroke-width="4" stroke-linecap="round"/><rect x="44" y="12" width="16" height="7" rx="3.5" fill="#F4EBDD" stroke="${OUT}" stroke-width="2" transform="rotate(14 44 12)"/></g>
    ${[[120, 98, 20], [140, 92, -10], [104, 106, 8], [132, 108, -24]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="13" ry="8" fill="#E98A1F" stroke="#8A3E0E" stroke-width="2"/><ellipse rx="8" ry="4.5" fill="#F7B53D"/></g>`).join('')}
    <g transform="translate(58 104)"><path d="M-22 0 C-14 -12 4 -12 12 -2 C4 8 -14 10 -22 0Z" fill="#4E9A3A"/><path d="M-4 -4 C6 -16 22 -12 26 -2 C18 6 4 6 -4 -4Z" fill="#6DB84B"/><circle cx="2" cy="2" r="6" fill="#E23B2E"/><circle cx="-12" cy="-2" r="4" fill="#F1E3A0" stroke="#C9B060" stroke-width="1.5"/></g>`);
}

export const drumstick = (size) => svg(size, size, '0 0 100 100', `
  <path d="M14 30 C14 10 40 2 56 14 C70 24 70 44 58 56 C46 66 26 62 18 50 C14 44 14 36 14 30Z" fill="#A9531F" stroke="${OUT}" stroke-width="3"/>
  <path d="M26 24 C32 18 44 18 50 24" fill="none" stroke="#D88A4A" stroke-width="5" stroke-linecap="round"/>
  <path d="M56 56 L78 78" stroke="#F4EBDD" stroke-width="10" stroke-linecap="round"/>  <circle cx="80" cy="74" r="8" fill="#F4EBDD" stroke="${OUT}" stroke-width="3"/><circle cx="74" cy="82" r="8" fill="#F4EBDD" stroke="${OUT}" stroke-width="3"/>`);

export const chili = (size) => svg(size, size, '0 0 100 100', `
  <path d="M74 22 C88 30 86 52 70 70 C54 88 30 96 12 92 C30 84 46 70 56 52 C62 40 62 30 74 22Z" fill="#D7261E" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M70 30 C76 36 74 46 68 54" fill="none" stroke="#FF7A6B" stroke-width="4" stroke-linecap="round"/>
  <path d="M74 22 C72 12 78 6 88 6 M70 20 C76 18 84 22 86 26" fill="none" stroke="#3F8A3A" stroke-width="6" stroke-linecap="round"/>`);

export const tomato = (size) => svg(size, size, '0 0 100 100', `
  <path d="M50 20 C80 18 94 40 90 60 C86 82 68 94 50 94 C32 94 14 82 10 60 C6 40 20 18 50 20Z" fill="#E2332A" stroke="${OUT}" stroke-width="3"/>
  <path d="M28 40 C32 32 40 28 48 28" fill="none" stroke="#FF8C7E" stroke-width="5" stroke-linecap="round"/>
  <path d="M50 26 L40 14 L50 20 L56 8 L58 22 L72 18 L60 28 L50 34 L36 30 Z" fill="#3F8A3A" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`);

export const onion = (size) => svg(size, size, '0 0 100 100', `
  <path d="M50 14 C54 30 84 40 84 64 C84 84 68 94 50 94 C32 94 16 84 16 64 C16 40 46 30 50 14Z" fill="#9B3C78" stroke="${OUT}" stroke-width="3"/>
  <path d="M50 30 C42 46 36 60 40 86 M50 30 C58 46 64 60 60 86" fill="none" stroke="#C86AA6" stroke-width="3"/>
  <path d="M50 14 C48 8 50 4 54 2" fill="none" stroke="#6D8E3A" stroke-width="4" stroke-linecap="round"/>`);

/** A cup with a lid and straw, in the brand colour. */
export const drink = (size, brand) => svg(size, size, '0 0 100 100', `
  <path d="M58 4 L52 26" stroke="#E23B2E" stroke-width="5" stroke-linecap="round"/>
  <rect x="22" y="22" width="56" height="10" rx="4" fill="#FFFFFF" stroke="${OUT}" stroke-width="3"/>
  <path d="M26 32 H74 L68 94 H32 Z" fill="${brand}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M30 52 H70 L68 70 H32 Z" fill="#FFFFFF" opacity=".85"/><path d="M36 38 L38 88" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".5"/>`);

export const burger = (size) => svg(size, size, '0 0 100 100', `
  <path d="M12 46 C12 22 30 12 50 12 C70 12 88 22 88 46 Z" fill="#E1A04A" stroke="${OUT}" stroke-width="3"/>
  ${[[34, 24], [50, 20], [64, 26], [42, 34], [58, 36], [26, 36], [74, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.4" fill="#FFF3D6"/>`).join('')}
  <path d="M8 50 C20 44 30 56 42 50 C54 44 64 56 76 50 C84 46 90 48 92 52 L90 56 H10 Z" fill="#5DB043" stroke="${OUT}" stroke-width="2.5"/>
  <rect x="10" y="56" width="80" height="14" rx="7" fill="#7A3A16" stroke="${OUT}" stroke-width="3"/>
  <path d="M14 70 H86 L78 80 L70 72 L62 80 L54 72" fill="#F6C33A" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M12 74 H88 C88 86 76 90 50 90 C24 90 12 86 12 74Z" fill="#D9913F" stroke="${OUT}" stroke-width="3"/>`);

/** A suya skewer: grilled meat on a stick with onion rings. */
export const suya = (size) => svg(size, size, '0 0 100 100', `
  <path d="M6 94 L94 6" stroke="#C99A62" stroke-width="5" stroke-linecap="round"/>
  ${[[30, 70], [46, 54], [62, 38], [78, 22]].map(([x, y], i) => `<rect x="${x - 11}" y="${y - 9}" width="22" height="18" rx="5" transform="rotate(-45 ${x} ${y})" fill="${i % 2 ? '#8C3A16' : '#A4481C'}" stroke="${OUT}" stroke-width="2.5"/><circle cx="${x - 3}" cy="${y - 2}" r="1.6" fill="#E0B070"/><circle cx="${x + 3}" cy="${y + 3}" r="1.3" fill="#E23B2E"/>`).join('')}
  <ellipse cx="22" cy="40" rx="12" ry="7" fill="none" stroke="#C86AA6" stroke-width="3"/><ellipse cx="82" cy="62" rx="10" ry="6" fill="none" stroke="#C86AA6" stroke-width="3"/>`);

/** Puff-puff: golden fried dough balls with sugar. */
export const puffpuff = (size) => svg(size, size, '0 0 100 100', `
  ${[[32, 62, 22], [66, 64, 22], [50, 36, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#D98A2B" stroke="${OUT}" stroke-width="3"/><path d="M${x - 12} ${y - 6} A14 14 0 0 1 ${x - 2} ${y - 14}" fill="none" stroke="#F3B85C" stroke-width="4" stroke-linecap="round"/>`).join('')}
  ${[[28, 56], [38, 66], [60, 58], [72, 70], [46, 30], [56, 40], [24, 70], [66, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#FFFFFF"/>`).join('')}`);

/** A small chops samosa. */
export const samosa = (size) => svg(size, size, '0 0 100 100', `
  <path d="M50 10 L92 86 H8 Z" fill="#E3A545" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 10 L36 86 M50 10 L64 86" stroke="#B8761F" stroke-width="2.5"/>
  <path d="M8 86 C20 80 30 92 40 86 C50 80 60 92 70 86 C80 80 88 90 92 86" fill="none" stroke="${OUT}" stroke-width="3"/>`);

// ---------- pastries ----------

/** A cupcake: the wrapper in the brand colour, pale frosting, a cherry. */
export function cupcake(size, brand) {
  const dk = mix(brand, '#000000', 0.3), cream = mix(brand, '#FFFFFF', 0.78);
  return svg(size, size, '0 0 100 100', `
    <path d="M18 54 H82 L74 96 H26 Z" fill="${brand}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M30 54 L34 96 M42 54 L44 96 M58 54 L56 96 M70 54 L66 96" stroke="${dk}" stroke-width="2.5" opacity=".6"/>
    <path d="M14 56 C6 48 14 36 24 38 C22 26 36 20 44 26 C48 14 64 14 66 26 C76 22 86 30 82 40 C92 42 94 54 84 58 Z" fill="${cream}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M28 44 C36 40 44 46 52 42" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    <circle cx="56" cy="14" r="9" fill="#D7261E" stroke="${OUT}" stroke-width="2.5"/><path d="M56 6 C58 0 64 -2 68 0" fill="none" stroke="#3F8A3A" stroke-width="3" stroke-linecap="round"/><circle cx="53" cy="11" r="2.5" fill="#FF8C7E"/>
    ${[[30, 48, '#F6C33A'], [62, 36, '#4DA3E0'], [72, 48, '#5DB043'], [44, 34, '#E23B2E']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="7" height="2.6" rx="1.3" fill="${c}" transform="rotate(${x * 3} ${x} ${y})"/>`).join('')}`);
}

/** A ring doughnut with brand-tinted icing and sprinkles. */
export function donut(size, brand) {
  const icing = mix(brand, '#FFFFFF', 0.35);
  return svg(size, size, '0 0 100 100', `
    <circle cx="50" cy="52" r="42" fill="#D9913F" stroke="${OUT}" stroke-width="3"/>
    <path d="M14 46 C12 22 36 8 56 10 C78 12 92 30 88 50 C86 62 78 58 72 64 C64 70 58 62 50 66 C40 70 34 62 26 64 C18 66 14 58 14 46Z" fill="${icing}" stroke="${OUT}" stroke-width="2.5"/>
    <circle cx="50" cy="50" r="13" fill="#FFF8EE" stroke="${OUT}" stroke-width="3"/>
    ${[[28, 30, '#FFFFFF'], [40, 20, '#F6C33A'], [66, 22, '#4DA3E0'], [76, 38, '#FFFFFF'], [24, 50, '#5DB043'], [72, 54, '#F6C33A'], [58, 32, '#5DB043'], [36, 40, '#4DA3E0']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="8" height="3" rx="1.5" fill="${c}" transform="rotate(${i * 50} ${x} ${y})"/>`).join('')}`);
}

export const croissant = (size) => svg(size, size * 0.7, '0 0 100 70', `
  <path d="M6 52 C4 40 14 30 24 32 C26 16 40 8 50 8 C60 8 74 16 76 32 C86 30 96 40 94 52 C88 60 80 56 76 50 C70 58 60 60 50 60 C40 60 30 58 24 50 C20 56 12 60 6 52Z" fill="#E0A04A" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M24 32 C30 40 30 46 24 50 M76 32 C70 40 70 46 76 50 M38 12 C44 24 44 44 40 58 M62 12 C56 24 56 44 60 58" fill="none" stroke="#A86A22" stroke-width="2.5"/>
  <path d="M44 16 C48 14 54 14 56 16" fill="none" stroke="#F6CC7E" stroke-width="3" stroke-linecap="round"/>`);

export const loaf = (size) => svg(size, size * 0.7, '0 0 100 70', `
  <path d="M8 46 C4 22 26 8 50 8 C74 8 96 22 92 46 C90 60 80 64 50 64 C20 64 10 60 8 46Z" fill="#C98235" stroke="${OUT}" stroke-width="3"/>
  <path d="M28 22 L36 42 M46 18 L54 40 M64 20 L72 40" stroke="#F2C27A" stroke-width="5" stroke-linecap="round"/>`);

/** A slice of layer cake; the sponge layers are brand-tinted. */
export function cakeSlice(size, brand) {
  const layer = mix(brand, '#FFFFFF', 0.55), dk = mix(brand, '#000000', 0.2);
  return svg(size, size, '0 0 100 100', `
    <path d="M8 46 L80 22 L92 40 L92 88 L8 88 Z" fill="#FFF3DF" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M8 46 L80 22 L92 40 L20 64 Z" fill="${layer}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M8 62 L92 62" stroke="${dk}" stroke-width="7"/><path d="M8 76 L92 76" stroke="${dk}" stroke-width="7"/>
    <path d="M8 46 L8 88 M92 40 L92 88" stroke="${OUT}" stroke-width="3"/>
    <circle cx="60" cy="28" r="7" fill="#D7261E" stroke="${OUT}" stroke-width="2.5"/>`);
}

// ---------- market produce ----------

export const pineapple = (size) => svg(size, size, '0 0 100 100', `
  <path d="M50 34 L40 4 L50 20 L56 0 L58 22 L72 8 L62 30 Z M50 34 L30 14 L44 32" fill="#3F8A3A" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <ellipse cx="50" cy="66" rx="28" ry="32" fill="#F0B43A" stroke="${OUT}" stroke-width="3"/>
  <path d="M28 52 L60 92 M24 70 L46 96 M38 38 L74 82 M56 36 L78 62 M72 52 L40 96 M76 70 L56 96 M62 38 L26 82 M44 36 L22 62" stroke="#B87A14" stroke-width="2" opacity=".8"/>`);

export const banana = (size) => svg(size, size, '0 0 100 100', `
  <path d="M14 30 C10 60 34 88 70 86 C80 85 88 80 90 74 C70 78 40 70 28 30 Z" fill="#F6CF3A" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M22 26 C24 56 44 78 76 80" fill="none" stroke="#D9A81E" stroke-width="2.5"/>
  <path d="M14 30 L12 20 L22 18 L28 30" fill="#6D5A2A" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`);

export const carrot = (size) => svg(size, size, '0 0 100 100', `
  <path d="M64 20 C76 24 82 34 78 42 L24 94 C20 96 16 92 18 88 L56 26 C58 22 60 20 64 20Z" fill="#EE7A1E" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M46 50 L54 54 M36 66 L44 68 M58 36 L64 42" stroke="#B85410" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M68 20 C64 8 72 2 78 4 M72 24 C80 10 92 12 94 18 M76 30 C88 26 96 32 94 38" fill="none" stroke="#3F8A3A" stroke-width="5" stroke-linecap="round"/>`);

export const pepper = (size, color = '#D7261E') => svg(size, size, '0 0 100 100', `
  <path d="M50 26 C68 18 88 30 86 54 C84 78 70 94 58 92 C54 91 52 88 50 88 C48 88 46 91 42 92 C30 94 16 78 14 54 C12 30 32 18 50 26Z" fill="${color}" stroke="${OUT}" stroke-width="3"/>
  <path d="M50 28 C46 44 46 70 50 88" fill="none" stroke="${mix(color, '#000000', 0.3)}" stroke-width="2.5"/>
  <path d="M28 44 C30 36 36 32 42 32" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  <path d="M50 28 C50 18 54 10 62 8" fill="none" stroke="#3F8A3A" stroke-width="6" stroke-linecap="round"/>`);

export const watermelon = (size) => svg(size, size * 0.7, '0 0 100 70', `
  <path d="M4 10 H96 C96 40 76 64 50 64 C24 64 4 40 4 10Z" fill="#3F8A3A" stroke="${OUT}" stroke-width="3"/>
  <path d="M10 10 H90 C90 36 72 56 50 56 C28 56 10 36 10 10Z" fill="#F4F0D8"/>
  <path d="M14 10 H86 C86 32 70 50 50 50 C30 50 14 32 14 10Z" fill="#E8414A"/>
  ${[[30, 22], [44, 30], [58, 30], [70, 22], [50, 40], [38, 40], [62, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3.4" fill="#2B1B14"/>`).join('')}`);

export const fish = (size) => svg(size, size * 0.6, '0 0 100 60', `
  <path d="M4 30 C20 6 56 2 76 26 L96 10 L92 30 L96 50 L76 34 C56 58 20 54 4 30Z" fill="#8FA9B8" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M40 18 C46 26 46 36 40 44" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  <circle cx="22" cy="26" r="3.5" fill="${OUT}"/><path d="M50 22 C56 26 62 26 66 24 M52 36 C58 34 62 34 66 36" fill="none" stroke="#C9DCE6" stroke-width="2.5" stroke-linecap="round"/>`);

export const leaf = (size, color = '#4E9A3A') => svg(size, size, '0 0 100 100', `
  <path d="M10 90 C10 40 40 10 92 8 C90 58 60 90 10 90Z" fill="${color}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 90 C36 64 56 44 80 20 M40 62 L36 40 M56 46 L52 26 M40 62 L62 64 M56 46 L76 48" fill="none" stroke="${mix(color, '#FFFFFF', 0.35)}" stroke-width="2.5" stroke-linecap="round"/>`);
