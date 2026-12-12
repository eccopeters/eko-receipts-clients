// Landing page: renders a real sample receipt with the same template the studio uses,
// and swaps "Sign in" for "Open the studio" when the visitor is already signed in.
import './fonts.js';
import './docs.css';
import './site.css';
import { api } from './api.js';
import { calc } from './calc.js';
import { renderSlip } from './templates.js';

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

document.getElementById('year').textContent = new Date().getFullYear();

const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

api.checkSession().then(() => {
  document.querySelectorAll('[data-signin]').forEach((a) => { a.hidden = true; });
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
