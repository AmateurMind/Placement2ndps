const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function headersWithRole(role, userId) {
  const h = { 'Content-Type': 'application/json' }
  if (role) h['x-role'] = role
  if (userId) h['x-user-id'] = userId
  return h
}

async function request(path, method = 'GET', body, role, userId) {
  const opts = { method, headers: headersWithRole(role, userId) }
  if (body && method !== 'GET') opts.body = JSON.stringify(body)
  const res = await fetch(`${API_BASE}/api${path}`, opts)
  if (!res.ok) {
    const msg = await res.text()
    throw new Error(msg || 'Request failed')
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/pdf')) return res
  return res.json()
}

export const api = {
  get: (path, ctx = {}) => request(path, 'GET', undefined, ctx.role, ctx.userId),
  post: (path, body, ctx = {}) => request(path, 'POST', body, ctx.role, ctx.userId),
  put: (path, body, ctx = {}) => request(path, 'PUT', body, ctx.role, ctx.userId),
  delete: (path, ctx = {}) => request(path, 'DELETE', undefined, ctx.role, ctx.userId),
  open: async (path, ctx = {}) => {
    const url = `${API_BASE}/api${path}`
    try {
      const res = await fetch(url, { headers: headersWithRole(ctx.role, ctx.userId) })
      if (!res.ok) throw new Error('Failed to open resource')
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      window.open(objectUrl, '_blank')
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
    } catch (e) {
      alert(e.message || 'Unable to open resource')
    }
  }
}
