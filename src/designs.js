// Full designs: each draws the whole document its own way, in the business's colour, logo,
// fonts and details. themes.js lists them (with the layout each one is drawn for);
// templates.js hands a document to one when its template names it.
import { CURRENCIES, fmt, num, niceDate, esc, amountWords } from './calc.js';
import { brandOf, docStyle, logoHtml, markHtml, initials, contrast, mix, normalizeColor } from './brand.js';
import { engraving } from './engraving.js';

const INK = '#17120E';
const NIGHT = '#0D0D0F';
// Upper-cases text that is already escaped for HTML, leaving its entities (&amp;, &nbsp;, &#39;) intact.
const up = (html) => String(html).replace(/&#?\w+;|[^&]+/g, (m) => (m[0] === '&' ? m : m.toUpperCase()));

/** What the document says about payment, shared by every design. */
// st.stamp is the automatic word (UNPAID, PAID, PART PAID) and decides the wording elsewhere;
// st.word is what the stamp shows: the customer's own words if they wrote some (escaped here).
export function statusFor(d, c) {
  let st;
  if (d.type === 'invoice') st = { sticker: 'PAYMENT DUE', stamp: 'UNPAID', sub: (d.due ? 'DUE ' + d.due : 'DUE').toUpperCase(), band: 'TOTAL DUE', bandAmt: c.total };
  else if (c.total > 0 && c.balance === 0) st = { sticker: 'ALL PAID UP', stamp: 'PAID', sub: 'IN FULL', band: 'TOTAL PAID', bandAmt: c.paidNow };
  else st = { sticker: `${c.pct}% PAID`, stamp: 'PART PAID', sub: 'BALANCE DUE', band: 'AMOUNT PAID', bandAmt: c.paidNow };
  st.word = st.stamp;
  const own = String(d.stampText || '').trim().toUpperCase();
  if (own) { st.word = esc(own); st.sticker = own; st.own = true; }
  return st;
}
/** The stamp's automatic words for this document, for the editor's placeholder. */
export const autoStamp = (d, c) => { const st = statusFor({ ...d, stampText: '' }, c); return st.stamp; };

// Everything a design needs, worked out once and already escaped for HTML.
function parts(d, c, biz) {
  const b = brandOf(biz);
  const cur = d.currency, isInv = d.type === 'invoice', st = statusFor(d, c);
  const sums = [];
  if (c.discount || c.tax) {
    sums.push(['Subtotal', fmt(c.subtotal, cur)]);
    if (c.discount) sums.push(['Discount', '−' + fmt(c.discount, cur)]);
    if (c.tax) sums.push([`Tax / VAT (${c.taxRate}%)`, fmt(c.tax, cur)]);
  }
  if (!isInv && (c.paidBefore || c.balance)) sums.push(['Invoice total', fmt(c.total, cur)]);
  if (!isInv && c.paidBefore) sums.push(['Paid before', fmt(c.paidBefore, cur)]);
  const after = !isInv && c.balance ? [['Balance due', fmt(c.balance, cur)]] : [];
  const transfer = /transfer/i.test(d.method || '');
  const pay = isInv
    ? [['Bank', biz.bank], ['Account name', biz.acctName], ['Account no.', biz.acctNo]].filter((p) => p[1])
    : [['Paid by', (d.method || 'Payment') + (biz.bank && transfer ? ' to ' + biz.bank : '')], ['Reference', d.reference || '—'], ['Date', niceDate(d.date)]];
  const lines = c.lines.map((l, i) => ({
    n: i + 1, desc: esc(l.desc), qty: esc(l.qty === '' ? '' : num(l.qty)), q: num(l.qty),
    rate: fmt(num(l.rate), cur), amount: fmt(l.amount, cur),
  }));
  return {
    b, cur, isInv, st, c, lines, sums, after,
    title: isInv ? 'Invoice' : 'Receipt',
    name: esc(biz.name || 'Your business'), rawName: biz.name || 'Your business',
    number: esc(d.number), date: esc(niceDate(d.date)),
    due: esc(d.due), client: esc(d.clientName),
    forLine: esc(isInv ? d.forLine : (d.invoiceRef ? 'Invoice ' + d.invoiceRef : '')),
    pay: pay.map(([k, v]) => [k, esc(v)]),
    note: d.noteShow && (d.noteBadge || d.noteText) ? { badge: esc(d.noteBadge), text: esc(d.noteText) } : null,
    terms: esc(d.terms), owner: esc(biz.owner), role: esc(biz.title), phone: esc(biz.phone),
    words: esc(amountWords(st.bandAmt, cur)), sym: CURRENCIES[cur] ? CURRENCIES[cur].sym : '',
    total: fmt(st.bandAmt, cur),
    // The big word a design can shout: what this document means for the client.
    headline: isInv ? ['Payment', 'due.'] : (c.total > 0 && c.balance === 0 ? ['Paid in', 'full.'] : ['Payment', 'received.']),
  };
}

// The brand colour made light enough to read on a dark page.
function onDark(hex, bg = NIGHT) {
  for (let t = 0; t <= 1; t += 0.04) {
    const x = mix(hex, '#FFFFFF', t);
    if (contrast(x, bg) >= 4.6) return x;
  }
  return '#FFFFFF';
}
// A second colour that sits well next to the brand: warm yellow, unless the brand is already yellow-ish.
// The second card colour: a light tint of the brand, so every card stays in the brand's family.
function secondColor(hex) {
  return mix(hex, '#FFFFFF', 0.6);
}
// #RRGGBB → rgba() at the given opacity.
const hexA = (hex, a) => { const h = (normalizeColor(hex) || '#000000').slice(1); return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}, ${a})`; };
const hashColor = (hex) => (normalizeColor(hex) || '000000').replace('#', '').toLowerCase();

// A barcode drawn from the document number, so each document gets its own.
function barcode(text, w, h, color) {
  let seed = 7;
  for (const ch of String(text || '0')) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  let x = 0, bars = '';
  while (x < w - 3) {
    const bw = 1 + Math.floor(rnd() * 3.4);
    bars += `<rect x="${x}" y="0" width="${Math.min(bw, w - x)}" height="${h}"/>`;
    x += bw + 1 + Math.floor(rnd() * 2.6);
  }
  return `<svg class="barcode" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="${color}" aria-hidden="true" preserveAspectRatio="none">${bars}</svg>`;
}
const sumsHtml = (rows, cls = '') => rows.map(([k, v]) => `<div class="${cls}"><span>${k}</span><span>${v}</span></div>`).join('');
const noteHtml = (p, cls) => (p.note ? `<div class="${cls}">${p.note.badge ? `<b>${p.note.badge}</b> ` : ''}${p.note.text}</div>` : '');
const ASTERISK = (s, fill, stroke) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="-50 -50 100 100">${[0, 45, 90, 135].map((a) => `<rect x="-9" y="-48" width="18" height="96" rx="4" transform="rotate(${a})" fill="${fill}" stroke="${stroke}" stroke-width="${stroke === 'none' ? 0 : 3}"/>`).join('')}${stroke === 'none' ? '' : '<circle r="10" fill="' + NIGHT + '"/>'}</svg>`;

// =====================================================================
// 1. Colour block (A4): an ink header, a brand-coloured client card,
//    striped rows and rounded info boxes, signed at the foot.
// =====================================================================
function block(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const acc2 = secondColor(b.colors.brand);
  const dark = contrast(b.colors.brand, '#1B1714') < 2;
  const card = dark ? '#EADDC3' : b.colors.brand, cardOn = dark ? INK : b.colors.on;
  const rows = p.lines.map((l) => `<tr data-row><td>${l.desc || '&nbsp;'}</td><td>${l.rate}</td><td>${l.qty}</td><td>${l.amount}</td></tr>`).join('');
  const tagline = p.forLine || [p.owner, p.role].filter(Boolean).join(' · ') || p.name;
  return `<div class="doc dz dz-block" style="${docStyle(b)};--acc2:${acc2};--card:${card};--card-on:${cardOn}">
    <header class="bk-top">
      <div><h1>${p.title}</h1><p class="bk-tag">${tagline}</p></div>
      <div class="bk-brand">${logoHtml(b, 40, { chip: !!b.logo, maxWidth: 220 })}${b.logo ? `<span class="bk-pill">${p.name}</span>` : ''}</div>
    </header>
    <section class="bk-card">
      <div class="bk-to">
        <div class="bk-k">${p.isInv ? 'Invoice to' : 'Received from'}</div>
        <div class="bk-client">${p.client || '&nbsp;'}</div>
        ${p.phone ? `<div class="bk-sub">From ${p.name} · ${p.phone}</div>` : `<div class="bk-sub">From ${p.name}</div>`}
      </div>
      <div class="bk-meta">
        <div class="bk-k">No. ${p.title.toLowerCase()}</div><div>${p.number}</div>
        <div class="bk-k">Date</div><div>${p.date}${p.isInv && p.due ? ` · due ${p.due}` : ''}</div>
        <span class="bk-amt">${p.total}</span>
      </div>
    </section>
    <table class="bk-items">
      <thead><tr><th scope="col">Item description</th><th scope="col">Unit price</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bk-sumrow">
      <span class="bk-stars" aria-hidden="true">✱✱✱</span>
      <div class="bk-sums">${sumsHtml(p.sums, 'bk-s')}<div class="bk-s bk-strong"><span>${p.st.band}</span><span>${p.total}</span></div>${sumsHtml(p.after, 'bk-s')}</div>
    </div>
    <div class="bk-bottom">
      <div class="bk-box bk-terms"><div class="bk-bh">Terms &amp; notes</div>
        <ul>${p.terms ? `<li>${p.terms}</li>` : ''}${p.note ? `<li>${p.note.badge ? `<b>${p.note.badge}:</b> ` : ''}${p.note.text}</li>` : ''}${!p.terms && !p.note ? '<li>Thank you for your business.</li>' : ''}</ul></div>
      <div class="bk-box bk-pay"><div class="bk-bh">${p.isInv ? 'How to pay' : 'Payment received'}</div>
        <ul>${p.pay.map(([k, v]) => `<li><span>${k}</span>${v}</li>`).join('')}${p.isInv ? '<li><span>Note</span>Use the invoice no. as your transfer note</li>' : ''}</ul></div>
      <div class="bk-sign">
        <div class="bk-stamp">${p.st.word}</div>
        <div class="bk-sig">${p.owner || p.name}</div>
        <div class="bk-signame">${p.owner ? p.name : ''}</div>
        <span class="bk-role">${p.role || 'Authorised'}</span>
      </div>
    </div>
  </div>`;
}

// =====================================================================
// 2. Midnight (A4): a black page, a huge title, two asterisk marks,
//    contour lines and a side column for the client and payment.
// =====================================================================
function contours(w, h, n, color, accent, seed) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const y = h * 0.1 + i * (h * 0.9 / n);
    const a = 40 + ((i * 37 + seed) % 30), k = (i * 13 + seed) % 50;
    out += `<path d="M${-40} ${y} C${w * 0.25} ${y - a - k} ${w * 0.45} ${y + a * 1.6} ${w * 0.7} ${y + a * 0.2} S${w * 1.05} ${y - a} ${w + 40} ${y + a * 0.8}" stroke="${i === Math.floor(n * 0.6) ? accent : color}" />`;
  }
  return `<svg class="mn-lines" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke-width="1.1" aria-hidden="true">${out}</svg>`;
}
function midnight(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const acc = onDark(b.colors.brand);
  const accOn = contrast(acc, INK) >= 4.5 ? INK : '#FFFFFF';
  const rows = p.lines.map((l) => `<tr data-row><td class="mn-q">${l.qty}</td><td class="mn-d">${l.desc || '&nbsp;'}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-midnight" style="${docStyle(b)};--acc:${acc};--acc-on:${accOn}">
    ${contours(794, 420, 9, 'rgba(255,255,255,.16)', acc, 3).replace('class="mn-lines"', 'class="mn-lines mn-lines-a"')}
    ${contours(520, 520, 8, 'rgba(255,255,255,.12)', acc, 11).replace('class="mn-lines"', 'class="mn-lines mn-lines-b"')}
    <div class="mn-bar">
      <div class="mn-logo">${b.logo ? logoHtml(b, 34, { chip: true, maxWidth: 180 }) : `<span class="mn-word">${p.name}</span>`}</div>
      <span>No: ${p.number}</span><span>Date: ${p.date}</span><span class="mn-acc">${p.isInv ? (p.due ? 'Due: ' + p.due : 'Payment due') : esc(p.st.sticker.toLowerCase().replace(/^./, (x) => x.toUpperCase()))}</span>
    </div>
    <div class="mn-hero"><h1>${p.title}</h1><div class="mn-marks">${ASTERISK(70, acc, 'none')}${ASTERISK(70, NIGHT, '#FFFFFF')}</div></div>
    <div class="mn-grid">
      <div class="mn-main">
        <table class="mn-items">
          <thead><tr><th scope="col" class="mn-q">Qty</th><th scope="col" class="mn-d">Item description</th><th scope="col">Price</th><th scope="col">Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="mn-sums">${sumsHtml(p.sums)}</div>
        <div class="mn-total"><span>${p.isInv ? 'Grand total' : p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</span><span>${p.total}</span></div>
        <div class="mn-sums">${sumsHtml(p.after)}</div>
        ${noteHtml(p, 'mn-note')}
      </div>
      <aside class="mn-side">
        <div class="mn-from">${p.name}${p.owner ? `<br>${p.owner}${p.role ? ', ' + p.role : ''}` : ''}${p.phone ? `<br>${p.phone}` : ''}</div>
        <div class="mn-k">${p.isInv ? 'Invoice to' : 'Received from'}</div>
        <div class="mn-client">${p.client || '&nbsp;'}</div>
        ${p.forLine ? `<div class="mn-for">${p.forLine}</div>` : ''}
        <div class="mn-arrows" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 34 34"><path d="M30 30 L6 6 M6 22 V6 H22" stroke="${acc}" stroke-width="5" fill="none"/></svg><svg width="34" height="34" viewBox="0 0 34 34"><path d="M30 30 L6 6 M6 22 V6 H22" stroke="#fff" stroke-width="2" fill="none"/></svg></div>
        <div class="mn-k mn-big">${p.isInv ? 'Payment method' : 'Payment'}</div>
        <div class="mn-pay">${p.pay.map(([, v]) => v).join('<br>')}</div>
      </aside>
    </div>
    <div class="mn-foot">
      <div><div class="mn-k">Terms &amp; conditions</div><p>${p.terms || 'Thank you for your business.'}</p></div>
      <div class="mn-thanks">Thank you for your business</div>
    </div>
  </div>`;
}

// =====================================================================
// 3. Till roll (slip): a long thermal receipt hanging over a bold brand
//    background, with dotted leaders and a curled end that says the status.
// =====================================================================
const leader = (left, right, cls = '') => `<div class="tl-row ${cls}"><span class="tl-l">${left}</span><span class="tl-dots"></span><span class="tl-r">${right}</span></div>`;
function till(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const big = b.colors.on;
  const rows = p.lines.map((l) => leader(`${l.q !== 1 && l.qty !== '' ? l.qty + ' × ' : ''}${up(l.desc || '&nbsp;')}`, l.amount)).join('');
  const curl = p.isInv ? 'Payment<br>due' : p.st.stamp === 'PAID' ? 'Paid in<br>full!' : 'Thank<br>you!';
  return `<div data-row class="doc dz dz-till" style="${docStyle(b)};--big:${big}">
    <div class="tl-mast" aria-hidden="true">${p.title}</div>
    <div class="tl-date">${up(p.date)} · ${up(p.name)}</div>
    <div class="tl-roll">
      <div class="tl-paper">
        <div class="tl-head">
          ${b.logo ? logoHtml(b, 46, { maxWidth: 240 }) : `<div class="tl-name">${p.name}</div>`}
          ${p.phone ? `<div>TEL ${p.phone}</div>` : ''}
          <div class="tl-sep">********************************</div>
          <div class="tl-title">${up(p.title)} NO. ${p.number}</div>
          <div>${up(p.date)}${p.isInv && p.due ? ' · DUE ' + up(p.due) : ''}</div>
          <div>${p.isInv ? 'BILL TO' : 'RECEIVED FROM'}: ${up(p.client || '—')}</div>
          ${p.forLine ? `<div>FOR: ${up(p.forLine)}</div>` : ''}
        </div>
        <div class="tl-sep">--------------------------------</div>
        ${rows}
        <div class="tl-sep">--------------------------------</div>
        ${p.sums.map(([k, v]) => leader(up(k), v)).join('')}
        ${leader(p.st.band, p.total, 'tl-big')}
        ${p.after.map(([k, v]) => leader(up(k), v)).join('')}
        <div class="tl-sep">--------------------------------</div>
        ${p.pay.map(([k, v]) => leader(up(k), up(v))).join('')}
        ${p.note ? `<div class="tl-note">${p.note.badge ? up(p.note.badge) + ': ' : ''}${p.note.text}</div>` : ''}
        ${p.terms ? `<div class="tl-terms">${p.terms}</div>` : ''}
      </div>
      <div class="tl-curl">
        <div class="tl-hand">${curl}</div>
        <div class="tl-who">${p.st.word} · ${p.total}</div>
      </div>
      <div class="tl-stub">
        <div class="tl-stars">*************</div>
        <div class="tl-stubbig">${p.isInv ? 'DUE' : p.st.stamp === 'PAID' ? '100% PAID' : p.c.pct + '% PAID'}</div>
        <div class="tl-stubsub">${p.number}</div>
        ${barcode(p.number, 170, 46, INK)}
      </div>
    </div>
  </div>`;
}

// =====================================================================
// 4. Ticket (slip): a travel-pass style ticket with a shouting headline,
//    the items as stops on a route, info boxes and a torn-off stub.
// =====================================================================
function ticket(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const red = b.colors.stamp;
  const stops = p.lines.map((l, i) => `<li data-row><span class="tk-day">${String(i + 1).padStart(2, '0')}</span><span class="tk-stop">${l.desc || '&nbsp;'}${l.q !== 1 && l.qty !== '' ? `<small>${l.qty} × ${l.rate}</small>` : ''}</span><span class="tk-amt">${l.amount}</span></li>`).join('');
  return `<div class="doc dz dz-ticket" style="${docStyle(b)};--red:${red}">
    <div class="tk-bg" aria-hidden="true">
      <span class="tk-scrap tk-s1">collect<br>good<br>times</span>
      <span class="tk-scrap tk-s2">thanks for<br>choosing<br>${p.name}</span>
      <span class="tk-star tk-st1">✦</span><span class="tk-star tk-st2">✦</span>
      <span class="tk-wave"></span>
    </div>
    <div class="tk-card">
      <div class="tk-top"><span>${up(p.name)}</span><span class="tk-no">No. ${p.number}</span></div>
      <div class="tk-sub"><span>OFFICIAL ${up(p.title)}</span><span>${up(p.date)}</span></div>
      <div class="tk-hero">
        <h1 style="font-size:${Math.min(86, Math.floor(420 / (Math.max(...p.headline.map((w) => w.length)) * 0.74)))}px"><span>${p.headline[0]}</span><span class="tk-red">${p.headline[1]}</span></h1>
        <div class="tk-seal"><div class="tk-sealin">${markHtml(b, 44)}<span>thank you</span></div></div>
      </div>
      <div class="tk-route-h"><span>WHAT'S INCLUDED</span><span>AMOUNT</span></div>
      <ol class="tk-route">${stops}</ol>
      <div class="tk-boxes">
        <div><span class="tk-k">${p.isInv ? 'BILLED TO' : 'RECEIVED FROM'}</span><b>${p.client || '—'}</b></div>
        <div><span class="tk-k">${p.isInv ? 'DUE' : 'PAID BY'}</span><b>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</b></div>
        <div><span class="tk-k">STATUS</span><b class="tk-red">${p.st.word}</b></div>
      </div>
      <div class="tk-boxes tk-two">
        <div><span class="tk-k">${p.isInv ? 'PAY TO' : 'DETAILS'}</span>${p.pay.map(([k, v]) => `<div>${k}: <b>${v}</b></div>`).join('')}</div>
        <div><span class="tk-k">NOTES</span>${p.sums.map(([k, v]) => `<div>${k}: <b>${v}</b></div>`).join('')}${p.after.map(([k, v]) => `<div>${k}: <b>${v}</b></div>`).join('')}${p.note ? `<div>${p.note.badge ? `<b>${p.note.badge}</b> ` : ''}${p.note.text}</div>` : ''}${p.terms ? `<div class="tk-terms">${p.terms}</div>` : ''}</div>
      </div>
      <div class="tk-perf" aria-hidden="true"></div>
      <div class="tk-stub">
        <div><span class="tk-k">${p.st.band}</span><div class="tk-total">${p.total}</div></div>
        <div class="tk-bar">${barcode(p.number, 200, 44, INK)}<span>${p.number} · ${up(p.name)}</span></div>
      </div>
    </div>
  </div>`;
}

// =====================================================================
// 5. Ink engraving (A4): pale paper, the title set huge and sideways,
//    the items listed like a menu, and an engraved spray in the brand ink.
// =====================================================================
function inkEngraving(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const ink = b.colors.burnt;
  const items = p.lines.map((l) => `<li data-row><div class="eg-row"><span class="eg-item">${up(l.desc || '&nbsp;')}</span><span class="eg-price">${l.amount}</span></div>${l.qty !== '' ? `<div class="eg-detail">${l.qty} × ${l.rate}</div>` : ''}</li>`).join('');
  return `<div class="doc dz dz-ink" style="${docStyle(b)};--ink2:${ink}">
    <div class="eg-art">${engraving({ width: 470, height: 918, uid: hashColor(ink) })}</div>
    <div class="eg-title" aria-hidden="true"><span>${p.title}</span></div>
    <div class="eg-col">
      <div class="eg-brand">${b.logo ? logoHtml(b, 44, { maxWidth: 220 }) : `<div class="eg-name">${p.name}</div>`}
        <div class="eg-small">${[p.owner, p.role, p.phone].filter(Boolean).join(' · ')}</div></div>
      <div class="eg-meta">
        <div><span>No.</span>${p.number}</div><div><span>Date</span>${p.date}</div>
        ${p.isInv ? `<div><span>Due</span>${p.due || 'On receipt'}</div>` : `<div><span>Paid by</span>${esc(d.method || 'Payment')}</div>`}
      </div>
      <div class="eg-to"><span>${p.isInv ? 'For' : 'From'}</span>${p.client || '&nbsp;'}${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
      <ul class="eg-items">${items}</ul>
      <div class="eg-sums">${sumsHtml(p.sums)}<div class="eg-total"><span>${p.st.band}</span><span>${p.total}</span></div>${sumsHtml(p.after)}</div>
      ${noteHtml(p, 'eg-note')}
      <div class="eg-pay"><div class="eg-k">${p.isInv ? 'Pay by bank transfer' : 'Payment'}</div>${p.pay.map(([k, v]) => `<div>${k}: ${v}</div>`).join('')}</div>
      ${p.terms ? `<div class="eg-terms">${p.terms}</div>` : ''}
      <div class="eg-sign"><span class="eg-stamp">${p.st.word}</span><span class="eg-hand">${p.owner || p.name}</span></div>
    </div>
  </div>`;
}

// =====================================================================
// 6. Riso print (slip): a typewritten sheet printed in two inks, with a
//    halftone wash, tape, a paper clip and a big status at the foot.
// =====================================================================
function riso(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const blue = b.colors.burnt;
  const red = b.colors.stamp; // the second ink is the brand's own, dark enough to read on paper
  const items = p.lines.map((l) => `<div data-row class="rs-item"><div><div>${l.desc || '&nbsp;'}</div><div class="rs-x">x${l.qty === '' ? '' : l.qty}${l.q !== 1 ? ' @ ' + l.rate : ''}</div></div><b>${l.amount}</b></div>`).join('');
  // The big words: what the invoice is for, or what the receipt says.
  const words = (p.isInv && p.forLine ? p.forLine : p.headline.join(' ')).split(/\s+/);
  const first = up(words[0]), rest = up(words.slice(1).join(' '));
  return `<div class="doc dz dz-riso" style="${docStyle(b)};--blue:${blue};--red:${red};--rs-tint:${hexA(b.colors.brand, 0.24)};--rs-tint2:${hexA(b.colors.brand, 0.4)}">
    <div class="rs-bg" aria-hidden="true"></div>
    <div class="rs-sheet">
      <div class="rs-clip" aria-hidden="true"><svg width="46" height="120" viewBox="0 0 46 120"><path d="M14 30 V100 a12 12 0 0 0 24 0 V18 a16 16 0 0 0 -32 0 V92" fill="none" stroke="#5B5F66" stroke-width="4.5" stroke-linecap="round"/></svg></div>
      <div class="rs-tape rs-t1" aria-hidden="true"></div><div class="rs-tape rs-t2" aria-hidden="true"></div>
      <div class="rs-top"><span>${up(p.name)}</span><span>${esc(String(d.date || '').slice(0, 4))}</span></div>
      <div class="rs-title" style="font-size:${Math.min(86, Math.floor(470 / (Math.max(first.length, 4) * 0.6)))}px">${first}</div>
      ${rest ? `<div class="rs-subtitle">${rest}</div>` : ''}
      <div class="rs-kind">CLIENT ${up(p.title)} · No. ${p.number}</div>
      <div class="rs-to">${p.isInv ? 'Billed to' : 'Received from'}: <b>${p.client || '—'}</b> · ${p.date}${p.isInv && p.due ? ` · due ${p.due}` : ''}</div>
      <div class="rs-items">${items}</div>
      ${p.sums.map(([k, v]) => `<div class="rs-sum"><span>${k}</span><b>${v}</b></div>`).join('')}
      <div class="rs-total"><span>${p.isInv ? 'Total due' : 'Total received'}</span><b>${p.total}</b></div>
      ${p.after.map(([k, v]) => `<div class="rs-sum"><span>${k}</span><b>${v}</b></div>`).join('')}
      ${noteHtml(p, 'rs-note')}
      <div class="rs-status"><span>Status:</span><span class="rs-red">${p.st.word}</span></div>
      <div class="rs-cols">
        <div><b>${p.isInv ? 'Pay to:' : 'Paid by:'}</b>${p.pay.map(([, v]) => `<div>${v}</div>`).join('')}</div>
        <div><b>Issued by:</b><div>${p.name}</div>${p.owner ? `<div>${p.owner}</div>` : ''}</div>
        <div><b>Contact:</b><div>${p.phone || '—'}</div>${p.role ? `<div>${p.role}</div>` : ''}</div>
      </div>
      ${p.terms ? `<div class="rs-terms">${p.terms}</div>` : ''}
    </div>
  </div>`;
}

// =====================================================================
// 7. Swiss grid (A4): a strict grid, very large plain type, numbered
//    sections and one big circle in the brand colour.
// =====================================================================
function swiss(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const rows = p.lines.map((l) => `<tr data-row><td class="sw-n">${String(l.n).padStart(2, '0')}</td><td class="sw-d">${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  const word = p.isInv ? 'invoice.' : 'receipt.';
  return `<div class="doc dz dz-swiss${p.lines.length + p.sums.length > 6 ? ' sw-compact' : ''}" style="${docStyle(b)}">
    <div class="sw-dot" aria-hidden="true"><span>${p.st.word.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</span></div>
    <header class="sw-top">
      <div class="sw-logo">${logoHtml(b, 38, { maxWidth: 220 })}</div>
      <div class="sw-topmeta"><div><span>No.</span>${p.number}</div><div><span>Date</span>${p.date}</div></div>
    </header>
    <h1 class="sw-h1">${word}</h1>
    <div class="sw-rule"></div>
    <section class="sw-cols">
      <div><div class="sw-k"><b>01</b> ${p.isInv ? 'Billed to' : 'Received from'}</div><div class="sw-v sw-big">${p.client || '&nbsp;'}</div>${p.forLine ? `<div class="sw-v">${p.forLine}</div>` : ''}</div>
      <div><div class="sw-k"><b>02</b> From</div><div class="sw-v sw-big">${p.name}</div><div class="sw-v">${[p.owner, p.phone].filter(Boolean).join('<br>')}</div></div>
      <div><div class="sw-k"><b>03</b> ${p.isInv ? 'Due' : 'Paid by'}</div><div class="sw-v sw-big">${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</div><div class="sw-v">${p.isInv ? 'Use the invoice no. as your transfer note' : (d.reference ? 'Ref. ' + esc(d.reference) : '')}</div></div>
    </section>
    <div class="sw-k sw-k-items"><b>04</b> Items</div>
    <table class="sw-items">
      <thead><tr><th scope="col" class="sw-n">No.</th><th scope="col" class="sw-d">Description</th><th scope="col">Qty</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="sw-totals">
      <div class="sw-sums">${sumsHtml(p.sums)}${sumsHtml(p.after)}</div>
      <div class="sw-total"><div class="sw-k">${p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</div><div class="sw-amt">${p.total}</div><div class="sw-words">${p.words}</div></div>
    </div>
    ${noteHtml(p, 'sw-note')}
    <section class="sw-foot">
      <div><div class="sw-k"><b>05</b> ${p.isInv ? 'Payment' : 'Payment received'}</div>${p.pay.map(([k, v]) => `<div class="sw-v"><span>${k}</span> ${v}</div>`).join('')}</div>
      <div><div class="sw-k"><b>06</b> Terms</div><div class="sw-v">${p.terms || 'Thank you for your business.'}</div></div>
      <div class="sw-sign"><div class="sw-hand">${p.owner || p.name}</div><div class="sw-v">${p.role || 'Authorised'}</div></div>
    </section>
    <footer class="sw-bottom"><span>${p.name}</span><span>${p.title} ${p.number}</span><span>1 / 1</span></footer>
  </div>`;
}

// =====================================================================
// 8. Ledger book (A4): a printed receipt-book page, numbered in red,
//    filled in by hand on ruled lines, with a rubber stamp.
// =====================================================================
function ledger(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const ink = b.colors.burnt;
  const blanks = Math.max(0, 10 - p.lines.length - p.sums.length - p.after.length);
  const rows = p.lines.map((l) => `<tr data-row><td class="lg-q lg-hand">${l.qty}</td><td class="lg-hand">${l.desc || '&nbsp;'}</td><td class="lg-hand">${l.rate}</td><td class="lg-hand">${l.amount}</td></tr>`).join('')
    + '<tr class="lg-blank"><td></td><td></td><td></td><td></td></tr>'.repeat(blanks);
  const sum = (k, v, cls = '') => `<tr class="lg-sum ${cls}"><td></td><td class="lg-print">${k}</td><td></td><td class="lg-hand">${v}</td></tr>`;
  const form = p.isInv
    ? [['Bill to', p.client || '&nbsp;'], ['For', p.forLine || '&nbsp;'], ['The sum of', p.words]]
    : [['Received with thanks from', p.client || '&nbsp;'], ['The sum of', p.words], ['Being payment for', p.forLine || (p.lines[0] && p.lines[0].desc) || '&nbsp;']];
  return `<div class="doc dz dz-ledger" style="${docStyle(b)};--ink2:${ink}">
    <div class="lg-margin" aria-hidden="true"></div>
    <header class="lg-head">
      <div class="lg-biz">
        ${b.logo ? logoHtml(b, 46, { maxWidth: 220 }) : `<div class="lg-name">${p.name}</div>`}
        <div class="lg-small">${[p.owner && p.role ? p.owner + ', ' + p.role : p.owner, p.phone].filter(Boolean).join(' · ') || '&nbsp;'}</div>
      </div>
      <div class="lg-box"><div class="lg-kind">${p.isInv ? 'Invoice' : 'Cash receipt'}</div><div class="lg-no"><span>No.</span>${p.number}</div></div>
    </header>
    <div class="lg-date"><span class="lg-print">Date</span><span class="lg-line lg-hand">${p.date}</span>${p.isInv ? `<span class="lg-print">Due</span><span class="lg-line lg-hand">${p.due || 'On receipt'}</span>` : `<span class="lg-print">Paid by</span><span class="lg-line lg-hand">${esc(d.method || 'Payment')}</span>`}</div>
    <div class="lg-form">${form.map(([k, v]) => `<div class="lg-field"><span class="lg-print">${k}</span><span class="lg-line lg-hand">${v}</span></div>`).join('')}</div>
    <table class="lg-items">
      <thead><tr><th scope="col" class="lg-q">Qty</th><th scope="col">Particulars</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead>
      <tbody>${rows}${p.sums.map(([k, v]) => sum(k, v)).join('')}${sum(p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase()), p.total, 'lg-total')}${p.after.map(([k, v]) => sum(k, v)).join('')}</tbody>
    </table>
    ${p.note ? `<div class="lg-note lg-hand">${p.note.badge ? p.note.badge + ': ' : ''}${p.note.text}</div>` : ''}
    <div class="lg-bottom">
      <div class="lg-amtbox"><span class="lg-sym">${p.sym || ''}</span><span class="lg-hand">${p.total.replace(p.sym, '')}</span></div>
      <div class="lg-stamp" aria-hidden="true"><div>${up(p.name)}</div><b>${p.st.word}</b><div>${up(p.date)}</div></div>
      <div class="lg-signwrap"><div class="lg-sig lg-hand">${p.owner || p.name}</div><div class="lg-print lg-signline">Signature</div></div>
    </div>
    <div class="lg-pay">
      <div>${p.isInv ? '<span class="lg-print">Pay by transfer to</span> ' : ''}${p.pay.map(([k, v]) => `${k}: <b>${v}</b>`).join(' · ')}</div>
      ${p.terms ? `<div class="lg-terms">${p.terms}</div>` : ''}
    </div>
  </div>`;
}

// =====================================================================
// 9. Bento (A4): the document laid out as rounded tiles, the total on
//    an ink tile and the status on a brand tile.
// =====================================================================
function bento(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const tint = mix(b.colors.brand, '#FFFFFF', 0.84);
  const items = p.lines.map((l) => `<div data-row class="bn-item"><span class="bn-n">${l.n}</span><span class="bn-desc">${l.desc || '&nbsp;'}<small>${l.qty !== '' ? `${l.qty} × ${l.rate}` : ''}</small></span><b>${l.amount}</b></div>`).join('');
  return `<div class="doc dz dz-bento${p.lines.length + p.sums.length > 6 ? ' bn-compact' : ''}" style="${docStyle(b)};--tint:${tint}">
    <div class="bn-grid">
      <section class="bn-t bn-hero">
        <div class="bn-logo">${logoHtml(b, 34, { maxWidth: 200 })}</div>
        <h1>${p.title}</h1>
        <div class="bn-sub">${p.forLine || p.name}</div>
      </section>
      <section class="bn-t bn-status">
        <div class="bn-k">Status</div>
        <div class="bn-stamp">${p.st.word}</div>
        <div class="bn-no">No. ${p.number}</div>
      </section>
      <section class="bn-t"><div class="bn-k">${p.isInv ? 'Billed to' : 'Received from'}</div><div class="bn-big">${p.client || '&nbsp;'}</div></section>
      <section class="bn-t"><div class="bn-k">Date</div><div class="bn-big">${p.date}</div>${p.isInv ? `<div class="bn-small">Due ${p.due || 'on receipt'}</div>` : `<div class="bn-small">${esc(d.method || 'Payment')}</div>`}</section>
      <section class="bn-t bn-ink"><div class="bn-k">${p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</div><div class="bn-amt">${p.total}</div></section>
      <section class="bn-t bn-items">
        <div class="bn-head"><span>Items</span><span>${p.lines.length} ${p.lines.length === 1 ? 'line' : 'lines'}</span></div>
        ${items}
        ${p.sums.length || p.after.length ? `<div class="bn-sums">${sumsHtml(p.sums)}<div class="bn-strong"><span>${p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</span><span>${p.total}</span></div>${sumsHtml(p.after)}</div>` : ''}
      </section>
      <section class="bn-t bn-pay"><div class="bn-k">${p.isInv ? 'How to pay' : 'Payment'}</div>${p.pay.map(([k, v]) => `<div class="bn-row"><span>${k}</span><b>${v}</b></div>`).join('')}</section>
      <section class="bn-t bn-from"><div class="bn-k">From</div><div class="bn-mid">${p.name}</div><div class="bn-small">${[p.owner, p.role, p.phone].filter(Boolean).join(' · ')}</div></section>
      <section class="bn-t bn-terms"><div class="bn-k">Notes</div>${p.note ? `<p>${p.note.badge ? `<b>${p.note.badge}:</b> ` : ''}${p.note.text}</p>` : ''}<p>${p.terms || 'Thank you for your business.'}</p></section>
      <section class="bn-t bn-sign"><div class="bn-hand">${p.owner || p.name}</div><div class="bn-small">${p.role || 'Authorised'}</div></section>
    </div>
  </div>`;
}

// =====================================================================
// 10. Terminal (slip): the document printed by a command in a dark
//     terminal window, over the brand colour.
// =====================================================================
function terminal(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const acc = onDark(b.colors.brand, '#0C0F0D');
  const ok = p.isInv ? '#F5C451' : '#5BE38C';
  const slug = (p.rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'shop').slice(0, 24);
  const kv = (k, v) => `<div class="tm-kv"><span class="tm-key">${k.padEnd(9, ' ').replace(/ /g, '&nbsp;')}</span><span class="tm-dim">:</span> <span>${v}</span></div>`;
  const rows = p.lines.map((l) => `<div data-row class="tm-row"><span class="tm-desc">${l.desc || '&nbsp;'}${l.qty !== '' && l.q !== 1 ? ` <span class="tm-dim">× ${l.qty} @ ${l.rate}</span>` : ''}</span><span>${l.amount}</span></div>`).join('');
  // A very dark brand would vanish behind the window: put the window on light paper instead.
  const bg = contrast(b.colors.brand, '#0C0F0D') < 2.2 ? '#E4DFD4' : b.colors.brand;
  return `<div class="doc dz dz-terminal" style="${docStyle(b)};--acc:${acc};--ok:${ok};--tm-bg:${bg}">
    <div class="tm-win">
      <div class="tm-bar"><span class="tm-dots"><i></i><i></i><i></i></span><span class="tm-title">${slug} — ${p.title.toLowerCase()} — 80×24</span><span></span></div>
      <div class="tm-body">
        <div><span class="tm-acc">${slug}</span><span class="tm-dim">:~$</span> print ${p.title.toLowerCase()} <span class="tm-dim">--no</span> ${p.number}</div>
        <div class="tm-dim">→ fetching ${p.title.toLowerCase()} … done in 0.04s</div>
        <div class="tm-banner">${b.logo ? `<div class="tm-logo">${logoHtml(b, 40, { chip: true, maxWidth: 200 })}</div>` : ''}<div class="tm-name">${up(p.name)}</div>${p.phone ? `<div class="tm-dim">tel ${p.phone}</div>` : ''}</div>
        ${kv(p.isInv ? 'bill_to' : 'from', p.client || '—')}
        ${p.forLine ? kv('for', p.forLine) : ''}
        ${kv('date', p.date)}
        ${p.isInv ? kv('due', p.due || 'on receipt') : kv('paid_by', esc(d.method || 'payment'))}
        <div class="tm-rule"></div>
        <div class="tm-row tm-dim"><span># item</span><span>amount</span></div>
        ${rows}
        <div class="tm-rule"></div>
        ${p.sums.map(([k, v]) => `<div class="tm-row tm-dim"><span>${k.toLowerCase()}</span><span>${v}</span></div>`).join('')}
        <div class="tm-row tm-total"><span>${p.st.band.toLowerCase().replace(/ /g, '_')}</span><span>${p.total}</span></div>
        ${p.after.map(([k, v]) => `<div class="tm-row"><span>${k.toLowerCase()}</span><span>${v}</span></div>`).join('')}
        <div class="tm-status"><span class="tm-ok">${p.isInv ? '●' : '✔'} ${p.st.own ? p.st.word.toLowerCase() : p.isInv ? 'awaiting payment' : p.st.stamp === 'PAID' ? 'paid in full' : p.c.pct + '% paid'}</span></div>
        <div class="tm-dim tm-gap">${p.isInv ? '# pay by bank transfer, quote the invoice no.' : '# payment details'}</div>
        <div><span class="tm-acc">${p.isInv ? 'pay_to' : 'payment'}</span> = {</div>
        ${p.pay.map(([k, v]) => `<div class="tm-in"><span class="tm-key">${k.toLowerCase().replace(/[^a-z]+/g, '_').replace(/_$/, '')}</span>: <span class="tm-str">"${v}"</span>,</div>`).join('')}
        <div>}</div>
        ${p.note ? `<div class="tm-dim tm-gap"># ${p.note.badge ? p.note.badge + ': ' : ''}${p.note.text}</div>` : ''}
        ${p.terms ? `<div class="tm-dim${p.note ? '' : ' tm-gap'}"># ${p.terms}</div>` : ''}
        <div class="tm-gap"><span class="tm-acc">${slug}</span><span class="tm-dim">:~$</span> echo "thank you${p.client ? ', ' + p.client.split(' ')[0].toLowerCase() : ''}"</div>
        <div>thank you${p.client ? ', ' + p.client.split(' ')[0].toLowerCase() : ''}</div>
        <div><span class="tm-acc">${slug}</span><span class="tm-dim">:~$</span> <span class="tm-cursor"></span></div>
      </div>
    </div>
  </div>`;
}

// =====================================================================
// 11. Kraft tag (slip): a shipping tag tied with string over kraft paper,
//     stamped in the brand ink, with a tick-box list and a round stamp.
// =====================================================================
function kraft(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const ink = b.colors.burnt;
  const items = p.lines.map((l) => `<li data-row><span class="kf-box">✓</span><span class="kf-desc">${l.desc || '&nbsp;'}${l.qty !== '' && l.q !== 1 ? ` <small>× ${l.qty}</small>` : ''}</span><span class="kf-dots"></span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-kraft" style="${docStyle(b)};--ink2:${ink}">
    <svg class="kf-string" aria-hidden="true" width="300" height="190" viewBox="0 0 300 190"><path d="M150 186 C120 120 40 110 10 0 M150 186 C175 120 250 100 296 0" fill="none" stroke="#E9DCC0" stroke-width="5" stroke-linecap="round"/><path d="M150 186 C120 120 40 110 10 0 M150 186 C175 120 250 100 296 0" fill="none" stroke="#B49A6E" stroke-width="1.4" stroke-dasharray="3 5"/></svg>
    <div class="kf-tag">
      <div class="kf-hole" aria-hidden="true"></div>
      <div class="kf-top"><span>${p.isInv ? 'Invoice' : 'Receipt'}</span><span>No. ${p.number}</span></div>
      <div class="kf-brand">${b.logo ? logoHtml(b, 54, { maxWidth: 260 }) : `<div class="kf-name">${p.name}</div>`}</div>
      <div class="kf-made">${p.isInv ? 'Prepared with care by' : 'Packed with love by'} ${p.name}${p.phone ? ' · ' + p.phone : ''}</div>
      <div class="kf-addr">
        <div><span class="kf-k">${p.isInv ? 'To' : 'For'}</span><div class="kf-hand">${p.client || '&nbsp;'}</div></div>
        <div><span class="kf-k">Date</span><div class="kf-hand">${p.date}</div></div>
      </div>
      ${p.forLine ? `<div class="kf-for"><span class="kf-k">Re</span> ${p.forLine}</div>` : ''}
      <div class="kf-k kf-list-h">What's inside</div>
      <ul class="kf-list">${items}</ul>
      ${p.sums.length || p.after.length ? `<div class="kf-sums">${sumsHtml(p.sums)}${sumsHtml(p.after)}</div>` : ''}
      <div class="kf-foot">
        <div class="kf-total"><span class="kf-k">${p.st.band}</span><div>${p.total}</div></div>
        <div class="kf-stamp" aria-hidden="true"><svg viewBox="0 0 140 140" width="140" height="140"><defs><path id="kfc-${hashColor(ink)}" d="M70 70 m-50 0 a50 50 0 1 1 100 0 a50 50 0 1 1 -100 0"/></defs><circle cx="70" cy="70" r="64" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="70" cy="70" r="40" fill="none" stroke="currentColor" stroke-width="1.5"/><text font-size="11" font-weight="700" letter-spacing="2.5" fill="currentColor"><textPath href="#kfc-${hashColor(ink)}">${up(p.name).slice(0, 26)} ★ ${up(p.title)} ★</textPath></text><text x="70" y="76" text-anchor="middle" font-size="${p.st.word.length > 9 ? 10 : p.st.word.length > 6 ? 13 : 17}" font-weight="900" fill="currentColor">${p.st.word}</text></svg></div>
      </div>
      <div class="kf-pay"><span class="kf-k">${p.isInv ? 'Pay to' : 'Paid'}</span> ${p.pay.map(([k, v]) => `${k}: <b>${v}</b>`).join(' · ')}</div>
      ${p.note ? `<div class="kf-note">${p.note.badge ? `<b>${p.note.badge}:</b> ` : ''}${p.note.text}</div>` : ''}
      ${p.terms ? `<div class="kf-terms">${p.terms}</div>` : ''}
      <div class="kf-icons" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 34 34"><path d="M10 30 V8 M4 14 L10 6 L16 14 M24 30 V8 M18 14 L24 6 L30 14" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>
        <svg width="34" height="34" viewBox="0 0 34 34"><path d="M17 29 C6 21 3 15 5 10 C7 5 14 5 17 11 C20 5 27 5 29 10 C31 15 28 21 17 29 Z" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>
        <svg width="34" height="34" viewBox="0 0 34 34"><path d="M17 3 L20.5 13 L31 13 L22.5 19.5 L25.5 30 L17 23.5 L8.5 30 L11.5 19.5 L3 13 L13.5 13 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>
        <span>Thank you</span>
      </div>
    </div>
  </div>`;
}

// =====================================================================
// 12. Airmail (slip): a letter on airmail paper with striped edges,
//     a stamp, a postmark and a typed note to the client.
// =====================================================================
function airmail(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  // Stripes in the brand colour and its deep shade.
  const second = b.colors.burnt;
  const first = p.client ? p.client.split(' ')[0] : 'there';
  const items = p.lines.map((l) => `<div data-row class="am-item"><span>${l.qty !== '' && l.q !== 1 ? l.qty + ' × ' : ''}${l.desc || '&nbsp;'}</span><span class="am-dots"></span><span>${l.amount}</span></div>`).join('');
  const intro = p.isInv
    ? `Here is my invoice${p.forLine ? ` for <b>${p.forLine}</b>` : ''}. The total is <b>${p.total}</b>, due <b>${p.due || 'on receipt'}</b>. It covers:`
    : `Thank you for your payment of <b>${p.total}</b>${p.forLine ? ` for <b>${p.forLine}</b>` : ''}, received ${p.date}. It covers:`;
  return `<div class="doc dz dz-airmail" style="${docStyle(b)};--s1:${b.colors.brand};--s2:${second}">
    <div class="am-sheet"><div class="am-in">
      <div class="am-head">
        <div class="am-label"><b>Par avion</b><span>By airmail</span></div>
        <div class="am-post">
          <svg class="am-waves" aria-hidden="true" width="190" height="64" viewBox="0 0 190 64">${[10, 24, 38, 52].map((y) => `<path d="M0 ${y} q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#3B3B44" stroke-width="2" opacity=".55"/>`).join('')}</svg>
          <div class="am-mark" aria-hidden="true"><svg viewBox="0 0 120 120" width="112" height="112"><defs><path id="amc-${hashColor(b.colors.brand)}" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"/></defs><circle cx="60" cy="60" r="56" fill="none" stroke="#3B3B44" stroke-width="2.2"/><circle cx="60" cy="60" r="32" fill="none" stroke="#3B3B44" stroke-width="1.4"/><text font-size="10" font-weight="700" letter-spacing="2" fill="#3B3B44"><textPath href="#amc-${hashColor(b.colors.brand)}">${up(p.name).slice(0, 24)} · ${up(p.title)} ·</textPath></text><text x="60" y="57" text-anchor="middle" font-size="10" font-weight="700" fill="#3B3B44">${up(p.date.split(' ').slice(0, 2).join(' '))}</text><text x="60" y="71" text-anchor="middle" font-size="10" font-weight="700" fill="#3B3B44">${esc(String(d.date || '').slice(0, 4))}</text></svg></div>
          <div class="am-stamp"><div class="am-stamp-in">${markHtml(b, 52)}<span>${p.isInv ? 'Invoice' : 'Thank you'}</span></div></div>
        </div>
      </div>
      <div class="am-ref">${p.title} No. ${p.number} · ${p.date}</div>
      <div class="am-letter">
        <p>Dear ${first},</p>
        <p>${intro}</p>
        <div class="am-items">${items}</div>
        <div class="am-sums">${p.sums.map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join('')}<div class="am-total"><span>${p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</span><span>${p.total}</span></div>${p.after.map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join('')}</div>
        ${p.isInv ? `<p>Please send payment to <b>${p.pay.map(([, v]) => v).join(', ') || 'the account we shared'}</b>, with the invoice number as your transfer note.</p>` : `<p>Paid by ${esc(d.method || 'payment')}${d.reference ? `, reference <b>${esc(d.reference)}</b>` : ''}.${c.balance ? ` A balance of <b>${fmt(c.balance, d.currency)}</b> remains.` : ''}</p>`}
        ${p.note ? `<p class="am-ps">P.S. ${p.note.badge ? p.note.badge + ': ' : ''}${p.note.text}</p>` : ''}
        <p>Warm regards,</p>
        <div class="am-sig">${p.owner || p.name}</div>
        <div class="am-signame">${p.owner ? p.name : ''}${p.role ? ` · ${p.role}` : ''}${p.phone ? ` · ${p.phone}` : ''}</div>
      </div>
      <div class="am-foot">
        <div class="am-to"><span>To</span><div>${p.client || '&nbsp;'}</div></div>
        <div class="am-status">${p.st.word}</div>
      </div>
      ${p.terms ? `<div class="am-terms">${p.terms}</div>` : ''}
    </div></div>
  </div>`;
}

// =====================================================================
// 13. Receipt printer (slip): the document printing out of a machine slot
//     over a tiled wall in the brand colours, with tick boxes for how it
//     was paid and tape labels underneath.
// =====================================================================
function printerTeeth(w, step = 18, depth = 12) {
  let p = `0 0, ${w}px 0`;
  for (let x = w; x > 0; x -= step) p += `, ${x}px calc(100% - ${depth}px), ${Math.max(0, x - step / 2)}px 100%`;
  return `polygon(${p}, 0 calc(100% - ${depth}px))`;
}
function printer(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const t1 = mix(b.colors.brand, '#FFFFFF', 0.72), t2 = mix(b.colors.brand, '#FFFFFF', 0.55), tInk = b.colors.burnt;
  const tiles = Array.from({ length: 150 }, (_, i) => `<div class="pr-tile" style="background:${i % 3 ? t1 : t2}"><span>${up(p.name)}</span><i></i><i></i><i></i></div>`).join('');
  const m = String(d.method || '').toLowerCase();
  const opt = (label, on) => `<span class="pr-opt${on ? ' on' : ''}"><span class="pr-box">${on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12l6 7L22 2" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span>${label}</span>`;
  const cash = /cash/.test(m), card = /card|pos/.test(m), transfer = /transfer|bank/.test(m);
  const other = !cash && !card && !transfer && m ? up(esc(d.method)) : 'TRANSFER';
  const rows = p.lines.map((l) => `<div data-row class="pr-row"><span>${up(l.desc || '&nbsp;')}</span><span>${l.qty}</span><span>${l.amount}</span></div>`).join('');
  const closing = p.terms && p.terms.length <= 70 ? up(p.terms) : 'THANK YOU!';
  const tags = [`NO. ${p.number}`, up(p.date), p.client ? up(p.isInv ? 'FOR ' : 'FROM ') + up(p.client) : '', p.isInv ? `DUE ${up(p.due || 'ON RECEIPT')}` : p.st.word, p.phone ? 'TEL ' + p.phone : '', up(p.name)]
    .filter(Boolean).slice(0, 6);
  return `<div class="doc dz dz-printer" style="${docStyle(b)};--t-ink:${tInk}">
    <div class="pr-wall" aria-hidden="true"><div class="pr-tiles">${tiles}</div></div>
    <div class="pr-machine" aria-hidden="true"><div class="pr-slit"></div></div>
    <div class="pr-paper" style="clip-path:${printerTeeth(540)}">
      <h1 class="pr-title">${up(p.title)}</h1>
      <div class="pr-by">${up(p.name)}${p.owner ? ' BY ' + up(p.owner) : ''}</div>
      <div class="pr-for">${p.forLine ? up(p.forLine) : (p.isInv ? 'BILL TO ' : 'RECEIVED FROM ') + up(p.client || '—')}</div>
      ${p.forLine ? `<div class="pr-meta">${p.isInv ? 'BILL TO' : 'FROM'} ${up(p.client || '—')} · ${up(p.date)}</div>` : `<div class="pr-meta">${up(p.date)} · NO. ${p.number}</div>`}
      <div class="pr-row pr-head"><span>ITEM</span><span>QTY</span><span>AMOUNT</span></div>
      ${rows}
      <div class="pr-sums">${p.sums.map(([k, v]) => `<div><span>${up(k)}</span><span>${v}</span></div>`).join('')}
        <div class="pr-total"><span>${p.st.band}</span><span>${p.total}</span></div>
        ${p.after.map(([k, v]) => `<div><span>${up(k)}</span><span>${v}</span></div>`).join('')}</div>
      <div class="pr-opts">${opt('CASH', cash)}${opt('CARD', card)}${opt(other, transfer || (!cash && !card && !!m))}</div>
      ${p.isInv && p.pay.length ? `<div class="pr-pay">${p.pay.map(([k, v]) => `${up(k)}: <b>${v}</b>`).join(' · ')}</div>` : ''}
      ${p.note ? `<div class="pr-pay">${p.note.badge ? `<b>${up(p.note.badge)}</b> ` : ''}${p.note.text}</div>` : ''}
      <div class="pr-close">${closing}</div>
    </div>
    <div class="pr-tags">${tags.map((t, i) => `<span class="pr-tag" style="transform:rotate(${[-2, 1.5, -1, 2, -1.5, 1][i]}deg)">${t}</span>`).join('')}</div>
  </div>`;
}

// =====================================================================
// 14. Gift box (slip): a card on wrapping paper, the title on a satin
//     ribbon with a bow, and a gift tag for the client.
// =====================================================================
function bow(color, dark) {
  return `<svg class="gb-bow" viewBox="0 0 220 130" width="220" height="130" aria-hidden="true">
    <path d="M110 66 C84 96 66 120 52 128 L70 92 L44 98 C70 84 92 72 110 66Z" fill="${dark}"/>
    <path d="M110 66 C136 96 154 120 168 128 L150 92 L176 98 C150 84 128 72 110 66Z" fill="${dark}"/>
    <path d="M110 64 C76 22 20 10 18 44 C16 76 70 76 110 64Z" fill="${color}"/>
    <path d="M110 64 C144 22 200 10 202 44 C204 76 150 76 110 64Z" fill="${color}"/>
    <path d="M110 64 C82 40 44 30 36 46" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
    <path d="M110 64 C138 40 176 30 184 46" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
    <rect x="94" y="48" width="32" height="34" rx="10" fill="${dark}"/><rect x="99" y="52" width="22" height="10" rx="5" fill="#FFFFFF" opacity=".25"/></svg>`;
}
function giftbox(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const rib = b.colors.brand, ribDark = mix(b.colors.brand, '#000000', 0.25);
  const wrap = mix(b.colors.brand, '#FFFFFF', 0.82), dots = mix(b.colors.brand, '#FFFFFF', 0.55);
  const items = p.lines.map((l) => `<li data-row><span class="gb-gift" aria-hidden="true">✦</span><span class="gb-desc">${l.desc || '&nbsp;'}${l.qty !== '' && l.q !== 1 ? `<small>${l.qty} × ${l.rate}</small>` : ''}</span><b>${l.amount}</b></li>`).join('');
  return `<div class="doc dz dz-giftbox" style="${docStyle(b)};--rib:${rib};--rib-on:${b.colors.on};--wrap:${wrap};--dots:${dots}">
    <div class="gb-card">
      <div class="gb-ribbon" aria-hidden="true"></div>
      <div class="gb-vrib" aria-hidden="true"></div>
      <div class="gb-bowwrap">${bow(rib, ribDark)}</div>
      <div class="gb-body">
        <h1 class="gb-title">${p.title}</h1>
        <div class="gb-brand">${b.logo ? logoHtml(b, 44, { maxWidth: 220 }) : `<div class="gb-name">${p.name}</div>`}
          <div class="gb-from">${p.isInv ? 'With best wishes from' : 'A little thank-you from'} ${p.name}</div></div>
        <div class="gb-tagrow">
          <div class="gb-tag"><span class="gb-k">${p.isInv ? 'To' : 'For'}</span><div class="gb-hand">${p.client || '&nbsp;'}</div>${p.forLine ? `<small>${p.forLine}</small>` : ''}</div>
          <div class="gb-meta"><div><span>No.</span>${p.number}</div><div><span>Date</span>${p.date}</div><div><span>${p.isInv ? 'Due' : 'Paid by'}</span>${p.isInv ? (p.due || 'On receipt') : esc(d.method || 'Payment')}</div></div>
        </div>
        <ul class="gb-items">${items}</ul>
        <div class="gb-sums">${sumsHtml(p.sums)}<div class="gb-total"><span>${p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</span><span>${p.total}</span></div>${sumsHtml(p.after)}</div>
        ${noteHtml(p, 'gb-note')}
        <div class="gb-foot">
          <div class="gb-pay"><span class="gb-k">${p.isInv ? 'Pay to' : 'Payment'}</span>${p.pay.map(([k, v]) => `<div>${k}: <b>${v}</b></div>`).join('')}</div>
          <div class="gb-sign"><div class="gb-hand gb-sig">${p.owner || p.name}</div><div class="gb-stamp">${p.st.word}</div></div>
        </div>
        ${p.terms ? `<div class="gb-terms">${p.terms}</div>` : ''}
      </div>
    </div>
  </div>`;
}

// =====================================================================
// 15. Newspaper (A4): a front page. The masthead is the business, the
//     headline is the payment, the items are the market prices.
// =====================================================================
function newspaper(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const dated = p.due && !/^on receipt$/i.test(String(d.due).trim()); // a real date, not "On receipt"
  const head = p.isInv ? (dated ? `Payment due ${p.due}` : 'Payment due on receipt') : p.st.stamp === 'PAID' ? 'Paid in full' : `${p.c.pct}% paid`;
  const deck = p.isInv
    ? `${p.name} bills ${p.client || 'a valued client'}${p.forLine ? ` for ${p.forLine}` : ''}`
    : `${p.client || 'A valued client'} settles up with ${p.name}${p.forLine ? `: ${p.forLine}` : ''}`;
  const lead = p.isInv
    ? `${up(p.name)} DESK — An invoice for <b>${p.total}</b> (${p.words.toLowerCase()}) was issued on ${p.date} to ${p.client || 'the client'}${p.forLine ? `, covering ${p.forLine}` : ''}. Payment is expected ${dated ? 'by ' + p.due : 'on receipt'}, by bank transfer, with the invoice number as the transfer note.`
    : `${up(p.name)} DESK — ${p.client || 'The client'} paid <b>${p.total}</b> (${p.words.toLowerCase()}) on ${p.date}${p.forLine ? `, for ${p.forLine}` : ''}, by ${esc(d.method || 'payment').toLowerCase()}.${p.c.balance ? ` A balance of ${fmt(p.c.balance, p.cur)} remains.` : ' The account is settled in full.'}`;
  const first = lead.slice(0, 1), rest = lead.slice(1);
  const rows = p.lines.map((l) => `<tr data-row><td>${l.desc || '&nbsp;'}</td><td>${l.qty}</td><td>${l.amount}</td></tr>`).join('');
  return `<div class="doc dz dz-newspaper" style="${docStyle(b)}">
    <div class="np-top"><span>${p.title} edition</span><span>No. ${p.number}</span><span>${p.date}</span></div>
    <div class="np-mast">${b.logo ? `<div class="np-logo">${logoHtml(b, 54, { maxWidth: 260 })}</div>` : ''}<div class="np-name">${p.name}</div></div>
    <div class="np-strip"><span>${[p.owner, p.role].filter(Boolean).join(', ') || 'Est. for you'}</span><span>${p.phone || 'Official ' + p.title.toLowerCase()}</span><span>Price: ${p.total}</span></div>
    <div class="np-kicker">${p.isInv ? 'Invoice' : 'Receipt'} · ${p.st.word}</div>
    <h1 class="np-head">${head}</h1>
    <div class="np-deck">${deck}</div>
    <div class="np-cols">
      <div class="np-col np-lead"><p><span class="np-drop">${first}</span>${rest}</p>${p.note ? `<p><b>${p.note.badge || 'Note'}:</b> ${p.note.text}</p>` : ''}<p class="np-terms">${p.terms || 'Thank you for your business.'}</p></div>
      <div class="np-col">
        <div class="np-sec">Market prices</div>
        <table class="np-items"><thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="np-sums">${sumsHtml(p.sums)}<div class="np-total"><span>${p.st.band.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</span><span>${p.total}</span></div>${sumsHtml(p.after)}</div>
      </div>
      <div class="np-col">
        <figure class="np-photo"><div class="np-pic">${markHtml(b, 78)}</div><figcaption>${p.name}, ${p.isInv ? 'awaiting payment' : 'with thanks'}.</figcaption></figure>
        <div class="np-ad"><div class="np-adh">${p.isInv ? 'How to pay' : 'Paid by'}</div>${p.pay.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      </div>
    </div>
    <div class="np-foot"><span>${p.name}</span><span class="np-sig">${p.owner || p.name}</span><span>Page 1</span></div>
  </div>`;
}

// =====================================================================
// 16. Blueprint (A4): white lines on a blue grid, the items drawn as a
//     schedule, a dimensioned total and an engineer's title block.
// =====================================================================
function blueprint(d, c, biz) {
  const p = parts(d, c, biz), b = p.b;
  const bg = '#0E2350'; // always a true navy, like blueprint paper; the brand shows in the accents
  const acc = onDark(b.colors.brand, bg);
  const rows = p.lines.map((l) => `<tr data-row><td>${String(l.n).padStart(2, '0')}</td><td class="bp-d">${up(l.desc || '&nbsp;')}</td><td>${l.qty}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
  const house = `<svg class="bp-draw" viewBox="0 0 260 200" width="260" height="200" aria-hidden="true" fill="none" stroke="#FFFFFF" stroke-width="1.6">
    <path d="M30 170 L30 90 L130 30 L230 90 L230 170 Z"/><path d="M30 90 L230 90" stroke-dasharray="5 4" opacity=".6"/>
    <rect x="58" y="112" width="44" height="58"/><rect x="150" y="108" width="52" height="34"/><path d="M176 108 V142 M150 125 H202" opacity=".7"/>
    <path d="M10 186 H250 M10 180 V192 M250 180 V192" opacity=".8"/><circle cx="130" cy="62" r="10" opacity=".8"/>
    <path d="M244 30 V170 M238 30 H250 M238 170 H250" opacity=".8"/></svg>`;
  return `<div class="doc dz dz-blueprint" style="${docStyle(b)};--bp:${bg};--acc:${acc}">
    <div class="bp-frame">
      <div class="bp-top">
        <div><div class="bp-k">Drawing</div><h1>${up(p.title)}</h1><div class="bp-sub">${p.forLine ? up(p.forLine) : (p.isInv ? 'ISSUED FOR PAYMENT' : 'AS PAID')}</div></div>
        ${house}
      </div>
      <div class="bp-row2">
        <div class="bp-box"><div class="bp-k">${p.isInv ? 'Client' : 'Received from'}</div><div class="bp-v">${up(p.client || '—')}</div></div>
        <div class="bp-box"><div class="bp-k">${p.isInv ? 'Due' : 'Paid by'}</div><div class="bp-v">${p.isInv ? up(p.due || 'On receipt') : up(esc(d.method || 'Payment'))}</div></div>
        <div class="bp-box"><div class="bp-k">Status</div><div class="bp-v bp-acc">${p.st.word}</div></div>
      </div>
      <div class="bp-k bp-sched">Schedule of items</div>
      <table class="bp-items"><thead><tr><th scope="col">Ref</th><th scope="col" class="bp-d">Description</th><th scope="col">Qty</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="bp-sums">${sumsHtml(p.sums)}${sumsHtml(p.after)}</div>
      <div class="bp-dim"><span class="bp-k">${p.st.band}</span><div class="bp-line"><i></i><b>${p.total}</b><i></i></div></div>
      ${p.note ? `<div class="bp-note">NOTE: ${p.note.badge ? p.note.badge + ' ' : ''}${p.note.text}</div>` : ''}
      <div class="bp-bottom">
        <div class="bp-notes"><div class="bp-k">General notes</div>
          <ol>${p.pay.map(([k, v]) => `<li>${up(k)}: ${v}</li>`).join('')}${p.terms ? `<li>${p.terms}</li>` : ''}</ol></div>
        <table class="bp-title">
          <tr><td colspan="2" class="bp-tname">${b.logo ? logoHtml(b, 34, { chip: true, maxWidth: 180 }) : up(p.name)}</td></tr>
          <tr><td><span>Drawn by</span>${up(p.owner || p.name)}</td><td><span>Date</span>${up(p.date)}</td></tr>
          <tr><td><span>Doc no.</span>${p.number}</td><td><span>Sheet</span><i data-sheet>1 OF 1</i></td></tr>
          <tr><td colspan="2"><span>Approved</span><b class="bp-hand">${p.owner || p.name}</b></td></tr>
        </table>
      </div>
    </div>
  </div>`;
}

export const DESIGNS = { block, midnight, till, ticket, 'ink-engraving': inkEngraving, riso, swiss, ledger, bento, terminal, kraft, airmail, printer, giftbox, newspaper, blueprint };

// Shared with the trade designs (trades.js).
export { parts, sumsHtml, noteHtml, up };
