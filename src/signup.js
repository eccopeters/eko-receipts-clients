// Sign-up page: creates the account and its business, then opens the setup wizard.
import { $, nextPage, carryNext, passwordToggles, formUi, googleSignIn } from './authform.js';
import { api } from './api.js';

const form = $('#signup');
const f = { name: $('#name'), businessName: $('#businessName'), email: $('#email'), password: $('#password') };
const ui = formUi(form, 'Creating your account…');
passwordToggles();
carryNext();
googleSignIn(form, api.providers);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = Object.fromEntries(Object.entries(f).map(([k, el]) => [k, k === 'password' ? el.value : el.value.trim()]));
  if (!v.name) return ui.error('Enter your name.', f.name);
  if (!v.businessName) return ui.error('Enter your business name.', f.businessName);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return ui.error('Enter a valid email address.', f.email);
  if (v.password.length < 8) return ui.error('Use at least 8 characters for your password.', f.password);
  ui.error('');
  ui.busy(true);
  try {
    await api.signup(v);
    // New accounts go to the optional setup wizard, unless they were on their way somewhere.
    location.replace(new URLSearchParams(location.search).get('next') ? nextPage() : '/welcome');
  } catch (err) {
    ui.busy(false);
    const field = err.status === 409 ? f.email : null;
    if (err.status === 409) {
      ui.error('');
      form.querySelector('.form-error').innerHTML = 'There\'s already an account with that email. <a href="/login">Sign in</a> or <a href="/forgot">reset your password</a>.';
      form.querySelector('.form-error').hidden = false;
      f.email.setAttribute('aria-invalid', 'true');
      f.email.focus();
      return;
    }
    ui.error(err.message, field);
  }
});

api.checkSession().then(() => location.replace(nextPage())).catch(() => f.name.focus());
