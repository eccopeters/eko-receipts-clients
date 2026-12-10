// Reset password: the token comes from the emailed link (?token=…).
import { $, passwordToggles, formUi, showPanel } from './authform.js';
import { api } from './api.js';

const token = new URLSearchParams(location.search).get('token') || '';
// Keep the token out of the address bar (and so out of history and screenshots).
if (token) history.replaceState(null, '', '/reset');

const form = $('#reset');
const password = $('#password');
const ui = formUi(form, 'Saving…');
passwordToggles();

if (!token) showPanel('missing');
else password.focus();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (password.value.length < 8) return ui.error('Use at least 8 characters for your password.', password);
  ui.error('');
  ui.busy(true);
  try {
    const r = await api.resetPassword(token, password.value);
    location.replace(r && r.signedIn ? '/home' : '/login');
  } catch (err) {
    ui.busy(false);
    if (err.status === 400 && /expired|already used/i.test(err.message)) {
      form.querySelector('.form-error').innerHTML = `${err.message.replace(/[<>&]/g, '')} <a href="/forgot">Send a new link</a>`;
      form.querySelector('.form-error').hidden = false;
      return;
    }
    ui.error(err.message, password);
  }
});
