// Remembers, per business on this device, that setup was finished or dismissed,
// and works out what's still missing for the home page's "Finish setting up" card.
export const setupDoneKey = (businessId) => `eko.setup.done.${businessId || 0}`;

export function setupDone(businessId) {
  try { return localStorage.getItem(setupDoneKey(businessId)) === '1'; } catch { return false; }
}
export function markSetupDone(businessId) {
  try { localStorage.setItem(setupDoneKey(businessId), '1'); } catch { /* ignore */ }
}

/** The setup steps with whether each is done, from the business settings. */
export function setupSteps(s) {
  return [
    { label: 'Business details', done: !!(s.name && s.phone), hash: '#business' },
    { label: 'Logo', done: !!s.logoVersion, hash: '#logo' },
    { label: 'Payment details', done: !!(s.bank && s.acctNo), hash: '#payment' },
  ];
}
