// Templates: decorations drawn over the slip and A4 layouts. The business's logo, fonts
// and name always stay; a template may set its own colour (holly red, sale green) or keep
// the brand colour (snowfall). The server keeps the same list of ids (internal/dto).

export const THEMES = [
  { id: '', name: 'Classic', blurb: 'Your everyday look' },
  // Full designs (designs.js): each is drawn for one layout, and choosing it switches to that layout.
  { id: 'block', name: 'Colour block', design: true, layout: 'a4', blurb: 'Ink header, colour cards and a signature' },
  { id: 'midnight', name: 'Midnight', design: true, layout: 'a4', blurb: 'Black page, big type, contour lines' },
  { id: 'ink-engraving', name: 'Ink engraving', design: true, layout: 'a4', blurb: 'Pale paper and an engraved spray in your ink' },
  { id: 'till', name: 'Till roll', design: true, layout: 'slip', blurb: 'A long shop receipt over your colour' },
  { id: 'ticket', name: 'Ticket', design: true, layout: 'slip', blurb: 'A travel-pass ticket with a tear-off stub' },
  { id: 'riso', name: 'Riso print', design: true, layout: 'slip', blurb: 'Typewritten, two inks, tape and a paper clip' },
  { id: 'swiss', name: 'Swiss grid', design: true, layout: 'a4', blurb: 'Big plain type on a strict grid, one bold circle' },
  { id: 'ledger', name: 'Ledger book', design: true, layout: 'a4', blurb: 'A receipt-book page filled in by hand, with a stamp' },
  { id: 'bento', name: 'Bento', design: true, layout: 'a4', blurb: 'Rounded tiles: total on ink, status in your colour' },
  { id: 'terminal', name: 'Terminal', design: true, layout: 'slip', blurb: 'Printed by a command in a dark terminal' },
  { id: 'kraft', name: 'Kraft tag', design: true, layout: 'slip', blurb: 'A shipping tag on kraft paper, tied with string' },
  { id: 'airmail', name: 'Airmail', design: true, layout: 'slip', blurb: 'A typed letter on striped airmail paper' },
  { id: 'printer', name: 'Receipt printer', design: true, layout: 'slip', blurb: 'Printing out of a machine over a tiled wall, with tape labels' },
  { id: 'giftbox', name: 'Gift box', design: true, layout: 'slip', blurb: 'Wrapping paper, a satin ribbon and a bow' },
  { id: 'newspaper', name: 'Newspaper', design: true, layout: 'a4', blurb: 'A front page: your payment is the headline' },
  { id: 'blueprint', name: 'Blueprint', design: true, layout: 'a4', blurb: 'White lines on a blue grid, with a title block' },
  // Made for a kind of business (trades.js).
  { id: 'laundry', name: 'Laundry day', design: true, layout: 'slip', trade: true, blurb: 'A laundry ticket under a washing line, with soap bubbles' },
  { id: 'sparkle', name: 'Sparkle clean', design: true, layout: 'a4', trade: true, blurb: 'A wave of suds and sparkles, for cleaners and car washes' },
  { id: 'kitchen', name: 'Kitchen', design: true, layout: 'a4', trade: true, blurb: 'A pot of jollof and a plate of food, for restaurants and caterers' },
  { id: 'takeaway', name: 'Takeaway', design: true, layout: 'slip', trade: true, blurb: 'A paper food bag with snacks all around, for food vendors' },
  { id: 'bakery', name: 'Bakery', design: true, layout: 'slip', trade: true, blurb: 'A cake-box card with pastries, for bakers and cake makers' },
  { id: 'market', name: 'Market stall', design: true, layout: 'a4', trade: true, blurb: 'A striped awning over fresh produce, for grocers and traders' },
  { id: 'salon', name: 'Salon', design: true, layout: 'a4', trade: true, blurb: 'A round mirror and the stylist\'s tools, for hair salons' },
  { id: 'barber', name: 'Barber shop', design: true, layout: 'slip', trade: true, blurb: 'A ticket between barber-pole stripes, for barbers' },
  { id: 'glow', name: 'Glow', design: true, layout: 'slip', trade: true, blurb: 'An arch with lipstick, polish and flowers, for beauty and nails' },
  { id: 'tailor', name: 'Tailor', design: true, layout: 'a4', trade: true, blurb: 'Pattern paper and a tape measure, for tailors and dressmakers' },
  { id: 'ankara', name: 'Ankara', design: true, layout: 'slip', trade: true, blurb: 'A hang tag on an Ankara print, for fashion designers' },
  { id: 'atelier', name: 'Atelier', design: true, layout: 'a4', trade: true, blurb: 'A dress form and fabric swatches, for fashion houses' },
  { id: 'garage', name: 'Garage', design: true, layout: 'a4', trade: true, blurb: 'A job card with hazard stripes and a car, for mechanics' },
  { id: 'toolbox', name: 'Toolbox', design: true, layout: 'slip', trade: true, blurb: 'A clipboard in front of a pegboard of tools, for repairers' },
  { id: 'pitstop', name: 'Pit stop', design: true, layout: 'slip', trade: true, blurb: 'Chequered flags and a tyre, for tyre shops and auto parts' },
  { id: 'filmstrip', name: 'Film strip', design: true, layout: 'a4', trade: true, blurb: 'A strip of photographs and a camera, for photographers' },
  { id: 'snapshot', name: 'Snapshot', design: true, layout: 'slip', trade: true, blurb: 'The bill on an instant photo, taped to a desk' },
  { id: 'viewfinder', name: 'Viewfinder', design: true, layout: 'a4', trade: true, blurb: 'Seen through the camera, for photographers and videographers' },
  { id: 'confetti', name: 'Confetti', design: true, layout: 'a4', trade: true, blurb: 'Confetti, balloons and streamers, for party planners' },
  { id: 'invitation', name: 'Invitation', design: true, layout: 'slip', trade: true, blurb: 'A gold-edged card with a wax seal, for wedding planners' },
  { id: 'marquee', name: 'Marquee', design: true, layout: 'slip', trade: true, blurb: 'A sign in lights on a stage, for event centres and MCs' },
  { id: 'balloons', name: 'Balloons', design: true, layout: 'slip', trade: true, blurb: 'A card carried by balloons, for birthdays and decorators' },
  { id: 'turntable', name: 'Turntable', design: true, layout: 'a4', trade: true, blurb: 'A record deck and equaliser, for DJs and sound hire' },
  { id: 'banquet', name: 'Banquet', design: true, layout: 'a4', trade: true, blurb: 'A draped hall and a dressed table, for decorators and rentals' },
  // For gadget sellers (gadgets.js), in the market's own words: "More tools!"
  { id: 'village', name: 'Gadget village', design: true, layout: 'a4', trade: true, blurb: 'A lit shop sign and phones on the counter, for phone and laptop shops' },
  { id: 'phonebox', name: 'Phone box', design: true, layout: 'slip', trade: true, blurb: 'The label of a sealed phone box, with a barcode' },
  { id: 'lockscreen', name: 'Lock screen', design: true, layout: 'slip', trade: true, blurb: 'The total as the clock, items as notifications' },
  { id: 'circuit', name: 'Circuit board', design: true, layout: 'a4', trade: true, blurb: 'Circuit traces and a chip, for phone and laptop repairers' },
  { id: 'powerbank', name: 'Power bank', design: true, layout: 'slip', trade: true, blurb: 'A battery that fills as the customer pays, for accessories' },
  { id: 'showroom', name: 'Showroom', design: true, layout: 'a4', trade: true, blurb: 'Phones, a laptop and earbuds on lit glass shelves' },
  {
    id: 'xmas-snow', name: 'Snowfall', season: 'christmas', blurb: 'Snow and holly in your brand colour',
    greeting: "Season's greetings & a happy new year",
  },
  {
    id: 'xmas-holly', name: 'Holly red', season: 'christmas', blurb: 'Christmas red and green, with candy-cane stripes',
    color: '#B3122E', greeting: 'Merry Christmas from all of us',
  },
  {
    id: 'xmas-sale', name: 'Christmas sale', season: 'christmas', blurb: 'Deep green and gold, for shops running a sale',
    color: '#0F5A3A', gold: true, greeting: 'Thanks for shopping our Christmas sale', ribbon: 'XMAS SALE',
  },
];

// When each season's templates are put forward (month-day, inclusive; may wrap over the new year).
export const SEASONS = {
  christmas: { name: 'Christmas', from: '12-01', to: '01-06' },
};

export const themeOf = (id) => THEMES.find((t) => t.id === (id || '')) || THEMES[0];

/** Whether a season is on at date (YYYY-MM-DD, default today). */
export function inSeason(season, date) {
  const s = SEASONS[season]; if (!s) return false;
  const md = (date || new Date().toISOString().slice(0, 10)).slice(5);
  return s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to;
}
export const seasonThemes = (season) => THEMES.filter((t) => t.season === season);
export const designThemes = () => THEMES.filter((t) => t.design);
// Whether a template can be drawn on this layout: designs have one, decorations fit both.
export const fitsLayout = (t, layout) => !t.design || t.layout === layout;

// ---------- drawings ----------
const GREEN = '#1E6B3A', BERRY = '#C8102E', GOLD = '#D4A017';

export function snowflake(size, color, opacity = 1) {
  const arm = '<line x1="0" y1="-9" x2="0" y2="9"/><path d="M0 -5.5 l-2.6 -2.6 M0 -5.5 l2.6 -2.6 M0 5.5 l-2.6 2.6 M0 5.5 l2.6 2.6"/>';
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="-10 -10 20 20" style="opacity:${opacity}"><g stroke="${color}" stroke-width="1.5" stroke-linecap="round" fill="none">${[0, 60, 120].map((a) => `<g transform="rotate(${a})">${arm}</g>`).join('')}</g></svg>`;
}

export function holly(size, { leaf = GREEN, berry = BERRY } = {}) {
  const l = 'M0 0 C5 -7 13 -10 24 -8 C21 -5 23 -3 26 -1 C22 1 21 4 22 7 C18 5 14 7 11 10 C10 6 7 5 3 6 C5 3 2 2 0 0 Z';
  return `<svg aria-hidden="true" width="${size}" height="${Math.round(size * 0.7)}" viewBox="-30 -16 60 42">
    <path d="${l}" fill="${leaf}" stroke="#FFF8EC" stroke-width="1.3" transform="rotate(-18)"/>
    <path d="${l}" fill="${leaf}" stroke="#FFF8EC" stroke-width="1.3" transform="scale(-1 1) rotate(-18)"/>
    <path d="M2 -1 C9 -4 15 -6 22 -6" stroke="#FFF8EC" stroke-opacity=".45" fill="none" transform="rotate(-18)"/>
    <path d="M2 -1 C9 -4 15 -6 22 -6" stroke="#FFF8EC" stroke-opacity=".45" fill="none" transform="scale(-1 1) rotate(-18)"/>
    <path d="M0 0 L0 -2" stroke="${leaf}"/>
    <circle cx="-4" cy="4" r="4.2" fill="${berry}"/><circle cx="4" cy="4" r="4.2" fill="${berry}"/><circle cx="0" cy="-1.5" r="4.2" fill="${berry}"/>
    <circle cx="-5.2" cy="2.8" r="1.2" fill="#fff" opacity=".7"/><circle cx="2.8" cy="2.8" r="1.2" fill="#fff" opacity=".7"/><circle cx="-1.2" cy="-2.7" r="1.2" fill="#fff" opacity=".7"/>
  </svg>`;
}

/** A lumpy layer of snow resting on the top edge of the paper. */
export function snowcap(width) {
  let p = 'M0 26 L0 12';
  let x = 0, up = true;
  const steps = [34, 52, 28, 46, 60, 30, 44, 38, 56, 32, 48, 40, 36, 58, 30, 42];
  for (let i = 0; x < width; i++) {
    const w = steps[i % steps.length], nx = Math.min(width, x + w);
    p += ` Q${x + w / 2} ${up ? 0 : 8} ${nx} ${up ? 10 : 13}`;
    x = nx; up = !up;
  }
  p += ` L${width} 26 Z`;
  return `<svg class="snowcap" aria-hidden="true" viewBox="0 0 ${width} 26" preserveAspectRatio="none"><path d="${p}" fill="#FFFFFF"/><path d="${p}" fill="none" stroke="#DCE8F0" stroke-width="1.2" transform="translate(0 4)" opacity=".8"/></svg>`;
}

// Big snowflakes scattered around the edge of a slip, as [left%, top%, size, opacity].
const SLIP_FLAKES = [[4.5, 3.5, 40, .8], [3.5, 30, 26, .7], [96, 22, 30, .75], [4, 58, 34, .75], [96, 52, 24, .7], [96, 80, 36, .75], [30, 97.5, 24, .7], [70, 98, 30, .7]];
// Kept to the middle of the band, between the business details (left) and the title (right).
const BAND_FLAKES = [[41, 22, 30, .75], [50, 58, 22, .7], [38, 72, 18, .6], [47, 12, 14, .6]];

/** Pieces of decoration for a document; empty strings for the plain look. */
export function decorations(theme, layout) {
  const none = { cls: '', bg: '', cap: '', corner: '', greet: '', band: '', ribbon: '' };
  if (!theme.season) return none;
  const flakeColor = theme.gold ? GOLD : '#FFFFFF';
  const scatter = (list) => list.map(([x, y, s, o]) => `<span class="flake" style="left:${x}%;top:${y}%">${snowflake(s, flakeColor, o)}</span>`).join('');
  const hollyOpts = theme.gold ? { leaf: GREEN, berry: GOLD } : {};
  return {
    cls: `tpl-xmas tpl-${theme.id}`,
    bg: layout === 'slip' ? `<div class="xmas-flakes" aria-hidden="true">${scatter(SLIP_FLAKES)}</div>` : '',
    band: layout === 'a4' ? `<div class="xmas-flakes" aria-hidden="true">${scatter(BAND_FLAKES)}</div>` : '',
    cap: layout === 'slip' ? snowcap(620) : '',
    corner: `<div class="xmas-holly" aria-hidden="true">${holly(layout === 'slip' ? 120 : 104, hollyOpts)}</div>`,
    greet: `<div class="xmas-greet">${snowflake(16, 'currentColor')}<span>${theme.greeting}</span>${snowflake(16, 'currentColor')}</div>`,
    ribbon: theme.ribbon ? `<div class="xmas-ribbon"><span>${theme.ribbon}</span></div>` : '',
  };
}
