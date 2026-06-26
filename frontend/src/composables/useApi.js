const BASE = '/api'

let sessionToken = localStorage.getItem('ct_token') || null

export function setToken(t) {
  sessionToken = t
  if (t) localStorage.setItem('ct_token', t)
  else localStorage.removeItem('ct_token')
}

export function getToken() { return sessionToken }

async function request(method, path, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } }
  if (sessionToken) opts.headers['x-session-token'] = sessionToken
  if (body !== undefined) opts.body = JSON.stringify(body)
  const res = await fetch(`${BASE}${path}`, opts)
  if (res.status === 401) { setToken(null); window.location.href = '/login'; return }
  if (!res.ok) { const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` })); throw new Error(err.error || `HTTP ${res.status}`) }
  return res.json()
}

export const api = {
  auth: {
    login: (d) => request('POST', '/auth/login', d),
    logout: () => request('POST', '/auth/logout'),
    me: () => request('GET', '/auth/me')
  },
  companies: {
    list: () => request('GET', '/companies'),
    create: (d) => request('POST', '/companies', d),
    update: (id, d) => request('PUT', `/companies/${id}`, d),
    delete: (id) => request('DELETE', `/companies/${id}`)
  },
  company: {
    get: (id) => request('GET', `/company?companyId=${id}`)
  },
  assets: {
    list: (p = {}) => { const q = new URLSearchParams(p).toString(); return request('GET', `/assets${q ? '?' + q : ''}`) },
    get: (id) => request('GET', `/assets/${id}`),
    create: (d) => request('POST', '/assets', d),
    update: (id, d) => request('PUT', `/assets/${id}`, d),
    delete: (id) => request('DELETE', `/assets/${id}`)
  },
  vulnerabilities: {
    list: (p = {}) => { const q = new URLSearchParams(p).toString(); return request('GET', `/vulnerabilities${q ? '?' + q : ''}`) },
    create: (d) => request('POST', '/vulnerabilities', d),
    update: (id, d) => request('PUT', `/vulnerabilities/${id}`, d),
    delete: (id) => request('DELETE', `/vulnerabilities/${id}`)
  },
  remediations: {
    list: (cid) => request('GET', `/remediations?companyId=${cid}`),
    create: (d) => request('POST', '/remediations', d),
    update: (id, d) => request('PUT', `/remediations/${id}`, d),
    delete: (id) => request('DELETE', `/remediations/${id}`)
  },
  risk: {
    calculate: (d) => request('POST', '/risk/calculate', d),
    history: (cid) => request('GET', `/risk/history?companyId=${cid}`),
    compare: () => request('GET', '/risk/compare')
  },
  stats: { get: (cid) => request('GET', `/risk/stats?companyId=${cid}`) },
  report: { get: (cid) => request('GET', `/risk/report?companyId=${cid}`) },
  notifications: {
    list: () => request('GET', '/notifications'),
    read: (id) => request('PUT', `/notifications/${id}/read`),
    readAll: () => request('PUT', '/notifications/read-all')
  }
}