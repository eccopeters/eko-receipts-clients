// Money formatting, amounts in words and document totals (same maths as the Go server).
// ---------- money ----------
export const CURRENCIES = {
  NGN: { sym: '₦', major: 'Naira', minor: 'Kobo', locale: 'en-NG' },
  USD: { sym: '$', major: 'Dollars', minor: 'Cents', locale: 'en-US' },
  GBP: { sym: '£', major: 'Pounds', minor: 'Pence', locale: 'en-GB' },
  EUR: { sym: '€', major: 'Euros', minor: 'Cents', locale: 'en-IE' },
};
export const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export function fmt(n, cur) {
  const c = CURRENCIES[cur] || CURRENCIES.NGN;
  const neg = n < 0; n = Math.abs(round2(n));
  const hasMinor = Math.round(n * 100) % 100 !== 0;
  const s = n.toLocaleString(c.locale, { minimumFractionDigits: hasMinor ? 2 : 0, maximumFractionDigits: 2 });
  return (neg ? '-' : '') + c.sym + s;
}

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const SCALES = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
function under100(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
function under1000(n) {
  const h = Math.floor(n / 100), r = n % 100;
  return [h ? ONES[h] + ' Hundred' : '', r ? (h ? 'and ' : '') + under100(r) : ''].filter(Boolean).join(' ');
}
function intWords(n) {
  if (n === 0) return 'Zero';
  const chunks = [];
  for (let i = 0; n > 0 && i < SCALES.length; i++) { chunks.push(n % 1000); n = Math.floor(n / 1000); }
  const parts = [];
  for (let i = chunks.length - 1; i >= 0; i--) {
    const c = chunks[i]; if (!c) continue;
    const w = under1000(c) + (SCALES[i] ? ' ' + SCALES[i] : '');
    if (i === 0 && parts.length && c < 100) parts.push('and ' + w); else parts.push(w);
  }
  return parts.join(', ').replace(', and ', ' and ');
}
export function amountWords(amount, cur) {
  const c = CURRENCIES[cur] || CURRENCIES.NGN;
  const a = Math.abs(round2(amount));
  const major = Math.floor(a), minor = Math.round((a - major) * 100);
  return `${intWords(major)} ${c.major}${minor ? ', ' + intWords(minor) + ' ' + c.minor : ''} Only`;
}


export function calc(d) {
  const lines = d.items.map((it) => ({ ...it, amount: round2(num(it.qty) * num(it.rate)) }));
  const subtotal = round2(lines.reduce((s, l) => s + l.amount, 0));
  const discount = Math.max(0, Math.min(round2(num(d.discount)), subtotal));
  const taxRate = num(d.taxRate);
  const tax = round2((subtotal - discount) * taxRate / 100);
  const total = round2(subtotal - discount + tax);
  const paidNow = round2(num(d.paidNow));
  const paidBefore = round2(num(d.paidBefore));
  const paidToDate = round2(paidNow + paidBefore);
  const balance = round2(Math.max(0, total - paidToDate));
  const pct = total > 0 ? Math.min(100, Math.round(paidToDate / total * 100)) : 0;
  return { lines, subtotal, discount, taxRate, tax, total, paidNow, paidBefore, paidToDate, balance, pct, overpaid: round2(Math.max(0, paidToDate - total)) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function niceDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
