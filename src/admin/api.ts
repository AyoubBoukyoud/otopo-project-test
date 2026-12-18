import type { LeadCounts, LeadRecord, LeadStatus } from '../../shared/leads'

export type StatusFilter = LeadStatus | 'all'

/** Thrown when the session has expired so the app can return to the sign-in screen. */
export class SignedOutError extends Error {}

type ApiBody = { ok: boolean; error?: string }

async function call<T extends ApiBody>(path: string, init: RequestInit = {}) {
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
  })
  const body = (await response.json().catch(() => ({ ok: false }))) as T
  if (response.status === 401 && path !== '/api/admin/session') {
    throw new SignedOutError('Sign in required')
  }
  if (!response.ok || !body.ok) {
    const error = new Error(body.error ?? `Request failed (${response.status})`)
    throw Object.assign(error, { status: response.status })
  }
  return body
}

export function getSession() {
  return call<ApiBody & { enabled: boolean; authenticated: boolean }>(
    '/api/admin/session',
  )
}

export function signIn(password: string) {
  return call('/api/admin/session', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export function signOut() {
  return call('/api/admin/session', { method: 'DELETE' })
}

export function listLeads(status: StatusFilter, query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ status })
  if (query.trim()) params.set('q', query.trim())
  return call<ApiBody & { leads: LeadRecord[]; counts: LeadCounts }>(
    `/api/admin/leads?${params}`,
    { signal },
  )
}

export function updateStatus(id: string, status: LeadStatus) {
  return call<ApiBody & { lead: LeadRecord; counts: LeadCounts }>(
    `/api/admin/leads/${id}`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
  )
}

export function deleteLead(id: string) {
  return call<ApiBody & { counts: LeadCounts }>(`/api/admin/leads/${id}`, {
    method: 'DELETE',
  })
}
