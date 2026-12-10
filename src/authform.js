// Shared by the sign-in, sign-up, forgot-password, reset and verify pages.
import './fonts.js';
import './docs.css';
import './site.css';

export const $ = (s, r = document) => r.querySelector(s);

/** The page to go to afterwards: ?next= when it's on this site, otherwise the home page. */
export function nextPage() {
  const next = new URLSearchParams(location.search).get('next') || '';
  const authPages = ['/login', '/signup', '/forgot', '/reset', '/verify'];
  const ok = next.startsWith('/') && !next.startsWith('//') && !authPages.some((p) => next.startsWith(p));
  return ok ? next : '/home';
}

/** Keeps ?next= on links between the sign-in pages. */
export function carryNext() {
  const next = new URLSearchParams(location.search).get('next');
  if (!next) return;
  document.querySelectorAll('a[data-keep-next]').forEach((a) => {
    const u = new URL(a.href, location.origin);
    u.searchParams.set('next', next);
    a.href = u.pathname + u.search;
  });
}

/** "Show" / "Hide" buttons next to password boxes. */
export function passwordToggles() {
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    const input = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', String(show));
      input.focus();
    });
  });
}

/** Error box and busy button for one form. */
export function formUi(form, busyLabel) {
  const errorEl = form.querySelector('.form-error');
  const submit = form.querySelector('[type=submit]');
  const label = submit.innerHTML;
  const fields = () => Array.from(form.querySelectorAll('input'));
  // Once the person starts fixing a field, the old message goes away.
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') {
      e.target.removeAttribute('aria-invalid');
      errorEl.hidden = true;
    }
  });
  return {
    error(msg, field) {
      errorEl.textContent = msg || '';
      errorEl.hidden = !msg;
      fields().forEach((f) => f.removeAttribute('aria-invalid'));
      if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
      return false;
    },
    busy(on) {
      submit.disabled = on;
      submit.innerHTML = on ? `<span class="spinner" aria-hidden="true"></span> ${busyLabel}` : label;
    },
  };
}

/** Shows one of the page's panels (e.g. the form, or a "check your email" message). */
export function showPanel(id) {
  document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.id !== id; });
  const h = document.querySelector(`#${id} h1`);
  if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
}
