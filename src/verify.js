// Confirm email: the token comes from the emailed link (?token=…).
import { $, showPanel } from './authform.js';
import { api } from './api.js';

const token = new URLSearchParams(location.search).get('token') || '';
if (token) history.replaceState(null, '', '/verify');

async function run() {
  if (!token) {
    $('#failed-why').textContent = "The link is missing its code. Open it from the email again.";
    return showPanel('failed');
  }
  try {
    const { email } = await api.verifyEmail(token);
    $('#done-email').textContent = email;
    showPanel('done');
  } catch (err) {
    $('#failed-why').textContent = err.message;
    showPanel('failed');
  }
}
run();
