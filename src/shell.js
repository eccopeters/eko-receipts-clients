// The app shell shared by the home page and the studio: line icons, drop-down menus
// (<details class="menu">) and the account avatar.

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  edit: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/>',
  layout: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  sticker: '<path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  wand: '<path d="M4 20 15 9"/><path d="M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M20.5 9v2M19.5 10h2M9 3.5v2M8 4.5h2"/>',
  brand: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.7-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7.2" r="1.2"/><circle cx="15.2" cy="7.6" r="1.2"/>',
  business: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1.5M13.5 7H15M9 11h1.5M13.5 11H15M9 15h1.5M13.5 15H15M10 21v-3h4v3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.2 14.2A6.5 6.5 0 0 1 21.5 20"/>',
  folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/>',
  chat: '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.6z"/><path d="M9 9.2c.3 2.4 2.4 4.6 5 5.2l1.2-1.2 1.8.9-.4 1.6c-3.9.2-7.8-3.7-7.6-7.6l1.6-.4.9 1.8z"/>',
  download: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  invoice: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M12 11v6M10 12.5h3a1 1 0 0 1 0 2h-2a1 1 0 0 0 0 2h3"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  backup: '<path d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z"/><path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
};

const sprite = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${
  Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`;
document.body.insertAdjacentHTML('afterbegin', sprite);

// Menus: one open at a time; a click outside, a chosen item or Escape closes them.
const menus = () => [...document.querySelectorAll('details.menu[open]')];
document.addEventListener('click', (e) => {
  const inMenu = e.target.closest('details.menu');
  menus().forEach((m) => { if (m !== inMenu) m.open = false; });
  if (inMenu && e.target.closest('.menu-pop [data-action], .menu-pop a')) inMenu.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const open = menus();
  if (open.length) { open.forEach((m) => { m.open = false; }); open[0].querySelector('summary').focus(); }
});

// On phones the rail is a bar along the bottom with room for about five buttons. Items marked
// data-more move into a "More" sheet there, so nothing hides off the edge of the screen.
// The sheet holds copies of those items, so their links, tabs and actions work as before.
function moreSheet(rail) {
  const extras = [...rail.querySelectorAll('[data-more]')];
  if (!extras.length) return;
  rail.insertAdjacentHTML('beforeend', `<button type="button" class="rail-btn rail-more" aria-expanded="false" aria-controls="more-sheet"><svg class="ic" aria-hidden="true"><use href="#i-more"/></svg><span>More</span></button>`);
  const btn = rail.querySelector('.rail-more');
  const sheet = document.createElement('div');
  sheet.className = 'more-sheet'; sheet.id = 'more-sheet'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'More');
  sheet.innerHTML = '<div class="more-scrim" data-more-close></div><div class="more-card"><div class="more-head"><strong>More</strong><button type="button" class="more-x" data-more-close aria-label="Close"><svg class="ic" aria-hidden="true"><use href="#i-close"/></svg></button></div><div class="more-grid"></div></div>';
  const grid = sheet.querySelector('.more-grid');
  extras.forEach((el) => {
    const c = el.cloneNode(true);
    c.removeAttribute('data-more');
    c.querySelectorAll('[id]').forEach((n) => { n.dataset.mirror = n.id; n.removeAttribute('id'); });
    grid.append(c);
  });
  document.body.append(sheet);
  // Badges (like the saved count) and the selected tab follow the originals.
  const sync = () => {
    grid.querySelectorAll('[data-mirror]').forEach((n) => {
      const o = document.getElementById(n.dataset.mirror); if (!o) return;
      if (n.textContent !== o.textContent) n.textContent = o.textContent;
      if (n.hasAttribute('data-zero') !== o.hasAttribute('data-zero')) n.toggleAttribute('data-zero');
    });
    const here = String(extras.some((el) => el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-current') === 'page'));
    if (btn.getAttribute('aria-pressed') !== here) btn.setAttribute('aria-pressed', here);
  };
  // Watch only the originals, never the More button this changes.
  const watch = new MutationObserver(sync);
  extras.forEach((el) => watch.observe(el, { subtree: true, attributes: true, childList: true, characterData: true }));
  sync();
  const open = (yes) => {
    sheet.hidden = !yes; btn.setAttribute('aria-expanded', String(yes));
    if (yes) (grid.querySelector('[aria-pressed="true"]') || grid.firstElementChild)?.focus();
  };
  btn.addEventListener('click', () => open(sheet.hidden));
  sheet.addEventListener('click', (e) => {
    if (e.target.closest('[data-more-close]')) { open(false); btn.focus(); return; }
    if (e.target.closest('.more-grid > *')) open(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { open(false); btn.focus(); } });
  matchMedia('(max-width: 900px)').addEventListener('change', (m) => { if (!m.matches) open(false); });
}
document.querySelectorAll('.rail').forEach(moreSheet);

// The round avatar shows the business's initials; the menu shows its name and the email.
export function setAccount(name, email) {
  const words = String(name || email || '?').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  const initials = ((words[0] || '?')[0] + (words.length > 1 ? words[words.length - 1][0] : (words[0] || '').slice(1, 2))).toUpperCase();
  document.querySelectorAll('[data-avatar]').forEach((el) => { el.textContent = initials; });
  const who = document.getElementById('who'); if (who) who.textContent = name || email || '';
  const mail = document.getElementById('who-email'); if (mail) mail.textContent = email || '';
  const btn = document.getElementById('acct-btn'); if (btn) btn.setAttribute('aria-label', `Account: ${name || email}`);
}
