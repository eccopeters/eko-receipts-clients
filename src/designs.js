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
export function statusFor(d, c) {
  if (d.type === 'invoice') return { sticker: 'PAYMENT DUE', stamp: 'UNPAID', sub: (d.due ? 'DUE ' + d.due : 'DUE').toUpperCase(), band: 'TOTAL DUE', bandAmt: c.total };
  if (c.total > 0 && c.balance === 0) return { sticker: 'ALL PAID UP', stamp: 'PAID', sub: 'IN FULL', band: 'TOTAL PAID', bandAmt: c.paidNow };
  return { sticker: `${c.pct}% PAID`, stamp: 'PART PAID', sub: 'BALANCE DUE', band: 'AMOUNT PAID', bandAmt: c.paidNow };
}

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
function secondColor(hex) {
  const yellow = '#F3C340';
  return contrast(hex, yellow) < 1.5 ? '#F1E4C8' : yellow;
}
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
  const rows = p.lines.map((l) => `<tr><td>${l.desc || '&nbsp;'}</td><td>${l.rate}</td><td>${l.qty}</td><td>${l.amount}</td></tr>`).join('');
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
        <div class="bk-stamp">${p.st.stamp}</div>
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
  const rows = p.lines.map((l) => `<tr><td class="mn-q">${l.qty}</td><td class="mn-d">${l.desc || '&nbsp;'}</td><td>${l.rate}</td><td>${l.amount}</td></tr>`).join('');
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
  return `<div class="doc dz dz-till" style="${docStyle(b)};--big:${big}">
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
        <div class="tl-who">${p.st.stamp} · ${p.total}</div>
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
  const stops = p.lines.map((l, i) => `<li><span class="tk-day">${String(i + 1).padStart(2, '0')}</span><span class="tk-stop">${l.desc || '&nbsp;'}${l.q !== 1 && l.qty !== '' ? `<small>${l.qty} × ${l.rate}</small>` : ''}</span><span class="tk-amt">${l.amount}</span></li>`).join('');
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
        <div><span class="tk-k">STATUS</span><b class="tk-red">${p.st.stamp}</b></div>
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
  const items = p.lines.map((l) => `<li><div class="eg-row"><span class="eg-item">${up(l.desc || '&nbsp;')}</span><span class="eg-price">${l.amount}</span></div>${l.qty !== '' ? `<div class="eg-detail">${l.qty} × ${l.rate}</div>` : ''}</li>`).join('');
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
      <div class="eg-sign"><span class="eg-stamp">${p.st.stamp}</span><span class="eg-hand">${p.owner || p.name}</span></div>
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
  const red = '#E5484D';
  const items = p.lines.map((l) => `<div class="rs-item"><div><div>${l.desc || '&nbsp;'}</div><div class="rs-x">x${l.qty === '' ? '' : l.qty}${l.q !== 1 ? ' @ ' + l.rate : ''}</div></div><b>${l.amount}</b></div>`).join('');
  // The big words: what the invoice is for, or what the receipt says.
  const words = (p.isInv && p.forLine ? p.forLine : p.headline.join(' ')).split(/\s+/);
  const first = up(words[0]), rest = up(words.slice(1).join(' '));
  return `<div class="doc dz dz-riso" style="${docStyle(b)};--blue:${blue};--red:${red}">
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
      <div class="rs-status"><span>Status:</span><span class="rs-red">${p.st.stamp}</span></div>
      <div class="rs-cols">
        <div><b>${p.isInv ? 'Pay to:' : 'Paid by:'}</b>${p.pay.map(([, v]) => `<div>${v}</div>`).join('')}</div>
        <div><b>Issued by:</b><div>${p.name}</div>${p.owner ? `<div>${p.owner}</div>` : ''}</div>
        <div><b>Contact:</b><div>${p.phone || '—'}</div>${p.role ? `<div>${p.role}</div>` : ''}</div>
      </div>
      ${p.terms ? `<div class="rs-terms">${p.terms}</div>` : ''}
    </div>
  </div>`;
}

export const DESIGNS = { block, midnight, till, ticket, 'ink-engraving': inkEngraving, riso };
