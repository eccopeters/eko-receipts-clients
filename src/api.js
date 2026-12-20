// Small client for the Go Fiber API. Signing in sets an HttpOnly session cookie,
// which the browser then sends with every request on its own.

export function loginUrl() {
  const next = location.pathname + location.search;
  return '/login' + (next && next !== '/login' ? '?next=' + encodeURIComponent(next) : '');
}

async function request(method, path, body, { redirectOn401 = true, contentType } = {}) {
  const opts = { method, headers: { Accept: 'application/json' }, credentials: 'same-origin' };
  if (contentType) { // a raw body, e.g. an image file
    opts.headers['Content-Type'] = contentType;
    opts.body = body;
  } else if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch('/api' + path, opts);
  } catch {
    throw new Error("Can't reach the server. Check your connection.");
  }
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  if (res.status === 401 && redirectOn401) {
    location.href = loginUrl();
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Server error (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return data;
}

/** Fetches a file from the API and returns it as a data: URL. */
export async function dataUrl(path) {
  const res = await fetch('/api' + path, { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`Server error (${res.status}).`);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Could not read the file.'));
    r.readAsDataURL(blob);
  });
}

export const api = {
  health: () => request('GET', '/health'),
  me: () => request('GET', '/auth/me'),
  checkSession: () => request('GET', '/auth/me', undefined, { redirectOn401: false }),
  providers: () => request('GET', '/auth/providers', undefined, { redirectOn401: false }),
  login: (email, password) => request('POST', '/auth/login', { email, password }, { redirectOn401: false }),
  logout: () => request('POST', '/auth/logout', undefined, { redirectOn401: false }),
  signup: (data) => request('POST', '/auth/signup', data, { redirectOn401: false }),
  verifyEmail: (token) => request('POST', '/auth/verify', { token }, { redirectOn401: false }),
  resendVerification: () => request('POST', '/auth/resend-verification'),
  forgotPassword: (email) => request('POST', '/auth/forgot', { email }, { redirectOn401: false }),
  resetPassword: (token, password) => request('POST', '/auth/reset', { token, password }, { redirectOn401: false }),
  getSettings: () => request('GET', '/settings'),
  saveSettings: (s) => request('PUT', '/settings', s),
  uploadLogo: (file) => request('PUT', '/brand/logo', file, { contentType: file.type || 'application/octet-stream' }),
  deleteLogo: () => request('DELETE', '/brand/logo'),
  /** The logo as a data: URL, so previews and PNG exports never need another request. */
  logoDataUrl: (version) => dataUrl(`/brand/logo?v=${encodeURIComponent(version)}`),
  listDocuments: (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));
    return request('GET', '/documents' + (q.toString() ? '?' + q : ''));
  },
  /** Newest first, with items, for the home page: { documents, more }. */
  recentDocuments: (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));
    return request('GET', '/documents/recent?' + q);
  },
  getDocument: (id) => request('GET', `/documents/${id}`),
  createDocument: (d) => request('POST', '/documents', d),
  updateDocument: (id, d) => request('PUT', `/documents/${id}`, d),
  deleteDocument: (id) => request('DELETE', `/documents/${id}`),
  getShare: (id) => request('GET', `/documents/${id}/share`),
  createShare: (id) => request('POST', `/documents/${id}/share`),
  deleteShare: (id) => request('DELETE', `/documents/${id}/share`),
  joinWaitlist: (entry) => request('POST', '/waitlist', entry, { redirectOn401: false }),
  publicDocument: (token) => request('GET', `/public/d/${encodeURIComponent(token)}`, undefined, { redirectOn401: false }),
  showInvite: (token) => request('GET', `/invites/${encodeURIComponent(token)}`, undefined, { redirectOn401: false }),
  acceptInvite: (token, body) => request('POST', `/invites/${encodeURIComponent(token)}/accept`, body, { redirectOn401: false }),
  team: () => request('GET', '/team'),
  inviteMember: (email) => request('POST', '/team/invites', { email }),
  cancelInvite: (id) => request('DELETE', `/team/invites/${id}`),
  removeMember: (userId) => request('DELETE', `/team/members/${userId}`),
  businesses: () => request('GET', '/auth/businesses'),
  switchBusiness: (businessId) => request('POST', '/auth/switch', { businessId }),
  listRecurring: () => request('GET', '/recurring'),
  createRecurring: (r) => request('POST', '/recurring', r),
  updateRecurring: (id, r) => request('PUT', `/recurring/${id}`, r),
  deleteRecurring: (id) => request('DELETE', `/recurring/${id}`),
  listClients: () => request('GET', '/clients'),
  createClient: (c) => request('POST', '/clients', c),
  updateClient: (id, c) => request('PUT', `/clients/${id}`, c),
  deleteClient: (id) => request('DELETE', `/clients/${id}`),
  dashboard: () => request('GET', '/dashboard'),
  nextNumber: (type, date) => request('GET', `/next-number?type=${encodeURIComponent(type)}&date=${encodeURIComponent(date || '')}`),
  billing: () => request('GET', '/billing'),
  checkout: () => request('POST', '/billing/checkout'),
  confirmPayment: (transactionId, txRef) => request('POST', '/billing/confirm', { transactionId: String(transactionId || ''), txRef }),
  cancelPlan: () => request('POST', '/billing/cancel'),
  exportAll: () => request('GET', '/export'),
  importAll: (data) => request('POST', '/import', data),
};
