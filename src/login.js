// Sign-in page: posts the email and password, then goes to the studio (or the page in ?next=).
import './fonts.js';
import './docs.css';
import './site.css';
import { api } from './api.js';

const form = document.getElementById('login');
const email = document.getElementById('email');
const password = document.getElementById('password');
const errorEl = document.getElementById('error');
const submit = document.getElementById('submit');
const toggle = document.getElementById('toggle-pw');

// Only go back to a page on this site, never to another address.
function nextPage() {
  const next = new URLSearchParams(location.search).get('next') || '';
  return next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login') ? next : '/app';
}

function showError(msg, field) {
  errorEl.textContent = msg;
  errorEl.hidden = !msg;
  [email, password].forEach((f) => f.removeAttribute('aria-invalid'));
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}

function busy(on) {
  submit.disabled = on;
  submit.innerHTML = on ? '<span class="spinner" aria-hidden="true"></span> Signing in…' : 'Sign in';
}

toggle.addEventListener('click', () => {
  const show = password.type === 'password';
  password.type = show ? 'text' : 'password';
  toggle.textContent = show ? 'Hide' : 'Show';
  toggle.setAttribute('aria-pressed', String(show));
  password.focus();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const em = email.value.trim();
  if (!em) return showError('Enter your email.', email);
  if (!password.value) return showError('Enter your password.', password);
  showError('');
  busy(true);
  try {
    await api.login(em, password.value);
    location.replace(nextPage());
  } catch (err) {
    busy(false);
    password.value = '';
    showError(err.message, err.status === 401 ? password : null);
  }
});

// Already signed in? Skip the form.
api.checkSession().then(() => location.replace(nextPage())).catch(() => email.focus());
