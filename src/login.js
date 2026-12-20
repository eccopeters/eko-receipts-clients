// Sign-in page: posts the email and password, then goes to the studio (or the page in ?next=).
import { $, nextPage, carryNext, passwordToggles, formUi, googleSignIn } from './authform.js';
import { api } from './api.js';

const form = $('#login');
const email = $('#email');
const password = $('#password');
const ui = formUi(form, 'Signing in…');
passwordToggles();
carryNext();
googleSignIn(form, api.providers);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const em = email.value.trim();
  if (!em) return ui.error('Enter your email.', email);
  if (!password.value) return ui.error('Enter your password.', password);
  ui.error('');
  ui.busy(true);
  try {
    await api.login(em, password.value);
    location.replace(nextPage());
  } catch (err) {
    ui.busy(false);
    password.value = '';
    ui.error(err.message, err.status === 401 ? password : null);
  }
});

// Already signed in? Skip the form.
api.checkSession().then(() => location.replace(nextPage())).catch(() => email.focus());
