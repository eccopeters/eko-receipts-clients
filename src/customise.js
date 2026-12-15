// The studio's Customise panel: tap any part of the design on the preview to change its
// words, its text colour, its fill or its icon colour, or to hide it; and add text boxes.
// The changes are kept on the document (doc.edits) for this template and size, and drawn
// by edits.js wherever the document is drawn.
import { esc } from './calc.js';
import { brandOf } from './brand.js';
import { HEX, editPrefix, sigOf, ownText, isFigure } from './edits.js';

const COLORS = ['#17120E', '#FFFFFF', '#6B6E75', '#C8323C', '#E0457B', '#F26A21', '#D4A017', '#1E6B3A', '#0E8C7F', '#1F4FD8', '#7A4FD8'];
const KINDS = { color: 'Text colour', bg: 'Fill', icon: 'Drawing colour' };

/**
 * panel: the Customise section; docEl: the preview's #doc; getDoc/getBiz give the current
 * document and business; changed() redraws and keeps the draft; goToField(name) opens the
 * form field a part's words come from; stickers: the sticker editor (for text boxes).
 */
export function initCustomise({ panel, docEl, getDoc, getBiz, changed, status, goToField, stickers }) {
  let sel = null; // the selected part's place, e.g. "3.0.1" ("" is the page)
  const active = () => document.body.dataset.tab === 'edit';
  const box = panel.querySelector('[data-ed-box]');
  const list = () => { const d = getDoc(); if (!Array.isArray(d.edits)) d.edits = []; return d.edits; };
  const keyOf = (path) => editPrefix(getDoc()) + path;
  const find = (path) => list().find((e) => e.k === keyOf(path));
  const partsAt = (path) => [...docEl.querySelectorAll(`[data-e="${path}"]`)].filter((el) => !el.closest('.stk-layer'));
  const ensure = (path, el) => {
    let e = find(path);
    if (!e) { e = { k: keyOf(path), sig: sigOf(el) }; list().push(e); }
    return e;
  };
  // Drops changes that no longer change anything.
  const tidy = () => {
    const d = getDoc();
    d.edits = list().filter((e) => typeof e.text === 'string' || e.color || e.bg || e.icon || e.hide);
  };
  const forTemplate = () => list().filter((e) => e.k.startsWith(editPrefix(getDoc())));

  // Where a part's words come from, when they are the document's own details.
  function sourceOf(text) {
    const d = getDoc(), b = getBiz(), t = text.toLowerCase();
    const cands = [
      [d.clientName, 'clientName', 'client name'], [d.forLine, 'forLine', '"For" line'], [d.invoiceRef, 'invoiceRef', 'invoice number'],
      [d.method, 'method', 'payment method'], [d.reference, 'reference', 'payment reference'], [d.due, 'due', 'due date'],
      [d.noteBadge, 'noteBadge', 'note label'], [d.noteText, 'noteText', 'note'], [d.terms, 'terms', 'terms'], [d.stampText, 'stampText', 'stamp words'],
      ...(d.items || []).map((it, i) => [it.desc, `item:${i}`, `item ${i + 1}`]),
      [b.name, 'biz:name', 'business name'], [b.owner, 'biz:owner', 'name'], [b.title, 'biz:title', 'title'],
      [b.phone, 'biz:phone', 'phone number'], [b.bank, 'biz:bank', 'bank'], [b.acctName, 'biz:acctName', 'account name'],
    ];
    let best = null;
    for (const [v, field, label] of cands) {
      const s = String(v || '').trim().toLowerCase();
      if (s.length >= 2 && t.includes(s) && (!best || s.length > best.len)) best = { field, label, len: s.length };
    }
    return best;
  }

  function colorRow(kind, value) {
    const brand = brandOf(getBiz()).colors.brand;
    const opts = [...new Set([brand.toUpperCase(), ...COLORS])];
    return `<p class="ed-sub">${KINDS[kind]}</p>
      <div class="stk-colors ed-colors" role="radiogroup" aria-label="${KINDS[kind]}">
        <label class="stk-col is-none" title="As designed"><input type="radio" name="ed-${kind}" data-ed-c="${kind}" value=""${!value ? ' checked' : ''}><span></span></label>
        ${opts.map((c) => `<label class="stk-col" title="${c}"><input type="radio" name="ed-${kind}" data-ed-c="${kind}" value="${c}"${(value || '').toUpperCase() === c ? ' checked' : ''}><span style="background:${c}"></span></label>`).join('')}
        <label class="stk-col stk-custom" title="Any colour"><input type="color" data-ed-c="${kind}" data-custom value="${HEX.test(value || '') ? value.toLowerCase() : '#f26a21'}"><span aria-hidden="true">+</span></label>
      </div>`;
  }

  function render() {
    const n = forTemplate().length;
    panel.querySelector('[data-ed-count]').textContent = n ? `${n} change${n === 1 ? '' : 's'} on this template` : '';
    panel.querySelector('[data-ed-reset-all]').hidden = !n;
    const el = sel === null ? null : partsAt(sel)[0];
    if (!el) {
      sel = null;
      box.innerHTML = `<p class="ed-empty">Tap any words, drawing or shape on the preview to change it.</p>`;
      return;
    }
    const e = find(sel) || {};
    const isSvg = el.tagName.toLowerCase() === 'svg';
    const original = typeof e.text === 'string' ? e.from : ownText(el);
    let words = '';
    if (original && !isSvg) {
      const src = sourceOf(original);
      if (src) {
        words = `<div class="ed-note">These words are your ${esc(src.label)}. <button type="button" class="link-btn" data-ed-go="${src.field}">Change it in the form</button></div>`;
      } else if (isFigure(original)) {
        words = `<div class="ed-note">Numbers, dates and amounts come from your details, so they always match your records. <button type="button" class="link-btn" data-ed-go="details">Go to Details</button></div>`;
      } else {
        words = `<label>Words<textarea data-ed-text rows="2" maxlength="300">${esc(typeof e.text === 'string' ? e.text : original)}</textarea></label>`;
      }
    } else if (!isSvg && sel !== '' && el.children.length) {
      words = `<p class="ed-hint">This part holds other parts. Tap the words themselves to change them; a colour here goes to everything inside.</p>`;
    }
    const name = sel === '' ? 'The page' : isSvg ? 'Drawing' : original ? `“${original.length > 34 ? original.slice(0, 32) + '…' : original}”` : 'Shape';
    box.innerHTML = `
      <div class="ed-head"><b>${esc(name)}</b>${sel !== '' ? '<button type="button" class="link-btn" data-ed-act="parent">Select what it sits in</button>' : ''}</div>
      ${words}
      ${isSvg ? colorRow('icon', e.icon) : colorRow('color', e.color)}
      ${colorRow('bg', e.bg)}
      ${sel !== '' ? `<label class="check"><input type="checkbox" data-ed-hide${e.hide ? ' checked' : ''}> Hide this part</label>` : ''}
      <div class="stk-actions"><button type="button" class="btn small" data-ed-act="reset"${find(sel) ? '' : ' disabled'}>Undo changes to this part</button><button type="button" class="btn small" data-ed-act="done">Done</button></div>`;
  }

  // ---------- on the preview ----------
  let lastPrefix = null;
  function decorate() {
    docEl.querySelectorAll('.ed-sel').forEach((x) => x.classList.remove('ed-sel'));
    // Another template or size: the selection belonged to the old one.
    const p = editPrefix(getDoc());
    if (p !== lastPrefix) { lastPrefix = p; sel = null; render(); return; }
    if (sel === null) return;
    const els = partsAt(sel);
    if (!els.length) { sel = null; render(); return; }
    els.forEach((x) => x.classList.add('ed-sel'));
  }
  function select(path) {
    sel = path;
    if (path !== null && stickers && stickers.selected() !== -1) stickers.deselect();
    decorate(); render();
  }
  docEl.addEventListener('click', (ev) => {
    if (!active()) return;
    if (ev.target.closest('.stk, .stk-ui')) { if (sel !== null) select(null); return; }
    const t = ev.target.closest('[data-e]'); if (!t || !docEl.contains(t)) return;
    ev.preventDefault();
    select(t.getAttribute('data-e'));
    // On a phone the panel is above the preview: say where the settings are.
    if (matchMedia('(max-width: 900px)').matches) status('Selected. Its settings are in the Customise panel above.');
  });
  let hover = null;
  docEl.addEventListener('pointermove', (ev) => {
    if (!active() || ev.pointerType === 'touch') return;
    const t = ev.target.closest('.stk') ? null : ev.target.closest('[data-e]');
    if (t === hover) return;
    if (hover) hover.classList.remove('ed-hover');
    hover = t; if (hover) hover.classList.add('ed-hover');
  });
  docEl.addEventListener('pointerleave', () => { if (hover) hover.classList.remove('ed-hover'); hover = null; });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && sel !== null && active() && !ev.target.closest('input, textarea, select')) select(null);
  });

  // ---------- the panel ----------
  panel.addEventListener('input', (ev) => {
    const t = ev.target;
    if (sel === null) return;
    const el = partsAt(sel)[0]; if (!el) return;
    if (t.matches('[data-ed-text]')) {
      const e = ensure(sel, el);
      if (typeof e.text !== 'string') e.from = ownText(el);
      const v = t.value.replace(/\s+/g, ' ').trim();
      if (v === e.from) { delete e.text; delete e.from; } else e.text = v;
      tidy(); changed(); panel.querySelector('[data-ed-act="reset"]')?.removeAttribute('disabled');
      return;
    }
    const kind = t.dataset.edC;
    if (kind) {
      const e = ensure(sel, el);
      e[kind] = t.value ? t.value.toUpperCase() : '';
      if (!e[kind]) delete e[kind];
      tidy(); changed();
      if (t.dataset.custom != null) panel.querySelectorAll(`input[type=radio][data-ed-c="${kind}"]`).forEach((r) => { r.checked = false; });
      else render();
    }
  });
  panel.addEventListener('change', (ev) => {
    if (!ev.target.matches('[data-ed-hide]') || sel === null) return;
    const el = partsAt(sel)[0]; if (!el) return;
    const e = ensure(sel, el);
    if (ev.target.checked) e.hide = true; else delete e.hide;
    tidy(); changed(); render();
  });
  panel.addEventListener('click', (ev) => {
    const go = ev.target.closest('[data-ed-go]');
    if (go) { goToField(go.dataset.edGo); return; }
    if (ev.target.closest('[data-ed-add-text]')) { select(null); stickers.add('textbox'); status('Text box added: type your words, then drag it into place.'); return; }
    if (ev.target.closest('[data-ed-reset-all]')) {
      if (!confirm('Undo every change you made to this template?')) return;
      const p = editPrefix(getDoc());
      getDoc().edits = list().filter((e) => !e.k.startsWith(p));
      changed(); render(); return;
    }
    const act = ev.target.closest('[data-ed-act]'); if (!act || sel === null) return;
    if (act.dataset.edAct === 'parent') { const p = sel.includes('.') ? sel.slice(0, sel.lastIndexOf('.')) : ''; select(p); return; }
    if (act.dataset.edAct === 'done') { select(null); return; }
    if (act.dataset.edAct === 'reset') {
      const k = keyOf(sel);
      getDoc().edits = list().filter((e) => e.k !== k);
      changed(); render();
    }
  });

  render();
  return {
    /** Call after every redraw of the preview. */
    decorate,
    /** The template, size or document changed: check the selection still exists. */
    refresh() { decorate(); render(); },
    /** Drops the selection (before an export, or when a sticker is picked). */
    deselect() { if (sel !== null) select(null); },
  };
}
