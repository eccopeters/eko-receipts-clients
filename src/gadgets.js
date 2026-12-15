// Gadget designs: full designs for people who sell phones, laptops and accessories, in the
// voice of the Nigerian gadget market: "More tools!" (more blessings, more business) is
// what the seller wishes the buyer, alongside "Original, no story" and "Test am well
// before you waka". Like trades.js, each draws the whole document in the business's
// colour, logo and fonts; themes.js lists them and templates.js hands documents to them.
import { esc } from './calc.js';
import { docStyle, logoHtml, mix, contrast } from './brand.js';
import { parts, sumsHtml, noteHtml, up } from './designs.js';
import { phone, phoneBack, laptop, earbuds, watch, charger, battery, barcode, chip, circuitField, tools, statusIcons } from './gadgetart.js';

const sentence = (s) => s.charAt(0) + s.slice(1).toLowerCase();
const qtyLine = (l) => (l.qty !== '' && l.q !== 1 ? `${l.qty} × ${l.rate}` : '');
const totals = (p, cls) => `${sumsHtml(p.sums, cls + '-s')}<div class="${cls}-total"><span>${sentence(p.st.band)}</span><b>${p.total}</b></div>${sumsHtml(p.after, cls + '-s')}`;
const payRows = (p, cls) => p.pay.map(([k, v]) => `<div class="${cls}"><span>${k}</span><b>${v}</b></div>`).join('');
const inkOf = (b) => (contrast(b.colors.brand, '#FFFFFF') >= 3 ? b.colors.brand : b.colors.burnt);
// The brand colour light enough to read on a dark page.
const glowOf = (brand, bg) => {
  for (let t = 0; t <= 1; t += 0.05) { const x = mix(brand, '#FFFFFF', t); if (contrast(x, bg) >= 4.5) return x; }
  return '#FFFFFF';
};
// "More tools!": the seller's blessing, as a rubber stamp. It is wording, not the paid
// seal, so hiding the stamp leaves it; the customer can still change its words.
const moreTools = (cls, size = 26) => `<div class="gx-tools ${cls}">${tools(size)}<span>More tools!</span></div>`;
const signOff = (p) => (p.isInv ? 'Original, no story. Pay and carry your tools.' : 'Thank you for buying. More tools!');
// A buyer's checklist: empty boxes, the seller's advice to test before leaving.
const CHECKS = ['Screen', 'Camera', 'Charging', 'Network', 'Speaker', 'Face / touch ID'];
const checklist = (cls) => `<div class="${cls}"><div class="${cls}-k">Test am well before you waka</div><ul>${CHECKS.map((c) => `<li><i></i>${c}</li>`).join('')}</ul></div>`;
const SLANG = ['More tools', 'Original, no story', 'Customer na king', 'Test am well', 'Brand new & UK used', 'We dey for you'];
const ticker = (cls, n = 2) => `<div class="${cls}" aria-hidden="true"><div>${Array(n).fill(SLANG.map((s) => `<span>${s}</span>`).join('')).join('')}</div></div>`;

// =====================================================================
// Village (A4): a gadget shop's lit signboard over a dark counter with
// phones fanned out, a ticker of market talk, a buyer's checklist and a
// "More tools!" stamp. For phone and laptop shops.
// =====================================================================
function village(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const glow = glowOf(brand, '#14161B');
  const rows = p.lines.map((l) => `<tr data-row><td class="vg-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-village" style="${docStyle(b)};--ink:${inkOf(b)};--glow:${glow}">
    <header class="vg-shop">
      <div class="vg-sign">
        ${b.logo ? logoHtml(b, 46, { chip: true, maxWidth: 260 }) : `<div class="vg-name">${p.name}</div>`}
        <div class="vg-sub">Phones · Laptops · Accessories</div>
      </div>
      <h1>${p.title}</h1>
      <div class="vg-hand">${p.isInv ? 'Original, no story!' : 'More tools to you!'}</div>
      <div class="vg-phones">
        <span class="vg-p1">${phoneBack(96, mix(brand, '#FFFFFF', 0.15))}</span>
        <span class="vg-p2">${phone(118, brand)}</span>
        <span class="vg-p3">${phoneBack(96, '#2F333B')}</span>
      </div>
      <div class="vg-counter" aria-hidden="true"></div>
    </header>
    ${ticker('vg-ticker', 3)}
    <section class="vg-meta">
      <div><span>${p.isInv ? 'Customer' : 'Bought by'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'Before pickup') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="vg-items">
      <thead><tr><th class="vg-d">Item / model</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="vg-mid">
      ${checklist('vg-check')}
      <div class="vg-sums">${totals(p, 'vg')}</div>
    </div>
    ${noteHtml(p, 'vg-note')}
    <div class="vg-bottom">
      <div class="vg-pay"><div class="vg-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'vg-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="vg-sign2">${moreTools('vg-tools')}<div class="tr-stamp vg-stamp"><span>${p.st.word}</span></div><div class="vg-sig">${p.owner || p.name}</div>${p.role ? `<div class="vg-role">${p.role}</div>` : ''}${p.phone ? `<div class="vg-role">${p.phone}</div>` : ''}</div>
    </div>
    <div class="vg-foot">${signOff(p)}</div>
  </div>`;
}

// =====================================================================
// Phone box (slip): the bill on the label of a new phone's box, with a
// barcode made from the document number, a "Sealed" seal and the items
// as "What's in the box". For phone and accessory sellers.
// =====================================================================
function phonebox(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<li data-row><span class="gbx-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-phonebox" style="${docStyle(b)};--ink:${inkOf(b)};--side:${mix(brand, '#000000', 0.25)}">
    <div class="gbx-box">
      <div class="gbx-lid">
        <div class="gbx-art">${phone(150, brand)}</div>
        <div class="gbx-brand">${b.logo ? logoHtml(b, 40, { maxWidth: 230 }) : `<div class="gbx-name">${p.name}</div>`}
          <div class="gbx-kind">${p.title}</div>
          <div class="gbx-no">No. ${p.number}</div>
        </div>
        <div class="gbx-seal" aria-hidden="true"><span>SEALED</span><b>Original</b></div>
      </div>
      <div class="gbx-label">
        <div class="gbx-meta">
          <div><span>${p.isInv ? 'For' : 'Bought by'}</span><b>${p.client || '&nbsp;'}</b></div>
          <div><span>Date</span><b>${p.date}</b></div>
          <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'Before pickup') : esc(d.method || 'Payment')}</b></div>
        </div>
        ${p.forLine ? `<div class="gbx-for">${p.forLine}</div>` : ''}
        <div class="gbx-k">What's in the box</div>
        <ul class="gbx-items">${rows}</ul>
        <div class="gbx-sums">${totals(p, 'gbx')}</div>
        ${noteHtml(p, 'gbx-note')}
        <div class="gbx-foot">
          <div class="gbx-pay"><div class="gbx-k2">${p.isInv ? 'Pay to' : 'Payment'}</div>${payRows(p, 'gbx-pr')}</div>
          <div class="gbx-code">${barcode(190, 96, d.number)}</div>
        </div>
        ${p.terms ? `<div class="gbx-terms">${p.terms}</div>` : ''}
        <div class="gbx-end">${moreTools('gbx-tools', 22)}<div class="tr-stamp gbx-stamp"><span>${p.st.word}</span></div></div>
      </div>
    </div>
    <div class="gbx-thanks">${signOff(p)}${p.phone ? ` · ${p.phone}` : ''}</div>
  </div>`;
}

// =====================================================================
// Lock screen (slip): the bill on a phone's lock screen. The total is
// the big clock, each item arrives as a notification, and the seller's
// message says "More tools!". For phone sellers and repairers.
// =====================================================================
function lockscreen(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const deep = mix(brand, '#0B0C10', 0.55), light = mix(brand, '#FFFFFF', 0.2);
  const icon = b.logo ? `<span class="ls-ic ls-logo">${logoHtml(b, 22, { maxWidth: 40 })}</span>` : `<span class="ls-ic">${esc((p.rawName || 'E').trim().charAt(0).toUpperCase())}</span>`;
  const rows = p.lines.map((l) => `<div class="ls-n" data-row>${icon}<div class="ls-nb"><div class="ls-nt"><b>${l.desc || '&nbsp;'}</b><em>${l.amount}</em></div>${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</div></div>`).join('');
  const msg = p.isInv ? `Hello ${p.client || 'customer'}, your ${p.title.toLowerCase()} is ready. Original, no story!` : `Payment confirmed. Thank you ${p.client || 'customer'}. More tools!`;
  return `<div class="doc dz dz-lockscreen" style="${docStyle(b)};--ink:${inkOf(b)};--wall-a:${light};--wall-b:${deep}">
    <div class="ls-phone">
      <div class="ls-screen">
        <div class="ls-status"><span>${p.date}</span><i class="ls-island"></i>${statusIcons('#FFFFFF')}</div>
        <div class="ls-lock" aria-hidden="true"><svg width="16" height="20" viewBox="0 0 16 20"><path d="M4 9 V6 a4 4 0 0 1 8 0 V9" fill="none" stroke="#FFF" stroke-width="2"/><rect x="1" y="9" width="14" height="10" rx="2.5" fill="#FFF"/></svg></div>
        <div class="ls-date">${p.name} · ${p.title} ${p.number}</div>
        <div class="ls-clock">${p.total}</div>
        <div class="ls-band">${sentence(p.st.band)}${p.isInv && p.due ? ` · due ${p.due}` : ''}</div>
        <div class="ls-msg">${icon}<div class="ls-nb"><div class="ls-nt"><b>${p.name}</b><em>now</em></div><p>${msg}</p></div></div>
        <div class="ls-list">${rows}</div>
        ${p.sums.length || p.after.length ? `<div class="ls-sums">${sumsHtml(p.sums, 'ls-s')}${sumsHtml(p.after, 'ls-s')}</div>` : ''}
        ${noteHtml(p, 'ls-note')}
        <div class="ls-card">
          <div class="ls-k">${p.isInv ? 'Pay to' : 'Payment'}</div>${payRows(p, 'ls-pr')}
          ${p.forLine ? `<div class="ls-pr"><span>For</span><b>${p.forLine}</b></div>` : ''}
          ${p.terms ? `<p>${p.terms}</p>` : ''}
          <div class="ls-sign"><div><div class="ls-sig">${p.owner || p.name}</div>${p.phone ? `<small>${p.phone}</small>` : ''}</div><div class="tr-stamp ls-stamp"><span>${p.st.word}</span></div></div>
        </div>
        <div class="ls-slide"><span>${p.isInv ? 'Slide to pay' : 'More tools!'}</span></div>
        <div class="ls-home"></div>
      </div>
    </div>
  </div>`;
}

// =====================================================================
// Circuit (A4): a circuit board in the brand colour across the top, a
// chip, and the bill on clean white with the total on a chip-black
// plate. For phone repairers, engineers and laptop technicians.
// =====================================================================
function circuit(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const board = mix(brand, '#06140F', 0.78), trace = glowOf(brand, board);
  const rows = p.lines.map((l, i) => `<tr data-row><td>${String(i + 1).padStart(2, '0')}</td><td class="ci-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-circuit" style="${docStyle(b)};--ink:${inkOf(b)};--board:${board};--trace:${trace}">
    <header class="ci-board">
      <svg class="ci-traces" width="794" height="330" viewBox="0 0 794 330" aria-hidden="true">${circuitField(794, 330, trace, 11, 30)}</svg>
      <div class="ci-head">
        ${b.logo ? logoHtml(b, 46, { chip: true, maxWidth: 260 }) : `<div class="ci-name">${p.name}</div>`}
        <h1>${p.title}</h1>
        <div class="ci-hand">${p.isInv ? 'Diagnosed. Quoted. Ready to fix.' : 'Fixed. Tested. More tools!'}</div>
      </div>
      <div class="ci-chip">${chip(150, trace)}<span>${up(p.rawName.slice(0, 10))}</span></div>
    </header>
    <section class="ci-meta">
      <div><span>Customer</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>Job no.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On pickup') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="ci-items">
      <thead><tr><th>#</th><th class="ci-d">Part / service</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="ci-sums">${totals(p, 'ci')}</div>
    ${noteHtml(p, 'ci-note')}
    <div class="ci-bottom">
      <div class="ci-pay"><div class="ci-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'ci-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="ci-sign">${moreTools('ci-tools')}<div class="tr-stamp ci-stamp"><span>${p.st.word}</span></div><div class="ci-sig">${p.owner || p.name}</div>${p.role ? `<div class="ci-role">${p.role}</div>` : ''}${p.phone ? `<div class="ci-role">${p.phone}</div>` : ''}</div>
    </div>
    <svg class="ci-rail" width="794" height="40" viewBox="0 0 794 40" aria-hidden="true">${circuitField(794, 40, mix(brand, '#FFFFFF', 0.55), 5, 8)}</svg>
  </div>`;
}

// =====================================================================
// Power bank (slip): a charger and cable over the bill, and a battery
// that fills as the customer pays: full and "Fully charged" once paid.
// For accessory sellers: chargers, power banks, cables and earbuds.
// =====================================================================
function powerbank(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const pct = p.isInv ? 0 : (c.total > 0 ? c.pct : 100);
  const full = pct >= 100;
  const word = p.isInv ? 'Pay to charge up' : full ? 'Fully charged. More tools!' : `${pct}% charged`;
  const rows = p.lines.map((l) => `<li data-row><span class="pb-desc">${l.desc || '&nbsp;'}${qtyLine(l) ? `<small>${qtyLine(l)}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-powerbank" style="${docStyle(b)};--ink:${inkOf(b)};--wall:${mix(brand, '#F4F5F7', 0.9)}">
    <div class="pb-plug">${charger(300, brand)}</div>
    <div class="pb-card">
      <div class="pb-head">
        <div class="pb-brand">${b.logo ? logoHtml(b, 42, { maxWidth: 240 }) : `<div class="pb-name">${p.name}</div>`}
          <div class="pb-kind">Gadgets & accessories</div></div>
        <div class="pb-title"><h1>${p.title}</h1><div class="pb-no">No. ${p.number}</div></div>
      </div>
      <div class="pb-meter">
        ${battery(250, pct, brand)}
        <div class="pb-pct"><b>${pct}%</b><span>${word}</span></div>
      </div>
      <div class="pb-meta">
        <div><span>Customer</span><b>${p.client || '&nbsp;'}</b></div>
        <div><span>Date</span><b>${p.date}</b></div>
        <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'On pickup') : esc(d.method || 'Payment')}</b></div>
      </div>
      ${p.forLine ? `<div class="pb-for">${p.forLine}</div>` : ''}
      <ul class="pb-items">${rows}</ul>
      <div class="pb-sums">${totals(p, 'pb')}</div>
      ${noteHtml(p, 'pb-note')}
      <div class="pb-foot">
        <div class="pb-pay"><div class="pb-k">${p.isInv ? 'Pay to' : 'Payment'}</div>${payRows(p, 'pb-pr')}</div>
        <div class="pb-sign"><div class="tr-stamp pb-stamp"><span>${p.st.word}</span></div><div class="pb-sig">${p.owner || p.name}</div></div>
      </div>
      ${p.terms ? `<div class="pb-terms">${p.terms}</div>` : ''}
    </div>
    <div class="pb-thanks">${moreTools('pb-tools', 20)}${p.phone ? `<span>${p.phone}</span>` : ''}</div>
  </div>`;
}

// =====================================================================
// Showroom (A4): a bright gadget store, with phones, a laptop, earbuds
// and a watch on lit glass shelves under the shop's name, and the bill
// below. For gadget stores and phone accessory shops.
// =====================================================================
function showroom(d, c, biz) {
  const p = parts(d, c, biz), b = p.b, brand = b.colors.brand;
  const rows = p.lines.map((l) => `<tr data-row><td class="sr-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-showroom" style="${docStyle(b)};--ink:${inkOf(b)};--wall:${mix(brand, '#FFFFFF', 0.9)};--wall2:${mix(brand, '#FFFFFF', 0.8)}">
    <header class="sr-store">
      <div class="sr-sign">${b.logo ? logoHtml(b, 50, { chip: true, maxWidth: 300 }) : `<div class="sr-name">${p.name}</div>`}</div>
      <div class="sr-shelf sr-s1">
        <span>${phone(54, brand)}</span><span>${phoneBack(54, mix(brand, '#000000', 0.2))}</span><span>${watch(84, brand)}</span>
        <span>${phone(54, '#3A3F48')}</span><span>${phoneBack(54, mix(brand, '#FFFFFF', 0.35))}</span>
      </div>
      <div class="sr-shelf sr-s2">
        <span>${laptop(200, brand)}</span><span>${earbuds(80, brand)}</span><span>${charger(120, brand)}</span>
      </div>
      <div class="sr-title"><h1>${p.title}</h1><div class="sr-hand">${p.isInv ? 'Pick your tools, we dey for you' : 'Welcome back anytime. More tools!'}</div></div>
    </header>
    <section class="sr-meta">
      <div><span>${p.isInv ? 'Customer' : 'Bought by'}</span><b>${p.client || '&nbsp;'}</b>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <div><span>No.</span><b>${p.number}</b></div>
      <div><span>Date</span><b>${p.date}</b></div>
      <div><span>${p.isInv ? 'Due' : 'Paid by'}</span><b>${p.isInv ? (p.due || 'Before pickup') : esc(d.method || 'Payment')}</b></div>
    </section>
    <table class="sr-items">
      <thead><tr><th class="sr-d">Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="sr-sums">${totals(p, 'sr')}</div>
    ${noteHtml(p, 'sr-note')}
    <div class="sr-bottom">
      <div class="sr-pay"><div class="sr-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${payRows(p, 'sr-pr')}${p.terms ? `<p>${p.terms}</p>` : ''}</div>
      <div class="sr-sign2">${moreTools('sr-tools')}<div class="tr-stamp sr-stamp"><span>${p.st.word}</span></div><div class="sr-sig">${p.owner || p.name}</div>${p.role ? `<div class="sr-role">${p.role}</div>` : ''}${p.phone ? `<div class="sr-role">${p.phone}</div>` : ''}</div>
    </div>
    ${ticker('sr-ticker', 3)}
  </div>`;
}

export const GADGET_DESIGNS = { village, phonebox, lockscreen, circuit, powerbank, showroom };
