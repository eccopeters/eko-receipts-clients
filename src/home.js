// The home page after signing in: money at a glance, then every document as a card
// with a small picture of it, like a file list in a docs app. Clicking one opens it in the studio.
import './fonts.js';
import './docs.css';
import './styles.css';
import './home.css';
import { api } from './api.js';
import { ensureFonts } from './fonts.js';
import { calc, fmt, esc, niceDate } from './calc.js';
import { renderSlip, renderA4 } from './templates.js';
import { brandOf, brandFaces } from './brand.js';
import { tilesHtml, unpaidHtml, recurringHtml } from './dashboard.js';
import { setupDone, markSetupDone, setupSteps } from './setup.js';
import { SEASONS, inSeason, seasonThemes, designThemes } from './themes.js';
import { sampleDoc, newDocUrl, fitInto } from './samples.js';

const $ = (s, r = document) => r.querySelector(s);
const PAGE = 24;

let biz = {};
let businessId = 0;
let plan = null;
let dash = null;
let docs = [];
let filter = { type: '', q: '' };
let loadToken = 0;

const status = (msg) => {
  const s = $('#status'); s.textContent = msg;
  clearTimeout(status.t); status.t = setTimeout(() => { s.textContent = ''; }, 5000);
};

// ---------- money at a glance ----------
async function loadDashboard() {
  try {
    dash = await api.dashboard();
    $('#tiles').innerHTML = tilesHtml(dash);
    $('#unpaid-wrap').hidden = !dash.unpaid.length;
    $('#unpaid').innerHTML = unpaidHtml(dash, 5);
    badges();
  } catch (e) {
    $('#tiles').innerHTML = `<p class="plan-status">${esc(e.message)}</p>`;
  }
}

async function loadRecurring() {
  try {
    const list = await api.listRecurring();
    const html = recurringHtml(list);
    $('#recurring').innerHTML = html;
    $('#repeating').hidden = !html;
    if (html && location.hash === '#repeating') $('#repeating').scrollIntoView();
  } catch { /* the rest of the page still works */ }
}

$('#recurring').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action^="recurring-"]'); if (!b) return;
  const id = +b.dataset.id;
  const act = b.dataset.action;
  if (act === 'recurring-delete' && !confirm('Stop and delete this repeating invoice? Invoices it already made stay.')) return;
  b.disabled = true;
  try {
    if (act === 'recurring-delete') await api.deleteRecurring(id);
    else await api.updateRecurring(id, { active: act === 'recurring-resume' });
    await loadRecurring();
  } catch (err) {
    status(err.message); b.disabled = false;
  }
});

// ---------- documents ----------
const isPro = () => !!plan && plan.plan === 'pro';
const marked = (d) => !!plan && !isPro() && !!d.watermark;

function badge(d) {
  if (d.type !== 'invoice' || !dash) return '';
  const u = dash.unpaid.find((x) => x.id === d.id);
  if (u) return u.overdue ? '<span class="badge late">Overdue</span>' : '<span class="badge">Unpaid</span>';
  // The dashboard lists at most 200 unpaid invoices; past that we can't tell.
  return dash.unpaid.length < 200 ? '<span class="badge good">Paid</span>' : '';
}
function badges() {
  for (const li of document.querySelectorAll('#doc-grid li[data-id]')) {
    const d = docs.find((x) => String(x.id) === li.dataset.id);
    if (d) li.querySelector('.badge-slot').innerHTML = badge(d);
  }
}

function cardHtml(d) {
  const amount = d.type === 'invoice' ? calc(d).total : d.paidNow;
  return `<li data-id="${d.id}">
    <a class="doc-card" href="/app?doc=${d.id}" aria-label="Open ${esc(d.type)} ${esc(d.number)}${d.clientName ? ' for ' + esc(d.clientName) : ''}">
      <div class="thumb"><div class="thumb-scaler"></div></div>
      <div class="card-meta">
        <div class="card-top"><span class="tag ${d.type}">${d.type}</span><span class="badge-slot">${badge(d)}</span></div>
        <strong>${esc(d.clientName) || 'No client'}</strong>
        <span>${esc(d.number)} · ${esc(niceDate(d.date))}</span>
        <span class="amt">${fmt(amount, d.currency)}</span>
      </div>
    </a>
    <button type="button" class="icon-btn del" data-remove aria-label="Delete ${esc(d.number)}">✕</button>
  </li>`;
}

// Draws each card's picture at full size, then shrinks it to fit the card.
function drawThumb(li, d) {
  const scaler = li.querySelector('.thumb-scaler');
  const render = d.layout === 'a4' ? renderA4 : renderSlip;
  scaler.innerHTML = render(d, calc(d), biz, { watermark: marked(d) });
  fitThumb(li);
}
function fitThumb(li) {
  const box = li.querySelector('.thumb');
  const inner = li.querySelector('.thumb-scaler').firstElementChild;
  if (!inner || !inner.offsetWidth) return;
  const s = (box.clientWidth - 24) / inner.offsetWidth;
  li.querySelector('.thumb-scaler').style.transform = `translateX(-50%) scale(${s})`;
}
const fitter = new ResizeObserver((entries) => {
  for (const e of entries) fitThumb(e.target.closest('li'));
});

async function loadDocs(append = false) {
  const token = ++loadToken;
  const more = $('#load-more');
  more.disabled = true;
  try {
    const res = await api.recentDocuments({ ...filter, limit: PAGE, offset: append ? docs.length : 0 });
    if (token !== loadToken) return; // a newer search started meanwhile
    const grid = $('#doc-grid');
    if (!append) { grid.innerHTML = ''; docs = []; }
    const tmp = document.createElement('ul');
    tmp.innerHTML = res.documents.map(cardHtml).join('');
    for (const [i, li] of [...tmp.children].entries()) {
      grid.append(li);
      drawThumb(li, res.documents[i]);
      fitter.observe(li.querySelector('.thumb'));
    }
    docs = docs.concat(res.documents);
    more.hidden = !res.more;
    const empty = $('#docs-empty');
    empty.hidden = docs.length > 0;
    empty.innerHTML = filter.q || filter.type
      ? 'Nothing matches. Try another search.'
      : 'Nothing here yet. <a href="/app?new=invoice">Make your first invoice</a> or <a href="/app?new=receipt">receipt</a>.';
  } catch (e) {
    if (token === loadToken) status(e.message);
  } finally {
    more.disabled = false;
  }
}

$('#load-more').addEventListener('click', () => loadDocs(true));

document.querySelector('.filter').addEventListener('click', (e) => {
  const b = e.target.closest('[data-type]'); if (!b) return;
  for (const x of document.querySelectorAll('.filter [data-type]')) x.setAttribute('aria-pressed', String(x === b));
  filter.type = b.dataset.type;
  loadDocs();
});

let searchTimer = null;
$('#doc-search').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { filter.q = e.target.value.trim(); loadDocs(); }, 250);
});

$('#doc-grid').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-remove]'); if (!btn) return;
  const li = btn.closest('li[data-id]');
  const d = docs.find((x) => String(x.id) === li.dataset.id); if (!d) return;
  if (!confirm(`Delete ${d.number}${d.clientName ? ' for ' + d.clientName : ''}? This can't be undone.`)) return;
  btn.disabled = true;
  try {
    await api.deleteDocument(d.id);
    li.remove();
    docs = docs.filter((x) => x !== d);
    $('#docs-empty').hidden = docs.length > 0;
    status(`Deleted ${d.number}.`);
    loadDashboard();
  } catch (err) {
    status(err.message); btn.disabled = false;
  }
});

// ---------- header ----------
async function loadPlan() {
  try { plan = await api.billing(); } catch { return; }
  const pill = $('#plan-pill');
  const pro = isPro();
  const used = Math.min(plan.used, plan.limit || 0);
  pill.hidden = false;
  pill.classList.toggle('pro', pro);
  pill.classList.toggle('full', !pro && plan.used >= plan.limit);
  pill.textContent = pro ? 'Pro' : `${used} of ${plan.limit} this month`;
  pill.setAttribute('aria-label', pro ? 'Your plan: Pro' : `Free plan: ${used} of ${plan.limit} documents used this month`);
}

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action]'); if (!b) return;
  if (b.dataset.action === 'sign-out') {
    try { await api.logout(); } catch { /* signed out anyway */ }
    try { localStorage.removeItem('eko.draft.v2'); } catch { /* ignore */ }
    location.href = '/login';
  } else if (b.dataset.action === 'setup-dismiss') {
    markSetupDone(businessId);
    $('#setup-card').hidden = true;
  } else if (b.dataset.action === 'resend-verification') {
    b.disabled = true;
    try { await api.resendVerification(); b.textContent = 'Sent. Check your inbox.'; } catch (err) { status(err.message); b.disabled = false; }
  }
});

// Until setup is finished or hidden, a card lists what's still missing.
function drawSetup() {
  const card = $('#setup-card');
  const steps = setupSteps(biz);
  const left = steps.filter((x) => !x.done);
  card.hidden = !biz.name || setupDone(businessId) || !left.length;
  if (card.hidden) return;
  $('#setup-count').textContent = `${steps.length - left.length} of ${steps.length} done. It makes your documents look like yours.`;
  $('#setup-list').innerHTML = steps.map((x) => `<li class="${x.done ? 'done' : ''}"><a href="/welcome${x.hash}">${esc(x.label)}</a></li>`).join('');
  $('#setup-go').href = '/welcome' + left[0].hash;
}

// Template rows: the full designs all year, and the Christmas templates from 1 December to
// 6 January. Each card is drawn in the user's own brand and opens a new document in that look.
function drawRow(section, row, themes, preview) {
  $(section).hidden = !themes.length;
  if (!themes.length) return;
  const el = $(row);
  const layoutOf = (t) => (t.design ? t.layout : null);
  el.innerHTML = themes.map((t) => {
    const [type, layout] = preview(t);
    return `<li class="season-card">
      <a class="thumb" href="${newDocUrl(type, layout, t.id)}" aria-label="New ${esc(t.name)} ${type}"><div class="thumb-scaler"></div></a>
      <div class="card-meta"><strong>${esc(t.name)}</strong><span>${esc(t.blurb)}</span>
        <span class="season-links"><a href="${newDocUrl('receipt', layoutOf(t) || 'slip', t.id)}">Receipt</a><a href="${newDocUrl('invoice', layoutOf(t) || 'a4', t.id)}">Invoice</a></span></div>
    </li>`;
  }).join('');
  const name = biz.name || 'Your business';
  el.querySelectorAll('li').forEach((li, i) => {
    const [type, layout] = preview(themes[i]);
    const d = sampleDoc(biz, type, layout, themes[i].id);
    li.querySelector('.thumb-scaler').innerHTML = (layout === 'a4' ? renderA4 : renderSlip)(d, calc(d), { ...biz, name });
    fitInto(li.querySelector('.thumb'));
  });
}
function drawTemplateRows() {
  drawRow('#season', '#season-row', Object.keys(SEASONS).filter((id) => inSeason(id)).flatMap(seasonThemes), () => ['receipt', 'slip']);
  // A4 designs show an invoice, slip designs a receipt.
  drawRow('#designs', '#designs-row', designThemes(), (t) => (t.layout === 'a4' ? ['invoice', 'a4'] : ['receipt', 'slip']));
}

async function loadBrand() {
  try {
    biz = await api.getSettings();
    if (biz.logoVersion) biz.logo = await api.logoDataUrl(biz.logoVersion).catch(() => '');
  } catch { /* pictures fall back to the default look */ }
  await ensureFonts(brandFaces(brandOf(biz))).catch(() => {});
}

async function start() {
  let user, business;
  try { ({ user, business } = await api.me()); } catch (e) {
    if (e.status !== 401) { document.documentElement.classList.remove('auth-pending'); status(e.message); }
    return;
  }
  const first = (user.name || '').trim().split(/\s+/)[0];
  $('#hello').textContent = first ? `Welcome back, ${first}` : 'Welcome back';
  $('#who').textContent = business ? business.name : (user.name || user.email);
  $('#who').title = `Signed in as ${user.email}. Open your team.`;
  if (user.emailVerified === false) {
    $('#verify-email').textContent = user.email;
    $('#verify-banner').hidden = false;
  }
  document.documentElement.classList.remove('auth-pending');

  // The pictures need the brand and the plan (for the watermark); draw them once both are known.
  businessId = business ? business.id : 0;
  const ready = Promise.all([loadBrand().then(() => { drawSetup(); drawTemplateRows(); }), loadPlan()]);
  loadDashboard();
  loadRecurring();
  await ready;
  loadDocs();
}
start();

