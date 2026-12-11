// Long A4 documents. A design is drawn as one page; when its list of items makes it taller
// than an A4 sheet, this first tightens the item rows, and if that is not enough, splits it
// into real pages: each page is the whole design again with its share of the rows, a
// "continued" line where the list breaks, and the totals, payment details and signature
// only on the last page. It works on any design whose item rows carry data-row.
//
// It measures the page, so the document must be in the page and visible when it runs.

export const PAGE_H = 1123; // A4 at 96 px per inch, the height every A4 design is drawn at
const MAX_PAGES = 40;
const TIGHT = ['pg-tight-1', 'pg-tight-2'];

const fits = (el) => el.offsetHeight <= PAGE_H + 1;

// Hide what follows a row in the flow of the page: the totals, notes, payment and
// signature. Positioned layers (backgrounds, the watermark, stickers) stay.
function hideAfter(row, page) {
  for (let el = row; el && el !== page; el = el.parentElement) {
    for (let s = el.nextElementSibling; s; s = s.nextElementSibling) {
      const pos = getComputedStyle(s).position;
      if (pos !== 'absolute' && pos !== 'fixed') s.classList.add('pg-hide');
    }
  }
}

// A "continued" line beside the list, inset like the list itself.
function note(box, cls) {
  const el = document.createElement('div');
  el.className = 'pg-cont ' + cls;
  const cs = getComputedStyle(box);
  el.style.marginLeft = cs.marginLeft;
  el.style.marginRight = cs.marginRight;
  el.textContent = ' ';
  return el;
}

// The element that holds the rows: their table, or their list.
const boxOf = (row) => row.closest('table') || row.parentElement;

/**
 * Fits the A4 document drawn in host (its only child) onto A4 pages.
 * Returns the number of pages. When the document can't be measured yet (hidden),
 * it is left as drawn and host.dataset.pgPending is set, so the caller can try again.
 */
export function paginate(host) {
  const first = host.firstElementChild;
  host.classList.remove('pg-many');
  delete host.dataset.pgPending;
  if (!first || !first.querySelector('[data-row]')) return 1;
  if (!first.offsetHeight) { host.dataset.pgPending = '1'; return 1; }
  if (fits(first)) return 1;

  // A little too long: tighter rows keep it on one page.
  for (const t of TIGHT) {
    first.classList.add(t);
    if (fits(first)) return 1;
    first.classList.remove(t);
  }

  const html = first.outerHTML;
  const total = first.querySelectorAll('[data-row]').length;
  host.replaceChildren();

  // One page holding rows [from, to). Only the last page keeps the closing parts.
  const make = (from, to, last) => {
    host.insertAdjacentHTML('beforeend', html);
    const pg = host.lastElementChild; // measured at its natural height; .pg is added once laid out
    [...pg.querySelectorAll('[data-row]')].forEach((r, i) => { if (i < from || i >= to) r.remove(); });
    if (from > 0) pg.querySelectorAll('.stk-layer').forEach((s) => s.remove()); // stickers sit on page 1
    const rows = pg.querySelectorAll('[data-row]');
    const box = boxOf(rows[0]);
    if (from > 0) box.before(note(box, 'pg-from'));
    if (!last) {
      hideAfter(rows[rows.length - 1], pg);
      box.after(note(box, 'pg-next'));
    }
    return pg;
  };

  const pages = [];
  let from = 0;
  while (from < total && pages.length < MAX_PAGES) {
    const end = make(from, total, true);
    if (fits(end) || pages.length === MAX_PAGES - 1) { pages.push(end); break; }
    end.remove();

    const pg = make(from, total, false);
    const rows = [...pg.querySelectorAll('[data-row]')];
    let keep = rows.length;
    while (keep > 1 && !fits(pg)) rows[--keep].remove();
    // Leave at least one row to go with the totals on the last page.
    if (from + keep >= total) {
      if (keep > 1) rows[--keep].remove();
      else { pg.remove(); pages.push(make(from, total, true)); break; }
    }
    pages.push(pg);
    from += keep;
  }

  // Even out the last two pages, so the last one isn't a single row under a full page.
  if (pages.length > 1) {
    const prev = pages[pages.length - 2];
    const start = total - prev.querySelectorAll('[data-row]').length - pages[pages.length - 1].querySelectorAll('[data-row]').length;
    let split = start + prev.querySelectorAll('[data-row]').length; // first row of the last page
    while (split - start > total - split + 1) {
      const last = make(split - 1, total, true);
      const ok = fits(last);
      last.remove();
      if (!ok) break;
      split--;
    }
    if (split !== total - pages[pages.length - 1].querySelectorAll('[data-row]').length) {
      prev.remove(); pages[pages.length - 1].remove();
      pages.splice(-2, 2, make(start, split, false), make(split, total, true));
    }
  }

  // Share the rest evenly over the pages before the last, so no middle page sits half empty.
  if (pages.length > 2) {
    const counts = pages.map((pg) => pg.querySelectorAll('[data-row]').length);
    const k = pages.length - 1, rest = total - counts[k];
    const even = Array.from({ length: k }, (_, i) => Math.floor(rest / k) + (i < rest % k ? 1 : 0));
    pages.forEach((pg) => pg.remove());
    let at = 0;
    const tried = even.map((c) => { const pg = make(at, at + c, false); at += c; return pg; });
    if (tried.every(fits)) {
      tried.push(make(at, total, true));
      pages.splice(0, pages.length, ...tried);
    } else {
      tried.forEach((pg) => pg.remove());
      at = 0;
      pages.splice(0, pages.length, ...counts.map((c, i) => { const pg = make(at, at + c, i === k); at += c; return pg; }));
    }
  }

  const n = pages.length;
  pages.forEach((pg, i) => {
    pg.classList.add('pg');
    const prev = pg.querySelector('.pg-from'), next = pg.querySelector('.pg-next');
    if (prev) prev.textContent = `Page ${i + 1} of ${n} · continued from page ${i}`;
    if (next) next.textContent = i === 0 ? `Page 1 of ${n} · continued on the next page` : `Continued on page ${i + 2}`;
    pg.querySelectorAll('[data-sheet]').forEach((s) => { s.textContent = `${i + 1} OF ${n}`; });
  });
  if (n > 1) host.classList.add('pg-many');
  return n;
}
