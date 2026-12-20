// Landing page: renders a real sample receipt with the same template the studio uses,
// and swaps "Sign in" for "Open the studio" when the visitor is already signed in.
import './fonts.js';
import './docs.css';
import './site.css';
import { api } from './api.js';
import { calc } from './calc.js';
import { renderSlip, renderA4 } from './templates.js';
import { themeOf } from './themes.js';
import { newDocUrl, fitInto } from './samples.js';
import { esc } from './calc.js';

const sample = {
  type: 'receipt', layout: 'slip', tilt: false, currency: 'NGN',
  number: 'ES-REC-2026-014', date: new Date().toISOString().slice(0, 10), due: '',
  clientName: 'Adaeze Bakes', forLine: '', invoiceRef: 'ES-INV-2026-009',
  items: [
    { desc: 'Brand identity & logo', qty: 1, rate: 350000 },
    { desc: 'Online store website', qty: 1, rate: 650000 },
  ],
  discount: 0, taxRate: 0,
  paidNow: 700000, paidBefore: 0, method: 'Bank transfer', reference: '',
  noteShow: false, noteBadge: '', noteText: '', terms: '',
};
const biz = { name: 'Eko Studios', owner: 'Eko Studios', title: '', phone: '0800 000 0000', bank: 'Your bank', acctName: 'Your business', acctNo: '0000000000', logo: '/assets/eko-horizontal-orange.svg' };

const el = document.getElementById('sample');
el.innerHTML = renderSlip(sample, calc(sample), biz);

// Scale the receipt so all of it fits inside the showcase, whatever the screen size.
const showcase = el.parentElement;
function fit() {
  const s = Math.min((showcase.clientHeight * 0.9) / el.offsetHeight, (showcase.clientWidth * 0.92) / el.offsetWidth, 1);
  el.style.setProperty('--s', s.toFixed(3));
}
new ResizeObserver(fit).observe(showcase);
document.fonts?.ready.then(fit);

// ---------- designs for each trade ----------
// Real previews, drawn by the studio's own templates for a made-up business in each trade.
const TRADES = [
  { name: 'Food & drinks', biz: "Tola's Kitchen", color: '#E2600F', client: 'Mrs Okafor',
    items: [['Party jollof (cooler)', 1, 45000], ['Small chops (100 pcs)', 1, 30000], ['Chapman (10 L)', 1, 12000]],
    ids: ['bakery', 'kitchen', 'takeaway', 'market'] },
  { name: 'Fashion & beauty', biz: 'Ade Couture', color: '#8E2C5A', client: 'Funke A.',
    items: [['Aso-ebi gown, sewing', 1, 65000], ['Beading', 1, 20000], ['Express delivery', 1, 5000]],
    ids: ['tailor', 'ankara', 'atelier', 'salon', 'barber', 'glow'] },
  { name: 'Gadgets', biz: 'More Tools Gadgets', color: '#1F5FBF', client: 'Chidi E.',
    items: [['iPhone 13 Pro, 256GB', 1, 780000], ['Fast charger', 1, 18000], ['Screen guard', 1, 5000]],
    ids: ['phonebox', 'village', 'lockscreen', 'circuit', 'powerbank', 'showroom'] },
  { name: 'Mechanics & cleaning', biz: 'Fix-Am Autos', color: '#C8371E', client: 'Mr Bello',
    items: [['Brake pads (front)', 1, 38000], ['Engine oil service', 1, 25000], ['Labour', 1, 15000]],
    ids: ['garage', 'toolbox', 'pitstop', 'laundry', 'sparkle'] },
  { name: 'Photo & events', biz: 'Frame & Flash', color: '#6A3FB5', client: 'Kemi & Tunde',
    items: [['Wedding coverage', 1, 450000], ['Photo album (40 pages)', 1, 85000], ['Drone shots', 1, 60000]],
    ids: ['filmstrip', 'snapshot', 'viewfinder', 'invitation', 'confetti', 'marquee'] },
  { name: 'Any business', biz: 'Your Business', color: '#FF751F', client: 'Your client',
    items: [['Product or service', 2, 25000], ['Delivery', 1, 3000]],
    ids: ['till', 'block', 'ticket', 'midnight', 'kraft', 'bento'] },
];
let signedIn = false;
const today = new Date().toISOString().slice(0, 10);
function tradeDoc(t, theme) {
  const inv = theme.layout === 'a4';
  const items = t.items.map(([desc, qty, rate]) => ({ desc, qty, rate }));
  const total = items.reduce((s, i) => s + i.qty * i.rate, 0);
  return {
    type: inv ? 'invoice' : 'receipt', layout: theme.layout, template: theme.id, tilt: false, currency: 'NGN',
    number: inv ? 'INV-2026-021' : 'RCT-2026-021', date: today, due: inv ? 'In 7 days' : '', dueDate: '',
    clientName: t.client, forLine: '', invoiceRef: '', items, discount: 0, taxRate: 0,
    paidNow: inv ? 0 : Math.round(total * 0.7), paidBefore: 0, method: 'Bank transfer', reference: '',
    noteShow: false, noteBadge: '', noteText: '',
    terms: inv ? 'Payment is due within 7 days.' : 'Thank you for your patronage!',
  };
}
const tabs = document.getElementById('trade-tabs');
const grid = document.getElementById('trade-grid');
function showTrade(i) {
  const t = TRADES[i];
  tabs.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
  const themes = t.ids.map(themeOf).filter((th) => th.id);
  grid.innerHTML = themes.map((th) => {
    const type = th.layout === 'a4' ? 'invoice' : 'receipt';
    return `<li><a class="trade-card" href="${signedIn ? newDocUrl(type, th.layout, th.id) : '/signup'}" data-tpl="${esc(th.id)}" aria-label="${esc(th.name)}: ${esc(th.blurb)}">
      <div class="thumb"><div class="thumb-scaler"></div></div>
      <div class="meta"><strong>${esc(th.name)}</strong><span>${esc(th.blurb)}</span></div></a></li>`;
  }).join('');
  const biz = { name: t.biz, owner: t.biz, title: '', phone: '0803 000 0000', bank: 'Your bank', acctName: t.biz, acctNo: '0123456789', brandColor: t.color };
  grid.querySelectorAll('.trade-card').forEach((a, k) => {
    const d = tradeDoc(t, themes[k]);
    a.querySelector('.thumb-scaler').innerHTML = (d.layout === 'a4' ? renderA4 : renderSlip)(d, calc(d), biz);
    fitInto(a.querySelector('.thumb'));
  });
}
if (tabs && grid) {
  tabs.innerHTML = TRADES.map((t, i) => `<button type="button" role="tab" id="trade-${i}" aria-controls="trade-grid">${esc(t.name)}</button>`).join('');
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showTrade([...tabs.children].indexOf(b)); });
  tabs.addEventListener('keydown', (e) => {
    const n = TRADES.length, cur = [...tabs.children].findIndex((b) => b.getAttribute('aria-selected') === 'true');
    const next = e.key === 'ArrowRight' ? (cur + 1) % n : e.key === 'ArrowLeft' ? (cur - 1 + n) % n : -1;
    if (next < 0) return;
    e.preventDefault(); showTrade(next); tabs.children[next].focus();
  });
  showTrade(0);
}

document.getElementById('year').textContent = new Date().getFullYear();

const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

api.checkSession().then(() => {
  document.querySelectorAll('[data-signin]').forEach((a) => { a.hidden = true; });
  signedIn = true;
  document.querySelectorAll('.trade-card[data-tpl]').forEach((a) => {
    const th = themeOf(a.dataset.tpl);
    a.href = newDocUrl(th.layout === 'a4' ? 'invoice' : 'receipt', th.layout, th.id);
  });
  document.querySelectorAll('[data-start]').forEach((a) => {
    a.href = '/home';
    a.textContent = a.classList.contains('small') ? 'Dashboard' : 'Go to your dashboard';
  });
}).catch(() => { /* not signed in: keep the sign-in links */ });

// The developer API waitlist: a quick way to see whether the API is worth building.
const wl = document.getElementById('waitlist-form');
wl?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('waitlist-msg');
  const data = Object.fromEntries(new FormData(wl));
  if (!wl.elements.email.checkValidity() || !data.email.trim()) { msg.textContent = 'Please enter your email.'; msg.dataset.bad = '1'; wl.elements.email.focus(); return; }
  const btn = wl.querySelector('button'); btn.disabled = true;
  try {
    await api.joinWaitlist(data);
    wl.reset();
    msg.dataset.bad = ''; msg.textContent = "You're on the list. We'll email you when the API opens.";
  } catch (err) {
    msg.dataset.bad = '1'; msg.textContent = err.message || "Couldn't join just now. Please try again.";
  } finally { btn.disabled = false; }
});
