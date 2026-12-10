// A botanical spray drawn like an old copperplate engraving: outlines, hatching and
// stippling in one ink, so it takes the business's brand colour (currentColor).
// It is built from numbers, not an image file, so it is sharp at any size and the same
// on screen, in the PDF and in the PNG.

// A small seeded random, so the drawing is the same every time.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const f = (n) => Math.round(n * 10) / 10;
// The page colour, used to cut the white line through the stems. A literal colour, not a CSS
// variable: the in-browser PNG export does not resolve variables inside SVG attributes.
const PAPER = '#ECEAE4';

// A point along a cubic curve.
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
}

// One leaf: outline, a light hatch over all of it, a dense cross-hatch on its shadow side,
// a midrib and side veins.
function leaf(id, x, y, len, wid, ang, flip) {
  const w = flip ? -wid : wid;
  const shape = `M0 0 C${f(len * 0.25)} ${f(-w * 1.1)} ${f(len * 0.7)} ${f(-w * 0.9)} ${len} 0 C${f(len * 0.7)} ${f(w * 0.75)} ${f(len * 0.25)} ${f(w * 0.95)} 0 0Z`;
  const shade = `M0 0 L${len} 0 C${f(len * 0.7)} ${f(w * 0.75)} ${f(len * 0.25)} ${f(w * 0.95)} 0 0Z`;
  let veins = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6.2, vx = len * t, reach = Math.sin(Math.PI * t) * Math.abs(wid) * 0.78;
    veins += `M${f(vx)} 0 Q${f(vx + len * 0.06)} ${f(-reach * 0.6 * Math.sign(w))} ${f(vx + len * 0.12)} ${f(-reach * Math.sign(w))}`;
    veins += `M${f(vx)} 0 Q${f(vx + len * 0.06)} ${f(reach * 0.55 * Math.sign(w))} ${f(vx + len * 0.11)} ${f(reach * 0.9 * Math.sign(w))}`;
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">
    <clipPath id="${id}"><path d="${shape}"/></clipPath>
    <g clip-path="url(#${id})"><rect x="-5" y="${-Math.abs(wid) - 5}" width="${len + 10}" height="${Math.abs(wid) * 2 + 10}" fill="url(#eg-h1)"/>
      <path d="${shade}" fill="url(#eg-h2)"/></g>
    <path d="${shape}" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="M0 0 L${f(len * 0.96)} 0" stroke="currentColor" stroke-width="1.1" fill="none"/>
    <path d="${veins}" stroke="currentColor" stroke-width=".7" fill="none"/>
  </g>`;
}

// A rose seen from above: rings of petals with hatched undersides and a stippled heart.
function rose(id, cx, cy, r, rnd) {
  let out = `<g transform="translate(${f(cx)} ${f(cy)})">`;
  const rings = [[1, 7, 0], [0.74, 6, 0.4], [0.5, 5, 0.9], [0.28, 4, 0.2]];
  rings.forEach(([k, n, off], ri) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + off, rr = r * k;
      const a1 = a - Math.PI / n * 1.05, a2 = a + Math.PI / n * 1.05;
      const p1 = [Math.cos(a1) * rr * 0.45, Math.sin(a1) * rr * 0.45], p2 = [Math.cos(a2) * rr * 0.45, Math.sin(a2) * rr * 0.45];
      const tip = [Math.cos(a) * rr * 1.08, Math.sin(a) * rr * 1.08];
      const c1 = [Math.cos(a1) * rr * 1.05, Math.sin(a1) * rr * 1.05], c2 = [Math.cos(a2) * rr * 1.05, Math.sin(a2) * rr * 1.05];
      const d = `M${f(p1[0])} ${f(p1[1])} Q${f(c1[0])} ${f(c1[1])} ${f(tip[0])} ${f(tip[1])} Q${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}Z`;
      const pid = `${id}-${ri}-${i}`;
      // Shadow falls to the lower right.
      const dark = Math.cos(a - Math.PI / 4) > 0.15;
      out += `<clipPath id="${pid}"><path d="${d}"/></clipPath>
        <g clip-path="url(#${pid})"><rect x="${-r * 1.3}" y="${-r * 1.3}" width="${r * 2.6}" height="${r * 2.6}" fill="url(#${dark ? 'eg-h2' : 'eg-h1'})"/></g>
        <path d="${d}" fill="${PAPER}" fill-opacity="${dark ? 0 : 0.35}" stroke="currentColor" stroke-width="1.3"/>`;
    }
  });
  let dots = '';
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r * 0.24;
    dots += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(0.6 + rnd() * 0.9)}"/>`;
  }
  return out + `<g fill="currentColor">${dots}</g></g>`;
}

// A closed bud on a short stalk.
function bud(id, x, y, len, ang) {
  const d = `M0 0 C${f(len * 0.2)} ${f(-len * 0.32)} ${f(len * 0.85)} ${f(-len * 0.3)} ${len} 0 C${f(len * 0.85)} ${f(len * 0.3)} ${f(len * 0.2)} ${f(len * 0.32)} 0 0Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">
    <clipPath id="${id}"><path d="${d}"/></clipPath>
    <g clip-path="url(#${id})"><rect x="0" y="${-len}" width="${len}" height="${len * 2}" fill="url(#eg-h1)"/><rect x="0" y="0" width="${len}" height="${len}" fill="url(#eg-h2)"/></g>
    <path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <path d="M${f(len * 0.15)} 0 Q${f(len * 0.6)} ${f(-len * 0.12)} ${f(len * 0.95)} 0" fill="none" stroke="currentColor" stroke-width="1"/>
    <path d="M0 0 l${f(len * 0.3)} ${f(-len * 0.22)} M0 0 l${f(len * 0.3)} ${f(len * 0.22)}" stroke="currentColor" stroke-width="1.2"/>
  </g>`;
}

// A tall spray: a curving main stem with leaves, two roses and a few buds.
export function engraving({ width = 420, height = 820, seed = 11, uid = "" } = {}) {
  const rnd = rng(seed);
  const W = 420, H = 820;
  const stem = [[250, 820], [170, 600], [330, 330], [215, 70]];
  let body = '';
  // Main stem: a double line so it reads as engraved.
  const sd = `M${stem[0]} C${stem[1]} ${stem[2]} ${stem[3]}`;
  body += `<path d="${sd}" fill="none" stroke="currentColor" stroke-width="5"/><path d="${sd}" fill="none" stroke="${PAPER}" stroke-width="2"/>`;
  // Side stem to the second rose.
  const side = [[218, 560], [120, 520], [96, 430], [112, 360]];
  const sdd = `M${side[0]} C${side[1]} ${side[2]} ${side[3]}`;
  body += `<path d="${sdd}" fill="none" stroke="currentColor" stroke-width="4"/><path d="${sdd}" fill="none" stroke="${PAPER}" stroke-width="1.6"/>`;
  // Leaves along the stem, alternating sides.
  const leaves = [
    [0.12, 120, 40, -28, true], [0.2, 130, 44, 200, false], [0.3, 118, 40, -40, true], [0.4, 124, 42, 165, false],
    [0.52, 108, 38, -10, true], [0.62, 112, 38, 190, false], [0.74, 92, 32, -30, true], [0.84, 84, 30, 155, false],
  ];
  leaves.forEach(([t, len, wid, ang, flip], i) => {
    const [x, y] = bez(...stem, t);
    body += leaf(`eg-l${i}`, x, y, len, wid, ang, flip);
  });
  [[0.45, 70, 26, 210, false], [0.7, 64, 24, 150, true]].forEach(([t, len, wid, ang, flip], i) => {
    const [x, y] = bez(...side, t);
    body += leaf(`eg-s${i}`, x, y, len, wid, ang, flip);
  });
  body += bud('eg-b0', 214, 74, 52, -96) + bud('eg-b1', 300, 250, 40, -30) + bud('eg-b2', 150, 690, 36, 200);
  body += rose('eg-r0', 108, 340, 64, rnd) + rose('eg-r1', 262, 450, 80, rnd);
  // Ids are made unique per colour, so pages showing several documents keep each one's ink.
  const svg = `<svg class="engraving" viewBox="0 0 ${W} ${H}" width="${width}" height="${height}" aria-hidden="true">
    <defs>
      <pattern id="eg-h1" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0 V4.2" stroke="currentColor" stroke-width=".8"/></pattern>
      <pattern id="eg-h2" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)"><path d="M0 0 V3 M0 0 H3" stroke="currentColor" stroke-width=".9"/></pattern>
    </defs>
    ${body}
  </svg>`;
  return uid ? svg.replace(/eg-/g, `eg${uid}-`) : svg;
}
