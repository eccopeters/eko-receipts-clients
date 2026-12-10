// The optional setup wizard after signing up: business details, logo (with its background
// taken off) and colour, payment details, then a style to start the first document from.
// Every step can be skipped, and "Skip setup" goes straight to picking what to make.
import './fonts.js';
import './docs.css';
import './styles.css';
import './welcome.css';
import { api } from './api.js';
import { ensureFonts } from './fonts.js';
import { calc } from './calc.js';
import { renderSlip, renderA4 } from './templates.js';
import { DEFAULT_COLOR, QUICK_COLORS, normalizeColor, brandOf, brandFaces } from './brand.js';
import { paletteFromImage } from './logocolors.js';
import { prepareLogo, cutoutFrom } from './bgremove.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const DETAILS = ['name', 'owner', 'title', 'phone', 'bank', 'acctName', 'acctNo'];

let biz = { brandColor: DEFAULT_COLOR, headingFont: 'montserrat', handFont: 'caveat', logo: '' };
let step = 0;
let logo = null; // { original, cutout, transparent, pixels } for a newly chosen file
let logoColors = [];
let previewType = 'receipt';

// ---------- preview ----------
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
function sample(type, layout = 'slip') {
  const prefix = biz.docPrefix || 'INV';
  const year = today().slice(0, 4);
  return {
    type, layout, tilt: layout === 'slip', currency: 'NGN',
    number: `${prefix}-${type === 'invoice' ? 'INV' : 'RCT'}-${year}-001`, date: today(), due: 'On receipt', dueDate: '',
    clientName: 'Your client', forLine: 'Your product or service', invoiceRef: '',
    items: [{ desc: 'Your product or service', qty: 2, rate: 15000 }, { desc: 'Delivery', qty: 1, rate: 3000 }],
    discount: 0, taxRate: 0, paidNow: type === 'receipt' ? 33000 : 0, paidBefore: 0, method: 'Bank transfer', reference: '',
    noteShow: false, noteBadge: '', noteText: '',
    terms: type === 'invoice' ? 'Payment is due on receipt of this invoice.' : 'Thank you for your payment.',
  };
}
const draw = (d) => (d.layout === 'a4' ? renderA4 : renderSlip)(d, calc(d), { ...biz, name: biz.name || 'Your business' });

function renderPreview() {
  const el = $('#wiz-doc');
  el.innerHTML = draw(sample(previewType));
  fit($('.wiz-stage'), el);
}
function fit(box, scaler) {
  const inner = scaler.firstElementChild; if (!inner || !inner.offsetWidth) return;
  const s = Math.min(1, (box.clientWidth - 16) / inner.offsetWidth);
  scaler.style.transform = `translateX(-50%) scale(${s})`;
  box.style.height = Math.ceil(inner.offsetHeight * s + 16) + 'px';
}
new ResizeObserver(() => fit($('.wiz-stage'), $('#wiz-doc'))).observe($('.wiz-stage'));

// ---------- steps ----------
function show(n) {
  step = n;
  for (const f of $$('.wiz-step')) f.hidden = +f.dataset.step !== n;
  for (const li of $$('.wiz-steps li')) {
    const k = +li.dataset.step;
    li.classList.toggle('done', k < n); li.classList.toggle('now', k === n);
    if (k === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  }
  $('#skip-all').hidden = n === 3;
  $('.wiz-preview').hidden = n === 3;
  document.body.classList.toggle('wiz-wide', n === 3);
  previewType = n === 2 ? 'invoice' : 'receipt'; // payment details show on invoices
  if (n === 3) drawTemplates(); else renderPreview();
  const first = $(`.wiz-step[data-step="${n}"] input:not([type=hidden]):not(.visually-hidden), .wiz-step[data-step="${n}"] h1, .wiz-step[data-step="${n}"] h2`);
  if (first && first.tagName === 'INPUT' && n === 0) first.focus();
  history.replaceState(null, '', `#${['business', 'logo', 'payment', 'start'][n]}`);
  scrollTo(0, 0);
}

function formError(form, msg) {
  const e = $('.form-error', form);
  e.textContent = msg; e.hidden = !msg;
}
function busy(form, on) {
  for (const b of $$('button', form)) b.disabled = on;
  const sub = $('[type=submit]', form);
  if (sub) sub.textContent = on ? 'Saving…' : 'Continue';
}

// Saving settings replaces all the details, so send everything we have.
async function saveDetails(extra = {}) {
  const payload = Object.fromEntries(DETAILS.map((k) => [k, (biz[k] || '').trim()]));
  Object.assign(payload, extra);
  const saved = await api.saveSettings(payload);
  biz = { ...biz, ...saved };
}

function fillForms() {
  for (const k of DETAILS) {
    const el = $(`[name="${k}"]`);
    if (el) el.value = biz[k] || '';
  }
}

// Typing updates the preview straight away.
for (const k of DETAILS) {
  const el = $(`[name="${k}"]`);
  el.addEventListener('input', () => { biz[k] = el.value; renderPreview(); });
}

$$('.wiz-step').forEach((form) => {
  if (form.tagName !== 'FORM') return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const n = +form.dataset.step;
    formError(form, '');
    if (n === 0 && !(biz.name || '').trim()) { formError(form, 'Enter your business name.'); $('[name=name]').focus(); return; }
    busy(form, true);
    try {
      if (n === 1) await saveLogoStep();
      else await saveDetails();
      show(n + 1);
    } catch (err) {
      formError(form, err.message);
    } finally {
      busy(form, false);
    }
  });
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]'); if (!b) return;
  const act = b.dataset.action;
  if (act === 'back') show(Math.max(0, step - 1));
  else if (act === 'skip-step') show(step + 1);
  else if (act === 'skip-all') show(3);
  else if (act === 'change-logo') $('#wiz-logo').click();
  else if (act === 'color') { biz.brandColor = b.dataset.color; drawSwatches(); renderPreview(); }
});

// ---------- logo ----------
function pickedLogo() {
  if (!logo) return null;
  const cut = $('#choice-cut input').checked && logo.cutout;
  return cut ? logo.cutout : logo.original;
}

async function chooseFile(file) {
  const form = $('.wiz-step[data-step="1"]');
  formError(form, '');
  if (!file) return;
  $('#drop').classList.add('busy');
  try {
    logo = await prepareLogo(file);
    $('#holes').checked = false;
    await showLogoChoice();
    // On the default colour, switch to the logo's main colour.
    if ((normalizeColor(biz.brandColor) || DEFAULT_COLOR) === DEFAULT_COLOR && logoColors[0]) biz.brandColor = logoColors[0];
    drawSwatches(); renderPreview();
  } catch (err) {
    formError(form, err.message);
  } finally {
    $('#drop').classList.remove('busy');
  }
}

async function showLogoChoice() {
  $('#drop').hidden = true;
  $('#logo-choice').hidden = false;
  const has = !!logo.cutout;
  $('#choice-row').hidden = !has;
  $('#holes-row').hidden = !has;
  $('#choice-cut img').src = has ? logo.cutout.url : '';
  $('#choice-orig img').src = logo.original.url;
  $('#choice-cut input').checked = has;
  $('#choice-orig input').checked = !has;
  $('#logo-note').innerHTML = has
    ? 'We took the background off your logo. Pick the one you like.'
    : logo.transparent
      ? `<img class="logo-mini checker" src="${logo.original.url}" alt="Your logo"> Your logo already has a see-through background.`
      : `<img class="logo-mini" src="${logo.original.url}" alt="Your logo"> We couldn't find a plain background to take off, so we'll use it as it is.`;
  await useLogo();
}

// Shows the picked logo on the preview and offers its colours.
async function useLogo() {
  const pick = pickedLogo();
  biz.logo = pick ? pick.url : biz.savedLogo || '';
  logoColors = biz.logo ? await paletteFromImage(biz.logo, 4).catch(() => []) : [];
  drawSwatches(); renderPreview();
}

$('#wiz-logo').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; chooseFile(f); });
const drop = $('#drop');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); chooseFile(e.dataTransfer.files[0]); });
for (const r of $$('[name=logoPick]')) r.addEventListener('change', useLogo);
$('#holes').addEventListener('change', async (e) => {
  if (!logo || !logo.cutout) return;
  e.target.disabled = true;
  try {
    logo.cutout = await cutoutFrom(logo.pixels, logo.cutout.bg, e.target.checked) || logo.cutout;
    $('#choice-cut img').src = logo.cutout.url;
    await useLogo();
  } finally { e.target.disabled = false; }
});

function drawSwatches() {
  const color = normalizeColor(biz.brandColor) || DEFAULT_COLOR;
  const sw = (c, label) => `<button type="button" class="swatch" data-action="color" data-color="${c}" style="background:${c}" aria-label="${label}" title="${label}" aria-pressed="${c === color}"></button>`;
  const fromLogo = $('#wiz-logo-swatches');
  fromLogo.hidden = !logoColors.length;
  fromLogo.innerHTML = logoColors.length ? '<span class="sw-cap">From your logo</span>' + logoColors.map((c) => sw(c, `${c} from your logo`)).join('') : '';
  $('#wiz-swatches').innerHTML = '<span class="sw-cap">Or pick one</span>' + QUICK_COLORS.map(([c, n]) => sw(c, n)).join('');
}

async function saveLogoStep() {
  const pick = pickedLogo();
  if (pick) {
    const saved = await api.uploadLogo(pick.blob);
    biz.logoVersion = saved.logoVersion;
    biz.savedLogo = pick.url;
    logo = null;
  }
  await saveDetails({ brandColor: normalizeColor(biz.brandColor) || DEFAULT_COLOR });
  await ensureFonts(brandFaces(brandOf(biz))).catch(() => {});
}

// ---------- start ----------
const STYLES = [
  { type: 'receipt', layout: 'slip', name: 'Receipt', sub: 'Slip, great for sharing on WhatsApp' },
  { type: 'receipt', layout: 'a4', name: 'Receipt', sub: 'Full page, for printing' },
  { type: 'invoice', layout: 'slip', name: 'Invoice', sub: 'Slip, great for sharing on WhatsApp' },
  { type: 'invoice', layout: 'a4', name: 'Invoice', sub: 'Full page, for printing' },
];
function drawTemplates() {
  const grid = $('#tpl-grid');
  grid.innerHTML = STYLES.map((s) => `<li><a class="tpl" href="/app?new=${s.type}&layout=${s.layout}">
      <div class="thumb"><div class="thumb-scaler"></div></div>
      <span class="tpl-name"><strong>${s.name}</strong><small>${s.sub}</small></span></a></li>`).join('');
  $$('li', grid).forEach((li, i) => {
    const sc = $('.thumb-scaler', li);
    sc.innerHTML = draw(sample(STYLES[i].type, STYLES[i].layout));
    const box = $('.thumb', li);
    const fitThumb = () => {
      const inner = sc.firstElementChild; if (!inner.offsetWidth) return;
      sc.style.transform = `translateX(-50%) scale(${(box.clientWidth - 24) / inner.offsetWidth})`;
    };
    fitThumb(); new ResizeObserver(fitThumb).observe(box);
  });
}

// ---------- start-up ----------
async function start() {
  let user;
  try { ({ user } = await api.me()); } catch (e) {
    if (e.status !== 401) document.documentElement.classList.remove('auth-pending');
    return;
  }
  try {
    const s = await api.getSettings();
    biz = { ...biz, ...s };
    if (!biz.owner && user.name) biz.owner = user.name;
    if (biz.logoVersion) biz.logo = biz.savedLogo = await api.logoDataUrl(biz.logoVersion).catch(() => '');
  } catch { /* start from blanks */ }
  fillForms();
  if (biz.logo) logoColors = await paletteFromImage(biz.logo, 4).catch(() => []);
  drawSwatches();
  document.documentElement.classList.remove('auth-pending');
  await ensureFonts(brandFaces(brandOf(biz))).catch(() => {});
  const at = ['#business', '#logo', '#payment', '#start'].indexOf(location.hash);
  show(at < 0 ? 0 : at);
}
// Links to /welcome#logo etc. while already here switch steps too.
addEventListener('hashchange', () => {
  const at = ['#business', '#logo', '#payment', '#start'].indexOf(location.hash);
  if (at >= 0 && at !== step) show(at);
});
start();
