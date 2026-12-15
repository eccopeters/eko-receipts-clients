// The studio's sticker tools: a palette to tap or drag stickers from, and handles on the
// preview to move, resize, turn and delete them. Works with a mouse, a pen or a finger.
import { esc } from './calc.js';
import { brandOf, docStyle } from './brand.js';
import { STICKERS, STICKER_COLORS, TEXTBOX_FONTS, stickerOf, hasText, stickerArt, imageSrcOk } from './stickers.js';
import { prepareStickerImage } from './bgremove.js';

const MAX = 40;
const MAX_PICTURES = 8; // per document (the server allows the same)
// Pictures the customer uploaded, kept in this browser so they can be used again.
const KEY_LIB = 'eko-sticker-pictures';
const LIB_MAX = 16;
const loadLib = () => { try { const l = JSON.parse(localStorage.getItem(KEY_LIB) || '[]'); return Array.isArray(l) ? l.filter(imageSrcOk) : []; } catch { return []; } };
const saveLib = (l) => { try { localStorage.setItem(KEY_LIB, JSON.stringify(l.slice(0, LIB_MAX))); } catch { /* full or private: the picture is still on the document */ } };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round1 = (v) => Math.round(v * 10) / 10;

/**
 * panel: the sticker section of the form; docEl: the preview's #doc; getDoc/getBiz give the
 * current document and business; changed() redraws the preview and keeps the draft.
 */
export function initStickerEditor({ panel, docEl, getDoc, getBiz, changed, status, onSelect = () => {} }) {
  let sel = -1; // index of the selected sticker
  let group = 'icons';
  const list = () => { const d = getDoc(); if (!Array.isArray(d.stickers)) d.stickers = []; return d.stickers; };
  const root = () => docEl.firstElementChild;

  // ---------- palette ----------
  function renderPalette() {
    const b = brandOf(getBiz());
    const pal = panel.querySelector('[data-stk-palette]');
    pal.setAttribute('style', docStyle(b)); // the brand's fonts and colours, as on the document
    if (group === 'uploads') {
      pal.innerHTML = `<label class="stk-pick stk-upload" title="Upload a picture: PNG, JPEG, WebP, GIF or SVG">
          <input type="file" class="visually-hidden" data-stk-file accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml">
          <span aria-hidden="true">+</span><small>Upload</small></label>` +
        loadLib().map((src, i) => `<div class="stk-lib">
          <button type="button" class="stk-pick" draggable="true" data-kind="image" data-lib="${i}" title="Tap to add, or drag onto the preview" aria-label="Add your picture ${i + 1}"><img src="${src}" alt=""></button>
          <button type="button" class="stk-forget" data-stk-forget="${i}" aria-label="Remove picture ${i + 1} from your pictures">×</button></div>`).join('');
    } else {
      pal.innerHTML = STICKERS.filter((s) => s.group === group).map((s) =>
        `<button type="button" class="stk-pick" draggable="true" data-kind="${s.kind}" title="${esc(s.name)}: tap to add, or drag onto the preview" aria-label="Add ${esc(s.name)}">
          <span class="stk-pv">${stickerArt({ ...s, color: '' }, b, getBiz().name)}</span></button>`).join('');
    }
    const hint = panel.querySelector('[data-stk-hint]');
    if (hint) hint.textContent = group === 'uploads'
      ? 'Upload your own icon, logo or photo. A plain background is taken off for you. Your pictures stay in this browser to use again.'
      : 'Tap one to add it, or drag it onto the preview. Then drag it into place.';
    panel.querySelectorAll('[data-stk-group]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.stkGroup === group)));
  }
  function add(kind, x = null, y = null, src = '') {
    const k = stickerOf(kind); if (!k) return;
    const l = list();
    if (l.length >= MAX) { status(`A document can have at most ${MAX} stickers.`); return; }
    if (kind === 'image') {
      if (!imageSrcOk(src)) return;
      if (l.filter((s) => s.kind === 'image').length >= MAX_PICTURES) { status(`A document can have at most ${MAX_PICTURES} pictures.`); return; }
    }
    const n = l.length % 6;
    l.push({ kind, x: x ?? 50 + (n - 2.5) * 4, y: y ?? 30 + n * 3, size: k.size, rot: k.group === 'words' && kind !== 'textbox' ? -6 : 0, color: '', text: k.text || '',
      ...(kind === 'image' ? { src } : {}), ...(kind === 'textbox' ? { font: 'body', fs: 24, bold: false, italic: false, align: 'left', bg: '' } : {}) });
    sel = l.length - 1; onSelect(sel);
    changed(); renderEdit();
    // On a phone the preview is below the form: bring the new sticker into view to drag it.
    const el = docEl.querySelector(`[data-stk="${sel}"]`);
    if (el && x === null) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); status('Sticker added: drag it into place.'); }
    }
  }

  // ---------- the selected sticker's settings ----------
  // The selected sticker's settings show in every panel with a [data-stk-edit] box
  // (Stickers, and Customise for text boxes).
  const boxes = () => [...document.querySelectorAll('[data-stk-edit]')];
  // A text box's own colour is ink, not the brand's: its first swatch says so.
  const colorRow = (name, key, value, label, allowNone, ink = false) => `
      <div class="stk-colors" role="radiogroup" aria-label="${label}">
        ${allowNone ? `<label class="stk-col is-none" title="None"><input type="radio" name="${name}" data-stk-k="${key}" value=""${!value ? ' checked' : ''}><span></span></label>` : ''}
        ${STICKER_COLORS.filter((c) => !allowNone || c).map((c) => `<label class="stk-col${c === '' && !ink ? ' is-brand' : ''}" title="${c === '' ? (ink ? 'Ink' : 'Brand colour') : c}"><input type="radio" name="${name}" data-stk-k="${key}" value="${c}"${(value || '') === c ? ' checked' : ''}><span style="background:${c || (ink ? '#17120E' : 'var(--brand, #F26A21)')}"></span></label>`).join('')}
        <label class="stk-col stk-custom" title="Any colour"><input type="color" data-stk-k="${key}" data-custom value="${value || '#F26A21'}"><span aria-hidden="true">+</span></label>
      </div>`;
  function renderEdit() {
    const s = list()[sel];
    const n = list().length;
    panel.querySelector('[data-stk-count]').textContent = n ? `${n} on this document` : '';
    panel.querySelector('[data-stk-clear]').hidden = !n;
    boxes().forEach((box, bi) => {
      if (!s) { box.hidden = true; box.innerHTML = ''; return; }
      box.hidden = false;
      const k = stickerOf(s.kind), tb = s.kind === 'textbox';
      box.innerHTML = `
      <div class="stk-edit-head"><b>${esc(k ? k.name : s.kind)}</b><span>Drag it on the preview. Corner handle: ${tb ? 'width' : 'size'} · top handle: turn.</span></div>
      ${tb ? `<label>Words<textarea data-stk-k="text" maxlength="400" rows="3">${esc(s.text)}</textarea></label>
        <div class="grid2">
          <label>Font<select data-stk-k="font">${Object.entries(TEXTBOX_FONTS).map(([v, f]) => `<option value="${v}"${(s.font || 'body') === v ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
          <label>Text size<input type="range" data-stk-k="fs" min="8" max="120" value="${Math.round(s.fs || 22)}"></label>
        </div>
        <div class="stk-style" role="group" aria-label="Lettering">
          <button type="button" class="stk-tog" data-stk-tog="bold" aria-pressed="${!!s.bold}" title="Bold"><b>B</b></button>
          <button type="button" class="stk-tog" data-stk-tog="italic" aria-pressed="${!!s.italic}" title="Italic"><i>I</i></button>
          ${['left', 'center', 'right'].map((a) => `<button type="button" class="stk-tog" data-stk-align="${a}" aria-pressed="${(s.align || 'left') === a}" title="Align ${a}"><svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true"><path d="${a === 'left' ? 'M1 1h14M1 6h9M1 11h12' : a === 'center' ? 'M1 1h14M3.5 6h9M2 11h12' : 'M1 1h14M6 6h9M3 11h12'}" stroke="currentColor" stroke-width="1.8" fill="none"/></svg></button>`).join('')}
        </div>
        <p class="stk-sub">Text colour</p>`
      : hasText(s.kind) ? `<label>Words<input data-stk-k="text" maxlength="60" value="${esc(s.text)}"></label>` : ''}
      ${s.kind === 'image' ? '' : colorRow(`stk-color-${bi}`, 'color', s.color, tb ? 'Text colour' : 'Sticker colour', false, tb)}
      ${tb ? `<p class="stk-sub">Fill behind the words</p>${colorRow(`stk-bg-${bi}`, 'bg', s.bg, 'Fill', true)}` : ''}
      <div class="grid2">
        <label>${tb ? 'Width' : 'Size'}<input type="range" data-stk-k="size" min="16" max="700" value="${Math.round(s.size)}"></label>
        <label>Turn<input type="range" data-stk-k="rot" min="-180" max="180" value="${Math.round(s.rot)}"></label>
      </div>
      <div class="stk-actions">
        <button type="button" class="btn small" data-stk-act="dup">Duplicate</button>
        <button type="button" class="btn small" data-stk-act="front">Bring to front</button>
        <button type="button" class="btn small danger" data-stk-act="del">Delete</button>
      </div>`;
    });
  }
  function select(i) { sel = i; decorate(); renderEdit(); onSelect(i); }
  function remove(i) { list().splice(i, 1); sel = -1; changed(); renderEdit(); }

  panel.addEventListener('click', (e) => {
    const g = e.target.closest('[data-stk-group]');
    if (g) { group = g.dataset.stkGroup; renderPalette(); return; }
    const forget = e.target.closest('[data-stk-forget]');
    if (forget) { const l = loadLib(); l.splice(+forget.dataset.stkForget, 1); saveLib(l); renderPalette(); return; }
    const pick = e.target.closest('.stk-pick');
    if (pick && pick.dataset.kind) { add(pick.dataset.kind, null, null, pick.dataset.lib != null ? loadLib()[+pick.dataset.lib] : ''); return; }
    if (e.target.closest('[data-stk-clear]')) {
      if (confirm('Take every sticker off this document?')) { getDoc().stickers = []; sel = -1; changed(); renderEdit(); }
      return;
    }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-stk-edit]')) return;
    const l = list(), s = l[sel]; if (!s) return;
    const tog = e.target.closest('[data-stk-tog]'), al = e.target.closest('[data-stk-align]');
    if (tog) { s[tog.dataset.stkTog] = !s[tog.dataset.stkTog]; changed(); renderEdit(); return; }
    if (al) { s.align = al.dataset.stkAlign; changed(); renderEdit(); return; }
    const act = e.target.closest('[data-stk-act]'); if (!act) return;
    if (act.dataset.stkAct === 'del') return remove(sel);
    if (act.dataset.stkAct === 'dup') {
      if (l.length >= MAX) { status(`A document can have at most ${MAX} stickers.`); return; }
      l.push({ ...s, x: clamp(s.x + 4, 0, 100), y: clamp(s.y + 3, 0, 100) }); sel = l.length - 1;
    } else if (act.dataset.stkAct === 'front') { l.splice(sel, 1); l.push(s); sel = l.length - 1; }
    changed(); renderEdit();
  });
  // An uploaded picture: ready it, keep it in "Your pictures" and put it on the document.
  async function upload(file, x = null, y = null) {
    if (!file) return;
    status('Getting your picture ready…');
    try {
      const src = await prepareStickerImage(file);
      const lib = loadLib().filter((p) => p !== src); lib.unshift(src); saveLib(lib);
      if (group === 'uploads') renderPalette();
      add('image', x, y, src);
      status('Picture added: drag it into place.');
    } catch (err) { status(err.message || "Couldn't use that picture."); }
  }
  panel.addEventListener('change', (e) => {
    const f = e.target.closest('[data-stk-file]'); if (!f) return;
    upload(f.files[0]); f.value = '';
  });
  const onEditInput = (e) => {
    const box = e.target.closest('[data-stk-edit]'); if (!box) return;
    const s = list()[sel]; if (!s) return;
    const t = e.target, k = t.dataset.stkK;
    if (k === 'color' || k === 'bg') {
      s[k] = t.dataset.custom != null ? t.value.toUpperCase() : t.value;
      if (t.dataset.custom != null) box.querySelectorAll(`input[type=radio][data-stk-k="${k}"]`).forEach((r) => { r.checked = false; });
    } else if (k === 'text' || k === 'font') s[k] = t.value;
    else if (k === 'size' || k === 'rot' || k === 'fs') s[k] = +t.value;
    else return;
    changed();
    // The other panel's copy of these settings follows, without disturbing this one.
    if (k === 'text') boxes().forEach((b) => { if (b !== box) { const x = b.querySelector('[data-stk-k="text"]'); if (x) x.value = t.value; } });
  };
  document.addEventListener('input', onEditInput);
  document.addEventListener('change', (e) => { if (e.target.matches?.('[data-stk-edit] select')) onEditInput(e); });
  panel.addEventListener('dragstart', (e) => {
    const pick = e.target.closest('.stk-pick'); if (!pick) return;
    e.dataTransfer.setData('text/x-eko-sticker', pick.dataset.lib != null ? 'image:' + pick.dataset.lib : pick.dataset.kind);
    e.dataTransfer.effectAllowed = 'copy';
  });

  // ---------- on the preview ----------
  const pct = (cx, cy) => {
    const r = root().getBoundingClientRect();
    return { x: clamp(((cx - r.left) / r.width) * 100, 0, 100), y: clamp(((cy - r.top) / r.height) * 100, 0, 100) };
  };
  docEl.addEventListener('dragover', (e) => {
    const t = e.dataTransfer.types;
    if (t.includes('text/x-eko-sticker') || t.includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }
  });
  docEl.addEventListener('drop', (e) => {
    const p = pct(e.clientX, e.clientY);
    // A picture file dropped straight from the computer.
    const file = [...(e.dataTransfer.files || [])].find((f) => f.type.startsWith('image/'));
    if (file) { e.preventDefault(); upload(file, round1(p.x), round1(p.y)); return; }
    const kind = e.dataTransfer.getData('text/x-eko-sticker'); if (!kind) return;
    e.preventDefault();
    if (kind.startsWith('image:')) add('image', round1(p.x), round1(p.y), loadLib()[+kind.slice(6)]);
    else add(kind, round1(p.x), round1(p.y));
  });

  // Handles, drawn on the selected sticker after each redraw (never part of an export).
  function decorate() {
    docEl.querySelectorAll('.stk').forEach((el) => {
      const i = +el.dataset.stk;
      el.classList.toggle('stk-sel', i === sel);
      el.querySelectorAll('.stk-ui').forEach((u) => u.remove());
      if (i === sel) {
        el.insertAdjacentHTML('beforeend', `<span class="stk-ui stk-h-rot" data-h="rot" title="Turn"></span><span class="stk-ui stk-h-size" data-h="size" title="Resize"></span><button type="button" class="stk-ui stk-h-del" data-h="del" aria-label="Delete sticker">×</button>`);
      }
    });
  }

  let drag = null;
  docEl.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.stk');
    if (!el) { if (sel !== -1 && !e.target.closest('.stk-ui')) select(-1); return; }
    const i = +el.dataset.stk, s = list()[i]; if (!s) return;
    const h = e.target.closest('[data-h]');
    if (h && h.dataset.h === 'del') { e.preventDefault(); remove(i); return; }
    e.preventDefault();
    if (i !== sel) select(i);
    const r = el.getBoundingClientRect(), c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const scale = root().getBoundingClientRect().width / root().offsetWidth; // the preview may be shrunk
    drag = { i, mode: h ? h.dataset.h : 'move', el, c, scale, x0: e.clientX, y0: e.clientY, s0: { ...s },
      a0: Math.atan2(e.clientY - c.y, e.clientX - c.x), d0: Math.hypot(e.clientX - c.x, e.clientY - c.y) || 1, moved: false };
    el.setPointerCapture(e.pointerId);
  });
  docEl.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const s = list()[drag.i]; if (!s) return;
    drag.moved = true;
    if (drag.mode === 'move') {
      const r = root().getBoundingClientRect();
      s.x = round1(clamp(drag.s0.x + ((e.clientX - drag.x0) / r.width) * 100, 0, 100));
      s.y = round1(clamp(drag.s0.y + ((e.clientY - drag.y0) / r.height) * 100, 0, 100));
      drag.el.style.left = s.x + '%'; drag.el.style.top = s.y + '%';
    } else if (drag.mode === 'size') {
      const d = Math.hypot(e.clientX - drag.c.x, e.clientY - drag.c.y);
      s.size = Math.round(clamp(drag.s0.size * (d / drag.d0), 16, 700));
      drag.el.style.width = s.size + 'px';
    } else if (drag.mode === 'rot') {
      let a = drag.s0.rot + ((Math.atan2(e.clientY - drag.c.y, e.clientX - drag.c.x) - drag.a0) * 180) / Math.PI;
      a = ((a + 540) % 360) - 180;
      if (!e.shiftKey) for (const snap of [-180, -90, 0, 90, 180]) if (Math.abs(a - snap) < 4) a = snap;
      s.rot = Math.round(a);
      drag.el.style.transform = `translate(-50%,-50%) rotate(${s.rot}deg)`;
    }
  });
  const end = () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved) { changed(); renderEdit(); }
  };
  docEl.addEventListener('pointerup', end);
  docEl.addEventListener('pointercancel', end);

  document.addEventListener('keydown', (e) => {
    if (sel < 0 || !list()[sel]) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const s = list()[sel], step = e.shiftKey ? 5 : 0.5;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(sel); return; }
    if (e.key === 'Escape') { select(-1); return; }
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!mv) return;
    e.preventDefault();
    s.x = round1(clamp(s.x + mv[0], 0, 100)); s.y = round1(clamp(s.y + mv[1], 0, 100));
    changed();
  });

  return {
    /** Call after every redraw of the preview. */
    decorate,
    /** Adds a sticker of this kind (a text box from Customise). */
    add: (kind) => add(kind),
    /** The selected sticker's index, or -1. */
    selected: () => sel,
    /** Brand or document changed: redraw the palette and settings. */
    refresh() { if (sel >= list().length) sel = -1; renderPalette(); renderEdit(); },
    /** Drops the selection (before an export, so no handles are drawn). */
    deselect() { if (sel !== -1) { sel = -1; decorate(); renderEdit(); } },
  };
}
