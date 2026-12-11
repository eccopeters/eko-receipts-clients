// Trade designs: full designs made for a kind of business. Laundries and cleaners get soap
// bubbles and a washing line; food sellers get cooked food, snacks, pastries or a market
// stall; salons get mirrors, barber poles and beauty tools; fashion designers get a tape
// measure, an Ankara print and a dress form; mechanics get tools, tyres and a car;
// photographers get a camera, film and photographs; event and party planners get
// balloons, confetti, invitations, a stage, a record deck and a banquet table.
// Like the designs in designs.js, each draws the whole document in the business's
// colour, logo and fonts; themes.js lists them and templates.js hands documents to them.
import { esc } from './calc.js';
import { docStyle, logoHtml, mix, contrast } from './brand.js';
import { parts, sumsHtml, noteHtml, up } from './designs.js';
import {
  bubble, sparkle, bubbleField, clothesline, washer, hanger,
  pot, plate, drumstick, chili, tomato, onion, drink, burger, suya, puffpuff, samosa,
  cupcake, donut, croissant, loaf, cakeSlice,
  pineapple, banana, carrot, pepper, watermelon, fish, leaf,
} from './tradeart.js';
import {
  scissors, comb, hairdryer, handMirror, clippers, razor, poleStripes,
  lipstick, polish, brush, flower, sprig,
  tapeMeasure, spool, needle, pin, dressForm, swatch, hangerHook, ankaraPrint,
} from './styleart.js';
import {
  spanner, screwdriver, hammer, pliers, gear, tyre, car, oilCan, hazard, chequer, pegboard,
  camera, aperture, photo, peg,
} from './workart.js';
import {
  GOLD, FESTIVE, balloon, balloonBunch, confettiField, streamer, partyHat, waxSeal, flourish,
  microphone, bulbs, vinyl, toneArm, placeSetting, candle, wineGlass, swag,
} from './partyart.js';

const sentence = (s) => s.charAt(0) + s.slice(1).toLowerCase();
const qtyLine = (l) => (l.qty !== '' && l.q !== 1 ? `${l.qty} × ${l.rate}` : '');
// The total row and the lines around it, in the same order everywhere.
const totals = (p, cls) => `${sumsHtml(p.sums, cls + '-s')}<div class="${cls}-total"><span>${sentence(p.st.band)}</span><b>${p.total}</b></div>${sumsHtml(p.after, cls + '-s')}`;
const payRows = (p, cls) => p.pay.map(([k, v]) => `<div class="${cls}"><span>${k}</span><b>${v}</b></div>`).join('');
// The brand colour, or a readable dark version of it, for text on a light page.
const inkOf = (b) => (contrast(b.colors.brand, '#FFFFFF') >= 3 ? b.colors.brand : b.colors.burnt);
// A brand colour pale enough to be a page.
const pale = (hex, t = 0.88) => mix(hex, '#FFFFFF', t);

// =====================================================================
// Laundry day (slip): a laundry ticket under a washing line, soap
// bubbles drifting over a pale sky. For laundries and dry cleaners.
// =====================================================================
function laundry(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const sky = mix(brand, '#DDEEFB', 0.97), tint = mix(brand, '#5FA8E0', 0.75);
  const clothes = [brand, mix(brand, '#FFFFFF', 0.5), '#F4F7FA', mix(brand, '#000000', 0.2), mix(brand, '#7FB8E6', 0.55)];
  const items = p.lines.map((l) => `<li data-row>${hanger(30, mix(brand, '#FFFFFF', 0.35))}<span class="ld-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-laundry" style="${docStyle(b)};--sky:${sky};--ink:${inkOf(b)}">
    <svg class="ld-bubbles" width="760" height="1400" viewBox="0 0 760 1400" aria-hidden="true">${bubbleField(760, 1400, 26, tint, 11)}</svg>
    ${clothesline(760, clothes)}
    <div class="ld-ticket">
      <div class="ld-holes" aria-hidden="true"><i></i><i></i></div>
      <div class="ld-head">
        ${washer(86, brand)}
        <div class="ld-brand">${b.logo ? logoHtml(b, 42, { maxWidth: 230 }) : `<div class="ld-name">${p.name}</div>`}
          <div class="ld-kind">Laundry ${p.title.toLowerCase()}</div>${p.phone ? `<div class="ld-phone">${p.phone}</div>` : ''}</div>
      </div>
      <div class="ld-no"><span>Ticket no.</span><b>${p.number}</b></div>
      <div class="ld-meta">
        <div><span>Customer</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
        <div><span>${p.isInv ? 'Ready by' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On collection') : esc(d.method || 'Payment')}</b></div>
      </div>
      ${p.forLine ? `<div class="ld-for">${p.forLine}</div>` : ''}
      <ul class="ld-items">${items}</ul>
      <div class="ld-sums">${totals(p, 'ld')}</div>
      ${noteHtml(p, 'ld-note')}
      <div class="ld-foot">
        <div class="ld-pay"><div class="ld-k">${p.isInv ? 'Pay to' : 'Payment'}</div>${payRows(p, 'ld-pr')}</div>
        <div class="tr-stamp ld-stamp">${sparkle(16, 'currentColor')}<span>${p.st.word}</span>${sparkle(12, 'currentColor')}</div>
      </div>
      ${p.terms ? `<div class="ld-terms">${p.terms}</div>` : ''}
    </div>
    <div class="ld-thanks">Fresh, clean and folded with care · ${p.owner || p.name}</div>
  </div>`;
}

// =====================================================================
// Sparkle clean (A4): a brand-coloured wave of suds over a white page,
// with bubbles and sparkles. For cleaning services and car washes.
// =====================================================================
function sparkleClean(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand, on = b.colors.on;
  const tint = mix(brand, '#FFFFFF', 0.35);
  const rows = p.lines.map((l) => `<tr data-row><td>${String(l.n).padStart(2, '0')}</td><td class="sp-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  // Foam along the bottom of the wave: bubbles of a few sizes.
  const foam = [[40, 34], [92, 22], [150, 40], [212, 26], [270, 36], [330, 20], [396, 34], [462, 24], [520, 38], [586, 22], [646, 34], [710, 26], [760, 38]]
    .map(([x, s], i) => `<span style="left:${x - s / 2}px;top:${(i % 3) * 8 - s / 2}px">${bubble(s, tint)}</span>`).join('');
  return `<div class="doc dz dz-sparkle" style="${docStyle(b)};--ink:${inkOf(b)};--tint:${pale(brand, 0.9)}">
    <header class="sp-top">
      <div class="sp-glints" aria-hidden="true">${sparkle(34, '#FFFFFF')}${sparkle(18, '#FFFFFF')}${sparkle(24, '#FFFFFF')}</div>
      <div class="sp-row">
        <div><h1>${p.title}</h1><div class="sp-sub">${p.isInv ? 'For a job sparkling clean' : 'Thank you, all sparkling clean'}</div></div>
        <div class="sp-brand">${logoHtml(b, 46, { chip: !!b.logo, maxWidth: 230 })}${p.phone ? `<div>${p.phone}</div>` : ''}</div>
      </div>
      <svg class="sp-wave" width="794" height="60" viewBox="0 0 794 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H794 V26 C730 56 660 8 590 30 C520 52 450 12 380 32 C300 54 230 8 160 30 C100 48 50 20 0 34 Z" fill="${brand}"/></svg>
      <div class="sp-foam" aria-hidden="true">${foam}</div>
    </header>
    <section class="sp-info">
      <div class="sp-card"><span>${p.isInv ? 'Billed to' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div class="sp-card"><span>No.</span><b>${p.number}</b><small>${p.date}${p.isInv && p.due ? ` · due ${p.due}` : ''}</small></div>
    </section>
    <table class="sp-items">
      <thead><tr><th>#</th><th class="sp-d">Service</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="sp-sums">${totals(p, 'sp')}</div>
    ${noteHtml(p, 'sp-note')}
    <div class="sp-bottom">
      <div class="sp-pay"><div class="sp-k">${p.isInv ? 'How to pay' : 'Payment received'}</div>${payRows(p, 'sp-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="sp-sign"><div class="tr-stamp sp-stamp"><span>${p.st.word}</span></div><div class="sp-hand">${p.owner || p.name}</div><div class="sp-role">${p.owner ? p.name : 'Authorised'}</div></div>
    </div>
    <svg class="sp-rise" width="220" height="300" viewBox="0 0 220 300" aria-hidden="true">${bubbleField(220, 300, 9, tint, 5)}</svg>
    <div class="sp-glint2" aria-hidden="true">${sparkle(26, brand)}${sparkle(14, tint)}</div>
  </div>`;
}

// =====================================================================
// Kitchen (A4): an enamel pot of jollof in the brand colour, a plate of
// food and a menu-style bill on cream, between gingham bands.
// For restaurants, caterers and food vendors.
// =====================================================================
function kitchen(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="kt-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? ` <small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-kitchen" style="${docStyle(b)};--ink:${inkOf(b)};--check:${mix(brand, '#FFFFFF', 0.25)}">
    <div class="kt-gingham" aria-hidden="true"></div>
    <header class="kt-top">
      <div class="kt-head">
        ${b.logo ? logoHtml(b, 48, { maxWidth: 240 }) : `<div class="kt-name">${p.name}</div>`}
        <h1>${p.title}</h1>
        <div class="kt-hand">${p.isInv ? 'Freshly cooked, ready to enjoy' : 'Thank you for eating with us!'}</div>
      </div>
      <div class="kt-pot">${pot(230, brand)}<div class="kt-veg" aria-hidden="true"><span>${tomato(44)}</span><span>${onion(38)}</span></div></div>
    </header>
    <section class="kt-meta">
      <div><span>${p.isInv ? 'For' : 'Served to'}</span><b>${p.client || '&nbsp;'}</b></div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    ${p.forLine ? `<div class="kt-for">${p.forLine}</div>` : ''}
    <div class="kt-menu">
      <div class="kt-mh"><span>${chili(26)}</span>On the order<span>${chili(26)}</span></div>
      <ul>${rows}</ul>
      <div class="kt-sums">${totals(p, 'kt')}</div>
    </div>
    ${noteHtml(p, 'kt-note')}
    <div class="kt-bottom">
      <div class="kt-plate">${plate(250)}</div>
      <div class="kt-pay"><div class="kt-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'kt-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="kt-sign"><div class="tr-stamp kt-stamp"><span>${p.st.word}</span></div><div class="kt-sig">${p.owner || p.name}</div></div>
    </div>
    <div class="kt-gingham kt-g2" aria-hidden="true"></div>
  </div>`;
}

// =====================================================================
// Takeaway (slip): a kraft paper food bag with a folded top, the order
// written on it and a round brand sticker. Snacks all around.
// For small chops, fast food and street food sellers.
// =====================================================================
function takeaway(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const snacks = [burger(64), drink(58, brand), suya(62), puffpuff(58), samosa(56), chili(46), drumstick(56), burger(54), drink(52, brand), puffpuff(50)];
  const around = snacks.map((s, i) => `<span class="ta-snack ta-s${i}">${s}</span>`).join('');
  const rows = p.lines.map((l) => `<li data-row><b class="ta-q">${l.qty === '' ? '' : l.qty + '×'}</b><span class="ta-desc">${l.desc || '&nbsp;'}</span><span class="ta-amt">${l.amount}</span></li>`).join('');
  return `<div class="doc dz dz-takeaway" style="${docStyle(b)};--ink:${inkOf(b)};--bg:${mix(brand, '#FFFFFF', 0.8)}">
    ${around}
    <div class="ta-bag">
      <div class="ta-fold" aria-hidden="true"></div>
      <div class="ta-sticker"><div class="ta-sin">${b.logo ? logoHtml(b, 40, { chip: true, maxWidth: 150 }) : `<b>${p.name}</b>`}<small>${p.isInv ? 'Order bill' : 'Thanks for your order!'}</small></div></div>
      <div class="ta-title">${up(p.title)} · No. ${p.number}</div>
      <div class="ta-meta"><span>${p.isInv ? 'For' : 'Order for'}: <b class="ta-hand">${p.client || '&nbsp;'}</b></span><span>${p.date}</span></div>
      ${p.forLine ? `<div class="ta-for">${p.forLine}</div>` : ''}
      <ul class="ta-items">${rows}</ul>
      <div class="ta-sums">${totals(p, 'ta')}</div>
      ${noteHtml(p, 'ta-note')}
      <div class="ta-foot">
        <div class="ta-pay">${payRows(p, 'ta-pr')}${p.isInv && p.due ? `<div class="ta-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp ta-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="ta-terms">${p.terms}</div>` : ''}
      <div class="ta-enjoy">Enjoy your meal!${p.phone ? ` · Order again: ${p.phone}` : ''}</div>
    </div>
  </div>`;
}

// =====================================================================
// Bakery (slip): a cake-box card with scalloped edges on a dotted
// pastel page, pastries along the top and a ribbon for the total.
// For bakers, cake makers and pastry shops.
// =====================================================================
function bakery(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const treats = [croissant(96), cupcake(90, brand), cakeSlice(92, brand), donut(84, brand), loaf(96)].map((s) => `<span>${s}</span>`).join('');
  const rows = p.lines.map((l) => `<li data-row><span class="bk2-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-bakery" style="${docStyle(b)};--ink:${inkOf(b)};--pastel:${pale(brand, 0.84)};--dot:${pale(brand, 0.65)}">
    <div class="bk2-card">
      <div class="bk2-treats">${treats}</div>
      <div class="bk2-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 230 }) : `<div class="bk2-name">${p.name}</div>`}</div>
      <h1 class="bk2-title">${p.title}</h1>
      <div class="bk2-hand">${p.isInv ? 'Baked with love, just for you' : 'Thank you for your sweet order!'}</div>
      <div class="bk2-meta">
        <div><span>${p.isInv ? 'For' : 'From'}</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
        ${p.isInv ? `<div><span>Due</span><b>${p.due || 'On receipt'}</b></div>` : `<div><span>Paid by</span><b>${esc(d.method || 'Payment')}</b></div>`}
      </div>
      ${p.forLine ? `<div class="bk2-for">${p.forLine}</div>` : ''}
      <ul class="bk2-items">${rows}</ul>
      <div class="bk2-sums">${totals(p, 'bk2')}</div>
      ${noteHtml(p, 'bk2-note')}
      <div class="bk2-foot">
        <div class="bk2-pay">${payRows(p, 'bk2-pr')}</div>
        <div class="tr-stamp bk2-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="bk2-terms">${p.terms}</div>` : ''}
      <div class="bk2-sig">${p.owner || p.name}</div>
    </div>
  </div>`;
}

// =====================================================================
// Market stall (A4): a striped awning in the brand colour over a row
// of fresh produce, and the order chalked on a board.
// For grocers, market traders, fruit and provisions sellers.
// =====================================================================
function market(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const produce = [tomato(70), pepper(66, '#D7261E'), onion(64), pineapple(96), banana(78), carrot(72), pepper(62, '#F2B21E'), watermelon(84), fish(86), leaf(62), tomato(58), pepper(60, '#4E9A3A')]
    .map((s) => `<span>${s}</span>`).join('');
  const rows = p.lines.map((l) => `<li data-row><span class="mk-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
  const stripe = contrast(brand, '#FFFFFF') < 1.25 ? mix(brand, '#000000', 0.25) : brand; // a white brand still shows stripes
  return `<div class="doc dz dz-market" style="${docStyle(b)};--ink:${inkOf(b)};--stripe:${stripe}">
    <div class="mk-awning" aria-hidden="true"></div>
    <header class="mk-top">
      <div class="mk-sign">${b.logo ? logoHtml(b, 50, { chip: true, maxWidth: 260 }) : `<div class="mk-name">${p.name}</div>`}<div class="mk-tag">${p.isInv ? 'Fresh from the market' : 'Thank you for buying fresh!'}</div></div>
      <div class="mk-right"><h1>${p.title}</h1><div>No. ${p.number}</div><div>${p.date}</div></div>
    </header>
    <div class="mk-produce" aria-hidden="true">${produce}</div>
    <div class="mk-counter" aria-hidden="true"></div>
    <section class="mk-meta">
      <div><span>${p.isInv ? 'Sold to' : 'Bought by'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    <div class="mk-board">
      <div class="mk-bh">Today's order</div>
      <ul>${rows}</ul>
      <div class="mk-sums">${totals(p, 'mk')}</div>
    </div>
    ${noteHtml(p, 'mk-note')}
    <div class="mk-bottom">
      <div class="mk-pay"><div class="mk-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'mk-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="mk-sign2"><div class="tr-stamp mk-stamp"><span>${p.st.word}</span></div><div class="mk-sig">${p.owner || p.name}</div>${p.phone ? `<div class="mk-phone">${p.phone}</div>` : ''}</div>
    </div>
  </div>`;
}

// =====================================================================
// Salon (A4): a big round mirror in the brand colour, the stylist's
// tools beneath it and the services listed like a price board.
// For hair salons and stylists.
// =====================================================================
function salon(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const blush = mix(brand, '#FFF1EC', 0.9);
  const rows = p.lines.map((l) => `<li data-row><span class="sl-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-salon" style="${docStyle(b)};--ink:${inkOf(b)};--blush:${blush};--soft:${pale(brand, 0.75)}">
    <svg class="sl-waves" width="794" height="1123" viewBox="0 0 794 1123" aria-hidden="true" fill="none" stroke="${pale(brand, 0.6)}" stroke-width="2.5">
      <path d="M-20 980 C120 900 200 1060 360 990 S600 900 820 1000"/><path d="M-20 1010 C120 930 200 1090 360 1020 S600 930 820 1030"/><path d="M-20 1040 C120 960 200 1120 360 1050 S600 960 820 1060"/>
    </svg>
    <header class="sl-top">
      <div class="sl-head">
        ${b.logo ? logoHtml(b, 50, { maxWidth: 240 }) : `<div class="sl-name">${p.name}</div>`}
        <h1>${p.title}</h1>
        <div class="sl-hand">${p.isInv ? 'Your style, our craft' : 'Thank you for letting us style you'}</div>
      </div>
      <div class="sl-mirror"><div class="sl-glass"><span>${p.isInv ? 'Booked for' : 'Styled for'}</span><b>${p.client || '&nbsp;'}</b></div></div>
    </header>
    <div class="sl-tools" aria-hidden="true">${scissors(70, brand)}${comb(90, mix(brand, '#000000', 0.15))}${hairdryer(84, brand)}${handMirror(70, brand)}</div>
    <section class="sl-meta">
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
      ${p.phone ? `<div><span>Bookings</span><b>${p.phone}</b></div>` : ''}
    </section>
    ${p.forLine ? `<div class="sl-for">${p.forLine}</div>` : ''}
    <div class="sl-board">
      <div class="sl-bh">Services</div>
      <ul>${rows}</ul>
      <div class="sl-sums">${totals(p, 'sl')}</div>
    </div>
    ${noteHtml(p, 'sl-note')}
    <div class="sl-bottom">
      <div class="sl-pay"><div class="sl-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'sl-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="sl-sign"><div class="tr-stamp sl-stamp"><span>${p.st.word}</span></div><div class="sl-sig">${p.owner || p.name}</div>${p.role ? `<div class="sl-role">${p.role}</div>` : ''}</div>
    </div>
  </div>`;
}

// =====================================================================
// Barber shop (slip): a ticket between two barber-pole stripes in the
// brand colour, clippers, a razor and a comb at the top.
// For barbers.
// =====================================================================
function barber(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="bb-desc">${up(l.desc || '&nbsp;')}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-barber" style="${docStyle(b)};--ink:${inkOf(b)};--pole:${poleStripes(brand)}">
    <div class="bb-pole bb-l" aria-hidden="true"></div><div class="bb-pole bb-r" aria-hidden="true"></div>
    <div class="bb-card">
      <div class="bb-kit" aria-hidden="true">${razor(110, brand)}${clippers(96, brand)}${comb(110, '#2A2326')}</div>
      <div class="bb-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 240 }) : `<div class="bb-name">${up(p.name)}</div>`}</div>
      <div class="bb-est">— Barber shop —</div>
      <h1 class="bb-title">${up(p.title)}</h1>
      <div class="bb-meta">
        <div><span>Client</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="bb-for">${p.forLine}</div>` : ''}
      <ul class="bb-items">${rows}</ul>
      <div class="bb-sums">${totals(p, 'bb')}</div>
      ${noteHtml(p, 'bb-note')}
      <div class="bb-foot">
        <div class="bb-pay">${payRows(p, 'bb-pr')}${p.isInv && p.due ? `<div class="bb-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp bb-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="bb-terms">${p.terms}</div>` : ''}
      <div class="bb-hand">${p.isInv ? 'See you in the chair' : 'Looking sharp! See you next time'}</div>
    </div>
  </div>`;
}

// =====================================================================
// Glow (slip): an arch-topped card over a soft brand gradient, with
// lipstick, polish, a brush and flowers. For beauty, nails, make-up
// and spas.
// =====================================================================
function glow(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="gw-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-glow" style="${docStyle(b)};--ink:${inkOf(b)};--g1:${pale(brand, 0.55)};--g2:${mix(brand, '#FFE7D6', 0.85)};--soft:${pale(brand, 0.85)}">
    <div class="gw-spark" aria-hidden="true">${sparkle(30, '#FFFFFF')}${sparkle(18, '#FFFFFF')}${sparkle(24, '#FFFFFF')}${sparkle(16, '#FFFFFF')}</div>
    <div class="gw-arch">
      <div class="gw-kit" aria-hidden="true">${sprig(70)}${lipstick(84, brand)}${flower(54, pale(brand, 0.4))}${polish(80, brand)}${brush(84, brand)}${sprig(64)}</div>
      <div class="gw-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 230 }) : `<div class="gw-name">${p.name}</div>`}</div>
      <h1 class="gw-title">${p.title}</h1>
      <div class="gw-hand">${p.isInv ? 'Your glow-up is booked' : 'You look amazing!'}</div>
      <div class="gw-meta">
        <div><span>For</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="gw-for">${p.forLine}</div>` : ''}
      <ul class="gw-items">${rows}</ul>
      <div class="gw-sums">${totals(p, 'gw')}</div>
      ${noteHtml(p, 'gw-note')}
      <div class="gw-foot">
        <div class="gw-pay">${payRows(p, 'gw-pr')}${p.isInv && p.due ? `<div class="gw-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp gw-stamp">${sparkle(14, 'currentColor')}<span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="gw-terms">${p.terms}</div>` : ''}
      <div class="gw-sig">${p.owner || p.name}</div>
    </div>
  </div>`;
}

// =====================================================================
// Tailor (A4): sewing-pattern paper with a tape measure across the top,
// cutting lines, a reel of brand thread, a needle and pins.
// For tailors and dressmakers.
// =====================================================================
function tailor(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const tape = contrast(brand, '#1E1A16') >= 4.5 ? brand : '#F2C94C'; // the numbers must read on the tape
  const rows = p.lines.map((l) => `<tr data-row><td class="tl2-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-tailor" style="${docStyle(b)};--ink:${inkOf(b)}">
    <div class="tl2-tape">${tapeMeasure(794, tape)}</div>
    <svg class="tl2-piece" width="300" height="360" viewBox="0 0 300 360" aria-hidden="true" fill="none" stroke="${pale(brand, 0.45)}" stroke-width="2.5" stroke-dasharray="10 6">
      <path d="M60 20 C100 40 200 40 240 20 L280 90 C250 110 240 130 244 160 L260 340 H40 L56 160 C60 130 50 110 20 90 Z"/><path d="M150 60 V320" stroke-dasharray="3 6"/><path d="M130 300 L150 320 L170 300" stroke-dasharray="none"/>
    </svg>
    <header class="tl2-top">
      <div class="tl2-head">
        ${b.logo ? logoHtml(b, 50, { maxWidth: 260 }) : `<div class="tl2-name">${p.name}</div>`}
        <h1>${p.title}</h1>
        <div class="tl2-hand">${p.isInv ? 'Cut to measure, sewn with care' : 'Thank you, wear it well!'}</div>
      </div>
      <div class="tl2-kit" aria-hidden="true">${spool(86, brand)}${needle(70, brand)}${scissors(96, brand)}</div>
    </header>
    <div class="tl2-cut" aria-hidden="true">${scissors(26, '#5A5150')}<i></i></div>
    <section class="tl2-meta">
      <div><span>${p.isInv ? 'Made for' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>Order no.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Ready' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On fitting') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="tl2-items">
      <thead><tr><th class="tl2-d">Garment &amp; work</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tl2-sums">${totals(p, 'tl2')}</div>
    ${noteHtml(p, 'tl2-note')}
    <div class="tl2-bottom">
      <div class="tl2-pay"><div class="tl2-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'tl2-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="tl2-pins" aria-hidden="true">${pin(40, brand)}${pin(34, '#3B82C4')}${pin(38, '#F2B21E')}</div>
      <div class="tl2-sign"><div class="tr-stamp tl2-stamp"><span>${p.st.word}</span></div><div class="tl2-sig">${p.owner || p.name}</div></div>
    </div>
  </div>`;
}

// =====================================================================
// Ankara (slip): a garment hang tag on a hanger, over an Ankara-style
// wax print in the brand colour, gold and cream.
// For fashion designers, boutiques and fabric sellers.
// =====================================================================
function ankara(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="ak-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-ankara" style="${docStyle(b)};--ink:${inkOf(b)};--ak-print:${ankaraPrint(brand)}">
    <div class="ak-hook">${hangerHook(220, '#2A2326')}</div>
    <div class="ak-string" aria-hidden="true"></div>
    <div class="ak-tag">
      <div class="ak-hole" aria-hidden="true"></div>
      <div class="ak-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 230 }) : `<div class="ak-name">${p.name}</div>`}</div>
      <div class="ak-made">${p.isInv ? 'Made to order' : 'Made with love'}</div>
      <h1 class="ak-title">${p.title}</h1>
      <div class="ak-band" aria-hidden="true"></div>
      <div class="ak-meta">
        <div><span>${p.isInv ? 'For' : 'From'}</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="ak-for">${p.forLine}</div>` : ''}
      <ul class="ak-items">${rows}</ul>
      <div class="ak-sums">${totals(p, 'ak')}</div>
      ${noteHtml(p, 'ak-note')}
      <div class="ak-foot">
        <div class="ak-pay">${payRows(p, 'ak-pr')}${p.isInv && p.due ? `<div class="ak-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp ak-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="ak-terms">${p.terms}</div>` : ''}
      <div class="ak-sig">${p.owner || p.name}</div>
    </div>
  </div>`;
}

// =====================================================================
// Atelier (A4): a fashion house's page. A tall brand panel holds a
// dress form and pinned fabric swatches; the bill sits on cream with
// fine rules. For fashion designers and bridal and couture houses.
// =====================================================================
function atelier(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand, on = b.colors.on;
  const line = on === '#FFFFFF' || contrast(on, '#000000') > 10 ? '#FFFFFF' : '#1E1A16';
  const rows = p.lines.map((l, i) => `<tr data-row><td>${String(i + 1).padStart(2, '0')}</td><td class="at-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-atelier" style="${docStyle(b)};--ink:${inkOf(b)}">
    <aside class="at-panel">
      <div class="at-mark">${b.logo ? logoHtml(b, 40, { chip: true, maxWidth: 170 }) : `<div class="at-pname">${p.name}</div>`}</div>
      <div class="at-form">${dressForm(250, mix(brand, line === '#FFFFFF' ? '#FFFFFF' : '#000000', 0.25), '#1E1A16')}</div>
      <div class="at-swatches" aria-hidden="true">
        <span>${swatch(66, 50, '#F2B21E', 'dots', mix(brand, '#000000', 0.3))}</span>
        <span>${swatch(66, 50, '#FFFFFF', 'stripe', brand)}</span>
        <span>${swatch(66, 50, mix(brand, '#000000', 0.35), 'plain')}</span>
      </div>
      <div class="at-vert">Atelier · ${p.name}</div>
    </aside>
    <main class="at-main">
      <div class="at-k">${p.isInv ? 'Invoice' : 'Receipt'} · No. ${p.number}</div>
      <h1>${p.isInv ? 'Invoice' : 'Receipt'}</h1>
      <div class="at-hand">${p.isInv ? 'Designed and made for you' : 'Thank you for wearing our work'}</div>
      <div class="at-rule"></div>
      <section class="at-meta">
        <div><span>Client</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
        <div><span>Date</span><b>${p.date}</b></div>
        <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
      </section>
      <table class="at-items">
        <thead><tr><th>No.</th><th class="at-d">Piece</th><th>Qty</th><th>Amount</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="at-sums">${totals(p, 'at')}</div>
      ${noteHtml(p, 'at-note')}
      <div class="at-bottom">
        <div class="at-pay"><div class="at-k2">${p.isInv ? 'Payment details' : 'Payment'}</div>${payRows(p, 'at-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
        <div class="at-sign"><div class="tr-stamp at-stamp"><span>${p.st.word}</span></div><div class="at-sig">${p.owner || p.name}</div>${p.role ? `<div class="at-role">${p.role}</div>` : ''}${p.phone ? `<div class="at-role">${p.phone}</div>` : ''}</div>
      </div>
    </main>
  </div>`;
}

// =====================================================================
// Garage (A4): a mechanic's job card. Hazard stripes top and bottom, a
// riveted steel plate with the car in the brand colour, and a ticked
// list of parts and labour. For mechanics and auto workshops.
// =====================================================================
function garage(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const stripe = contrast(brand, '#1B1D21') >= 3 ? brand : '#F2C94C'; // stripes must show on black
  const rows = p.lines.map((l) => `<tr data-row><td class="gr-chk"><i></i></td><td class="gr-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-garage" style="${docStyle(b)};--ink:${inkOf(b)};--hz:${hazard(stripe)}">
    <div class="gr-hz" aria-hidden="true"></div>
    <header class="gr-plate">
      <i class="gr-rv"></i><i class="gr-rv"></i><i class="gr-rv"></i><i class="gr-rv"></i>
      <div class="gr-head">
        <div class="gr-brand">${b.logo ? logoHtml(b, 44, { chip: true, maxWidth: 240 }) : `<div class="gr-name">${up(p.name)}</div>`}</div>
        <h1>${up(p.title)}</h1>
        <div class="gr-hand">${p.isInv ? 'Fixed right, first time' : 'Thank you. Drive safe!'}</div>
      </div>
      <div class="gr-car">${car(300, brand)}</div>
    </header>
    <div class="gr-tools" aria-hidden="true">${spanner(170, '#C9CED6')}${screwdriver(150, brand)}${oilCan(66, brand)}</div>
    <section class="gr-meta">
      <div><span>Customer</span><b>${p.client || '&nbsp;'}</b></div>
      <div><span>Job no.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On collection') : esc(d.method || 'Payment')}</b></div>
    </section>
    ${p.forLine ? `<div class="gr-for"><span>Job</span>${p.forLine}</div>` : ''}
    <table class="gr-items">
      <thead><tr><th class="gr-chk">Done</th><th class="gr-d">Parts &amp; labour</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="gr-sums">${totals(p, 'gr')}</div>
    ${noteHtml(p, 'gr-note')}
    <div class="gr-bottom">
      <div class="gr-pay"><div class="gr-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'gr-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="gr-sign"><div class="tr-stamp gr-stamp"><span>${p.st.word}</span></div><div class="gr-sig">${p.owner || p.name}</div>${p.role ? `<div class="gr-role">${p.role}</div>` : ''}${p.phone ? `<div class="gr-role">${p.phone}</div>` : ''}</div>
    </div>
    <div class="gr-hz gr-hz-b" aria-hidden="true"></div>
  </div>`;
}

// =====================================================================
// Toolbox (slip): a work sheet on a clipboard in the brand colour, in
// front of a workshop pegboard with a hammer, spanner, pliers and
// screwdriver hanging up. For mechanics, fitters and repairers.
// =====================================================================
function toolbox(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="tbx-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-toolbox" style="${docStyle(b)};--ink:${inkOf(b)};--board:${pegboard()}">
    <div class="tbx-rack" aria-hidden="true">
      <span class="tbx-t1">${hammer(120, brand)}</span>
      <span class="tbx-t2">${spanner(150, '#C9CED6')}</span>
      <span class="tbx-t3">${pliers(110, brand)}</span>
      <span class="tbx-t4">${screwdriver(140, brand)}</span>
    </div>
    <div class="tbx-clipboard">
      <div class="tbx-clip" aria-hidden="true"><i></i></div>
      <div class="tbx-paper">
        <div class="tbx-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 240 }) : `<div class="tbx-name">${p.name}</div>`}</div>
        <div class="tbx-est">Repairs · Servicing · Parts</div>
        <h1 class="tbx-title">${up(p.title)}</h1>
        <div class="tbx-meta">
          <div><span>Customer</span><b>${p.client || '&nbsp;'}</b></div>
          <div><span>No.</span><b>${p.number}</b></div>
          <div><span>Date</span><b>${p.date}</b></div>
        </div>
        ${p.forLine ? `<div class="tbx-for">${p.forLine}</div>` : ''}
        <ul class="tbx-items">${rows}</ul>
        <div class="tbx-sums">${totals(p, 'tbx')}</div>
        ${noteHtml(p, 'tbx-note')}
        <div class="tbx-foot">
          <div class="tbx-pay">${payRows(p, 'tbx-pr')}${p.isInv && p.due ? `<div class="tbx-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
          <div class="tr-stamp tbx-stamp"><span>${p.st.word}</span></div>
        </div>
        ${p.terms ? `<div class="tbx-terms">${p.terms}</div>` : ''}
        <div class="tbx-hand">${p.isInv ? 'Job done right' : 'Thanks! Back on the road'}</div>
        <div class="tbx-sig">${p.owner || p.name}</div>
      </div>
    </div>
  </div>`;
}

// =====================================================================
// Pit stop (slip): a race-day card on asphalt, between chequered flags,
// with a tyre on a brand-coloured rim and turning gears.
// For tyre shops, vulcanizers, auto parts and car service.
// =====================================================================
function pitstop(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="ps-desc">${up(l.desc || '&nbsp;')}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-pitstop" style="${docStyle(b)};--ink:${inkOf(b)};--chq:${chequer(11)}">
    <div class="ps-road" aria-hidden="true"></div>
    <div class="ps-card">
      <div class="ps-flag" aria-hidden="true"></div>
      <div class="ps-tyre" aria-hidden="true">${tyre(170, brand)}</div>
      <div class="ps-gears" aria-hidden="true">${gear(70, brand)}${gear(44, '#C9CED6', 8)}</div>
      <div class="ps-body">
        <div class="ps-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 230 }) : `<div class="ps-name">${up(p.name)}</div>`}</div>
        <div class="ps-est">Tyres · Parts · Service</div>
        <h1 class="ps-title">${up(p.title)}</h1>
        <div class="ps-meta">
          <div><span>Driver</span><b>${p.client || '&nbsp;'}</b></div>
          <div><span>No.</span><b>${p.number}</b></div>
          <div><span>Date</span><b>${p.date}</b></div>
        </div>
        ${p.forLine ? `<div class="ps-for">${p.forLine}</div>` : ''}
        <ul class="ps-items">${rows}</ul>
        <div class="ps-sums">${totals(p, 'ps')}</div>
        ${noteHtml(p, 'ps-note')}
        <div class="ps-foot">
          <div class="ps-pay">${payRows(p, 'ps-pr')}${p.isInv && p.due ? `<div class="ps-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
          <div class="tr-stamp ps-stamp"><span>${p.st.word}</span></div>
        </div>
        ${p.terms ? `<div class="ps-terms">${p.terms}</div>` : ''}
        <div class="ps-hand">${p.isInv ? 'Back on the road in no time' : 'Thanks for stopping by. Drive safe!'}</div>
      </div>
      <div class="ps-flag" aria-hidden="true"></div>
    </div>
  </div>`;
}

// =====================================================================
// Film strip (A4): a strip of negatives runs across the top, each
// frame a photograph lit in the brand colour; a camera by the title.
// For photographers and studios.
// =====================================================================
function filmstrip(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const frames = ['hills', 'portrait', 'sea', 'city', 'portrait'].map((k, i) => `<div class="fs-frame">${photo(132, 92, brand, k)}<span>${i + 12}${i % 2 ? 'A' : ''}</span></div>`).join('');
  const rows = p.lines.map((l) => `<tr data-row><td class="fs-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-filmstrip" style="${docStyle(b)};--ink:${inkOf(b)}">
    <div class="fs-strip" aria-hidden="true"><div class="fs-frames">${frames}</div></div>
    <header class="fs-top">
      <div class="fs-cam" aria-hidden="true">${camera(150, brand)}</div>
      <div class="fs-head">
        ${b.logo ? logoHtml(b, 48, { maxWidth: 260 }) : `<div class="fs-name">${p.name}</div>`}
        <h1>${p.title}</h1>
        <div class="fs-hand">${p.isInv ? 'Every moment, beautifully kept' : 'Thank you for letting us tell your story'}</div>
      </div>
    </header>
    <section class="fs-meta">
      <div><span>${p.isInv ? 'Client' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="fs-items">
      <thead><tr><th class="fs-d">Shoot &amp; prints</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="fs-sums">${totals(p, 'fs')}</div>
    ${noteHtml(p, 'fs-note')}
    <div class="fs-bottom">
      <div class="fs-pay"><div class="fs-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'fs-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="fs-sign"><div class="tr-stamp fs-stamp"><span>${p.st.word}</span></div><div class="fs-sig">${p.owner || p.name}</div>${p.role ? `<div class="fs-role">${p.role}</div>` : ''}${p.phone ? `<div class="fs-role">${p.phone}</div>` : ''}</div>
    </div>
  </div>`;
}

// =====================================================================
// Snapshot (slip): the bill written on a big instant photo, taped down
// on a desk among other prints. For photographers, events and
// portrait studios.
// =====================================================================
function snapshot(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="sn-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-snapshot" style="${docStyle(b)};--ink:${inkOf(b)};--desk:${mix(brand, '#EFE6D8', 0.82)}">
    <div class="sn-scatter" aria-hidden="true">
      <div class="sn-mini sn-m1">${photo(110, 96, brand, 'sea')}</div>
      <div class="sn-mini sn-m2">${photo(110, 96, brand, 'city')}</div>
      <div class="sn-mini sn-m3">${photo(110, 96, brand, 'hills')}</div>
    </div>
    <div class="sn-print">
      <i class="sn-tape sn-tl" aria-hidden="true"></i><i class="sn-tape sn-tr" aria-hidden="true"></i>
      <div class="sn-photo" aria-hidden="true">${photo(504, 280, brand, 'portrait')}</div>
      <div class="sn-cap">${p.isInv ? 'Smile! Your shoot is booked' : 'Thanks for the shoot!'}</div>
      <div class="sn-row">
        <div class="sn-brand">${b.logo ? logoHtml(b, 42, { maxWidth: 220 }) : `<div class="sn-name">${p.name}</div>`}</div>
        <h1 class="sn-title">${p.title}</h1>
      </div>
      <div class="sn-meta">
        <div><span>For</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="sn-for">${p.forLine}</div>` : ''}
      <ul class="sn-items">${rows}</ul>
      <div class="sn-sums">${totals(p, 'sn')}</div>
      ${noteHtml(p, 'sn-note')}
      <div class="sn-foot">
        <div class="sn-pay">${payRows(p, 'sn-pr')}${p.isInv && p.due ? `<div class="sn-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp sn-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="sn-terms">${p.terms}</div>` : ''}
      <div class="sn-sig">${p.owner || p.name}</div>
    </div>
  </div>`;
}

// =====================================================================
// Viewfinder (A4): the page seen through a camera. Corner brackets, a
// read-out bar along the top, a focus box on the client, an aperture
// behind the title and an exposure scale at the foot.
// For photographers and videographers.
// =====================================================================
function viewfinder(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l, i) => `<tr data-row><td>${String(i + 1).padStart(2, '0')}</td><td class="vf-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  const ticks = ['−2', '', '', '−1', '', '', '0', '', '', '+1', '', '', '+2'].map((t) => `<i${t === '0' ? ' class="vf-zero"' : ''}>${t ? `<em>${t}</em>` : ''}</i>`).join('');
  return `<div class="doc dz dz-viewfinder" style="${docStyle(b)};--ink:${inkOf(b)}">
    <div class="vf-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="vf-ap" aria-hidden="true">${aperture(380, pale(brand, 0.8))}</div>
    <div class="vf-hud" aria-hidden="true">
      <span class="vf-rec"><i></i>${p.isInv ? 'Ready' : 'Saved'}</span>
      <span>ISO 200</span><span>f/2.8</span><span>1/250</span>
      <span class="vf-bat"><i></i></span>
    </div>
    <header class="vf-top">
      ${b.logo ? logoHtml(b, 50, { maxWidth: 260 }) : `<div class="vf-name">${p.name}</div>`}
      <h1>${p.title}</h1>
      <div class="vf-hand">${p.isInv ? 'Framed, focused and yours' : 'Thank you. That\'s a wrap!'}</div>
    </header>
    <section class="vf-meta">
      <div class="vf-focus"><span>${p.isInv ? 'Client' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="vf-items">
      <thead><tr><th>No.</th><th class="vf-d">Shoot</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="vf-sums">${totals(p, 'vf')}</div>
    ${noteHtml(p, 'vf-note')}
    <div class="vf-bottom">
      <div class="vf-pay"><div class="vf-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'vf-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="vf-sign"><div class="tr-stamp vf-stamp"><span>${p.st.word}</span></div><div class="vf-sig">${p.owner || p.name}</div>${p.role ? `<div class="vf-role">${p.role}</div>` : ''}${p.phone ? `<div class="vf-role">${p.phone}</div>` : ''}</div>
    </div>
    <div class="vf-scale" aria-hidden="true">${ticks}</div>
  </div>`;
}

// =====================================================================
// Confetti (A4): a celebration page. Confetti rains across the top, a
// bunch of balloons and a party hat by the title, streamers falling at
// the foot. For party planners and celebrations.
// =====================================================================
function confetti(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const cols = [brand, ...FESTIVE];
  const rows = p.lines.map((l, i) => `<li data-row><i style="background:${cols[i % cols.length]}"></i><span class="cf-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-confetti" style="${docStyle(b)};--ink:${inkOf(b)};--soft:${pale(brand, 0.9)}">
    <div class="cf-rain" aria-hidden="true">${confettiField(794, 300, cols, 90, 11)}</div>
    <div class="cf-balloons" aria-hidden="true">${balloonBunch(250, [brand, FESTIVE[0], FESTIVE[1], FESTIVE[2]])}</div>
    <header class="cf-top">
      ${b.logo ? logoHtml(b, 50, { maxWidth: 260 }) : `<div class="cf-name">${p.name}</div>`}
      <div class="cf-hatrow"><h1>${p.title}</h1><span class="cf-hat" aria-hidden="true">${partyHat(70, brand)}</span></div>
      <div class="cf-hand">${p.isInv ? 'Let\'s get this party started!' : 'Thank you for celebrating with us!'}</div>
    </header>
    <section class="cf-meta">
      <div><span>${p.isInv ? 'For' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    <div class="cf-list">
      <div class="cf-lh">The party plan</div>
      <ul>${rows}</ul>
      <div class="cf-sums">${totals(p, 'cf')}</div>
    </div>
    ${noteHtml(p, 'cf-note')}
    <div class="cf-bottom">
      <div class="cf-pay"><div class="cf-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'cf-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="cf-sign"><div class="tr-stamp cf-stamp"><span>${p.st.word}</span></div><div class="cf-sig">${p.owner || p.name}</div>${p.role ? `<div class="cf-role">${p.role}</div>` : ''}${p.phone ? `<div class="cf-role">${p.phone}</div>` : ''}</div>
    </div>
    <div class="cf-streamers" aria-hidden="true">${streamer(90, brand)}${streamer(70, FESTIVE[1])}${streamer(84, FESTIVE[0])}${streamer(66, FESTIVE[2])}${streamer(80, FESTIVE[3])}</div>
  </div>`;
}

// =====================================================================
// Invitation (slip): the bill on a cream invitation card with gold
// borders and corner flourishes, sealed with wax in the brand colour,
// on an envelope. For wedding and event planners.
// =====================================================================
function invitation(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const letter = esc((p.rawName.trim()[0] || 'E').toUpperCase());
  const rows = p.lines.map((l) => `<li data-row><span class="iv-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-invitation" style="${docStyle(b)};--ink:${inkOf(b)};--env:${mix(brand, '#1C1418', 0.45)};--env2:${mix(brand, '#1C1418', 0.6)}">
    <div class="iv-flap" aria-hidden="true"></div>
    <div class="iv-card">
      <div class="iv-seal" aria-hidden="true">${waxSeal(96, brand, letter)}</div>
      <span class="iv-fl iv-f1" aria-hidden="true">${flourish(74)}</span><span class="iv-fl iv-f2" aria-hidden="true">${flourish(74)}</span>
      <span class="iv-fl iv-f3" aria-hidden="true">${flourish(74)}</span><span class="iv-fl iv-f4" aria-hidden="true">${flourish(74)}</span>
      <div class="iv-brand">${b.logo ? logoHtml(b, 44, { maxWidth: 220 }) : `<div class="iv-name">${p.name}</div>`}</div>
      <div class="iv-hand">${p.isInv ? 'The pleasure of your payment is requested' : 'With heartfelt thanks'}</div>
      <h1 class="iv-title">${p.title}</h1>
      <div class="iv-orn" aria-hidden="true"><i></i>${sparkle(14, GOLD)}<i></i></div>
      <div class="iv-meta">
        <div><span>${p.isInv ? 'Prepared for' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="iv-for">${p.forLine}</div>` : ''}
      <ul class="iv-items">${rows}</ul>
      <div class="iv-sums">${totals(p, 'iv')}</div>
      ${noteHtml(p, 'iv-note')}
      <div class="iv-foot">
        <div class="iv-pay">${payRows(p, 'iv-pr')}${p.isInv && p.due ? `<div class="iv-pr"><span>Kindly by</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp iv-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="iv-terms">${p.terms}</div>` : ''}
      <div class="iv-sig">${p.owner || p.name}</div>
      <div class="iv-sprigs" aria-hidden="true">${sprig(50, '#8BA888')}${flower(30, pale(brand, 0.45))}${sprig(50, '#8BA888')}</div>
    </div>
  </div>`;
}

// =====================================================================
// Marquee (slip): a sign ringed with light bulbs, on a stage between
// curtains in the brand colour, with spotlights and a microphone.
// For event centres, MCs, hosts and entertainers.
// =====================================================================
function marquee(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="mq-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-marquee" style="${docStyle(b)};--ink:${inkOf(b)};--cur:${mix(brand, '#1A0A10', 0.25)};--cur2:${mix(brand, '#1A0A10', 0.55)}">
    <div class="mq-beams" aria-hidden="true"></div>
    <div class="mq-curtain mq-l" aria-hidden="true"></div><div class="mq-curtain mq-r" aria-hidden="true"></div>
    <div class="mq-valance" aria-hidden="true"></div>
    <div class="mq-sign">
      <div class="mq-lights" aria-hidden="true">${bulbs(560, 200, 34)}</div>
      <div class="mq-head">
        <div class="mq-brand">${b.logo ? logoHtml(b, 44, { chip: true, maxWidth: 220 }) : `<div class="mq-name">${up(p.name)}</div>`}</div>
        <div class="mq-now">${p.isInv ? 'Now showing' : 'That\'s a wrap'}</div>
        <h1 class="mq-title">${up(p.title)}</h1>
      </div>
    </div>
    <div class="mq-card">
      <div class="mq-meta">
        <div><span>Starring</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="mq-for">${p.forLine}</div>` : ''}
      <ul class="mq-items">${rows}</ul>
      <div class="mq-sums">${totals(p, 'mq')}</div>
      ${noteHtml(p, 'mq-note')}
      <div class="mq-foot">
        <div class="mq-pay">${payRows(p, 'mq-pr')}${p.isInv && p.due ? `<div class="mq-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp mq-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="mq-terms">${p.terms}</div>` : ''}
      <div class="mq-sig">${p.owner || p.name}</div>
    </div>
    <div class="mq-mic" aria-hidden="true">${microphone(110, brand)}</div>
  </div>`;
}

// =====================================================================
// Balloons (slip): a card carried up into the sky by balloons tied to
// its top corners, with clouds and confetti. For kids' parties,
// birthdays and decorators.
// =====================================================================
function balloons(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="bl-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-balloons" style="${docStyle(b)};--ink:${inkOf(b)};--sky:${mix(brand, '#CDE7FF', 0.94)}">
    <div class="bl-clouds" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="bl-rain" aria-hidden="true">${confettiField(760, 900, [brand, ...FESTIVE], 50, 5)}</div>
    <div class="bl-up" aria-hidden="true">
      <span class="bl-b1">${balloon(86, brand, 1.9)}</span><span class="bl-b2">${balloon(74, FESTIVE[0], 1.6)}</span>
      <span class="bl-b3">${balloon(80, FESTIVE[1], 1.7)}</span><span class="bl-b4">${balloon(88, FESTIVE[2], 1.9)}</span>
    </div>
    <div class="bl-card">
      <div class="bl-brand">${b.logo ? logoHtml(b, 46, { maxWidth: 230 }) : `<div class="bl-name">${p.name}</div>`}</div>
      <h1 class="bl-title">${p.title}</h1>
      <div class="bl-hand">${p.isInv ? 'Up, up and away we go!' : 'Thanks for a wonderful party!'}</div>
      <div class="bl-meta">
        <div><span>For</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>No.</span><b>${p.number}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
      </div>
      ${p.forLine ? `<div class="bl-for">${p.forLine}</div>` : ''}
      <ul class="bl-items">${rows}</ul>
      <div class="bl-sums">${totals(p, 'bl')}</div>
      ${noteHtml(p, 'bl-note')}
      <div class="bl-foot">
        <div class="bl-pay">${payRows(p, 'bl-pr')}${p.isInv && p.due ? `<div class="bl-pr"><span>Due</span><b>${p.due}</b></div>` : ''}</div>
        <div class="tr-stamp bl-stamp"><span>${p.st.word}</span></div>
      </div>
      ${p.terms ? `<div class="bl-terms">${p.terms}</div>` : ''}
      <div class="bl-sig">${p.owner || p.name}</div>
    </div>
  </div>`;
}

// =====================================================================
// Turntable (A4): a dark deck across the top with a spinning record on
// a brand label, a tone arm and an equaliser; the bill below reads like
// a set list. For DJs and sound and lighting hire.
// =====================================================================
function turntable(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const glow = contrast(brand, '#141518') >= 4.5 ? brand : mix(brand, '#FFFFFF', 0.5); // must read on the black deck
  const eq = [30, 52, 74, 46, 88, 64, 40, 70, 96, 58, 36, 80, 62, 44, 72, 54, 90, 48, 66, 38, 84, 56, 34, 60].map((h) => `<i style="height:${h}%"></i>`).join('');
  const rows = p.lines.map((l, i) => `<tr data-row><td>${String(i + 1).padStart(2, '0')}</td><td class="tt-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-turntable" style="${docStyle(b)};--ink:${inkOf(b)};--glow:${glow}">
    <header class="tt-deck">
      <div class="tt-head">
        ${b.logo ? logoHtml(b, 46, { chip: true, maxWidth: 240 }) : `<div class="tt-name">${p.name}</div>`}
        <h1>${p.title}</h1>
        <div class="tt-hand">${p.isInv ? 'Your night, our sound' : 'Thanks for having us on the decks!'}</div>
      </div>
      <div class="tt-platter" aria-hidden="true"><div class="tt-rec">${vinyl(260, brand, up(p.rawName.slice(0, 18)))}</div><div class="tt-arm">${toneArm(170)}</div></div>
      <div class="tt-eq" aria-hidden="true">${eq}</div>
    </header>
    <section class="tt-meta">
      <div><span>${p.isInv ? 'Booked by' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="tt-items">
      <thead><tr><th>Track</th><th class="tt-d">Set list</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="tt-sums">${totals(p, 'tt')}</div>
    ${noteHtml(p, 'tt-note')}
    <div class="tt-bottom">
      <div class="tt-pay"><div class="tt-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'tt-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="tt-sign"><div class="tr-stamp tt-stamp"><span>${p.st.word}</span></div><div class="tt-sig">${p.owner || p.name}</div>${p.role ? `<div class="tt-role">${p.role}</div>` : ''}${p.phone ? `<div class="tt-role">${p.phone}</div>` : ''}</div>
    </div>
  </div>`;
}

// =====================================================================
// Banquet (A4): a brand-coloured drape with gold tassels across the
// top, a dressed table of candles, a place setting, glass and flowers,
// and the bill on ivory with fine gold rules. For event decorators,
// rentals and banquet halls.
// =====================================================================
function banquet(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<tr data-row><td class="bq-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-banquet" style="${docStyle(b)};--ink:${inkOf(b)}">
    <div class="bq-swag" aria-hidden="true">${swag(794, brand, 5)}</div>
    <header class="bq-top">
      <div class="bq-brand">${b.logo ? logoHtml(b, 50, { maxWidth: 260 }) : `<div class="bq-name">${p.name}</div>`}</div>
      <div class="bq-hand">${p.isInv ? 'For your special day' : 'Thank you for celebrating with us'}</div>
      <h1>${p.title}</h1>
    </header>
    <div class="bq-table" aria-hidden="true">
      ${candle(84)}${flower(42, pale(brand, 0.35))}${placeSetting(260, brand)}${wineGlass(76, brand)}${candle(100)}
    </div>
    <section class="bq-meta">
      <div><span>${p.isInv ? 'Prepared for' : 'Received from'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="bq-items">
      <thead><tr><th class="bq-d">Décor &amp; services</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bq-sums">${totals(p, 'bq')}</div>
    ${noteHtml(p, 'bq-note')}
    <div class="bq-bottom">
      <div class="bq-pay"><div class="bq-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'bq-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="bq-sign"><div class="tr-stamp bq-stamp"><span>${p.st.word}</span></div><div class="bq-sig">${p.owner || p.name}</div>${p.role ? `<div class="bq-role">${p.role}</div>` : ''}${p.phone ? `<div class="bq-role">${p.phone}</div>` : ''}</div>
    </div>
  </div>`;
}

export const TRADE_DESIGNS = {
  laundry, sparkle: sparkleClean, kitchen, takeaway, bakery, market,
  salon, barber, glow, tailor, ankara, atelier,
  garage, toolbox, pitstop, filmstrip, snapshot, viewfinder,
  confetti, invitation, marquee, balloons, turntable, banquet,
};
