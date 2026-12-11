// The server's headless Chrome opens /render?t=<one-time token>, draws the document here
// (watermark included when the server says so) and takes a picture of it. A long A4 document
// is drawn as pages stacked with no gap, and body[data-pages] says how many.
import './fonts.js';
import './docs.css';
import { ensureFonts } from './fonts.js';
import { calc } from './calc.js';
import { renderSlip, renderA4 } from './templates.js';
import { paginate } from './pages.js';
import { brandOf, brandFaces } from './brand.js';

async function draw() {
  const token = new URLSearchParams(location.search).get('t') || '';
  const res = await fetch('/api/public/render/' + encodeURIComponent(token), { cache: 'no-store', credentials: 'omit' });
  if (!res.ok) throw new Error(`render data: ${res.status}`);
  const { document: doc, business: biz = {}, watermark } = await res.json();
  await ensureFonts(brandFaces(brandOf(biz)), 15000);
  const el = document.getElementById('doc');
  el.innerHTML = (doc.layout === 'a4' ? renderA4 : renderSlip)(doc, calc(doc), biz, { watermark: !!watermark });
  await Promise.all([...el.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  await document.fonts.ready;
  // A long A4 list goes onto more pages; the server cuts the picture into them for the PDF.
  document.body.dataset.pages = String(doc.layout === 'a4' ? paginate(el) : 1);
}

draw()
  .catch((e) => { document.body.dataset.error = e.message || 'render failed'; })
  .finally(() => { document.body.dataset.done = '1'; });
