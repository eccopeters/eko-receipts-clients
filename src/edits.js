// Customise: changes a customer makes to a design itself. Any part of a design can take
// new words (where the words are the design's own: labels, headings, sayings), a text
// colour, a fill, an icon colour, or be hidden. Each change names its part by template,
// layout and place in the design, child by child from the page ("village/a4/3.0.1"), and
// by its tag and first class, so it never lands on another part when a design changes.
// The changes are drawn into the document's HTML before stickers and the free plan's
// mark go on, so the studio, the share page, the server's PDF and the thumbnails agree.
// The server checks the same rules (internal/dto).

export const HEX = /^#[0-9A-Fa-f]{6}$/;
const CLASS = /^[A-Za-z0-9_-]{1,60}$/;
const STUDIO = /^(ed-|pg-tight|stk-sel)/; // classes the studio adds while editing

/** The start of every key for this document's template and layout. */
export const editPrefix = (d) => `${d.template || 'classic'}/${d.layout === 'a4' ? 'a4' : 'slip'}/`;

/** An element's tag and first class: "h1", "div.vg-total", "svg". */
export function sigOf(el) {
  const c = [...el.classList].find((x) => CLASS.test(x) && !STUDIO.test(x));
  return el.tagName.toLowerCase() + (c ? '.' + c : '');
}

/** The words written straight into an element (not its children's), tidied. */
export function ownText(el) {
  let t = '';
  for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue;
  return t.replace(/\s+/g, ' ').trim();
}
function setOwnText(el, text) {
  const nodes = [...el.childNodes].filter((n) => n.nodeType === 3);
  const first = nodes.find((n) => n.nodeValue.trim()) || nodes[0];
  if (!first) { el.insertBefore(document.createTextNode(text), el.firstChild); return; }
  for (const n of nodes) if (n !== first) n.nodeValue = '';
  // Keep the spaces that separated these words from the element's other children.
  const lead = /^\s/.test(first.nodeValue) ? ' ' : '', trail = /\s$/.test(first.nodeValue) ? ' ' : '';
  first.nodeValue = lead + text + trail;
}
/** Numbers, dates and amounts come from the details; they are never overwritten. */
export const isFigure = (t) => /[0-9]/.test(t);

// ---------- colours ----------
function rgbOf(c) {
  const s = String(c || '').trim();
  let m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return [...m[1]].map((h) => parseInt(h + h, 16));
  m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(s);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hex([h, s, l]) {
  const f = (n) => {
    const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const PAINT = ['fill', 'stroke', 'stop-color'];
/**
 * Recolours a drawing: every coloured paint takes the new colour's hue and strength and
 * keeps its own light and shade, so a drawing in three oranges becomes three blues.
 * Greys, black and white stay (glass, metal, outlines), unless the drawing has no colour.
 */
export function recolor(svgEl, target) {
  const t = rgbOf(target); if (!t) return;
  const T = hsl(t);
  const nodes = [svgEl, ...svgEl.querySelectorAll('*')];
  const paints = [];
  for (const n of nodes) for (const p of PAINT) {
    const v = n.getAttribute(p) || n.style?.getPropertyValue(p);
    const rgb = rgbOf(v); if (rgb) paints.push({ n, p, c: hsl(rgb) });
  }
  let coloured = paints.filter((x) => x.c[1] > 0.15 && x.c[2] > 0.06 && x.c[2] < 0.97);
  if (!coloured.length) coloured = paints.filter((x) => x.c[2] < 0.97);
  if (coloured.length) {
    const ref = coloured.reduce((a, x) => a + x.c[2], 0) / coloured.length;
    for (const x of coloured) {
      const l = Math.max(0.04, Math.min(0.96, x.c[2] + (T[2] - ref)));
      const v = hex([T[0], T[1], l]);
      x.n.setAttribute(x.p, v);
      if (x.n.style?.getPropertyValue(x.p)) x.n.style.setProperty(x.p, v);
    }
  }
  svgEl.style.setProperty('color', target, 'important'); // drawings that paint in currentColor
}

function apply(el, e, isRoot) {
  if (e.hide && !isRoot) el.style.setProperty('visibility', 'hidden', 'important');
  if (typeof e.text === 'string' && e.from && !isFigure(e.from) && ownText(el) === e.from) setOwnText(el, e.text);
  if (HEX.test(e.color || '')) {
    el.style.setProperty('color', e.color, 'important');
    el.style.setProperty('-webkit-text-fill-color', e.color, 'important'); // gradient lettering
  }
  if (HEX.test(e.bg || '')) el.style.setProperty('background', e.bg, 'important');
  if (HEX.test(e.icon || '') && el.tagName.toLowerCase() === 'svg') recolor(el, e.icon);
}

/** Walks a design's parts: each gets its place ("" for the page, then "3", "3.0", ...). A drawing is one part. */
function walk(el, path, fn) {
  fn(el, path);
  if (el.tagName.toLowerCase() === 'svg') return;
  const kids = el.children;
  for (let i = 0; i < kids.length; i++) walk(kids[i], path === '' ? String(i) : `${path}.${i}`, fn);
}

/**
 * Draws the document's changes for this template into its HTML. With `tag`, every part
 * is also marked with its place (data-e), so the studio can tell which part was tapped.
 */
export function applyEdits(html, d, { tag = false } = {}) {
  const prefix = editPrefix(d);
  const list = Array.isArray(d.edits) ? d.edits.filter((e) => e && typeof e.k === 'string' && e.k.startsWith(prefix)) : [];
  if ((!list.length && !tag) || typeof document === 'undefined') return html;
  const byPath = new Map(list.map((e) => [e.k.slice(prefix.length), e]));
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const root = tpl.content.firstElementChild;
  if (!root) return html;
  walk(root, '', (el, path) => {
    if (tag) el.setAttribute('data-e', path);
    const e = byPath.get(path);
    if (e && e.sig === sigOf(el)) apply(el, e, path === '');
  });
  return root.outerHTML;
}
