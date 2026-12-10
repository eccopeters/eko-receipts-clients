// A made-up document for showing a style before anything has been typed: used by the setup
// wizard's style picker and the home page's seasonal templates.
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export function sampleDoc(biz, type, layout = 'slip', template = '') {
  const prefix = (biz && biz.docPrefix) || 'INV';
  const year = today().slice(0, 4);
  return {
    type, layout, template, tilt: layout === 'slip', currency: 'NGN',
    number: `${prefix}-${type === 'invoice' ? 'INV' : 'RCT'}-${year}-001`, date: today(), due: 'On receipt', dueDate: '',
    clientName: 'Your client', forLine: 'Your product or service', invoiceRef: '',
    items: [{ desc: 'Your product or service', qty: 2, rate: 15000 }, { desc: 'Delivery', qty: 1, rate: 3000 }],
    discount: 0, taxRate: 0, paidNow: type === 'receipt' ? 33000 : 0, paidBefore: 0, method: 'Bank transfer', reference: '',
    noteShow: false, noteBadge: '', noteText: '',
    terms: type === 'invoice' ? 'Payment is due on receipt of this invoice.' : 'Thank you for your payment.',
  };
}

// The link that opens the studio on a new document in this style.
export const newDocUrl = (type, layout, template = '') =>
  `/app?new=${type}&layout=${layout}${template ? `&template=${encodeURIComponent(template)}` : ''}`;

// Scales a drawn document down to fit its .thumb box, and keeps it fitted as the box resizes.
export function fitInto(box) {
  const sc = box.querySelector('.thumb-scaler');
  const fit = () => {
    const inner = sc.firstElementChild; if (!inner || !inner.offsetWidth) return;
    sc.style.transform = `translateX(-50%) scale(${(box.clientWidth - 24) / inner.offsetWidth})`;
  };
  fit(); new ResizeObserver(fit).observe(box);
}
