// The money-at-a-glance part of the home page: totals, unpaid invoices and repeating invoices.
import { fmt, esc, niceDate } from './calc.js';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const INTERVALS = { weekly: 'Every week', monthly: 'Every month', quarterly: 'Every 3 months', yearly: 'Every year' };

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const studio = (id, act) => `/app?doc=${id}${act ? '&do=' + act : ''}`;

/** The totals tiles, one row per currency. */
export function tilesHtml(dash) {
  const monthName = MONTHS[+dash.month.slice(5) - 1];
  const many = dash.totals.length > 1;
  if (!dash.totals.length) {
    return `<div class="dash-tiles"><div class="tile"><span class="tile-label">Unpaid</span><b>—</b><small>no invoices yet</small></div>
      <div class="tile"><span class="tile-label">Overdue</span><b>—</b><small>nothing late</small></div>
      <div class="tile good"><span class="tile-label">Received in ${monthName}</span><b>—</b><small>no receipts yet</small></div></div>`;
  }
  return dash.totals.map((t) => `
    ${many ? `<h3 class="dash-cur">${esc(t.currency)}</h3>` : ''}
    <div class="dash-tiles">
      <div class="tile"><span class="tile-label">Unpaid</span><b>${fmt(t.outstanding, t.currency)}</b><small>${plural(t.unpaidCount, 'invoice')}</small></div>
      <div class="tile ${t.overdueCount ? 'late' : ''}"><span class="tile-label">Overdue</span><b>${fmt(t.overdue, t.currency)}</b><small>${plural(t.overdueCount, 'invoice')}</small></div>
      <div class="tile good"><span class="tile-label">Received in ${monthName}</span><b>${fmt(t.received, t.currency)}</b><small>${plural(t.receivedCount, 'receipt')} · invoiced ${fmt(t.invoiced, t.currency)}</small></div>
    </div>`).join('');
}

/** Unpaid invoices, each with links into the studio to remind, record a payment or open it. */
export function unpaidHtml(dash, limit = Infinity) {
  if (!dash.unpaid.length) return '<p class="plan-status">Nothing is owed right now. 🎉</p>';
  const rows = dash.unpaid.slice(0, limit).map((u) => {
    const when = u.overdue
      ? `<span class="due late">${plural(u.daysLate, 'day')} late</span>`
      : u.dueDate ? `<span class="due">Due ${esc(niceDate(u.dueDate))}</span>` : '<span class="due none">No due date</span>';
    return `<li>
      <div class="meta">
        <strong>${esc(u.clientName) || 'No client'}</strong>
        <span>${esc(u.number)} · ${fmt(u.total, u.currency)}${u.paid ? ` · paid ${fmt(u.paid, u.currency)}` : ''}</span>
      </div>
      <div class="owed"><b>${fmt(u.outstanding, u.currency)}</b>${when}</div>
      <div class="row-actions">
        <a class="btn small" href="${studio(u.id, 'remind')}">Remind</a>
        <a class="btn small ghost" href="${studio(u.id, 'receipt')}">Record payment</a>
        <a class="btn small ghost" href="${studio(u.id)}">Open</a>
      </div>
    </li>`;
  }).join('');
  const more = dash.unpaid.length > limit ? `<p class="plan-fine">And ${plural(dash.unpaid.length - limit, 'more unpaid invoice')}.</p>` : '';
  return `<ul class="dash-list">${rows}</ul>${more}`;
}

/** Repeating invoices with pause, resume and delete (data-action recurring-*). */
export function recurringHtml(list) {
  if (!list || !list.items.length) return '';
  const rows = list.items.map((r) => {
    const finished = !r.active && r.endDate && r.nextDate > r.endDate;
    const state = !r.active
      ? `<span class="due none">${finished ? 'Finished' : 'Paused'}</span>`
      : `<span class="due">Next ${esc(niceDate(r.nextDate))}</span>`;
    return `<li>
      <div class="meta">
        <strong>${esc(r.clientName) || 'No client'}</strong>
        <span>${esc(INTERVALS[r.interval])} · ${r.made} made${r.lastNumber ? ` · last ${esc(r.lastNumber)}` : ''}${r.sendEmail ? ' · emailed' : ''}</span>
        ${r.lastError ? `<span class="warn">${esc(r.lastError)}</span>` : ''}
      </div>
      <div class="owed"><b>${fmt(r.total, r.currency)}</b>${state}</div>
      <div class="row-actions">
        ${r.active
          ? `<button type="button" class="btn small ghost" data-action="recurring-pause" data-id="${r.id}">Pause</button>`
          : (finished ? '' : `<button type="button" class="btn small" data-action="recurring-resume" data-id="${r.id}">Resume</button>`)}
        <button type="button" class="icon-btn del" data-action="recurring-delete" data-id="${r.id}" aria-label="Delete the repeating invoice for ${esc(r.clientName)}">✕</button>
      </div>
    </li>`;
  }).join('');
  return `<ul class="dash-list">${rows}</ul>`;
}
