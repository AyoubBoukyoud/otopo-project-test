import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { isLeadStatus, leadStatuses, type LeadRecord } from '../shared/leads.js'
import type { LeadStore } from './leadStore.js'

export const SESSION_COOKIE = 'otopo_admin'
const SESSION_TTL_MS = 8 * 60 * 60 * 1000
const MIN_PASSWORD_LENGTH = 12
const MAX_ADMIN_BODY_BYTES = 2 * 1024

export type AdminHelpers = {
  sendJson: (response: ServerResponse, status: number, body: unknown) => void
  readBody: (request: IncomingMessage, limit: number) => Promise<Buffer | null>
  isCrossOrigin: (request: IncomingMessage) => boolean
  isJsonRequest: (request: IncomingMessage) => boolean
  /** Returns whether a login attempt from this request is still allowed. */
  takeLoginAttempt: (request: IncomingMessage) => {
    allowed: boolean
    retryAfterSeconds: number
  }
}

function sha256(value: string) {
  return createHash('sha256').update(value).digest()
}

function readCookie(request: IncomingMessage, name: string) {
  for (const part of (request.headers.cookie ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=')
  }
  return undefined
}

function sessionCookie(token: string, maxAgeSeconds: number) {
  // Scoped to the admin API; Strict keeps it off every cross-site request.
  return `${SESSION_COOKIE}=${token}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`
}

/** Cells starting with these characters run as formulas in spreadsheet apps. */
function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export function leadsToCsv(leads: LeadRecord[]) {
  const columns = [
    'id',
    'createdAt',
    'status',
    'name',
    'email',
    'company',
    'service',
    'budget',
    'message',
  ] as const
  const lines = [columns.join(',')]
  for (const lead of leads)
    lines.push(columns.map((key) => csvCell(lead[key])).join(','))
  return `${lines.join('\r\n')}\r\n`
}

export type AdminOptions = {
  store: LeadStore
  /** The admin panel is disabled unless this is at least 12 characters long. */
  password?: string
  helpers: AdminHelpers
}

/**
 * Handles every `/api/admin/*` request: password sign-in with an in-memory session,
 * and listing, updating, deleting and exporting stored leads.
 */
export function createAdminHandler({ store, password, helpers }: AdminOptions) {
  const { sendJson, readBody, isCrossOrigin, isJsonRequest, takeLoginAttempt } = helpers
  const enabled = typeof password === 'string' && password.length >= MIN_PASSWORD_LENGTH
  const passwordHash = enabled ? sha256(password) : undefined
  /** sha256(token) -> expiry timestamp. Sessions end when the server restarts. */
  const sessions = new Map<string, number>()

  if (password && !enabled) {
    console.warn(
      `ADMIN_PASSWORD is shorter than ${MIN_PASSWORD_LENGTH} characters; the admin panel is disabled.`,
    )
  }

  function sessionKey(request: IncomingMessage) {
    const token = readCookie(request, SESSION_COOKIE)
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return undefined
    const key = sha256(token).toString('hex')
    const expiresAt = sessions.get(key)
    if (!expiresAt) return undefined
    if (expiresAt <= Date.now()) {
      sessions.delete(key)
      return undefined
    }
    return key
  }

  function createSession(response: ServerResponse) {
    const now = Date.now()
    for (const [key, expiresAt] of sessions) if (expiresAt <= now) sessions.delete(key)
    const token = randomBytes(32).toString('base64url')
    sessions.set(sha256(token).toString('hex'), now + SESSION_TTL_MS)
    response.setHeader('Set-Cookie', sessionCookie(token, SESSION_TTL_MS / 1000))
  }

  async function readJson(request: IncomingMessage) {
    const body = await readBody(request, MAX_ADMIN_BODY_BYTES)
    if (body === null) return { ok: false as const, status: 413 }
    try {
      const value: unknown = JSON.parse(body.toString() || '{}')
      const object = value !== null && typeof value === 'object' ? value : {}
      return { ok: true as const, value: object as Record<string, unknown> }
    } catch {
      return { ok: false as const, status: 400 }
    }
  }

  async function handleSession(request: IncomingMessage, response: ServerResponse) {
    if (request.method === 'GET') {
      sendJson(response, 200, {
        ok: true,
        enabled,
        authenticated: Boolean(sessionKey(request)),
      })
      return
    }

    if (request.method === 'DELETE') {
      const key = sessionKey(request)
      if (key) sessions.delete(key)
      response.setHeader('Set-Cookie', sessionCookie('', 0))
      sendJson(response, 200, { ok: true })
      return
    }

    if (request.method !== 'POST') {
      response.setHeader('Allow', 'GET, POST, DELETE')
      sendJson(response, 405, { ok: false, error: 'Method not allowed' })
      return
    }

    if (!enabled || !passwordHash) {
      request.resume()
      sendJson(response, 503, { ok: false, error: 'Admin panel is disabled' })
      return
    }

    const attempt = takeLoginAttempt(request)
    if (!attempt.allowed) {
      request.resume()
      response.setHeader('Retry-After', String(attempt.retryAfterSeconds))
      sendJson(response, 429, { ok: false, error: 'Too many attempts' })
      return
    }

    const parsed = await readJson(request)
    if (!parsed.ok) {
      sendJson(response, parsed.status, { ok: false, error: 'Invalid request' })
      return
    }
    const candidate = parsed.value.password
    // Comparing fixed-length hashes keeps the check constant-time for any input length.
    const matches =
      typeof candidate === 'string' && timingSafeEqual(sha256(candidate), passwordHash)
    if (!matches) {
      sendJson(response, 401, { ok: false, error: 'Wrong password' })
      return
    }

    createSession(response)
    sendJson(response, 200, { ok: true })
  }

  async function handleLeads(
    request: IncomingMessage,
    response: ServerResponse,
    url: URL,
    id: string | undefined,
  ) {
    if (!id) {
      if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET')
        sendJson(response, 405, { ok: false, error: 'Method not allowed' })
        return
      }
      const status = url.searchParams.get('status')
      const query = url.searchParams.get('q')?.slice(0, 100) ?? ''
      if (status && status !== 'all' && !isLeadStatus(status)) {
        sendJson(response, 400, { ok: false, error: 'Unknown status' })
        return
      }
      sendJson(response, 200, {
        ok: true,
        leads: store.list({ status: isLeadStatus(status) ? status : undefined, query }),
        counts: store.counts(),
      })
      return
    }

    if (request.method === 'PATCH') {
      const parsed = await readJson(request)
      if (!parsed.ok) {
        sendJson(response, parsed.status, { ok: false, error: 'Invalid request' })
        return
      }
      const status = parsed.value.status
      if (!isLeadStatus(status)) {
        sendJson(response, 422, {
          ok: false,
          error: `Status must be one of: ${leadStatuses.join(', ')}`,
        })
        return
      }
      const lead = store.setStatus(id, status)
      if (!lead) sendJson(response, 404, { ok: false, error: 'Lead not found' })
      else sendJson(response, 200, { ok: true, lead, counts: store.counts() })
      return
    }

    if (request.method === 'DELETE') {
      if (!store.remove(id))
        sendJson(response, 404, { ok: false, error: 'Lead not found' })
      else sendJson(response, 200, { ok: true, counts: store.counts() })
      return
    }

    response.setHeader('Allow', 'PATCH, DELETE')
    sendJson(response, 405, { ok: false, error: 'Method not allowed' })
  }

  return async function handleAdmin(
    request: IncomingMessage,
    response: ServerResponse,
  ) {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Robots-Tag', 'noindex')
    const url = new URL(request.url ?? '/', 'http://localhost')
    const method = request.method ?? 'GET'
    const isWrite = method !== 'GET' && method !== 'HEAD'

    // Writes must come from this site, as JSON, so other origins cannot drive them.
    if (isWrite && isCrossOrigin(request)) {
      request.resume()
      sendJson(response, 403, { ok: false, error: 'Forbidden' })
      return
    }
    if ((method === 'POST' || method === 'PATCH') && !isJsonRequest(request)) {
      request.resume()
      sendJson(response, 415, { ok: false, error: 'Unsupported media type' })
      return
    }

    if (url.pathname === '/api/admin/session') {
      await handleSession(request, response)
      return
    }

    if (!enabled) {
      request.resume()
      sendJson(response, 503, { ok: false, error: 'Admin panel is disabled' })
      return
    }
    if (!sessionKey(request)) {
      request.resume()
      sendJson(response, 401, { ok: false, error: 'Sign in required' })
      return
    }

    if (url.pathname === '/api/admin/leads.csv' && method === 'GET') {
      const csv = leadsToCsv(store.list({ limit: 100_000 }))
      const date = new Date().toISOString().slice(0, 10)
      response.statusCode = 200
      response.setHeader('Content-Type', 'text/csv; charset=utf-8')
      response.setHeader(
        'Content-Disposition',
        `attachment; filename="leads-${date}.csv"`,
      )
      // The BOM makes Excel read the file as UTF-8 (for "€" in budget ranges).
      const payload = `\uFEFF${csv}`
      response.setHeader('Content-Length', Buffer.byteLength(payload))
      response.end(payload)
      return
    }

    const match = /^\/api\/admin\/leads(?:\/(lead_[a-f0-9]{32}))?\/?$/.exec(
      url.pathname,
    )
    if (match) {
      await handleLeads(request, response, url, match[1])
      return
    }

    request.resume()
    sendJson(response, 404, { ok: false, error: 'Not found' })
  }
}
