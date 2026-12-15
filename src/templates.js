// The two document designs: the orange receipt slip and the A4 page,
// with an optional seasonal template drawn over them (themes.js), or a full design (designs.js).
import { CURRENCIES, fmt, num, amountWords, niceDate, esc } from './calc.js';
import { brandOf, docStyle, logoHtml, markHtml, initials } from './brand.js';
import { themeOf, decorations } from './themes.js';
import { DESIGNS as BASE_DESIGNS, statusFor } from './designs.js';
import { TRADE_DESIGNS } from './trades.js';
import { GADGET_DESIGNS } from './gadgets.js';

const DESIGNS = { ...BASE_DESIGNS, ...TRADE_DESIGNS, ...GADGET_DESIGNS };
import { stickersHtml } from './stickers.js';
import { applyEdits } from './edits.js';

// A template may bring its own colour (holly red, sale green); the logo, fonts and name stay.
const lookOf = (d, biz) => {
  const t = themeOf(d.template);
  return { b: brandOf(t.color ? { ...biz, brandColor: t.color } : biz), x: decorations(t, d.layout === 'a4' ? 'a4' : 'slip') };
};

const STAR = (s, color) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 16 16"><path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="${color}"></path></svg>`;
function teeth(w, step, depth, up, color) {
  let p = `M0 ${up ? depth : 0}`;
  for (let x = 0; x < w - 0.01; x += step) {
    const mid = Math.min(x + step / 2, w), end = Math.min(x + step, w);
    p += up ? ` L${mid} 0 L${end} ${depth}` : ` L${mid} ${depth} L${end} 0`;
  }
  return `<svg class="teeth" aria-hidden="true" viewBox="0 0 ${w} ${depth}" preserveAspectRatio="none"><path d="${p} Z" fill="${color}"></path></svg>`;
}

// ---------- templates ----------
function sumsHtml(c, cur) {
  if (!c.discount && !c.tax) return '';
  let h = `<div><span>Subtotal</span><span class="money">${fmt(c.subtotal, cur)}</span></div>`;
  if (c.discount) h += `<div><span>Discount</span><span class="money">−${fmt(c.discount, cur)}</span></div>`;
  if (c.tax) h += `<div><span>Tax / VAT (${c.taxRate}%)</span><span class="money">${fmt(c.tax, cur)}</span></div>`;
  return `<div class="sums">${h}</div>`;
}
function receiptSummary(c, cur) {
  return `<div class="summary">
      <div><span>Invoice total</span><span class="money">${fmt(c.total, cur)}</span></div>
      ${c.paidBefore ? `<div><span>Paid before</span><span class="money">${fmt(c.paidBefore, cur)}</span></div>` : ''}
      <div><span>Paid now${c.total > 0 && c.balance > 0 ? ` (${c.pct}% to date)` : ''}</span><span class="money">${fmt(c.paidNow, cur)}</span></div>
    </div>
    <div class="balance"><span class="label">BALANCE${c.balance ? ' DUE' : ''}</span><span class="money">${fmt(c.balance, cur)}</span></div>`;
}
const noteHtml = (d) => d.noteShow && (d.noteBadge || d.noteText)
  ? `<div class="note">${d.noteBadge ? `<span class="pill">${esc(d.noteBadge)}</span>` : ''}<span class="txt">${esc(d.noteText)}</span></div>` : '';

function slipHtml(d, c, biz) {
  const { b, x } = lookOf(d, biz);
  const cur = d.currency, st = statusFor(d, c), isInv = d.type === 'invoice';
  const title = isInv ? 'Invoice' : 'Receipt';
  const rows = c.lines.map((l) => {
    const q = num(l.qty);
    const each = q !== 1 && num(l.rate) ? `<span class="each">${q} × ${fmt(num(l.rate), cur)}</span>` : '';
    return `<tr><td class="c-qty">${esc(l.qty === '' ? '' : q)}</td><td class="c-desc">${esc(l.desc) || '&nbsp;'}${each}</td><td class="c-amt">${fmt(l.amount, cur)}</td></tr>`;
  }).join('');
  const pay = isInv
    ? `<div class="badge-box">${markHtml(b, 62)}<span>PAY TO</span></div>
       <div class="pay-col">
         <div class="h">BANK TRANSFER</div>
         <div>${esc(biz.bank)}</div>
         <div>${esc(biz.acctName)}</div>
         <div class="acct">${esc(biz.acctNo)}</div>
         <div class="muted">Use the invoice no. as your transfer note.</div>
       </div>`
    : `<div class="badge-box">${markHtml(b, 62)}<span>CONFIRMED</span></div>
       <div class="pay-col">
         <div class="h">PAYMENT RECEIVED</div>
         <div>${esc(d.method || 'Payment')}${biz.bank && /transfer/i.test(d.method) ? ' to ' + esc(biz.bank) : ''}, ${esc(niceDate(d.date))}</div>
         <div>Ref: ${esc(d.reference) || '—'}</div>
         ${receiptSummary(c, cur)}
       </div>`;
  return `<div class="doc slip ${x.cls}" style="${docStyle(b)}">
    ${x.bg}
    <div class="paper-wrap">
      <div class="back-sheet" aria-hidden="true">${teeth(604, 20, 10, true, '#E9DCC0')}<div class="fill"></div>${teeth(604, 20, 10, false, '#E9DCC0')}</div>
      <div class="paper" style="transform: rotate(${d.tilt ? '-1.6deg' : '0deg'})">
        ${teeth(620, 20, 10, true, '#FFF8EC')}
        ${x.cap}${x.corner}
        <div class="body">
          <div class="head">
            <div class="kicker">${esc((biz.name || 'Your business').toUpperCase())} · OFFICIAL</div>
            ${logoHtml(b, 54, { maxWidth: 380 })}
            <h1>${title}<span class="dot">.</span></h1>
            <div class="docno">No. ${esc(d.number)}</div>
          </div>
          <div class="fields">
            <div class="field"><span class="label">${isInv ? 'BILLED TO:' : 'RECEIVED FROM:'}</span><span class="val hand">${esc(d.clientName) || '&nbsp;'}</span></div>
            <div class="field"><span class="label">FOR:</span><span class="val">${esc(isInv ? d.forLine : (d.invoiceRef ? 'Invoice ' + d.invoiceRef : '')) || '&nbsp;'}</span></div>
            <div class="pair">
              <div class="field"><span class="label">DATE:</span><span class="val">${esc(niceDate(d.date)) || '&nbsp;'}</span></div>
              <div class="field"><span class="label">${isInv ? 'DUE:' : 'VIA:'}</span><span class="val">${esc(isInv ? d.due : (/transfer/i.test(d.method) ? 'Transfer' : d.method)) || '&nbsp;'}</span></div>
            </div>
          </div>
          <table class="items">
            <thead><tr><th scope="col" class="c-qty">QTY</th><th scope="col" class="c-desc">ITEM</th><th scope="col" class="c-amt">AMOUNT</th></tr></thead>
            <tbody>${rows}<tr class="spacer"><td></td><td></td><td></td></tr></tbody>
          </table>
          ${sumsHtml(c, cur)}
          <div class="band"><span class="lbl">${st.band}</span><span class="amt">${fmt(st.bandAmt, cur)}</span></div>
          ${x.greet}
          ${noteHtml(d)}
          <div class="pay">${pay}</div>
          <div class="foot">
            <div><div class="thanks">Thank you!</div><div class="contact">QUESTIONS? CALL ${esc(biz.phone)}</div></div>
            <div class="stamp"><div class="main">${st.word}</div><div class="sub">${esc(st.sub)}</div></div>
          </div>
        </div>
        ${teeth(620, 20, 10, false, '#FFF8EC')}
      </div>
    </div>
    <div class="sticker">${STAR(16, b.colors.star)}<span>${esc(st.sticker)}</span></div>
    <div class="round-badge" aria-hidden="true"><span class="initials">${esc(initials(b.name))}</span></div>
    ${x.ribbon}
  </div>`;
}

function a4Html(d, c, biz) {
  const { b, x } = lookOf(d, biz);
  const cur = d.currency, st = statusFor(d, c), isInv = d.type === 'invoice';
  const title = isInv ? 'Invoice' : 'Receipt';
  const rows = c.lines.map((l, i) => `<tr data-row>
      <td class="c-n">${i + 1}</td>
      <td class="c-desc">${esc(l.desc) || '&nbsp;'}</td>
      <td class="c-qty">${esc(l.qty === '' ? '' : num(l.qty))}</td>
      <td class="c-rate">${fmt(num(l.rate), cur)}</td>
      <td class="c-amt">${fmt(l.amount, cur)}</td></tr>`).join('');
  const meta = isInv
    ? `<div><b>DATE</b><span>${esc(niceDate(d.date))}</span></div><div><b>DUE</b><span>${esc(d.due)}</span></div><div><b>CURRENCY</b><span>${d.currency} (${CURRENCIES[d.currency].sym})</span></div>`
    : `<div><b>DATE</b><span>${esc(niceDate(d.date))}</span></div><div><b>INVOICE</b><span>${esc(d.invoiceRef) || '—'}</span></div><div><b>METHOD</b><span>${esc(d.method)}</span></div>`;
  const payBox = isInv
    ? `<div class="paybox">${markHtml(b, 58)}<div class="col">
        <div class="k">PAY TO · BANK TRANSFER</div>
        <div>${esc(biz.bank)} · ${esc(biz.acctName)}</div>
        <div class="acct">${esc(biz.acctNo)}</div>
        <div class="muted">Use the invoice no. as your transfer note.</div></div></div>`
    : `<div class="paybox">${markHtml(b, 58)}<div class="col">
        <div class="k">PAYMENT RECEIVED · ${esc((d.method || '').toUpperCase())}</div>
        <div>Ref: ${esc(d.reference) || '—'}</div>
        ${receiptSummary(c, cur)}</div></div>`;
  return `<div class="doc a4 ${x.cls}" style="${docStyle(b)}">
    <div class="bandhead">${x.band}
      <div class="from">${logoHtml(b, 48, { chip: true, maxWidth: 280 })}<div class="who">${esc(biz.owner)}${biz.title ? ' — ' + esc(biz.title) : ''}<br>${esc(biz.phone)}</div></div>
      <div class="titleblock"><h1>${title}<span class="dot">.</span></h1><div class="docno">No. ${esc(d.number)}</div></div>
    </div>
    ${teeth(794, 18, 10, false, b.colors.brand)}
    <div class="sticker">${STAR(14, b.colors.star)}<span>${esc(st.sticker)}</span></div>
    <div class="content">${x.corner}
      <div class="parties">
        <div class="box billed"><div class="k">${isInv ? 'BILLED TO' : 'RECEIVED FROM'}</div><div class="name hand">${esc(d.clientName) || '&nbsp;'}</div>${isInv && d.forLine ? `<div class="sub">${esc(d.forLine)}</div>` : ''}</div>
        <div class="box meta">${meta}</div>
      </div>
      <table class="lines">
        <thead><tr><th scope="col" class="c-n">#</th><th scope="col" class="c-desc">DESCRIPTION</th><th scope="col" class="c-qty">QTY</th><th scope="col" class="c-rate">RATE</th><th scope="col" class="c-amt">AMOUNT</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="totrow">
        <div class="words">Amount in words: ${esc(amountWords(st.bandAmt, cur))}.</div>
        <div class="right">${sumsHtml(c, cur)}<div class="band"><span class="lbl">${st.band}</span><span class="amt">${fmt(st.bandAmt, cur)}</span></div></div>
      </div>
      ${noteHtml(d)}
      <div class="paysig">${payBox}
        <div class="sig">
          <div class="stamp"><div class="main">${st.word}</div></div>
          <div class="line"></div>
          <div class="k">For ${esc(biz.name)}</div>
          <div class="n">${esc(biz.owner)}${biz.title ? ' — ' + esc(biz.title) : ''}</div>
        </div>
      </div>
      <div class="foot"><div class="thanks">Thank you!</div><div class="terms">${esc(d.terms)}</div></div>
      ${x.greet}
    </div>
    <div class="bottom-strip" aria-hidden="true"></div>
    ${x.ribbon}
  </div>`;
}


// Free plan: a faint diagonal mark across the page and a line at the foot.
// It is part of the document, so it shows on screen, in the PDF and in the PNG.
const WATERMARK = `<div class="watermark" aria-hidden="true">
    <div class="wm-tile">${'<span>Eko Studio · Free</span>'.repeat(12)}</div>
    <div class="wm-foot">Made with Eko Studio · receipts.ekopeters.com.ng</div>
  </div>`;
const withMark = (html, on) => (on ? html.replace(/<\/div>\s*$/, WATERMARK + '</div>') : html);
// A full design (designs.js) draws the whole document; otherwise the layout's own design does.
// Stickers go over the document and under the watermark, so they can't hide it.
const withStickers = (html, d, biz) => {
  const layer = stickersHtml(d.stickers, lookOf(d, biz).b, biz.name);
  return layer ? html.replace(/<\/div>\s*$/, layer + '</div>') : html;
};
// The customer can hide a design's built-in stamp (the PAID / UNPAID seal and the status sticker).
const withStampOff = (html, d) => (d.stampHide ? html.replace(/class="doc /, 'class="doc stamp-off ') : html);
// The customer's own changes to the design (Customise) go on before the stickers and the mark.
const draw = (own, d, c, biz, opts) => withMark(withStickers(applyEdits(withStampOff((DESIGNS[d.template] || own)(d, c, biz), d), d, { tag: !!opts.tagEdits }), d, biz), opts.watermark);
export const renderSlip = (d, c, biz, opts = {}) => draw(slipHtml, d, c, biz, opts);
export const renderA4 = (d, c, biz, opts = {}) => draw(a4Html, d, c, biz, opts);
