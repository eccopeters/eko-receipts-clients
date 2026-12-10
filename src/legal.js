// Terms and Privacy pages.
import './fonts.js';
import './docs.css'; // the colour variables (--ink, --orange …) site.css uses
import './site.css';

document.getElementById('year').textContent = new Date().getFullYear();

// The contact address comes from VITE_CONTACT_EMAIL (set it in Vercel's environment variables).
const email = import.meta.env.VITE_CONTACT_EMAIL;
for (const a of document.querySelectorAll('[data-contact]')) {
  if (email) { a.href = 'mailto:' + email; a.textContent = email; } else a.replaceWith(document.createTextNode('contact us through the email address on our website'));
}
