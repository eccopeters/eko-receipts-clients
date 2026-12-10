// Forgot password: asks for the email and always shows "check your email",
// so the page can't be used to find out who has an account.
import { $, carryNext, formUi, showPanel } from './authform.js';
import { api } from './api.js';

const form = $('#forgot');
const email = $('#email');
const ui = formUi(form, 'Sending…');
carryNext();
email.focus();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const em = email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return ui.error('Enter a valid email address.', email);
  ui.error('');
  ui.busy(true);
  try {
    await api.forgotPassword(em);
    $('#sent-to').textContent = em;
    showPanel('sent');
  } catch (err) {
    ui.busy(false);
    ui.error(err.message);
  }
});
