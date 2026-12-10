// Picks brand colours out of a logo: the strong, clearly coloured shades it uses most.
// Near-white, near-black and greys are skipped unless the logo has nothing else.

const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s, l };
}

const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

/**
 * The logo's main colours, strongest first, as #RRGGBB.
 * @param {Uint8ClampedArray} px RGBA pixels (ImageData.data)
 * @param {number} max how many colours to return
 */
export function paletteFromPixels(px, max = 4) {
  const buckets = new Map();
  const neutral = new Map();
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 200) continue; // transparent background
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4); // 16 levels a channel
    const { s, l } = hsl(r, g, b);
    const map = s < 0.25 || l < 0.12 || l > 0.88 ? neutral : buckets;
    const e = map.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += r; e.g += g; e.b += b;
    map.set(key, e);
  }
  const score = (e, weighted) => {
    const { s, l } = hsl(e.r / e.n, e.g / e.n, e.b / e.n);
    return weighted ? e.n * (0.4 + s) * (1 - Math.abs(l - 0.5)) : e.n;
  };
  let pool = [...buckets.values()];
  let weighted = true;
  const coloured = pool.reduce((t, e) => t + e.n, 0);
  const all = coloured + [...neutral.values()].reduce((t, e) => t + e.n, 0);
  if (!pool.length || coloured < all * 0.02) {
    // A black-and-white logo: offer its darks and greys, never white (it would vanish on the page).
    pool = [...neutral.values()].filter((e) => hsl(e.r / e.n, e.g / e.n, e.b / e.n).l <= 0.85);
    weighted = false;
  }
  pool.sort((a, b) => score(b, weighted) - score(a, weighted));

  const picked = [];
  for (const e of pool) {
    const c = { r: e.r / e.n, g: e.g / e.n, b: e.b / e.n };
    const h = hsl(c.r, c.g, c.b);
    const close = picked.some((p) => (h.s < 0.25 || p.hsl.s < 0.25)
      ? Math.abs(h.l - p.hsl.l) < 0.15 && Math.abs(h.s - p.hsl.s) < 0.2
      : hueGap(h.h, p.hsl.h) < 18 && Math.abs(h.l - p.hsl.l) < 0.25);
    if (close) continue;
    picked.push({ hex: hex(c.r, c.g, c.b), hsl: h });
    if (picked.length >= max) break;
  }
  return picked.map((p) => p.hex);
}

/** Loads an image URL (a data: URL works too) and returns its main colours. */
export function paletteFromImage(src, max = 4) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 96;
        const k = Math.min(1, size / Math.max(img.naturalWidth || size, img.naturalHeight || size));
        const w = Math.max(1, Math.round((img.naturalWidth || size) * k));
        const h = Math.max(1, Math.round((img.naturalHeight || size) * k));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        resolve(paletteFromPixels(ctx.getImageData(0, 0, w, h).data, max));
      } catch { resolve([]); } // e.g. an SVG the browser won't read back
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}
