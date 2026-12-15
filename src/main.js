import './fonts.js';
import './docs.css';
import './styles.css';
import { setAccount } from './shell.js';
import { toPng, getFontEmbedCSS } from 'html-to-image';
import { api } from './api.js';
import { ensureFonts } from './fonts.js';
import { initStickerEditor } from './sticker-editor.js';
import { initCustomise } from './customise.js';
import { calc, fmt, num, round2, esc, niceDate } from './calc.js';
import { renderSlip, renderA4 } from './templates.js';
import { paginate } from './pages.js';
import { paletteFromImage } from './logocolors.js';
import { prepareLogo, loadPixels, findBackground, cutoutFrom } from './bgremove.js';
import { INTERVALS } from './dashboard.js';
import { THEMES, SEASONS, themeOf, inSeason, fitsLayout } from './themes.js';
import { autoStamp } from './designs.js';
import { DEFAULT_COLOR, QUICK_COLORS, HEADING_FONTS, HAND_FONTS, normalizeColor, brandOf, brandFaces } from './brand.js';

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const KEY_DRAFT = 'eko.draft.v2';
const loadDraft = () => { try { return JSON.parse(localStorage.getItem(KEY_DRAFT)); } catch { return null; } };
const saveDraft = () => { try { localStorage.setItem(KEY_DRAFT, JSON.stringify(doc)); } catch { /* storage full or blocked */ } };

// Filled in from the server once the signed-in business is known.
const DEFAULT_BIZ = {
  name: '', owner: '', title: '', phone: '', bank: '', acctName: '', acctNo: '', docPrefix: '', payLink: '',
  brandColor: DEFAULT_COLOR, headingFont: 'montserrat', handFont: 'caveat', logoVersion: 0,
  logo: '', // data: URL of the logo, loaded separately (syncLogo)
};
let biz = { ...DEFAULT_BIZ };
let savedList = [];

const status = (msg, ms = 5000) => {
  const s = $('#status'); s.textContent = msg;
  clearTimeout(status.t); status.t = setTimeout(() => { s.textContent = ''; }, ms);
};

// ---------- side panel tabs (the icon rail) ----------
const TABS = ['details', 'design', 'edit', 'stickers', 'brand', 'business'];
const KEY_TAB = 'eko-studio-tab';
function setTab(tab, { focus = false } = {}) {
  if (!TABS.includes(tab)) tab = 'details';
  document.body.dataset.tab = tab;
  document.querySelectorAll('.rail-btn[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
  try { localStorage.setItem(KEY_TAB, tab); } catch { /* private mode */ }
  const ed = document.querySelector('.editor'); if (ed) ed.scrollTop = 0;
  if (tab === 'design') queueTemplateThumbs(0);
  if (focus) {
    const h = document.querySelector(`[data-panel="${tab}"] .panel-head h2`);
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    // On phones the panel sits above the preview: bring it into view.
    if (matchMedia('(max-width: 900px)').matches) document.querySelector('.editor').scrollIntoView({ block: 'start' });
  }
}
setTab((() => { try { return localStorage.getItem(KEY_TAB); } catch { return ''; } })() || 'details');
document.addEventListener('click', (e) => {
  const b = e.target.closest('.rail-btn[data-tab]'); if (b) setTab(b.dataset.tab, { focus: true });
});

function blankDoc(type) {
  return {
    id: null, type, layout: 'slip', template: '', tilt: true, currency: 'NGN', stampHide: false, stampText: '',
    number: '', date: today(), due: 'On receipt', dueDate: '',
    clientName: '', forLine: '', invoiceRef: '',
    items: [{ desc: '', qty: 1, rate: '' }],
    discount: '', taxRate: '',
    paidNow: '', paidBefore: '', method: 'Bank transfer', reference: '',
    noteShow: false, noteBadge: '+$25/mo', noteText: 'Server & security updates, from the 3rd month after launch. Billed separately.',
    terms: type === 'invoice' ? 'Work starts once this invoice is settled. Anything outside this scope is quoted separately.' : 'Thank you for your payment.',
    stickers: [], edits: [],
  };
}

// Server → editor: optional zero amounts show as empty boxes.
function fromServer(d) {
  const blankIfZero = (v) => (num(v) === 0 ? '' : v);
  return {
    ...blankDoc(d.type),
    ...d,
    items: (d.items && d.items.length ? d.items : [{ desc: '', qty: 1, rate: '' }]).map((it) => ({ desc: it.desc || '', qty: it.qty, rate: it.rate })),
    discount: blankIfZero(d.discount), taxRate: blankIfZero(d.taxRate),
    paidNow: blankIfZero(d.paidNow), paidBefore: blankIfZero(d.paidBefore),
    stickers: Array.isArray(d.stickers) ? d.stickers.map((x) => ({ ...x })) : [],
    edits: Array.isArray(d.edits) ? d.edits.map((x) => ({ ...x })) : [],
  };
}

// Editor → server: numbers as numbers, empty rows dropped by the server.
function toServer(d) {
  return {
    type: d.type, number: (d.number || '').trim(), date: d.date, layout: d.layout, template: d.template || '', tilt: !!d.tilt, currency: d.currency,
    stampHide: !!d.stampHide, stampText: (d.stampText || '').trim(),
    due: d.due, dueDate: d.type === 'invoice' ? d.dueDate || '' : '', clientName: d.clientName, forLine: d.forLine, invoiceRef: d.invoiceRef,
    items: d.items.map((it) => ({ desc: it.desc, qty: num(it.qty), rate: num(it.rate) })),
    discount: num(d.discount), taxRate: num(d.taxRate), paidNow: num(d.paidNow), paidBefore: num(d.paidBefore),
    method: d.method, reference: d.reference, noteShow: !!d.noteShow, noteBadge: d.noteBadge, noteText: d.noteText, terms: d.terms,
    stickers: (d.stickers || []).map(({ kind, x, y, size, rot, color, text, src, font, fs, bold, italic, align, bg }) => ({ kind, x: num(x), y: num(y), size: num(size), rot: num(rot), color: color || '', text: text || '',
      ...(kind === 'image' ? { src } : {}), ...(kind === 'textbox' ? { font: font || 'body', fs: num(fs) || 22, bold: !!bold, italic: !!italic, align: align || 'left', bg: bg || '' } : {}) })),
    edits: (d.edits || []).map((e) => ({ ...e })),
  };
}

let doc = loadDraft() || blankDoc('invoice');
if (!Array.isArray(doc.items) || !doc.items.length) doc.items = [{ desc: '', qty: 1, rate: '' }];
if (!Array.isArray(doc.stickers)) doc.stickers = [];
if (!Array.isArray(doc.edits)) doc.edits = [];

async function fillNumber() {
  if (doc.number) return;
  // The studio may move on to another document (or type) before the answer comes back.
  const asked = doc, type = doc.type;
  try {
    const { number } = await api.nextNumber(type, doc.date);
    if (doc === asked && doc.type === type && !doc.number) { doc.number = number; form.elements.number.value = number; changed(); }
  } catch (e) { status(e.message); }
}

// ---------- preview ----------
const docEl = $('#doc'), scaler = $('#scaler'), stage = $('#stage');
// Set up once the form exists (below); renderPreview() checks for it.
let stickerEd = null, customEd = null;
docEl.classList.add('studio-doc'); // stickers can be grabbed here, not on the share page
// Free plan: new documents, and saved ones made on Free, carry the watermark.
// Their PDFs and PNGs are made by the server so the watermark is part of the picture.
const marked = () => !!plan && plan.plan !== 'pro' && (!doc.id || !!doc.watermark);
function renderPreview() {
  const c = calc(doc);
  const opts = { watermark: marked() };
  document.body.classList.toggle('wm-lock', marked());
  opts.tagEdits = true; // each part of the design knows its place, for Customise
  docEl.innerHTML = doc.layout === 'a4' ? renderA4(doc, c, biz, opts) : renderSlip(doc, c, biz, opts);
  if (doc.layout === 'a4') paginate(docEl); // a long list tightens, then goes onto more pages
  if (stickerEd) stickerEd.decorate();
  if (customEd) customEd.decorate();
  fitPreview();
  renderTotals(c);
  const stampEl = document.querySelector('input[name="stampText"]'); if (stampEl) stampEl.placeholder = autoStamp(doc, c);
  const kind = doc.type === 'receipt' ? 'Receipt' : 'Invoice';
  $('#tb-title').innerHTML = `${kind}${doc.number ? ` <b>${esc(doc.number)}</b>` : ''}${doc.clientName ? ` · ${esc(doc.clientName)}` : ''}`;
}
function fitPreview() {
  const inner = docEl.firstElementChild; if (!inner) return;
  if (docEl.dataset.pgPending && inner.offsetHeight) { renderPreview(); return; } // drawn while hidden
  const pad = 40;
  const avail = Math.max(200, stage.clientWidth - pad);
  const s = Math.min(1, avail / inner.offsetWidth);
  scaler.style.transform = `scale(${s})`;
  docEl.style.setProperty('--ui', String(1 / s)); // sticker handles stay the same size on screen
  stage.style.height = (docEl.offsetHeight * s + pad) + 'px'; // every page
}
new ResizeObserver(() => fitPreview()).observe(stage);
// Brand fonts can arrive after the first draw and change where the pages break.
document.fonts?.addEventListener?.('loadingdone', () => { if (docEl.classList.contains('pg-many') || docEl.querySelector('.pg-tight-1, .pg-tight-2')) renderPreview(); });

function renderTotals(c) {
  const cur = doc.currency;
  let h = `<dt>Subtotal</dt><dd>${fmt(c.subtotal, cur)}</dd>`;
  if (c.discount) h += `<dt>Discount</dt><dd>−${fmt(c.discount, cur)}</dd>`;
  if (c.tax) h += `<dt>Tax (${c.taxRate}%)</dt><dd>${fmt(c.tax, cur)}</dd>`;
  h += `<dt class="grand">Total</dt><dd class="grand">${fmt(c.total, cur)}</dd>`;
  $('#totals').innerHTML = h;
  if (doc.type === 'receipt') {
    $('#pay-hint').textContent = c.overpaid
      ? `Paid ${fmt(c.paidToDate, cur)} is more than the total by ${fmt(c.overpaid, cur)}.`
      : `Paid to date ${fmt(c.paidToDate, cur)} (${c.pct}%). Balance ${fmt(c.balance, cur)}.`;
  }
}

// ---------- form ----------
const form = $('#form');
stickerEd = initStickerEditor({ panel: $('#stk-panel'), docEl, getDoc: () => doc, getBiz: () => biz, changed, status, onSelect: (i) => { if (i !== -1 && customEd) customEd.deselect(); } });
customEd = initCustomise({ panel: $('#ed-panel'), docEl, getDoc: () => doc, getBiz: () => biz, changed, status, goToField, stickers: stickerEd });
// Customise points at the form field a part's words come from.
function goToField(f) {
  let el = null;
  if (f.startsWith('biz:')) { setTab('business'); el = form.elements['b_' + f.slice(4)]; }
  else if (f.startsWith('item:')) { setTab('details'); el = document.querySelector(`.item-row[data-i="${+f.slice(5)}"] .desc`); }
  else if (f === 'stampText') { setTab('design'); el = form.elements.stampText; }
  else { setTab('details'); el = f === 'details' ? null : form.elements[f]; }
  if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }
}
const FIELDS = ['stampText', 'number', 'date', 'dueDate', 'due', 'currency', 'clientName', 'forLine', 'invoiceRef', 'discount', 'taxRate', 'paidNow', 'paidBefore', 'method', 'reference', 'noteBadge', 'noteText', 'terms'];
const BIZ_FIELDS = ['name', 'owner', 'title', 'phone', 'bank', 'acctName', 'acctNo', 'docPrefix', 'payLink'];

// ---------- brand ----------
const BRAND_FIELDS = ['brandColor', 'headingFont', 'handFont'];
const SWATCHES = QUICK_COLORS;
const brandFonts = () => ensureFonts(brandFaces(brandOf(biz)));

$('[name="br_headingFont"]').innerHTML = Object.entries(HEADING_FONTS).map(([k, f]) => `<option value="${k}">${esc(f.label)}</option>`).join('');
$('[name="br_handFont"]').innerHTML = Object.entries(HAND_FONTS).map(([k, f]) => `<option value="${k}">${esc(f.label)}</option>`).join('');
$('#swatches').innerHTML = SWATCHES.map(([c, n]) => `<button type="button" class="swatch" data-action="swatch" data-color="${c}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="false"></button>`).join('');

function fillBrand() {
  const color = normalizeColor(biz.brandColor) || DEFAULT_COLOR;
  form.elements.br_color.value = color.toLowerCase();
  if (document.activeElement !== form.elements.br_colorHex) {
    form.elements.br_colorHex.value = color;
    form.elements.br_colorHex.removeAttribute('aria-invalid');
  }
  form.elements.br_headingFont.value = HEADING_FONTS[biz.headingFont] ? biz.headingFont : 'montserrat';
  form.elements.br_handFont.value = HAND_FONTS[biz.handFont] ? biz.handFont : 'caveat';
  $$('#swatches .swatch, #logo-swatches .swatch').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === color)));
  renderLogoUi();
}

function brandChanged() {
  fillBrand();
  renderPreview();
  if (stickerEd) stickerEd.refresh();
  if (customEd) customEd.refresh();
  brandFonts().then(() => renderPreview());
  queueBizSave();
}

function setBrandColor(c) {
  const color = normalizeColor(c);
  if (!color) return;
  biz.brandColor = color;
  brandChanged();
}

/** Handles input in the brand card. */
function brandInput(t) {
  if (t.name === 'br_color') setBrandColor(t.value);
  else if (t.name === 'br_colorHex') {
    const color = normalizeColor(t.value);
    t.setAttribute('aria-invalid', String(!color && t.value.trim() !== ''));
    if (color && color !== biz.brandColor) setBrandColor(color);
  } else if (t.name === 'br_headingFont' || t.name === 'br_handFont') {
    biz[t.name === 'br_headingFont' ? 'headingFont' : 'handFont'] = t.value;
    brandChanged();
  }
}
form.elements.br_colorHex.addEventListener('blur', () => fillBrand());

// Colours taken from the logo, offered as swatches. Worked out once per logo version.
let logoPalette = [];
let palette = { version: -1, done: Promise.resolve([]) };
function renderLogoColors() {
  $('#logo-colors').hidden = !logoPalette.length;
  const color = normalizeColor(biz.brandColor) || DEFAULT_COLOR;
  $('#logo-swatches').innerHTML = logoPalette.map((c) => `<button type="button" class="swatch" data-action="swatch" data-color="${c}" style="background:${c}" aria-label="${c} from your logo" title="${c} from your logo" aria-pressed="${c === color}"></button>`).join('');
}
function logoColors() {
  const v = biz.logo ? biz.logoVersion || 0 : 0;
  if (palette.version !== v) {
    const src = biz.logo;
    palette = { version: v, done: (src ? paletteFromImage(src, 4) : Promise.resolve([])).then((p) => {
      if (palette.version === v) { logoPalette = p; renderLogoColors(); }
      return p;
    }) };
  }
  return palette.done;
}
// After a new logo: on the default colour, switch to the logo's main colour.
async function matchBrandToLogo() {
  const [top] = await logoColors();
  const current = normalizeColor(biz.brandColor) || DEFAULT_COLOR;
  if (top && current === DEFAULT_COLOR && top !== DEFAULT_COLOR) {
    keepBrandHint = true;
    setBrandColor(top);
    return top;
  }
  return '';
}

// Background removal: a logo on a plain colour gets that colour taken off.
let logoBg = null; // { version, color, pixels } of the shown logo when it has a plain background
let keptOriginal = null; // { blob } of the logo before its background was taken off, for undo
async function checkLogoBackground() {
  const v = biz.logoVersion || 0, src = biz.logo;
  logoBg = null; $('#logo-cutout').hidden = true;
  if (!src) return;
  try {
    const px = await loadPixels(src);
    const bg = findBackground(px);
    if ((biz.logoVersion || 0) !== v || !bg || !bg.color) return;
    logoBg = { version: v, color: bg.color, pixels: px };
    $('#logo-cutout').hidden = false;
  } catch { /* leave the button hidden */ }
}
async function saveLogoBlob(blob) {
  const saved = await api.uploadLogo(blob);
  biz = { ...biz, logoVersion: saved.logoVersion };
  await syncLogo();
}
async function removeLogoBackground(btn) {
  if (!logoBg) return;
  btn.disabled = true;
  const hint = $('#brand-hint');
  try {
    const original = await (await fetch(biz.logo)).blob();
    const cut = await cutoutFrom(logoBg.pixels, logoBg.color, false);
    if (!cut) { hint.textContent = 'There was nothing left after taking the background off, so we kept your logo as it is.'; return; }
    await saveLogoBlob(cut.blob);
    keptOriginal = { blob: original };
    hint.innerHTML = 'Background removed. <button type="button" class="link-btn" data-action="logo-undo-cutout">Undo</button>';
  } catch (e) {
    hint.textContent = 'Could not remove the background: ' + e.message;
  } finally {
    btn.disabled = false;
  }
}
async function undoLogoCutout() {
  if (!keptOriginal) return;
  const hint = $('#brand-hint');
  try {
    await saveLogoBlob(keptOriginal.blob);
    keptOriginal = null;
    hint.textContent = 'Your logo is back as you uploaded it.';
  } catch (e) {
    hint.textContent = 'Could not put it back: ' + e.message;
  }
}

function renderLogoUi() {
  const box = $('#logo-preview');
  box.innerHTML = biz.logo ? `<img src="${esc(biz.logo)}" alt="Your logo">` : `<span>${biz.logoVersion ? 'Loading…' : 'No logo yet'}</span>`;
  $('#logo-remove').hidden = !biz.logoVersion;
}

// Loads the logo the server has, once per version, as a data: URL.
let logoShown = 0;
let logoLoading = null;
async function syncLogo() {
  const v = biz.logoVersion || 0;
  if (v === logoShown || logoLoading === v) return;
  if (!v) { biz.logo = ''; logoShown = 0; renderLogoUi(); renderPreview(); logoColors(); checkLogoBackground(); return; }
  logoLoading = v;
  renderLogoUi();
  try {
    const url = await api.logoDataUrl(v);
    if ((biz.logoVersion || 0) !== v) return; // a newer logo arrived meanwhile
    biz.logo = url; logoShown = v;
  } catch (e) {
    status('Could not load your logo: ' + e.message);
  } finally {
    if (logoLoading === v) logoLoading = null;
  }
  renderLogoUi(); renderPreview();
  logoColors();
  checkLogoBackground();
}

$('#logo-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const hint = $('#brand-hint');
  const btn = e.target.closest('.file-btn');
  btn.classList.add('busy');
  hint.textContent = 'Getting your logo ready…';
  try {
    // Big files are shrunk, and a plain background is taken off automatically (with undo).
    const prep = await prepareLogo(file);
    hint.textContent = 'Uploading…';
    await saveLogoBlob((prep.cutout || prep.original).blob);
    keptOriginal = prep.cutout ? { blob: prep.original.blob } : null;
    const matched = await matchBrandToLogo();
    hint.innerHTML = (prep.cutout
      ? 'Logo saved. We took its background off so it blends into your documents. <button type="button" class="link-btn" data-action="logo-undo-cutout">Keep the background</button>'
      : 'Logo saved. It is on every document now.')
      + (matched ? ` We matched your brand colour to it (${matched}).` : '');
  } catch (err) {
    hint.textContent = 'Logo not saved: ' + err.message;
  } finally {
    btn.classList.remove('busy');
  }
});

async function removeLogo() {
  if (!confirm('Remove your logo from every document?')) return;
  try {
    const saved = await api.deleteLogo();
    biz = { ...biz, logoVersion: saved.logoVersion };
    await syncLogo();
    $('#brand-hint').textContent = 'Logo removed. Documents show your business name instead.';
    $('#logo-file').focus();
  } catch (e) { $('#brand-hint').textContent = 'Not removed: ' + e.message; }
}

// ---------- plan (Free / Pro) ----------
let plan = null;
const planDialog = $('#plan-dialog');
// Months and renewals are counted in Lagos time on the server.
const longDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' });
const money = (p) => new Intl.NumberFormat('en', { style: 'currency', currency: p.currency, minimumFractionDigits: Number.isInteger(p.amount) ? 0 : 2 }).format(p.amount);

async function refreshPlan() {
  try {
    const was = plan && plan.plan;
    plan = await api.billing(); renderPlan();
    if (was !== plan.plan) renderPreview();
  } catch { /* keep what we have */ }
}

function renderPlan() {
  const pill = $('#plan-pill');
  if (!plan) { pill.hidden = true; return; }
  const pro = plan.plan === 'pro';
  const used = Math.min(plan.used, plan.limit || 0);
  pill.hidden = false;
  pill.classList.toggle('pro', pro);
  pill.classList.toggle('full', !pro && plan.used >= plan.limit);
  pill.textContent = pro ? 'Pro' : `${used} of ${plan.limit} this month`;
  pill.setAttribute('aria-label', pro ? 'Your plan: Pro' : `Free plan: ${used} of ${plan.limit} documents used this month`);
  $('#plan-body').innerHTML = planBodyHtml(plan);
}

function planBodyHtml(p) {
  if (p.plan === 'pro') {
    if (p.complimentary) return '<p class="plan-status">You have <b>Pro</b> on the house: unlimited invoices and receipts.</p>';
    if (p.cancelAtPeriodEnd) {
      return `<p class="plan-status">You're on <b>Pro</b> until <b>${longDate(p.paidUntil)}</b>. It won't renew, so after that you'll be back on Free.</p>
        ${p.canManage && p.available ? `<button type="button" class="btn primary" data-action="upgrade">Subscribe again, ${esc(money(p.price))} a month</button>
        <p class="plan-fine">You're charged now, and the new month starts when your current one ends.</p>` : ''}`;
    }
    return `<p class="plan-status">You're on <b>Pro</b>: unlimited invoices and receipts. It renews on <b>${longDate(p.paidUntil)}</b> for ${esc(money(p.price))}.</p>
      ${p.canManage ? `<button type="button" class="btn ghost danger" data-action="cancel-plan">Cancel subscription</button>
      <p class="plan-fine">If you cancel, you keep Pro until ${longDate(p.paidUntil)}.</p>` : ''}`;
  }
  const used = Math.min(p.used, p.limit);
  const full = p.used >= p.limit;
  let action;
  if (!p.available) action = '<p class="plan-fine">Upgrading isn\'t open yet. It\'s coming soon.</p>';
  else if (!p.canManage) action = '<p class="plan-fine">Only the business owner can upgrade. Ask them to.</p>';
  else action = `<button type="button" class="btn primary" data-action="upgrade">Upgrade to Pro</button>
    <p class="plan-fine">You pay on Flutterwave's secure page. Renews monthly; cancel anytime.</p>`;
  return `${p.lapsed ? '<p class="plan-status">Your Pro plan has ended, so you\'re back on Free.</p>' : ''}
    <div class="plan-meter${full ? ' full' : ''}" role="progressbar" aria-label="Free documents used this month" aria-valuemin="0" aria-valuemax="${p.limit}" aria-valuenow="${used}"><span style="width:${Math.round((used / p.limit) * 100)}%"></span></div>
    <p class="plan-usage"><b>${used} of ${p.limit}</b> free documents used this month. ${full ? 'You can make new ones again on' : 'The count starts again on'} ${longDate(p.resetsAt)}. Editing and downloading are always free.</p>
    <div class="plan-offer">
      <h3><span>Pro</span><span class="price">${esc(money(p.price))}<small> / month</small></span></h3>
      <ul><li>Unlimited new invoices and receipts</li><li>No watermark on your documents</li><li>Invite your team</li><li>Repeating invoices, emailed for you</li><li>Cancel anytime, and keep Pro to the end of the month</li></ul>
      ${action}
    </div>`;
}

function openPlan(note = '', good = false) {
  const n = $('#plan-note');
  n.textContent = note; n.hidden = !note; n.classList.toggle('good', good);
  renderPlan();
  if (!planDialog.open) planDialog.showModal();
}
planDialog.addEventListener('close', () => { $('#plan-note').hidden = true; });

async function upgrade(btn) {
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Opening Flutterwave…';
  try {
    saveDraft(); // the open document is still here after paying
    const { link } = await api.checkout();
    location.href = link;
  } catch (e) {
    btn.disabled = false; btn.textContent = label;
    openPlan(e.message);
  }
}

async function cancelPlan(btn) {
  if (!confirm(`Cancel Pro? You keep it until ${longDate(plan.paidUntil)}, then you're back on Free.`)) return;
  btn.disabled = true;
  try {
    plan = await api.cancelPlan();
    openPlan(`Cancelled. You won't be charged again, and you keep Pro until ${longDate(plan.paidUntil)}.`, true);
  } catch (e) {
    btn.disabled = false;
    openPlan(e.message);
  }
}

// Flutterwave sends people back to /app?billing=return&status=…&tx_ref=…&transaction_id=…
async function handleBillingReturn() {
  const q = new URLSearchParams(location.search);
  if (q.get('billing') !== 'return') return;
  history.replaceState(null, '', location.pathname);
  const txRef = q.get('tx_ref');
  if (!txRef) return;
  openPlan('Checking your payment…');
  try {
    const r = await api.confirmPayment(q.get('status') === 'cancelled' ? '' : q.get('transaction_id'), txRef);
    plan = r;
    if (r.upgraded) openPlan('Payment received. Welcome to Pro!', true);
    else if (r.paymentStatus === 'cancelled') openPlan("Payment cancelled. You're still on Free.");
    else if (r.paymentStatus === 'pending') openPlan("Your payment is still being processed. You'll switch to Pro as soon as Flutterwave confirms it.");
    else openPlan("The payment didn't go through. You can try again.");
  } catch (e) { openPlan(e.message); }
}

function fillForm() {
  $$('input[name="type"]').forEach((r) => { r.checked = r.value === doc.type; });
  $$('input[name="layout"]').forEach((r) => { r.checked = r.value === doc.layout; });
  renderTemplatePicks();
  FIELDS.forEach((f) => { const el = form.elements[f]; if (el) el.value = doc[f] ?? ''; });
  form.elements.tilt.checked = !!doc.tilt;
  form.elements.noteShow.checked = !!doc.noteShow;
  form.elements.stampShow.checked = !doc.stampHide;
  fillBiz();
  renderItems();
  applyVisibility();
  renderPreview();
  if (stickerEd) stickerEd.refresh();
  if (customEd) customEd.refresh();
  setSaveState(doc.id ? 'saved' : 'new');
}
// Templates on offer: the plain look, the full designs, and seasonal ones while their
// season is on (or when this document already uses one). A design is drawn for one
// layout, so its caption says which.
function renderTemplatePicks() {
  const cur = themeOf(doc.template).id;
  const list = THEMES.filter((t) => !t.season || inSeason(t.season) || t.id === cur);
  const brand = normalizeColor(biz.brandColor) || DEFAULT_COLOR;
  const caption = (t) => (t.season ? SEASONS[t.season].name : t.design ? (t.layout === 'a4' ? 'A4 page' : 'Slip') : '');
  $('#tpl-picks').innerHTML = list.map((t) => `<label class="tpl-pick${t.design ? ' is-design' : ''}" title="${esc(t.blurb)}">
      <input type="radio" name="template" value="${t.id}"${t.id === cur ? ' checked' : ''}>
      <span class="tp-sw${t.season ? ' xmas' : ''}${t.design ? ' tp-' + t.id : ''}" style="--sw:${esc(t.color || brand)};background-color:${esc(t.color || brand)}" aria-hidden="true"><span class="tp-live"></span></span>
      <span>${esc(t.name)}${caption(t) ? `<small>${caption(t)}</small>` : ''}</span>
    </label>`).join('');
  queueTemplateThumbs();
}

// Each tile shows this document drawn in that template, shrunk to fit. They are redrawn a
// moment after a change, and only while the Templates tab is open.
function queueTemplateThumbs(delay = 350) { // also called from setTab, before this file has run
  clearTimeout(queueTemplateThumbs.t);
  queueTemplateThumbs.t = setTimeout(drawTemplateThumbs, delay);
}
new ResizeObserver(() => $$('#tpl-picks .tp-live').forEach(fitThumb)).observe($('#tpl-picks'));
function drawTemplateThumbs() {
  if (document.body.dataset.tab !== 'design') return;
  const c = calc(doc);
  $$('#tpl-picks .tpl-pick').forEach((pick) => {
    const live = pick.querySelector('.tp-live'); if (!live) return;
    const th = themeOf(pick.querySelector('input').value);
    const d = { ...doc, template: th.id, layout: th.design ? th.layout : doc.layout, tilt: false, stickers: [] };
    live.innerHTML = d.layout === 'a4' ? renderA4(d, c, biz) : renderSlip(d, c, biz);
    fitThumb(live);
  });
}
function fitThumb(live) {
  const inner = live.firstElementChild, box = live.parentElement;
  if (!inner || !inner.offsetWidth || !box.clientWidth) return;
  // The whole page, as large as fits, centred.
  const s = Math.min(box.clientWidth / inner.offsetWidth, box.clientHeight / inner.offsetHeight);
  live.style.transform = `translate(${(box.clientWidth - inner.offsetWidth * s) / 2}px, ${(box.clientHeight - inner.offsetHeight * s) / 2}px) scale(${s})`;
  box.classList.add('has-live');
}

function fillBiz() { BIZ_FIELDS.forEach((f) => { form.elements['b_' + f].value = biz[f] ?? ''; }); fillBrand(); }
function applyVisibility() {
  $$('[data-show]').forEach((el) => { el.hidden = el.dataset.show !== doc.type; });
  $('.note-fields').classList.toggle('on', !!doc.noteShow);
  form.elements.tilt.closest('label').hidden = doc.layout !== 'slip';
  form.elements.stampText.disabled = !!doc.stampHide;
}

function renderItems() {
  $('#items').innerHTML = doc.items.map((it, i) => `
    <div class="item-row" data-i="${i}">
      <input class="desc" data-k="desc" value="${esc(it.desc)}" placeholder="Item description" aria-label="Item ${i + 1} description">
      <input data-k="qty" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.qty)}" placeholder="Qty" title="Quantity" aria-label="Item ${i + 1} quantity">
      <input data-k="rate" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.rate)}" placeholder="Price" title="Price per item" aria-label="Item ${i + 1} price">
      <span class="amt" data-amt>${fmt(num(it.qty) * num(it.rate), doc.currency)}</span>
      <span class="row-tools">
        <button type="button" class="icon-btn" data-move="-1" aria-label="Move item ${i + 1} up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="icon-btn" data-move="1" aria-label="Move item ${i + 1} down" ${i === doc.items.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="icon-btn del" data-del aria-label="Remove item ${i + 1}">✕</button>
      </span>
    </div>`).join('');
}

let draftTimer = null;
function changed() {
  renderPreview();
  queueTemplateThumbs(600);
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 250);
  queueAutoSave();
}

// ---------- auto-save ----------
// A document saves itself a moment after each change. A new one does too, once it has
// something worth keeping (a client or an item): saving it the first time counts towards the
// plan, so trying looks on a blank page doesn't. Until then it is kept in this browser.
const AUTO_DELAY = 1200, NEW_DELAY = 2500;
const worthSaving = (d) => !!(d.clientName || '').trim() || d.items.some((it) => (it.desc || '').trim());
let autoTimer = null, autoDoc = null, autoBusy = false, autoAgain = false;
function setSaveState(state, msg = '') {
  const el = $('#save-state'); if (!el) return;
  const text = { new: 'Not saved yet', dirty: 'Unsaved changes', saving: 'Saving…', saved: 'All changes saved', error: `Couldn't save: ${msg}` }[state] || '';
  el.textContent = text; el.dataset.state = state; el.title = state === 'error' ? msg : state === 'saved' ? 'Changes save themselves as you work.' : '';
}
function queueAutoSave() {
  if (autoTimer && autoDoc && autoDoc !== doc) runAutoSave(); // another document's change is still waiting
  if (!doc.id && doc.noAutoCreate) { setSaveState('error', doc.noAutoCreate); return; }
  if (!doc.id && !worthSaving(doc)) { setSaveState('new'); return; }
  autoDoc = doc;
  setSaveState('dirty');
  clearTimeout(autoTimer);
  autoTimer = setTimeout(runAutoSave, doc.id ? AUTO_DELAY : NEW_DELAY);
}
async function runAutoSave() {
  clearTimeout(autoTimer); autoTimer = null;
  const d = autoDoc; if (!d) return;
  if (autoBusy || saving) { autoAgain = true; return; }
  if (!d.id && (!worthSaving(d) || d.noAutoCreate)) return;
  autoBusy = true; setSaveState('saving');
  const body = toServer(d);
  const creating = !d.id;
  try {
    const saved = creating ? await api.createDocument(body) : await api.updateDocument(d.id, body);
    if (creating) {
      // Keep editing the same object: the person may still be typing.
      d.id = saved.id; d.watermark = saved.watermark;
      if (d === doc) { saveDraft(); renderPreview(); status(`Saved as ${saved.number}. Changes now save themselves.`); }
      refreshPlan(); refreshClients();
    }
    if (!d.number && saved.number) { d.number = saved.number; if (d === doc) form.elements.number.value = saved.number; }
    const lost = [];
    if (body.template && !('template' in saved)) lost.push('the template');
    if (body.stickers.length && !('stickers' in saved)) lost.push('the stickers');
    if (lost.length) setSaveState('error', `the server didn't keep ${lost.join(' or ')}: it needs updating`);
    else if (!autoTimer) setSaveState(d === doc ? 'saved' : (doc.id ? 'dirty' : 'new'));
    if (!drawer.hidden) refreshSaved();
  } catch (e) {
    // A new document that can't be made (monthly limit, number taken) waits for the Save button,
    // which explains what to do, rather than trying again on every key press.
    const why = creating && e.status === 402 ? 'monthly limit reached. Press Save to see your options' : e.message;
    if (creating) d.noAutoCreate = why;
    setSaveState('error', why);
  } finally {
    autoBusy = false;
    if (autoAgain) { autoAgain = false; runAutoSave(); }
  }
}
// Leaving or hiding the page: save now rather than lose the last change.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && autoTimer) runAutoSave(); });
addEventListener('beforeunload', (e) => { if (autoTimer || autoBusy) { runAutoSave(); e.preventDefault(); e.returnValue = ''; } });

let bizTimer = null;
let keepBrandHint = false; // the logo-match note stays up through the save it triggers
function queueBizSave() {
  clearTimeout(bizTimer);
  bizTimer = setTimeout(async () => {
    // An empty prefix isn't sent, so the server keeps the current one while it's being retyped.
    const payload = Object.fromEntries([...BIZ_FIELDS, ...BRAND_FIELDS].map((f) => [f, biz[f]]));
    payload.docPrefix = (biz.docPrefix || '').trim() || undefined;
    try {
      const saved = await api.saveSettings(payload);
      biz = { ...biz, ...saved };
      syncLogo();
      if (document.activeElement !== form.elements.b_docPrefix) form.elements.b_docPrefix.value = saved.docPrefix;
      if (document.activeElement !== form.elements.b_payLink) form.elements.b_payLink.value = saved.payLink || '';
      $('#biz-hint').textContent = 'Saved on the server and used on every document.';
      if (!keepBrandHint) $('#brand-hint').textContent = 'Saved. Used on every document.';
      keepBrandHint = false;
    }
    catch (e) { $('#biz-hint').textContent = $('#brand-hint').textContent = 'Not saved: ' + e.message; }
  }, 700);
}

form.addEventListener('input', (e) => {
  const t = e.target;
  if (t.closest('#stk-panel')) return; // the sticker tools keep their own settings
  const row = t.closest('.item-row');
  if (row) {
    const i = +row.dataset.i;
    doc.items[i][t.dataset.k] = t.value;
    $('[data-amt]', row).textContent = fmt(num(doc.items[i].qty) * num(doc.items[i].rate), doc.currency);
    return changed();
  }
  if (t.name === 'type') return switchType(t.value);
  if (t.name === 'layout') {
    doc.layout = t.value;
    // A design drawn for the other layout gives way to the plain look.
    if (!fitsLayout(themeOf(doc.template), doc.layout)) { doc.template = ''; renderTemplatePicks(); }
    applyVisibility(); return changed();
  }
  if (t.name === 'template') {
    doc.template = t.value;
    const th = themeOf(t.value);
    if (th.design && th.layout !== doc.layout) {
      doc.layout = th.layout;
      $$('input[name="layout"]').forEach((r) => { r.checked = r.value === doc.layout; });
      applyVisibility();
    }
    return changed();
  }
  if (t.name === 'tilt') doc.tilt = t.checked;
  else if (t.name === 'stampShow') { doc.stampHide = !t.checked; applyVisibility(); }
  else if (t.name === 'noteShow') { doc.noteShow = t.checked; applyVisibility(); }
  else if (t.name && t.name.startsWith('b_')) { biz[t.name.slice(2)] = t.value; queueBizSave(); }
  else if (t.name && t.name.startsWith('br_')) { brandInput(t); return; }
  else if (t.name === 'dueDate') {
    // Keep the printed "Due" in step with the date, unless it was typed by hand.
    const before = doc.dueDate ? niceDate(doc.dueDate) : '';
    if (!doc.due || doc.due === 'On receipt' || doc.due === before) {
      doc.due = t.value ? niceDate(t.value) : 'On receipt';
      form.elements.due.value = doc.due;
    }
    doc.dueDate = t.value;
  }
  else if (FIELDS.includes(t.name)) {
    doc[t.name] = t.value;
    if (t.name === 'currency') renderItems();
  }
  changed();
});

$('#items').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  const i = +btn.closest('.item-row').dataset.i;
  if (btn.hasAttribute('data-del')) {
    doc.items.splice(i, 1);
    if (!doc.items.length) doc.items.push({ desc: '', qty: 1, rate: '' });
  } else if (btn.dataset.move) {
    const j = i + +btn.dataset.move;
    if (j < 0 || j >= doc.items.length) return;
    [doc.items[i], doc.items[j]] = [doc.items[j], doc.items[i]];
  }
  renderItems(); changed();
});

function switchType(type) {
  if (doc.type === type) return;
  doc.type = type;
  if ((type === 'receipt' && /-INV-/.test(doc.number)) || (type === 'invoice' && /-RCT-/.test(doc.number))) doc.number = '';
  fillForm(); changed(); fillNumber();
}

$$('[data-pay]').forEach((b) => b.addEventListener('click', () => {
  const c = calc(doc);
  const v = b.dataset.pay === 'balance' ? Math.max(0, c.total - c.paidBefore) : c.total * (+b.dataset.pay) / 100;
  doc.paidNow = String(round2(v));
  form.elements.paidNow.value = doc.paidNow;
  changed();
}));

// ---------- actions ----------
let saving = false;
async function saveDoc() {
  if (saving) return false;
  saving = true;
  // An automatic save may be making this document right now: wait, so it isn't made twice.
  while (autoBusy) await new Promise((r) => setTimeout(r, 100));
  clearTimeout(autoTimer); autoTimer = null; autoAgain = false;
  setSaveState('saving');
  try {
    const body = toServer(doc);
    let saved;
    if (doc.id) {
      try { saved = await api.updateDocument(doc.id, body); }
      catch (e) { if (e.status !== 404) throw e; saved = await api.createDocument(body); } // deleted elsewhere: save as new
    } else {
      saved = await api.createDocument(body);
    }
    // A server older than the design and sticker features drops them without a word.
    // Keep the editor as the person left it and say so, rather than quietly reverting.
    const lost = [];
    if (body.template && !('template' in saved)) lost.push('template');
    if (body.stickers.length && !('stickers' in saved)) lost.push('stickers');
    doc = fromServer(saved);
    if (lost.includes('template')) { doc.template = body.template; doc.layout = body.layout; }
    if (lost.includes('stickers')) doc.stickers = body.stickers.map((x) => ({ ...x }));
    saveDraft(); fillForm();
    if (lost.length) {
      status(`Saved ${doc.number}, but the server didn't keep the ${lost.join(' or ')}: it is running an old version and needs updating.`, 15000);
      setSaveState('error', `the server didn't keep the ${lost.join(' or ')}`);
    } else { status(`Saved ${doc.number}. From now on, changes save themselves.`); setSaveState('saved'); }
    refreshSaved();
    refreshPlan();
    refreshClients();
    return true;
  } catch (e) {
    status(e.message);
    setSaveState('error', e.message);
    if (e.status === 409) form.elements.number.focus();
    if (e.status === 402) { await refreshPlan(); openPlan(e.message); }
    return false;
  } finally { saving = false; }
}

function newDoc(type) {
  doc = blankDoc(type); saveDraft(); fillForm(); fillNumber();
  status(`New ${type}.`);
  form.elements.clientName.focus();
}

async function receiptFromInvoice() {
  const inv = doc;
  if (!inv.number) { status('Give the invoice a number first.'); return; }
  const r = blankDoc('receipt');
  Object.assign(r, {
    layout: inv.layout, template: inv.template || '', tilt: inv.tilt, currency: inv.currency,
    clientName: inv.clientName, invoiceRef: inv.number,
    items: inv.items.map((it) => ({ ...it })), discount: inv.discount, taxRate: inv.taxRate,
    noteShow: inv.noteShow, noteBadge: inv.noteBadge, noteText: inv.noteText,
    stickers: (inv.stickers || []).map((x) => ({ ...x })),
    edits: (inv.edits || []).map((x) => ({ ...x })),
  });
  try {
    const earlier = await api.listDocuments({ type: 'receipt', invoice_ref: inv.number });
    const before = round2(earlier.reduce((s, x) => s + num(x.paidNow), 0));
    r.paidBefore = before ? String(before) : '';
  } catch (e) { status(e.message); }
  // Paid in full is the usual case: fill in what's left, and they can change it for a part payment.
  const left = round2(Math.max(0, calc(inv).total - num(r.paidBefore)));
  if (left > 0) r.paidNow = String(left);
  doc = r; saveDraft(); fillForm(); fillNumber();
  status(left > 0
    ? `Receipt for ${inv.number}, marked paid in full (${fmt(left, inv.currency)}). Change the amount if they paid part, then Save.`
    : `Receipt started from ${inv.number}. Enter the amount paid.`);
  form.elements.paidNow.focus();
}

function duplicate() {
  doc = { ...doc, id: null, number: '', items: doc.items.map((it) => ({ ...it })), stickers: (doc.stickers || []).map((x) => ({ ...x })), edits: (doc.edits || []).map((x) => ({ ...x })) };
  saveDraft(); fillForm(); fillNumber();
  status('Copied. Save it to keep the copy.');
}

const fileBase = () => `${doc.number || 'document'}${doc.clientName ? ' ' + doc.clientName : ''}`.replace(/[^\w\- ]+/g, '').trim();

async function fontsReadyForExport() {
  const ok = await brandFonts();
  $('#font-warn').hidden = ok;
  return ok || confirm("The brand fonts haven't loaded, so this export would use plain fonts. Export anyway?");
}

// Saves the document (free for one already saved) and downloads the server's PDF or PNG.
async function serverDownload(format) {
  if (!doc.id) status('Saving it first: free downloads come from your saved documents…');
  if (!(await saveDoc())) return;
  status(`Preparing the ${format.toUpperCase()}…`);
  try {
    const res = await fetch(`/api/documents/${doc.id}/export/${format}`, { credentials: 'same-origin' });
    if (!res.ok) {
      let msg = `Server error (${res.status}).`;
      try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
      throw new Error(msg);
    }
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement('a'); a.href = url; a.download = `${fileBase()}.${format}`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status(`${format.toUpperCase()} downloaded. Upgrade to Pro to remove the watermark.`);
  } catch (e) {
    status('Not downloaded: ' + e.message);
  }
}

async function downloadPdf() {
  if (stickerEd) stickerEd.deselect();
  if (customEd) customEd.deselect();
  if (!plan) await refreshPlan();
  if (marked()) return serverDownload('pdf');
  if (!(await fontsReadyForExport())) return;
  renderPreview(); // pages measured with the fonts in place
  const inner = docEl.firstElementChild;
  $('#page-size').textContent = doc.layout === 'a4'
    ? '@page { size: A4; margin: 0; }'
    : `@page { size: ${inner.offsetWidth}px ${inner.offsetHeight}px; margin: 0; }`;
  const old = document.title; document.title = fileBase();
  window.print();
  setTimeout(() => { document.title = old; }, 500);
}

async function downloadPng() {
  if (stickerEd) stickerEd.deselect();
  if (customEd) customEd.deselect();
  if (!plan) await refreshPlan();
  if (marked()) return serverDownload('png');
  status('Preparing image…');
  try {
    if (!(await fontsReadyForExport())) { status(''); return; }
    renderPreview(); // pages measured with the fonts in place
    const node = docEl.classList.contains('pg-many') ? docEl : docEl.firstElementChild; // every page
    const opts = { pixelRatio: 2, cacheBust: true, width: node.offsetWidth, height: node.offsetHeight, style: { transform: 'none' } };
    try { opts.fontEmbedCSS = await getFontEmbedCSS(node); } catch { /* falls back to automatic embedding */ }
    await toPng(node, opts); // warm-up pass so text is never missing from the first render
    const url = await toPng(node, opts);
    const a = document.createElement('a'); a.href = url; a.download = fileBase() + '.png'; a.click();
    status('Image downloaded.');
  } catch (e) {
    status('Could not make the image. Use Download PDF instead.');
  }
}

// ---------- share ----------
// A secret link to the saved document; the client opens it at /d/<token>.
const shareDialog = $('#share-dialog');
let share = null; // { shared, url } for the open document
const kindOf = (d) => (d.type === 'invoice' ? 'Invoice' : 'Receipt');
let reminder = null; // set when reminding from the home page: the unpaid invoice
function shareText() {
  const c = calc(doc);
  if (reminder && reminder.id === doc.id) {
    const owed = fmt(reminder.outstanding, doc.currency);
    const when = reminder.overdue ? `, which was due on ${niceDate(reminder.dueDate)}` : '';
    return `${doc.clientName ? `Hi ${doc.clientName}, a` : 'A'} friendly reminder that ${owed} is still outstanding on invoice ${doc.number}${when}. You can see it here:`;
  }
  const amt = fmt(doc.type === 'invoice' ? c.total : c.paidNow, doc.currency);
  const hi = doc.clientName ? `Hi ${doc.clientName}, here's` : "Here's";
  return `${hi} your ${kindOf(doc).toLowerCase()} ${doc.number} for ${amt}${biz.name ? ' from ' + biz.name : ''}:`;
}
// The whole message: the words, the link, and for an invoice the business's own payment page.
function shareMessage(sep = ' ') {
  const pay = doc.type === 'invoice' && biz.payLink ? `\n\nPay online: ${biz.payLink}` : '';
  return `${shareText()}${sep}${share.url}${pay}`;
}
const waUrl = () => {
  const who = clientFor(doc.clientName);
  return `https://wa.me/${(who && waNumber(who.phone)) || ''}?text=${encodeURIComponent(shareMessage())}`;
};
// WhatsApp wants the number in international form without "+": 0803… becomes 234803….
function waNumber(phone) {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (!phone.trim().startsWith('+') && digits.length === 11 && digits.startsWith('0')) return '234' + digits.slice(1);
  return digits;
}
function renderShare(note = '') {
  const body = $('#share-body');
  const noteHtml = note ? `<p class="plan-note good" role="status">${esc(note)}</p>` : '';
  if (!share || !share.shared) {
    body.innerHTML = `${noteHtml}
      <p class="plan-status">There's no link for ${esc(doc.number)} right now. Anyone who had the old one sees "This link isn't working".</p>
      <button type="button" class="btn primary" data-action="share-on">Make a new link</button>`;
    return;
  }
  const subject = reminder && reminder.id === doc.id
    ? `Reminder: invoice ${doc.number}${biz.name ? ' from ' + biz.name : ''}`
    : `${kindOf(doc)} ${doc.number}${biz.name ? ' from ' + biz.name : ''}`;
  const who = clientFor(doc.clientName);
  const wa = who && waNumber(who.phone);
  const first = who ? esc(who.name.split(/\s+/)[0]) : '';
  body.innerHTML = `${noteHtml}
    <p class="plan-status">Anyone with this link can see <b>${esc(doc.number)}</b> and download it. Changes you save show up on the link.</p>
    <div class="share-link">
      <input id="share-url" readonly value="${esc(share.url)}" aria-label="Link to ${esc(doc.number)}">
      <button type="button" class="btn primary" data-action="share-copy">Copy</button>
    </div>
    <div class="share-buttons">
      <a class="btn" href="${esc(waUrl())}" target="_blank" rel="noopener noreferrer">${wa ? `WhatsApp ${first}` : 'WhatsApp'}</a>
      <a class="btn" href="mailto:${who && who.email ? encodeURIComponent(who.email).replace('%40', '@') : ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(shareMessage('\n\n'))}">${who && who.email ? `Email ${first}` : 'Email'}</a>
      ${navigator.share ? '<button type="button" class="btn" data-action="share-native">More…</button>' : ''}
    </div>
    ${canSendFiles() ? `<button type="button" class="btn share-pdf" data-action="share-pdf">Send the PDF itself (WhatsApp and more)</button>` : ''}
    ${doc.type === 'invoice' && !biz.payLink ? '<p class="hint">Add your payment link under Business, and invoices you share get a <b>Pay now</b> button.</p>' : ''}
    <button type="button" class="btn ghost danger" data-action="share-off">Turn off link</button>`;
}
async function openShare({ save = true, remind = null } = {}) {
  reminder = remind;
  // The link shows the saved document, so save first (not needed when it was just opened from the server).
  if (save && !(await saveDoc())) return;
  try {
    share = await api.createShare(doc.id);
  } catch (e) { status(e.message); return; }
  renderShare();
  if (!shareDialog.open) shareDialog.showModal();
}
async function copyShare() {
  const input = $('#share-url');
  try { await navigator.clipboard.writeText(share.url); }
  catch { input.select(); document.execCommand('copy'); }
  renderShare('Link copied. Paste it into a chat or email.');
}
async function shareOff(btn) {
  if (!confirm(`Turn off the link for ${doc.number}? Anyone who has it won't be able to open it.`)) return;
  btn.disabled = true;
  try { share = await api.deleteShare(doc.id); renderShare('Link turned off.'); }
  catch (e) { btn.disabled = false; renderShare(e.message); }
}
async function shareOn(btn) {
  btn.disabled = true;
  try { share = await api.createShare(doc.id); renderShare('New link ready.'); }
  catch (e) { btn.disabled = false; renderShare(e.message); }
}
async function shareNative() {
  try { await navigator.share({ title: `${kindOf(doc)} ${doc.number}`, text: shareMessage().replace(share.url, '').trim(), url: share.url }); }
  catch { /* cancelled */ }
}

// Phones can hand a file straight to WhatsApp through the share sheet.
function canSendFiles() {
  try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] }); }
  catch { return false; }
}
async function sharePdf(btn) {
  btn.disabled = true; const label = btn.textContent; btn.textContent = 'Preparing the PDF…';
  try {
    const res = await fetch(`/api/documents/${doc.id}/export/pdf`, { credentials: 'same-origin' });
    if (!res.ok) {
      let msg = `Server error (${res.status}).`;
      try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
      throw new Error(msg);
    }
    const file = new File([await res.blob()], fileBase() + '.pdf', { type: 'application/pdf' });
    await navigator.share({ files: [file], text: shareMessage() });
  } catch (e) {
    if (e.name !== 'AbortError') renderShare("Couldn't send the PDF: " + e.message);
  } finally { btn.disabled = false; btn.textContent = label; }
}

// The WhatsApp button in the top bar: save, make the link, open WhatsApp with the message ready.
async function sendWhatsApp() {
  if (stickerEd) stickerEd.deselect();
  if (customEd) customEd.deselect();
  const win = window.open('', '_blank'); // opened during the tap, so it isn't blocked as a pop-up
  const fail = (msg) => { if (win) win.close(); if (msg) status(msg); };
  if (!(await saveDoc())) return fail();
  try { share = await api.createShare(doc.id); } catch (e) { return fail(e.message); }
  reminder = null;
  const url = waUrl();
  if (win) { win.opener = null; win.location.href = url; } else location.href = url;
  status(`Opening WhatsApp with ${kindOf(doc).toLowerCase()} ${doc.number}…`);
}

// ---------- clients ----------
// Everyone this business bills. Saving a document adds its client automatically.
const clientsDrawer = $('#clients-drawer');
const clientForm = $('#client-form');
let clients = [];
const clientFor = (name) => { const n = (name || '').trim().toLowerCase(); return n ? clients.find((c) => c.name.toLowerCase() === n) : null; };
const owesText = (owes) => Object.entries(owes || {}).filter(([, v]) => v > 0).map(([cur, v]) => fmt(v, cur)).join(' + ');

async function refreshClients() {
  try {
    clients = await api.listClients();
  } catch (e) {
    if (!clientsDrawer.hidden) $('#clients-list').innerHTML = `<li class="empty">${esc(e.message)}</li>`;
    return;
  }
  $('#client-options').innerHTML = clients.map((c) => `<option value="${esc(c.name)}"></option>`).join('');
  if (!clientsDrawer.hidden) renderClients();
}
function renderClients() {
  const q = $('#clients-search').value.trim().toLowerCase();
  const shown = q ? clients.filter((c) => [c.name, c.email, c.phone].some((v) => (v || '').toLowerCase().includes(q))) : clients;
  $('#clients-list').innerHTML = shown.length ? shown.map((c) => {
    const contact = [c.email, c.phone].filter(Boolean).map(esc).join(' · ');
    const owes = owesText(c.owes);
    const docs = c.documents ? `${c.documents} document${c.documents === 1 ? '' : 's'} · last ${esc(niceDate(c.lastDate))}` : 'No documents yet';
    return `<li data-id="${c.id}">
      <div class="meta">
        <strong>${esc(c.name)}</strong>
        ${contact ? `<span>${contact}</span>` : ''}
        <span>${docs}</span>
        ${owes ? `<span class="owes">Owes ${esc(owes)}</span>` : ''}
      </div>
      <div class="row-actions">
        <button type="button" class="btn small" data-action="client-invoice" data-id="${c.id}">Invoice</button>
        <button type="button" class="btn small ghost" data-action="client-edit" data-id="${c.id}">Edit</button>
        <button type="button" class="icon-btn del" data-action="client-delete" data-id="${c.id}" aria-label="Delete ${esc(c.name)}">✕</button>
      </div>
    </li>`;
  }).join('') : `<li class="empty">${q ? 'No clients match.' : 'No clients yet. They\'re added when you save a document, or press Add client.'}</li>`;
}
function toggleClients() {
  drawer.hidden = true;
  clientsDrawer.hidden = !clientsDrawer.hidden;
  if (!clientsDrawer.hidden) { renderClients(); refreshClients(); $('#clients-search').focus(); }
}
$('#clients-search').addEventListener('input', renderClients);
function editClient(id) {
  const c = id ? clients.find((x) => x.id === id) : null;
  clientForm.elements.id.value = c ? c.id : '';
  ['name', 'email', 'phone', 'notes'].forEach((f) => { clientForm.elements[f].value = c ? c[f] || '' : ''; });
  $('#client-form-title').textContent = c ? `Edit ${c.name}` : 'New client';
  $('#client-form-hint').hidden = !c;
  $('#client-form-status').textContent = '';
  clientForm.hidden = false;
  clientForm.elements.name.focus();
}
function closeClientForm() { clientForm.hidden = true; }
clientForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(['name', 'email', 'phone', 'notes'].map((f) => [f, clientForm.elements[f].value]));
  const id = +clientForm.elements.id.value;
  const btn = $('[type=submit]', clientForm);
  btn.disabled = true;
  try {
    const saved = id ? await api.updateClient(id, body) : await api.createClient(body);
    closeClientForm();
    await refreshClients();
    status(`Saved ${saved.name}.`);
  } catch (err) {
    $('#client-form-status').textContent = err.message;
  } finally { btn.disabled = false; }
});
async function deleteClient(id, btn) {
  const c = clients.find((x) => x.id === id); if (!c) return;
  if (!confirm(`Remove ${c.name} from your clients? Their documents stay saved.`)) return;
  btn.disabled = true;
  try { await api.deleteClient(id); await refreshClients(); status(`Removed ${c.name}.`); }
  catch (e) { btn.disabled = false; status(e.message); }
}
function invoiceFor(id) {
  const c = clients.find((x) => x.id === id); if (!c) return;
  clientsDrawer.hidden = true;
  doc = blankDoc('invoice'); doc.clientName = c.name;
  saveDraft(); fillForm(); fillNumber();
  status(`New invoice for ${c.name}.`);
  $('#items .desc').focus();
}

// ---------- team ----------
// The people in this business, invites, and the other businesses this person belongs to.
const teamDialog = $('#team-dialog');
let teamNote = { text: '', good: false };
async function openTeam() {
  if (!teamDialog.open) teamDialog.showModal();
  await renderTeam();
}
async function renderTeam() {
  let t, list;
  try { [t, list] = await Promise.all([api.team(), api.businesses()]); }
  catch (e) { $('#team-body').innerHTML = `<p class="plan-note">${esc(e.message)}</p>`; return; }
  const current = list.find((b) => b.current) || {};
  $('#team-title').textContent = `Team · ${current.name || ''}`;
  const note = teamNote.text ? `<p class="plan-note${teamNote.good ? ' good' : ''}" role="status">${esc(teamNote.text)}</p>` : '';
  teamNote = { text: '', good: false };
  const members = t.members.map((m) => `<li>
      <div class="meta"><strong>${esc(m.name || m.email)}${m.you ? ' <span class="you">(you)</span>' : ''}</strong><span>${esc(m.email)}</span></div>
      <span class="role ${m.role}">${m.role === 'owner' ? 'Owner' : 'Member'}</span>
      ${m.role !== 'owner' && (t.isOwner || m.you) ? `<button type="button" class="btn small ghost danger" data-action="team-remove" data-id="${m.userId}" data-name="${esc(m.name || m.email)}" data-you="${m.you ? 1 : ''}">${m.you ? 'Leave' : 'Remove'}</button>` : ''}
    </li>`).join('');
  const invites = t.invites.map((i) => `<li>
      <div class="meta"><strong>${esc(i.email)}</strong><span>Invited · link works until ${esc(niceDate(i.expiresAt.slice(0, 10)))}</span></div>
      <button type="button" class="btn small ghost" data-action="team-resend" data-email="${esc(i.email)}">Send again</button>
      <button type="button" class="btn small ghost danger" data-action="team-cancel" data-id="${i.id}">Cancel</button>
    </li>`).join('');
  let inviteBox = '';
  if (t.isOwner && t.canInvite) {
    inviteBox = `<form class="invite-form" id="invite-form" novalidate>
        <label class="visually-hidden" for="invite-email">Email address to invite</label>
        <input type="email" id="invite-email" name="email" placeholder="colleague@example.com" autocomplete="off" required>
        <button type="submit" class="btn primary">Send invite</button>
      </form>
      <p class="plan-fine">They'll get an email with a link to join. Members can make, edit and share documents; only you manage billing and the team.</p>`;
  } else if (t.isOwner) {
    inviteBox = `<div class="plan-offer"><p class="plan-status">Invite the people who make invoices with you. Teams are part of Pro.</p>
      <button type="button" class="btn primary" data-action="team-upgrade">See Pro</button></div>`;
  }
  const others = list.filter((b) => !b.current);
  const switcher = others.length ? `<h3 class="dash-sub">Your other businesses</h3><ul class="dash-list">${others.map((b) => `<li>
      <div class="meta"><strong>${esc(b.name)}</strong><span>${b.role === 'owner' ? 'Owner' : 'Member'}</span></div>
      <button type="button" class="btn small" data-action="switch-business" data-id="${b.id}">Switch</button></li>`).join('')}</ul>` : '';
  $('#team-body').innerHTML = `${note}
    <ul class="dash-list team-list">${members}${invites}</ul>
    ${inviteBox}
    ${switcher}`;
  const f = $('#invite-form');
  if (f) f.addEventListener('submit', (e) => { e.preventDefault(); sendInvite(f.elements.email.value, $('[type=submit]', f)); });
}
async function sendInvite(email, btn) {
  if (btn) btn.disabled = true;
  try {
    const inv = await api.inviteMember(email);
    teamNote = { text: `Invite sent to ${inv.email}.`, good: true };
  } catch (e) {
    teamNote = { text: e.message, good: false };
  }
  await renderTeam();
  if (!teamNote.good && $('#invite-email')) { /* keep what they typed */ }
}
async function teamRemove(a) {
  const you = !!a.dataset.you;
  if (!confirm(you ? `Leave ${biz.name || 'this business'}? You'll need a new invite to come back.` : `Remove ${a.dataset.name} from the team? They won't be able to open this business any more.`)) return;
  a.disabled = true;
  try {
    await api.removeMember(+a.dataset.id);
    if (you) { location.href = '/home'; return; }
    teamNote = { text: `${a.dataset.name} was removed.`, good: true };
  } catch (e) { teamNote = { text: e.message, good: false }; }
  renderTeam();
}
async function teamCancel(a) {
  a.disabled = true;
  try { await api.cancelInvite(+a.dataset.id); teamNote = { text: 'Invite cancelled. The link no longer works.', good: true }; }
  catch (e) { teamNote = { text: e.message, good: false }; }
  renderTeam();
}
async function switchBusiness(a) {
  a.disabled = true;
  try {
    await api.switchBusiness(+a.dataset.id);
    try { localStorage.removeItem(KEY_DRAFT); } catch { /* ignore */ } // the draft belongs to the other business
    location.href = '/home';
  } catch (e) { a.disabled = false; teamNote = { text: e.message, good: false }; renderTeam(); }
}

// ---------- repeating invoices ----------
// A schedule that makes a copy of this invoice every week, month, quarter or year (Pro).
const repeatDialog = $('#repeat-dialog');
const isoAdd = (iso, { days = 0, months = 0 }) => {
  const [y, m, d] = iso.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const t = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(d, last)));
  t.setUTCDate(t.getUTCDate() + days);
  return t.toISOString().slice(0, 10);
};
const stepOf = { weekly: { days: 7 }, monthly: { months: 1 }, quarterly: { months: 3 }, yearly: { months: 12 } };
// The first date in the schedule from this invoice's date that isn't in the past.
function firstRepeat(interval) {
  let d = doc.date || today();
  for (let i = 0; i < 600 && d <= today(); i++) d = isoAdd(d, stepOf[interval]);
  return d;
}
function daysBetween(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }

async function openRepeat() {
  if (doc.type !== 'invoice') return;
  repeatDialog.showModal();
  const body = $('#repeat-body');
  body.innerHTML = '<p class="plan-status">Loading…</p>';
  let r;
  try { r = await api.listRecurring(); } catch (e) { body.innerHTML = `<p class="plan-note">${esc(e.message)}</p>`; return; }
  if (!r.available) {
    body.innerHTML = `<div class="plan-offer"><p class="plan-status">Bill regular clients automatically: Eko Studio makes the invoice on the day and can email it to them. Repeating invoices are part of Pro.</p>
      <button type="button" class="btn primary" data-action="repeat-upgrade">See Pro</button></div>`;
    return;
  }
  const c = calc(doc);
  const who = clientFor(doc.clientName);
  const due = doc.dueDate && doc.date ? Math.max(0, daysBetween(doc.date, doc.dueDate)) : 7;
  body.innerHTML = `
    <form id="repeat-form" class="repeat-form" novalidate>
      <p class="plan-status">A copy of this invoice${doc.clientName ? ` for <b>${esc(doc.clientName)}</b>` : ''} (${fmt(c.total, doc.currency)}) is made on each date, with the next number.</p>
      <div class="grid2">
        <label>How often<select name="interval">${Object.entries(INTERVALS).map(([k, v]) => `<option value="${k}"${k === 'monthly' ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Next invoice on<input type="date" name="nextDate" min="${today()}" value="${firstRepeat('monthly')}" required></label>
        <label>Due after (days)<input type="number" name="dueDays" min="0" max="365" inputmode="numeric" value="${due}" placeholder="No due date"></label>
        <label>Stop after (optional)<input type="date" name="endDate"></label>
      </div>
      <label class="check"><input type="checkbox" name="sendEmail" ${who && who.email ? 'checked' : ''}> Email each invoice to ${who && who.email ? esc(who.email) : 'the client'}</label>
      <p class="hint" id="repeat-email-hint" ${who && who.email ? 'hidden' : ''}>${doc.clientName ? `Add ${esc(doc.clientName)}'s email in Clients to send it automatically.` : 'Give the invoice a client first.'}</p>
      <p class="plan-note" id="repeat-error" role="alert" hidden></p>
      <div class="actions"><button type="submit" class="btn primary">Start repeating</button></div>
      <p class="plan-fine">Each invoice counts as a new document. Change or stop it any time from the Dashboard.</p>
    </form>`;
  const f = $('#repeat-form');
  f.elements.interval.addEventListener('change', () => { f.elements.nextDate.value = firstRepeat(f.elements.interval.value); });
  f.addEventListener('submit', (e) => { e.preventDefault(); saveRepeat(f); });
}
async function saveRepeat(f) {
  const err = $('#repeat-error');
  const due = f.elements.dueDays.value.trim();
  const btn = $('[type=submit]', f);
  btn.disabled = true;
  try {
    const r = await api.createRecurring({
      template: toServer(doc),
      interval: f.elements.interval.value,
      nextDate: f.elements.nextDate.value,
      endDate: f.elements.endDate.value,
      dueDays: due === '' ? -1 : Math.round(Number(due)),
      sendEmail: f.elements.sendEmail.checked,
    });
    const made = r.made ? `Made ${esc(r.lastNumber)} today. ` : '';
    const next = r.active ? `The next one is on <b>${esc(niceDate(r.nextDate))}</b>.` : 'That was the last one.';
    $('#repeat-body').innerHTML = `<p class="plan-note good" role="status">${made}${next}</p>
      ${r.lastError ? `<p class="plan-note">${esc(r.lastError)}</p>` : ''}
      <p class="plan-status">${esc(INTERVALS[r.interval])}${r.clientName ? ` for ${esc(r.clientName)}` : ''}. You'll find it under Repeating invoices on your dashboard.</p>
      <div class="actions"><a class="btn" href="/home#repeating">See it on your dashboard</a></div>`;
    refreshSaved(); refreshPlan();
  } catch (e) {
    btn.disabled = false;
    err.textContent = e.message; err.hidden = false;
  }
}
// ---------- saved drawer ----------
const drawer = $('#drawer');
let searchTimer = null;
async function refreshSaved() {
  try {
    savedList = await api.listDocuments({ q: $('#saved-search').value.trim() });
    renderSaved();
  } catch (e) {
    $('#saved-list').innerHTML = `<li class="empty">${esc(e.message)}</li>`;
  }
}
function renderSaved() {
  $('#saved-count').textContent = savedList.length;
  $('#saved-count').toggleAttribute('data-zero', !savedList.length);
  $('#saved-list').innerHTML = savedList.length ? savedList.map((d) => {
    const amt = d.type === 'invoice' ? d.total : d.paidNow;
    return `<li data-id="${d.id}">
      <span class="tag ${d.type}">${d.type}</span>
      <div class="meta"><strong>${esc(d.clientName) || 'No client'}</strong><span>${esc(d.number)} · ${esc(niceDate(d.date))} · ${fmt(amt, d.currency)}</span></div>
      <button type="button" class="btn" data-open>Open</button>
      <button type="button" class="icon-btn del" data-remove aria-label="Delete ${esc(d.number)}">✕</button>
    </li>`;
  }).join('') : '<li class="empty">No saved documents yet.</li>';
}
$('#saved-search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(refreshSaved, 250); });
$('#saved-list').addEventListener('click', async (e) => {
  const li = e.target.closest('li[data-id]'); if (!li) return;
  const d = savedList.find((x) => String(x.id) === li.dataset.id); if (!d) return;
  try {
    if (e.target.closest('[data-open]')) {
      doc = fromServer(await api.getDocument(d.id)); saveDraft(); fillForm(); drawer.hidden = true; status(`Opened ${d.number}.`);
    } else if (e.target.closest('[data-remove]')) {
      if (!confirm(`Delete ${d.number}${d.clientName ? ' for ' + d.clientName : ''}? This can't be undone.`)) return;
      await api.deleteDocument(d.id);
      if (doc.id === d.id) { doc.id = null; saveDraft(); }
      refreshSaved(); status(`Deleted ${d.number}.`);
    }
  } catch (err) { status(err.message); }
});

async function exportJson() {
  try {
    const data = await api.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `eko-studio-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch (e) { status(e.message); }
}
$('#import-json').addEventListener('change', async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const payload = Array.isArray(data) ? { documents: data } : { business: data.business, documents: data.documents || [] };
    const r = await api.importAll(payload);
    status(`Imported: ${r.created} new, ${r.updated} updated${r.skipped ? `, ${r.skipped} skipped` : ''}.`);
    if (r.problems && r.problems.length) console.warn('Import problems:', r.problems);
    biz = { ...biz, ...(await api.getSettings()) }; fillBiz(); renderPreview(); syncLogo(); refreshSaved();
  } catch (err) { status(err instanceof SyntaxError ? 'That file is not a valid backup.' : err.message); }
  e.target.value = '';
});

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-action]'); if (!a) return;
  const act = a.dataset.action;
  if (act === 'new-invoice') newDoc('invoice');
  else if (act === 'new-receipt') newDoc('receipt');
  else if (act === 'toggle-saved') { clientsDrawer.hidden = true; drawer.hidden = !drawer.hidden; if (!drawer.hidden) { refreshSaved(); $('#saved-search').focus(); } }
  else if (act === 'toggle-clients') toggleClients();
  else if (act === 'client-add') editClient(null);
  else if (act === 'client-edit') editClient(+a.dataset.id);
  else if (act === 'client-cancel') closeClientForm();
  else if (act === 'client-delete') deleteClient(+a.dataset.id, a);
  else if (act === 'client-invoice') invoiceFor(+a.dataset.id);
  else if (act === 'open-team') openTeam();
  else if (act === 'repeat') openRepeat();
  else if (act === 'repeat-upgrade') { repeatDialog.close(); openPlan(); }
  else if (act === 'team-remove') teamRemove(a);
  else if (act === 'team-cancel') teamCancel(a);
  else if (act === 'team-resend') { a.disabled = true; sendInvite(a.dataset.email); }
  else if (act === 'team-upgrade') { teamDialog.close(); openPlan(); }
  else if (act === 'switch-business') switchBusiness(a);
  else if (act === 'add-item') {
    doc.items.push({ desc: '', qty: 1, rate: '' }); renderItems(); changed();
    const rows = $$('#items .item-row'); $('.desc', rows[rows.length - 1]).focus();
  }
  else if (act === 'save') saveDoc();
  else if (act === 'share') openShare();
  else if (act === 'share-copy') copyShare();
  else if (act === 'share-native') shareNative();
  else if (act === 'share-pdf') sharePdf(a);
  else if (act === 'whatsapp') sendWhatsApp();
  else if (act === 'share-off') shareOff(a);
  else if (act === 'share-on') shareOn(a);
  else if (act === 'pdf') downloadPdf();
  else if (act === 'png') downloadPng();
  else if (act === 'to-receipt') receiptFromInvoice();
  else if (act === 'duplicate') duplicate();
  else if (act === 'export-json') exportJson();
  else if (act === 'sign-out') signOut();
  else if (act === 'logo-cutout') removeLogoBackground(a);
  else if (act === 'logo-undo-cutout') undoLogoCutout();
  else if (act === 'resend-verification') resendVerification(a);
  else if (act === 'remove-logo') removeLogo();
  else if (act === 'open-plan') openPlan();
  else if (act === 'upgrade') upgrade(a);
  else if (act === 'cancel-plan') cancelPlan(a);
  else if (act === 'swatch') setBrandColor(a.dataset.color);
  else if (act === 'retry-fonts') { status('Loading fonts…'); brandFonts().then((ok) => { $('#font-warn').hidden = ok; renderPreview(); status(ok ? 'Brand fonts loaded.' : 'Fonts still not loading.'); }); }
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveDoc(); }
  if (e.key === 'Escape' && !drawer.hidden) drawer.hidden = true;
  if (e.key === 'Escape' && !clientsDrawer.hidden && !document.querySelector('dialog[open]')) clientsDrawer.hidden = true;
});

// ---------- opening from the home page ----------
// /app?new=invoice|receipt starts one; /app?doc=<id> opens a saved one, and &do=receipt or
// &do=remind goes straight on to recording a payment or sending a reminder.
async function openFromUrl() {
  const q = new URLSearchParams(location.search);
  const id = +q.get('doc'), kind = q.get('new'), act = q.get('do'), panel = q.get('open'), tab = q.get('tab');
  if (!id && !kind && !panel && !tab) return;
  history.replaceState(null, '', location.pathname);
  if (TABS.includes(tab)) setTab(tab);
  if (panel === 'saved') { drawer.hidden = false; refreshSaved(); return; }
  if (panel === 'plan') { await refreshPlan(); openPlan(); return; }
  if (panel === 'team') { openTeam(); return; }
  if (panel === 'clients') { toggleClients(); return; }
  if (kind === 'invoice' || kind === 'receipt') {
    newDoc(kind);
    const layout = q.get('layout');
    const tpl = q.get('template') || '';
    if (layout === 'slip' || layout === 'a4') doc.layout = layout;
    if (tpl && themeOf(tpl).id === tpl) {
      doc.template = tpl;
      if (themeOf(tpl).design) doc.layout = themeOf(tpl).layout;
    }
    saveDraft(); fillForm();
    return;
  }
  try {
    doc = fromServer(await api.getDocument(id)); saveDraft(); fillForm(); fillNumber();
    status(`Opened ${doc.number}.`);
    if (act === 'receipt' && doc.type === 'invoice') receiptFromInvoice();
    else if (act === 'remind' && doc.type === 'invoice') {
      const d = await api.dashboard();
      openShare({ save: false, remind: d.unpaid.find((u) => u.id === id) || null });
    }
  } catch (e) { status(e.message); }
}

// ---------- start ----------
async function signOut() {
  try { await api.logout(); } catch { /* signed out anyway */ }
  try { localStorage.removeItem(KEY_DRAFT); } catch { /* ignore */ }
  location.href = '/login';
}

async function resendVerification(btn) {
  btn.disabled = true;
  try {
    const r = await api.resendVerification();
    if (r && r.alreadyVerified) { $('#verify-banner').hidden = true; return; }
    btn.textContent = 'Sent! Check your inbox';
  } catch (e) {
    btn.textContent = e.message;
  }
}

async function start() {
  // Nothing loads until we know who is signed in; a 401 sends the browser to /login.
  let user, business;
  try { ({ user, business } = await api.me()); } catch (e) { if (e.status !== 401) { document.documentElement.classList.remove('auth-pending'); status(e.message); } return; }
  setAccount(business ? business.name : (user.name || user.email), user.email);
  if (user.emailVerified === false) {
    $('#verify-email').textContent = user.email;
    $('#verify-banner').hidden = false;
  }
  document.documentElement.classList.remove('auth-pending');

  window.EkoStudio = { calc: () => calc(doc), get doc() { return doc; } };
  fillForm();
  brandFonts().then((ok) => { $('#font-warn').hidden = ok; renderPreview(); });
  api.getSettings().then((s) => {
    biz = { ...biz, ...s }; fillBiz(); renderPreview(); syncLogo();
    brandFonts().then((ok) => { $('#font-warn').hidden = ok; renderPreview(); });
  }).catch((e) => status(e.message));
  fillNumber();
  openFromUrl();
  refreshSaved();
  refreshPlan();
  refreshClients();
  handleBillingReturn();
}
start();
