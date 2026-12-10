// Removes a plain background from a logo, in the browser. Most logos sit on a flat colour
// (usually white), so we read the colour around the edges, clear every pixel of that colour
// that touches the edge, soften the outline, and trim the empty margin.
// Pictures (photos, gradients) are left alone: findBackground returns null for them.

const dist = (d, i, c) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);

/** Every pixel index along the four edges. */
function borderIndexes(w, h) {
  const out = [];
  for (let x = 0; x < w; x++) out.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) out.push(y * w, y * w + w - 1);
  return out;
}

/**
 * What surrounds the logo: { transparent: true } when it already has no background,
 * { color: [r, g, b], share } when the edges are one flat colour, or null otherwise.
 * img is { data, width, height } (an ImageData or the same shape).
 */
export function findBackground(img, tol = 38) {
  const { data: d, width: w, height: h } = img;
  if (w < 3 || h < 3) return null;
  const edge = borderIndexes(w, h);
  let clear = 0;
  const buckets = new Map();
  for (const p of edge) {
    const i = p * 4;
    if (d[i + 3] < 16) { clear++; continue; }
    const k = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4);
    buckets.set(k, (buckets.get(k) || 0) + 1);
  }
  if (clear / edge.length > 0.5) return { transparent: true };
  let top = -1, best = 0;
  for (const [k, n] of buckets) if (n > best) { best = n; top = k; }
  if (top < 0) return null;
  // The average of the edge pixels close to the most common one.
  const guess = [((top >> 8) & 15) * 16 + 8, ((top >> 4) & 15) * 16 + 8, (top & 15) * 16 + 8];
  let n = 0; const sum = [0, 0, 0];
  for (const p of edge) {
    const i = p * 4;
    if (d[i + 3] >= 16 && dist(d, i, guess) < tol) { n++; sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; }
  }
  const share = (n + clear) / edge.length;
  if (share < 0.6) return null;
  return { color: sum.map((s) => Math.round(s / n)), share };
}

/**
 * A copy of img without the background colour bg ([r, g, b]), trimmed to the logo.
 * With holes: true, closed spots of the background colour (inside an O or an A) go too.
 */
export function removeBackground(img, bg, { tol = 38, holes = false, pad = 0.03 } = {}) {
  const { width: w, height: h } = img;
  const d = new Uint8ClampedArray(img.data);
  const gone = new Uint8Array(w * h);
  const near = (p) => d[p * 4 + 3] < 16 || dist(d, p * 4, bg) < tol;

  // Flood from the edges through pixels that look like the background.
  const queue = new Int32Array(w * h);
  const flood = (seeds) => {
    let head = 0, tail = 0;
    for (const p of seeds) if (!gone[p] && near(p)) { gone[p] = 1; queue[tail++] = p; }
    while (head < tail) {
      const p = queue[head++], x = p % w;
      const next = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w];
      for (const q of next) if (q >= 0 && q < w * h && !gone[q] && near(q)) { gone[q] = 1; queue[tail++] = q; }
    }
  };
  flood(borderIndexes(w, h));
  if (holes) for (let p = 0; p < w * h; p++) if (!gone[p] && dist(d, p * 4, bg) < tol * 0.6) flood([p]);

  for (let p = 0; p < w * h; p++) if (gone[p]) d[p * 4 + 3] = 0;

  // Soften the outline: a pixel next to the cleared area is a blend of logo and background.
  // Compare it with the strongest logo colour close by to work out how much of it is logo,
  // then take the background's tint out of its colour.
  const isEdge = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && gone[ny * w + nx]) return true;
      }
    }
    return false;
  };
  const alphas = [];
  for (let p = 0; p < w * h; p++) {
    if (gone[p]) continue;
    const x = p % w, y = (p / w) | 0;
    if (!isEdge(x, y)) continue;
    let far = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || gone[ny * w + nx]) continue;
        far = Math.max(far, dist(d, (ny * w + nx) * 4, bg));
      }
    }
    if (far < tol) continue; // a thin line in a colour close to the background: keep as is
    const a = Math.min(1, dist(d, p * 4, bg) / far);
    if (a < 0.98) alphas.push(p, a);
  }
  for (let k = 0; k < alphas.length; k += 2) {
    const i = alphas[k] * 4, a = alphas[k + 1];
    for (let c = 0; c < 3; c++) d[i + c] = Math.max(0, Math.min(255, Math.round(bg[c] + (d[i + c] - bg[c]) / Math.max(a, 0.05))));
    d[i + 3] = Math.round(d[i + 3] * a);
  }

  // Trim to what's left, with a little room around it.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  if (x1 < 0) return null; // nothing left: it was all background
  const m = Math.round(Math.max(x1 - x0, y1 - y0) * pad);
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const out = new Uint8ClampedArray(cw * ch * 4);
  for (let y = 0; y < ch; y++) out.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x1 + 1) * 4), y * cw * 4);
  return { data: out, width: cw, height: ch };
}

// ---------- browser helpers ----------

const MAX_SIDE = 900;
const MAX_BYTES = 500 * 1024; // the server takes up to 512 KB

/** Loads an image (data: URL or object URL) into pixels, at most MAX_SIDE on its longer side. */
export function loadPixels(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 300) * s)), h = Math.max(1, Math.round((img.naturalHeight || 150) * s));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, w, h);
      try { resolve(cx.getImageData(0, 0, w, h)); } catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error("Couldn't read that image."));
    img.src = src;
  });
}

/** Pixels → PNG Blob small enough to upload (shrinks it if needed). */
export async function toPngBlob(px) {
  const cv = document.createElement('canvas'); cv.width = px.width; cv.height = px.height;
  cv.getContext('2d').putImageData(new ImageData(px.data, px.width, px.height), 0, 0);
  let src = cv;
  for (let scale = 1; scale > 0.2; scale *= 0.75) {
    let c = src;
    if (scale < 1) {
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(cv.width * scale)); c.height = Math.max(1, Math.round(cv.height * scale));
      c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
    }
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error('That logo is too detailed to save. Try a smaller file.');
}

/** A data: URL of a Blob, for showing it before it is uploaded. */
export const blobUrl = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(r.error); r.readAsDataURL(blob);
});

/**
 * Looks at a logo and, when it sits on a flat colour, makes a version without it.
 * Returns { bg, blob, url } or null when there's nothing to remove.
 */
export async function logoWithoutBackground(src, opts = {}) {
  const px = await loadPixels(src);
  const bg = findBackground(px);
  if (!bg || bg.transparent) return null;
  const cut = removeBackground(px, bg.color, opts);
  if (!cut) return null;
  const blob = await toPngBlob(cut);
  return { bg: bg.color, blob, url: await blobUrl(blob) };
}

/**
 * Gets a chosen logo file ready to upload:
 * - original: the file itself, or a smaller PNG of it when it's over the size limit;
 * - cutout: the logo without its plain background (null when there's none to remove);
 * - transparent: true when it already has no background.
 */
export async function prepareLogo(file, opts = {}) {
  if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) throw new Error('Use a PNG, JPEG, WebP or SVG image.');
  if (file.size > 15 * 1024 * 1024) throw new Error('That file is over 15 MB. Try a smaller image.');
  const url = await blobUrl(file);
  const px = await loadPixels(url);
  let original = { blob: file, url };
  if (file.size > MAX_BYTES) {
    const blob = await toPngBlob(px);
    original = { blob, url: await blobUrl(blob) };
  }
  const bg = findBackground(px);
  let cutout = null;
  if (bg && bg.color) {
    const cut = removeBackground(px, bg.color, opts);
    if (cut) { const blob = await toPngBlob(cut); cutout = { blob, url: await blobUrl(blob), bg: bg.color }; }
  }
  return { original, cutout, transparent: !!(bg && bg.transparent), pixels: px };
}

/** The same logo without background, with or without clearing closed spots (inside letters). */
export async function cutoutFrom(px, bgColor, holes) {
  const cut = removeBackground(px, bgColor, { holes });
  if (!cut) return null;
  const blob = await toPngBlob(cut);
  return { blob, url: await blobUrl(blob), bg: bgColor };
}

// ---------- pictures customers upload as stickers ----------
const STICKER_SIDE = 360;            // drawn at most ~700px wide; 360px keeps it sharp on screen
const STICKER_BYTES = 140 * 1024;    // the server takes up to 150 KB a picture

/**
 * Gets an uploaded picture ready to sit on a document as a sticker: a plain background
 * is taken off (as for logos), then it is made small enough to keep with the document.
 * Returns a data:image/png or data:image/webp URL.
 */
export async function prepareStickerImage(file) {
  if (!/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(file.type)) throw new Error('Use a PNG, JPEG, WebP, GIF or SVG image.');
  if (file.size > 15 * 1024 * 1024) throw new Error('That file is over 15 MB. Try a smaller image.');
  let px = await loadPixels(await blobUrl(file));
  const bg = findBackground(px);
  if (bg && bg.color) px = removeBackground(px, bg.color, { pad: 0.02 }) || px;
  const full = document.createElement('canvas'); full.width = px.width; full.height = px.height;
  full.getContext('2d').putImageData(new ImageData(px.data, px.width, px.height), 0, 0);
  const bytes = (url) => Math.floor((url.length - url.indexOf(',') - 1) * 3 / 4);
  for (let side = STICKER_SIDE; side >= 60; side = Math.round(side * 0.8)) {
    const s = Math.min(1, side / Math.max(px.width, px.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(px.width * s)); c.height = Math.max(1, Math.round(px.height * s));
    c.getContext('2d').drawImage(full, 0, 0, c.width, c.height);
    for (const [type, q] of [['image/png'], ['image/webp', 0.9], ['image/webp', 0.75]]) {
      const url = c.toDataURL(type, q);
      if (url.startsWith(`data:${type};base64,`) && bytes(url) <= STICKER_BYTES) return url;
    }
  }
  throw new Error('That picture is too detailed. Try a simpler or smaller one.');
}
