// Trade designs: full designs made for a kind of business. Laundries and cleaners get soap
// bubbles and a washing line; food sellers get cooked food, snacks, pastries or a market
// stall. Like the designs in designs.js, each draws the whole document in the business's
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
  const items = p.lines.map((l) => `<li>${hanger(30, mix(brand, '#FFFFFF', 0.35))}<span class="ld-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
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
  const rows = p.lines.map((l) => `<tr><td>${String(l.n).padStart(2, '0')}</td><td class="sp-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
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
  const rows = p.lines.map((l) => `<li><span class="kt-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? ` <small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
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
  const rows = p.lines.map((l) => `<li><b class="ta-q">${l.qty === '' ? '' : l.qty + '×'}</b><span class="ta-desc">${l.desc || '&nbsp;'}</span><span class="ta-amt">${l.amount}</span></li>`).join('');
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
  const rows = p.lines.map((l) => `<li><span class="bk2-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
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
  const rows = p.lines.map((l) => `<li><span class="mk-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><i></i><b>${l.amount}</b></li>`).join('');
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

export const TRADE_DESIGNS = { laundry, sparkle: sparkleClean, kitchen, takeaway, bakery, market };
