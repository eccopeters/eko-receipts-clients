// The two document designs: the orange receipt slip and the A4 page.
import { CURRENCIES, fmt, num, amountWords, niceDate, esc } from './calc.js';

// ---------- brand artwork (traced from the Eko Studios logo files) ----------
const LOGO_D = 'M207 223 L87 248 L82 260 L74 288 L65 311 L49 362 L47 365 L47 367 L72 393 L83 407 L105 430 L126 455 L130 458 L159 453 L227 438 L232 438 L251 433 L263 399 L268 380 L273 369 L279 346 L289 320 L289 314 L254 274 L231 250 L213 228 Z M1173 218 L1170 221 L1170 226 L1173 229 L1177 229 L1180 226 L1180 221 L1177 218 Z M1031 169 L1031 228 L1039 228 L1039 169 Z M900 169 L900 212 L905 222 L914 228 L927 229 L937 225 L941 221 L942 228 L949 228 L949 169 L942 169 L942 212 L937 218 L929 222 L920 222 L914 219 L909 213 L907 204 L907 169 Z M1133 168 L1123 172 L1119 176 L1116 184 L1117 191 L1122 197 L1126 199 L1149 203 L1154 207 L1155 215 L1149 221 L1142 223 L1134 223 L1128 221 L1119 215 L1115 221 L1129 228 L1144 229 L1155 225 L1160 220 L1163 212 L1162 206 L1160 202 L1153 197 L1128 192 L1124 188 L1123 184 L1127 177 L1134 174 L1146 175 L1157 181 L1161 176 L1156 172 L1148 169 Z M1075 168 L1064 172 L1056 179 L1050 192 L1050 205 L1054 215 L1061 223 L1071 228 L1084 229 L1097 224 L1104 217 L1109 206 L1109 191 L1104 180 L1097 173 L1084 168 Z M1075 175 L1084 175 L1091 178 L1098 185 L1102 195 L1101 206 L1098 212 L1091 219 L1084 222 L1075 222 L1068 219 L1061 212 L1058 205 L1057 198 L1061 185 L1068 178 Z M871 152 L866 154 L866 168 L865 169 L853 169 L853 175 L866 177 L866 216 L868 223 L872 227 L877 229 L887 229 L892 227 L892 221 L880 222 L874 216 L874 177 L875 176 L892 176 L892 169 L875 169 L874 168 L874 152 Z M593 146 L593 228 L609 228 L609 191 L610 190 L646 228 L668 228 L627 186 L666 146 L646 146 L611 183 L609 182 L609 146 Z M519 146 L519 228 L582 228 L582 214 L536 214 L535 213 L535 194 L536 193 L566 193 L566 180 L536 180 L535 179 L535 161 L536 160 L582 160 L582 146 Z M1033 145 L1030 148 L1030 153 L1033 156 L1037 156 L1040 153 L1040 148 L1037 145 Z M709 145 L697 148 L689 152 L678 163 L673 172 L671 179 L671 195 L676 208 L681 215 L689 222 L703 228 L719 229 L731 226 L739 222 L749 213 L755 203 L758 185 L755 171 L749 161 L743 155 L725 146 Z M709 160 L719 160 L729 164 L737 172 L741 182 L741 192 L737 202 L729 210 L719 214 L709 214 L698 209 L691 201 L687 189 L688 180 L692 171 L701 163 Z M805 145 L796 149 L790 155 L787 161 L787 173 L792 181 L799 185 L810 188 L826 190 L834 193 L839 197 L841 201 L841 209 L834 218 L824 222 L813 222 L803 219 L790 209 L784 214 L793 222 L807 228 L812 229 L829 228 L837 225 L846 217 L849 210 L849 198 L843 189 L836 185 L820 181 L810 180 L799 176 L795 170 L795 162 L802 154 L809 151 L825 152 L837 157 L842 161 L845 159 L847 155 L842 151 L827 145 L821 144 Z M1017 143 L1009 146 L1009 173 L1008 174 L995 168 L981 169 L973 173 L965 181 L962 187 L960 197 L962 210 L965 216 L973 224 L978 227 L985 229 L995 229 L1009 222 L1010 228 L1017 228 Z M986 175 L999 176 L1005 179 L1009 183 L1009 214 L1005 218 L996 222 L986 222 L979 219 L972 212 L968 203 L968 195 L971 186 L979 178 Z M373 73 L354 78 L321 84 L317 86 L312 86 L307 88 L256 98 L253 102 L251 111 L245 125 L240 144 L234 159 L228 181 L216 213 L217 219 L241 244 L283 293 L299 309 L337 300 L348 299 L352 297 L362 296 L371 293 L376 293 L385 290 L418 284 L421 281 L423 272 L434 242 L435 235 L437 232 L440 220 L458 169 L457 163 L433 138 L376 74 Z M162 3 L152 4 L143 7 L137 7 L114 13 L103 14 L95 17 L71 21 L67 23 L42 27 L39 32 L23 84 L16 101 L12 117 L2 146 L84 238 L204 213 L211 199 L217 177 L227 151 L234 126 L239 115 L241 105 L244 98 L243 92 L187 31 L166 6 Z';
const MARK_D = 'M219 236 L184 244 L179 244 L170 247 L159 248 L133 255 L94 262 L88 274 L79 305 L67 337 L65 347 L60 359 L54 380 L51 385 L51 389 L78 417 L89 431 L133 480 L139 485 L265 459 L268 455 L268 452 L272 444 L272 441 L279 423 L280 416 L295 374 L296 367 L307 338 L307 333 L301 325 L297 322 L266 286 L252 272 L225 240 Z M398 78 L383 80 L323 94 L317 94 L272 104 L269 107 L266 119 L261 130 L253 158 L243 185 L242 192 L239 198 L236 210 L231 220 L229 227 L230 231 L251 253 L301 311 L317 327 L356 318 L366 317 L375 314 L380 314 L404 308 L428 304 L433 302 L443 301 L446 298 L467 231 L486 177 L485 173 L458 145 L446 130 Z M172 3 L45 29 L42 34 L42 37 L32 64 L30 74 L25 86 L25 90 L19 103 L13 126 L8 137 L3 154 L90 252 L94 252 L107 248 L113 248 L122 245 L128 245 L137 242 L165 237 L188 231 L199 230 L203 228 L218 225 L224 211 L230 189 L241 160 L248 135 L254 121 L256 111 L259 104 L259 99 L197 31 L177 7 Z';
const logoSvg = (color, h) => `<svg class="logo" role="img" aria-label="EKO Studios" width="${Math.round(h * 1182 / 461)}" height="${h}" viewBox="0 0 1182 461"><path fill="${color}" fill-rule="evenodd" d="${LOGO_D}"></path></svg>`;
const markSvg = (color, w) => `<svg class="logo" aria-hidden="true" width="${w}" height="${Math.round(w * 488 / 490)}" viewBox="0 0 490 488"><path fill="${color}" fill-rule="evenodd" d="${MARK_D}"></path></svg>`;
const STAR = (s) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 16 16"><path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="#FF751F"></path></svg>`;
function teeth(w, step, depth, up, color) {
  let p = `M0 ${up ? depth : 0}`;
  for (let x = 0; x < w - 0.01; x += step) {
    const mid = Math.min(x + step / 2, w), end = Math.min(x + step, w);
    p += up ? ` L${mid} 0 L${end} ${depth}` : ` L${mid} ${depth} L${end} 0`;
  }
  return `<svg class="teeth" aria-hidden="true" viewBox="0 0 ${w} ${depth}" preserveAspectRatio="none"><path d="${p} Z" fill="${color}"></path></svg>`;
}

// ---------- templates ----------
function statusFor(d, c) {
  if (d.type === 'invoice') return { sticker: 'PAYMENT DUE', stamp: 'UNPAID', sub: (d.due ? 'DUE ' + d.due : 'DUE').toUpperCase(), band: 'TOTAL DUE', bandAmt: c.total };
  if (c.total > 0 && c.balance === 0) return { sticker: 'ALL PAID UP', stamp: 'PAID', sub: 'IN FULL', band: 'TOTAL PAID', bandAmt: c.paidNow };
  return { sticker: `${c.pct}% PAID`, stamp: 'PART PAID', sub: 'BALANCE DUE', band: 'AMOUNT PAID', bandAmt: c.paidNow };
}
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

export function renderSlip(d, c, biz) {
  const cur = d.currency, st = statusFor(d, c), isInv = d.type === 'invoice';
  const title = isInv ? 'Invoice' : 'Receipt';
  const rows = c.lines.map((l) => {
    const q = num(l.qty);
    const each = q !== 1 && num(l.rate) ? `<span class="each">${q} × ${fmt(num(l.rate), cur)}</span>` : '';
    return `<tr><td class="c-qty">${esc(l.qty === '' ? '' : q)}</td><td class="c-desc">${esc(l.desc) || '&nbsp;'}${each}</td><td class="c-amt">${fmt(l.amount, cur)}</td></tr>`;
  }).join('');
  const pay = isInv
    ? `<div class="badge-box">${markSvg('#FF751F', 62)}<span>PAY TO</span></div>
       <div class="pay-col">
         <div class="h">BANK TRANSFER</div>
         <div>${esc(biz.bank)}</div>
         <div>${esc(biz.acctName)}</div>
         <div class="acct">${esc(biz.acctNo)}</div>
         <div class="muted">Use the invoice no. as your transfer note.</div>
       </div>`
    : `<div class="badge-box">${markSvg('#FF751F', 62)}<span>CONFIRMED</span></div>
       <div class="pay-col">
         <div class="h">PAYMENT RECEIVED</div>
         <div>${esc(d.method || 'Payment')}${biz.bank && /transfer/i.test(d.method) ? ' to ' + esc(biz.bank) : ''}, ${esc(niceDate(d.date))}</div>
         <div>Ref: ${esc(d.reference) || '—'}</div>
         ${receiptSummary(c, cur)}
       </div>`;
  return `<div class="doc slip">
    <div class="paper-wrap">
      <div class="back-sheet" aria-hidden="true">${teeth(604, 20, 10, true, '#E9DCC0')}<div class="fill"></div>${teeth(604, 20, 10, false, '#E9DCC0')}</div>
      <div class="paper" style="transform: rotate(${d.tilt ? '-1.6deg' : '0deg'})">
        ${teeth(620, 20, 10, true, '#FFF8EC')}
        <div class="body">
          <div class="head">
            <div class="kicker">${esc((biz.name || 'EKO STUDIOS').toUpperCase())} · OFFICIAL</div>
            ${logoSvg('#FF751F', 54)}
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
          ${noteHtml(d)}
          <div class="pay">${pay}</div>
          <div class="foot">
            <div><div class="thanks">Thank you!</div><div class="contact">QUESTIONS? CALL ${esc(biz.phone)}</div></div>
            <div class="stamp"><div class="main">${st.stamp}</div><div class="sub">${esc(st.sub)}</div></div>
          </div>
        </div>
        ${teeth(620, 20, 10, false, '#FFF8EC')}
      </div>
    </div>
    <div class="sticker">${STAR(16)}<span>${esc(st.sticker)}</span></div>
    <div class="round-badge" aria-hidden="true">${markSvg('#FFFFFF', 46)}<span>EKO</span></div>
  </div>`;
}

export function renderA4(d, c, biz) {
  const cur = d.currency, st = statusFor(d, c), isInv = d.type === 'invoice';
  const title = isInv ? 'Invoice' : 'Receipt';
  const rows = c.lines.map((l, i) => `<tr>
      <td class="c-n">${i + 1}</td>
      <td class="c-desc">${esc(l.desc) || '&nbsp;'}</td>
      <td class="c-qty">${esc(l.qty === '' ? '' : num(l.qty))}</td>
      <td class="c-rate">${fmt(num(l.rate), cur)}</td>
      <td class="c-amt">${fmt(l.amount, cur)}</td></tr>`).join('');
  const meta = isInv
    ? `<div><b>DATE</b><span>${esc(niceDate(d.date))}</span></div><div><b>DUE</b><span>${esc(d.due)}</span></div><div><b>CURRENCY</b><span>${d.currency} (${CURRENCIES[d.currency].sym})</span></div>`
    : `<div><b>DATE</b><span>${esc(niceDate(d.date))}</span></div><div><b>INVOICE</b><span>${esc(d.invoiceRef) || '—'}</span></div><div><b>METHOD</b><span>${esc(d.method)}</span></div>`;
  const payBox = isInv
    ? `<div class="paybox">${markSvg('#FF751F', 58)}<div class="col">
        <div class="k">PAY TO · BANK TRANSFER</div>
        <div>${esc(biz.bank)} · ${esc(biz.acctName)}</div>
        <div class="acct">${esc(biz.acctNo)}</div>
        <div class="muted">Use the invoice no. as your transfer note.</div></div></div>`
    : `<div class="paybox">${markSvg('#FF751F', 58)}<div class="col">
        <div class="k">PAYMENT RECEIVED · ${esc((d.method || '').toUpperCase())}</div>
        <div>Ref: ${esc(d.reference) || '—'}</div>
        ${receiptSummary(c, cur)}</div></div>`;
  return `<div class="doc a4">
    <div class="bandhead">
      <div class="from">${logoSvg('#FFFFFF', 48)}<div class="who">${esc(biz.owner)}${biz.title ? ' — ' + esc(biz.title) : ''}<br>${esc(biz.phone)}</div></div>
      <div class="titleblock"><h1>${title}<span class="dot">.</span></h1><div class="docno">No. ${esc(d.number)}</div></div>
    </div>
    ${teeth(794, 18, 10, false, '#FF751F')}
    <div class="sticker">${STAR(14)}<span>${esc(st.sticker)}</span></div>
    <div class="content">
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
          <div class="stamp"><div class="main">${st.stamp}</div></div>
          <div class="line"></div>
          <div class="k">For ${esc(biz.name)}</div>
          <div class="n">${esc(biz.owner)}${biz.title ? ' — ' + esc(biz.title) : ''}</div>
        </div>
      </div>
      <div class="foot"><div class="thanks">Thank you!</div><div class="terms">${esc(d.terms)}</div></div>
    </div>
    <div class="bottom-strip" aria-hidden="true"></div>
  </div>`;
}

