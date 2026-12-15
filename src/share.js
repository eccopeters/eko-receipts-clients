// A shared document: anyone with the link (/d/<token>) sees it read-only and can download it.
import './fonts.js';
import './docs.css';
import './styles.css';
import { toPng, getFontEmbedCSS } from 'html-to-image';
import { api, dataUrl } from './api.js';
import { ensureFonts } from './fonts.js';
import { calc, fmt } from './calc.js';
import { renderSlip, renderA4 } from './templates.js';
import { paginate } from './pages.js';
import { brandOf, brandFaces } from './brand.js';
import { onPhone, fetchAndDeliver } from './save-file.js';

const $ = (s) => document.querySelector(s);
const docEl = $('#doc'), scaler = $('#scaler'), stage = $('#stage');
const token = decodeURIComponent(location.pathname.split('/')[2] || '');
let doc = null, biz = null, picture = false;

const status = (msg) => { $('#status').textContent = msg; };

const exportUrl = (format, inline) => `/api/public/d/${encodeURIComponent(token)}/export/${format}${inline ? '?inline=1' : ''}`;

function render() {
  if (picture) return;
  const c = calc(doc);
  docEl.innerHTML = doc.layout === 'a4' ? renderA4(doc, c, biz) : renderSlip(doc, c, biz);
  if (doc.layout === 'a4') paginate(docEl); // a long list tightens, then goes onto more pages
  fit();
}

// A watermarked (Free plan) document is shown and downloaded as the server's picture of it.
function showPicture() {
  scaler.style.transform = 'none';
  scaler.style.width = '100%';
  stage.style.height = 'auto';
  const img = document.createElement('img');
  img.className = 'doc-picture';
  img.alt = document.title;
  img.onload = () => { img.style.maxWidth = img.naturalWidth / 2 + 'px'; }; // drawn at 2×
  img.onerror = () => status("Couldn't load the document. Try again in a moment.");
  img.src = exportUrl('png', true);
  docEl.replaceChildren(img);
  document.body.classList.add('wm-lock');
}
async function serverDownload(format) {
  status(`Preparing the ${format.toUpperCase()}…`);
  try {
    const how = await fetchAndDeliver(exportUrl(format), `${fileBase()}.${format}`);
    status(how === 'offered' ? '' : `${format.toUpperCase()} downloaded.`);
  } catch (e) { status('Not downloaded: ' + e.message); }
}
function fit() {
  if (picture) return;
  const inner = docEl.firstElementChild; if (!inner) return;
  if (docEl.dataset.pgPending && inner.offsetHeight) { render(); return; } // drawn while hidden
  const s = Math.min(1, Math.max(200, stage.clientWidth - 32) / inner.offsetWidth);
  scaler.style.transform = `scale(${s})`;
  stage.style.height = (docEl.offsetHeight * s + 32) + 'px'; // every page
}
new ResizeObserver(fit).observe(stage);

const fileBase = () => `${doc.number || 'document'}${biz.name ? ' ' + biz.name : ''}`.replace(/[^\w\- ]+/g, '').trim();
const fontsReady = () => ensureFonts(brandFaces(brandOf(biz)));

async function downloadPdf() {
  if (picture || onPhone()) return serverDownload('pdf'); // phones: the server's file, saved through the share sheet
  await fontsReady();
  render(); // pages measured with the fonts in place
  const inner = docEl.firstElementChild;
  $('#page-size').textContent = doc.layout === 'a4'
    ? '@page { size: A4; margin: 0; }'
    : `@page { size: ${inner.offsetWidth}px ${inner.offsetHeight}px; margin: 0; }`;
  const old = document.title; document.title = fileBase();
  window.print();
  setTimeout(() => { document.title = old; }, 500);
}

async function downloadPng() {
  if (picture || onPhone()) return serverDownload('png');
  status('Preparing image…');
  try {
    await fontsReady();
    render(); // pages measured with the fonts in place
    const node = docEl.classList.contains('pg-many') ? docEl : docEl.firstElementChild; // every page
    const opts = { pixelRatio: 2, cacheBust: true, width: node.offsetWidth, height: node.offsetHeight, style: { transform: 'none' } };
    try { opts.fontEmbedCSS = await getFontEmbedCSS(node); } catch { /* falls back to automatic embedding */ }
    await toPng(node, opts); // warm-up pass so text is never missing from the first render
    const a = document.createElement('a'); a.href = await toPng(node, opts); a.download = fileBase() + '.png'; a.click();
    status('');
  } catch {
    status('Could not make the image. Use Download PDF instead.');
  }
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-action]'); if (!a) return;
  if (a.dataset.action === 'pdf') downloadPdf();
  else if (a.dataset.action === 'png') downloadPng();
});

async function start() {
  if (!/^[\w-]{16,32}$/.test(token)) return missing();
  let data;
  try {
    data = await api.publicDocument(token);
  } catch (e) {
    return missing(e.status === 404 ? null : e.message);
  }
  doc = data.document; biz = data.business || {};
  const kind = doc.type === 'invoice' ? 'Invoice' : 'Receipt';
  const amount = doc.type === 'invoice' ? calc(doc).total : calc(doc).paidNow;
  document.title = `${kind} ${doc.number}${biz.name ? ' from ' + biz.name : ''}`;
  $('#share-from').textContent = `${kind} ${doc.number}${biz.name ? ' · ' + biz.name : ''} · ${fmt(amount, doc.currency)}`;
  $('#share-actions').hidden = false;
  $('#made-with').hidden = !data.madeWith;
  // The business's own payment page, while something is still owed on the invoice.
  if (doc.type === 'invoice' && biz.payLink && /^https:\/\//.test(biz.payLink) && data.outstanding > 0) {
    $('#pay-due').textContent = fmt(data.outstanding, doc.currency);
    $('#pay-now').href = biz.payLink;
    $('#pay-bar').hidden = false;
  }
  picture = !!data.watermark;
  if (picture) return showPicture();
  render();
  if (biz.logoVersion) {
    try { biz.logo = await dataUrl(`/public/d/${encodeURIComponent(token)}/logo?v=${biz.logoVersion}`); render(); } catch { /* shows the monogram instead */ }
  }
  fontsReady().then(render);
}

function missing(why) {
  $('#share-from').textContent = 'Eko Invoice & Receipt Studio';
  if (why) $('#share-missing-why').textContent = why;
  $('#share-missing').hidden = false;
  stage.hidden = true;
}

start();
