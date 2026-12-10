// Accept an invite to join a business's team: /join?token=…
import { $, passwordToggles, formUi, showPanel } from './authform.js';
import { api } from './api.js';

const token = new URLSearchParams(location.search).get('token') || '';
const fill = (sel, text) => document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });

function failed(why) {
  if (why) $('#failed-why').textContent = why;
  showPanel('failed');
}

async function run() {
  if (!token) return failed("The link is missing its code. Open it from the email again.");
  let invite;
  try { invite = await api.showInvite(token); } catch (e) { return failed(e.message); }
  fill('[data-business]', invite.business);
  fill('[data-inviter]', invite.invitedBy || 'The owner');
  fill('[data-email]', invite.email);
  $('#email').value = invite.email;

  let me = null, signedIn = false;
  try { me = await api.checkSession(); signedIn = true; } catch (e) { signedIn = e.status === 403; } // 403: signed in, in no business yet
  if (signedIn) {
    if (me && me.user.email !== invite.email) {
      $('#signed-in-as').textContent = me.user.email;
      return showPanel('wrong');
    }
    return showPanel('confirm');
  }
  if (invite.hasAccount) {
    $('#signin-link').href = '/login?next=' + encodeURIComponent(location.pathname + location.search);
    return showPanel('signin');
  }
  showPanel('new');
}

async function accept(body) {
  await api.acceptInvite(token, body);
  history.replaceState(null, '', '/join'); // the link is used up
  showPanel('done');
}

$('#accept').addEventListener('click', async (e) => {
  e.target.disabled = true;
  try { await accept(); } catch (err) {
    e.target.disabled = false;
    $('#confirm-error').textContent = err.message; $('#confirm-error').hidden = false;
  }
});

$('#switch-account').addEventListener('click', async () => {
  try { await api.logout(); } catch { /* signed out anyway */ }
  location.reload();
});

const form = $('#join');
const ui = formUi(form, 'Joining…');
passwordToggles();
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  const password = form.elements.password.value;
  if (!name) return ui.error('Enter your name.', form.elements.name);
  if (password.length < 8) return ui.error('Use at least 8 characters for your password.', form.elements.password);
  ui.busy(true);
  try {
    await accept({ name, password });
  } catch (err) {
    ui.busy(false);
    if (err.status === 401) { location.reload(); return; } // an account exists now: sign in instead
    ui.error(err.message);
  }
});

run();
