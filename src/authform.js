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

const GOOGLE_ERRORS = {
  google: 'Signing in with Google didn\'t work. Please try again.',
  google_cancelled: 'Google sign-in was cancelled.',
  google_expired: 'That Google sign-in timed out or was opened in another browser. Please try again.',
  google_unverified: 'That Google account\'s email isn\'t confirmed, so we can\'t use it. Use your email and a password instead.',
  google_off: 'Signing in with Google isn\'t available right now. Use your email and a password.',
  too_many: 'Too many new accounts from your network. Try again in an hour.',
};

/**
 * "Continue with Google": shown once the server says it's on. Keeps ?next= so invites and
 * other links still land in the right place, and shows the reason when Google sends the
 * person back with an error.
 */
export function googleSignIn(form, getProviders) {
  const params = new URLSearchParams(location.search);
  const code = params.get('error');
  if (code && GOOGLE_ERRORS[code]) {
    const el = form.querySelector('.form-error');
    el.textContent = GOOGLE_ERRORS[code];
    el.hidden = false;
    params.delete('error');
    history.replaceState(null, '', location.pathname + (params.toString() ? `?${params}` : ''));
  }
  const box = document.getElementById('oauth');
  const btn = document.getElementById('google-btn');
  if (!box || !btn) return;
  if (params.get('next')) btn.href = `/api/auth/google?next=${encodeURIComponent(nextPage())}`;
  btn.addEventListener('click', () => btn.classList.add('busy'));
  addEventListener('pageshow', () => btn.classList.remove('busy')); // back from Google
  getProviders().then((p) => { box.hidden = !p?.google; }).catch(() => {});
}
