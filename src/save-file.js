// Handing a finished PDF or PNG to the person. On a computer it downloads. On a phone a
// download link is unreliable: iPhone Safari opens the picture in place of the page
// (with no way to save it but a long press) once a download starts after a wait, as
// ours do while the server draws the file. So on phones the file is offered through the
// phone's own share sheet ("Save Image", "Save to Files", WhatsApp...), from a button
// the person taps once the file is ready: the share sheet needs a fresh tap to open.

/** A phone or tablet: a touch screen as the main pointer. */
export const onPhone = () => matchMedia('(pointer: coarse)').matches && matchMedia('(hover: none)').matches;

function canShare(file) {
  try { return !!navigator.canShare && navigator.canShare({ files: [file] }); } catch { return false; }
}

function download(url, name) {
  const a = document.createElement('a'); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

const CSS = `
.sf-sheet { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); z-index: 1000; max-width: 460px; margin: 0 auto;
  padding: 16px; border-radius: 16px; background: #1E1A17; color: #FFF8EC; box-shadow: 0 18px 40px rgba(0,0,0,.35); font: 15px/1.4 Inter, system-ui, sans-serif; }
.sf-sheet p { margin: 0 34px 12px 0; }
.sf-sheet p b { display: block; font-size: 16px; }
.sf-sheet p small { color: rgba(255, 248, 236, .7); }
.sf-row { display: flex; gap: 8px; }
.sf-row > * { flex: 1; display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 14px; border-radius: 999px;
  font: 700 15px Inter, system-ui, sans-serif; text-decoration: none; cursor: pointer; border: 0; }
.sf-save { background: #FF751F; color: #1E1A17; }
.sf-open { background: rgba(255, 248, 236, .12); color: #FFF8EC; }
.sf-x { position: absolute; top: 10px; right: 10px; width: 34px; height: 34px; border: 0; border-radius: 50%; background: rgba(255, 248, 236, .12); color: #FFF8EC; font-size: 20px; line-height: 1; cursor: pointer; }
`;
let sheet = null;
function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }

function offer(file, url) {
  if (!document.getElementById('sf-css')) {
    const s = document.createElement('style'); s.id = 'sf-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  closeSheet();
  const kind = file.type === 'application/pdf' ? 'PDF' : 'picture';
  sheet = document.createElement('div');
  sheet.className = 'sf-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', `Your ${kind} is ready`);
  sheet.innerHTML = `<button type="button" class="sf-x" aria-label="Close">×</button>
    <p><b>Your ${kind} is ready</b><small>Tap Save, then choose ${kind === 'PDF' ? '“Save to Files”' : '“Save Image”'} or send it straight to a chat.</small></p>
    <div class="sf-row"><button type="button" class="sf-save">Save</button><a class="sf-open" target="_blank" rel="noopener">Open</a></div>`;
  sheet.querySelector('.sf-open').href = url;
  sheet.querySelector('.sf-x').addEventListener('click', closeSheet);
  sheet.querySelector('.sf-save').addEventListener('click', async () => {
    try { await navigator.share({ files: [file] }); closeSheet(); }
    catch (e) { if (e.name !== 'AbortError') download(url, file.name); }
  });
  document.body.appendChild(sheet);
  sheet.querySelector('.sf-save').focus();
}

/**
 * Gives the person a finished file. Returns 'offered' when the phone's share sheet is
 * waiting for a tap, 'downloaded' otherwise.
 */
export function deliverFile(blob, name) {
  const url = URL.createObjectURL(blob);
  setTimeout(() => URL.revokeObjectURL(url), 10 * 60 * 1000);
  const file = new File([blob], name, { type: blob.type || (name.endsWith('.pdf') ? 'application/pdf' : 'image/png') });
  if (onPhone() && canShare(file)) { offer(file, url); return 'offered'; }
  download(url, name);
  return 'downloaded';
}

/** Fetches a file the server makes and gives it to the person (see deliverFile). */
export async function fetchAndDeliver(url, name) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) {
    let msg = `Server error (${res.status}).`;
    try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
    throw new Error(msg);
  }
  return deliverFile(await res.blob(), name);
}
